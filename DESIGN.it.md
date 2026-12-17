# Linguaggio di design di Ilia

[简体中文](./DESIGN.md) · [English](./DESIGN.en.md) · **Italiano**

Queste linee guida riguardano l’interfaccia del sito. I componenti di terze parti presenti nella raccolta seguono il proprio design. Per le nuove pagine, riutilizza i token e i componenti indicati qui.

## 1. Principi di design

- Dai priorità ai contenuti. Indica subito che cosa si può trovare e quale azione si può compiere.
- Lascia che ogni etichetta svolga il proprio compito. Usa sottotitoli, suggerimenti e note solo per aggiungere informazioni.
- Mantieni un’interfaccia sobria e ben strutturata. Usa spaziature uniformi per stabilire la gerarchia visiva.
- Usa la stessa altezza, dimensione del testo, icona e raggio degli angoli per azioni dello stesso livello.
- Mostra immagini e video nelle proporzioni originali, adattando il riquadro al contenuto.
- Usa le animazioni per chiarire i cambiamenti di stato. Puoi animare la comparsa, il passaggio del puntatore e le transizioni. Mantieni fermi i contenuti durante la lettura.

### Confronto con la versione originale

1. Prima di creare un prototipo, modificare l’interfaccia o spiegare una scelta, apri la versione originale. Annota percorso, dimensioni della finestra, tema e azioni principali. Controlla gli stili calcolati sui controlli effettivi. Ad esempio, nel [foglio di stile](./public/global.css) il tema assegna a `--green` una tonalità di grigio.
2. Mantieni invariati l’interfaccia e i comandi fuori dall’ambito richiesto. L’area di lavoro usa la navigazione verticale a sinistra su desktop e compatta sugli schermi stretti. Distingui la navigazione globale dai filtri. Conserva l’originale per il confronto e spiega l’impatto delle alternative.
3. Confronta le schermate a parità di condizioni, includendo la navigazione e i contenuti vicini. Prova le azioni interessate. Distingui il comportamento originale, le richieste esplicite, le proposte e le omissioni del prototipo. Ripristina le modifiche involontarie o presentale separatamente come alternative. Documenta le fonti delle scelte di design.

## 2. Tipografia

Usa `Inter, -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif` per l’interfaccia.

| Livello | Token CSS | Dimensione | Uso |
| --- | --- | --- | --- |
| Ausiliario | `--font-xs` | 10px | Conteggi, etichette, fonti |
| Testo piccolo | `--font-sm` | 12px | Pulsanti, descrizioni, metadati |
| Corpo | `--font-md` | 14px | Titoli delle schede, testo dei campi |
| Titolo breve | `--font-lg` | 20px | Titoli delle finestre di dialogo e delle sezioni |
| Titolo di pagina | `--font-title` | 32px | L’unico H1 di ogni pagina |
| Titolo della home page | `--font-hero` | 34–54px | La funzione principale della home page, indicata una volta sola |

Usa un’interlinea di 1.7 per il corpo e di 1.6 per le descrizioni. Usa un peso di 600 per i titoli di pagina e un peso fino a 500 per il corpo. Nei titoli dell’interfaccia in cinese, usa il cinese o le normali regole inglesi per le maiuscole.

## 3. Spaziatura

L’unità di base è 4px. Usa la scala `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64`.

| Elementi | Distanza |
| --- | --- |
| Dal titolo di pagina al primo controllo | 24px |
| Dall’area del titolo al contenuto sottostante | 32px |
| Dal titolo della finestra di dialogo a schede o materiali | 20px |
| Dalla barra delle schede al contenuto | 20px |
| Dal materiale di una scheda al titolo | 16px |
| Tra materiali nel layout a mosaico | 10px |
| Tra pulsanti correlati | 8px |

## 4. Pulsanti e campi

| Controllo | Altezza | Spaziatura interna orizzontale | Raggio degli angoli | Dimensione del testo |
| --- | --- | --- | --- | --- |
| Pulsante principale di pagina | 40px | 14px | 11px | 12px |
| Pulsante standard | 40px | 14px | 11px | 12px |
| Pulsante compatto con icona | 32px | 0 | 9px | Solo icona |
| Campo di input | 42–44px | 14px | 14px | 13px |

In ogni pagina, dai la massima evidenza visiva a un solo pulsante. Usa le stesse dimensioni per i pulsanti che aggiungono componenti, pagine, stili, materiali o font.

### Azioni rapide sulle schede

- Aggiungi alla selezione e Preferiti condividono `.card-action`. Usa pulsanti da 34 × 34px, icone da 16 × 16px e un raggio di 10px.
- Posiziona i pulsanti a 8px dal bordo destro e da quello inferiore dell’anteprima. Quando sono presenti entrambi, metti Aggiungi alla selezione a sinistra e Preferiti a destra, con 6px di distanza.
- Mostra le azioni rapide al passaggio del puntatore e quando ricevono il focus da tastiera. Su schermi tattili mantieni i controlli accessibili al tocco. Usa un cuore vuoto o pieno per indicare i preferiti e un più o una spunta per la selezione.
- Posiziona Elimina e Rimuovi a sinistra nella barra delle azioni in fondo ai dettagli o alla finestra di modifica della voce. Riserva le azioni rapide delle schede ad anteprima, selezione e preferiti.

