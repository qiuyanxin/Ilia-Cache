# Standalone Motion Prompt previews

[简体中文](./UPSTREAM.md) · **English** · [Italiano](./UPSTREAM.it.md)

This directory provides standalone previews for 216 Motion Prompt Canvas examples. The actual code for each example renders its WebP thumbnail, and the component detail page can play the original animation. Motion Prompt is by 大滝昇平 (Shohei Ohtaki) and uses the MIT license.

The upstream code is pinned to [`683ecca0548a1754ada141d10dc3a009d4c59bef`](https://github.com/showheyohtaki/motion-prompt/tree/683ecca0548a1754ada141d10dc3a009d4c59bef). Here, `runtime.js` corresponds to upstream `assets/runtime.js`. The other packages retain the original `packs/<name>/pack.js` paths and file contents. The upstream [license](./LICENSE) and [third-party notices](./THIRD-PARTY-NOTICES.md) ship with this directory.

All nine included packages draw locally with Canvas. The `photo` package uses hand-drawn geometric shapes to illustrate lighting and lens effects. For `artstyle` examples 193–216, the catalog displays the author's published static images and retains the original source links. Fonts, social media posts, photographs, and other external assets stay with their original sources and are excluded from the local Canvas preview packages. [Art-style package credit and image license](https://github.com/showheyohtaki/motion-prompt/blob/683ecca0548a1754ada141d10dc3a009d4c59bef/packs/artstyle/pack.js#L5-L11)

When changing preview frames, run `python scripts/render-motion-prompt-posters.py` from the open-source repository root. The script requires a working Python Playwright and Chromium setup. Set `ILIA_CHROMIUM_CHANNEL=chrome` to use a local Chrome installation.
