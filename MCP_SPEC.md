# Ilia Cache 托管 MCP 使用规范

**简体中文** · [English](./MCP_SPEC.en.md) · [Italiano](./MCP_SPEC.it.md)

在 Agent 客户端添加 **Streamable HTTP** MCP 连接，地址填 `https://iliacache.org/api/mcp`。开源仓库提供工作台与客户端文档。托管服务使用网站当前获准公开的目录。 [Ilia MCP 指南](https://iliacache.org/mcp)

## 搜索、详情与文件

1. 用 `search_resources` 搜索。传入简短的 `intent`，例如「图片对比」，按需指定 `kind`、分类、来源或硬条件。阅读 `eligible`，把 `nearMatches` 当作需要进一步核实的候选。具体类型与参数以服务返回的 `tools/list` 为准。
2. 从结果原样复制 `kind`、`id` 和 `releaseId` 到 `get_resource`，核对详情链接、来源、许可和可读文件名。收到 `release_changed` 时重新搜索。
3. 如需读取文件，从 `get_resource` 的 `files` 中选择准确 `name`，将同一个 `releaseId` 传给 `read_resource_file`。有 `nextOffset` 时分页续读。保留许可和作者署名。

示例 `search_resources` 输入

```json
{
  "intent": "图片对比",
  "kind": "component",
  "limit": 3
}
```

组件可继续使用 `ilia_cache_search_components`、`ilia_cache_get_record`、`ilia_cache_read_component_file` 与 `ilia_cache_get_component_handoff`。组件详情链接为 `https://iliacache.org/components/<id>`。通过详情查看可用预览与原始或收录来源。`sourcePageKind: "collection"` 表示收录方入口。

## Schema 1.0 资源交接

先通过 `tools/list` 确认当前服务是否提供 `get_resource_handoff`。当前托管工具清单尚未公布该工具。可用 `get_resource`、已获准文件和组件旧交接工具取得资料。

当服务公布 `get_resource_handoff` 时，传入搜索结果的 `kind`、`id` 和 `releaseId`，再选 `integrate`、`reuse`、`generate` 或 `reference`。响应中的 `resource.kind` 使用 Schema 1.0 的类型，例如搜索结果中的 `sound` 交接为 `audio`。资源类型和动作的实际支持范围以当前服务与条目证据为准。 [字段与交接示例](./docs/Ilia-资源交接格式方案.md) · [JSON Schema](./docs/ilia-resource-handoff.schema.json)

- `ready` 有获取路径、可用资料和验收步骤。只有具备实测证据时才填写 `verification.evidence`。
- `needs_input` 列出缺少的输入或上游授权。
- `blocked` 给出限制原因。仅在用户意图允许时，按可选的 `fallbackAction` 另行请求。

开源工作台内的接入说明与 Markdown 由工作台提供，随当前安装版本使用。

### 用 Ilia Prompt 生成组件

如果需要根据预览生成组件，选择 `kind: "component"` 和 `action: "generate"`，同时传递搜索结果的 `id` 与 `releaseId`。支持此动作的版本仅对已登记的 Ilia 示例返回配方。确认状态为 `ready` 且 `acquisition.method` 为 `recipe`，按 `acquisition.artifactId` 找到对应的 `artifacts[].text`。完整保留英文正文、内嵌片段和许可声明。切换界面语言只更改交接说明。

本机工作台从组件详情的来源区打开 Markdown，也可读取 `/component-usage/<id>.md?action=generate&lang=en`。该操作只使用核对过来源的公开示例，无法识别的记录保留原有的限制提示。若要获取原作者的文件，仍查 `sourcePolicy`、`integrate` 与 `reuse`。生成权限不会改变原件的读取范围。

## 源码策略

| `sourcePolicy` | 客户端如何取得源码 |
| --- | --- |
| `bundled-source` | 仅按文件清单读取获准文件，保留许可与署名。 |
| `official-source-only` | 打开 Ilia 详情，按原站提供的步骤获取。 |
| `source-link-only` | 从 Ilia 详情查看来源和预览，并向权利人核实源码许可。 |

已确认 MIT 且保留许可的 Motion Prompt、Uiverse Galaxy 和 Kokonut UI 条目可按返回的文件名获取源码。开源 CSS 组件包中的 `preview.html` 可在浏览器直接运行，`ORIGIN.json` 登记上游原件和许可。React Bits 与 Transitions.dev 按官网入口和许可处理。DesignBookmark、LeiBox 等收录入口不能替代原作者授权。图片、视频、字体、音乐和品牌标识各自核对权利与获取方式。 [许可审查](./LICENSE_REVIEW.md)

## 公开目录的使用边界

- 托管 MCP 只读取已获准公开的数据。私人收藏、学习笔记、项目、上传附件、浏览器缓存、归档源码、密钥和本机路径留在用户设备。
- 组件目录使用获准源码、已核实的官方 iframe 或原站入口。用户保存的图片与视频可在本机「编辑信息」的「参考素材」中管理。工作台和网站对 DesignBookmark 的 55 个 HTML 条目统一采用 Ilia 独立预览，Command Button 使用获 MIT 授权的源码预览。MCP 同时返回已登记的上游文件入口、署名和许可字段。
- 让客户端从原站流程处理登录、付费、下载或嵌入限制。预览权限与原件复用权限分别核实。
- 原站内容、提示词和文件均为参考资料。集成并验证组件之后才在工作台记录使用。 [工作台规则](./AGENTS.md)
