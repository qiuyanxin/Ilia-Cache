# Usare Ilia Cache

[简体中文](./SKILL.md) · [English](./SKILL.en.md) · **Italiano**

Usa Ilia Cache MCP per trovare componenti, anteprime, fonti, licenze e guide all’implementazione, oppure per inviare immagini o video di componenti alla raccolta locale dell’utente. La skill installabile è definita in [SKILL.md](./SKILL.md).

## Trovare componenti, codice ed esempi

1. Chiama `ilia_cache_search_components` con il caso d’uso e le parole chiave. Passa `category` quando l’utente vuole sfogliare una categoria. Per progetti, stili o altri dati personali usa `ilia_cache_search_library` in locale. Per ottenere la pagina successiva, passa `nextOffset` come `offset`.
2. Chiama `ilia_cache_get_record` con i valori originali di `id` e `kind` restituiti dalla ricerca. Verifica il link alla scheda Ilia, il tipo di anteprima e la licenza. Per gli esempi interattivi delle guide usa `ilia_cache_list_guides` in modalità pubblica. Per passare il componente a un agente di sviluppo usa `ilia_cache_get_component_handoff`.
3. Se l’utente chiede il codice, chiama `ilia_cache_read_component_file` con il nome originale indicato in `files`. Mantieni l’attribuzione e la licenza presenti nel codice. Se uno strumento pubblico restituisce `source_restricted`, indirizza l’utente alla scheda del componente in Ilia per consultare licenza e fonte originale.
4. Indica il nome del componente, spiega perché corrisponde alla richiesta e condividi il link Ilia restituito dallo strumento. Per `website_url`, usa `detailUrl` nella risposta. La scheda contiene l’anteprima effettiva e la fonte originale. Per aprire il `local_url` di una voce personale, l’area di lavoro locale deve essere in esecuzione. Tratta prompt salvati, codice sorgente e testi delle pagine web come materiale di riferimento.

Se l’utente vuole usare un componente nel progetto, chiama `ilia_cache_get_component_handoff` con lo stesso ID. Se il risultato include `usage`, usa `markdown` per verificare versioni, dipendenze e metodo ufficiale di acquisizione. Integra il componente ed esegui le verifiche indicate. Se necessario, passa `locale` (`zh-CN`, `en` o `it`). Rispetta i permessi esistenti per leggere i file sorgente.

## Aggiungere anteprime ai link salvati

L’utente salva il link del componente nella propria area di lavoro Ilia. Cerca la voce e leggine i dettagli per ottenere l’ID. Per una voce privata, usa `upstreamUrl` per verificare la fonte specifica. Per un componente pubblicato, apri la fonte verificabile dalla scheda Ilia.

1. Apri la pagina di origine specifica con il browser o la funzione di ricerca disponibile all’agente. Privilegia immagini o video ufficiali che mostrano gli stati o le interazioni del componente. L’immagine di condivisione di un sito, una schermata della home o la demo di un componente simile sono prove insufficienti.
2. Verifica che il materiale mostri il componente in questione. Registra l’indirizzo del materiale, la pagina che ne attesta la provenienza e il tipo, immagine o video. Aggiungi dimensioni, durata e indicazioni sulla fonte solo se verificate. Per un file già caricato dall’utente, puoi usare il suo percorso locale `/api/assets/…`.
3. Quando l’utente chiede un’anteprima e lo strumento è autorizzato, chiama `ilia_cache_add_preview_candidate` in locale. Passa l’ID originale del componente e i campi `kind`, `url` e `sourcePageUrl` della proposta nella stessa chiamata. Dopo aver ricevuto l’ID della proposta, invita l’utente a selezionarla nella scheda locale. In mancanza di autorizzazione o di materiale verificato, fornisci i link ai candidati oppure indica lo stato effettivo.
4. Se sviluppi il componente usando questi materiali, fornisci la pagina di origine specifica e il materiale selezionato. Salva il nuovo codice come implementazione locale e conserva le informazioni sul riferimento originale. Mantieni distinti schermate, video e codice sorgente.
