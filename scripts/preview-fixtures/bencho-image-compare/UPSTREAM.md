# Bencho Image compare 预览来源

2026 年 11 月 30 日从 Bencho 官方注册表取得 `Compare.tsx`、`Compare.css` 和 `bencho-tokens.css`，这三个文件保留原始内容。Ilia 的 `preview.tsx` 和 `preview.css` 负责挂载组件，并用 CSS 画出同一场景的灰度和彩色两层。预览保留上游的拖动、弹性和键盘操作。

- [组件](https://bencho.dev/blocks/image-compare) · [组件注册表](https://bencho.dev/r/image-compare.json) · [样式令牌](https://bencho.dev/r/bencho-tokens.json)
- 作者 Lorenzo Cabra，MIT。 [官网许可](https://bencho.dev/licence) · [随附许可证原文](https://github.com/cabralorenzo/bencho/blob/2702ce8f983519794a9268bb61abd8c282b66fa7/LICENSE)
- 运行 `npm run build:previews`，构建会把上游和依赖的许可一起写入预览 HTML。
