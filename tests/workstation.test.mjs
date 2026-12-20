import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn,spawnSync} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,mkdirSync,rmSync,readFileSync,symlinkSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

// Explicitly opt in to trusted sibling checkouts. Never discover and run an
// adjacent project's executables merely because a checkout exists.
const repos=process.env.CONDUCTRA_TEST_REPOS
test('Dot and Claive share one slot and recover', {skip:!repos,timeout:30000},async t=>{
  const d=mkdtempSync(join(tmpdir(),'shared-slot-'))
  t.after(()=>rmSync(d,{recursive:true,force:true}))
  const cwd=join(d,'repo')
  mkdirSync(cwd)
  const director=fileURLToPath(new URL('../scripts/conductra',import.meta.url))
  const verify=join(d,'verify-run')
  symlinkSync(director,verify)
  const dot=join(repos,'dot-relay/scripts/dot-heavy')
  const cap=join(repos,'claive/bin/claive-memcap')
  const env={...process.env,XDG_STATE_HOME:join(d,'state'),XDG_RUNTIME_DIR:d,CLAIVE_DIR:join(d,'claive'),
    DOT_HEAVY_ACTIVE:'',T3CODE_THREAD_ID:'',GIT_CONFIG_GLOBAL:'/dev/null'}
  const call=(bin,...args)=>spawnSync(bin,args,{env,cwd,encoding:'utf8',timeout:10000})
  assert.equal(call('git','init','-q').status,0)
  assert.equal(call('git','-c','user.email=test@example.invalid','-c','user.name=Test','commit','--allow-empty','-qm','base').status,0)
  const hold=['sh','-c','echo ready; exec sleep 12']
  for (const [owner,args,waiter,check] of [
    [dot,['run','--label','one','--'],cap,['256M','--lock','heavy','--lock-timeout','.1','--','true']],
    [cap,['256M','--lock','heavy','--'],dot,['run','--label','two','--wait','0','--','true']]
  ]) {
    const child=spawn(owner,[...args,...hold],{env,cwd})
    const end=once(child,'exit')
    try {
      assert.equal(await Promise.race([once(child.stdout,'data').then(()=>true),end.then(()=>false)]),true)
      assert.equal(call(waiter,...check).status,75)
      assert.equal(JSON.parse(call(dot,'status').stdout).slot,'busy')
    } finally {
      child.kill()
      await end
    }
    assert.equal(JSON.parse(call(dot,'status').stdout).slot,'free')
  }
  const nested=call(dot,'run','--label','nested','--',cap,'256M','--lock','heavy','--','true')
  assert.equal(nested.status,2)
  const result=call(verify,'--label','suite','--log','--',dot,'run','--label','check','--',cap,'256M','--','echo','ok')
  assert.equal(result.status,0,result.stderr)
  const row=JSON.parse(call(director,'status').stdout).checks[0]
  assert.equal(row.matching_inputs,true)
  assert.match(readFileSync(row.log,'utf8'),/\bok\b/)
})
