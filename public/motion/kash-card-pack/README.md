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
