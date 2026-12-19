import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const script = fileURLToPath(new URL('../scripts/reconcile.mjs', import.meta.url))
const task = {id:'A',goal:'Open a cut',owner:'Lead',status:'Verified',check:'Play',next:'Retain',evidence:'Checked'}
const state = {history:[['T1 L1','Started']],roadmap:[task]}
function run(extra={}, ...keys) {
  return spawnSync(process.execPath,[script,'-',...keys],{
    input:JSON.stringify({...state,...extra}),encoding:'utf8'
  })
}

test('keeps single-roadmap output and ignores unrelated lists',()=>{
  const result=run({rows:[['C1','Name','Verified']],team:[['Lead','Running']],files:[{id:'a',status:'ok'}]})
  assert.equal(result.status,0)
  assert.equal(result.stdout,'1 of 1 recorded as verified\n')
})

test('reports independent totals and pending owners even when the first roadmap is complete',()=>{
  const result=run({performance:[{...task,status:'Active',next:'Check wrist'}]},'performance')
  assert.equal(result.status,0)
  assert.equal(result.stdout,'[roadmap]\n1 of 1 recorded as verified\n[performance]\nA Active Lead Check wrist\n0 of 1 recorded as verified\n')
})

test('fails before printing partial success on bad supplemental rows or missing required sections',()=>{
  for (const rows of [undefined,[],[task,task],[task,null],[{...task,status:'Blocked',evidence:''}]]) {
    const result=run({performance:rows},'performance')
    assert.notEqual(result.status,0)
    assert.match(result.stderr,/performance/)
    assert.equal(result.stdout,'')
  }
  assert.notEqual(run({extra:[{...task,owner:''}]}).status,0)
})

test('rejects repeated events, repeated primary tasks and invalid completion claims',()=>{
  for (const extra of [{history:[...state.history,...state.history]},{roadmap:[task,task]},
    {roadmap:[{...task,status:'Finished'}]},{roadmap:[{...task,evidence:' '}]}]) {
    assert.notEqual(run(extra).status,0)
  }
})

function warningsFor(...rows) {
  const roadmap=rows.map((row,i)=>({...task,id:'T'+i,...row}))
  const result=run({roadmap})
  assert.equal(result.status,0,result.stderr)
  return result.stderr.split('\n').filter(Boolean)
}

test('flags missing identity only for requested fields on finished work',()=>{
  const warnings=warningsFor(
    {requested_model:'Max',actual_model:' ',requested_provider:'Example',actual_provider:null},
    {status:'Built',requested_model:'Max'},
    {status:'Active',requested_model:'Max'},
    {requested_model:'Max',actual_model:' max '},
    {requested_provider:'Example',actual_provider:'Other'},
    {requested_model:'Max',actual_model:'Lite'},
    {}
  )
  assert.equal(warnings.length,5)
  assert.match(warnings[0],/T0 .*missing actual_model/)
  assert.match(warnings[1],/T0 .*missing actual_provider/)
  assert.match(warnings[2],/T1 .*missing actual_model/)
  assert.match(warnings[3],/T4 provider mismatch/)
  assert.match(warnings[4],/T5 model mismatch/)
})

test('distinguishes open disputes from resolved or absent disputes',()=>{
  const states=[true,' Open ','needs_test_change',false,'resolved','CLOSED',null,undefined]
  assert.deepEqual(warningsFor(...states.map(test_dispute=>({test_dispute}))),
    [0,1,2].map(i=>'WARN: roadmap:T'+i+' has open test_dispute'))
})

test('compares combined costs without flagging decimal rounding or hiding real overruns',()=>{
  const costs={cost_worker:0.1,cost_orchestrator:0.2,budget_cap:0.3}
  const warnings=warningsFor(costs,{...costs,budget_cap:0.29999},
    {...costs,cost_orchestrator:null},{cost_worker:1},{cost_worker:1,cost_orchestrator:0},
    {cost_worker:1e-17,cost_orchestrator:0,budget_cap:0},
    {cost_worker:1,cost_orchestrator:5e15,budget_cap:5e15})
  assert.equal(warnings.length,5)
  assert.match(warnings[0],/T1 cost .* exceeds budget_cap/)
  assert.match(warnings[1],/T2 .*without cost_orchestrator/)
  assert.match(warnings[2],/T3 .*without cost_orchestrator/)
  assert.match(warnings[3],/T5 cost .* exceeds budget_cap/)
  assert.match(warnings[4],/T6 cost .* exceeds budget_cap/)
})

