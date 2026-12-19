import { readFileSync, realpathSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const states = new Set(['planned', 'ready', 'running', 'waiting', 'review', 'accepted', 'cancelled']);
const holds = t => !['planned', 'accepted', 'cancelled'].includes(t.state);
const label = s => typeof s === 'string' && s.length > 0 && s.trim() === s;
const list = a => Array.isArray(a) && Array.from(a).every(label);
const inside = (a, b) => a === b || a.startsWith(b + '/');

function canonical(path) {
  return typeof path === 'string' && !/[\\\0]/.test(path) &&
    path.split('/').every(p => p && p !== '.' && p !== '..');
}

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
      if (!canonical(path) ||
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

// Retain the reservation-only input used by older clients.
export function checkDispatch(input, warn) {
  const reserved = checkBatch(input, warn);
  for (const task of input.tasks) {
    if (['accepted', 'cancelled'].includes(task.state)) continue;
    const e = task.envelope;
    if (![0, 1].includes(e?.tier) || !label(e.scope) || !label(e.limits) ||
        !label(e.check) || !label(e.escalateTo) || e.escalateTo === task.owner) {
      throw Error('Missing or invalid decision envelope: ' + task.id);
    }
  }
  return reserved;
}

export function reviewPaths(input, id, paths) {
  if (!checkDispatch(input).includes(id)) throw Error('No open reservation: ' + id);
  const task = input.tasks.find(t => t.id === id);
  if (!Array.isArray(paths) || !Array.from(paths).every(canonical)) throw Error('Invalid review paths');
  if (task.writes.length && !paths.length) throw Error('Empty candidate for write assignment: ' + id);
  const outside = paths.filter(path => !task.writes.some(root => inside(path, root.replace(/\/$/, ''))));
  if (outside.length) throw Error('Outside approved paths: ' + JSON.stringify(outside));
  return {id, paths, envelope: task.envelope, requiresDirectorReview: true};
}

function review(input, id, base, candidate, targetRef) {
  if (![base, candidate].every(s => /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(s))) {
    throw Error('Supply full base and candidate commit IDs');
  }
  const git = (...args) => execFileSync('git', ['--no-replace-objects', '-c', 'diff.relative=false', ...args], {
    encoding:'utf8', env:{...process.env, GIT_NO_LAZY_FETCH:'1', GIT_ALLOW_PROTOCOL:''}
  });
  if (git('rev-parse', '--verify', 'HEAD').trim() !== candidate) throw Error('Candidate must match checkout HEAD');
  if (git('status', '--porcelain=v1', '-z', '--untracked-files=all', '--ignore-submodules=none')) {
    throw Error('Candidate checkout has staged, unstaged or untracked changes');
  }
  git('merge-base', '--is-ancestor', base, candidate);
  // Include both sides of renames, even if they cross the reservation.
  const pathsFrom = start => git('diff', '--no-ext-diff', '--name-only', '--no-renames',
    '--ignore-submodules=none', '-z', start, candidate, '--').split('\0').filter(Boolean);
  const result = reviewPaths(input, id, pathsFrom(base));
  if (targetRef === undefined) return result;

  // Pin the local ref once. A three-dot diff starts at the common ancestor.
  if (!label(targetRef) || targetRef.startsWith('-')) throw Error('Invalid target ref');
  const target = git('rev-parse', '--verify', '--end-of-options', targetRef + '^{commit}').trim();
  const mergeBase = git('merge-base', '--all', target, candidate).trim();
  if (mergeBase.includes('\n')) throw Error('Multiple merge bases for target review');
  const targetPaths = mergeBase === base ? result.paths : reviewPaths(input, id, pathsFrom(mergeBase)).paths;
  return {...result, target, mergeBase, targetPaths};
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    const args = process.argv.slice(2);
    const input = JSON.parse(readFileSync(0, 'utf8'));
    if (!args.length) console.log(JSON.stringify({reserved: checkBatch(input)}));
    else if (args.length === 1 && args[0] === '--dispatch') console.log(JSON.stringify({reserved: checkDispatch(input)}));
    else if (args[0] === '--review' && (args.length === 4 || (args.length === 6 && args[4] === '--target'))) {
      console.log(JSON.stringify(review(input, args[1], args[2], args[3], args[5])));
    } else throw Error('Expected --dispatch or --review ID BASE CANDIDATE [--target REF]');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
