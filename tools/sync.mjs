// Node 22+ · yalnız bu projenin GitHub hedefiyle çalışır.
import {spawnSync} from 'node:child_process';
import {existsSync, mkdtempSync, renameSync, rmSync} from 'node:fs';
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
 return git('status','--porcelain','--untracked-files=normal')==='' &&
 !['MERGE_HEAD','CHERRY_PICK_HEAD','REVERT_HEAD','rebase-merge','rebase-apply','BISECT_LOG'].some(k=>existsSync(resolve(root,git('rev-parse','--git-path',k))));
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
 for(const file of ['verify','preview','smoke'])run(process.execPath,['tools/'+file+'.mjs']);
 check(clean(),'Test veya derleme dosyaları değiştirdi. git status ile inceleyip yeni commit oluştur.');
}
function push(branch,sha){
 check(verifyLocal()===branch&&git('rev-parse','HEAD')===sha&&clean(),'Test sırasında dal veya dosyalar değişti. Gönderim durdu.');
 net('push','--set-upstream','origin','refs/heads/'+branch+':refs/heads/'+branch);
 console.log('Gönderildi',branch,sha.slice(0,8));
}
function sync(branch,init=false){
 check(verifyLocal()===branch,'Çalışılan dal değişti. İzleme durdu.');
 if(!clean()){console.log('Yerel dosyalar değişmiş, işlem yapılmadı.');return}
 const remote='refs/remotes/origin/'+branch,head=git('rev-parse','HEAD');
 const found=net('ls-remote','--heads','origin','refs/heads/'+branch);
 if(!found){
  check(init,'Uzaktaki dal bulunamadı. Yeni dal için init kullan.');
  if(branch==='main')check(!net('ls-remote','--heads','origin'),'Uzakta farklı bir dal var. Önce geçmişi incele.');
  else{
   net('fetch','--no-tags','origin','refs/heads/main:refs/remotes/origin/main');
   git('merge-base','--is-ancestor','origin/main',head);
  }
  test();return push(branch,head);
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
 if(behind){git('merge','--ff-only',remote);console.log('Alındı',branch,git('rev-parse','--short','HEAD'))}
 if(ahead){test();push(branch,head)}
 if(init)git('branch','--set-upstream-to=origin/'+branch,branch);
}
async function main(){
 if(!['restore','init','sync','watch','pages','status'].includes(mode)){
  console.log('node tools/sync.mjs restore | status | init | sync | watch | pages');return;
 }
 if(mode==='restore'||mode==='init')restore();
 const branch=verifyLocal();
 if(mode==='restore'||mode==='status'){console.log(url,git('status','-sb'));return}
 identity();
 if(mode==='init'){
  check(clean(),'Önce yerel değişiklikleri incele. Otomatik commit oluşturulmaz.');
  test();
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
   gh('api','--method','POST',api,'-f','source[branch]=main','-f','source[path]=/');
  }
  const p=JSON.parse(gh('api',api));
  check(p.source?.branch==='main'&&p.source?.path==='/','Var olan Pages ayarı farklı. Değiştirilmedi.');
  console.log('GitHub Pages',p.html_url,p.status||'durum bekleniyor');return;
 }
 do{
  sync(branch,mode==='init');
  if(mode!=='watch')return;
  console.log('60 saniye sonra yeniden denetlenecek. Durdurmak için Ctrl+C.');
  await new Promise(done=>setTimeout(done,60000));
 }while(true);
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
