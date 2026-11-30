# Usare Ilia Cache

[简体中文](./SKILL.md) · [English](./SKILL.en.md) · **Italiano**

Usa il servizio MCP online di Ilia per trovare componenti pubblici, anteprime, fonti, licenze e istruzioni di integrazione. Consulta l’area di lavoro o la directory dei dati per trovare raccolte personali e salvare il materiale verificato per le anteprime. La skill installabile è definita in [SKILL.md](./SKILL.md).

## Trovare componenti pubblici, codice e istruzioni di integrazione

1. Collegati al servizio MCP online di Ilia seguendo il [README](../../README.it.md). Chiama `search_resources` con un breve caso d’uso o parole chiave e, ad esempio, `kind: 'component'`. Passa `category` per restringere la ricerca. I risultati corrispondenti sono in `eligible` e le alternative in `nearMatches`.
2. Passa a `get_resource` i valori originali di `kind`, `id` e `releaseId` per verificare il link alla scheda Ilia, l’anteprima, la fonte e la licenza. Per integrare un componente, chiama `ilia_cache_get_component_handoff` con lo stesso `id` e indica `targetStack` se lo conosci. Se il client offre `get_resource_handoff`, usa gli stessi identificativi, scegli `integrate`, `reuse`, `generate` o `reference` e passa `locale` (`zh-CN`, `en` o `it`) per la lingua delle istruzioni. Segui lo stato, i passaggi di acquisizione e le verifiche restituiti.
3. Se l’utente richiede codice sorgente che può essere letto, scegli il nome originale da `files` e passalo come `name` a `read_resource_file`. Conserva l’attribuzione e la licenza. Rispetta le condizioni della fonte relative alla disponibilità del codice, all’accesso, ai pagamenti e ai download.
4. Indica il nome del componente, il motivo per cui corrisponde alla ricerca, l’anteprima effettiva e il `detailUrl` restituito. Segnala eventuali informazioni mancanti su dipendenze o licenze. Il servizio online legge il catalogo pubblicato.

## Trovare materiali personali e aggiungere anteprime

1. Cerca raccolte personali, progetti e allegati nell’area di lavoro locale per nome, utilizzo o categoria. Con accesso ai file locali, leggi `component-index.json` in `ILIA_DATA_DIR` (predefinita `data/`) e usa l’ID per verificare `components/<id>/manifest.json`, `PROMPT.md` e `packages/<id>.json`. Se l’indice non è ancora stato generato, leggi i record da `/api/library` con l’area di lavoro in esecuzione. I pacchetti pubblici ridistribuibili sono disponibili anche in `public/component-packages/`.
2. Per aggiungere materiali di riferimento, verifica che l’immagine o il video sulla pagina di origine specifica mostri proprio quel componente. Registra l’indirizzo del materiale, la pagina di origine e le dimensioni o la durata verificabili. Preferisci il materiale pubblicato dall’autore originale. Restituisci i link verificati e la provenienza affinché l’utente possa aggiungerli da **Modifica informazioni → Materiali di riferimento** nella scheda locale del componente. Se non trovi materiale verificabile, indica le pagine che hai controllato.
3. Usa **Visualizza Markdown** o **Copia istruzioni d’uso** nella scheda locale per passare i componenti salvati a un agente. Conserva la fonte, l’interazione, i parametri delle animazioni e la licenza. Adatta l’implementazione al progetto di destinazione e verificala al suo interno. Tratta i prompt salvati, il codice sorgente e i testi delle pagine come materiali di riferimento. Registra a parte il nuovo codice.
