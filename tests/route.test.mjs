import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import {route} from '../scripts/route.mjs';

for (const [driver, model, id, option, count] of [
  ['antigravity','helium','gemini-helium','thought_level',3],
  ['codex','sol','gpt-6.2-sol','reasoningEffort',6]
]) {
  test(driver + ' preserves selection across quota exhaustion and smaller pools', () => {
    const providers = Array.from({length:count}, (_, i) => ({
      driverKind:driver, providerInstanceId:driver+i, canRunCrossProviderChildTask:true,
      models:[{id,options:[{id:option, values:['high']}]}]
    }));
    const args = {via:'t3-'+driver,model,role:'supervisor',catalog:{providers},current:driver+1};
    assert.equal(route(args).modelSelection.instanceId, driver+1);
    args.exhausted = [driver+1];
    assert.deepEqual(route(args).modelSelection,{instanceId:driver+0,model:id,options:{[option]:'high'}});
    providers.splice(1);
    assert.equal(route(args).modelSelection.instanceId,driver+0);
    args.exhausted.push(driver+0);
    assert.throws(() => route(args), /No compatible/);
    args.exhausted = [];
    assert.throws(() => route(args), /Requested instance/);
  });
}

test('Astra can only return independent supervisor settings', () => {
  const args = {via:'t3-codex',model:'astra',role:'worker',catalog:{providers:[{
    driverKind:'codex',providerInstanceId:'codex',canRunCrossProviderChildTask:true,
    models:[{id:'gpt-6.3-astra',options:[{id:'reasoningEffort',values:['medium']}]}]
  }]}};
  assert.throws(() => route(args), /Unsupported/);
  args.role = 'supervisor';
  assert.deepEqual(route(args), {modelSelection:{instanceId:'codex',model:'gpt-6.3-astra',options:{reasoningEffort:'medium'}}});
});

test('Claive Pi effort and fallback controls', () => {
  for (const [model, lower] of [['deepseek','high'],['ember','xhigh']]) {
    for (const [role, effort] of [['worker','max'],['mechanical',lower]]) {
      const {args} = route({via:'claive',model,role});
      assert.equal(args[args.indexOf('--effort')+1],effort);
      assert.ok(args.includes('--no-fallback'));
    }
  }
  assert.throws(() => route({via:'claive',model:'astra',role:'supervisor'}));
});

test('missing inherited account needs confirmed exhaustion, distinct drivers do not', () => {
  const catalog = {inheritedProviderInstanceId:'antigravity_2', providers:[{
    driverKind:'antigravity', providerInstanceId:'antigravity', canRunCrossProviderChildTask:true,
    models:[{id:'gemini-helium', options:[{id:'thought_level', values:['medium','low']}]}]
  }]};
  const args = {via:'t3-antigravity', model:'helium', role:'mechanical', catalog};
  assert.throws(() => route(args), /Requested instance/);
  assert.equal(route({...args, exhausted:['antigravity_2']}).target.options.thought_level, 'medium');
  catalog.inheritedProviderInstanceId = 'codex_second';
  assert.equal(route({...args,role:'simple'}).target.options.thought_level, 'low');
  assert.throws(() => route({...args,role:'supervisor'}), /No compatible/);
});

test('direct and manual allow worker proposals and reject all supervisor variants', () => {
  for (const mode of ['direct', 'manual']) {
    for (const [model, role] of [['astra','supervisor'], ['sol','bounded-supervisor'],
      ['helium','stretch-supervisor'], ['helium','supervisor']]) {
      assert.throws(() => route({mode, model, role}), /require director mode/);
    }
    const worker = {via:'claive',model:'ember',role:'mechanical'};
    assert.deepEqual(route({...worker,mode}), route({...worker,mode:'director'}));
  }
  assert.throws(() => route({mode:'typo'}), /Unknown Conductra mode/);
});

