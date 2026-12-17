// Hikâye ve sofra aynı sayfada, ayrı kayıtlarla çalışır.
function startStoryRoutes(){
 const root=$('#dizi'),table=$('main'),dialog=$('dialog'),book=data.story,game=storyModel(book);
 const key='yd.hikaye.1',modeKey='yd.oyun',directions={B:'Bir arada tut',G:'Gerçeği ara',Y:'Kendi yolunu çiz'};
 const seasons=['Köşkün kapısı','Sırların bedeli','İkinci şans','Kırılan bağlar','Son buluşma'];
 const symbols={B:'heart',G:'book',Y:'leaf'};
 const stat=(p,value)=>'<span class="yd-stat yd-'+p+'">'+icon(symbols[p])+game.names[p]+' <b>'+value+'</b></span>';
 const targets=(id,k)=>book.filter(w=>w.requires?.[0]===id&&w.requires[1]===k);
 const link=(e)=>'<a class="yd-source" href="'+e.source+'" target="_blank" rel="noopener noreferrer">Kanal D · '+e.id+'. bölüm ↗</a>';
 let run={picks:[],view:'choose'},trial=null,ready=false,loaded=false,blocked=false,warning='',stored=null;
 function load(){
  loaded=true;
  try{
   stored=localStorage.getItem(key);
   if(stored===null)return;
   const obj=JSON.parse(stored);
   if(obj.version!==1)throw Error();
   game.replay(obj.picks);
   if(!(obj.view==='choose'&&obj.picks.length<book.length||
        obj.view==='reply'&&obj.picks.length>0||obj.view==='final'&&obj.picks.length===book.length))throw Error();
   run={picks:obj.picks,view:obj.view};
  }catch{
   try{
    if(stored===null)throw Error();
    localStorage.setItem(key+'.backup.'+Date.now(),stored);
    warning='Eski kayıt okunamadı ve yedeklendi.';
   }catch{blocked=true;warning='Önceki kayıt korunuyor. Bu oturum kaydedilmiyor.'}
  }
 }
 function update(picks,view){
  game.replay(picks);
  run={picks,view};
  if(blocked)return;
  try{
   if(localStorage.getItem(key)!==stored){
    blocked=true;warning='Başka bir sekme ilerledi. Kaydı yüklemek için sayfayı yenile.';return;
   }
   const raw=JSON.stringify({version:1,picks,view});
   localStorage.setItem(key,raw);stored=raw;warning='';
  }catch{warning='Kayıt yapılamadı. Bu sekmeyi açık tut.'}
 }
 function route(){
  const hash=location.hash;
  let story=hash==='#hikaye';
  try{
   if(!hash)story=localStorage.getItem(modeKey)==='hikaye';
   else localStorage.setItem(modeKey,story?'hikaye':'sofra');
  }catch{}
  if(dialog.open)dialog.close();
  table.hidden=story;root.hidden=!story;
  document.title=story?'Yaprak Dökümü · Çarşamba Sofrası':'Çarşamba Sofrası · Yaprak Dökümü izleme kulübü';
  document.querySelector('dialog .confirm').textContent=story?'Hikâyeye dön':'Sofraya dön';
  if(story){
   if(!loaded)load();
   draw(false);
  }else{
   trial=null;
   if(!ready){ready=true;restore()}
  }
  window.scrollTo(0,0);
 }
 function page(){
  const view=trial?(trial.pick===null?'choose':'reply'):run.view;
  const index=trial?trial.i:run.picks.length-(view==='choose'?0:1);
  const e=book[index],before=run.picks.slice(0,index);
  return {e,index,before,view,answer:trial?trial.pick:run.picks[index]};
 }
 function go(task,id){
  const {e,index,view,before}=page();
  switch(task){
   case 'choose':
    if(view!=='choose'||!e.options[id]||id===2&&!game.available(e,before))return;
    if(trial)trial.pick=id;else update([...before,id],'reply');break;
   case 'undo':
    if(view!=='reply')return;
    if(trial)trial.pick=null;else update(before,'choose');break;
   case 'next':
    if(trial||view!=='reply')return;
    update(run.picks,index===book.length-1?'final':'choose');break;
   case 'return':
    if(trial?.fromTable){location.hash='sofra';return}
    trial=null;break;
   case 'play':
    if(!book[id])return;
    dialog.close();trial={i:id,pick:null};break;
   case 'map':return map(e.season);
   case 'info':return info(e,before);
   case 'restart':
    if(view!=='final')return;
    popup('<h2>Başa dönülsün mü?</h2><p>174 bölümdeki kararlarının yerine yeni bir hikâye başlayacak. Çarşamba Sofrası kaydın korunur.</p><button class="yd-restart" data-yd="reset">Yeni hikâyeyi başlat</button>');return;
   case 'reset':
    if(view!=='final')return;
    dialog.close();update([],'choose');break;
   default:return;
  }
  draw(true);
 }
 function map(season){
  const {index}=page();
  popup('<h2>Aile defteri</h2><p>'+run.picks.length+' / 174 karar · '+game.replay(run.picks).special+' özel yol</p>'+
   '<small>Bir numaraya dokunarak o bölümü tek başına oyna. Serbest oyundaki seçimler ana hikâyeni değiştirmez. İleriki bölümler dizideki gelişmeleri açıklar.</small>'+
   game.seasons.map((rows,i)=>'<details '+(i+1===season?'open':'')+'><summary>'+(i+1)+'. sezon · '+seasons[i]+'</summary>'+
    '<div class="yd-grid">'+rows.map(w=>{
     const done=w.id<=run.picks.length;
     return '<button data-yd="play" data-i="'+(w.id-1)+'" class="'+(done?'yd-done':'')+'" '+(index+1===w.id?'aria-current="step"':'')+' aria-label="'+w.id+'. bölümü oyna'+(done?' · tamamlandı':'')+'">'+w.id+'</button>';
    }).join('')+'</div>'+
    rows.filter(w=>w.id<=run.picks.length).map(w=>{
     const o=w.options[run.picks[w.id-1]];
     return '<details class="yd-note"><summary>'+w.id+' · '+w.title+'</summary><b>'+w.role+' · '+o.action+'</b><p>'+o.result+'</p>'+link(w)+'</details>';
    }).join('')+'</details>').join(''));
 }
 function info(e,before){
  const last=game.replay(before).roles.get(e.role),prev=book[last];
  let past='';
  if(prev){
   const o=prev.options[before[last]];
   past='<h3>'+prev.id+'. bölümde '+e.role+' · '+prev.title+'</h3><b>'+o.action+'</b><p>'+o.result+'</p>';
  }
  popup('<h2>Hikâye nasıl oynanır?</h2><p>Her bölümde bir karakterin yerine geç. Bir karar ver, sonucunu oku. Bazı seçimler ileride üçüncü bir seçenek açar.</p>'+
   game.tracks.map(path=>'<p>'+stat(path,'')+' · '+directions[path]+'</p>').join('')+
   '<p>En çok seçtiğin yol, 174. bölümün ardından okuyacağın oyun sonunu belirler. Eşitlikte bu yollardan en son seçtiğin kazanır. Aile defterinden eski kararlarını görebilir ve istediğin bölümü ayrıca deneyebilirsin.</p>'+
   '<h3>'+e.id+'. bölüm · '+e.role+' ve '+e.other+'</h3><p>Her bölüm dizinin kendi akışından başlar. Kararlar ve sonuçları oyuna ait. Sonraki bölümlerde dizideki asıl olayları göreceksin.</p>'+link(e)+
   (e.id===174?'<p>Final tanıtımı sonucu açıklamaz. Ek olaylar arşivdeki final incelemesi ve Kanal D galerilerinden derlendi.</p>'+gallery():'')+
   past+'<p><small>18+ · Bağımsız hayran oyunu. Şiddet ve kayıp temaları içerir. Kaynakları açmak için internet gerekir.</small></p>');
 }
 function gallery(){
  return '<a class="yd-source" href="https://www.kanald.com.tr/yaprakdokumu/foto-galeri/son-yaprak-ali-riza-bey" target="_blank" rel="noopener noreferrer">Son yaprak ↗</a> · <a class="yd-source" href="https://www.kanald.com.tr/yaprakdokumu/foto-galeri/basladigi-yerde-biten-yaprak-dokumu" target="_blank" rel="noopener noreferrer">Son yolculuk ↗</a>';
 }
 function echo(e,before){
  if(!e.requires)return '';
  const [id,k]=e.requires,actual=before[id-1],prev=book[id-1];
  const open=actual===k;
  return '<div class="yd-echo '+(open?'yd-on':'')+'">'+icon('leaf')+'<span><b>'+id+'. bölüm · '+prev.title+'</b><br>'+
   (open?'“'+prev.options[k].action+'” seçimin yeni bir yol açtı.':'Özel yol için gereken karar · '+prev.options[k].action)+'</span></div>';
 }
 function draw(moved){
  const {e,index,before,view,answer}=page(),state=game.replay(run.picks);
  const end=view==='final',reply=view==='reply',rows=game.seasons[e.season-1];
  const finish=game.endings[state.ending],o=e.options[answer];
  const n=e.id-rows[0].id+1,done=n-(view==='choose'?1:0);
  const unlocked=game.available(e,before),art=end?6:e.season;
  const back=trial?.fromTable?'Sofraya dön':'Hikâyeme dön';
  const aria='aria-label="Aile defteri ve 174 bölüm"';
  const step=(title,task)=>'<button class="yd-next" data-yd="'+task+'">'+title+icon('next')+'</button>';
  const small=(title,task)=>'<button class="yd-text" data-yd="'+task+'">'+title+'</button>';
  const role='<div class="yd-role"><span class="yd-seal" aria-hidden="true">'+e.role.split(' ').map(x=>x[0]).join('')+'</span>'+
   '<div><small>'+(reply?'Kararın':'Rolün')+'</small><strong>'+e.role+'</strong></div></div>';
  let body='';
  if(end){
   body='<div class="yd-kicker">Senin sonun · '+game.names[state.ending]+'</div><h2>'+finish[0]+'</h2>'+
    '<p class="yd-copy">'+finish[1]+'</p><div class="yd-summary">'+state.special+' özel yol · 174 karar · 5 sezon</div>'+
    step('Kararlarımı gör','map')+small('Yeni hikâye','restart');
  }else if(reply){
   const later=targets(e.id,answer);
   const closing=e.id===rows.at(-1).id;
   const call=closing?(e.id===book.length?'Oyun sonunu gör':(e.season+1)+'. sezona geç'):(e.id+1)+'. bölüme geç';
   body='<div class="yd-line">'+role+stat(o.path,trial?'':'+1')+'</div><h2 class="yd-action">'+o.action+'</h2>'+
    '<p class="yd-copy yd-response">'+o.result+'</p>'+
    (closing&&!trial?'<div class="yd-summary">'+e.season+'. sezon tamamlandı · '+rows.length+' karar</div>':'')+
    (later.length&&!trial?'<div class="yd-echo yd-on">'+icon('leaf')+later.map(w=>w.id+'.').join(' ve ')+(later.length>1?' bölümlerde yeni yollar açtın.':' bölümde yeni bir yol açtın.')+'</div>':'')+
    (trial?step(back,'return'):step(call,'next'))+
    small('Seçimi değiştir','undo');
  }else{
   body='<div class="yd-line">'+role+'<button class="yd-info" data-yd="info">Bölüm notu '+icon('help')+'</button></div>'+
    '<p class="yd-copy">'+e.scene+'</p>'+echo(e,before)+
    '<div class="yd-question"><i></i>Ne yaparsın?<i></i></div>'+
    '<div class="yd-options">'+e.options.slice(0,unlocked?3:2).map((a,i)=>
     '<button class="yd-option yd-'+a.path+'" data-yd="choose" data-i="'+i+'"><span class="yd-mark">'+icon(symbols[a.path])+'</span>'+
     '<span><b>'+a.action+'</b><small>'+(i===2?'Özel yol · ':'')+game.names[a.path]+(trial?'':' +1')+'</small></span>'+icon('next')+'</button>').join('')+'</div>';
  }
  const statline=game.tracks.map(p=>stat(p,state.scores[p])).join('');
  root.innerHTML='<div class="yd-wrap">'+
   '<div class="yd-top"><a href="#sofra" aria-label="Çarşamba Sofrası’na dön">'+icon('next')+'<span>Sofra</span></a>'+
   '<h1>'+icon('leaf')+'Yaprak Dökümü</h1><button data-yd="map" '+aria+'>'+icon('book')+'<span>Bölümler</span></button></div>'+
   '<div class="yd-board"><div class="yd-left">'+
   '<div class="yd-window"><div class="yd-art yd-art-'+art+'"></div>'+
   '<div class="yd-heading"><div class="yd-kicker">'+(end?'174 bölüm · Final':e.season+'. sezon · '+seasons[e.season-1])+'</div>'+
   '<h2 id="yd-title" tabindex="-1">'+(end?'Aile defteri':e.title)+'</h2>'+
   '<div class="yd-count">'+(end?'Son sayfa':e.id+'. bölüm / 174')+'</div></div></div>'+
   '<div class="yd-ribbon"><div class="yd-bars" aria-hidden="true">'+game.seasons.map((a,i)=>
   '<i><u style="width:'+(i+1<e.season?100:i+1>e.season?0:100*done/rows.length)+'%"></u></i>').join('')+'</div>'+
   (trial?'<button class="yd-trial" data-yd="return">Serbest oyun · '+back+' '+icon('next')+'</button>':
    '<button class="yd-stats" data-yd="info" aria-label="Yollar ve hikâye kuralları">'+statline+icon('help')+'</button>')+
   '</div></div>'+
   '<div class="yd-right"><div class="yd-paper" aria-live="polite" aria-atomic="true">'+body+'</div>'+
   '<div class="yd-bottom"><span role="status">'+(trial?'Deneme · Kaydedilmez':warning||(run.picks.length?icon('tick')+' Kaydedildi':'Sofradan ayrı kayıt'))+'</span>'+
   (e.id===174?small('Final kaynakları','info'):link(e))+'</div></div></div></div>';
  if(moved){
   window.scrollTo(0,0);
   if(keyboardMode)$('#yd-title').focus({preventScroll:true});
   const paper=$('.yd-paper');
   if(normalMotion()&&paper.animate)paper.animate([{transform:'translateY(7px) rotate('+(reply?'.6':'-.6')+'deg)',opacity:.5},{transform:'none',opacity:1}],{duration:245,easing:'ease-out'});
  }
 }
 function control(ev){
  const related=ev.target.closest('a[data-chapter]');
  if(related&&root.hidden&&!ev.ctrlKey&&!ev.metaKey&&!ev.shiftKey){
   trial={i:Number(related.dataset.chapter)-1,pick:null,fromTable:true};
  }
  const b=ev.target.closest('button[data-yd]');
  if(!root.hidden&&b)go(b.dataset.yd,Number(b.dataset.i));
 }
 root.addEventListener('click',control);
 dialog.addEventListener('click',control);
 window.addEventListener('hashchange',route);
 route();
}
