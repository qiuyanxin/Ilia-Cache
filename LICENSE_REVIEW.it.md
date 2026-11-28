# Verifica delle licenze

[简体中文](./LICENSE_REVIEW.md) · [English](./LICENSE_REVIEW.en.md) · **Italiano**

Questa fotografia del repository al 2026-11-22 documenta quali materiali si possono ridistribuire con il repository open source. Serve solo come riferimento per la distribuzione. Verifica separatamente il permesso di copiare e ridistribuire un'intera libreria, anche quando l'uso è gratuito.

## Licenze in conflitto e risorse da verificare singolarmente

| Tipo | Quantità | Valutazione | Criterio adottato |
| --- | ---: | --- | --- |
| MIT + Commons Clause | 429 | Commons Clause vieta la vendita del software stesso. La ridistribuzione gratuita resta soggetta agli altri termini della licenza. L'OSI non la riconosce come licenza open source. Le regole locali del progetto vietano inoltre di pubblicare la raccolta di codice sorgente di React Bits. | Pubblica solo indice, prompt, attribuzione e anteprime. Escludi il codice sorgente da Git. |
| Conflitto tra licenze di Transitions.dev | 33 | Il file `LICENSE` alla radice indica la licenza MIT, mentre i metadati della Skill vietano di ridistribuire l'intera libreria. Le due indicazioni sono in conflitto e richiedono un chiarimento. | Pubblica solo metadati e link alla fonte fino al chiarimento dell'autore originale. |
| `unknown` | 89 | Le licenze restano da verificare, anche per varie fonti di terzi indicizzate da DesignBookmark. Verifica la licenza con l'autore originale. | Escludi i pacchetti sorgente pubblici. Consulta la fonte primaria per conoscere la licenza prima di usare il materiale. |
| Attribuzione obbligatoria, licenza non uniforme | 18 | Manca un'autorizzazione esplicita a ridistribuire sia il codice sia i contenuti multimediali. | Conserva solo le informazioni di riferimento, l'attribuzione e i prompt. |
| Contributi della comunità, HTML fornito dagli utenti e riferimenti di design | Diverse | La sola attribuzione non concede il diritto di ridistribuzione. Immagini, font e marchi possono essere soggetti a diritti separati. | Escludi dalla pubblicazione immagini originali, video di riferimento e codice privo di autorizzazione. |
| Indicazioni di provenienza da LeiBox | Poche | Alcune voci rimandano solo alle note di LeiBox. Occorre risalire alla fonte primaria. | Conserva i campi relativi alla fonte primaria e verifica per ogni voce il permesso di ridistribuzione. |

## Materiali attualmente distribuibili con il repository

- **20 animazioni originali Ilia**. Le istruzioni di consegna dell'autore consentono l'uso, la modifica e la pubblicazione. Ogni pacchetto sorgente conserva l'autorizzazione e la provenienza. La demo pubblica con rivelazione tramite maschera usa montagne in scala di grigi disegnate in CSS e conserva l'animazione e il prompt dell'autore.
- **240 voci di Motion Prompt**. Il file LICENSE della licenza MIT è conservato. Prompt, anteprime e pacchetti sorgente possono essere distribuiti con il repository.
- L’anteprima di Stack Panel di Kokonut UI usa una versione verificata del sorgente con licenza MIT. Include l’attribuzione all’autore e le note di licenza del sorgente e delle dipendenze. Per installare il componente, usa il registro ufficiale di Kokonut UI. [Sorgente e licenza dell’anteprima](./scripts/preview-fixtures/kokonut-stack-panel/UPSTREAM.md)
- Verifica singolarmente le anteprime pubbliche. Le anteprime Canvas di Motion Prompt mantengono la licenza originale. Le immagini di stile verificate e React Bits Shape Grid usano immagini ospitate dagli autori originali. Incorpora SmoothUI solo quando la documentazione del componente fornisce un URL dedicato e questo funziona effettivamente nel sandbox del browser. Le licenze del codice sorgente restano valide anche per i componenti con un link all'anteprima ufficiale.
- I pochi componenti contrassegnati singolarmente come MIT sono distribuibili con le dichiarazioni di copyright complete e le licenze delle dipendenze.
- Per le dipendenze con licenza Apache-2.0, SIL OFL, ISC o simili, conserva i file NOTICE e le licenze dei font applicabili. Verifica separatamente la licenza dell'intero componente.

## Regole di pubblicazione

1. Controlla la fonte primaria e accredita l'autore originale.
2. Escludi per impostazione predefinita il codice sorgente e i contenuti multimediali originali finché l'autorizzazione non è chiara.
3. Verifica separatamente i diritti relativi a immagini, video, font e marchi.
4. Il repository pubblico può conservare indici, descrizioni, link originali e prompt scritti per questo progetto. I materiali soggetti a restrizioni restano presso la fonte originale.
