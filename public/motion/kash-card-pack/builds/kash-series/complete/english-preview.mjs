// Translate the demo's exact text nodes and quoted strings, keeping the
// interactive code and local resources identical in the two editions.
const labels = {
  "卡什盲盒 · 玻璃镭射卡包": "Kash Card Pack",
  "摄影师小鹿": "Photographer Kash",
  "画家小鹿": "Painter Kash",
  "代码小鹿": "Coder Kash",
  "导演小鹿": "Director Kash",
  "芭蕾小鹿": "Ballet Kash",
  "蓝条纹睡衣小鹿": "Sleepy Kash",
  "天使小鹿": "Angel Kash",
  "琥珀斜纹": "Amber Stripes",
  "星点银蓝": "Silver Blue Stars",
  "莓粉圆纹": "Berry Pink Dots",
  "咔嚓": "Snap",
  "波点点": "Dot",
  "码上好": "Patch",
  "卡一条": "Take One",
  "踮踮": "Tiptoe",
  "再眯五分": "Five More",
  "天降小闪": "Little Spark",
  "别动！刚才那张最好看！": "Hold still! That last shot was the best!",
  "这个点是故意画歪的～": "I made that dot crooked on purpose.",
  "马上好。真的，这次保存了！": "Almost done. Really, I saved it this time!",
  "很好，我们再来一条！": "Great. Let’s do one more take!",
  "嘘，脚尖先到～": "Shh. Toes first.",
  "等我五分钟。上个五分钟不算～": "Give me five minutes. The last five don’t count.",
  "叮。今天的好运砸到你啦！": "Ding! Here’s a little luck for today.",
  "今天有没有什么让你多看了一眼？": "What made you look twice today? ",
  "就从它开始吧。": "Start there.",
  "先画一个点。": "Draw a dot. ",
  "画歪了也好，": "A crooked one is fine. ",
  "说不定它想变成别的东西。": "Maybe it wants to become something else.",
  "把你脑子里那个「要是能……」": "Take that “what if” idea ",
  "先做出一点点。": "and make a tiny version. ",
  "能动一下就很了不起！": "Getting it to move is already a win!",
  "如果今天只拍一个镜头，": "If you could shoot only one scene today, ",
  "你最想让别人看见什么？": "what would you want people to see?",
  "试着给作品留一拍空白。": "Try leaving one beat of silence. ",
  "你喜欢的那个细节，": "It gives your favorite detail ",
  "就有时间被看见了。": "a moment to be seen.",
  "今天只做五分钟也行。": "Five minutes is enough today. ",
  "打开文件，": "Open the file ",
  "给明天的自己留个开头～": "and leave yourself a start for tomorrow.",
  "今天我把好运塞进你口袋了。": "I tucked a little luck into your pocket today. ",
  "去试那个你一直偷偷想做的点子吧！": "Go try the idea you’ve been saving!",
  "：": ": ",
  " 点击翻回正面": " Flip to front",
  "，翻看卡背": ", flip to back",
  "声音已关": "Sound off",
  "声音已开": "Sound on",
  "抽到隐藏款：": "Rare card found: ",
  "本次抽到：": "You drew: ",
  "抽一张主题小“卡”": "Draw three cards",
  "卡包": "Card pack",
  "点击或横拖，撕开卡包封口": "Click or drag sideways to tear open the pack",
  "点击或横拖封口": "Click or drag to open",
  "换个封面": "Change cover",
  "七张卡牌素材": "Seven collectible cards",
  "本次抽到的卡片": "Cards you drew",
  "再拆一包": "Open another pack"
};

const previewHead = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'">
<script>
const root = document.documentElement;
if (new URLSearchParams(location.search).has('tile')) root.dataset.preview = 'tile';
window.addEventListener('message', event => {
  if (event.source !== window.parent || event.data?.type !== 'motion:theme') return;
  const { theme } = event.data;
  if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
});
</script>
<style>
:root[data-preview="tile"], :root[data-preview="tile"] body { background: transparent; }
[data-preview="tile"] body { overflow: hidden; }
[data-preview="tile"] main { padding: 0; display: grid; place-items: center; }
[data-preview="tile"] :is(.heading, #cover-status, .cover-actions) { display: none; }
[data-preview="tile"] .experience { width: 100%; }
[data-preview="tile"] .experience .package { width: min(40vw, 52svh, 130px); }
</style>`;

export function englishPreview(html) {
  return html
    .replace('<html lang="zh-CN">', '<html lang="en">')
    .replace('<head>', '<head>\n' + previewHead)
    .replace(/"([^"\n]*)"|>([^<>\n]+)</g, (match, quoted, text) => {
      const label = quoted ?? text;
      if (!Object.hasOwn(labels, label)) return match;
      return quoted === undefined ? '>' + labels[label] + '<' : '"' + labels[label] + '"';
    });
}
