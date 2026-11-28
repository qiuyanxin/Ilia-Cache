# Ilia 资源交接格式方案

Schema 1.0 · [JSON Schema](./ilia-resource-handoff.schema.json)

Ilia 用同一份交接格式描述组件、网页、媒体、字体、风格和文字资料。**一个条目只有一个主类型，一次交接只处理一个动作，也只返回一个状态。** 选中的动作决定这次应提供哪些素材和步骤。网站可从相同数据生成中英意 Markdown 和一句话使用指令。

## 当前素材如何归类

选主类型时看用户要取得或使用的内容。一个组件附带的演示视频仍是组件的预览。该视频单独被收藏并有自己的记录时，才作为 `video` 交接。表中动作是常见用途，实际可用性由每条记录的证据和许可决定。

| `resource.kind` 单选值 | 对应现有资料 | 常见交接内容 |
| --- | --- | --- |
| `component` | UI 组件、可运行的动效或交互实现，包括 Ilia 原创和第三方组件 | 接入代码或通过预览参考。给出框架、依赖、安装路径、最小用法和关键交互。 |
| `website` | 网站库的整站收藏 | 提供站点入口和代表页面，描述可观察的布局、导航或设计模式。 |
| `page` | 页面库中的具体网页、网页参考和页面模板 | 提供具体页面和可观察规格。有可用模板时给出接入路径、路由和依赖。 |
| `image` | 独立图片，包括摄影、插画、网页截图、Pinterest 或上传图片 | 在许可覆盖时提供原件或生成参考。记录已知格式、尺寸或画幅。 |
| `video` | 独立视频，包括镜头、动画参考、公开视频和上传视频 | 提供播放入口、授权获取路径或生成说明。记录已知画幅和时长。 |
| `audio` | 音效库条目，包括合成音效配方。可表示单独交接的音频文件。 | 交付音频或合成配方，核对格式、时长和播放。现有 `sound` 可映射为此类型。 |
| `font` | 字体库和自定义字体 | 提供字体家族、所需字重、官方安装或下载方式及许可，检查渲染。 |
| `style` | 设计风格和作为风格条目管理的摄影与画风 | 交付文字规格、提示词或获准使用的样例，列出需要保留的视觉特征。 |
| `prompt` | 独立保存的图片、视频、组件或通用提示词 | 交付原文或可用配方，给出所需输入和期望输出。父条目附带的提示词继续随父条目返回。 |
| `note` | 独立的学习记录、文字笔记、待整理的原文或泛参考链接 | 交付已授权的原文或摘要和来源。学习笔记和私人随手记留在私有范围。 |
| `file` | 格式暂未识别或不属于上述媒体类型的独立附件 | 给出可信文件类型和访问方式。能确认类型时优先用对应的 `image`、`video`、`audio` 或 `font`。 |

旧 `asset` 按已核实媒体类型映射，未知时用 `file`。`lesson` 通常映射为 `note`。`capture` 和旧 `resource` 按正文、链接和附件中独立收录的内容映射。动画与镜头、摄影与画风属于工作台分组，按实际交付对象归入 `component`、`video`、`image` 或 `style`。Pinterest 收藏夹、项目、待选、收藏状态、站点摘要、设置和来源记录继续组织或补充素材。兼容旧 MCP 搜索类型和原始 ID，交接主类型只在这份新格式中使用。检索原记录需要其原有 `kind + id`。 [现有 MCP 规范](../MCP_SPEC.md) · [现有类型](../lib/catalog-search.mjs) · [本机目录](../mcp/catalog.mjs)

## 字段规则

「单选」是固定枚举中的一个字符串。「多项」是 JSON 数组。枚举区分大小写。自由填写的文本使用非空字符串。选填值缺失时省略字段。对象字段以 Schema 为准。顺序列表按交付顺序填写。`action` 由用户选择或由 Agent 从需求确定，`status` 由交接工具根据已知事实计算。维护者编辑条目、路径、许可、要求和步骤。

