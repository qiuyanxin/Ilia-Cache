# Ilia Cache MCP

[简体中文](./README.md) · [English](./README.en.md) · **Italiano**

MCP locale cerca nella tua raccolta di componenti, nei progetti e nelle altre raccolte personali. Il browser rende le anteprime interattive. MCP pubblico cerca tra i componenti, le licenze e le anteprime pubblicati sul sito. Usa un punto di avvio separato e stabilisce l'ambito di accesso all'avvio.

## Collegare MCP locale

Usa Node.js 22.16 o successivo. Esegui i comandi dalla radice del repository Ilia Cache.

```bash
npm ci --prefix mcp
codex mcp add ilia-cache -- "$(command -v node)" "$PWD/mcp/server.mjs"
```

Per altri client stdio, usa il percorso assoluto di Node come comando e passa il percorso assoluto di `mcp/server.mjs` nel repository come argomento. Dopo aver eseguito `npm start`, i link alle raccolte personali aprono le relative schede locali. L'indirizzo predefinito è `http://127.0.0.1:4317`. Se l'area di lavoro usa un'altra porta, imposta `ILIACACHE_PREVIEW_BASE_URL` nell'ambiente MCP.

In entrambe le modalità, i componenti pubblicati rimandano al sito Ilia. Imposta `ILIACACHE_PUBLIC_BASE_URL` nell'ambiente MCP all'indirizzo del sito Ilia in produzione. `http://127.0.0.1:4318` è l'indirizzo di sviluppo per il sito separato. La scheda del componente sul sito Ilia mostra l'anteprima e la fonte specifica.

MCP locale legge i dati privati da `data/` nel repository per impostazione predefinita. Per usare una directory diversa, imposta `ILIA_DATA_DIR` sia per l'app web sia per MCP. Le configurazioni MCP esistenti possono continuare a usare `ILIACACHE_DATA_DIR`. Se gli ID coincidono, la raccolta conserva le voci esistenti e aggiunge le nuove voci pubbliche del catalogo iniziale. I client connessi a MCP locale possono leggere le raccolte personali e il codice sorgente autorizzato dalle regole di accesso.

### Consentire agli agenti di proporre anteprime

Per impostazione predefinita, MCP locale registra solo strumenti di lettura. Per consentire agli agenti di proporre anteprime, genera un token casuale in locale e imposta lo stesso `ILIA_MCP_WRITE_TOKEN` nel processo web e nell'ambiente di servizio del client MCP. Riavvia entrambi i processi per registrare `ilia_cache_add_preview_candidate`.

```bash
export ILIA_MCP_WRITE_TOKEN="$(openssl rand -hex 24)"
npm start
```

Passa il token a MCP tramite l'ambiente del client locale. Tienilo fuori dai repository condivisi e dalle chat. Se l'app web locale usa una porta personalizzata, fai puntare `ILIACACHE_PREVIEW_BASE_URL` a quell'indirizzo. Seleziona una proposta nella scheda del componente nel browser. Inviare di nuovo lo stesso contenuto mantiene l'ID originale della proposta e consente di aggiungere una copertina video e dimensioni verificate.

Sostituisci i valori dell'esempio con l'ID originale restituito dallo strumento, l'URL diretto del contenuto multimediale scelto e una pagina che dimostri che appartiene al componente.

```json
{
  "id": "saved-component-id",
  "candidate": {
    "kind": "video",
    "url": "https://example.com/assets/menu-preview.mp4",
    "poster": "https://example.com/assets/menu-preview.webp",
    "sourcePageUrl": "https://example.com/components/menu",
    "width": 1280,
    "height": 720,
    "label": "展开和收起演示"
  }
}
```

`poster`, le dimensioni e l'etichetta sono facoltativi. Lo strumento locale per l'integrazione dei componenti restituisce l'anteprima selezionata in `referencePreview`, con la fonte originale e, se disponibili, la copertina e le dimensioni. Per i componenti pubblicati, `detailUrl` continua a rimandare al sito Ilia.

## Eseguire MCP pubblico