### Dettagli della raccolta e finestre di modifica

- Posiziona il titolo in alto a sinistra e il controllo di chiusura in alto a destra. Inserisci materiali e prompt nelle schede dei contenuti e dedica una riga separata ai pulsanti di azione.
- Posiziona Aggiungi materiale a destra nella barra dei materiali. Usa pulsanti secondari per modificare i dettagli, aggiungere a un progetto e aprire una fonte.
- Posiziona i selettori di file e cartelle sotto i campi correlati. Metti Salva a destra, sotto il separatore. Posiziona Rimuovi a sinistra e raggruppa le azioni di supporto, come Copia e Studia, con l’azione principale.
- Usa `.dialog-actions` per la barra delle azioni in fondo. I pulsanti hanno un’altezza di almeno 42px e una spaziatura interna orizzontale di 14px. Sugli schermi stretti consenti di andare a capo e mantieni l’azione principale allineata a destra.
- Per le azioni principali, come Salva e Invia, usa la risposta alla pressione del pulsante di comando della libreria di animazioni. Riutilizza `MOTION.commandPress` con `bindButtonPress` (rigidità 520, smorzamento 34, massa 0.6). Riduci il pulsante al 97% quando è premuto e riportalo alle dimensioni originali al rilascio. Supporta la tastiera e salta il ridimensionamento quando è attiva la preferenza di movimento ridotto.

## 5. Icone

| Icona | Dimensione |
| --- | --- |
| Icona di azione predefinita | 16 × 16px |
| Icona di navigazione | 18 × 18px |
| Icona per pulsante compatto | 14 × 14px |
| Icona dello stato vuoto | 24–32px |

Usa icone a contorno con uno spessore uniforme di 1.8. Mantieni gli stati pieni coerenti con questo stile. Lascia 7px tra l’icona e il testo. Assegna un `aria-label` ai pulsanti di sola icona.

## 6. Angoli e bordi

- Usa un raggio di 11–14px per campi e pulsanti standard.
- Usa un raggio di 14px per immagini e schede dei materiali.
- Usa un raggio di 16px per le schede di contenuto.
- Usa un raggio di 20px per le finestre di dialogo grandi.
- Usa un bordo di 1px con `var(--line)`. Riserva le ombre ai livelli sovrapposti e alle schede interattive.

## 7. Struttura della pagina

Nelle pagine standard mostra prima il titolo e le azioni della pagina, poi la ricerca o i filtri di categoria e infine i contenuti.

- Usa un solo H1 da 32px per pagina.
- Metti il pulsante di aggiunta a destra del titolo. Su mobile può andare a capo mantenendo la stessa altezza.
- Nelle finestre di dialogo mostra il titolo, lascia 20px di spazio, poi mostra le schede o i materiali e infine le azioni.
- Negli stati vuoti indica quale azione si può compiere.

## 8. Immagini, video e layout a mosaico

- Mantieni le proporzioni originali con `width: 100%; height: auto; object-fit: contain`.
- Per i materiali della raccolta di ispirazione usa cinque colonne su desktop, tre sugli schermi stretti e due su telefono.
- Nei dettagli degli stili usa tre colonne. Disponi gli elementi uno sotto l’altro seguendo le loro altezze naturali.
- Lascia 10px tra le schede dei materiali. Adatta l’altezza di ogni riquadro alle proporzioni del contenuto.
- Disponi i materiali uno accanto all’altro. Tieni titoli, pulsanti e descrizioni all’esterno dei materiali.

## 9. Animazioni e accessibilità

- Usa 180ms per i cambiamenti di stato ordinari e al massimo 220ms per lo spostamento delle schede.
- Rispetta `prefers-reduced-motion` disattivando rotazione continua, pulsazione e riproduzione automatica.
- Mantieni visibile lo stile `:focus-visible` per ogni pulsante, collegamento e campo.
- Contrassegna le animazioni decorative con `aria-hidden="true"`.

## 10. Verifica delle nuove pagine

- Il pulsante di aggiunta è alto 40px, con testo da 12px e icona da 16px.
- Tra il titolo della pagina e il contenuto ci sono almeno 24px.
- Tra il titolo della finestra di dialogo e i materiali ci sono almeno 20px.
- Le immagini mantengono le proporzioni originali e riempiono i propri riquadri.
- La pagina riutilizza i token esistenti per colori, caratteri, raggi e spaziature.
- Il focus da tastiera e la preferenza di movimento ridotto funzionano.
