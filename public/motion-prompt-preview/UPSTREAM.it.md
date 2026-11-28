# Anteprime autonome di Motion Prompt

[简体中文](./UPSTREAM.md) · [English](./UPSTREAM.en.md) · **Italiano**

Questa directory offre anteprime autonome per 216 esempi Canvas di Motion Prompt. Il codice effettivo di ogni esempio genera la sua miniatura WebP e dalla pagina di dettaglio si può riprodurre l'animazione originale. L'autore di Motion Prompt è 大滝昇平 (Shohei Ohtaki) e la licenza è MIT.

Il codice originale è fissato alla revisione [`683ecca0548a1754ada141d10dc3a009d4c59bef`](https://github.com/showheyohtaki/motion-prompt/tree/683ecca0548a1754ada141d10dc3a009d4c59bef). Qui `runtime.js` corrisponde al file `assets/runtime.js` del progetto originale. Gli altri pacchetti mantengono i percorsi originali `packs/<name>/pack.js` e il contenuto dei file. La [licenza originale](./LICENSE) e gli [avvisi di terze parti](./THIRD-PARTY-NOTICES.md) sono distribuiti insieme a questa directory.

Tutti e nove i pacchetti inclusi disegnano localmente con Canvas. Il pacchetto `photo` usa forme geometriche disegnate a mano per illustrare effetti di luce e di obiettivo. Per gli esempi 193–216 del pacchetto `artstyle`, il catalogo mostra le immagini statiche pubblicate dall'autore e conserva i link alle fonti originali. Font, post dei social media, fotografie e altre risorse esterne restano presso le fonti originali e sono esclusi dai pacchetti di anteprima Canvas locali. [Attribuzione del pacchetto di stili artistici e licenza delle immagini](https://github.com/showheyohtaki/motion-prompt/blob/683ecca0548a1754ada141d10dc3a009d4c59bef/packs/artstyle/pack.js#L5-L11)

Quando modifichi i fotogrammi di anteprima, esegui `python scripts/render-motion-prompt-posters.py` dalla radice del repository open source. Lo script richiede un ambiente funzionante con Playwright per Python e Chromium. Imposta `ILIA_CHROMIUM_CHANNEL=chrome` per usare un'installazione locale di Chrome.
