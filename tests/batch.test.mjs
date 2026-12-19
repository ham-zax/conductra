import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { readFileSync, mkdtempSync, symlinkSync, unlinkSync, rmdirSync } from 'node:fs';
import { checkBatch, checkDispatch, reviewPaths } from '../scripts/check-batch.mjs';

const example = readFileSync(new URL('../references/example.md', import.meta.url), 'utf8');
const batch = () => JSON.parse(example.split('```json')[1].split('```')[0]);

test('documented split reserves only open work', () => {
  assert.deepEqual(checkBatch(batch()), ['parser', 'guide']);
});
for (const [name, patch, error] of [
  ['directory overlap', {writes:['src/parser/data.js']}, /Overlapping/],
  ['ancestor', {writes:['src']}, /Overlapping/],
  ['route', {route:'PARSE'}, /Shared Dot/],
  ['path escape', {writes:['../src']}, /Invalid path/],
  ['missing prerequisite', {needs:['missing']}, /Unknown/],
  ['duplicate', {id:'parser'}, /Duplicate/],
  ['cycle', {state:'planned',needs:['guide']}, /cycle/]
]) {
  test(name, () => {
    const b = batch();
    Object.assign(b.tasks[1], patch);
    assert.throws(() => checkBatch(b), error);
  });
}
test('a sleeping supervisor retains its route and blocks verification until acceptance', () => {
  const b = batch();
  const [parser, guide, verify] = b.tasks;
  parser.state = 'waiting';
  guide.route = parser.route;
  assert.throws(() => checkBatch(b), /Shared Dot/);
  delete guide.route;
  verify.state = 'ready';
  for (const state of ['waiting','review','cancelled']) {
    parser.state = state;
    assert.throws(() => checkBatch(b), /needs acceptance/);
  }
  parser.state = 'accepted';
  guide.writes = ['src/parser-extra'];
  assert.deepEqual(checkBatch(b), ['guide','verify']);
  guide.exclusive = ['local-heavy'];
  assert.throws(() => checkBatch(b), /Resource conflict/);
});

test('CLI validates stdin through a linked skill directory', () => {
  const dir = mkdtempSync(tmpdir() + '/skill-check-');
  const link = dir + '/skill';
  symlinkSync(fileURLToPath(new URL('../', import.meta.url)), link);
  try {
    const run = input => spawnSync(process.execPath, [link + '/scripts/check-batch.mjs'],
      {input: JSON.stringify(input), encoding:'utf8'});
    const result = run(batch());
    assert.equal(result.status, 0);
    assert.deepEqual(JSON.parse(result.stdout).reserved, ['parser','guide']);
    const invalid = run({});
    assert.equal(invalid.status, 1);
    assert.match(invalid.stderr, /tasks array/);
  } finally {
    unlinkSync(link);
    rmdirSync(dir);
  }
});

test('review holds both reservations, accepted and settled cancellation release them', () => {
  const b = batch();
  const [a, other] = b.tasks;
  a.state = 'review';
  other.writes = ['src/parser/'];
  assert.throws(() => checkBatch(b), /Overlapping/);
  other.route = a.route;
  assert.throws(() => checkBatch(b), /Shared Dot/);
  const warnings = [];
  for (a.state of ['accepted','cancelled']) assert.deepEqual(checkDispatch(b,w=>warnings.push(w)), ['guide']);
  assert.deepEqual(warnings,['verify needs cancelled task parser']);
});

test('stable reads within a checkout and shared resources across worktrees', () => {
  const b = batch();
  const [a, other] = b.tasks;
  other.reads = ['src/parser/index.js'];
  assert.throws(() => checkBatch(b), /Unstable read/);
  other.checkout = 'isolated';
  checkBatch(b);
  other.writes = ['src/parser/'];
  const warnings = [];
  checkBatch(b, message => warnings.push(message));
  assert.equal(warnings.length, 1);
  a.exclusive = other.exclusive = ['local-heavy'];
  assert.throws(() => checkBatch(b), /Resource conflict/);
  assert.throws(() => checkBatch(null), /nonempty tasks/);
  other.reads = ['../secret'];
  assert.throws(() => checkBatch(b), /Invalid path/);
});

test('orphaned plans warn, live dependents fail and settled cancellations stay quiet', () => {
  const b = batch(), warnings = [];
  b.tasks[0].state = 'cancelled';
  const run = () => checkBatch(b, message => warnings.push(message));
  assert.deepEqual(run(), ['guide']);
  assert.deepEqual(warnings, ['verify needs cancelled task parser']);
  b.tasks[2].state = 'ready';
  assert.throws(run, /needs acceptance/);
  b.tasks[2].state = 'cancelled';
  run();
  assert.equal(warnings.length,1);
});

test('dispatch requires delegated scope, limits, check and escalation owner', () => {
  assert.deepEqual(checkDispatch(batch()), ['parser', 'guide']);
  for (const override of [{tier:2}, {tier:3}, {check:''}, {limits:''}, {scope:''}, {escalateTo:'parser-supervisor'}]) {
    const b = batch();
    Object.assign(b.tasks[0].envelope, override);
    assert.throws(() => checkDispatch(b), /envelope: parser/);
  }
  const legacy = batch();
  delete legacy.tasks[1].envelope;
  assert.throws(() => checkDispatch(legacy), /envelope: guide/);
  assert.deepEqual(checkBatch(legacy), ['parser','guide']);
});

test('scope review rejects leaks and keeps in-scope changes pending a decision', () => {
  const b = batch();
  const ok = ['src/parser/cli.js','tests/parser/regression.js'];
  assert.equal(reviewPaths(b,'parser',ok).requiresDirectorReview, true);
  for (const path of ['src/parser-extra/cli.js','engine/a.js','docs/setup.md']) {
    assert.throws(() => reviewPaths(b,'parser',[...ok,path]), /Outside approved/);
  }
  assert.throws(() => reviewPaths(b,'verify',ok), /No open/);
});

test('imported path review refuses noncanonical or missing paths',()=>{
  for (const paths of [null,{},'src/parser',[null],['src/parser/../neighbor'],['src/parser//x'],
    ['src/parser/./x'],['src/parser/'],['src/parser/a\0b'],['src/parser/..\\x']]) {
    assert.throws(()=>reviewPaths(batch(),'parser',paths),/Invalid/);
  }
  assert.equal(reviewPaths(batch(),'parser',['src/parser/a [1].js']).requiresDirectorReview,true);
});

test('dispatch CLI requires envelopes and rejects unknown arguments',()=>{
  const file=fileURLToPath(new URL('../scripts/check-batch.mjs',import.meta.url));
  const input=batch();
  const run=(...args)=>spawnSync(process.execPath,[file,...args],{encoding:'utf8',input:JSON.stringify(input)});
  assert.deepEqual(JSON.parse(run('--dispatch').stdout).reserved,['parser','guide']);
  delete input.tasks[0].envelope;
  assert.match(run('--dispatch').stderr,/envelope/);
  for (const args of [['--bad'],['--dispatch','extra'],['--review']]) {
    const result=run(...args);
    assert.equal(result.status,1);
    assert.match(result.stderr,/Expected --dispatch/);
  }
});
