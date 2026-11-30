"""从上游固定版本构建 W3C 和 GUI Challenges 的独立源码预览。"""
import argparse
import html
from pathlib import Path
import re
from urllib.request import urlopen

output = Path(__file__).resolve().parents[1] / 'public/component-public-previews/standards'
parser = argparse.ArgumentParser()
parser.add_argument('--cache', type=Path)
cache = parser.parse_args().cache
output.mkdir(parents=True, exist_ok=True)
w3c = 'https://cdn.jsdelivr.net/gh/w3c/aria-practices@f14b2490a6728cda85fd7feafbd148b3c3eaf038/content/patterns/switch/examples/'
gui = 'https://cdn.jsdelivr.net/gh/argyleink/gui-challenges@82317d0d04c4f38ddf781439e282aa67ecb5b7f6/'
props = 'https://cdn.jsdelivr.net/npm/open-props@1.7.15/'


def read(url, filename=None):
    name = filename or url.rsplit('/', 1)[1]
    if cache and (cache / name).is_file():
        return (cache / name).read_text()
    with urlopen(url, timeout=30) as response:
        return response.read().decode()


def write(name, title, body, css, js, license_text):
    document = f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>{title}</title>
<style>{css}
details.credits {{position:fixed;bottom:4px;right:5px;font:11px system-ui;max-width:90%;}}
.credits pre {{max-height:38vh;overflow:auto;white-space:pre-wrap;background:Canvas;color:CanvasText;padding:10px;}}
</style></head><body>{body}<details class="credits"><summary>License</summary><pre>{html.escape(license_text)}</pre></details>
<script>{js}</script></body></html>'''
    (output / (name + '.html')).write_text(document)


example = read(w3c + 'switch-button.html')
controls = example.split('<div id="ex1">', 1)[1].split('<div role="separator"', 1)[0]
license_page = read('https://www.w3.org/Consortium/Legal/2015/copyright-software-and-document', 'w3c-license.html')
terms = license_page.split('<h2 id="license">', 1)[1].split('<h2 id="versions">', 1)[0]
terms = html.unescape(re.sub('<[^>]+>', '', terms.replace('</p>', '\n\n').replace('</li>', '\n')))
write('wai-switch-button', 'Switch Button', '<div>' + controls,
      'body{min-height:100vh;margin:0;display:grid;place-content:center;font:16px system-ui}' + read(w3c + 'css/switch-button.css'),
      read(w3c + 'js/switch-button.js'), 'Derived from W3C ARIA Authoring Practices Switch Button Example. Copyright W3C.\n'
      'https://www.w3.org/WAI/ARIA/apg/patterns/switch/examples/switch-button/\nAdaptation: standalone centered example.\n' + terms)

button = re.search(r'<button\b.*?</button>', read(gui + 'theme-switch/index.html'), re.S)[0]
styles = [read(props + 'easings.min.css', 'easings.css')]
for filename in ('sun-and-moon.css', 'theme-toggle.css', 'index.css'):
    css = read(gui + 'theme-switch/' + filename)
    css = re.sub(r'^@(import|custom-media).*?;\s*', '', css, flags=re.M)
    styles.append(css.replace('@nest ', '').replace('(--motionOK)', '(prefers-reduced-motion: no-preference)'))
script = read(gui + 'theme-switch/public/theme-toggle.js')
# sandbox="allow-scripts" 的 iframe 无法访问 localStorage。
script = 'const previewStorage = new Map();\n' + script.replace('localStorage.getItem', 'previewStorage.get').replace('localStorage.setItem', 'previewStorage.set')
write('argyle-theme', 'Theme Switch', button, '\n'.join(styles), script,
      'GUI Challenges, Adam Argyle — https://github.com/argyleink/gui-challenges/tree/main/theme-switch\n'
      'Adaptation: standalone button, native CSS nesting, iframe-local preference.\n' + read(gui + 'LICENSE', 'apache.txt') +
      '\nOpen Props easings:\n' + read(props + 'LICENSE', 'open-props-license.txt'))
