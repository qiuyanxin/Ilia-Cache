"""在隔离的本机资料库验证组件的参考素材管理、收藏、语言和旧书签。"""

import argparse
import re
from pathlib import Path
from urllib.parse import urlsplit
from uuid import uuid4

from playwright.sync_api import expect, sync_playwright


def restrict_requests(context, origin):
    expected = urlsplit(origin)
    context.route(
        "**/*",
        lambda route: route.continue_()
        if urlsplit(route.request.url).netloc == expected.netloc
        else route.abort(),
    )


def browser_page(browser, origin, width, height, reduced_motion="reduce"):
    page = browser.new_page(
        viewport={"width": width, "height": height},
        is_mobile=width < 500,
        has_touch=width < 500,
        reduced_motion=reduced_motion,
    )
    restrict_requests(page.context, origin)
    return page


def check_reference_editor(browser, oss):
    """验证现行版本的真实预览、编辑区、素材保存与旧书签。写入独立本机测试库。"""
    bencho = '4cbfeca4-e4db-402e-8b1f-a1aa0aa96012'
    for locale, replay in [('zh-CN', '重播'), ('en', 'Replay')]:
        page = browser_page(browser, oss, 390, 900)
        try:
            base = f'{oss}/?lang={locale}#/components/{bencho}'
            page.goto(base)
            dialog = page.locator('#component-dialog')
            expect(dialog.locator('[data-replay-detail]')).to_have_text(replay)
            expect(dialog.get_by_role('tab', name=re.compile('参考素材|Reference media'))).to_have_count(0)
            expect(dialog.locator('#mark-component-use')).not_to_have_text(re.compile('[＋+]'))
            dialog.locator('#component-edit').click()
            section = dialog.locator('[data-editor-references]')
            expect(section).not_to_have_attribute('open', '')
            section.locator('summary').first.press('Enter')
            expect(section.locator('[data-add-reference]')).to_be_attached()
            page.goto(base + '?tab=references')
            expect(section).to_have_attribute('open', '')
            page.reload()
            expect(section.locator('[data-refresh-references]')).to_be_visible()
        finally:
            page.close()

    page = browser_page(browser, oss, 390, 900)
    try:
        headers = {'Origin': oss}
        source = 'https://example.com/ilia-qa/' + str(uuid4())
        saved = page.request.post(oss + '/api/component-records', headers=headers, data={
            'action': 'save', 'url': source, 'name': '素材验收', 'category': '按钮', 'files': [],
        })
        assert saved.ok, saved.text()
        record = saved.json()['record']
        identifier = record['id']
        media = [{'type': 'image', 'url': '/api/assets/abc1.png'}, {'type': 'image', 'url': '/api/assets/abc2.png'}]
        attached = page.request.post(oss + '/api/library', headers=headers, data={
            '_patch': True, '_changedResources': [identifier], 'resources': [{**record, 'media': media, 'favorite': True}], 'lessons': [],
        })
        assert attached.ok, attached.text()
        for item in media:
            page.route(oss + item['url'], lambda route: route.fulfill(path=Path(__file__).parents[1] / 'public/cache-deer-3d.png', content_type='image/png'))
        page.goto(f'{oss}/?lang=zh-CN#/components/{identifier}?tab=references')
        dialog = page.locator('#component-dialog')
        section = dialog.locator('[data-editor-references][open]')
        for item in media:
            expect(section.locator(f'img[src="{item["url"]}"]')).to_be_visible()
        dialog.locator('#component-add [name=name]').fill('已核对素材')
        section.locator('.component-preview-candidate-form > summary').click()
        form = section.locator('[data-add-reference]')
        form.locator('[name=url]').fill('https://example.com/reference.png')
        form.locator('[type=submit]').click()
        section.locator('[data-select-reference]').click()
        expect(section.locator('[data-current-reference]')).to_be_visible()
        expect(dialog.locator('#component-add [name=name]')).to_have_value('已核对素材')
        dialog.locator('#component-add [type=submit]').click()
        expect(dialog.locator('[data-replay-detail]')).to_be_attached()
        restored = page.request.get(oss + '/api/component-records', params={'id': identifier}).json()['record']
        assert restored['name'] == '已核对素材' and restored['favorite']
        assert restored['media'] == media and restored['referencePreview']['url'] == 'https://example.com/reference.png'
    finally:
        page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--oss", required=True, help="使用独立测试资料库的本机工作台地址")
    parser.add_argument("--channel", default="chrome", help="Playwright 浏览器通道")
    args = parser.parse_args()
    origin = urlsplit(args.oss)
    if origin.scheme != "http" or origin.hostname not in ("127.0.0.1", "localhost", "::1") or origin.path.strip("/") or origin.query or origin.fragment or origin.username:
        parser.error("--oss 需要本机工作台根地址")
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel=args.channel, headless=True)
        try:
            check_reference_editor(browser, args.oss.rstrip("/"))
        finally:
            browser.close()
    print("已验证中英文组件详情、参考素材编辑、旧书签及收藏保存。")


if __name__ == "__main__":
    main()
