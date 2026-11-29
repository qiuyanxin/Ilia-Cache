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

`npm run build:previews:public` esegue la build JSX/TSX con gli esempi originali inclusi nel repository. In un clone standard, `npm run build:previews` usa lo stesso procedimento. Se un manutentore ha preparato il manifesto delle anteprime storiche, il comando compila le anteprime archiviate. Per richiedere esplicitamente la build dell’archivio usa `npm run build:previews:archive`.

## Trovare il codice da modificare

| Modifica | Punto di ingresso |
| --- | --- |
| Categorie, fonti e permessi per il codice dei componenti | `public/component-categories.mjs` definisce le categorie principali, le sottocategorie e i riferimenti visivi. I cataloghi locale e pubblico usano `public/component-taxonomy.mjs` per leggere voci e permessi. |
| Sezioni della home page | `public/home-page-view.mjs` mostra il titolo, gli effetti decorativi e le schede di accesso. L’app che ospita la pagina fornisce conteggi e URL. Il punto di ingresso locale è `public/home-page.mjs`. |
| Raccolta e anteprima dei componenti | `component-records.mjs`, `preview-builder.mjs`, `public/local-component-editor.mjs` |
| Immagini, video e copertine di riferimento locali | `component-records.mjs` salva le proposte. Il browser e il server locale condividono i formati degli allegati e la conversione delle dimensioni in `public/reference-media-model.mjs`. |
| Catalogo e dettagli dei componenti condivisi | `public/component-workspace-ui.mjs`, `public/component-media.mjs` |
| Caricamento e cache dei pacchetti sorgente nei dettagli | `public/component-package-cache.mjs` |
| Scheda del codice sorgente e download pubblici | `public/component-source-panel.mjs` condivide l’elenco dei file, il file selezionato, il visualizzatore del codice e l’azione di copia. Cambiando file si apre l’inizio del nuovo file. Il sito offre un download JSON pubblico durante il caricamento del pacchetto e i tentativi successivi. Il gestore locale dei componenti scarica file ZIP. |
| Riproduzione al passaggio del puntatore e problemi di caricamento | `public/component-card.mjs` genera copertine caricate su richiesta. `public/component-media.mjs` inserisce un solo lettore al passaggio del puntatore e lo rimuove quando il puntatore esce dalla scheda o cambiano i dettagli. Se il video non si carica, la scheda conserva la copertina. |
| Materiali nelle voci locali precedenti | `public/local-component-actions.mjs` converte i vecchi campi `media[]` e le copertine statiche in dati di immagini o video per il modulo di rendering condiviso. Il catalogo carica il video al passaggio del puntatore, i progetti e la selezione mostrano le copertine e dai dettagli si può avviare la riproduzione. |
| Dimensioni e stato di caricamento dell’anteprima nei dettagli | `public/component-detail-preview.mjs` riserva lo spazio per immagini e video. Un’anteprima Motion Prompt sostituisce la copertina dopo aver disegnato il primo fotogramma. L’utente può caricare con un clic un’anteprima interattiva già verificata del sito originale. |
| Comportamento del lettore Motion Prompt | `public/component-detail-preview.mjs` e `public/motion-prompt-preview/player.js`. I dettagli accettano messaggi solo dal lettore attivo e ricordano il punto in cui è stata messa in pausa la riproduzione. Se il lettore impiega più di cinque secondi, la copertina e l’indicazione della fonte restano visibili. Un primo fotogramma in ritardo può comunque ripristinare l’anteprima. |
| Riproduzione e pausa del video | `public/component-media.mjs`. Il lettore viene rilasciato quando una scheda esce dall’area visibile. Nei dettagli, la posizione, lo stato di riproduzione e l’audio vengono ricordati per URL del video. La riproduzione si interrompe quando la pagina è in secondo piano. La chiusura dei dettagli cancella la cronologia di riproduzione. |
| Salvataggio locale, azioni sui componenti e preferiti | `public/extensions.js`, `public/local-component-actions.mjs`, `public/local-site-collections.mjs`, `public/favorites.mjs` |
| Ascolto degli effetti sonori salvati in locale | `public/local-component-audio.mjs`. Nei dettagli degli effetti sonori, il catalogo pubblico usa collegamenti a fonti revisionate. |
| Interazioni del catalogo e colonne responsive | I cataloghi locali di componenti, effetti sonori e riferimenti visivi usano `public/workbench-directory.mjs`. Il sito usa `public/component-directory.mjs` e `public/component-lane-layout.mjs` per conservare i collegamenti dei filtri e ripristinare la posizione. |
| Filtri nel rendering iniziale del sito e nel catalogo interattivo | `public/component-directory-controls.mjs` condivide i filtri per categoria e fonte. Con JavaScript disattivato, i filtri si applicano tramite un modulo nativo. Quando un filtro cambia o viene ripristinato, l’opzione selezionata scorre nell’area visibile. Mantieni il focus e lo scorrimento orizzontale quando JavaScript prende il controllo. |
| Conteggio dei risultati e stato vuoto | `public/component-directory-controls.mjs` condivide lo stato dei risultati e l’azione per rimuovere i filtri. L’azione compare accanto al conteggio quando ci sono risultati e sotto il messaggio quando l’elenco è vuoto. Mantieni il focus quando la pagina diventa interattiva. |
| Colonne condivise tra catalogo e rendering sul server | `public/component-lanes.mjs`. In assenza di filtri, il sito mostra le 24 schede in cima alle colonne per ogni larghezza. |
| Dimensioni di anteprima e testo nelle schede dei componenti | `public/component-workspace.css` riserva lo spazio per i materiali dei componenti pubblici. `public/interface.css` gestisce le colonne dell’area di lavoro e le azioni rapide. Le anteprime conservano le proporzioni originali. |
| Modelli delle schede per il rendering iniziale del sito e il catalogo interattivo | `public/component-card.mjs`. Il server usa anteprime revisionate e collegamenti standard. Il catalogo interattivo aggiunge i controlli di riproduzione e di apertura dei dettagli. |
| Filtri e ordinamento dei componenti | `public/component-search.mjs` fornisce al sito un ordinamento naturale dei titoli, campi di ricerca e punteggi riutilizzabili. L’area di lavoro locale filtra in base a categorie principali, sottocategorie e priorità di caricamento dei materiali stabilite nell’implementazione di riferimento. |
| Collegamenti dei filtri e ripristino del catalogo | `public/component-directory-url.mjs`, `public/component-navigation.mjs`. Il sito salva i filtri pubblici negli URL. L’area di lavoro locale usa lo stato della cronologia del browser. Entrambe aggiornano i risultati al termine della composizione del testo con il metodo di immissione. `public/input-clear.mjs` notifica ai controlli di aggiornarsi quando i valori vengono ripristinati. |
| URL dei dettagli, schede e cronologia del browser | `public/component-navigation.mjs`, `public/component-directory-url.mjs`. Entrambe le versioni usano `tab` per la scheda attiva e aggiornano la voce corrente della cronologia al cambio di scheda. La chiusura dei dettagli riporta al catalogo con i filtri precedenti. Durante il caricamento del catalogo sul sito, assegna il focus alla scheda o al campo di ricerca iniziale, quindi mantienilo quando la pagina diventa interattiva. |
| Percorsi dei componenti pubblici e titoli delle pagine | `public/component-document.mjs`. L’app open source, il sito e il generatore del catalogo pubblico condividono le regole dei percorsi. Il sito usa gli stessi titoli e le stesse descrizioni nel rendering iniziale e nella navigazione interna. |
| Tastiera nelle schede dei dettagli e materiali di riferimento | `public/component-detail-tabs.mjs`, `public/component-workspace.mjs`. Entrambe le versioni condividono la disposizione di fonti e materiali. L’area di lavoro locale permette di gestire le proposte di anteprima. |
| Barra laterale, impostazioni e conferma della copia | `public/workspace-chrome.mjs` assembla i controlli dell’area di lavoro. `public/interface.mjs` collega i progetti locali e le azioni di backup. |
| Appunti e copia manuale | `public/workspace-copy.mjs` permette di copiare componenti, prompt e codice in entrambe le versioni. Se l’accesso agli appunti non riesce, una finestra seleziona il testo di sola lettura per consentire la copia manuale. Alla chiusura, il focus torna al pulsante originale. |
| Barra rapida e ricerca | `public/workspace-dock.mjs` gestisce i pulsanti, l’evidenziazione, l’animazione a molla e la pagina selezionata. `public/workspace-search.mjs` gestisce apertura, focus e larghezza della ricerca. |
| File per il browser condivisi con il sito | `lib/workspace-browser-assets.json`. Aggiorna questo manifesto quando aggiungi file richiesti da entrambe le versioni. I test open source verificano che includa tutte le dipendenze dei punti di ingresso condivisi. |
| Barra rapida su schermi stretti e spazio per la cordicella | `public/interface.css`. Entrambe le versioni usano pulsanti con icone di uguale larghezza a 480px o meno. Nell’area di lavoro locale, il pulsante per i componenti da assegnare a un progetto passa alla barra laterale. L’evidenziazione segue la pagina e cambia temporaneamente durante la ricerca o l’apertura della finestra di raccolta. |
| Voci e conteggi della barra laterale locale | `public/app.js`. Le voci vengono create una sola volta. Selezione e conteggi si aggiornano al cambio di vista. La barra laterale condivisa usa `aria-current` per animare l’evidenziazione. |
| Barra laterale e barra rapida prima del caricamento degli script del sito | `lib/workspace-shell.mjs`. Catalogo e guide forniscono collegamenti interni attivi. Il browser li conserva e aggiunge le animazioni. |
| Struttura di pagina condivisa | `public/index.html`, `lib/workspace-shell.mjs`. Il catalogo del sito inserisce collegamenti di sola lettura e moduli e risultati generati sul server. Le guide riutilizzano lo script del tema e il markup delle barre laterale e superiore. |
| Rendering iniziale dei dettagli e finestra interattiva | `public/component-detail-chrome.mjs` condivide titolo, descrizione e fonte. `public/component-workspace.css` condivide le dimensioni dei pannelli. Il server del sito fornisce un collegamento per tornare indietro e un’anteprima revisionata. |
| Scheda dei prompt | `public/component-detail-chrome.mjs` condivide l’area di testo e i controlli. Quando il sito diventa interattivo mantiene la selezione e la posizione di lettura. `public/local-component-actions.mjs` collega le azioni locali di salvataggio e studio. |
| Tema iniziale e cordicella | Lo script di rendering iniziale condiviso in `public/index.html` legge il tema locale. Può quindi seguire i cambiamenti del tema nelle altre schede prima che si carichi il catalogo. `public/workspace-theme.mjs` e `public/motion/pull-cord.html` trasmettono il tema della pagina all’anteprima interattiva. |
| Salvataggio locale e indici | `library-store.mjs`, `library-index.mjs` |
| Ricerca nel catalogo pubblico e passaggio di componenti | `lib/catalog-search.mjs` gestisce la ricerca nel catalogo. `lib/component-handoff.mjs` supporta il Markdown di passaggio nella scheda locale del componente. |
| SQLite locale e migrazione | `lib/library-sqlite.mjs`, `scripts/library-db.mjs` |
| Regole del catalogo pubblico per il sito e MCP online | `lib/public-catalog.mjs`, [specifica MCP](MCP_SPEC.it.md) |

