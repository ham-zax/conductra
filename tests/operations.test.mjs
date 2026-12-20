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

test('concurrent tickets survive HEAD advance, reopen cleanly and enforce canonical paths',t=>{
  const {read,run,base,git,cwd}=fixture(t)
  const send=event=>run(tool('conductra'),['record'],JSON.stringify(event))
  for (const [i,bad] of ['src/*.js','.','./src','src//a',' src'].entries()) {
    const r=send({token:'bad-'+i,ticket:'#9',owner:'s1',base,state:'assigned',files:[bad]})
    assert.notEqual(r.status,0)
    assert.match(r.stderr,/canonical/)
  }
  assert.equal(send({token:'a1',ticket:'#1',owner:'s1',base,state:'assigned',files:['src/'],route:'R1'}).status,0)
  assert.equal(send({token:'a2',ticket:'#2',owner:'s2',base,state:'assigned',files:['docs'],route:'R2'}).status,0)
  assert.notEqual(send({token:'a3',ticket:'#3',owner:'s3',base,state:'assigned',files:['src/x']}).status,0)
  assert.equal(send({token:'a1r',ticket:'#1',owner:'s1',base,state:'running'}).status,0)
  assert.equal(send({token:'a1v',ticket:'#1',owner:'s1',base,state:'ready_for_review',checks:{passed:1,failed:0},evidence:['out/a.log']}).status,0)
  assert.equal(send({token:'a1ok',ticket:'#1',owner:'s1',base,state:'accepted'}).status,0)
  git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','--allow-empty','-qm','landed')
  const h2=git('rev-parse','HEAD')
  assert.equal(send({token:'a2r',ticket:'#2',owner:'s2',base,state:'running'}).status,0)
  assert.equal(send({token:'a2v',ticket:'#2',owner:'s2',base,state:'ready_for_review',checks:{passed:2,failed:0},evidence:['out/b.log']}).status,0)
  assert.deepEqual(read('status').stale,['#2'])
  assert.notEqual(send({token:'a2ok',ticket:'#2',owner:'s2',base,state:'accepted'}).status,0)
  assert.equal(send({token:'a2nc',ticket:'#2',owner:'s2',base,state:'needs_correction'}).status,0)
  assert.equal(send({token:'a2c',ticket:'#2',owner:'s2',base,state:'cancelled'}).status,0)
  writeFileSync(join(cwd,'issues.json'),'[{"number":1,"state":"CLOSED"},{"number":2,"state":"CLOSED"}]')
  assert.deepEqual(read('reconcile','--tracker','issues.json').tracker_review,[])
  assert.deepEqual(read('status').stale,[])
  assert.notEqual(send({token:'re2bad',ticket:'#2',owner:'s2',base,state:'assigned',files:['docs']}).status,0)
  assert.equal(send({token:'re2',ticket:'#2',owner:'s3',base:h2,state:'assigned',files:['docs'],route:'R2'}).status,0)
  assert.equal(send({token:'re1',ticket:'#1',owner:'s1',base:h2,state:'assigned',files:['src'],route:'R1'}).status,0)
  assert.notEqual(send({token:'re1dup',ticket:'#4',owner:'s4',base:h2,state:'assigned',files:['docs/guide.md']}).status,0)
})

test('compact catchup degrades malformed external JSON, inputs are order-independent, and executable impact + symlink cwd work',t=>{
  const {cwd,d,call,read,git}=fixture(t)
  writeFileSync(join(cwd,'.gitignore'),'a\nb\n')
  writeFileSync(join(cwd,'a'),'1')
  writeFileSync(join(cwd,'b'),'2')
  assert.equal(call('verify','--label','multi','--input','a','--input','b','--','true').status,0)
  assert.equal(call('verify','--check','--label','multi','--input','b','--input','a','--','true').status,0)
  const bin=join(d,'fakebin')
  mkdirSync(bin)
  for (const name of ['dot-observe','dot-heavy']) {
    const p=join(bin,name)
    writeFileSync(p,'#!/bin/sh\necho "{}"\n',{mode:0o755})
  }
  const link=join(d,'repo-link')
  symlinkSync(cwd,link)
  const env={...process.env,PATH:`${bin}:${process.env.PATH}`,XDG_STATE_HOME:join(d,'state'),XDG_RUNTIME_DIR:d,T3CODE_THREAD_ID:'',GIT_CONFIG_GLOBAL:'/dev/null'}
  const compact=spawnSync(tool('conductra'),['catchup','--compact'],{cwd:link,env,encoding:'utf8'})
  assert.equal(compact.status,0,compact.stderr)
  const parsed=JSON.parse(compact.stdout)
  assert.equal(parsed.routes,'unknown')
  assert.equal(parsed.slot,'unknown')
  mkdirSync(join(cwd,'bin'))
  writeFileSync(join(cwd,'bin/helper'),'#!/usr/bin/env python3\nprint(1)\n',{mode:0o755})
  writeFileSync(join(cwd,'helper.test.mjs'),"const name='helper'\n")
  git('add','bin/helper','helper.test.mjs')
  git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','-qm','add helper')
  writeFileSync(join(cwd,'bin/helper'),'#!/usr/bin/env python3\nprint(2)\n',{mode:0o755})
  assert.ok(read('impact').candidate_tests.includes('helper.test.mjs'))
  writeFileSync(join(cwd,'PLANXmd'),'keep')
  const copy=join(d,'doc-copy')
  mkdirSync(copy)
  const doc=spawnSync(tool('skill-doctor.mjs'),['diff',cwd,copy],{cwd,env,encoding:'utf8'})
  assert.equal(doc.status,0,doc.stderr)
  assert.ok(JSON.parse(doc.stdout)[0].differences.includes('PLANXmd'))
})
