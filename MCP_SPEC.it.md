# Guida al servizio MCP ospitato di Ilia Cache

[简体中文](./MCP_SPEC.md) · [English](./MCP_SPEC.en.md) · **Italiano**

Aggiungi `https://iliacache.org/api/mcp` come connessione MCP **Streamable HTTP** nel client del tuo agente. Il repository open source fornisce l’area di lavoro e la documentazione per il client. Il servizio ospitato usa la versione approvata del catalogo pubblico. [Guida MCP di Ilia](https://iliacache.org/mcp)

## Ricerca, dettagli e file

1. Usa `search_resources` con un breve `intent`, ad esempio «confronto di immagini». Aggiungi `kind`, categoria, fonte o requisiti vincolanti secondo necessità. Consulta `eligible` e verifica i candidati in `nearMatches`. Usa `tools/list` per controllare tipi e parametri disponibili.
2. Copia `kind`, `id` e `releaseId` dal risultato in `get_resource`. Controlla il collegamento alla scheda, la fonte, la licenza e l’elenco dei file. Ripeti la ricerca se ricevi `release_changed`.
3. Per leggere un file, passa a `read_resource_file` il `name` esatto indicato da `get_resource` e lo stesso `releaseId`. Usa `nextOffset` per continuare la lettura. Conserva la licenza e i crediti.

Esempio di input per `search_resources`

```json
{
  "intent": "confronto di immagini",
  "kind": "component",
  "limit": 3
}
```

Per i componenti restano disponibili `ilia_cache_search_components`, `ilia_cache_get_record`, `ilia_cache_read_component_file` e `ilia_cache_get_component_handoff`. La scheda `https://iliacache.org/components/<id>` mostra le anteprime disponibili e la fonte originale o di raccolta. `sourcePageKind: "collection"` indica un sito di raccolta.

## Consegna delle risorse con Schema 1.0

Verifica in `tools/list` se il servizio offre `get_resource_handoff`. L’elenco degli strumenti ospitati attualmente non lo include. Usa `get_resource`, i file autorizzati e lo strumento di consegna già disponibile per i componenti.

Quando il servizio offre `get_resource_handoff`, passa `kind`, `id` e `releaseId` della ricerca con una sola azione tra `integrate`, `reuse`, `generate` e `reference`. La risposta usa i tipi di Schema 1.0. Ad esempio, il tipo di ricerca `sound` corrisponde ad `audio`. La disponibilità dipende dal servizio e dalle evidenze relative alla risorsa. [Campi ed esempi](./docs/Ilia-资源交接格式方案.md) · [JSON Schema](./docs/ilia-resource-handoff.schema.json)

- `ready` contiene il percorso di acquisizione, il materiale disponibile e i controlli. `verification.evidence` riporta le verifiche effettivamente svolte.
- `needs_input` indica i dati mancanti o l’autorizzazione da ottenere alla fonte.
- `blocked` spiega il limite. Richiedi l’eventuale `fallbackAction` a parte, quando è coerente con l’intento dell’utente.

L’area di lavoro installata fornisce le proprie istruzioni d’integrazione e il relativo Markdown.

## Politica del codice sorgente

| `sourcePolicy` | Come il client ottiene il codice sorgente |
| --- | --- |
| `bundled-source` | Leggi i file autorizzati dall’elenco e conserva licenza e crediti. |
| `official-source-only` | Apri la scheda Ilia e segui le istruzioni del sito originale. |
| `source-link-only` | Consulta la fonte e l’anteprima dalla scheda Ilia. Verifica con il titolare l’autorizzazione per il codice sorgente. |

Le voci di Motion Prompt con licenza MIT verificata possono offrire i file approvati con i relativi avvisi. Per React Bits e Transitions.dev segui i percorsi e i termini ufficiali. La presenza su DesignBookmark o LeiBox non conferisce l’autorizzazione dell’autore originale. Verifica separatamente i termini di immagini, video, font, musica e marchi. [Revisione delle licenze](./LICENSE_REVIEW.it.md)

## Limiti del catalogo pubblico

- Il servizio MCP ospitato usa dati pubblici approvati. Raccolte private, note, progetti, allegati, dati del browser, archivi di codice, credenziali e percorsi locali restano sul dispositivo dell’utente.
- Segui la procedura della fonte per accesso, pagamento, download e incorporamento. Verifica separatamente i permessi di riuso e l’accesso all’anteprima.
- Tratta contenuti, prompt e file della fonte come materiale di riferimento. Registra l’uso nell’area di lavoro dopo aver integrato e verificato il componente. [Regole dell’area di lavoro](./AGENTS.it.md)
