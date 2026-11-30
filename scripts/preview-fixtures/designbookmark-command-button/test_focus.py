"""Run with Python Playwright and desktop Chrome after rebuilding this preview."""

from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def test_escape_restores_launcher():
    root = Path(__file__).resolve().parents[3]
    preview = root / "public/component-public-previews/designbookmark/command-button.html"
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        for motion in ["no-preference", "reduce"]:
            page = browser.new_page(reduced_motion=motion)
            page.goto(preview.as_uri())
            launcher = page.get_by_role("button")
            field = page.get_by_role("textbox")
            expect(launcher).to_be_visible()
            modifier, key = launcher.get_attribute("aria-keyshortcuts").split("+")
            page.keyboard.press(f"{modifier}+{key.lower()}")
            expect(field).to_be_focused()
            field.fill("motion")
            field.press("Enter")
            expect(page.locator("output")).to_have_text("motion")
            field.press("Escape")
            expect(launcher).to_be_focused()
            page.keyboard.press("Enter")
            expect(field).to_be_focused()
            expect(field).to_have_value("")
            page.close()
        browser.close()


if __name__ == "__main__":
    test_escape_restores_launcher()
