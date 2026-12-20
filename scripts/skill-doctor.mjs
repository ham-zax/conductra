#!/usr/bin/env node
import {audit} from './check-skills.mjs'
import {createHash} from 'node:crypto'
import {existsSync,lstatSync,readFileSync,readdirSync,realpathSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {homedir} from 'node:os'
import {spawnSync} from 'node:child_process'

const [op='status',dev,installed]=process.argv.slice(2)
if (!['status','verify','diff'].includes(op) || Boolean(dev)!==Boolean(installed))
  throw Error('usage: skill-doctor status|diff|verify [checkout installed]')
const digest=s=>createHash('sha256').update(s).digest('hex')
function tree(dir) {
  const files=new Map(),broken=[],excluded=[]
  function visit(path='') {
    for (const entry of readdirSync(join(dir,path),{withFileTypes:true})) {
      const name=join(path,entry.name), full=join(dir,name)
      if (['.git','node_modules','__pycache__','.ruff_cache'].includes(entry.name)) continue
      if (/^(legacy|tests|evals|scripts\/test)(\/|$)|^extensions\/t3\/test\.mjs$|\.test\.mjs$|^(PLAN\.md|scripts\/check\.mjs)$/.test(name)) {
        excluded.push(name)
        continue
      }
      if (entry.isSymbolicLink()) {
        if (!existsSync(full)) broken.push(name)
        else files.set(name,'link:'+realpathSync(full))
      } else if (entry.isDirectory()) visit(name)
      else if (entry.isFile()) files.set(name,[lstatSync(full).mode&0o111,digest(readFileSync(full))].join(':'))
    }
  }
  visit()
  return {files,broken,excluded}
}
function inspect(a,b) {
  if (!existsSync(a)||!existsSync(b)) return {checkout:a,installed:b,status:'missing'}
  const source=tree(a), target=tree(b)
  const changed=[...new Set([...source.files.keys(),...target.files.keys()])]
    .filter(f=>source.files.get(f)!==target.files.get(f)).sort()
  const sha=t=>digest(JSON.stringify([...t.files].sort()))
  const revision=spawnSync('git',['-C',a,'rev-parse','HEAD'],{encoding:'utf8'}).stdout?.trim()
  const broken=[...source.broken,...target.broken]
  const errors=[]
  if (!target.files.has('SKILL.md')) errors.push('missing skill entry')
  else if (op==='verify') errors.push(...audit({roots:[realpathSync(b)]}).errors)
  return {checkout:a,installed:b,revision,source:sha(source),runtime:sha(target),
    status:changed.length||broken.length||errors.length?'review':'match',errors,broken,
    differences:op==='status'?changed.length:changed,excluded:op==='diff'?source.excluded:undefined}
}
const results=dev?[inspect(resolve(dev),resolve(installed))]:
  [['conductra','conductra'],['dot-relay','dot-astra-relay']].map(([repo,skill])=>
    inspect(join(homedir(),'repo',repo),join(homedir(),'.agents/skills',skill)))
console.log(JSON.stringify(results))
if (op==='verify' && results.some(x=>x.status!=='match')) process.exitCode=1
