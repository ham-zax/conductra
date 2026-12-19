import {spawnSync} from 'node:child_process';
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
  assert.ok(result.examples > 1);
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

test('audit aggregates incomplete targets, malformed escapes and unrelated reference syntax',t=>{
  const dir=mkdtempSync(join(tmpdir(),'partial-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  for (const name of ['conductra','other']) {
    const skill=join(dir,name);
    mkdirSync(join(skill,'references'),{recursive:true});
    writeFileSync(join(skill,'SKILL.md'),'---\nname: '+name+'\n---\n[bad](%xy) [fragment](#%) [missing](none.md)\n');
  }
  writeFileSync(join(dir,'other','references','guide.md'),'~~~bash\nif then\n~~~\n');
  const errors=audit({roots:[dir]}).errors.join('\n');
  for (const pattern of [/example.md/,/%xy/,/#%/,/none.md/,/guide.md shell syntax/]) assert.match(errors,pattern);
  assert.ok(audit({roots:[dir],source:dir,hosts:[dir]}).errors.length>2);
});

test('skip inline code and block scalars but preserve links with code labels',t=>{
  const dir=mkdtempSync(join(tmpdir(),'scalar-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  for (const scalar of ['|+','>+','|2','>2-','|+3 # note']) {
    for (const name of ['alpha','beta']) {
      mkdirSync(join(dir,name),{recursive:true});
      writeFileSync(join(dir,name,'SKILL.md'),'---\nname: '+name+'\ndescription: '+scalar+
        '\n  details\n---\n# Use `thing`\n[`thing`](#use-thing) `[x](bad)` ``[x](other)`` [`real`](missing.md)\n');
    }
    const result=audit({roots:[dir]});
    assert.deepEqual(result.warnings,[]);
    assert.equal(result.errors.length,2);
    for(const error of result.errors) assert.match(error,/missing.md/);
  }
});

test('CLI checks host flags and returns structured diagnostics with warning-only success',t=>{
  const dir=mkdtempSync(join(tmpdir(),'cli-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  writeFileSync(join(dir,'SKILL.md'),'---\nname: ordinary\n---\n'+'a'.repeat(11000));
  const run=(...args)=>spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/check-skills.mjs',import.meta.url)),dir,...args],{encoding:'utf8'});
  const ok=run('--host',fileURLToPath(new URL('../setup/AGENTS.md',import.meta.url)));
  assert.equal(ok.status,0);
  assert.equal(JSON.parse(ok.stdout).warnings.length,1);
  for(const args of [['--host'],['--host',dir],['--host','--host'],['--unknown']]) {
    const bad=run(...args);
    assert.equal(bad.status,1);
    assert.ok(JSON.parse(bad.stdout).errors.length);
  }
});

test('shell templates are counted separately and still checked for syntax',t=>{
  const dir=mkdtempSync(join(tmpdir(),'template-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  writeFileSync(join(dir,'SKILL.md'),'---\nname: ordinary\n---\n```sh\necho <name>\n```\n```bash\nif then <id>\n```\n');
  const result=audit({roots:[dir]});
  assert.equal(result.templates,1);
  assert.equal(result.examples,0);
  assert.equal(result.errors.length,1);
  assert.match(result.errors[0],/shell syntax/);
});
