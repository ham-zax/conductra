// One observation from a trusted local repository. No polling, dispatch or state writes.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync, realpathSync, lstatSync} from 'node:fs';
import {homedir} from 'node:os';
import {join, isAbsolute} from 'node:path';
import {parseArgs} from 'node:util';
import {pathToFileURL} from 'node:url';
import {checkBatch} from './check-batch.mjs';

const digest = text => createHash('sha256').update(text).digest('hex');
const git = (cwd,...args) => execFileSync('git',
  ['--no-optional-locks','--no-replace-objects','-c','core.fsmonitor=false',...args],
  {cwd,encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:5000});
const location = (cwd,flag) => git(cwd,'rev-parse','--path-format=absolute',flag).replace(/\n$/,'');

function mission(key,trees) {
  const home = process.env.XDG_STATE_HOME || join(homedir(),'.local/state');
  if (!isAbsolute(home)) throw Error('Expected absolute state home');
  const path = join(home,'conductra',key,'mission.md');
  const file = lstatSync(path,{throwIfNoEntry:false});
  if (!file) return {path,status:'missing'};
  if (!file.isFile() || file.size>65536) return {path,status:'unreadable'};
  const text = readFileSync(path,'utf8');
  // Recognize only an explicit branch and pin in the header or Basis line.
  const header = text.split('\n').slice(0,3).find((line,i)=>i===0 && line.includes('|') || /^Basis\s/i.test(line));
  const match = header?.match(/(?:^|\s)([\w./-]+),?\s+(?:base\s+)?([0-9a-f]{7,64})(?=[,\s]|$)/);
  const branch = match?.[1], pin = match?.[2];
  const head = trees.find(t=>t.branch===branch)?.head;
  const basis = !head || !pin ? 'unknown' : head.startsWith(pin) ? 'matches-prefix' : 'different';
  return {path,status:'unverified',digest:digest(text),branch,pin,basis};
}

function worktrees(cwd,common) {
  return git(cwd,'worktree','list','--porcelain','-z').split('\0\0').filter(Boolean).map(block=>{
    const lines=block.split('\0');
    const field=name=>lines.find(line=>line.startsWith(name+' '))?.slice(name.length+1);
    const path=field('worktree'), head=field('HEAD'), branch=field('branch')?.replace(/^refs\/heads\//,'');
    let dirty=null;
    try {
      if (location(path,'--git-common-dir')===common && location(path,'--show-toplevel')===path) {
        dirty=!!git(path,'status','--porcelain=v1','-z','--untracked-files=normal','--ignore-submodules=none');
      }
    } catch { /* A missing checkout or failed status stays unknown. */ }
    return {path,head,branch,dirty};
  });
}

function reservations(batch,now) {
  if (batch===undefined) return null;
  const warnings=[];
  const held=checkBatch(batch,w=>warnings.push(w));
  const tasks=batch.tasks.map(t=>{
    let blockedBy;
    if (t.state==='planned') {
      const tasks=batch.tasks.map(other=>other===t?{...t,state:'ready'}:other);
      try { checkBatch({tasks},()=>{}); }
      catch (e) { blockedBy=e.message; }
    }
    const deadline=t.reviewAfter;
    if (deadline!==undefined) {
      const ms=Date.parse(deadline);
      if (typeof deadline!=='string' || !Number.isFinite(ms) ||
          new Date(ms).toISOString()!==deadline.replace(/(\d\d:\d\d:\d\d)Z$/,'$1.000Z')) {
        throw Error('Expected UTC reviewAfter for '+t.id);
      }
    }
    return {id:t.id,owner:t.owner,state:t.state,checkout:t.checkout,route:t.route,writes:t.writes,
      needs:t.needs,exclusive:t.exclusive,reads:t.reads,blockedBy,
      envelopeDigest:t.envelope===undefined ? undefined : digest(JSON.stringify(t.envelope)),
      reviewAfter:deadline,reviewDue:held.includes(t.id) && deadline!==undefined && now>=Date.parse(deadline)};
  });
  return {held,tasks,warnings};
}

export function snapshot(cwd,batch,now=Date.now()) {
  const common=location(cwd,'--git-common-dir'), key=digest(common);
  const trees=worktrees(cwd,common);
  return {key,root:location(cwd,'--show-toplevel'),trees,mission:mission(key,trees),
    declarations:reservations(batch,now),receipts:'unknown',notifications:'unknown'};
}

export function changes(before,after) {
  if (before?.key!==after.key || !Array.isArray(before.trees) || !before.mission ||
      !Object.hasOwn(before,'declarations')) throw Error('Expected a prior snapshot for this repository');
  const changed=(a,b)=>JSON.stringify(a)!==JSON.stringify(b);
  const events=[];
  if (changed(before.mission,after.mission)) events.push('mission');
  if (changed(before.trees,after.trees)) events.push('worktrees');
  if (changed(before.declarations,after.declarations)) events.push('reservations');
  return events;
}

if (process.argv[1] && import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    const {values:{batch,previous}}=parseArgs({options:{batch:{type:'string'},previous:{type:'string'}}});
    const read=file=>JSON.parse(readFileSync(file,'utf8'));
    const current=snapshot(process.cwd(),batch===undefined?undefined:read(batch));
    if (previous===undefined) console.log(JSON.stringify(current));
    else {
      const events=changes(read(previous),current);
      if (events.length) console.log(JSON.stringify({events,current}));
    }
  } catch (e) { console.error(e.message); process.exitCode=1; }
}
