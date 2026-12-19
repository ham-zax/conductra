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
