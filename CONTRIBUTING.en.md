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

`npm run build:previews:public` runs the JSX/TSX build with original examples included in the repository. In a standard checkout, `npm run build:previews` uses the same process. If a maintainer has prepared the historical preview manifest, that command builds the archived previews. To request the archive build explicitly, use `npm run build:previews:archive`.

## Find the code to change

| Change | Entry point |
| --- | --- |
| Component categories, sources and source-code permissions | `public/component-categories.mjs` defines top-level categories, subcategories and visual references. The local and public catalogs use `public/component-taxonomy.mjs` to read records and permissions. |
| Home page sections | `public/home-page-view.mjs` renders the heading, decorative motion and entrance cards. The host supplies counts and URLs. The local entry point is `public/home-page.mjs`. |
| Component capture and preview | `component-records.mjs`, `preview-builder.mjs`, `public/local-component-editor.mjs` |
| Local reference images, videos and posters | `component-records.mjs` saves candidates. The browser and local server share attachment formats and dimension conversion through `public/reference-media-model.mjs`. |
| Shared component directory and details | `public/component-workspace-ui.mjs`, `public/component-media.mjs` |
| Loading and caching source packages in details | `public/component-package-cache.mjs` |
| Source tab and public downloads | `public/component-source-panel.mjs` shares the file list, selected file, code viewer and copy action. Switching files takes the reader to the start of the new file. The website offers a public JSON download during package loading and retries. The local component manager downloads ZIP files. |
| Hover playback and media load failures | `public/component-card.mjs` generates lazy-loaded posters. `public/component-media.mjs` mounts one player on hover and removes it when the pointer leaves or the details change. Cards keep their posters if video playback fails. |
| Media in older local records | `public/local-component-actions.mjs` converts older `media[]` fields and static covers to image or video data for the shared renderer. The directory loads video on hover, projects and the selection show posters, and details support manual playback. |
| Preview size and loading state in details | `public/component-detail-preview.mjs` reserves space for images and videos. A Motion Prompt preview replaces its poster after drawing the first frame. The user can click to load a reviewed interactive preview from the original site. |
| Motion Prompt player behavior | `public/component-detail-preview.mjs` and `public/motion-prompt-preview/player.js`. The details view accepts messages only from the current player and remembers the manually paused position. If the player takes more than five seconds to become ready, the poster and source hint remain visible. A late first frame can still restore the preview. |
| Video playback and pause | `public/component-media.mjs`. When a card leaves the viewport, its player is released. Within a details view, playback position, playing state and mute state are kept by video URL. Playback pauses while the page is in the background. Closing the details clears playback history. |
| Local saves, component actions and favorites | `public/extensions.js`, `public/local-component-actions.mjs`, `public/local-site-collections.mjs`, `public/favorites.mjs` |
| Playing locally saved sound effects | `public/local-component-audio.mjs`. The public catalog uses reviewed source links in sound effect details. |
| Directory interactions and responsive columns | The local component, sound and visual reference directories use `public/workbench-directory.mjs`. The website uses `public/component-directory.mjs` and `public/component-lane-layout.mjs` to preserve filter links and restore positions. |
| Filters on the website's initial render and interactive directory | `public/component-directory-controls.mjs` shares category and source filters. A native form applies filters with scripts disabled. On filter changes and restoration, the selected option scrolls into view. Preserve focus and horizontal scroll position when JavaScript takes over. |
| Result count and empty state | `public/component-directory-controls.mjs` shares result status and the clear-filters action. The action appears next to the count when results are available and under the message when the result list is empty. Preserve focus when the website becomes interactive. |
| Columns shared by the directory and the server render | `public/component-lanes.mjs`. The unfiltered website shows the 24 cards from the tops of the columns at each width. |
| Preview and text sizing on component cards | `public/component-workspace.css` reserves space for public component media. `public/interface.css` handles workspace columns and card shortcuts. Previews retain their aspect ratios. |
| Card templates for the website's initial render and interactive directory | `public/component-card.mjs`. The server uses reviewed previews and regular links. The interactive directory adds playback and details controls. |
| Component filtering and sorting | `public/component-search.mjs` provides natural title sorting, search fields and scoring that the website can reuse. The local workspace filters by top-level categories, subcategories and media loading priorities from the reference implementation. |
| Directory filter links and restoration | `public/component-directory-url.mjs`, `public/component-navigation.mjs`. The website stores public filters in URLs. The local workspace uses browser history state. Both update results after input method composition finishes. `public/input-clear.mjs` tells controls to update their display when values are restored. |
| Component details URL, tabs and browser history | `public/component-navigation.mjs`, `public/component-directory-url.mjs`. Both versions use `tab` for the active tab and update the current history entry on tab changes. Closing details returns to the directory with its previous filters. While the website directory loads, focus the corresponding server-rendered card or search field and carry that focus forward. |
| Public component routes and page titles | `public/component-document.mjs`. The open-source app, website and public catalog builder share path rules. The website uses the same titles and descriptions for its initial render and internal navigation. |
| Keyboard interaction in detail tabs and reference media | `public/component-detail-tabs.mjs`, `public/component-workspace.mjs`. Both versions share the source and media layout. The local workspace can manage preview candidates. |
| Sidebar, settings and copy feedback | `public/workspace-chrome.mjs` assembles the workspace controls. Local projects and backup actions are wired in `public/interface.mjs`. |
| Clipboard and manual copy | `public/workspace-copy.mjs` supports copying components, prompts and source code in both versions. If clipboard access fails, a dialog selects the read-only text for manual copy and returns focus to the original button on close. |
| Dock and search | `public/workspace-dock.mjs` manages buttons, highlight, spring animation and the selected page. `public/workspace-search.mjs` manages search expansion, focus and width. |
| Shared browser assets for the website | `lib/workspace-browser-assets.json`. Update this manifest when adding files required by both versions. Open-source tests check that all dependencies of the shared entry points are listed. |
| Narrow-screen dock and space for the pull cord | `public/interface.css`. Both versions use equal-width icon buttons at widths of 480px or less. In the local workspace, the project selection button moves to the sidebar. The dock highlight follows the page and changes temporarily when searching or opening the capture dialog. |
| Local sidebar entries and counts | `public/app.js`. Sidebar entries are created once. Selection and counts update when switching views. The shared sidebar reads `aria-current` to animate its highlight. |
| Sidebar and dock before website scripts load | `lib/workspace-shell.mjs`. The directory and guides provide working internal links. The browser preserves those links and adds motion. |
| Shared page shell | `public/index.html`, `lib/workspace-shell.mjs`. The website directory inserts read-only links, server-rendered forms and results. The website guides reuse the theme script, sidebar and top bar markup. |
| Initial render and interactive dialog for details | `public/component-detail-chrome.mjs` shares the title, description and source. `public/component-workspace.css` shares panel sizing. The website server provides a back link and a reviewed preview. |
| Prompt tab | `public/component-detail-chrome.mjs` shares the text area and controls. The website keeps text selection and reading position when it becomes interactive. Local saving and learning actions are wired in `public/local-component-actions.mjs`. |
| Initial theme and pull cord | The shared initial-render script in `public/index.html` reads the local theme, allowing it to follow theme changes in other tabs before the directory loads. `public/workspace-theme.mjs` and `public/motion/pull-cord.html` pass the page theme to the interactive preview. |
| Local storage and indexes | `library-store.mjs`, `library-index.mjs` |
| Public catalog search and component handoff | `lib/catalog-search.mjs` provides catalog search. `lib/component-handoff.mjs` supports the Markdown handoff in local component details. |
| Local SQLite and migration | `lib/library-sqlite.mjs`, `scripts/library-db.mjs` |
| Public catalog rules for the website and hosted MCP | `lib/public-catalog.mjs`, [MCP spec](MCP_SPEC.en.md) |

