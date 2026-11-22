"""按网站目录和站点核查数据生成公开说明。"""

import argparse
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('evidence', type=Path, help='research-sites.mjs 导出的网站记录 JSON')
parser.add_argument('--output', type=Path, default=root / 'public/site-summaries.json')
args = parser.parse_args()
research = {item['domain']: item for item in json.loads(args.evidence.read_text(encoding='utf-8'))}
summaries = {}
verified_count = 0
home_pages = {
    'showheyohtaki.github.io': 'https://showheyohtaki.github.io/motion-prompt/',
    'lemomo-ai.github.io': 'https://lemomo-ai.github.io/lemo-opuscar/zh/',
}

for line in Path(__file__).with_name('site-summaries.tsv').read_text(encoding='utf-8').splitlines():
    domain, name, category, finds, use, gets, cost = line.split('\t')
    evidence = research.get(domain, {})
    checked_date = str(evidence.get('checkedAt', ''))[:10]
    verified = bool(checked_date and not evidence.get('error') and evidence.get('title'))
    if verified:
        verified_count += 1
    info = {
        'name': name, 'category': category, 'finds': finds, 'use': use,
        'description': finds + ' ' + use, 'gets': gets, 'cost': cost,
        'verification': f'{checked_date} · 已核对官网公开介绍与页面内容。' if verified else '官网内容待复核。',
        'sourceUrl': evidence.get('url') or 'https://' + domain + '/',
    }
    if checked_date:
        info['checkedAt'] = checked_date
    if domain in home_pages:
        info['homeUrl'] = home_pages[domain]
    summaries[domain] = info

args.output.write_text(json.dumps(summaries, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'已生成 {len(summaries)} 个网站说明，{verified_count} 个有核查记录。')
