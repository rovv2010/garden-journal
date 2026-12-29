// Saves the journal in this browser's localStorage.
// app.js only uses doc().set, doc().delete, collection().onSnapshot, exportAll and
// importAll, so you can swap this file for one that talks to a real database.
(() => {
  const KEY = 'garden-journal-v1';
  const COLLECTIONS = ['projects', 'tasks', 'journal', 'plants', 'gym'];
  const SEEDS = ['olive', 'hydrangea', 'tulip', 'sunflower', 'lavender', 'cactus', 'toadstool', 'strawberry'];
  const NUMBERS = ['order', 'color', 'at', 'minutes', 'goal', 'doneAt'];
  const DATE = /^\d{4}-\d{2}-\d{2}$/;

  let saved;
  try { saved = localStorage.getItem(KEY); localStorage.setItem(KEY + '-test', '1'); localStorage.removeItem(KEY + '-test'); }
  catch { return; } // storage is blocked: app.js shows a message

  let data = {};
  const listeners = [];
  const notify = () => listeners.forEach(run => run());

  // Checks a backup before it replaces anything, and drops what doesn't belong.
  function clean(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Not a journal backup');
    const out = {};
    for (const [path, value] of Object.entries(raw)) {
      const [collection, id, extra] = path.split('/');
      if (!COLLECTIONS.includes(collection) || extra !== undefined || !/^[\w-]{1,64}$/.test(id || '')) continue;
      if (!value || typeof value !== 'object') continue;
      if (collection === 'gym' && !DATE.test(id)) continue;
      const doc = {};
      for (const [field, v] of Object.entries(value)) {
        if (NUMBERS.includes(field)) { if (v !== null && Number.isFinite(Number(v))) doc[field] = Number(v); }
        else if (typeof v === 'string' || typeof v === 'boolean') doc[field] = v;
      }
      for (const field of ['due', 'chased']) if (field in doc && !DATE.test(doc[field])) delete doc[field];
      if ((collection === 'journal' || collection === 'plants') && !doc.at) continue;
      if (collection === 'plants') { doc.minutes = doc.minutes || 1; if (!SEEDS.includes(doc.seed)) doc.seed = 'olive'; }
      out[path] = doc;
    }
    if (Object.keys(raw).length && !Object.keys(out).length) throw new Error('Not a journal backup');
    return out;
  }

  function write(next) {
    localStorage.setItem(KEY, JSON.stringify(next)); // throws when storage is full
    data = next;
    notify();
  }

  try { data = saved ? clean(JSON.parse(saved)) : clean(window.journalStarter || {}); }
  catch (error) {
    // Keep unreadable data aside instead of overwriting it.
    console.warn(error);
    if (saved) { localStorage.setItem(KEY + '-unreadable-' + Date.now(), saved); localStorage.removeItem(KEY); }
  }

  // Another tab saved something: show it here too.
  addEventListener('storage', event => {
    if (event.key !== KEY || !event.newValue) return;
    try { data = clean(JSON.parse(event.newValue)); notify(); } catch (error) { console.warn(error); }
  });

  window.journalStore = {
    doc: path => ({
      set: async value => write({ ...data, [path]: JSON.parse(JSON.stringify(value)) }),
      delete: async () => { const next = { ...data }; delete next[path]; write(next); }
    }),
    collection: name => ({
      orderBy() { return this; },
      limit() { return this; },
      onSnapshot(callback) {
        const run = () => callback({
          docs: Object.keys(data).filter(path => path.startsWith(name + '/'))
            .map(path => ({ id: path.slice(name.length + 1), data: () => ({ ...data[path] }) })),
          metadata: { fromCache: false }
        });
        listeners.push(run);
        run();
      }
    }),
    exportAll: () => JSON.stringify(data, null, 2),
    importAll: text => write(clean(JSON.parse(text)))
  };
})();
