const labels = {
  'zh-CN': {
    action: '动作', status: '状态', source: '第一来源', collection: '收录来源', author: '作者', version: '上游版本', method: '获取方式',
    detail: 'Ilia 组件详情', requirements: '使用条件', steps: '获取与接入',
    artifacts: '文件与资料', checks: '验证', evidence: '已有验证', fallback: '查看参考或其他可用动作', help: '查看说明',
  },
  en: {
    action: 'Action', status: 'Status', source: 'Primary source', collection: 'Collection source', author: 'Author', version: 'Upstream version', method: 'Acquisition method',
    detail: 'Ilia component details', requirements: 'Requirements', steps: 'Get and integrate',
    artifacts: 'Files and resources', checks: 'Verify', evidence: 'Previous verification', fallback: 'Read the alternative handoff', help: 'Read details',
  },
  it: {
    action: 'Azione', status: 'Stato', source: 'Fonte originale', collection: 'Fonte della raccolta', author: 'Autore', version: 'Versione originale', method: 'Metodo di acquisizione',
    detail: 'Dettagli del componente Ilia', requirements: 'Requisiti', steps: 'Ottenere e integrare',
    artifacts: 'File e risorse', checks: 'Verifica', evidence: 'Verifiche precedenti', fallback: 'Leggi la procedura alternativa', help: 'Leggi i dettagli',
  },
};

const line = value => String(value || '').replace(/[\r\n]+/g, ' ').trim();
const list = values => values.filter(Boolean).map(value => `- ${line(value)}`).join('\n');
const link = (label, url) => `[${label.replace(/[\[\]]/g, '\\$&')}](<${url.replace(/[<>\s]/g, encodeURIComponent)}>)`;

function artifactMarkdown(artifact) {
  const name = line(artifact.id);
  const caption = [artifact.role, name, artifact.mediaType].filter(Boolean).join(' · ');
  const source = artifact.url ? link(caption, artifact.url) : `${caption}${artifact.fileName ? ` · ${line(artifact.fileName)}` : ''}`;
  const license = artifact.licenseUrl ? link(line(artifact.license) || 'License', artifact.licenseUrl) : line(artifact.license);
  const body = artifact.text?.split(/\r?\n/).map(row => `    ${row}`).join('\n');
  return [source + (license ? ` · ${license}` : ''), body].filter(Boolean).join('\n\n');
}

export function renderComponentHandoffMarkdown(handoff, fallbackUrl) {
  const { resource, action, status, reason, requirements, acquisition, artifacts, verification, presentation } = handoff;
  const copy = labels[presentation?.locale] || labels['zh-CN'];
  const source = resource.source || {};
  const provenance = list([
    `${copy.action} — \`${action}\``, `${copy.status} — \`${status}\``,
    resource.detailUrl && link(copy.detail, resource.detailUrl),
    source.primaryUrl && link(copy.source, source.primaryUrl),
    source.collectionUrl ? link(source.collectionName || copy.collection, source.collectionUrl) :
      source.collectionName && `${copy.collection} — ${source.collectionName}`,
    source.author && `${copy.author} — ${source.author}`,
    source.version && `${copy.version} — ${source.version}`,
    acquisition && `${copy.method} — \`${acquisition.method}\``,
  ]);
  const conditions = list([
    ...Object.entries(requirements?.target || {}).map(([key, value]) => `${key} — ${value}`),
    ...(requirements?.prerequisites || []),
    ...Object.entries(requirements?.output || {}).map(([key, value]) => `${key} — ${value}`),
  ]);
  return [
    `# ${line(resource.title)}`,
    provenance,
    presentation?.instruction !== reason?.message && line(presentation?.instruction),
    reason && `\`${reason.code}\` — ${line(reason.message)}`,
    reason?.fields?.length && list(reason.fields),
    reason?.helpUrl && link(copy.help, reason.helpUrl),
    fallbackUrl && link(copy.fallback, fallbackUrl),
    conditions && `## ${copy.requirements}\n\n${conditions}`,
    acquisition && `## ${copy.steps}\n\n${list(acquisition.steps)}`,
    artifacts?.length && `## ${copy.artifacts}\n\n${artifacts.map(artifactMarkdown).join('\n\n')}`,
    verification && `## ${copy.checks}\n\n${list(verification.checks)}`,
    verification?.evidence && `## ${copy.evidence}\n\n${line(verification.evidence)}`,
  ].filter(Boolean).join('\n\n') + '\n';
}
