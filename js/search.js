export const SearchEngine = (() => {
  function run(query, { materials = [], folders = [], files = [], notes = [], shortcuts = [], category = '', type = '' }) {
    const q = (query || '').trim().toLowerCase();
    const results = [];
    const match = (str) => !q || (str || '').toLowerCase().includes(q);

    materials.forEach((m) => {
      if ((!category || m.category === category) && (!type || type === 'html')) {
        if (match(m.title) || match(m.section) || match(m.filename)) {
          results.push({ kind: 'lesson', id: m.id, title: m.title, subtitle: m.section, item: m });
        }
      }
    });
    folders.forEach((f) => {
      if ((!category || f.name === category) && (!type || type === 'folder')) {
        if (match(f.name) || match(f.description)) {
          results.push({ kind: 'folder', id: f.id, title: f.name, subtitle: f.description || 'Folder', item: f });
        }
      }
    });
    files.forEach((f) => {
      if (!type || type === f.ext || type === 'file') {
        if (match(f.name) || match(f.ext)) {
          results.push({ kind: 'file', id: f.id, title: f.name, subtitle: `${f.ext.toUpperCase()} File`, item: f });
        }
      }
    });
    notes.forEach((n) => {
      if ((!category || n.category === category) && (!type || type === 'note')) {
        if (match(n.title) || match(n.description) || match(n.htmlContent)) {
          results.push({ kind: 'note', id: n.id, title: n.title, subtitle: n.category, item: n });
        }
      }
    });
    shortcuts.forEach((s) => {
      if (!type || type === 'shortcut') {
        if (match(s.name) || match(s.description) || match(s.url)) {
          results.push({ kind: 'shortcut', id: s.id, title: s.name, subtitle: s.url, item: s });
        }
      }
    });
    return results;
  }
  return { run };
})();
