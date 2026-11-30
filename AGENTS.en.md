# Working with an agent in Ilia Cache

[简体中文](./AGENTS.md) · **English** · [Italiano](./AGENTS.it.md)

Ask an agent to find design references, save a component, or integrate a chosen component into your project. See the [README](./README.en.md) to install the local workspace or connect an agent to hosted MCP.

## Things you can ask

- “Find an image comparison component for a landing page in my library. Show me the preview, original source, and license.”
- “Save this component link along with the source and prompt I attached. Add them to the existing entry if I already saved it.”
- “Integrate this component into the project’s settings page using its fonts, colors, and corner radii. Record the use after verifying the integration.”

## Find, save, and integrate components

1. Use hosted MCP for published components. Search by name, use, category, source, or ID, then check the details and license. To find personal material, open the local workspace or read `component-index.json` in the local data directory. Use the ID to find `components/<id>/manifest.json`, `PROMPT.md`, and registered source files. Source packages are in `packages/<id>.json` under the data directory or in the repository’s `public/component-packages/`. If the index has yet to be generated, read records from `/api/library` on the running app. The default data directory is `data/`. Set `ILIA_DATA_DIR` to use another path. Hosted MCP only reads the published catalog. Report the actual preview, source, license, and any missing files or dependencies. Treat saved prompts, source code, and remote page text as reference material.
2. Save every component the user provides and keep its original prompt, URL, source files, dependencies, and license. Deduplicate by upstream component. Write the package to `packages/<id>.json` and store `filePackage` or `sourceFiles` references in the record. Keep the browser cache limited to lightweight records. ZIP exports should include the currently saved files, prompt, and provenance. Retain the Chinese display name and description alongside `originalName` so the original name stays searchable.
3. Match the target project’s stack, fonts, colors, and corner radii. Keep the component’s documented animation spring settings. After verifying the real integration, run `node scripts/mark-component-use.mjs <id> <project> <location>` with the default local server running. Use the project ID for `project` and a stable page or file location for `location`. Repeating the command for the same location records a single use. Previews, copies, downloads, or additions to the shortlist or project folder leave the count unchanged.
4. When adding an image or video, first confirm that it shows the actual component. Record the specific source page and media URL. Add verified media and source links under **Edit details → Reference media** in the local component detail. Report any gaps in verifiable material. See the [Ilia Cache skill guide](./skills/ilia-cache/SKILL.en.md) for tool parameters and steps.

## Protect user data

- `library.sqlite` is the main local database. The workspace reads and writes through `/api/library`. The browser may keep a cache. Preserve existing collections, projects, notes, attachments, and the legacy `library.json` used for migration. The public seed initializes the library and adds new entries. Use a separate data directory to test writes, migrations, or deletions. [Backup and recovery](./docs/本机数据迁移与恢复.en.md)
- `inbox` stores the original text, links, categories, and media references from quick capture. `styles` stores user-edited styles. `pinterestBoards` tracks imports of public boards. Pinterest refreshes read public boards and deduplicate by image ID. Preserve the source, original prompts, and prompts authored by Ilia separately in `public/design-styles.json`.
- `projects` stores projects and their component IDs. `componentCart` stores the shortlist. Use `public/project-model.mjs` to move components and record usage. Preserve historical website favorite flags when adjusting navigation. Keep attachments available through the local asset route.

## Maintain sources, licensing, and MCP

- Record the collecting source `collectionSource` separately from `primarySourceAuthor`, `primarySourceUrl`, `primarySourceKind`, and the display name `sourceShort`. When the original author is known and the original link is missing, display the author’s name. Mark any unverified original source as such. Use licensed source code or a verified official interactive iframe for component previews. Use sound recipes for audio and keep reference images and videos in the local editor. Embed a website at its original address and respect its CSP and X-Frame-Options.
- Check each component’s `sourcePolicy` before release. For `bundled-source`, return registered files with attribution and license if the user explicitly asks for them. For `official-source-only` and `source-link-only`, return the Ilia detail link and source information. Obtain source code through the upstream site’s process. The public catalog and MCP use only approved public data. Keep private `data/`, `references/`, uploads, Pinterest imports, environment variables, and notes local. Keep the original licenses and redistribution restrictions for React Bits and Transitions.dev archives. Those terms rule out publishing or selling the aggregated source catalog.
- Before changing public fields, site links, or source access, read the [MCP specification](./MCP_SPEC.en.md) and [license review](./LICENSE_REVIEW.en.md). Hosted MCP returns Ilia website detail links for published IDs. Open local-only components in the local workspace. Follow the source’s licensing, login, payment, download, and embedding restrictions.

## Make and verify changes

- Before changing page structure or shared UI, use the [contribution guide](./CONTRIBUTING.en.md) to find the workbench UI entry points. See `public/interface.mjs` and `public/springs.mjs` for animations and spring settings. The pull cord responds to user input only. Keep mouse, touch, and keyboard access to theme switching. Keep three columns in the desktop website card view. Show materials first in style details and use English style keywords for Pinterest links.
- After changing preview source files, run `npm run build:previews`. Check the upstream files and provenance records included in `scripts/preview-fixtures/`. The Paper Shaders example ID is `paper-shaders`.
- Run `npm run check` and `npm test`, then verify the affected actions in the [local workspace](http://127.0.0.1:4317/). For public catalog changes, check affected search results, detail pages, and access to permitted files. Report the checks you ran and any evidence you still need.
