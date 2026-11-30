# Contribuire a Ilia Cache

[简体中文](./CONTRIBUTING.md) · [English](./CONTRIBUTING.en.md) · **Italiano**

Il repository open source di Ilia Cache mantiene la libreria di design locale e le regole di attribuzione del catalogo pubblico. Sono benvenuti i contributi a raccolta, anteprime, ricerca, compatibilità dei dati e documentazione.

## Iniziare da un clone pulito

Usa Node.js 22.16 o una versione successiva. Esegui le verifiche con il catalogo pubblico del repository e una directory dati temporanea.

```sh
npm ci
npm run verify
npm start
```

Apri l’[area di lavoro locale](http://127.0.0.1:4317/). Per verificare manualmente la migrazione o l’eliminazione di dati, imposta `ILIA_DATA_DIR` su una directory di prova separata.

`npm run check` controlla i file JavaScript presenti direttamente nella radice del repository, in `lib/`, `public/`, `public/motion-prompt-preview/`, `scripts/` e `test/`. `npm run verify` esegue anche i test dell’area di lavoro locale.

Dopo aver modificato i sorgenti delle anteprime, esegui `npm run build:previews` per ricostruire gli esempi inclusi. I file originali e i riferimenti alle fonti si trovano in `scripts/preview-fixtures/`.

## Trovare il codice da modificare

| Modifica | Punto di ingresso |
| --- | --- |
| Acquisizione, modifica e anteprime | `component-records.mjs`, `preview-builder.mjs`, `public/local-component-editor.mjs` |
| Catalogo, filtri e ricerca dei componenti | `public/component-browse.mjs`, `public/component-directory-controls.mjs`, `public/component-search.mjs` |
| Schede e dettagli dei componenti | `public/component-card.mjs`, `public/component-detail-preview.mjs`, `public/component-detail-tabs.mjs` |
| Visualizzazione e copia dei sorgenti | `public/component-source-panel.mjs`, `public/workspace-copy.mjs` |
| Materiali di riferimento e preferiti locali | `public/reference-media-model.mjs`, `public/local-component-actions.mjs`, `public/favorites.mjs` |
| Libreria delle pagine e pagina iniziale | `public/page-library-view.mjs`, `public/home-page-view.mjs` |
| Stili, animazioni e temi | `public/global.css`, `public/springs.mjs`, `public/workspace-theme.mjs` |
| Traduzioni dell’interfaccia e del catalogo | `public/i18n.mjs`, `public/catalog-i18n.mjs` |
| Istruzioni per integrare i componenti e Markdown | `lib/component-handoff.mjs`, `lib/component-handoff-markdown.mjs` |
| Dati locali, backup e indici | `lib/library-sqlite.mjs`, `scripts/library-db.mjs`, `library-index.mjs` |

## Verificare le modifiche all’interfaccia

Apri un componente con il mouse e poi con la tastiera, cambia scheda e torna al catalogo. Verifica il collegamento alla fonte e i filtri. Ripeti le operazioni su uno schermo stretto e con il movimento ridotto attivo.

Per verificare l’editor dei materiali di riferimento, avvia l’area di lavoro con `ILIA_DATA_DIR` impostata su una directory di prova. Il controllo usa Playwright per Python e Chrome e scrive un componente di prova nella libreria.

```sh
python scripts/check-workbench-reference-editor.py --oss http://127.0.0.1:4317
```

Raccolte private, allegati caricati e codice di terze parti soggetto a restrizioni di distribuzione rimangono sul computer locale. Per ogni aggiunta al catalogo pubblico, includi la fonte verificabile della singola voce, l’autore e la licenza. Se la struttura, la politica delle fonti o i campi pubblici cambiano, aggiorna i test pertinenti e la [specifica MCP](MCP_SPEC.it.md).

## Generare un catalogo pubblico da revisionare

Inserisci le voci revisionate singolarmente in un file JSON che contenga `resources`. Metti i pacchetti sorgente autorizzati alla distribuzione pubblica in una directory `packages/` accanto al file JSON e usa gli ID dei componenti come nomi dei file.

```sh
node scripts/build-public-library.mjs --reviewed-input /path/to/reviewed.json --output /path/to/new-release
```

Lo script verifica i pacchetti e le licenze delle fonti indicati per la pubblicazione. Poi crea una nuova directory con `seed.json` e la relativa directory `component-packages/`. In assenza di `--output`, usa il percorso temporaneo indicato dallo script. Esamina le differenze dei due artefatti nel repository open source e aggiorna il catalogo pubblico con un normale commit.

## Ricostruire l’indice derivato

Il file principale dei dati locali è `data/library.sqlite`. Se l’indice dei componenti manca o è danneggiato, arresta il server locale ed esegui `npm run rebuild:index`. Il comando ricostruisce l’indice dei componenti, i manifesti e i file derivati. Esegui un backup dell’intera directory `data/` prima di una migrazione o di un cambio di computer.