| 顶层字段 | 类型与必填条件 | 值与填写方法 |
| --- | --- | --- |
| `schemaVersion` | 字符串，必填 | 首版固定 `"1.0"`。 |
| `releaseId` | 字符串，选填 | 线上目录发布标识，使用搜索返回值。私有记录没有该值时省略。 |
| `resource` | 对象，必填 | 资源身份和已知来源，见下表。 |
| `action` | 单选，必填 | `integrate` 接入可用实现。`reuse` 使用原件。`generate` 按已有配方生成新内容。`reference` 读取参考信息。一个资源可支持多个动作，分别请求。 |
| `status` | 单选，必填 | `ready`、`needs_input`、`blocked`，见状态表。 |
| `reason` | 对象，条件必填 | `needs_input` 或 `blocked` 时填写，见状态表。 |
| `requirements` | 对象，选填 | 按实际需要填写目标环境、前置条件或输出规格。 |
| `acquisition` | 对象，`ready` 必填 | 一条适合当前请求的获取和使用路径。其他状态省略。 |
| `artifacts` | 对象数组，`ready` 至少一项 | 本次动作可使用的内容或入口。每项恰好一种载体。其他状态省略。 |
| `verification` | 对象，`ready` 必填 | `checks` 为至少一项的自由文本数组，说明接入后怎样验收。`evidence` 为选填的自由文本，记录已有实测的环境、版本和范围。其他状态省略。 |
| `presentation` | 对象，选填 | `locale` 单选 `zh-CN`、`en`、`it`，填写实际语言。`instruction` 是必填的一句使用指令或下一步。`markdownUrl` 是选填的可访问链接。Markdown 也可随工具响应渲染。 |

| 对象 | 子字段的类型和取值 |
| --- | --- |
| `resource` | 必填 `id` 字符串，保留原目录 ID。`kind` 为上表中的单选值。`title` 为自由文本。选填 `detailUrl` HTTP(S) 链接、`source` 对象。 |
| `resource.source` | 一项或多项已知信息。`primaryUrl`、`collectionUrl` 为 HTTP(S) 链接。`author`、`collectionName`、`version` 为文本。`version` 指上游版本或提交。只掌握收录方时填写收录信息。 |
| `reason` | `code` 单选，`message` 必填自由文本。`fields` 为去重的枚举数组，值为 `framework`、`language`、`styling`、`version`、`input`、`output`、`authorization`。`helpUrl` 选填 HTTP(S) 链接，`fallbackAction` 选填另一个动作。 |
| `requirements` | `target` 对象选填 `framework`、`language`、`styling`、`version`。前三项为可扩展的小写标识，例如 `react`、`typescript`、`tailwindcss`，版本为自由文本。`prerequisites` 是选填文本数组，每项列一个依赖、配置或输入。`output` 是选填对象，至少写一项 `mediaType` MIME、`widthPx` 和 `heightPx` 正整数、`durationSeconds` 正数、`aspectRatio` 为 `宽:高` 的正整数比，例如 `4:5`。只填已知或所要求的值。 |
| `acquisition` | `method` 单选 `package`、`registry`、`file`、`link`、`recipe`、`inline`。`artifactId` 必填，指向 `artifacts` 中的一项。`steps` 必填有序文本数组，包含实际获取和使用步骤。`package` 方法另要求 `packageName` 字符串，可填 `packageVersion` 字符串。 |
| `artifacts[]` | 必填 `id` 字符串和 `role` 单选 `source`（实现）、`material`（素材）、`preview`（预览）、`guide`（说明或笔记）、`recipe`（生成配方）。`url`（HTTP(S)）、`fileName`（从受权工具返回的文件名）或 `text`（内联文本）三选一。`mediaType` MIME、`license` 自由文本、`licenseUrl` HTTP(S) 链接选填。许可按每一项记录。 |

`package`、`registry` 和 `link` 引用带 `url` 的条目。`file` 引用文件 URL 或工具登记的 `fileName`。`inline` 引用含 `text` 的条目。`recipe` 引用 `role: "recipe"` 的条目。`artifacts` 中的 `id` 在同一响应内唯一。JSON Schema 校验结构，读取方另外检查跨字段引用、动作、访问范围和许可。

`generate` 的可执行路径需要配方。生成配方可列出输入和预期结果，实际模型与参数写在适用的配方里。`reuse` 必须有可合法取得原件的入口。预览只有在进一步核实其获准作为生成输入时，才可以随该动作提供。

## 状态与动作怎么决定

| `status` 单选值 | 条件和必填项 | `reason.code` 单选值 |
| --- | --- | --- |
| `ready` | 当前动作已有适用路径。返回 `acquisition`、`artifacts` 和 `verification`，按需给出 `requirements`。 | 省略 `reason`。 |
| `needs_input` | 已有可走的路径，需要补充用户输入或完成上游授权。返回 `reason`，`fields` 至少一项。授权用 `authorization`，已知官方入口时给 `helpUrl`。 | `missing_input`、`authorization_required` |
| `blocked` | 当前动作无可执行路径。返回 `reason`，省略 `fields`。有可行替代动作时可返回 `fallbackAction`，由用户或 Agent 在用户意图允许时重新请求。 | `unsupported_action`、`incompatible`、`restricted`、`unverified`、`unavailable` |

