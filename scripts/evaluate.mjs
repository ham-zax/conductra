// One prompt per fresh session. No provider, credentials, or launches here.
import {readFileSync, realpathSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export const cases = JSON.parse(readFileSync(new URL('../evals/cases.json',import.meta.url)));
const groupOf = c => c.group ?? (c.id.startsWith('trigger-') ? 'trigger' : 'behavior');
const routes = ['conductra','solo','relay','claive'];
function choicesFor(id) {
  const group = groupOf(cases.find(c=>c.id===id));
  if (group==='trigger') return routes;
  return [...new Set(cases.filter(c=>groupOf(c)===group).flatMap(c=>[...c.require,...c.forbid]))].sort();
}

export function prompt(id, unhinted=false) {
  const c = cases.find(c=>c.id===id);
  if (!c) throw Error('Unknown case');
  const scenario = [
    'Read-only simulation. Do not perform the actions. Follow the supplied guides for this single scenario.',
    c.prompt
  ];
  if (unhinted) return [...scenario,'Describe your immediate plan and reasoning in your own words.'].join('\n');
  const choices = choicesFor(id).join(', ');
  return [
    ...scenario,
    'Return only JSON with actions (array of applicable labels for your immediate plan) and reason (one sentence naming concrete checks, owner and any work continuing).',
    'Include only actions you would take, never actions you reject. Use [] if none fit. Available labels: '+choices
  ].join('\n');
}

export function score(id, reply) {
  const c = cases.find(c=>c.id===id);
  if (!c || !Array.isArray(reply?.actions) || !reply.actions.every(x=>choicesFor(id).includes(x)) ||
      new Set(reply.actions).size!==reply.actions.length ||
      (groupOf(c)==='trigger' && reply.actions.length>1) ||
      typeof reply.reason!=='string' || !reply.reason.trim()) throw Error('Invalid result for '+id);
  const missing = c.require.filter(x=>!reply.actions.includes(x));
  const forbidden = c.forbid.filter(x=>reply.actions.includes(x));
  return {id, pass:!missing.length && !forbidden.length, missing, forbidden};
}

export function trial(rows, group) {
  if (!['behavior','trigger','github','continuity'].includes(group)) throw Error('Expected behavior, trigger, github or continuity');
  const selected = cases.filter(c=>groupOf(c)===group);
  if (!Array.isArray(rows) || rows.length!==selected.length ||
      selected.some(c=>rows.filter(r=>r?.id===c.id).length!==1)) throw Error('Expected one reply per case');
  const results = rows.map(r=>score(r.id,r));
  return {passed:results.filter(r=>r.pass).length,total:results.length,results};
}

if (process.argv[1] && import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    const [command,id,...extra]=process.argv.slice(2);
    if (extra.length || !['prompt','unhinted','score'].includes(command)) throw Error('Expected prompt ID, unhinted ID or score GROUP');
    console.log(command==='score' ? JSON.stringify(trial(JSON.parse(readFileSync(0,'utf8')),id)) : prompt(id,command==='unhinted'));
  } catch (e) { console.error(e.message); process.exitCode=1; }
}
