// Translate only known interface strings in LeiBox's live renderer. Keep the
// original component, its state and any text entered by the visitor intact.
export function localizePreview(labels) {
  const observed = new WeakSet();
  const attributes = ['aria-label', 'aria-description', 'title', 'placeholder', 'data-placeholder', 'alt'];
  function translate(text) {
    const value = text?.trim();
    return value && Object.hasOwn(labels, value) ? text.replace(value, labels[value]) : text;
  }
  function visit(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.parentElement?.closest('script, style, textarea, [contenteditable="true"]')) return;
      const value = translate(node.data);
      if (node.data !== value) node.data = value;
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      for (const name of attributes) {
        const previous = node.getAttribute(name);
        const value = translate(previous);
        if (value !== previous) node.setAttribute(name, value);
      }
      if (node.shadowRoot) watch(node.shadowRoot);
    }
    for (const child of node.childNodes) visit(child);
  }
  function watch(root) {
    if (observed.has(root)) return;
    observed.add(root);
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'childList') {
          for (const child of record.addedNodes) visit(child);
        } else visit(record.target);
      }
    });
    observer.observe(root, { childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: attributes });
    visit(root);
  }
  watch(document.body);
}
