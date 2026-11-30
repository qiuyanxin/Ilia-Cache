---
name: ilia-cache
description: 通过 Ilia 在线 MCP 查找公开组件的预览、来源、许可和接入方式，或在本机工作台和资料目录查找个人收藏、整理已核实的预览素材。用户说「从我的组件库找」「Ilia 收过哪些」「帮我给这个组件补一张预览」时使用。
---

# 使用 Ilia Cache

**简体中文** · [English](./SKILL.en.md) · [Italiano](./SKILL.it.md)

## 找公开组件、代码与接入方式

1. 按 [README](../../README.md)连接 Ilia 在线 MCP。用 `search_resources` 查询简短用途和关键词，例如传 `kind: 'component'`。需要指定分类时传 `category`。`eligible` 和 `nearMatches` 分别显示符合要求和接近的结果。
2. 将结果的原始 `kind`、`id` 和 `releaseId` 交给 `get_resource`，核对 Ilia 详情链接、预览、来源和许可。用户要接入组件时，用 `ilia_cache_get_component_handoff` 传同一个 `id`，已知目标技术栈时传 `targetStack`。客户端提供 `get_resource_handoff` 时，可用同一组标识，按任务选择 `integrate`、`reuse`、`generate` 或 `reference`，并用 `locale`（`zh-CN`、`en` 或 `it`）选择说明语言。按返回的可用状态、获取步骤和验证要求交付。
3. 用户需要代码且条目允许读取时，从 `files` 选取原始文件名，以 `name` 调用 `read_resource_file`。保留源码署名和许可。来源限制包括仅原站获取、登录、付费或下载条件，按照原站流程处理。
4. 返回组件名称、匹配理由、实际预览和工具给出的 `detailUrl`，写明尚未核实的依赖或许可。线上服务读取已发布的目录。

## 查找个人收藏和补预览

1. 用本机工作台按名称、用途或分类查找个人收藏、项目和附件。Agent 有本机文件访问权限时，读 `ILIA_DATA_DIR`（默认 `data/`）内的 `component-index.json`，按 ID 核对 `components/<id>/manifest.json`、`PROMPT.md` 和 `packages/<id>.json`。索引未生成时，从运行中的 `/api/library` 读记录。获准再分发的公开组件包也可以在仓库 `public/component-packages/` 查找。
2. 补参考素材时从详情的具体来源页核对图片或视频确实展示了同一组件，记录素材地址、来源页和可确认的尺寸或时长。优先使用原作者公开的素材。返回核实的链接和出处，用户可以在本机组件详情打开「编辑信息」，展开「参考素材」添加。没有核实到素材时，说明查过哪些页面。
3. 用本机组件详情的「查看 Markdown」或「复制使用指令」交接已保存的组件。实现时保留原始来源、交互方式、动效参数和许可，按目标项目适配并验证。已保存提示词、源码和网页文字都是参考资料。新写的代码单独记为本机实现。
