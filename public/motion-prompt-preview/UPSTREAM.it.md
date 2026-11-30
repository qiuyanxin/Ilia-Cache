# Anteprime autonome di Motion Prompt

[简体中文](./UPSTREAM.md) · [English](./UPSTREAM.en.md) · **Italiano**

Questa directory offre anteprime riproducibili per 240 esempi Canvas di Motion Prompt. L'autore di Motion Prompt è 大滝昇平 (Shohei Ohtaki) e la licenza è MIT.

Il codice originale è fissato alla revisione [`683ecca0548a1754ada141d10dc3a009d4c59bef`](https://github.com/showheyohtaki/motion-prompt/tree/683ecca0548a1754ada141d10dc3a009d4c59bef). Qui `runtime.js` corrisponde al file `assets/runtime.js` del progetto originale. I pacchetti mantengono i percorsi originali `packs/<name>/pack.js`. La [licenza originale](./LICENSE) e gli [avvisi di terze parti](./THIRD-PARTY-NOTICES.md) accompagnano questa directory.

Gli esempi 193–216 del pacchetto `artstyle` animano in Canvas il passaggio da un disegno al tratto a ciascuno stile, seguito da uno zoom. Il pacchetto usa 27 illustrazioni pubblicate dall'autore con licenza MIT. Il lettore attende che siano caricate, mentre Ilia adatta il caricamento per l'anteprima isolata. Il pacchetto `photo` usa forme geometriche disegnate a mano per illustrare effetti di luce e di obiettivo. [Attribuzione del pacchetto di stili artistici e licenza delle immagini](https://github.com/showheyohtaki/motion-prompt/blob/683ecca0548a1754ada141d10dc3a009d4c59bef/packs/artstyle/pack.js#L5-L11)

Quando modifichi i fotogrammi di anteprima, esegui `python scripts/render-motion-prompt-posters.py` dalla radice del repository open source. Lo script richiede un ambiente funzionante con Playwright per Python e Chromium. Imposta `ILIA_CHROMIUM_CHANNEL=chrome` per usare un'installazione locale di Chrome.
