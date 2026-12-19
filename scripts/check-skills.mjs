// Offline. Never run commands supplied by a skill or follow network links.
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { checkDispatch } from './check-batch.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');
const entry = dir => join(dir,'SKILL.md');
const marker = /<!-- conductra begin -->[\s\S]*?<!-- conductra end -->/g;

const fences = /^[ \t]*(`{3,}|~{3,})[ \t]*([^\n]*)\n([\s\S]*?)^[ \t]*\1[ \t]*$/gm;
function prose(text) {
  return text.replace(fences,'');
}

function anchors(text) {
  const ids = new Set();
  for (const [,heading] of prose(text).matchAll(/^#{1,6}\s+(.+)$/gm)) {
    const slug = heading.trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M} _-]/gu,'').replaceAll(' ','-');
    let id = slug;
    for (let n=1; ids.has(id); n++) id = slug+'-'+n;
    ids.add(id);
  }
  return ids;
}

function checkLinks(file, text, errors) {
  const visible = prose(text).replace(/(?<!`)(`+)(?!`).*?(?<!`)\1(?!`)/g,'');
  for (const [,url] of visible.matchAll(/\]\(([^\s)]+)(?:\s+"[^"]*")?\)/g)) {
    if (/^(?:[a-z]+:|\/)/i.test(url)) continue;
    try {
      const [path,fragment] = url.split('#');
      const target = path ? resolve(dirname(file),decodeURIComponent(path.split('?')[0])) : file;
      const id = decodeURIComponent(fragment ?? '');
      if (existsSync(target) && (!id || !target.endsWith('.md') || anchors(read(target)).has(id))) continue;
      errors.push(file+' → '+url);
    } catch (e) {
      errors.push(file+' → '+url+': '+e.message);
    }
  }
}

export function audit({roots=[],hosts=[],source=root}={}) {
  const names = new Map(), descriptions = new Map(), seen = new Set(), errors = [], warnings = [];
  let bytes = 0, examples = 0, templates = 0;
  function attempt(fn, fallback) {
    try { return fn(); }
    catch (e) { errors.push(e.message); return fallback; }
  }
  function document(file, text = read(file)) {
    checkLinks(file,text,errors);
    for (const [,,info,code] of text.matchAll(fences)) {
      if (!/^(bash|sh)(?:\s|$)/i.test(info)) continue;
      // Angle-bracket metavariables in usage templates are shell redirections if pasted literally.
      const input = code.replace(/(?<!<)<[A-Za-z][\w.-]*>/g,'SAMPLE');
      const run = spawnSync('/bin/bash',['--noprofile','--norc','-n'],{input,encoding:'utf8',env:{}});
      if (run.status !== 0) errors.push(file+' shell syntax: '+(run.error ?? run.stderr));
      else if (input !== code) templates++;
      else examples++;
    }
  }
  const block = attempt(()=>read(join(source,'setup/AGENTS.md')).trim(),'');
  if (block.match(marker)?.[0] !== block) errors.push('Invalid Conductra setup block');
  for (const file of hosts) {
    if (!file || !existsSync(file)) {
      errors.push('Missing host file: '+file);
      continue;
    }
    const blocks = attempt(()=>read(file).match(marker),[]) ?? [];
    if (blocks.length !== 1 || blocks[0] !== block) errors.push('Managed block drift: '+file);
  }
  for (const dir of roots) {
    if (!existsSync(dir) || !attempt(()=>statSync(dir).isDirectory(),false)) {
      errors.push('Missing skill directory: '+dir);
      continue;
    }
    const dirs = existsSync(entry(dir)) ? [dir] :
      attempt(()=>readdirSync(dir),[]).filter(n => !n.startsWith('.')).map(n=>join(dir,n)).filter(d=>existsSync(entry(d)));
    if (!dirs.length) errors.push('No skills: '+dir);
    for (const candidate of dirs) {
      const skill = attempt(()=>realpathSync(candidate));
      if (!skill || seen.has(skill)) continue;
      seen.add(skill);
      const file = entry(skill), text = attempt(()=>read(file));
      if (text === undefined) continue;
      const header = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
      const name = header?.[1].match(/^name:[ \t]*['"]?([\w.-]+)['"]?[ \t]*$/m)?.[1];
      if (!name) errors.push('Missing skill name: '+file);
      else if (names.has(name)) errors.push('Duplicate '+name+': '+names.get(name)+' and '+file);
      else names.set(name,file);
      const description = header?.[1].match(/^description:[ \t]*(.+)$/m)?.[1].trim().toLowerCase();
      if (description && !/^[|>](?:[+-]?[1-9]?|[1-9][+-])(?:\s+#.*)?$/.test(description)) {
        if (descriptions.has(description) && descriptions.get(description) !== name) {
          warnings.push('Identical descriptions: '+descriptions.get(description)+' and '+name);
        }
        descriptions.set(description,name);
      }
      bytes += Buffer.byteLength(header?.[0] ?? '');
      const size = Buffer.byteLength(text);
      if (size > 10000) warnings.push(name+' '+size+' bytes, '+(size>16000?'consider splitting':'review size'));
      if (['product-orchestrator','claive-routing-codex'].includes(name)) warnings.push('Legacy route active: '+name);
      document(file,text);
      const refs = join(skill,'references');
      if (existsSync(refs)) for (const f of attempt(()=>readdirSync(refs),[]).filter(f=>f.endsWith('.md'))) {
        attempt(()=>document(join(refs,f)));
      }
      if (name === 'conductra') {
        for (const doc of ['README.md','setup/install.md','setup/AGENTS.md']) {
          const path = join(skill,doc);
          attempt(()=>document(path));
        }
        try {
          const json = read(join(refs,'example.md')).split('```json\n')[1]?.split('```')[0];
          checkDispatch(JSON.parse(json));
          examples++;
        } catch (e) { errors.push('Dispatch example: '+e.message); }
      }
    }
  }
  return {skills:seen.size,frontmatterBytes:bytes,examples,templates,errors,warnings};
}

if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) {
  const roots=[],hosts=[],errors=[];
  for (let i=2; i<process.argv.length; i++) {
    if (process.argv[i]==='--host') {
      if (!process.argv[i+1] || process.argv[i+1].startsWith('--')) errors.push('Expected --host FILE');
      else hosts.push(process.argv[++i]);
    } else if (process.argv[i].startsWith('--')) errors.push('Unknown option: '+process.argv[i]);
    else roots.push(process.argv[i]);
  }
  const result = audit({roots:roots.length ? roots : [root],hosts});
  result.errors.push(...errors);
  console.log(JSON.stringify(result,null,2));
  if (result.errors.length) process.exitCode=1;
}
