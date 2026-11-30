# Standalone Motion Prompt previews

[简体中文](./UPSTREAM.md) · **English** · [Italiano](./UPSTREAM.it.md)

This directory provides playable previews for 240 Motion Prompt Canvas examples. Motion Prompt is by 大滝昇平 (Shohei Ohtaki) and uses the MIT license.

The upstream code is pinned to [`683ecca0548a1754ada141d10dc3a009d4c59bef`](https://github.com/showheyohtaki/motion-prompt/tree/683ecca0548a1754ada141d10dc3a009d4c59bef). Here, `runtime.js` corresponds to upstream `assets/runtime.js`. Each pack retains its original `packs/<name>/pack.js` path. The upstream [license](./LICENSE) and [third-party notices](./THIRD-PARTY-NOTICES.md) ship with this directory.

Examples 193–216 in the `artstyle` pack use Canvas to animate a transition from a line drawing to each art style, followed by a zoom. The pack uses 27 illustrations published by the author under MIT. The player waits for them to load, and Ilia adapts the image loader for the isolated preview. The `photo` pack uses hand-drawn geometric shapes to illustrate lighting and lens effects. [Art-style package credit and image license](https://github.com/showheyohtaki/motion-prompt/blob/683ecca0548a1754ada141d10dc3a009d4c59bef/packs/artstyle/pack.js#L5-L11)

Ilia translates the Japanese labels drawn in the examples into English. Each pack retains its animation functions, timing and upstream credits.

When changing preview frames, run `python scripts/render-motion-prompt-posters.py` from the open-source repository root. The script requires a working Python Playwright and Chromium setup. Set `ILIA_CHROMIUM_CHANNEL=chrome` to use a local Chrome installation.
