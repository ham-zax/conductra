import { readFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const states = new Set(['planned', 'ready', 'running', 'waiting', 'review', 'accepted', 'cancelled']);
const holds = t => !['planned', 'accepted', 'cancelled'].includes(t.state);
const label = s => typeof s === 'string' && s.length > 0 && s.trim() === s;
const list = a => Array.isArray(a) && a.every(label);
const inside = (a, b) => a === b || a.startsWith(b + '/');

const overlaps = (a, b) => a.some(x => b.some(y => inside(x, y) || inside(y, x)));

export function checkBatch(input, warn = message => console.error(message)) {
  const tasks = input?.tasks;
  if (!Array.isArray(tasks) || !tasks.length) throw Error('Expected a nonempty tasks array');
  const byId = new Map();
  for (const t of tasks) {
    if (!label(t?.id) || !label(t.owner) || !states.has(t.state) ||
        (t.checkout !== undefined && !label(t.checkout)) ||
        (t.reads !== undefined && !list(t.reads)) || !list(t.needs) || !list(t.writes) || (t.exclusive !== undefined && !list(t.exclusive))) {
      throw Error('Invalid assignment: ' + (t?.id ?? 'missing id'));
    }
    if (byId.has(t.id)) throw Error('Duplicate task: ' + t.id);
    if (t.route !== undefined && (!label(t.route) || !/^[A-Z][A-Z0-9]{1,11}$/.test(t.route))) {
      throw Error('Invalid Dot route: ' + t.id);
    }
    const normalize = value => {
      const path = value.replace(/\/$/, '');
      if (path.split('/').some(p => !p || p === '.' || p === '..') ||
          [...'\\:*?[]{}'].some(c => path.includes(c))) throw Error('Invalid path: ' + path);
      return path;
    };
    byId.set(t.id, {...t, checkout: t.checkout ?? 'shared',
      writes: t.writes.map(normalize), reads: (t.reads ?? []).map(normalize)});
  }

  const visiting = new Set(), done = new Set();
  function visit(id) {
    if (done.has(id)) return;
    if (visiting.has(id)) throw Error('Dependency cycle: ' + id);
    const task = byId.get(id);
    if (!task) throw Error('Unknown dependency: ' + id);
    visiting.add(id);
    for (const dep of task.needs) {
      visit(dep);
      if (task.state === 'planned' && byId.get(dep).state === 'cancelled') {
        warn(id + ' needs cancelled task ' + dep);
      }
      if ((holds(task) || task.state === 'accepted') && byId.get(dep).state !== 'accepted') {
        throw Error(id + ' needs acceptance of ' + dep);
      }
    }
    visiting.delete(id);
    done.add(id);
  }
  for (const id of byId.keys()) visit(id);

  const active = [...byId.values()].filter(holds);
  for (const [i, a] of active.entries()) {
    for (const b of active.slice(i + 1)) {
      const pair = a.id + ' and ' + b.id;
      if (a.route && a.route === b.route) throw Error('Shared Dot route: ' + pair);
      if (a.exclusive?.some(r => b.exclusive?.includes(r))) throw Error('Resource conflict: ' + pair);
      const collision = overlaps(a.writes, b.writes);
      if (a.checkout !== b.checkout) {
        if (collision) warn('Plan integration for overlapping worktrees: ' + pair);
        continue;
      }
      if (overlaps(a.reads, b.writes) || overlaps(b.reads, a.writes)) {
        throw Error('Unstable read: ' + pair);
      }
      if (collision) {
        throw Error('Overlapping writes: ' + pair);
      }
    }
  }
  return active.map(t => t.id);
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    console.log(JSON.stringify({ reserved: checkBatch(JSON.parse(readFileSync(0, 'utf8'))) }));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
