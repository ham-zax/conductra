import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {cases, prompt, score, trial} from '../scripts/evaluate.mjs';

const cli=fileURLToPath(new URL('../scripts/evaluate.mjs',import.meta.url));
const run=(args,data)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8',input:JSON.stringify(data)});
for (const group of ['behavior','trigger','github']) {
  test(group+' requires one response per case and reports omissions and prohibited decisions',()=>{
    const items=cases.filter(c=>(c.group ?? (c.id.startsWith('trigger-') ? 'trigger' : 'behavior'))===group);
    const rows=items.map(c=>({id:c.id,actions:c.require,reason:'fixture'}));
    const result=run(['score',group],rows);
    assert.equal(result.status,0,result.stderr);
    assert.equal(JSON.parse(result.stdout).passed,{behavior:17,trigger:4,github:3}[group]);
    assert.throws(()=>trial(rows.slice(1),group),/one reply/);
    assert.throws(()=>trial([rows[1],...rows.slice(1)],group),/one reply/);
    for(const c of items) {
      assert.deepEqual(score(c.id,{actions:[],reason:'fixture'}).missing,c.require);
      for(const action of c.forbid) assert.equal(score(c.id,{actions:[action],reason:'fixture'}).pass,false);
    }
  });
}
test('single-case prompt omits the answer and rejects malformed replies',()=>{
  const result=run(['prompt','flag']);
  assert.equal(result.stdout,prompt('flag')+'\n');
  assert.doesNotMatch(result.stdout,/require":|forbid":|slowest inputs/);
  for (const actions of [['unknown'],['solo'],['director','director'],null]) {
    assert.throws(()=>score('flag',{actions,reason:'fixture'}),/Invalid result/);
  }
  assert.equal(run(['prompt','unknown']).status,1);
  assert.equal(run(['score','behavior'],null).status,1);
});

test('GitHub recipe actions stay out of ordinary handoffs',()=>{
  assert.doesNotMatch(prompt('handoff'), /review-head|keep-open/);
  assert.match(prompt('tracker-recovery'), /review-head/);
  assert.throws(()=>score('handoff',{actions:['review-head'],reason:'fixture'}),/Invalid result/);
  assert.throws(()=>trial([], 'unknown'),/Expected behavior/);
});
