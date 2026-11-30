import { additionalComponentUsage } from './component-usage-recipes.mjs';
import { resolveWorkspaceLocale } from './i18n.mjs';

const stackPanel = {
  id: 'builtin-stack-panel',
  title: 'Kokonut UI Stack Panel',
  method: 'registry',
  sourceUrl: 'https://kokonutui.com/docs/navigation/stack-panel',
  documentationUrl: 'https://kokonutui.com/docs/navigation/stack-panel.md',
  artifactUrl: 'https://kokonutui.com/r/stack-panel.json',
  license: 'MIT',
  licenseUrl: 'https://github.com/kokonut-labs/kokonutui/blob/dd1237fd589d7e91629cb3abb67670d37e232e04/LICENSE',
  version: 'upstream commit dd1237fd589d7e91629cb3abb67670d37e232e04',
  command: 'npx shadcn@4.23.1 add https://kokonutui.com/r/stack-panel.json',
  exampleLanguage: 'tsx',
  example: `import { StackPanel } from "@/components/kokonutui/stack-panel";

export function SettingsPanel() {
  return (
    <StackPanel
      root="settings"
      pages={{
        settings: {
          title: "Settings",
          sections: [{ rows: [{ id: "appearance", label: "Appearance", to: "appearance" }] }],
        },
        appearance: {
          title: "Appearance",
          sections: [{ rows: [{ id: "dark", label: "Dark mode" }] }],
        },
      }}
    />
  );
}`,
  zh: {
    prerequisites: [
      '已验证 React 19、Tailwind CSS 4 和完成 shadcn 初始化的项目。',
      '确认项目的 components.json、路径别名和 @/lib/utils 中的 cn。按项目当前配置决定目标文件路径，避免覆盖本地修改。',
    ],
    steps: [
      '在目标项目根目录从 Kokonut UI 官方注册表安装。该条目声明 motion 和 lucide-react。',
      '导入具名导出 StackPanel。用 root 指定起始页，用 pages 填入项目自己的目录和子页。按安装后的文件路径调整 import。',
    ],
    verify: ['运行目标项目的构建。', '打开子页，用返回键或 Escape 回到上一级，检查焦点回到打开子页的控件。'],
  },
  en: {
    prerequisites: [
      'Verified with React 19, Tailwind CSS 4, and an initialized shadcn project.',
      'Check components.json, path aliases, and the cn helper in @/lib/utils. Use the project’s existing destination and preserve local edits.',
    ],
    steps: [
      'Install from the official Kokonut UI registry in the project root. The item declares motion and lucide-react.',
      'Import the named StackPanel export. Set root to the entry page and define your menu and child pages in pages. Adjust the import to the generated file path.',
    ],
    verify: ['Run the project build.', 'Open a child page, return with Back or Escape, and confirm focus returns to the control that opened it.'],
  },
  it: {
    prerequisites: [
      'Verificato con React 19, Tailwind CSS 4 e un progetto shadcn già inizializzato.',
      'Controlla components.json, gli alias dei percorsi e la funzione cn in @/lib/utils. Usa la destinazione del progetto e conserva le modifiche locali.',
    ],
    steps: [
      'Installa dal registro ufficiale Kokonut UI nella radice del progetto. La voce dichiara motion e lucide-react.',
      'Importa StackPanel come esportazione nominata. Imposta la pagina iniziale con root e definisci il menu e le sottopagine in pages. Adatta l’import al percorso generato.',
    ],
    verify: ['Esegui la build del progetto.', 'Apri una sottopagina, torna indietro con Indietro o Escape e verifica che il focus torni al comando di apertura.'],
  },
};

const recipes = new Map([stackPanel, ...additionalComponentUsage].map(recipe => [recipe.id, recipe]));