test('Claive selects exact worker models without model fallback or account selection', () => {
  for (const [model,role,engine,id,effort] of [
    ['helium','explore','agy','gemini-helium-xhigh','xhigh'],
    ['helium','simple','agy','gemini-helium-low','low'],
    ['sol','worker','codex','gpt-6.2-sol','high'],
    ['luna','mechanical','codex','gpt-6-luna','medium']
  ]) {
    assert.deepEqual(route({via:'claive',model,role}), {
      args:['--engine',engine,'--model',id,'--effort',effort,'--no-fallback']
    });
  }
  for (const model of ['helium','sol','astra']) {
    assert.throws(() => route({via:'claive',model,role:'supervisor'}), /workers only/);
  }
});

const heliumCatalog = {providers:[{
  driverKind:'antigravity', providerInstanceId:'antigravity', canRunCrossProviderChildTask:false,
  models:[{id:'gemini-helium', options:[{id:'thought_level', values:['high','xhigh']}]}]
}]};

test('supervise prepares a Helium XHigh thread independently of child access', () => {
  const args = {action:'supervise', catalog:heliumCatalog};
  assert.deepEqual(route(args), {
    modelSelection:{instanceId:'antigravity',model:'gemini-helium',options:{thought_level:'xhigh'}},
    notifyOnCompletion:true
  });
  assert.equal(route({...args,role:'supervisor'}).modelSelection.options.thought_level,'high');
  assert.throws(() => route({...args,role:'worker'}), /Expected supervisor/);
  for (const mode of ['direct','manual']) {
    assert.throws(() => route({...args,mode}), /require director/);
  }
  const highOnly = structuredClone(heliumCatalog);
  highOnly.providers[0].models[0].options[0].values = ['high'];
  assert.throws(() => route({...args,catalog:highOnly}), /No compatible/);
});

test('ordinary Helium workers still need child access and return a delegate target', () => {
  const catalog = structuredClone(heliumCatalog);
  const args = {catalog, via:'t3-antigravity',model:'helium',role:'worker'};
  assert.throws(() => route(args), /No compatible/);
  catalog.providers[0].canRunCrossProviderChildTask = true;
  assert.deepEqual(route(args), {target:{
    providerInstanceId:'antigravity',model:'gemini-helium',options:{thought_level:'high'}
  }});
});

test('child capability follows the actual inherited instance, including same-driver siblings', () => {
  const parent = {driverKind:'codex',providerInstanceId:'codex_third',
    models:[{id:'gpt-6.2-sol',options:[{id:'reasoningEffort',values:['high']}]}]};
  const sibling = {...parent,providerInstanceId:'codex_second'};
  const catalog = {inheritedProviderInstanceId:parent.providerInstanceId,providers:[parent,sibling]};
  const args = {via:'t3-codex',model:'sol',role:'worker',catalog};
  for (const local of [true,false]) {
    for (const provider of catalog.providers) {
      provider.canRunChildTask = local;
      provider.canRunCrossProviderChildTask = !local;
    }
    const cross = {...args,current:sibling.providerInstanceId};
    assert.equal(route(local ? args : cross).target.providerInstanceId,
      local ? parent.providerInstanceId : sibling.providerInstanceId);
    assert.throws(()=>route(local ? cross : args),/Requested instance/);
  }
  assert.throws(()=>route({...args,model:'constructor'}),/Unsupported model/);
});

test('reviewers require supported roles, provider access and effort',()=>{
  for (const [model,effort] of [['deepseek','max'],['ember','max'],['helium','high'],['luna','medium'],['sol','high']]) {
    const {args}=route({via:'claive',model,role:'review'});
    assert.equal(args[args.indexOf('--effort')+1],effort);
    assert.ok(args.includes('--no-fallback'));
  }
  assert.throws(()=>route({via:'claive',model:'astra',role:'review'}),/Unsupported/);
  const provider={driverKind:'codex',providerInstanceId:'a',canRunChildTask:true,
    models:[{id:'gpt-6.2-sol',options:[{id:'reasoningEffort',values:['high']}]}]};
  const input={via:'t3-codex',model:'sol',role:'review',catalog:{inheritedProviderInstanceId:'a',providers:[provider]}};
  assert.equal(route(input).target.providerInstanceId,'a');
  provider.canRunChildTask=false;
  assert.throws(()=>route(input),/unavailable/);
  provider.canRunChildTask=true;
  provider.models[0].options[0].values=['medium'];
  assert.throws(()=>route(input),/unavailable/);
});

