# Motion Prompt 独立动效预览

**简体中文** · [English](./UPSTREAM.en.md) · [Italiano](./UPSTREAM.it.md)

本目录为 Motion Prompt 的 240 个 Canvas 样例提供可播放预览。作者为大滝昇平（Shohei Ohtaki），使用 MIT 许可。

上游代码锁定在 [`683ecca0548a1754ada141d10dc3a009d4c59bef`](https://github.com/showheyohtaki/motion-prompt/tree/683ecca0548a1754ada141d10dc3a009d4c59bef)。`runtime.js` 对应上游的 `assets/runtime.js`。各包沿用上游 `packs/<name>/pack.js` 路径。上游 [许可证](./LICENSE) 与 [第三方声明](./THIRD-PARTY-NOTICES.md) 随目录分发。

第 193–216 号的 `artstyle` 包在 Canvas 中呈现线稿切换、画风渐显与缩放。该包使用上游随 MIT 许可公开的 27 张插画，保留原文件。预览播放器等待插画就绪后再启动。Ilia 只调整了本包的图片加载方式，以便在隔离预览框中读取随包分发的图片。摄影效果包 `photo` 用手绘几何图形示意光照和镜头效果。 [画风包作者与图片许可声明](https://github.com/showheyohtaki/motion-prompt/blob/683ecca0548a1754ada141d10dc3a009d4c59bef/packs/artstyle/pack.js#L5-L11)

Ilia 将示例绘制的日文界面文案改为英文。原有动效绘制函数、时间参数和出处随包保留。

修改预览帧时，从开源仓库根目录运行 `python scripts/render-motion-prompt-posters.py`。该脚本需要可用的 Python Playwright 和 Chromium，也可通过 `ILIA_CHROMIUM_CHANNEL=chrome` 使用本机 Chrome。
