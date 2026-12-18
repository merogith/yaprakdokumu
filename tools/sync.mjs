// Node 22+ · yalnız bu projenin GitHub hedefiyle çalışır.
import {spawnSync} from 'node:child_process';
import {existsSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,join,resolve} from 'node:path';

const root=dirname(dirname(fileURLToPath(import.meta.url)));
const repo='merogith/yaprakdokumu';
const url='https://github.com/'+repo+'.git';
const bundle=join(root,'..','yaprakdokumu.bundle');
const first='d210d2aa5528215d6c6a35b74dace158f59a5ecb';
const mode=process.argv[2]||'help';
const env={...process.env,GIT_TERMINAL_PROMPT:'0',GH_PROMPT_DISABLED:'1',GH_HOST:'github.com'};
function run(command,args,optional=false,cwd=root) {
 const result=spawnSync(command,args,{cwd,encoding:'utf8',env,timeout:120000,windowsHide:true,maxBuffer:4*1024*1024});
 if(result.error)throw Error(command+' çalışmadı. '+result.error.message);
 if(result.status!==0&&!optional)throw Error((result.stderr||result.stdout||command+' hata verdi').trim());
 return {ok:result.status===0,out:result.stdout.trim(),err:result.stderr.trim(),code:result.status};
}
const git=(...args)=>run('git',args).out;
const gh=(...args)=>run('gh',args).out;
function check(ok,msg){if(!ok)throw Error(msg)}
// Yalnız komut başına GitHub CLI kimliğini kullan. Genel Git ayarlarını değiştirme.
const net=(...args)=>git('-c','credential.helper=','-c','credential.helper=!gh auth git-credential',...args);
function restore(){
 if(existsSync(join(root,'.git')))return;
 check(existsSync(bundle),'Git klasörü yok. ZIP içindeki yaprakdokumu.bundle dosyasını proje klasörünün bir üstüne koy.');
 const tmp=mkdtempSync(join(dirname(root),'.git-devir-'));
 try{
  run('git',['clone','--quiet','-b','main','--',bundle,tmp]);
  run('git',['merge-base','--is-ancestor',first,'HEAD'],false,tmp);
  run('git',['remote','remove','origin'],false,tmp);
  run('git',['remote','add','origin',url],false,tmp);
  renameSync(join(tmp,'.git'),join(root,'.git'));
  console.log('Git geçmişi geri alındı. Mevcut çalışma dosyalarına dokunulmadı.');
 }finally{rmSync(tmp,{recursive:true,force:true})}
}
function verifyLocal(){
 check(existsSync(join(root,'.git')),'Önce node tools/sync.mjs restore çalıştır.');
 check(resolve(git('rev-parse','--show-toplevel'))===resolve(root),'Beklenmeyen Git kökü.');
 git('merge-base','--is-ancestor',first,'HEAD');
 for(const args of [[],['--push']]){
  check(git('remote','get-url',...args,'--all','origin')===url,'origin hedefi '+url+' olmalı. Ayarlar değiştirilmedi.');
 }
 const b=git('symbolic-ref','--short','HEAD');
 check(b==='main'||b.startsWith('codex/'),'Yalnız main veya codex/ ile başlayan dallar desteklenir.');
 return b;
}
function clean(){
 const dir=git('rev-parse','--absolute-git-dir');
 return git('status','--porcelain','--untracked-files=normal')==='' &&
 !['MERGE_HEAD','CHERRY_PICK_HEAD','REVERT_HEAD','rebase-merge','rebase-apply','BISECT_LOG','sequencer','index.lock'].some(k=>existsSync(join(dir,k)));
}
const lockPath=()=>join(git('rev-parse','--absolute-git-dir'),'sofra-watch.lock');
function activeWatcher(path){
 if(!existsSync(path))return null;
 const info=JSON.parse(readFileSync(path,'utf8'));
 check(Number.isSafeInteger(info.pid)&&info.pid>0,'İzleyici kilidini denetle: '+path);
 try{process.kill(info.pid,0);return info}
 catch(err){if(err.code==='ESRCH')return null;throw err}
}
function watcherStatus(stop){
 const path=lockPath(),info=activeWatcher(path);
 if(!info){console.log('Çalışan izleyici yok.');return}
 console.log('İzleyici',info.branch,'PID',info.pid,'başlangıç',info.started);
 if(stop){
  writeFileSync(path+'.stop',String(info.pid));
  console.log('İzleyici bir sonraki kontrolden önce duracak.');
 }
}
function lockWatcher(branch){
 const path=lockPath();
 const owner=JSON.stringify({pid:process.pid,branch,started:new Date().toISOString()});
 const acquire=()=>writeFileSync(path,owner,{flag:'wx'});
 try{acquire()}catch(e){
  if(e.code!=='EEXIST')throw e;
  const active=activeWatcher(path);
  check(!active,'Bu kopyada izleyici zaten açık. PID '+active?.pid);
  rmSync(path);acquire();
 }
 process.on('exit',()=>{
  if(existsSync(path)&&readFileSync(path,'utf8')===owner){
   rmSync(path+'.stop',{force:true});rmSync(path);
  }
 });
 process.once('SIGINT',()=>process.exit(0));
 process.once('SIGTERM',()=>process.exit(0));
 console.log('İzleyici başladı.',branch,'PID',process.pid);
 return ()=>readFileSync(path,'utf8')===owner&&
  !(existsSync(path+'.stop')&&readFileSync(path+'.stop','utf8')===String(process.pid));
}
function identity(){
 const who=gh('api','user','--jq','.login');
 check(who.toLowerCase()==='merogith','GitHub hesabı '+who+'. Beklenen hesap merogith. Hesap otomatik değiştirilmedi.');
}
function checkRemote(create=false){
 const args=['api','repos/'+repo];
 let r=run('gh',args,true);
 if(!r.ok&&create&&/HTTP 404|Not Found/i.test(r.err+' '+r.out)){
  console.log('Boş ve herkese açık GitHub oyun deposu oluşturuluyor.');
  gh('repo','create',repo,'--public','--description','Çarşamba Sofrası · Yaprak Dökümü izleme kulübü');
  r=run('gh',args);
 }
 check(r.ok,r.err||'Depo okunamadı. Erişim iznini kontrol et.');
 const remote=JSON.parse(r.out);
 check(remote.full_name.toLowerCase()===repo&&remote.permissions?.push,'Doğru depo için yazma erişimi bulunamadı.');
 return remote;
}
function test(){
 const head=git('rev-parse','HEAD');
 for(const file of ['verify','preview','smoke'])run(process.execPath,['tools/'+file+'.mjs','--check']);
 check(head===git('rev-parse','HEAD')&&clean(),'Test sırasında commit veya dosyalar değişti. git status ile incele.');
 return head;
}
function push(branch,sha){
 check(verifyLocal()===branch&&git('rev-parse','HEAD')===sha&&clean(),'Test sırasında dal veya dosyalar değişti. Gönderim durdu.');
 const ref='refs/heads/'+branch;
 net('push','origin',sha+':'+ref);
 const published=net('ls-remote','--heads','origin',ref).split(/\s/)[0];
 check(published===sha,'Gönderimden sonra uzak dal değişti. Yerel ve uzak geçmişi incele.');
 git('branch','--set-upstream-to=origin/'+branch,branch);
 console.log('Gönderildi ve doğrulandı',branch,sha);
}
function sync(branch,tested=null){
 const init=tested!==null;
 check(verifyLocal()===branch,'Çalışılan dal değişti. İzleme durdu.');
 const remote='refs/remotes/origin/'+branch,head=git('rev-parse','HEAD');
 check(!init||tested===head,'Kurulum sırasında commit değişti. Yeniden denetle.');
 const found=net('ls-remote','--heads','origin','refs/heads/'+branch);
 if(!clean()){
  if(found)net('fetch','--no-tags','origin','refs/heads/'+branch+':'+remote);
  console.log('Yerel değişiklikler korunuyor. Birleştirme ve gönderim bekliyor.');return;
 }
 if(!found){
  check(init,'Uzaktaki dal bulunamadı. Yeni dal için init kullan.');
  if(branch==='main')check(!net('ls-remote','--heads','origin'),'Uzakta farklı bir dal var. Önce geçmişi incele.');
  else{
   net('fetch','--no-tags','origin','refs/heads/main:refs/remotes/origin/main');
   git('merge-base','--is-ancestor','origin/main',head);
  }
  return push(branch,head);
 }
 if(found.split(/\s/)[0]===head){
  if(!run('git',['rev-parse','--verify',remote],true).ok||git('rev-parse',remote)!==head)net('fetch','--no-tags','origin','refs/heads/'+branch+':'+remote);
  if(init)git('branch','--set-upstream-to=origin/'+branch,branch);
  console.log('Eşit',branch,head.slice(0,8));return;
 }
 net('fetch','--no-tags','origin','refs/heads/'+branch+':'+remote);
 const [ahead,behind]=git('rev-list','--left-right','--count',head+'...'+remote).split(/\s+/).map(Number);
 check(!ahead||!behind,'İki tarafta farklı commit var. Otomatik birleştirme yapılmadı. git log --oneline --graph --all ile incele.');
 check(verifyLocal()===branch&&clean()&&git('rev-parse','HEAD')===head,'Yerel çalışma değişti. Eşitleme durdu.');
 if(behind){git('merge','--ff-only','--no-overwrite-ignore',remote);console.log('Alındı',branch,git('rev-parse','--short','HEAD'))}
 if(ahead){if(!init)test();push(branch,head)}
 if(init)git('branch','--set-upstream-to=origin/'+branch,branch);
}
async function main(){
 if(!['restore','init','sync','watch','stop','pages','status'].includes(mode)){
  console.log('node tools/sync.mjs restore | status | init | sync | watch | stop | pages');return;
 }
 if(mode==='restore'||mode==='init')restore();
 const branch=verifyLocal();
 if(mode==='restore'||mode==='status'||mode==='stop'){
  console.log(url,git('status','-sb'));watcherStatus(mode==='stop');return;
 }
 if(mode==='watch'){
  const running=lockWatcher(branch);
  while(running()){
   console.log(new Date().toISOString(),branch,'denetleniyor');
   try{identity();checkRemote();sync(branch)}
   catch(err){
    if(!/could not resolve|failed to connect|error connecting|connection (reset|timed out|refused|was aborted)|connectex: A connection attempt failed|couldn't connect|timeout|timed out|no such host|network is unreachable|TLS handshake|HTTP 50[0234]|EAI_AGAIN|ECONNRESET|ENETUNREACH/i.test(err.message))throw err;
    console.warn('Geçici ağ sorunu. Commit’ler korunuyor.',err.message);
   }
   console.log('60 saniye sonra yeniden denetlenecek. Durdurmak için Ctrl+C.');
   await new Promise(done=>setTimeout(done,60000));
  }
  console.log('İzleyici durdu.');return;
 }
 identity();
 let tested=null;
 if(mode==='init'){
  check(clean(),'Önce yerel değişiklikleri incele. Otomatik commit oluşturulmaz.');
  tested=test();
 }
 const remote=checkRemote(mode==='init');
 if(mode==='pages'){
  check(branch==='main'&&clean()&&remote.visibility==='public','Yayın için herkese açık depo ve temiz main gerekli.');
  test();
  check(net('ls-remote','--heads','origin','refs/heads/main').split(/\s/)[0]===git('rev-parse','HEAD'),'Önce main dalını eşitle.');
  const api='repos/'+repo+'/pages';
  const site=run('gh',['api',api],true);
  if(!site.ok){
   check(/HTTP 404|Not Found/i.test(site.err+' '+site.out),site.err);
   gh('api','--method','POST',api,'-f','build_type=workflow');
   gh('workflow','run','pages.yml','--ref','main','--repo',repo);
  }
  const p=JSON.parse(gh('api',api));
  check(p.build_type==='workflow'&&p.html_url==='https://merogith.github.io/yaprakdokumu/','Var olan Pages ayarı farklı. Değiştirilmedi.');
  check(p.https_enforced,'Pages HTTPS zorunluluğunu kontrol et.');
  console.log('GitHub Pages',p.html_url,'Actions · HTTPS');return;
 }
 sync(branch,tested);
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
