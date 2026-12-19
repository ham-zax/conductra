import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdirSync,mkdtempSync,rmSync,writeFileSync,readFileSync,symlinkSync,linkSync} from 'node:fs';
import {snapshot,changes} from '../scripts/catchup.mjs';

function fixture(t) {
  const dir=mkdtempSync(join(tmpdir(),'conductra-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const cwd=join(dir,'work'), batch=join(dir,'batch.json');
  mkdirSync(cwd);
  const env={PATH:process.env.PATH,HOME:dir,XDG_STATE_HOME:dir,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null'};
  const git=(...args)=>execFileSync('git',args,{env,cwd,encoding:'utf8'}).trim();
  git('init','-q','-b','main');
  git('-c','user.name=test','-c','user.email=test@example.invalid','commit','-qm','base','--allow-empty');
  const task={id:'T1',owner:'worker',state:'running',checkout:cwd,needs:[],writes:['src'],
    envelope:{tier:0,scope:'test',limits:'one file',check:'test',escalateTo:'director'}};
  const save=()=>writeFileSync(batch,JSON.stringify({tasks:[task]}));
  save();
  const run=(script,args=[],input='',root=cwd)=>spawnSync(process.execPath,
    [fileURLToPath(new URL('../scripts/'+script+'.mjs',import.meta.url)),...args],
    {cwd:root,env,input,encoding:'utf8'});
  const inspect=(args,root)=>run('catchup',args,'',root);
  const hook=(args,event)=>JSON.parse(run('hook',args,JSON.stringify(event)).stdout);
  return {dir,cwd,git,task,batch,save,inspect,hook,run};
}

test('linked checkouts share a note, stale pins stay visible and no note or index is written',t=>{
  const {dir,cwd,git,inspect}=fixture(t);
  const other=join(dir,'other');
  git('worktree','add','-q','-b','candidate',other);
  const first=JSON.parse(inspect().stdout);
  assert.equal(first.mission.status,'missing');
  assert.equal(first.trees.length,2);
  const state=join(dir,'conductra',first.key);
  mkdirSync(state,{recursive:true});
  const text='Basis  example, branch main, base deadbee, local edits\n';
  writeFileSync(first.mission.path,text);
  writeFileSync(join(cwd,'local'),'keep');
  const index=join(cwd,'.git','index');
  const before=readFileSync(index);
  const after=JSON.parse(inspect([],other).stdout);
  assert.equal(after.key,first.key);
  assert.equal(after.mission.basis,'different');
  assert.deepEqual(after.trees.map(x=>x.dirty),[true,false]);
  assert.equal(after.receipts,'unknown');
  assert.deepEqual(readFileSync(index),before);
  assert.equal(readFileSync(first.mission.path,'utf8'),text);
});

test('one-shot comparison stays silent on replay and preserves expired reservations',t=>{
  const {dir,cwd,task,batch,inspect}=fixture(t);
  const prev=join(dir,'prev.json');
  writeFileSync(prev,inspect(['--batch',batch]).stdout);
  const args=['--batch',batch,'--previous',prev];
  const same=inspect(args);
  assert.equal(same.status,0,same.stderr);
  assert.equal(same.stdout,'');
  writeFileSync(join(cwd,'new'),'change');
  assert.deepEqual(JSON.parse(inspect(args).stdout).events,['worktrees']);
  task.reviewAfter='2026-12-20T00:00:00Z';
  const at=Date.parse(task.reviewAfter);
  const tasks=[task,{...task,id:'T2',state:'planned'}];
  const first=snapshot(cwd,{tasks},at-1), second=snapshot(cwd,{tasks},at);
  assert.deepEqual(changes(first,second),['reservations']);
  assert.deepEqual(second.declarations.held,['T1']);
  assert.equal(second.declarations.tasks[0].reviewDue,true);
  assert.match(second.declarations.tasks[1].blockedBy,/Overlapping writes/);
  assert.throws(()=>changes({...first,key:'elsewhere'},second),/prior snapshot/);
  assert.throws(()=>snapshot(cwd,{tasks:[{...task,reviewAfter:'later'}]}),/UTC/);
});

test('compact emits bounded context without note or assignment prose',t=>{
  const {cwd,task,batch,inspect,hook,save}=fixture(t);
  const note=JSON.parse(inspect().stdout).mission.path;
  mkdirSync(join(note,'..'),{recursive:true});
  writeFileSync(note,'Example | main deadbee\nPRIVATE');
  task.owner='PRIVATE';
  save();
  const event={cwd,hook_event_name:'SessionStart',source:'compact'};
  const output=hook(['compact',batch],event).hookSpecificOutput;
  assert.equal(output.hookEventName,'SessionStart');
  assert.match(output.additionalContext,/different.*T1/);
  assert.doesNotMatch(output.additionalContext,/PRIVATE/);
  assert.deepEqual(hook(['compact'],{...event,source:'startup'}),{});
});

test('edit hook defers legitimate edits to host and denies ambiguous or unsafe paths',t=>{
  const {cwd,dir,task,batch,save,hook,run}=fixture(t);
  const args=['edit',batch,'T1'];
  const edit=(path,root=cwd,tool_name='Edit')=>hook(args,{cwd:root,tool_name,hook_event_name:'PreToolUse',tool_input:{file_path:path}});
  const src=join(cwd,'src'), target=join(src,'file');
  assert.deepEqual(edit(target,cwd,'Write'),{});
  mkdirSync(src);
  writeFileSync(target,'safe');
  assert.deepEqual(edit(target),{});
  symlinkSync(dir,join(src,'alias'));
  linkSync(batch,join(src,'hard'));
  symlinkSync(join(dir,'missing'),join(src,'broken'));
  const denied=out=>assert.equal(out.hookSpecificOutput.permissionDecision,'deny');
  for(const path of [undefined,'src/file',src+'/../src/file',join(src,'alias','x'),join(src,'hard'),
    join(src,'broken'),join(cwd,'src2'),join(dir,'outside'),join(src,'.git','index')]) denied(edit(path));
  denied(edit(target,dir));
  denied(edit(target,cwd,'Bash'));
  denied(JSON.parse(run('hook',args,'{').stdout));
  task.state='waiting';
  save();
  denied(edit(target));
  assert.equal(readFileSync(target,'utf8'),'safe');
});

test('bad batch input never looks like absent or current reservations',t=>{
  const {task,batch,inspect}=fixture(t);
  for(const input of [null,false,{tasks:[{...task,reviewAfter:'2026-02-31T01:00:00Z'}]}]) {
    writeFileSync(batch,JSON.stringify(input));
    const result=inspect(['--batch',batch]);
    assert.equal(result.status,1);
    assert.equal(result.stdout,'');
  }
});

test('changes in the approved limits and deadline generate events even without new commits',t=>{
  const {cwd,task}=fixture(t);
  const before=snapshot(cwd,{tasks:[task]},0);
  for(const update of [{envelope:{...task.envelope,limits:'revised'}},{reviewAfter:'2026-12-20T03:00:00Z'}]) {
    const after=snapshot(cwd,{tasks:[{...task,...update}]},0);
    assert.deepEqual(changes(before,after),['reservations']);
  }
});
