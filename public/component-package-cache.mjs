export function createComponentPackageCache(loadPackage) {
  const entries = new Map();

  function read({ filePackage, sourceRevision }) {
    const entry = entries.get(filePackage);
    return entry && entry.revision === sourceRevision ? entry : undefined;
  }

  function load(record) {
    if (!record.filePackage || !loadPackage) return;
    const existing = read(record);
    if (existing && existing.status !== 'error') return existing;

    const entry = { revision: record.sourceRevision, status: 'loading', files: [] };
    entries.set(record.filePackage, entry);
    entry.settled = Promise.resolve()
      .then(() => loadPackage(record.filePackage, entry.revision))
      .then(pkg => {
        if (!Array.isArray(pkg?.files) || (pkg.id !== undefined && pkg.id !== record.filePackage)) throw new Error('源码包格式无效');
        const names = new Set();
        for (const file of pkg.files) {
          if (!file || typeof file.name !== 'string' || !file.name.trim() || typeof file.content !== 'string' || names.has(file.name)) {
            throw new Error('源码包文件无效');
          }
          names.add(file.name);
        }
        if (record.sourceFileNames?.some(name => !names.has(name))) throw new Error('源码包缺少已登记的文件');
        entry.files = pkg.files;
        entry.status = 'ready';
      })
      .catch(() => { entry.status = 'error'; });
    return entry;
  }

  return { read, load };
}