const copy = {
  'zh-CN': {
    method: '获取方式', source: '官方来源', docs: '上游说明', artifact: '官方文件入口',
    version: '核对版本', license: '核对许可', requirements: '使用条件', installation: '获取与接入',
    files: '从 Ilia MCP 读取的文件', example: '最小用法', verify: '验证',
    prompt: ({ title, id }, url) => url
      ? `请按 Ilia Cache 的接入说明在当前项目中使用 ${title}（Ilia ID ${id}，${url}）。先核对项目版本和依赖，接入后验证构建和交互。`
      : `请按附带的 Ilia Cache 接入说明在当前项目中使用 ${title}（Ilia ID ${id}），核对版本和依赖并验证结果。`,
  },
  en: {
    method: 'Acquisition method', source: 'Official source', docs: 'Upstream documentation', artifact: 'Official artifact',
    version: 'Checked version', license: 'Checked license', requirements: 'Requirements', installation: 'Get and integrate',
    files: 'Files to read via Ilia MCP', example: 'Minimal example', verify: 'Verify',
    prompt: ({ title, id }, url) => url
      ? `Use ${title} (Ilia ID ${id}) in the current project following the Ilia Cache guide (${url}). Check versions and dependencies, then verify the build and interaction.`
      : `Use ${title} (Ilia ID ${id}) in the current project following the attached Ilia Cache guide. Check versions and dependencies, then verify the result.`,
  },
  it: {
    method: 'Metodo di acquisizione', source: 'Fonte ufficiale', docs: 'Documentazione originale', artifact: 'File ufficiali',
    version: 'Versione verificata', license: 'Licenza verificata', requirements: 'Requisiti', installation: 'Ottenere e integrare',
    files: 'File da leggere tramite Ilia MCP', example: 'Esempio minimo', verify: 'Verifica',
    prompt: ({ title, id }, url) => url
      ? `Usa ${title} (ID Ilia ${id}) nel progetto corrente seguendo la guida Ilia Cache (${url}). Controlla versioni e dipendenze, poi verifica la build e l’interazione.`
      : `Usa ${title} (ID Ilia ${id}) nel progetto corrente seguendo la guida Ilia Cache allegata. Controlla versioni e dipendenze, poi verifica il risultato.`,
  },
};

export function getComponentUsage(id, requestedLocale) {
  const recipe = recipes.get(id);
  if (!recipe) return undefined;
  const locale = resolveWorkspaceLocale(requestedLocale);
  const { zh, en, it, ...facts } = recipe;
  return { ...facts, ...({ 'zh-CN': zh, en, it }[locale]), locale };
}

export function componentUsagePath(id, requestedLocale, action = 'integrate') {
  const locale = resolveWorkspaceLocale(requestedLocale);
  const path = `/component-usage/${encodeURIComponent(id)}.md`;
  const query = new URLSearchParams();
  if (locale !== 'zh-CN') query.set('lang', locale);
  if (action !== 'integrate') query.set('action', action);
  const search = query.toString();
  return search ? `${path}?${search}` : path;
}

export function formatComponentUsagePrompt(usage, markdownUrl = new URL(componentUsagePath(usage.id, usage.locale), 'https://iliacache.org').href) {
  return copy[usage.locale].prompt(usage, markdownUrl);
}

export function renderComponentUsageMarkdown(usage) {
  const labels = copy[usage.locale];
  const items = values => values.map(value => `- ${value}`).join('\n');
  const code = (language, value) => `\`\`\`${language}\n${value}\n\`\`\``;
  const sourceLinks = [
    `- ${labels.method} \u2014 \`${usage.method}\``,
    `- [${labels.source}](${usage.sourceUrl})`,
    usage.documentationUrl && `- [${labels.docs}](${usage.documentationUrl})`,
    usage.artifactUrl && `- [${labels.artifact}](${usage.artifactUrl})`,
    usage.version && `- ${labels.version} \u2014 ${usage.version}`,
    usage.license && `- ${labels.license} \u2014 ${usage.licenseUrl ? `[${usage.license}](${usage.licenseUrl})` : usage.license}`,
  ].filter(Boolean).join('\n');
  return [
    `# ${usage.title}`,
    sourceLinks,
    `## ${labels.requirements}\n\n${items(usage.prerequisites)}`,
    `## ${labels.installation}\n\n${items(usage.steps)}`,
    usage.command && code('sh', usage.command),
    usage.files?.length && `### ${labels.files}\n\n${items(usage.files.map(file => `\`${file}\``))}`,
    usage.example && `## ${labels.example}\n\n${code(usage.exampleLanguage || 'text', usage.example)}`,
    `## ${labels.verify}\n\n${items(usage.verify)}`,
  ].filter(Boolean).join('\n\n') + '\n';
}

export function componentUsageForUrl(url) {
  const match = /^\/component-usage\/([a-z0-9-]+)\.md$/.exec(url.pathname);
  return match ? getComponentUsage(match[1], url.searchParams.get('lang')) : undefined;
}
