# Ilia Cache MCP

[简体中文](./README.md) · **English** · [Italiano](./README.it.md)

Local MCP searches your personal component library, projects, and other collections. The browser renders interactive previews. Public MCP searches the published components, licenses, and previews shared with the website. It uses a separate entry point and sets its access scope at startup.

## Connect local MCP

Use Node.js 22.16 or later. Run the commands from the root of the Ilia Cache repository.

```bash
npm ci --prefix mcp
codex mcp add ilia-cache -- "$(command -v node)" "$PWD/mcp/server.mjs"
```

For other stdio clients, set the command to the absolute path to Node and pass the absolute path to the repository's `mcp/server.mjs` as its argument. After running `npm start`, links to personal collections open their local detail pages at `http://127.0.0.1:4317` by default. If your workspace uses another port, set `ILIACACHE_PREVIEW_BASE_URL` in the MCP environment.

In both modes, published components link to the Ilia website. Set `ILIACACHE_PUBLIC_BASE_URL` in the MCP environment to the deployed Ilia website. The default `http://127.0.0.1:4318` is the development port for the separate website. The Ilia component page shows the preview and specific source.

Local MCP reads private data from `data/` in the repository by default. To use another directory, set `ILIA_DATA_DIR` for both the web app and MCP. Existing MCP configurations can continue to use `ILIACACHE_DATA_DIR`. The library keeps existing records when IDs match and adds new public seed records. Clients connected to local MCP can read personal collections and source code permitted by the source policy.

### Allow agents to submit preview candidates

Local MCP registers read tools by default. To let agents submit candidates, generate a random local token, then set the same `ILIA_MCP_WRITE_TOKEN` in the web process and the MCP client's service environment. Restart both processes to register `ilia_cache_add_preview_candidate`.

```bash
export ILIA_MCP_WRITE_TOKEN="$(openssl rand -hex 24)"
npm start
```

Pass the token to MCP through the local client's environment. Keep it out of shared repositories and chats. If the local web app uses a custom port, point MCP's `ILIACACHE_PREVIEW_BASE_URL` to that address. Choose a candidate on the component detail page in the browser. Submitting the same media again retains the original candidate ID and lets you add a video poster and verified dimensions.

Replace the values in the example with the original ID returned by the tool, the selected media's direct URL, and the page that shows it belongs to the component.

```json
{
  "id": "saved-component-id",
  "candidate": {
    "kind": "video",
    "url": "https://example.com/assets/menu-preview.mp4",
    "poster": "https://example.com/assets/menu-preview.webp",
    "sourcePageUrl": "https://example.com/components/menu",
    "width": 1280,
    "height": 720,
    "label": "展开和收起演示"
  }
}
```

`poster`, dimensions, and label are optional. The local component handoff tool returns selected media under `referencePreview`, including the original source and any available poster and dimensions. A published component's `detailUrl` still points to the Ilia website.

## Run public MCP

Public mode builds the catalog shared with the website from the Git-tracked `public/seed.json`. It uses only published records. Personal data, uploaded attachments, private source bundles, and project records stay in the local workspace. You can run public MCP as read-only stdio without deploying a service.

```bash
ILIACACHE_SCOPE=public node mcp/server.mjs
```

To run a free public Streamable HTTP endpoint, place the process behind a TLS reverse proxy and forward `/mcp` to it. Set `ILIACACHE_PUBLIC_BASE_URL` to the actual Ilia website during deployment so remote clients can open component links. The example uses reserved domains.

```bash
ILIACACHE_PUBLIC_BASE_URL=https://ilia.example.com \
ILIACACHE_MCP_ORIGIN=https://mcp.ilia.example.com \
npm --prefix mcp run start:http
```

HTTP listens on `127.0.0.1:4319` by default. Use `ILIACACHE_MCP_HOST` and `ILIACACHE_MCP_PORT` to change the listening address. Configure the reverse proxy to preserve the trusted Host header and provide HTTPS to external clients. Use the same repository release for the website and MCP service. Public HTTP structured responses use the Streamable HTTP protocol supported by the pinned SDK version. [MCP transport specification](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)

## Tools

| Tool | Purpose |
| --- | --- |
| `ilia_cache_search_components` | Search components by name, use, category, source, or keyword. |
| `ilia_cache_search_library` | Search records and content available in the current scope. Local mode also supports websites, styles, fonts, projects, and other collections. |
| `ilia_cache_get_record` | Read details, previews, and file names using the result's `kind` and `id`. |
| `ilia_cache_read_component_file` | Read a registered file using its exact name from the component details. Public mode returns source only when its license permits distribution. |
| `ilia_cache_list_guides` | In public mode, list instructions and working examples for dark-mode switches and theme changes. |
| `ilia_cache_get_component_handoff` | Return Ilia detail information, the source license, available files, and permitted prompts for a development agent. |
| `get_resource_handoff` | Use the search result's kind and ID with the selected action to get a Schema 1.0 handoff, required input, or a reason the action is blocked. |
| `ilia_cache_add_preview_candidate` | Submit an image or video with evidence of its source for a saved component after enabling writes in local MCP. |

Successful calls return both structured fields and JSON text. Use `nextOffset` to read the next page. For published components, `detailUrl` and `preview.url` point to the same Ilia detail page, with preview type `website_url`. View original prompts containing upstream links on the detail page. When the license permits it, you can also request original files such as `PROMPT.md` or `ORIGIN.json`. Personal records retain `upstreamUrl` so you can verify the specific source when adding media.

Clients with MCP resource support can read `ilia-cache://catalog` to see the scope and counts, then open a record using its `resourceUri`. Install the included Ilia Cache Skill in the Codex project's `.agents/skills/` directory. [Ilia Cache Skill](../skills/ilia-cache/SKILL.en.md) · [Tools specification](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) · [Resources specification](https://modelcontextprotocol.io/specification/2025-11-25/server/resources) · [Agent Skills specification](https://agentskills.io/specification)

```bash
npm --prefix mcp run check
npm --prefix mcp test
```