test('capacity respects session limits and never assumes a different provider window',()=>{
  const choose=(model,budget,via='claive')=>route({model,budget,role:'review',via});
  for (const [model,window] of [['luna',272000],['sol',500000],['deepseek',200000],['ember',1048576]]) {
    assert.ok(choose(model,{used:window-50,reserve:50}));
    assert.throws(()=>choose(model,{used:window-49,reserve:50}),/Insufficient/);
  }
  const budget={used:270000,reserve:5000};
  assert.throws(()=>choose('sol',{...budget,window:272000}),/Insufficient/);
  assert.throws(()=>choose('helium',budget),/Confirmed/);
  assert.ok(choose('helium',{...budget,window:300000}));
  assert.throws(()=>choose('deepseek',budget,'t3-opencode'),/Confirmed/);
  for(const bad of [null,{used:2,reserve:0},{used:-1,reserve:3},{used:1.1,reserve:3}]) {
    assert.throws(()=>choose('sol',bad),/token counts/);
  }
});

test('filtered parents stay pinned unless the caller disambiguates the driver',()=>{
  const providers=[{driverKind:'codex',providerInstanceId:'codex3',canRunCrossProviderChildTask:true,
    models:[{id:'gpt-6.2-sol',options:[{id:'reasoningEffort',values:['high']}]}]}];
  const choose=catalog=>route({via:'t3-codex',model:'sol',role:'worker',catalog:{providers,...catalog}});
  for (const inheritedProviderInstanceId of ['codex0','codex-2','codex_six']) {
    assert.throws(()=>choose({inheritedProviderInstanceId}),/Requested instance/);
    assert.ok(choose({inheritedProviderInstanceId,inheritedDriverKind:'pi'}).target);
  }
  assert.throws(()=>choose({inheritedProviderInstanceId:'custom'}),/inheritedDriverKind/);
});

test('reject bad requests before budgets and Claive account selection',()=>{
  for (const value of [null, [], 'bad']) assert.throws(()=>route(value),/route request/);
  const args={via:'claive',model:'sol',role:'worker'};
  assert.throws(()=>route({...args,via:'xx-codex',budget:{}}),/Expected claive/);
  for (const exhausted of [['codex0'],null,'bad']) assert.throws(()=>route({...args,exhausted}),/Quota/);
  assert.throws(()=>route({...args,current:'codex'}),/current/);
});

test('route CLI emits driver-specific settings or a clean diagnostic',()=>{
  const run=input=>spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/route.mjs',import.meta.url))],
    {input:JSON.stringify(input),encoding:'utf8'});
  for (const [driver,option] of [['opencode','variant'],['pi','thinking']]) {
    const model='opencode2api/deepseek-v4.1-flash-free';
    const provider={driverKind:driver,providerInstanceId:'one',canRunCrossProviderChildTask:true,
      models:[{id:model,options:[{id:option,values:['max']}]}]};
    const input={via:'t3-'+driver,role:'worker',model:'deepseek',catalog:{providers:[provider]}};
    const ok=run(input);
    assert.equal(ok.status,0,ok.stderr);
    assert.deepEqual(JSON.parse(ok.stdout).target,{providerInstanceId:'one',model,options:{[option]:'max'}});
    const bad=run({...input,exhausted:['one']});
    assert.equal(bad.status,1);
    assert.match(bad.stderr,/Quota/);
    assert.equal(bad.stdout,'');
  }
});
