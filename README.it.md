# Ilia Cache

[简体中文](./README.md) · [English](./README.en.md) · **Italiano**

Ilia Cache è una raccolta di risorse di design che funziona sul tuo computer. Puoi esplorare componenti UI, riferimenti per pagine web, caratteri e stili di design, salvare link, prompt e file di implementazione e organizzarli per progetto. Un client MCP come Codex può anche cercare nella tua raccolta.

## Avviare l’area di lavoro

Installa Node.js 22.16 o una versione successiva, poi esegui questi comandi nel terminale.

```sh
git clone https://github.com/qiuyanxin/Ilia-Cache.git
cd Ilia-Cache
npm ci
npm start
```

Apri l’[area di lavoro locale](http://127.0.0.1:4317/). Al primo avvio Ilia importa il catalogo pubblico incluso nel repository. La tua raccolta e le tue note vengono salvate in un database SQLite locale.

## Orientarsi nell’applicazione

| Cosa vuoi fare | Dove farlo |
| --- | --- |
| Trovare un componente per una pagina | Apri **Componenti** e cerca per nome, utilizzo, categoria o fonte. La scheda mostra l’anteprima, il prompt, la fonte originale e la licenza. Puoi scaricare i file dalla scheda quando la voce lo consente. |
| Salvare un nuovo riferimento | Seleziona **Raccolta rapida** e incolla un link o un testo, oppure aggiungi un allegato. Per registrare un’implementazione che hai già, apri **Componenti → Aggiungi componente**. Puoi vedere l’anteprima del codice HTML o React supportato prima di salvarlo. |
| Raccogliere riferimenti per un progetto | Aggiungi i componenti alla preselezione e organizzali in **Area di lavoro → Progetti**. Registra l’utilizzo dopo aver integrato e verificato il componente nel progetto. |
| Trovare materiali di design | Sfoglia **Pagine**, **Caratteri** e **Riferimenti visivi → Stili di design**. In **Area di lavoro → Raccolta visiva** puoi organizzare i file caricati e le bacheche pubbliche di Pinterest. |

Nella barra laterale, apri **Impostazioni → Lingua** per scegliere il cinese semplificato, l’inglese o l’italiano. La pagina si ricarica e il browser ricorda la scelta. Puoi cercare in tutte e tre le lingue sia nell’area di lavoro sia tramite MCP. I campi del catalogo senza traduzione mostrano il testo originale. Prompt, autori e link alle fonti vengono visualizzati come registrati.

## Trovare componenti con un agente

MCP è un protocollo che consente a un agente di cercare e leggere i dati della raccolta. Se usi Codex CLI, esegui questi comandi dalla radice del repository per registrare il server locale.

```sh
npm ci --prefix mcp
codex mcp add ilia-cache -- "$(command -v node)" "$PWD/mcp/server.mjs"
```

Prova a chiedere «Cerca nella mia raccolta un componente per confrontare due immagini e mostrami l’anteprima, la fonte e la licenza». I link alle voci personali si aprono quando l’area di lavoro locale è in esecuzione. La [guida MCP](./mcp/README.it.md) descrive la configurazione degli altri client, il server MCP pubblico e le anteprime candidate.

Le schede dei componenti con una guida verificata consentono di copiare un’istruzione per un agente o di visualizzare il Markdown. Apri ad esempio Stack Panel di Kokonut UI per condividere con un agente di sviluppo il comando ufficiale di installazione, i requisiti, un esempio minimo e i passaggi di verifica.

## Backup e migrazione

La directory dei dati predefinita è `data/`. Contiene `library.sqlite`, che conserva le voci salvate, i progetti e le note, oltre agli allegati, ai pacchetti sorgente e alle anteprime. Imposta `ILIA_DATA_DIR` per usare un’altra directory. Usa lo stesso percorso per l’applicazione web locale e per il server MCP locale.

Da **Impostazioni** puoi esportare in JSON le voci e i riferimenti ai file. Per trasferire l’intera raccolta su un altro computer o ripristinarla, esegui `node scripts/library-db.mjs backup /path/to/new-backup-dir` dalla radice del repository e segui la [guida al backup e al ripristino](./docs/本机数据迁移与恢复.it.md).

## Catalogo pubblico e licenze

Il repository contiene l’area di lavoro locale, MCP, il catalogo pubblico verificato e i pacchetti di componenti ridistribuibili. Le raccolte personali, i file caricati, le note e gli archivi privati di codice sorgente di terzi sono conservati in locale.

| `sourcePolicy` del componente | Come ottenere il codice sorgente |
| --- | --- |
| `bundled-source` | Ottieni i file registrati, l’attribuzione e la licenza dalla scheda in Ilia o tramite MCP. |
| `official-source-only` | Apri la pagina ufficiale del componente da Ilia e segui la procedura del sito di origine. |
| `source-link-only` | Consulta la fonte nota dalla scheda in Ilia e verifica come ottenere e utilizzare il codice. |

Usa design, codice e materiali di terzi secondo le rispettive condizioni. Consulta la [verifica delle licenze](./LICENSE_REVIEW.it.md) e la [specifica MCP](./MCP_SPEC.it.md) per le regole sulla ridistribuzione e sulla riservatezza dei dati.

## Contribuire

Dopo aver installato le dipendenze dell’app e di MCP, esegui `npm run verify` per controllare la sintassi ed eseguire i test. Quando segnali un problema o proponi una modifica, indica la pagina, i passaggi per riprodurlo e il risultato atteso. La [guida alla contribuzione](./CONTRIBUTING.it.md) descrive i punti d’ingresso del codice. La [guida per gli agenti](./AGENTS.it.md) spiega come usare un agente per lavorare sul repository o sulla raccolta.

Consulta anche le [note di design](./DESIGN.it.md).
