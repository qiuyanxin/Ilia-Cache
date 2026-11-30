const text = value => typeof value === 'string' ? value.trim() : '';

export function portableComponentPrompt(record, { sourceUrl = '', category = '', files = [], reference, locale = 'zh' } = {}) {
  const name = text(record?.name) || (locale === 'en' ? 'this component' : '这个组件');
  const material = record?.upstreamUsage || {};
  const command = text(record?.installCommand) || text(material.install);
  const upstreamUrl = text(material.sourceUrl);
  const dependencies = Array.isArray(material.dependencies) ? material.dependencies.map(text).filter(Boolean).join(', ') : '';
  const example = text(material.usage);
  const suppliedFiles = files.filter(file => text(file?.name) && typeof file?.content === 'string');
  const attachments = suppliedFiles.map(file => `--- ${file.name} ---\n${file.content}`).join('\n\n');
  const original = text(record?.prompt);
  const upstream = text(material.prompt);
  if (locale === 'en') {
    return [
      `Integrate ${name} into the current project and deliver a working implementation.`,
      [category && `Category: ${category}`, sourceUrl && `Original source: ${sourceUrl}`,
        upstreamUrl && upstreamUrl !== sourceUrl && `Upstream materials: ${upstreamUrl}`,
        dependencies && `Dependencies: ${dependencies}`, record?.primarySourceAuthor && `Author: ${record.primarySourceAuthor}`,
        `License: ${text(record?.license) || 'Check the original source before use.'}`].filter(Boolean).join('\n'),
      command && `Install\n${command}`, example && `Upstream usage\n${example}`, attachments && `Source files\n${attachments}`,
      !command && !attachments && (sourceUrl ? 'Follow the official source for code and installation instructions.' : 'Identify the missing source or installation instructions.'),
      upstream && `Author’s prompt\n${upstream}`, original && original !== upstream && `Saved instructions\n${original}`,
      reference?.url && `Reference: ${reference.url}`,
      'Use the project’s framework and styles. Preserve the interactions, motion settings, attribution and license. Run the existing checks and describe where to find the result.',
    ].filter(Boolean).join('\n\n');
  }
  const details = [
    `- 组件：${name}`,
    category ? `- 分类：${category}` : '',
    sourceUrl ? `- 原始来源：${sourceUrl}` : '',
    upstreamUrl && upstreamUrl !== sourceUrl ? `- 上游资料：${upstreamUrl}` : '',
    dependencies ? `- 依赖：${dependencies}` : '',
    record?.primarySourceAuthor ? `- 作者：${record.primarySourceAuthor}` : '',
    `- 许可：${text(record?.license) || '请在使用前核对原始来源'}`,
  ].filter(Boolean).join('\n');
  const acquisition = command
    ? `请按以下安装说明获取组件：\n\n${command}${attachments ? '\n\n源码文件\n' + attachments : ''}`
    : suppliedFiles.length
      ? `我已附上源码文件，请直接以这些文件为基础实现，不要根据截图重新猜代码：\n\n${attachments}`
      : sourceUrl
        ? '请从上面的原始来源获取官方提供的源码或安装方式；如果来源没有公开源码，请明确告诉我，不要根据截图伪造源码。'
        : '当前没有附带源码或安装命令。请先告诉我还缺少什么资料，不要根据截图伪造源码。';
  const referenceText = reference?.url ? `\n\n可用于核对外观和交互的参考${reference.kind === 'video' ? '视频' : '图片'}：${reference.url}${reference.sourcePageUrl ? `\n参考素材出处：${reference.sourcePageUrl}` : ''}` : '';
  return `请把「${name}」加入你正在处理的项目，并交付可以直接运行的结果。

组件资料
${details}

获取组件
${acquisition}${example ? `\n\n上游用法\n${example}` : ''}
${upstream ? `\n作者提示词\n${upstream}\n` : ''}${original && original !== upstream ? `\n组件原始说明或设计要求\n${original}\n` : ''}${referenceText}

实现要求
1. 先查看现有项目使用的框架、目录结构和样式方式，再决定组件放在哪里。
2. 安装缺少的依赖，并把组件真正接入一个页面或功能，不要只留下孤立的演示文件。
3. 保留原组件的交互方式和动效参数；视觉上适配现有项目的字体、颜色、圆角和间距。
4. 不确定许可、依赖或来源时先说明，不要擅自替换成外观相似但来源不明的实现。
5. 完成后运行项目已有的检查，告诉我改了哪些文件、在哪里能看到效果，以及之后如何再次使用这个组件。`;
}
