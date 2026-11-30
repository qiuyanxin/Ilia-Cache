"""用指定提交的两份上游 checkout 重建预览。第三个参数为 Sass 1.108.2 的可执行路径。"""
import argparse
import html
import subprocess
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('retrocss', type=Path)
parser.add_argument('vineeth', type=Path)
parser.add_argument('sass')
args = parser.parse_args()
out = Path(__file__).resolve().parents[1] / 'public/component-public-previews/open-css'
layout = """body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#252728;color:white;font:16px system-ui}main{display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap;padding:8px} @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-play-state:paused!important}}"""


def verify(directory, commit):
    revision = subprocess.check_output(['git', '-C', directory, 'rev-parse', 'HEAD'], text=True).strip()
    if revision != commit:
        raise ValueError(f'{directory} 需要提交 {commit}')
    subprocess.run(['git', '-C', directory, 'diff', '--quiet', 'HEAD', '--', 'src', 'LICENSE'], check=True)


def write_preview(slug, repo, revision, directory, css, markup):
    license_text = html.escape((directory / 'LICENSE').read_text())
    url = f'https://github.com/{repo}/tree/{revision}'
    page = f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>{repo}</title><style>{layout}
{css}</style><body><main>{markup}</main><template id="third-party-licenses">{url}
{license_text}</template></body></html>'''
    (out / f'interaction-research-{slug}.html').write_text(page)


retro_commit = '7ec949db2d7698a35cc871c4d20e6fdfef7bbf69'
loader_commit = 'e9078959e48c39b97613f333c14aac1c3d765c1f'
verify(args.retrocss, retro_commit)
verify(args.vineeth, loader_commit)
if subprocess.check_output([args.sass, '--version'], text=True).split()[0] != '1.108.2':
    raise ValueError('需要 Sass 1.108.2')
css = subprocess.check_output([args.sass, '--no-source-map', '--load-path', args.retrocss / 'src/scss', '--stdin'],
                              input="@use 'variables';\n@use 'components/button';\n", text=True)
buttons = '<button class="retro-btn">Default</button><button class="retro-btn retro-btn-primary">Primary</button><button class="retro-btn retro-btn-success">Success</button>'
write_preview('phantom-retrocss', 'PhantomPixelDev/RetroCSS', retro_commit, args.retrocss, css, buttons)

styles, examples = [], []
for category in ['circle', 'bubble', 'line']:
    path = args.vineeth / f'src/loaders/{category}/{category}01.module.css'
    styles.append(path.read_text().replace('.loader', '.' + category))
    examples.append(f'<span class="{category}" role="img" aria-label="{category} loader"></span>')
write_preview('vineeth-css-loader', 'vineethtrv/css-loader', loader_commit, args.vineeth, ''.join(styles), ''.join(examples))