The product baseline for the component directory, cards and details is the upstream commit `4358902bc78e2ac4253bc756ee941fab06c9b9de`. For UI changes, check the affected pages and actions at two viewport widths and with reduced motion enabled. For data changes, verify that older formats still load and explain what users see after migration.

Both versions mount the directory and details with `installComponentWorkspace`. The read-only host supplies component routes and a public source package loader. The local entry point also connects favorites, editing and sync. Put new local write actions in local modules. Open-source tests inspect the shared browser import chain for local-only dependencies.

## Change a card or animation

- To change a card's source label, edit the source markup in `renderComponentCard` in `public/component-card.mjs`. Open the same component ID in the local and website versions and check the source label, link and title. Put common styles in `public/component-workspace.css` and workspace shortcuts in `public/interface.css`.
- Both component directories use `public/component-browse.mjs` for filtering, counts and default order. `public/component-directory-controls.mjs` renders top-level categories and subcategories. The website still accepts legacy category parameters and generates the initial render and browser results from public records.
- To change page library cards, categories or order, edit `public/page-library-view.mjs`. Both versions share cards, filtering and the masonry layout. Local previews and favorites connect through `public/page-library.mjs`.
- To adjust press feedback on a form's Save button, find `bindButtonPress` and `MOTION.commandPress` in `public/springs.mjs`. Press Save with a mouse and keyboard. Check that it returns to its original size on release and verify the system's reduced-motion preference.
- To adjust the pull cord, change the preview trigger or springs in `public/motion/pull-cord.html`. Both versions use `public/workspace-theme.mjs`. Drag the cord and press Enter to test the light and dark themes. Confirm the theme persists after a refresh.

Private collections, uploaded attachments and third-party code with distribution restrictions stay on the local machine. For each public catalog addition, include a verifiable source for the specific item, the author and the license. When the structure, source policy or public fields change, update the corresponding tests and the [MCP spec](MCP_SPEC.en.md).

## Build a public catalog for review

Provide individually reviewed records in a JSON file containing `resources`. Put source packages cleared for public distribution in a sibling `packages/` directory and use component IDs for the filenames.

```sh
node scripts/build-public-library.mjs --reviewed-input /path/to/reviewed.json --output /path/to/new-release
```

The script checks the source packages and licenses marked for publication, then creates a new directory with `seed.json` and the corresponding `component-packages/`. Without `--output`, it uses the temporary path printed by the script. Review both artifacts in the open-source repository, then update the public catalog through a regular commit.

## Rebuild the derived index

The primary local data file is `data/library.sqlite`. If the component index is missing or corrupt, stop the local server and run `npm run rebuild:index`. The command rebuilds the component index, manifests and derived files. Back up the entire `data/` directory before a migration or a move to another computer.
