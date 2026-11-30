# Ilia Cache

[简体中文](./README.md) · **English** · [Italiano](./README.it.md)

Ilia Cache is a design library that runs on your computer. Browse UI components, web references, fonts, and design styles. Save links, prompts, and implementation files, then organize them by project. Connect an MCP client such as Codex to Ilia’s hosted service to search published components.

## Start the workspace

Install Node.js 22.16 or later and run these commands in a terminal.

```sh
git clone https://github.com/qiuyanxin/Ilia-Cache.git
cd Ilia-Cache
npm ci
npm start
```

Open the [local workspace](http://127.0.0.1:4317/). On first launch, Ilia imports the public catalog included in this repository. Your collection and notes are saved in a local SQLite database.

## Find your way around

| What you want to do | Where to do it |
| --- | --- |
| Find a component for a page | Open **Components** and search by name, use, category, or source. Its detail view shows the preview, prompt, original source, and license. Download files from the detail view when the entry permits it. |
| Save a new reference | Select **Add** and paste a link, installation command, source code, or attachment. In **Components** you can preview supported HTML and React before saving. |
| Gather references for a project | Use **Add to project** on a component or reference card and select a project. Record a use after integrating and verifying the component in your project. |
| Find supporting design assets | Browse **Pages**, **Fonts**, and **Visual references → Design styles**. Organize personal uploads and public Pinterest boards under **Workspace → Capture**. |

Choose **Settings → Language** in the sidebar to switch between Simplified Chinese and English. The current page reloads and the browser remembers your choice. The hosted workspace provides both languages at `/components` and `/zh/components`. Catalog fields without a translation display their original text. Prompts, authors, and source links are shown as recorded.

## Find components with an agent

Add `https://iliacache.org/api/mcp` to a client that supports remote MCP. For Codex CLI, run the following command.

```sh
codex mcp add ilia-cache --url https://iliacache.org/api/mcp
```

Try asking “Find an image comparison component in Ilia’s public catalog and give me its preview, source, and license.” Hosted MCP reads the published catalog. To find personal collections, projects, or attachments, open the local workspace or ask an agent with local access to read your data directory and index.

Component details with a verified integration guide offer actions to copy an agent instruction or view the Markdown. For example, open Kokonut UI’s Stack Panel to share its official installation command, requirements, minimal example, and verification steps with a coding agent.

## Back up or move your library

The default data directory is `data/`. It contains `library.sqlite` for saved items, projects, and notes, plus the attachments, source packages, and previews. Set `ILIA_DATA_DIR` to use a different directory.

Export JSON from **Settings** to exchange records and file references. To move the full library to another computer or restore it, run `node scripts/library-db.mjs backup /path/to/new-backup-dir` from the repository root, then follow the [backup and recovery guide](./docs/本机数据迁移与恢复.en.md).

## Public catalog and licenses

This repository includes the local workspace, the reviewed public catalog, and component packages that can be redistributed. Personal collections, uploads, notes, and private third-party source archives are kept locally.

| Component `sourcePolicy` | How to get the source |
| --- | --- |
| `bundled-source` | Get the registered files, attribution, and license from the Ilia detail view or hosted MCP. |
| `official-source-only` | Open the official component page from Ilia and follow the source site's process. |
| `source-link-only` | Consult the known source from the Ilia detail view and check how it can be obtained and used. |

Use third-party designs, code, and media under their respective terms. See the [license review](./LICENSE_REVIEW.en.md) and [MCP specification](./MCP_SPEC.en.md) for redistribution and privacy boundaries.

## Contribute

After installing the app dependencies, run `npm run verify` to check syntax and run tests. Include the workspace page, reproduction steps, and expected result when reporting an issue or proposing a change. See the [contribution guide](./CONTRIBUTING.en.md) for code entry points and the [agent guide](./AGENTS.en.md) for working with this repository or your collection through an agent.

See the [design notes](./DESIGN.en.md) for typography, spacing, motion, and keyboard interaction.
