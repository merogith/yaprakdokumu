// Gerçek iki Git kopyası ve yerel, boş ağ erişimli bir Git sunucusu.
// --import yalnızca alt süreçlerde GitHub uçlarını ve dakikalık beklemeyi değiştirir.
import assert from 'node:assert/strict';
import cp, {execFileSync, fork} from 'node:child_process';
import {syncBuiltinESMExports} from 'node:module';
import {copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {once} from 'node:events';

const here=fileURLToPath(import.meta.url);
const target='https://github.com/merogith/yaprakdokumu.git';
if(process.env.SOFRA_TEST_REMOTE){
 const original=cp.spawnSync;
 cp.spawnSync=(file,args,opts)=>{
  if(file==='gh'){
   if(existsSync('offline')&&readFileSync('offline','utf8')==='windows'){
    return {status:1,stdout:'',stderr:'dial tcp: connectex: A connection attempt failed because the connected party did not properly respond after a period of time'};
   }
   const endpoint=args[1];
   assert.equal(args[0],'api');
   assert(['user','repos/merogith/yaprakdokumu'].includes(endpoint));
   const stdout=endpoint==='user'?'merogith':JSON.stringify({full_name:'merogith/yaprakdokumu',permissions:{push:true}});
   return {status:0,stdout,stderr:''};
  }
  if(file==='git'&&args.some(a=>['ls-remote','fetch','push'].includes(a))){
   if(existsSync('offline'))return {status:128,stdout:'',stderr:'fatal: Could not resolve host: github.com'};
   args=['-c','url.'+process.env.SOFRA_TEST_REMOTE+'.insteadOf='+target,...args];
  }
  return original(file,args,opts);
 };
 syncBuiltinESMExports();
 const timer=globalThis.setTimeout;
 globalThis.setTimeout=(callback,ms,...args)=>{
  if(ms!==60000)return timer(callback,ms,...args);
  process.send('tick');
  process.once('message',cmd=>cmd==='stop'?process.exit(0):callback());
 };
}else{
 const temp=mkdtempSync(join(tmpdir(),'sofra-sync-'));
 const remote=join(temp,'sunucu.git'),local=join(temp,'masa'),other=join(temp,'ikinci');
 const repo=dirname(dirname(here));
 const env={...process.env,GIT_ALLOW_PROTOCOL:'file',GIT_TERMINAL_PROMPT:'0',GIT_CONFIG_NOSYSTEM:'1',
  GIT_CONFIG_GLOBAL:process.platform==='win32'?'NUL':'/dev/null',GIT_AUTHOR_NAME:'Test',GIT_COMMITTER_NAME:'Test',
  GIT_AUTHOR_EMAIL:'test@example.invalid',GIT_COMMITTER_EMAIL:'test@example.invalid'};
 const git=(cwd,...args)=>execFileSync('git',args,{cwd,env,encoding:'utf8'}).trim();
 const head=dir=>git(dir,'rev-parse','HEAD');
 const commit=(dir,file,value)=>{
  writeFileSync(join(dir,file),value);
  git(dir,'add','--',file);
  git(dir,'commit','-qm',file);
 };
 const workers=[];
 function start(cwd=local){
  const p=fork('tools/sync.mjs',['watch'],{cwd,execArgv:['--import',import.meta.url],
   env:{...env,SOFRA_TEST_REMOTE:remote.replaceAll('\\','/')},silent:true,timeout:process.platform==='win32'?300000:90000});
  workers.push(p);
  p.log='';
  for(const s of [p.stdout,p.stderr])s.on('data',d=>p.log+=d.toString());
  return p;
 }
 async function wait(p){
  return new Promise(resolve=>{
   const done=state=>{p.off('message',onTick);p.off('close',onEnd);resolve(state)};
   const onTick=()=>done('tick'),onEnd=code=>done(code);
   p.once('message',onTick);p.once('close',onEnd);
  });
 }
 async function step(p,cmd='next'){
  const ready=wait(p);p.send(cmd);return ready;
 }
 try{
  git(temp,'clone','-q','--no-hardlinks','--single-branch','--branch','main',repo,local);
  copyFileSync(join(repo,'tools','sync.mjs'),join(local,'tools','sync.mjs'));
  git(local,'add','--','tools/sync.mjs');
  git(local,'commit','-qm','test','--allow-empty');
  git(temp,'clone','-q','--bare','--no-hardlinks',local,remote);
  git(local,'remote','set-url','origin',target);
  git(temp,'clone','-q','--no-hardlinks',remote,other);
  const a=start();
  assert.equal(await wait(a),'tick',a.log);
  const b=start();
  assert.equal(await wait(b),1,'Aynı kopyada ikinci izleyici çalıştı. '+b.log);
  const status=execFileSync(process.execPath,['tools/sync.mjs','status'],{cwd:local,encoding:'utf8',env});
  assert(status.includes(String(a.pid)),'Durum komutu çalışan izleyiciyi göstermedi.');
  console.log('Tek izleyici doğrulandı.');
  commit(other,'uzak.txt','uzak');git(other,'push','-q','origin','main');
  const before=head(local);
  writeFileSync(join(local,'taslak.txt'),'kayıt dışı');
  assert.equal(await step(a),'tick',a.log);
  assert.equal(head(local),before);
  assert.equal(readFileSync(join(local,'taslak.txt'),'utf8'),'kayıt dışı');
  rmSync(join(local,'taslak.txt'));
  assert.equal(await step(a),'tick',a.log);
  assert.equal(head(local),head(remote));
  console.log('Yerel taslak korundu, ardından hızlı ileri alındı.');
  commit(local,'yerel.txt','yerel');
  const saved=head(local),published=head(remote);
  writeFileSync(join(local,'.git','info','exclude'),'/offline\n');
  writeFileSync(join(local,'offline'),'');
  assert.equal(await step(a),'tick','Ağ kesilince izleyici durdu. '+a.log);
  writeFileSync(join(local,'offline'),'windows');
  assert.equal(await step(a),'tick','Windows zaman aşımında izleyici durdu. '+a.log);
  assert.equal(head(remote),published);assert.equal(head(local),saved);
  rmSync(join(local,'offline'));
  assert.equal(await step(a),'tick',a.log);
  assert.equal(head(remote),saved);
  console.log('Bağlantı dönünce yerel commit test edilip gönderildi.');
  git(other,'pull','--ff-only','-q','origin','main');commit(other,'ayri.txt','diğer');git(other,'push','-q','origin','main');
  commit(local,'ayri.txt','burada');
  const diff=[head(local),head(remote)];
  assert.equal(await step(a),1,a.log);
  assert.deepEqual([head(local),head(remote)],diff);
  console.log('Ayrışmada iki uç korunarak izleme durdu.');
  const c=start();
  assert.equal(await wait(c),1,c.log);
  assert.match(c.log,/farklı commit|ayrış/i);
  const broken=join(temp,'eski');
  git(temp,'clone','-q','--no-hardlinks',remote,broken);
  git(broken,'remote','set-url','origin',target);
  commit(broken,'index.html','güncel olmayan çıktı');
  const d=start(broken);
  assert.equal(await wait(d),1,d.log);
  assert.equal(head(remote),diff[1]);
  assert.equal(git(broken,'status','--porcelain'),'','Test çalışma dosyasını değiştirdi.');
  console.log('Eski derleme gönderilmedi ve yerel dosyaya dokunulmadı.');
  git(other,'remote','set-url','origin',target);
  const e=start(other);
  assert.equal(await wait(e),'tick',e.log);
  execFileSync(process.execPath,['tools/sync.mjs','stop'],{cwd:other,env});
  assert.equal(await step(e),0,e.log);
  assert(!existsSync(join(other,'.git','sofra-watch.lock')));
  console.log('Durdurma isteği kilidi serbest bıraktı.');
 }finally{
  for(const p of workers)if(p.connected){
   const closed=once(p,'close');p.send('stop');await closed;
  }
  rmSync(temp,{recursive:true,force:true,maxRetries:3});
 }
}
