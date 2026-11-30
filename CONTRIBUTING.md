# 参与 Ilia Cache

**简体中文** · [English](./CONTRIBUTING.en.md) · [Italiano](./CONTRIBUTING.it.md)

Ilia Cache 的开源仓库维护本机设计资料库和公开目录的来源规则。欢迎改进录入、预览、搜索、数据兼容和使用文档。

## 从干净检出开始

需要 Node.js 22.16 或更新版本。验证使用仓库自带的公开目录和临时资料库。

```sh
npm ci
npm run verify
npm start
```

打开 [本机工作台](http://127.0.0.1:4317/)。手动测试迁移或删除流程时，把 `ILIA_DATA_DIR` 指向单独的测试目录。

`npm run check` 自动检查仓库根目录、`lib/`、`public/`、`public/motion-prompt-preview/`、`scripts/`、`test/` 中直接存放的 JavaScript 文件。`npm run verify` 还会运行本机工作台的测试。

修改预览源文件后，运行 `npm run build:previews` 重建仓库自带的示例。预览原件与上游来源记录在 `scripts/preview-fixtures/`。

## 找到要改的代码

| 改动 | 入口 |
| --- | --- |
| 录入、编辑与预览 | `component-records.mjs`、`preview-builder.mjs`、`public/local-component-editor.mjs` |
| 组件目录、筛选与搜索 | `public/component-browse.mjs`、`public/component-directory-controls.mjs`、`public/component-search.mjs` |
| 组件卡片与详情 | `public/component-card.mjs`、`public/component-detail-preview.mjs`、`public/component-detail-tabs.mjs` |
| 源码浏览与复制 | `public/component-source-panel.mjs`、`public/workspace-copy.mjs` |
| 本机参考素材与收藏 | `public/reference-media-model.mjs`、`public/local-component-actions.mjs`、`public/favorites.mjs` |
| 页面库与首页 | `public/page-library-view.mjs`、`public/home-page-view.mjs` |
| 工作台样式、动效和主题 | `public/global.css`、`public/springs.mjs`、`public/workspace-theme.mjs` |
| 界面与目录翻译 | `public/i18n.mjs`、`public/catalog-i18n.mjs` |
| 组件使用指令与 Markdown | `lib/component-handoff.mjs`、`lib/component-handoff-markdown.mjs` |
| 本机数据、备份与索引 | `lib/library-sqlite.mjs`、`scripts/library-db.mjs`、`library-index.mjs` |

## 验证界面改动

分别用鼠标和键盘打开一个组件、切换页签并返回目录。核对来源链接和筛选状态，在窄屏和启用系统「减少动态效果」时重复受影响的操作。

验证本机参考素材编辑器时，先将 `ILIA_DATA_DIR` 指向专用测试目录并启动工作台。以下浏览器测试使用 Python Playwright 和 Chrome，会在该资料库写入测试组件。

```sh
python scripts/check-workbench-reference-editor.py --oss http://127.0.0.1:4317
```

私人收藏、上传附件和带分发限制的第三方源码保存在本机。公开目录的新增条目请带可核对的具体来源、作者和许可。结构、来源政策或公开字段发生变化时，请更新相应测试和 `MCP_SPEC.md`。

## 生成待审核的公开目录

将逐项审核过的记录写成含 `resources` 的 JSON。获准公开源码的包放在 JSON 旁的 `packages/` 目录，每个文件以组件 ID 命名。

```sh
node scripts/build-public-library.mjs --reviewed-input /path/to/reviewed.json --output /path/to/new-release
```

脚本先检查所有声明公开的包和来源许可，再一次生成新目录，里面有 `seed.json` 和对应的 `component-packages/`。省略 `--output` 会生成到脚本打印的临时路径。在开源仓库检视这两个产物的差异后，通过正常提交更新公开目录。

## 修复派生索引

本机资料的主文件是 `data/library.sqlite`。如果组件索引缺失或损坏，关闭本机服务后运行 `npm run rebuild:index`。这条命令只重建组件索引、清单和派生文件。迁移或更换电脑前备份整个 `data/`。
