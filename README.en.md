# Ilia Cache

[简体中文](./README.md) · **English** · [Italiano](./README.it.md)

Ilia Cache is a design library that runs on your computer. Browse UI components, web references, fonts, and design styles. Save links, prompts, and implementation files, then organize them by project. An MCP client such as Codex can also search your collection.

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
| Save a new reference | Select **Quick capture** and paste a link or text, or add an attachment. To save an implementation you already have, open **Components → Add component**. Supported HTML and React can be previewed before saving. |
| Gather references for a project | Add components to the shortlist and file them under **Workspace → Projects**. Record a use after integrating and verifying the component in your project. |
| Find supporting design assets | Browse **Pages**, **Fonts**, and **Visual references → Design styles**. Organize personal uploads and public Pinterest boards under **Workspace → Visual collection**. |

Choose **Settings → Language** in the sidebar to switch between simplified Chinese, English, and Italian. The current page reloads and the browser remembers your choice. Both the workspace and MCP accept searches in all three languages. Catalog fields without a translation display their original text. Prompts, authors, and source links are shown as recorded.

## Find components with an agent

MCP is a protocol that lets an agent search and read the library. If you use the Codex CLI, run these commands from the repository root to register the local server.

```sh
npm ci --prefix mcp
codex mcp add ilia-cache -- "$(command -v node)" "$PWD/mcp/server.mjs"
```

Try asking “Find an image comparison component in my library and give me its preview, source, and license.” Links to personal entries open while the local workspace is running. See the [MCP guide](./mcp/README.en.md) for other clients, the public MCP server, and preview candidates.

Component details with a verified integration guide offer actions to copy an agent instruction or view the Markdown. For example, open Kokonut UI’s Stack Panel to share its official installation command, requirements, minimal example, and verification steps with a coding agent.

## Back up or move your library

The default data directory is `data/`. It contains `library.sqlite` for saved items, projects, and notes, plus the attachments, source packages, and previews. Set `ILIA_DATA_DIR` to use a different directory. Use the same path for your local web app and MCP server.

Export JSON from **Settings** to exchange records and file references. To move the full library to another computer or restore it, run `node scripts/library-db.mjs backup /path/to/new-backup-dir` from the repository root, then follow the [backup and recovery guide](./docs/本机数据迁移与恢复.en.md).

## Public catalog and licenses

This repository includes the local workspace, MCP, the reviewed public catalog, and component packages that can be redistributed. Personal collections, uploads, notes, and private third-party source archives are kept locally.

| Component `sourcePolicy` | How to get the source |
| --- | --- |
| `bundled-source` | Get the registered files, attribution, and license from the Ilia detail view or MCP. |
| `official-source-only` | Open the official component page from Ilia and follow the source site's process. |
| `source-link-only` | Consult the known source from the Ilia detail view and check how it can be obtained and used. |

Use third-party designs, code, and media under their respective terms. See the [license review](./LICENSE_REVIEW.en.md) and [MCP specification](./MCP_SPEC.en.md) for redistribution and privacy boundaries.

## Contribute

After installing the app and MCP dependencies, run `npm run verify` to check syntax and run tests. Include the workspace page, reproduction steps, and expected result when reporting an issue or proposing a change. See the [contribution guide](./CONTRIBUTING.en.md) for code entry points and the [agent guide](./AGENTS.en.md) for working with this repository or your collection through an agent.

See also the [design notes](./DESIGN.en.md).
