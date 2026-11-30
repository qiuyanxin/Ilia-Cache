/** Load each reviewed text file only when the user expands its source panel. */
export function mountPageSourcePanels(root, copy) {
  for (const panel of root.querySelectorAll('[data-source-panel]')) {
    if (panel.dataset.sourceMounted) continue;
    panel.dataset.sourceMounted = 'true';
    const code = panel.querySelector('pre');
    const button = panel.querySelector('[data-copy-loaded]');
    const error = panel.querySelector('[data-file-error]');
    const label = button.textContent;
    let pending = false;
    async function load() {
      if (!panel.open || pending || !button.hidden) return;
      pending = true;
      error.hidden = true;
      try {
        const response = await fetch(panel.dataset.sourceUrl);
        if (!response.ok || response.headers.get('content-type')?.includes('text/html')) throw new Error('File unavailable');
        code.textContent = await response.text();
        code.hidden = false;
        button.hidden = false;
      } catch {
        error.hidden = false;
      } finally {
        pending = false;
      }
    }
    panel.addEventListener('toggle', load);
    if (panel.open) load();
    button.onclick = async () => {
      try {
        if (await copy(code.textContent) === false) return;
        button.textContent = button.dataset.copied;
        setTimeout(() => { button.textContent = label; }, 1400);
      } catch {
        code.focus();
        const selection = document.getSelection();
        selection?.selectAllChildren(code);
      }
    };
  }
}
