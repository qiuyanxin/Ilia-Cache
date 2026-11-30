# Contributing to Ilia Cache

[简体中文](./CONTRIBUTING.md) · **English** · [Italiano](./CONTRIBUTING.it.md)

The Ilia Cache open-source repository maintains the local design library and the attribution rules for the public catalog. Contributions to capture, previews, search, data compatibility and documentation are welcome.

## Start from a clean checkout

Use Node.js 22.16 or later. Run checks with the repository's public catalog and a temporary data directory.

```sh
npm ci
npm run verify
npm start
```

Open the [local workspace](http://127.0.0.1:4317/). When manually testing migration or deletion, set `ILIA_DATA_DIR` to a separate test directory.

`npm run check` checks JavaScript files directly under the repository root, `lib/`, `public/`, `public/motion-prompt-preview/`, `scripts/` and `test/`. `npm run verify` also runs tests for the local workspace.

After changing preview sources, run `npm run build:previews` to rebuild the bundled examples. Upstream files and source records are in `scripts/preview-fixtures/`.

## Find the code to change

| Change | Entry point |
| --- | --- |
| Capture, editing and previews | `component-records.mjs`, `preview-builder.mjs`, `public/local-component-editor.mjs` |
| Component directory, filters and search | `public/component-browse.mjs`, `public/component-directory-controls.mjs`, `public/component-search.mjs` |
| Component cards and details | `public/component-card.mjs`, `public/component-detail-preview.mjs`, `public/component-detail-tabs.mjs` |
| Viewing and copying source files | `public/component-source-panel.mjs`, `public/workspace-copy.mjs` |
| Local reference media and favorites | `public/reference-media-model.mjs`, `public/local-component-actions.mjs`, `public/favorites.mjs` |
| Page library and home page | `public/page-library-view.mjs`, `public/home-page-view.mjs` |
| Workbench styles, motion and themes | `public/global.css`, `public/springs.mjs`, `public/workspace-theme.mjs` |
| Interface and catalog translations | `public/i18n.mjs`, `public/catalog-i18n.mjs` |
| Component integration instructions and Markdown | `lib/component-handoff.mjs`, `lib/component-handoff-markdown.mjs` |
| Local storage, backups and indexes | `lib/library-sqlite.mjs`, `scripts/library-db.mjs`, `library-index.mjs` |

## Check interface changes

Use a mouse and then a keyboard to open a component, change tabs and return to the directory. Check its source link and filter state. Repeat the affected actions in a narrow viewport and with reduced motion enabled.

To check the local reference media editor, start the workbench with `ILIA_DATA_DIR` pointing to a dedicated test directory. The following browser check uses Python Playwright and Chrome and writes a test component to that library.

```sh
python scripts/check-workbench-reference-editor.py --oss http://127.0.0.1:4317
```

Private collections, uploaded attachments and third-party code with distribution restrictions stay on the local machine. For each public catalog addition, include a verifiable source for the specific item, the author and the license. When the structure, source policy or public fields change, update the corresponding tests and the [MCP spec](MCP_SPEC.en.md).

## Build a public catalog for review

Provide individually reviewed records in a JSON file containing `resources`. Put source packages cleared for public distribution in a sibling `packages/` directory and use component IDs for the filenames.

```sh
node scripts/build-public-library.mjs --reviewed-input /path/to/reviewed.json --output /path/to/new-release
```

The script checks the source packages and licenses marked for publication, then creates a new directory with `seed.json` and the corresponding `component-packages/`. Without `--output`, it uses the temporary path printed by the script. Review both artifacts in the open-source repository, then update the public catalog through a regular commit.

## Rebuild the derived index

The primary local data file is `data/library.sqlite`. If the component index is missing or corrupt, stop the local server and run `npm run rebuild:index`. The command rebuilds the component index, manifests and derived files. Back up the entire `data/` directory before a migration or a move to another computer.