test('optional warnings stay on stderr and are withheld if a later section fails',()=>{
  const row={...task,status:'Blocked',blocker:' ',resume:'',rounds:3,max_rounds:2,
    baseline_test_count:10,test_count:9}
  const result=run({roadmap:[row],extra:[task]})
  assert.equal(result.status,0)
  assert.doesNotMatch(result.stdout,/WARN:/)
  assert.equal(result.stderr.match(/^WARN:/gm).length,5)
  assert.match(result.stderr,/Duplicate id A across roadmap and extra/)
  const bad=run({roadmap:[row],extra:[{...task,owner:''}]})
  assert.notEqual(bad.status,0)
  assert.equal(bad.stdout,'')
  assert.doesNotMatch(bad.stderr,/WARN:/)
})

// Audit incomplete handoffs without changing the legacy tracker contract.
const complete = {...task,journey:'Reopened saved cut after restart'}
const hold = {...task,status:'Blocked',blocker:'Missing return',resume:'Restore package'}
const audit = (...roadmap)=>run({roadmap},'--audit')
for (const [scenario,row,reason] of [
  ['critical issue without disposition',{...hold,critical:true},/decision/],
  ['missing resume condition',{...hold,resume:undefined},/resume/],
  ['lost notification owner',{...hold,handoff:{assignment:'D3',last_event:'L2',writer:'Sol'}},/handoff.monitor/],
  ['unverified critical claim',{...task,status:'Open',critical:true,decision:'Trace',evidence:''},/evidence/],
  ['contradicted assumption',{...complete,contradicted:true},/decision/],
  ['unit-only completion',task,/journey/],
  ['deferred work ready to resume',{...hold,status:'Deferred',resume_ready:true},/resume_ready/],
  ['recurrence without prevention',{...complete,recurring:true},/prevention/],
  ['disputed completion',{...complete,test_dispute:true},/test_dispute/],
  ['missing cause',{...hold,blocker:undefined},/blocker/]
]) test('audit catches '+scenario,()=>{
  const r=audit(row)
  assert.notEqual(r.status,0)
  assert.match(r.stderr,reason)
  assert.equal(r.stdout,'')
})
test('audit accepts resolved findings and a recoverable hold',()=>{
  const r=audit({...complete,critical:true,contradicted:true,decision:'Reorder work',recurring:true,prevention:'Restart regression'}, {...hold,id:'B'})
  assert.equal(r.status,0,r.stderr)
  assert.match(r.stdout,/1 of 2 recorded as verified/)
})
test('restores a handoff and reports all gaps across roadmaps before printing totals',()=>{
  const handoff={assignment:'D3',last_event:'L2',writer:'Lead',monitor:'Sol'}
  assert.equal(audit({...hold,handoff}).status,0)
  const r=run({roadmap:[{...hold,handoff:null}],other:[{...task,id:'B'}]},'--audit','other')
  assert.notEqual(r.status,0)
  assert.equal(r.stdout,'')
  assert.match(r.stderr,/roadmap:A missing handoff.assignment/)
  assert.match(r.stderr,/other:B missing journey/)
})

test('invalid audit flags never imply a positive finding',()=>{
  const r=audit({...hold,critical:'false',resume_ready:'false'},
    {...complete,id:'B',recurring:'false',contradicted:'false'});
  for(const name of ['critical','resume_ready','recurring','contradicted']) assert.match(r.stderr,new RegExp('invalid '+name));
  assert.doesNotMatch(r.stderr,/missing decision|reassess hold|missing prevention/);
})
