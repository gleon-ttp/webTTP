// Calcolo delle mesh su tre thread: prima le bozze di tutti gli oggetti, poi quelle fini di chi viene scelto (request).
import { OBJECTS } from './objects.js';

export function startMeshing(small, onmesh, onerror) {
  const jobs = [], asked = new Set(), ids = Object.keys(OBJECTS).filter((id) => OBJECTS[id].parts);
  const list = (id, kind, more = 1) => Object.entries(OBJECTS[id].parts).map(([part, d]) => ({ id, part, kind, h: d[kind] * more }));
  for (const kind of ['draft', 'wire']) for (const id of ids) jobs.push(...list(id, kind));

  const feed = (slot) => { if (!slot.busy && jobs.length) { slot.busy = true; slot.worker.postMessage(jobs.shift()); } };
  const pool = ids.length ? [0, 1, 2].map(() => {
    const slot = { busy: false, worker: new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }) };
    slot.worker.onerror = (e) => onerror(new Error(e.message || 'thread di calcolo non disponibile'));
    slot.worker.onmessage = ({ data }) => { slot.busy = false; feed(slot); onmesh(data); };
    return slot;
  }) : [];
  pool.forEach(feed);
  return {
    request(id) { // l'oggetto scelto passa davanti a tutti
      if (asked.has(id) || !ids.includes(id)) return;
      asked.add(id);
      const mine = jobs.filter((j) => j.id === id), rest = jobs.filter((j) => j.id !== id);
      jobs.splice(0, jobs.length, ...mine.filter((j) => j.kind === 'draft'), ...list(id, 'fine', small ? 1.12 : 1), ...mine.filter((j) => j.kind !== 'draft'), ...rest);
      pool.forEach(feed);
    },
  };
}
