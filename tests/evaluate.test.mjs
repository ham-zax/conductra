import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {cases, prompt, score, trial} from '../scripts/evaluate.mjs';

const cli=fileURLToPath(new URL('../scripts/evaluate.mjs',import.meta.url));
const run=(args,data)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8',input:JSON.stringify(data)});
for (const group of ['behavior','trigger']) {
  test(group+' requires one response per case and reports omissions and prohibited decisions',()=>{
    const items=cases.filter(c=>c.id.startsWith('trigger-')===(group==='trigger'));
    const rows=items.map(c=>({id:c.id,actions:c.require,reason:'fixture'}));
    const result=run(['score',group],rows);
    assert.equal(result.status,0,result.stderr);
    assert.equal(JSON.parse(result.stdout).passed,group==='behavior'?12:4);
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
