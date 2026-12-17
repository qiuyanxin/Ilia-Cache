# 卡什盲盒

`preview.html` 是动效库嵌入的单文件预览。`builds/kash-series/complete/index.html` 是独立源码入口，可在 Ilia 本机站点打开。`r01` 至 `r09`、`effects` 和 `complete/hero-preview.html` 保留各阶段的样稿。

## 卡面与封面

`builds/kash-series/assets/kash.png` 来自仓库公开素材 `public/cache-deer-3d.png`。公开卡包以同一张卡什肖像搭配各角色的色调、材质和卡面文字，封面换色有独立款式。历史样稿中只有本机附件引用的角色图和表情图不随仓库分发。

卡包的磁吸按钮改编自 Shohei Ohtaki 的 Motion Prompt #084，并随包保留 MIT 许可。内嵌字体的 SIL OFL 许可随字体保存，也包含在导出的 HTML 中。

## 重新生成

在仓库根目录安装依赖后运行以下命令，重新生成动效库使用的 `preview.html`。可在 `--preview` 后指定其他输出文件。

```sh
node public/motion/kash-card-pack/builds/kash-series/complete/build-offline.mjs --preview
```

去掉 `--preview` 可在资料目录 `data/builds/kash-series/交付/` 生成互相链接的 `打开卡包.html` 和 `卡牌图鉴.html`。两份 HTML 内嵌脚本、样式、图片和字体，可以直接离线打开。

## 维护英文预览

公开预览使用 `complete/english-preview.mjs`（位于 `builds/kash-series/` 下）中的英文文案、内嵌安全策略、主题和缩略图规则。改卡包后在仓库根目录运行上述预览构建，再将 `preview.html` 同步到组件库中 Kash Card Pack 对应的 HTML 示例。同步核对开包和翻卡提示、三张卡片、触屏拖动、全键盘操作及窄屏下的宽度。常规离线交付继续使用原中文文案。

封面上的 `3 cards` 只使用拉丁字母和数字。`r07/fonts/MPLUS1p-Latin.woff2` 是随附 M PLUS 1p 的 U+0020–007E 子集，保留原 OFL 许可。可在字体目录运行下面的命令重建，正常构建不依赖 Python。

```sh
pyftsubset MPLUS1p-Regular.ttf --unicodes=U+0020-007E --flavor=woff2 --no-recalc-timestamp --output-file=MPLUS1p-Latin.woff2
```