Il riferimento di prodotto per catalogo, schede e dettagli dei componenti è il commit upstream `4358902bc78e2ac4253bc756ee941fab06c9b9de`. Per le modifiche all’interfaccia, verifica pagine e azioni interessate a due larghezze e con la preferenza di movimento ridotto attiva. Per le modifiche ai dati, verifica la lettura dei formati precedenti e spiega che cosa vedrà l’utente dopo la migrazione.

Entrambe le versioni montano catalogo e dettagli con `installComponentWorkspace`. L’app di sola lettura fornisce i percorsi dei componenti e la funzione di caricamento dei pacchetti sorgente pubblici. Il punto di ingresso locale collega anche preferiti, modifica e sincronizzazione. Inserisci le nuove operazioni di scrittura locale nei moduli locali. I test open source esaminano la catena di importazione condivisa per rilevare eventuali dipendenze da moduli esclusivamente locali.

## Modificare una scheda o un’animazione

- Per cambiare l’etichetta della fonte di una scheda, modifica il markup della fonte in `renderComponentCard` in `public/component-card.mjs`. Apri lo stesso ID componente nelle versioni locale e web e controlla etichetta, collegamento e titolo. Inserisci gli stili comuni in `public/component-workspace.css` e quelli per le azioni rapide dell’area di lavoro in `public/interface.css`.
- Entrambi i cataloghi dei componenti usano `public/component-browse.mjs` per filtri, conteggi e ordinamento predefinito. `public/component-directory-controls.mjs` mostra le categorie principali e le sottocategorie. Il sito accetta ancora i parametri di categoria precedenti e genera dai dati pubblici sia il rendering iniziale sia i risultati nel browser.
- Per modificare schede, categorie o ordinamento della libreria delle pagine, intervieni in `public/page-library-view.mjs`. Entrambe le versioni condividono schede, filtri e layout a mosaico. `public/page-library.mjs` collega le anteprime e i preferiti locali.
- Per modificare il feedback alla pressione di Salva, cerca `bindButtonPress` e `MOTION.commandPress` in `public/springs.mjs`. Premi Salva con mouse e tastiera. Verifica che al rilascio torni alle dimensioni iniziali e controlla il comportamento con la preferenza di movimento ridotto attiva.
- Per modificare la cordicella, cambia l’attivazione dell’anteprima o i parametri della molla in `public/motion/pull-cord.html`. Entrambe le versioni usano `public/workspace-theme.mjs`. Trascina la cordicella e premi Invio per verificare il cambio tra tema chiaro e scuro. Controlla che il tema resti selezionato dopo il ricaricamento.