La modalità pubblica genera il catalogo condiviso con il sito a partire da `public/seed.json`, tracciato da Git. Usa solo record pubblicati. Dati personali, allegati caricati, pacchetti sorgente privati e record dei progetti restano nell'area di lavoro locale. Puoi eseguire MCP pubblico via stdio in sola lettura senza pubblicare un servizio.

```bash
ILIACACHE_SCOPE=public node mcp/server.mjs
```

Per esporre gratuitamente un endpoint pubblico Streamable HTTP, esegui il processo dietro un proxy inverso TLS e inoltragli `/mcp`. In produzione, imposta `ILIACACHE_PUBLIC_BASE_URL` all'indirizzo effettivo del sito Ilia, così i client remoti possono aprire i link ai componenti. L'esempio usa domini riservati.

```bash
ILIACACHE_PUBLIC_BASE_URL=https://ilia.example.com \
ILIACACHE_MCP_ORIGIN=https://mcp.ilia.example.com \
npm --prefix mcp run start:http
```

Il server HTTP ascolta su `127.0.0.1:4319` per impostazione predefinita. Usa `ILIACACHE_MCP_HOST` e `ILIACACHE_MCP_PORT` per cambiare l'indirizzo di ascolto. Configura il proxy inverso per mantenere l'intestazione Host attendibile e offrire HTTPS ai client esterni. Usa la stessa versione del repository per il sito e il servizio MCP. Le risposte HTTP strutturate in modalità pubblica usano il protocollo Streamable HTTP supportato dalla versione fissata dell'SDK. [Specifica del trasporto MCP](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)

## Strumenti

| Strumento | Scopo |
| --- | --- |
| `ilia_cache_search_components` | Cerca componenti per nome, uso, categoria, fonte o parola chiave. |
| `ilia_cache_search_library` | Cerca i record e i contenuti disponibili nell'ambito corrente. La modalità locale include anche siti web, stili, font, progetti e altre raccolte. |
| `ilia_cache_get_record` | Legge dettagli, anteprime e nomi dei file usando `kind` e `id` restituiti dalla ricerca. |
| `ilia_cache_read_component_file` | Legge un file registrato usando il nome esatto riportato nella scheda. La modalità pubblica restituisce il codice solo se la licenza ne consente la distribuzione. |
| `ilia_cache_list_guides` | In modalità pubblica, elenca le istruzioni e gli esempi funzionanti per l'interruttore della modalità scura e il cambio di tema. |
| `ilia_cache_get_component_handoff` | Restituisce all'agente di sviluppo i dettagli Ilia, la licenza del sorgente, i file disponibili e i prompt autorizzati. |
| `get_resource_handoff` | Restituisce passaggi, requisiti e verifiche per l’azione scelta su un componente o un effetto sonoro, oppure spiega la limitazione. |
| `ilia_cache_add_preview_candidate` | Dopo aver abilitato la scrittura in MCP locale, propone un'immagine o un video con una fonte verificabile per un componente già salvato. |

Le chiamate riuscite restituiscono campi strutturati e testo JSON. Usa `nextOffset` per leggere la pagina successiva. Per i componenti pubblicati, `detailUrl` e `preview.url` rimandano alla stessa scheda Ilia e il tipo di anteprima è `website_url`. Consulta la scheda per i prompt originali che contengono link alla fonte. Quando la licenza lo permette, puoi anche richiedere esplicitamente file originali come `PROMPT.md` o `ORIGIN.json`. Le raccolte personali mantengono il campo `upstreamUrl` per verificare la fonte specifica quando aggiungi nuovi contenuti multimediali.

I client compatibili con le risorse MCP possono leggere `ilia-cache://catalog` per conoscere l'ambito e il numero di record, poi aprire una scheda tramite `resourceUri`. Puoi installare la Skill Ilia Cache inclusa nella directory `.agents/skills/` del progetto Codex. [Skill Ilia Cache](../skills/ilia-cache/SKILL.it.md) · [Specifica degli strumenti](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) · [Specifica delle risorse](https://modelcontextprotocol.io/specification/2025-11-25/server/resources) · [Specifica Agent Skills](https://agentskills.io/specification)

```bash
npm --prefix mcp run check
npm --prefix mcp test
```