`incompatible` 表示已知与目标条件冲突，`unverified` 表示目录证据不足，`restricted` 表示许可或访问范围挡住当前动作，`unavailable` 表示路径或文件已失效。查无记录、参数非法或目录版本变化沿用现有工具错误。`ready` 表示能执行所选动作，实际验证结果记录在 `evidence`。仅有可查看素材时，`reference` 可以返回 `ready`，同一资源的 `reuse` 仍可返回 `blocked`。

## 三个交接示例

Stack Panel 在与目标项目匹配时走官方注册表。示例的 `evidence` 只覆盖此前实测的操作。

```json
{
  "schemaVersion": "1.0",
  "resource": {
    "id": "builtin-stack-panel",
    "kind": "component",
    "title": "Kokonut UI Stack Panel",
    "source": { "primaryUrl": "https://kokonutui.com/docs/navigation/stack-panel" }
  },
  "action": "integrate",
  "status": "ready",
  "requirements": {
    "target": { "framework": "react", "styling": "tailwindcss" },
    "prerequisites": ["项目配置了 shadcn 和 @/lib/utils 中的 cn。"]
  },
  "acquisition": {
    "method": "registry",
    "artifactId": "upstream-registry",
    "steps": ["在目标项目运行 npx shadcn@4.23.1 add https://kokonutui.com/r/stack-panel.json。", "按官方文档添加设置首页与外观子页。"]
  },
  "artifacts": [
    { "id": "upstream-registry", "role": "source", "mediaType": "application/json", "url": "https://kokonutui.com/r/stack-panel.json", "license": "MIT" }
  ],
  "verification": {
    "checks": ["构建项目。", "打开子页，分别用返回按钮和 Escape 返回并检查焦点。"],
    "evidence": "React 19、Tailwind 4 和 Chrome 实测。打开动画结束后 Escape 可返回，动画中立即按键会被忽略。"
  }
}
```

只有预览的图片无法交付原件。假设示例可继续请求 `reference`。

```json
{
  "schemaVersion": "1.0",
  "resource": { "id": "example-image", "kind": "image", "title": "网页截图" },
  "action": "reuse",
  "status": "blocked",
  "reason": { "code": "restricted", "message": "目前只核实了预览权限。", "fallbackAction": "reference" }
}
```

假设已登记的视频配方需要画幅。补齐后重新获取同一动作的交接，届时 `requirements.output` 可返回所选画幅和已知时长。

```json
{
  "schemaVersion": "1.0",
  "resource": { "id": "example-video", "kind": "video", "title": "产品开场镜头" },
  "action": "generate",
  "status": "needs_input",
  "reason": { "code": "missing_input", "message": "请选择竖屏 9:16 或横屏 16:9。", "fields": ["output"] }
}
```

## MCP 接入与当前范围

`search_resources` 返回原目录的 `kind` 和 `id`。把两项原样交给 `get_resource_handoff`，再传所选 `action`。可选 `target` 和 `output` 沿用上表，`input` 可说明视觉主体，`locale` 选择说明语言，`releaseId` 从搜索结果复制。组件和音效保留原有交接方式、旧工具和本机 Markdown。配方原文使用条目已有语言。

| 目录 | 当前可交接的路径 |
| --- | --- |
| 独立公开 MCP | 从已审核网站、页面、字体目录交付参考。奇绩字体提供官方 WOFF2 与许可。 |
| 线上 MCP | 读取当前发布版中可查到的记录，沿用发布版的 `releaseId`，检查上游来源和文件权限。 |
| 本机 MCP | 查看网站、页面、风格和字体参考。私人图片、视频、音频和其他附件通过本机入口打开，提示词与文字笔记可用内联参考。Ilia 自撰的风格配方需要主体后才能交付，第三方参考图保持在参考范围。 |

项目、Pinterest 收藏夹、站点摘要和设置可由原工具继续读取。在交接工具中，组织记录返回 `blocked` 与 `unsupported_action`，请选择具体资源。只有已登记的路径与授权支持接入、原件复用或生成配方。上游 Prompt 和 Markdown 作为来源资料，`bundled-source` 等现有源码规则继续生效。 [当前许可规则](../LICENSE_REVIEW.md)

MCP 把交接交给用户的 Agent 执行。 [标准参考](./资源交接协议标准参考.md)
