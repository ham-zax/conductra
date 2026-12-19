// Opt-in adapters for trusted checkouts only. Never grant permission or run task-supplied commands.
import {lstatSync,readFileSync,realpathSync} from 'node:fs';
import {isAbsolute,join,relative,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {snapshot} from './catchup.mjs';
import {reviewPaths} from './check-batch.mjs';

function compact(event,batch) {
  if (event.hook_event_name!=='SessionStart' || event.source!=='compact') return {};
  if (!isAbsolute(event.cwd)) throw Error('Missing cwd');
  const s=snapshot(event.cwd,batch);
  const current=s.trees.find(t=>t.path===s.root);
  const note=s.mission;
  // Never lift arbitrary note, path, branch, task or owner text into developer context.
  const held=s.declarations?.held;
  const ids=held?.filter(id=>/^[A-Za-z0-9_-]{1,32}$/.test(id)).slice(0,12);
  const summary=[
    'Conductra local observation only. No approval or worker liveness inferred.',
    'HEAD '+(current?.head?.slice(0,12) ?? 'unknown')+', dirty '+(current?.dirty ?? 'unknown')+'.',
    'Mission '+note.status+' at conductra/'+s.key+'/mission.md under the state home. Basis '+(note.basis ?? 'unknown')+'.',
    held ? 'Declared reservations '+held.length+'. Sample IDs '+JSON.stringify(ids)+'.' : 'Reservations unknown.',
    'Reconcile scope, owners, checks, exact receipts and watches before continuing. Do not redispatch from this summary.'
  ];
  return {hookSpecificOutput:{hookEventName:'SessionStart',additionalContext:summary.join(' ')}};
}

function edit(event,batch,id) {
  if (event.hook_event_name!=='PreToolUse' || !['Edit','Write'].includes(event.tool_name)) throw Error();
  const task=batch.tasks.find(t=>t.id===id);
  const root=task?.checkout;
  if (task?.state!=='running' || !isAbsolute(root) || realpathSync(root)!==root || !isAbsolute(event.cwd)) throw Error();
  const actual=execFileSync('git',['--no-optional-locks','rev-parse','--show-toplevel'],
    {cwd:event.cwd,encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:3000}).replace(/\n$/,'');
  if (actual!==root) throw Error();
  const path=event.tool_input?.file_path;
  if (!isAbsolute(path) || resolve(path)!==path) throw Error();
  const name=relative(root,path);
  reviewPaths(batch,id,[name]);
  let part=root;
  for (const segment of name.split('/')) {
    if (segment==='.git') throw Error();
    part=join(part,segment);
    const stat=lstatSync(part,{throwIfNoEntry:false});
    if (!stat) break;
    if (stat.isSymbolicLink() || (part===path ? !stat.isFile() || stat.nlink!==1 : !stat.isDirectory())) throw Error();
  }
  return {}; // Other host permissions still apply.
}

const [mode,file,id,...extra]=process.argv.slice(2);
try {
  const event=JSON.parse(readFileSync(0,'utf8'));
  if (extra.length || (file!==undefined && !isAbsolute(file))) throw Error();
  const batch=file===undefined?undefined:JSON.parse(readFileSync(file,'utf8'));
  if (mode==='compact' && id===undefined) console.log(JSON.stringify(compact(event,batch)));
  else if (mode==='edit' && id) console.log(JSON.stringify(edit(event,batch,id)));
  else throw Error();
} catch {
  if (mode==='edit') {
    console.log(JSON.stringify({hookSpecificOutput:{hookEventName:'PreToolUse',permissionDecision:'deny',
      permissionDecisionReason:'Cannot verify this edit against a running Conductra reservation. Check checkout, path and batch.'}}));
  } else {
    console.error('Unable to recover Conductra context. Verify the checkout and private batch manually.');
    process.exitCode=1;
  }
}
