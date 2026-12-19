import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync,mkdirSync,renameSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const cli = fileURLToPath(new URL('../scripts/check-batch.mjs',import.meta.url));
function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(),'conductra-review-'));
  t.after(()=>rmSync(cwd,{recursive:true,force:true}));
  // A pre-commit hook may export a real repository's index and configuration.
  const env = {PATH:process.env.PATH,HOME:cwd,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null'};
  const git = (...args)=>execFileSync('git',args,{cwd,env,encoding:'utf8'}).trim();
  git('init','-q');
  git('config','user.name','Fixture');
  git('config','user.email','fixture@example.invalid');
  const commit = () => {
    git('add','-A');
    git('commit','-qm','fixture','--allow-empty');
    return git('rev-parse','HEAD');
  };
  const file = name=>join(cwd,name);
  mkdirSync(file('src'));
  writeFileSync(file('src/input'),'one');
  writeFileSync(file('neighbor'),'keep');
  const base=commit();
  function run(candidate,{writes=['src'],from=base,expect,args=[],targetPaths,subdir='.'}={}) {
    const task={id:'fix',owner:'lead',state:'review',needs:[],writes,
      envelope:{tier:0,scope:'test',limits:'local',check:'review',escalateTo:'director'}};
    const out=spawnSync(process.execPath,[cli,'--review','fix',from,candidate,...args],
      {cwd:file(subdir),env,encoding:'utf8',input:JSON.stringify({tasks:[task]})});
    if (expect) {
      assert.equal(out.status,1,out.stdout);
      assert.match(out.stderr,expect);
      return;
    }
    assert.equal(out.status,0,out.stderr);
    const review=JSON.parse(out.stdout);
    assert.equal(review.requiresDirectorReview,true);
    if (args.length) {
      assert.equal(review.target,git('rev-parse',args[1]));
      assert.equal(review.mergeBase,git('merge-base',args[1],candidate));
      assert.deepEqual(review.targetPaths,targetPaths ?? review.paths);
    }
    return review.paths;
  }
  return {file,base,run,commit,git};
}

test('real review CLI distinguishes empty writes from read-only work and binds HEAD',t=>{
  const {run,base,commit}=fixture(t);
  run(base,{expect:/Empty candidate/});
  assert.deepEqual(run(base,{writes:[]}),[]);
  const empty=commit();
  run(empty,{expect:/Empty candidate/});
  run(base,{writes:[],expect:/checkout HEAD/});
  run(empty,{from:'abc',expect:/full base/});
});

test('real review CLI checks both sides of renames, deletion and directory boundaries',t=>{
  const {file,run,commit,git}=fixture(t);
  renameSync(file('src/input'),file('src/two\nlines'));
  const rev=commit();
  assert.deepEqual(run(rev),['src/input','src/two\nlines']);
  run(rev,{writes:['src/two\nlines'],expect:/Outside approved paths/});
  run(rev,{writes:[],expect:/Outside approved paths/});
  git('rm','src/two\nlines');
  assert.deepEqual(run(commit()),['src/input']);
  mkdirSync(file('src'));
  renameSync(file('neighbor'),file('src/neighbor'));
  run(commit(),{expect:/Outside approved paths/});
  writeFileSync(file('src-extra'),'extra');
  run(commit(),{expect:/src-extra/});
});

test('real review CLI rejects divergent history',t=>{
  const {base,run,git,commit}=fixture(t);
  const side=commit();
  git('checkout','-q','--detach',base);
  git('rm','src/input');
  run(commit(),{from:side,expect:/merge-base/});
});

for (const mode of ['staged','unstaged','untracked']) {
  test('real review CLI refuses '+mode+' work without changing it',t=>{
    const {file,git,run,commit}=fixture(t);
    writeFileSync(file('src/input'),'two');
    const rev=commit();
    git('config','status.showUntrackedFiles','no');
    writeFileSync(file(mode==='untracked'?'extra':'neighbor'),'pending');
    if (mode==='staged') git('add','neighbor');
    const before=git('status','--porcelain','-uall');
    run(rev,{expect:/Candidate checkout has/});
    assert.equal(git('status','--porcelain','-uall'),before);
  });
}

test('review from a subdirectory always checks repository-relative names', t=>{
  const {file,git,commit,run}=fixture(t);
  git('config','diff.relative','true');
  mkdirSync(file('sub/src'),{recursive:true});
  writeFileSync(file('sub/src/change'),'one');
  const safe=commit();
  assert.deepEqual(run(safe,{subdir:'sub',writes:['sub/src']}),['sub/src/change']);
  writeFileSync(file('neighbor'),'changed');
  const mixed=commit();
  run(mixed,{subdir:'sub',writes:['src'],expect:/neighbor/});
  run(mixed,{subdir:'sub',writes:['sub/src'],expect:/neighbor/});
});

test('target review catches unrelated history inherited from an otherwise valid base',t=>{
  const {file,git,base,commit,run}=fixture(t);
  git('update-ref','refs/remotes/origin/main',base);
  writeFileSync(file('neighbor'),'unpublished');
  const from=commit();
  writeFileSync(file('src/input'),'candidate');
  const head=commit();
  assert.deepEqual(run(head,{from}),['src/input']);
  run(head,{from,args:['--target','origin/main'],expect:/Outside approved paths.*neighbor/});
  run(head,{from,args:['--target',base],expect:/Outside approved paths.*neighbor/});
});

test('target review uses the merge base, excludes target-only changes and retains local checks',t=>{
  const {file,git,base,commit,run}=fixture(t);
  writeFileSync(file('neighbor'),'target only');
  const target=commit();
  git('update-ref','refs/remotes/origin/main',target);
  git('checkout','-q','--detach',base);
  writeFileSync(file('src/input'),'candidate');
  const head=commit();
  const args=['--target','origin/main'];
  assert.deepEqual(run(head,{args,subdir:'src'}),['src/input']);
  assert.deepEqual(run(head,{args:['--target',target]}),['src/input']);
  run(head,{args,from:target,expect:/merge-base/});
  run(head,{args:['--target','origin/missing'],expect:/rev-parse/});
  run(head,{args:['--target','--help'],expect:/rev-parse|Invalid target/});
  run(head,{args:['--target'],expect:/Expected/});
  run(head,{args:['--target',head],expect:/Empty candidate/});
});

test('target review reports the complete inherited scope without changing assigned paths',t=>{
  const {file,base,commit,run}=fixture(t);
  writeFileSync(file('src/extra'),'inherited');
  const from=commit();
  writeFileSync(file('src/input'),'candidate');
  const head=commit();
  assert.deepEqual(run(head,{from,args:['--target',base],targetPaths:['src/extra','src/input']}),['src/input']);
});

test('target review refuses ambiguous merge bases instead of choosing one',t=>{
  const {file,base,git,commit,run}=fixture(t);
  writeFileSync(file('src/input'),'left');
  const left=commit();
  git('checkout','-q','--detach',base);
  writeFileSync(file('src/input'),'right');
  const right=commit();
  const merge=(a,b)=>git('commit-tree',a+'^{tree}','-p',a,'-p',b,'-m','merge');
  const target=merge(left,right);
  const head=merge(right,left);
  git('checkout','-q','--detach',head);
  run(head,{args:['--target',target],expect:/Multiple merge bases/});
});
