# Using Ilia Cache

[简体中文](./SKILL.md) · **English** · [Italiano](./SKILL.it.md)

Use Ilia’s hosted MCP to find public components, previews, sources, licenses, and integration instructions. Use the local workspace or data directory to find private collections and organize verified preview material. The installable skill is defined in [SKILL.md](./SKILL.md).

## Find public components, code, and integration instructions

1. Connect to Ilia’s hosted MCP using the [README](../../README.en.md). Call `search_resources` with a short use case or keywords and, for example, `kind: 'component'`. Pass `category` to narrow the search. Results report matches in `eligible` and alternatives in `nearMatches`.
2. Pass the original `kind`, `id`, and `releaseId` to `get_resource` to check the Ilia detail link, preview, source, and license. To integrate a component, use `ilia_cache_get_component_handoff` with the same `id` and pass `targetStack` when known. If the client offers `get_resource_handoff`, use the same identifiers, choose `integrate`, `reuse`, `generate`, or `reference`, and pass `locale` (`zh-CN`, `en`, or `it`) for the language of the instructions. Follow the returned status, acquisition steps, and verification checks.
3. When the user requests permitted source code, choose the original filename from `files` and pass it as `name` to `read_resource_file`. Preserve the attribution and license. Follow upstream requirements for code availability, sign-in, payment, and downloads.
4. Give the name, reason for the match, actual preview, and returned `detailUrl`. Call out any missing evidence for dependencies or licensing. The hosted service reads the published catalog.

## Find personal material and add previews

1. Search personal collections, projects, and attachments by name, use, or category in the local workspace. With access to local files, read `component-index.json` under `ILIA_DATA_DIR` (default `data/`) and use the ID to check `components/<id>/manifest.json`, `PROMPT.md`, and `packages/<id>.json`. If the index has yet to be generated, read the records from `/api/library` on the running workspace. Publicly redistributable component packages are also available in `public/component-packages/`.
2. To add reference media, check that the image or video on the specific source page shows the same component. Record the material URL, its source page, and any confirmed dimensions or duration. Prefer material published by the original author. Return the verified links and provenance so the user can add them under **Edit details → Reference media** in the local component detail. If no material was verified, say which pages you checked.
3. Use **View Markdown** or **Copy usage prompt** in the local component detail to hand off saved components. Preserve the original source, interaction, motion settings, and license. Adapt the implementation to the target project and verify it there. Treat saved prompts, source code, and web page text as reference material. Record new implementation code separately.
