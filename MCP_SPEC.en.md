# Ilia Cache hosted MCP guide

[简体中文](./MCP_SPEC.md) · **English** · [Italiano](./MCP_SPEC.it.md)

Add `https://iliacache.org/api/mcp` as a **Streamable HTTP** MCP connection in your agent client. This open-source repository provides the workbench and client documentation. The hosted service uses the site's approved public catalog release. [Ilia MCP guide](https://iliacache.org/mcp)

## Search, details, and files

1. Call `search_resources` with a short `intent`, such as “image comparison.” Add a `kind`, category, source, or hard requirement as needed. Read `eligible` and verify any candidates listed in `nearMatches`. Use `tools/list` to check the service's supported kinds and parameters.
2. Copy `kind`, `id`, and `releaseId` from the search result into `get_resource`. Check the detail URL, source, license, and file list. Search again if the service returns `release_changed`.
3. To read a file, pass its exact `name` from `get_resource` and the same `releaseId` to `read_resource_file`. Use `nextOffset` to continue reading. Keep the license and attribution.

Example `search_resources` input

```json
{
  "intent": "image comparison",
  "kind": "component",
  "limit": 3
}
```

Components also support `ilia_cache_search_components`, `ilia_cache_get_record`, `ilia_cache_read_component_file`, and `ilia_cache_get_component_handoff`. The component detail URL is `https://iliacache.org/components/<id>`. It shows available previews and the original or collection source. `sourcePageKind: "collection"` identifies a collecting site.

## Schema 1.0 resource handoff

Check `tools/list` for `get_resource_handoff`. The current hosted tool list has yet to advertise it. Use `get_resource`, authorized files, and the existing component handoff tool to retrieve material.

When the service advertises `get_resource_handoff`, pass `kind`, `id`, and `releaseId` from search and choose `integrate`, `reuse`, `generate`, or `reference`. The response uses Schema 1.0 resource kinds. For example, search kind `sound` maps to `audio`. Availability depends on the current service and evidence for the resource. [Fields and examples](./docs/Ilia-资源交接格式方案.md) · [JSON Schema](./docs/ilia-resource-handoff.schema.json)

- `ready` provides an acquisition path, allowed material, and checks. `verification.evidence` records actual tests where available.
- `needs_input` identifies missing input or upstream authorization.
- `blocked` explains the restriction. Request the optional `fallbackAction` separately when it fits the user's intent.

The installed workbench provides its own integration guidance and Markdown.

### Generate a component with the Ilia Prompt

For an implementation based on the preview, request `kind: "component"` and `action: "generate"` with the search result’s `id` and `releaseId`. On versions that support this action, only registered Ilia examples carry recipes. Check for `status: "ready"` and `acquisition.method: "recipe"`. Find the artifact named by `acquisition.artifactId` and use its entire `text`, including any code and license notices. The prompt stays in English when you change the language of the instructions.

In the local workbench, open Markdown under Source & license or use `/component-usage/<id>.md?action=generate&lang=en`. The workbench checks the saved source against the reviewed catalog first. For original author files, check `sourcePolicy`, `integrate` and `reuse`. Generating an example does not grant access to restricted originals.

## Source policy

| `sourcePolicy` | How the client obtains source |
| --- | --- |
| `bundled-source` | Read authorized files from the file list and retain license and attribution. |
| `official-source-only` | Open the Ilia detail and follow the original site's instructions. |
| `source-link-only` | Use the Ilia detail to view the source and preview. Confirm source-code permission with the rights holder. |

Reviewed MIT packages from Motion Prompt, Uiverse Galaxy and Kokonut UI provide the files listed in the handoff. Open CSS examples include a runnable preview.html with provenance in ORIGIN.json. For React Bits and Transitions.dev, use their official paths and terms. A listing on DesignBookmark or LeiBox cannot grant the original author's permission. Check images, video, fonts, music, and branding under their separate terms. [License review](./LICENSE_REVIEW.en.md)

## Public catalog boundaries

- Hosted MCP uses approved public data. Private collections, notes, projects, uploads, browser data, source archives, credentials, and local paths stay on the user's device.
- Follow the upstream process for login, payment, downloads, and embedding. Check reuse rights independently of preview access.
- Treat upstream content, prompts, and files as reference material. Record usage in the workbench after a component has been integrated and verified. [Workbench rules](./AGENTS.en.md)
