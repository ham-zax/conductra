import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {audit} from '../scripts/check-skills.mjs';

test('entry links and documented dispatch are usable offline', () => {
  const result = audit({roots:[fileURLToPath(new URL('../',import.meta.url))]});
  assert.deepEqual(result.errors, []);
  assert.equal(result.examples,1);
});

test('hygiene detects duplicate names, missing links, drift and malformed examples', t => {
  const dir = mkdtempSync(join(tmpdir(),'skills-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const host = join(dir,'AGENTS.md');
  const block = readFileSync(new URL('../setup/AGENTS.md',import.meta.url),'utf8');
  writeFileSync(host, 'local rules\n'+block);
  const skill = join(dir,'original');
  mkdirSync(skill);
  const text = '---\nname: storyloom\n---\n## Hello, world!\n[ok](#hello-world)\n```sh\necho ok\n```\n';
  writeFileSync(join(skill,'SKILL.md'),text);
  symlinkSync(skill,join(dir,'alias'));
  const check = () => audit({roots:[dir],hosts:[host]});
  assert.deepEqual(check().errors,[]);
  assert.equal(check().skills,1);
  mkdirSync(join(dir,'other'));
  writeFileSync(join(dir,'other','SKILL.md'),text.replace('echo ok','if then')+
    '[missing](gone.md) [wrong](#bad)\n'+'a'.repeat(17000));
  writeFileSync(host,block+block);
  const result = check();
  assert.equal(result.warnings.length,1);
  for (const pattern of [/Duplicate storyloom/,/gone.md/,/#bad/,/Managed block drift/,/shell syntax/]) {
    assert.match(result.errors.join('\n'),pattern);
  }
});

test('identical one-line discovery descriptions warn across different names', t => {
  const dir = mkdtempSync(join(tmpdir(),'ownership-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  for (const name of ['alpha','beta']) {
    mkdirSync(join(dir,name));
    writeFileSync(join(dir,name,'SKILL.md'),`---\nname: ${name}\ndescription: Plan a release\n---\n`);
  }
  const result = audit({roots:[dir]});
  assert.deepEqual(result.errors,[]);
  assert.match(result.warnings.join('\n'),/Identical descriptions/);
});
