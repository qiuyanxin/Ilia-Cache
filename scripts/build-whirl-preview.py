"""从固定版本的 Whirl 官方 npm 包生成 Arc 源码演示。"""
import hashlib
import io
import tarfile
from pathlib import Path
from urllib.request import urlopen

url = "https://registry.npmjs.org/@jh3y/whirl/-/whirl-2.0.0.tgz"
with urlopen(url, timeout=30) as response:
    data = response.read()
if hashlib.sha1(data).hexdigest() != "cc7e55a4359a59ed00e397ede16df5b7d1260eae":
    raise ValueError("Whirl 源码包校验失败")
with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as archive:
    css = archive.extractfile("package/css/arc.css").read().decode()
    license_text = archive.extractfile("package/LICENSE").read().decode()

target = Path(__file__).resolve().parents[1] / "public/component-public-previews/whirl/arc.html"
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(f"""<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Whirl · Arc</title>
<!-- https://github.com/jh3y/whirl · npm @jh3y/whirl 2.0.0
{license_text}
-->
<style>
:root {{ color-scheme: light dark; --primary: currentColor }}
body {{ display:grid; place-items:center; min-height:100vh; margin:0 }}
{css}
@media (prefers-reduced-motion: reduce) {{ .arc::before {{ animation-play-state: paused }} }}
</style><div class="arc" role="img" aria-label="Loading"></div></html>
""")
