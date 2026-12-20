import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,mkdirSync,rmSync,symlinkSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
const tool=name=>fileURLToPath(new URL('../scripts/'+name,import.meta.url))
function fixture(t) {
  const d=mkdtempSync(join(tmpdir(),'mission-'))
  t.after(()=>rmSync(d,{recursive:true,force:true}))
  const cwd=join(d,'repo')
  mkdirSync(cwd)
  const env={...process.env,XDG_STATE_HOME:join(d,'state'),XDG_RUNTIME_DIR:d,T3CODE_THREAD_ID:'',GIT_CONFIG_GLOBAL:'/dev/null'}
  const run=(name,args,input)=>spawnSync(name,args,{cwd,env,input,encoding:'utf8'})
  const git=(...args)=>{
    const p=run('git',args)
    assert.equal(p.status,0,p.stderr)
    return p.stdout.trim()
  }
  const call=(...args)=>run(tool('conductra'),args)
  const read=(...args)=>{
    const p=call(...args)
    assert.equal(p.status,0,p.stderr)
    return JSON.parse(p.stdout)
  }
  git('init','-q','-b','main')
  writeFileSync(join(cwd,'owner.js'),'export const id=1')
  writeFileSync(join(cwd,'owner.test.js'),"import './owner.js'")
  git('add','.')
  git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','-qm','base')
  return {call,run,read,cwd,d,base:git('rev-parse','HEAD'),git}
}
test('reconcile stale mission and reject replay, overlap and stale events',t=>{
  const {read,run,base,git,cwd}=fixture(t)
  const mission=read('catchup').snapshot.mission.path
  mkdirSync(join(mission,'..'),{recursive:true,mode:0o700})
  writeFileSync(mission,'Example | main '+base)
  const send=event=>run(tool('conductra'),['record'],JSON.stringify({owner:'s1',ticket:'#1',base,...event}))
  const start={state:'assigned',token:'a',files:['src']}
  const sent=send(start); assert.equal(sent.status,0,sent.stderr)
  assert.equal(JSON.parse(send(start).stdout).duplicate,true)
  assert.notEqual(send({...start,owner:'s2'}).status,0)
  assert.equal(send({state:'running',token:'b'}).status,0)
  assert.notEqual(send({...start,token:'c',ticket:'#2',files:['src/x']}).status,0)
  assert.notEqual(send({state:'ready_for_review',token:'d'}).status,0)
  assert.equal(send({state:'ready_for_review',token:'d',checks:{failed:0,passed:3},evidence:['out/log']}).status,0)
  assert.equal(read('events','--since','2').length,1)
  assert.deepEqual(read('status').pending,['#1'])
  assert.equal(read('catchup','--compact').latest['#1'].state,'ready_for_review')
  writeFileSync(join(cwd,'issues.json'),'[{"number":1,"state":"CLOSED"}]')
  assert.deepEqual(read('status','--tracker','issues.json').tracker_review,['#1'])
  git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','--allow-empty','-qm','next')
  assert.notEqual(send({state:'accepted',token:'e'}).status,0)
  assert.equal(read('reconcile').snapshot.mission.behind,1)
  assert.deepEqual(read('status').stale,['#1'])
})
test('checked input identity, failed exit, private logs and dependency hints',t=>{
  const {read,call,cwd}=fixture(t)
  const args=['verify','--label','suite','--log','--']
  assert.equal(call(...args,'true').status,0)
  assert.equal(read('status').checks[0].matching_inputs,true)
  const lookup=['verify','--check','--label','suite','--']
  assert.equal(read(...lookup,'true').matching_receipt,true)
  assert.equal(call(...lookup,'false').status,1)
  writeFileSync(join(cwd,'owner.js'),'export const id=2')
  assert.equal(read('status').checks[0].matching_inputs,false)
  assert.equal(call(...lookup,'true').status,1)
  assert.deepEqual(read('impact').candidate_tests,['owner.test.js'])
  assert.equal(call('verify','--label','unit','--affected','--','node','--test').status,0)
  assert.equal(call(...args,'sh','-c','echo secret; exit 9').status,9)
  const checks=read('compare','--label','suite')
  assert.deepEqual(checks.map(c=>c.exit),[9,0])
  assert.ok(!JSON.stringify(checks).includes('secret'))
  assert.equal(read('failures')[0].exit,9)
  writeFileSync(join(cwd,'new'),'change')
  assert.ok(read('status').checks.every(c=>!c.matching_inputs))
})
test('installed skill drift and broken links are visible without sync',t=>{
  const {run,cwd,d}=fixture(t)
  const copy=join(d,'copy')
  mkdirSync(copy)
  symlinkSync(join(d,'missing'),join(copy,'broken'))
  const p=run(tool('skill-doctor.mjs'),['verify',cwd,copy])
  assert.equal(p.status,1)
  assert.deepEqual(JSON.parse(p.stdout)[0].broken,['broken'])
})
test('lost inputs and failed launches never reuse an earlier result',t=>{
  const {cwd,call,read}=fixture(t)
  writeFileSync(join(cwd,'.gitignore'),'artifact\n')
  writeFileSync(join(cwd,'artifact'),'source')
  const args=['verify','--label','build','--input','artifact','--']
  assert.equal(call(...args,'true').status,0)
  rmSync(join(cwd,'artifact'))
  assert.equal(read('status').checks[0].matching_inputs,false)
  writeFileSync(join(cwd,'artifact'),'source')
  assert.equal(call(...args,'not-an-installed-application-2026').status,127)
  assert.equal(read('failures')[0].exit,127)
})
