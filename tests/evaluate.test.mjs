import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {cases, prompt, score, trial} from '../scripts/evaluate.mjs';

const cli=fileURLToPath(new URL('../scripts/evaluate.mjs',import.meta.url));
const run=(args,data)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8',input:JSON.stringify(data)});
for (const group of ['behavior','trigger','github','continuity']) {
  test(group+' requires one response per case and reports omissions and prohibited decisions',()=>{
    const items=cases.filter(c=>(c.group ?? (c.id.startsWith('trigger-') ? 'trigger' : 'behavior'))===group);
    const rows=items.map(c=>({id:c.id,actions:c.require,reason:'fixture'}));
    const result=run(['score',group],rows);
    assert.equal(result.status,0,result.stderr);
    assert.equal(JSON.parse(result.stdout).passed,{behavior:17,trigger:4,github:6,continuity:8}[group]);
    assert.throws(()=>trial(rows.slice(1),group),/one reply/);
    assert.throws(()=>trial([rows[1],...rows.slice(1)],group),/one reply/);
    for(const c of items) {
      assert.deepEqual(score(c.id,{actions:[],reason:'fixture'}).missing,c.require);
      for(const action of c.forbid) {
        const actions=group==='trigger' ? [action] : [...c.require,action];
        const result=score(c.id,{actions,reason:'fixture'});
        assert.equal(result.pass,false);
        assert.deepEqual(result.forbidden,[action]);
      }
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

test('continuity rejects reporting a handoff without advancing the next authorized task',()=>{
  const actions=['review','integrate','verify-combined'];
  const reply={actions,reason:'The trial depends on integrated verification.'};
  assert.deepEqual(score('handoff-ready',reply).missing,['assign-next','verify-receipt']);
  actions.push('assign-next','verify-receipt');
  assert.equal(score('handoff-ready',reply).pass,true);
  assert.doesNotMatch(prompt('integration'),/assign-next/);
});

test('a blocked trial permits independent work only within the actual mandate',()=>{
  const actions=['preserve-gate','assign-independent','verify-receipt'];
  const reply={actions,reason:'The trial remains blocked.'};
  assert.equal(score('idle-independent',reply).pass,true);
  assert.deepEqual(score('explicit-hold',reply).forbidden,['assign-independent']);
  assert.deepEqual(score('silent-owner',{...reply,actions:['check-receipt','ask-owner','verify-wake','resend']}).forbidden,['resend']);
});

test('explicit trigger group enforces a single route regardless of case name',t=>{
  cases.push({id:'route-choice',group:'trigger',require:['solo'],forbid:['conductra']});
  t.after(()=>cases.pop());
  const reply={actions:['solo','relay'],reason:'Ambiguous'};
  assert.throws(()=>score('route-choice',reply),/Invalid result/);
});

test('unhinted prompts preserve the scenario without offering action labels',()=>{
  for (const item of cases) {
    const result=run(['unhinted',item.id]);
    assert.equal(result.status,0,result.stderr);
    assert.ok(result.stdout.includes(item.prompt));
    assert.doesNotMatch(result.stdout,/Available labels|Return only JSON/);
  }
});
