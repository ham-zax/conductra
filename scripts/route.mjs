import {readFileSync, realpathSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const profiles = JSON.parse(readFileSync(new URL('../profiles/models.json', import.meta.url)));

function checkBudget(profile, driver, budget) {
  if (budget === undefined) return;
  const {used, reserve, window} = budget ?? {};
  if (!Number.isSafeInteger(used) || used < 0 || !Number.isSafeInteger(reserve) || reserve < 1) {
    throw Error('Expected used and reserve token counts');
  }
  const limit = window === undefined && driver === profile.contextSource ? profile.context : window;
  if (!Number.isSafeInteger(limit) || limit < 1) throw Error('Confirmed context window required');
  if (used > limit - reserve) throw Error('Insufficient context for planned work');
}

export function route(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Expected a route request object');
  let {via, model, role, catalog, current, exhausted = [], mode = 'director', action, budget} = input;
  if (action !== undefined && action !== 'supervise') throw Error('Unknown Conductra action');
  if (action === 'supervise') {
    model ??= 'helium';
    via ??= model === 'helium' ? 't3-antigravity' : 't3-codex';
    role ??= model === 'helium' ? 'stretch-supervisor' : 'supervisor';
    if (typeof role !== 'string' || !role.endsWith('supervisor')) throw Error('Expected supervisor role');
  }
  const supervisor = typeof role === 'string' && role.endsWith('supervisor');
  if (!['director', 'direct', 'manual'].includes(mode)) throw Error('Unknown Conductra mode');
  if (mode !== 'director' && supervisor) {
    throw Error('Supervisors require director mode');
  }
  if (typeof model !== 'string' || !Object.hasOwn(profiles, model)) throw Error(supervisor ? 'Unsupported supervisor model' : 'Unsupported model');
  const profile = profiles[model];
  const effort = profile?.roles?.[role];
  if (typeof role !== 'string' || typeof effort !== 'string' || !Object.hasOwn(profile.roles, role)) {
    throw Error('Unsupported model or role');
  }
  if (via !== 'claive' && (typeof via !== 'string' || !via.startsWith('t3-'))) {
    throw Error('Expected claive or t3-<driver>');
  }
  const driver = via === 'claive' ? profile.contextSource : via.slice(3);
  if (!Object.hasOwn(profile.providers, driver)) throw Error('Unsupported provider');
  const validId = id => typeof id === 'string' && id.length && id.trim() === id;
  if (!Array.isArray(exhausted) || !Array.from(exhausted).every(validId) ||
      (exhausted.length && !['t3-codex','t3-antigravity'].includes(via))) {
    throw Error('Quota alternatives apply only to T3 Codex and Antigravity');
  }
  if (current !== undefined && (!validId(current) || via === 'claive')) throw Error('Invalid T3 current instance');
  checkBudget(profile, driver, budget);
  if (via === 'claive') {
    if (role.endsWith('supervisor') || model === 'astra') throw Error('Claive workers only');
    if (['helium','sol','luna'].includes(model)) {
      const agy = model === 'helium';
      return {args:['--engine',agy ? 'agy' : 'codex','--model',agy ? profile.id + '-' + effort : profile.id,
        '--effort',effort,'--no-fallback']};
    }
    if (!['deepseek','ember'].includes(model)) throw Error('Unsupported Claive worker');
    const [provider, id] = profile.id.split('/');
    return {args:['--engine','pi','--provider',provider,'--model',id,'--effort',effort,'--no-fallback']};
  }
  const option = profile.providers[driver];
  if (!Array.isArray(catalog?.providers)) throw Error('Live T3 catalog required');
  const inherited = catalog.inheritedProviderInstanceId;
  if (inherited != null && !validId(inherited)) throw Error('Invalid inherited instance');
  const parentDriver = catalog.inheritedDriverKind ??
    catalog.providers.find(p => p.providerInstanceId === inherited)?.driverKind ??
    inherited?.match(/^(codex|antigravity|pi|opencode)(?=$|[-_\d])/)?.[1];
  if (inherited && !current && !validId(parentDriver)) throw Error('Supply inheritedDriverKind for filtered catalog');
  const preferred = current ?? (parentDriver === driver ? inherited : undefined);
  const matches = catalog.providers.filter(p =>
    p.driverKind === driver && (supervisor || (p.providerInstanceId === inherited
      ? p.canRunChildTask : p.canRunCrossProviderChildTask) === true) &&
    p.providerInstanceId && !exhausted.includes(p.providerInstanceId) &&
    p.models?.some(m => m.id === profile.id &&
      m.options?.some(o => o.id === option && o.values?.includes(effort))));
  if (preferred && !exhausted.includes(preferred) && !matches.some(p => p.providerInstanceId === preferred)) {
    throw Error("Requested instance unavailable");
  }
  const provider = matches.find(p => p.providerInstanceId === preferred) ?? matches[0];
  if (!provider) throw Error('No compatible instance available');
  const selection = {model:profile.id,options:{[option]:effort}};
  if (supervisor) {
    const modelSelection = {instanceId:provider.providerInstanceId,...selection};
    return action === 'supervise' ? {modelSelection, notifyOnCompletion:true} : {modelSelection};
  }
  return {target:{providerInstanceId:provider.providerInstanceId,...selection}};
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    console.log(JSON.stringify(route(JSON.parse(readFileSync(0, 'utf8')))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