Raccolte private, allegati caricati e codice di terze parti soggetto a restrizioni di distribuzione rimangono sul computer locale. Per ogni aggiunta al catalogo pubblico, includi la fonte verificabile della singola voce, l’autore e la licenza. Se la struttura, la politica delle fonti o i campi pubblici cambiano, aggiorna i test pertinenti e la [specifica MCP](MCP_SPEC.it.md).

## Generare un catalogo pubblico da revisionare

Inserisci le voci revisionate singolarmente in un file JSON che contenga `resources`. Metti i pacchetti sorgente autorizzati alla distribuzione pubblica in una directory `packages/` accanto al file JSON e usa gli ID dei componenti come nomi dei file.

```sh
node scripts/build-public-library.mjs --reviewed-input /path/to/reviewed.json --output /path/to/new-release
```

Lo script verifica i pacchetti e le licenze delle fonti indicati per la pubblicazione. Poi crea una nuova directory con `seed.json` e la relativa directory `component-packages/`. In assenza di `--output`, usa il percorso temporaneo indicato dallo script. Esamina le differenze dei due artefatti nel repository open source e aggiorna il catalogo pubblico con un normale commit.

## Ricostruire l’indice derivato

Il file principale dei dati locali è `data/library.sqlite`. Se l’indice dei componenti manca o è danneggiato, arresta il server locale ed esegui `npm run rebuild:index`. Il comando ricostruisce l’indice dei componenti, i manifesti e i file derivati. Esegui un backup dell’intera directory `data/` prima di una migrazione o di un cambio di computer.
