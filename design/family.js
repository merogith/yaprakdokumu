// Tekinler'e ait portreler, sofra, bölüm oyunları ve defter.
function familyView(m,game){
 const {chapters,people,portraits,ties,cast}=data.family;
 const get=id=>people[id-1],label=id=>get(id).label;
 const action=(task,id)=>' data-yd="'+task+'" data-i="'+id+'"';
 const note=(text)=>'<div class="ft-note">'+text+'</div>';
 const names={budget:'Masraf defteri',photo:'Yırtık fotoğraf',light:'Köşkün ışıkları',memory:'Aile albümü',timeline:'Hatıra sırası'};
 const instructions={
  budget:'Zarftaki parayı tam kullan. Kalemlere dokunarak masraf ekle veya çıkar.',
  photo:'İki parçaya dokunup yerlerini değiştir. Bölümün fotoğrafını tamamla.',
  light:'Bütün odaları aydınlat. Her dokunuş o pencereyi ve dört yöndeki komşularını tersine çevirir.',
  memory:'Aynı kişiye ait iki fotoğrafı aç. Eşleri bulana kadar kartları çevir.',
  timeline:'En eskisi en üstte olsun. İki hatıraya dokunarak yerlerini değiştir.'
 };
 const prompts=['Sence evin onarımı için kimin hayalinden vazgeçmesini bekliyorlar?','Kardeşlerden birine yakın hissetmen ötekinin hikâyesini nasıl değiştiriyor?','Aynı olayı ikinci kez izlesen kimin suskunluğuna dikkat ederdin?','Bu aile başka bir eve taşındığında yanına alamadığı ilk şey neydi?','Bu hikâye senin elinde olsa kim son sözü söylemeliydi?'];
 function portrait(id){
  const k=portraits.indexOf(id);
  if(k<0)return '<i class="ft-face ft-letter" aria-hidden="true">'+label(id)[0]+'</i>';
  return '<i aria-hidden="true" class="ft-face ft-pg-'+Math.floor(k/12)+'" style="background-position:'+((k%4)*100/3)+'% '+(Math.floor(k%12/4)*50)+'%"></i>';
 }
 const who=id=>'<button class="ft-who"'+action('person',id)+' aria-label="'+label(id)+' · karakteri incele">'+portrait(id)+'</button>';
 const link=(hash,title,done=false)=>'<a class="ft-go" href="#'+hash+'">'+(done?icon('tick'):'')+title+icon('next')+'</a>';
 const kicker=t=>'<div class="yd-kicker">'+t+'</div>';
 const prop=(key,val)=>key?' '+val:'';
 const tools=(a,b)=>'<div class="ft-tools"><button data-yd="'+a+'">'+icon('swap')+'Baştan</button><button data-yd="'+b+'">'+icon('help')+'İpucu</button></div>';
 const art=n=>'yd-bank-'+Math.floor((n-1)/6)+' yd-art-'+((n-1)%6+1);
 const lines=(id,text)=>'<div class="ft-voice">'+who(id)+'<div>'+kicker(label(id)+' · Oyun diyaloğu')+'<q>'+text+'</q></div></div>';
 function tabs(mode,i,s){
  return '<div class="ft-tabs" role="navigation" aria-label="Bölüm menüsü">'+[
   ['sofra','Sofra','swap',m.seated(i,s)],['bulmaca','Bulmaca','moon',m.solved(i,s)],
   ['hikaye','Hikâye','book',false],['aile','Aile','heart',false]
  ].map(([k,t,g,done])=>'<a href="#'+k+'"'+prop(mode===k,'aria-current="page"')+'>'+icon(done?'tick':g)+t+'</a>').join('')+'</div>';
 }
 function board(i,s,hints){
  const c=chapters[i],ok=m.seated(i,s);
  const title=c.event?.title||data.story[i].title;
  return '<div class="ft-scene">'+kicker(data.story[i].season+'. sezon &nbsp; · &nbsp; '+(i+1)+'. bölüm')+
   '<h2 id="yd-title" tabindex="-1">'+title+'</h2>'+
   '<div class="ft-table"><div class="ft-wood"></div><div class="ft-center">'+icon(ok?'tick':'sprig')+'<b>Tekinlerin Sofrası</b>'+
   '<small>'+(ok?'Sofra hazır':s.seat===undefined?'İki kişiyi seç':label(s.seats[s.seat])+' kiminle değişsin?')+'</small></div>'+
   s.seats.map((id,j)=>'<button class="ft-guest'+prop(hints?.includes(j),'ft-hint')+'"'+action('seat',j)+prop(ok,'disabled')+
    ' aria-label="'+(j<3?'Üst':'Alt')+' sıra, '+(j%3+1)+'. sandalye, '+label(id)+'" aria-pressed="'+(s.seat===j)+'">'+
    portrait(id)+'<b>'+label(id)+'</b></button>').join('')+'</div></div>';
 }
 function dining(i,s,hints,score){
  const c=chapters[i],ev=c.event,t=m.table(i),matches=t.positions(s.seats),count=matches.filter(Boolean).length;
  if(!m.seated(i,s)){
   const clue=([k,a,b])=>{
    const pair=label(a)+(b?' ve '+label(b):'');
    return {near:pair+' yan yana',across:pair+' karşı karşıya',middle:label(a)+' orta koltukta',
     row:pair+' aynı sırada',apart:pair+' çaprazda',edge:label(a)+' uçta',
     left:b?label(a)+', '+label(b)+' ile yan yana, solunda':''}[k];
   };
   return '<div class="yd-line">'+kicker('Masa düzeni')+'<button class="yd-info" data-yd="info">Kurallar '+icon('help')+'</button></div>'+
    '<h2 class="ft-title">Sofrayı kur <em>'+count+' / '+matches.length+'</em></h2>'+
    '<p class="ft-lede">Yerlerini değiştirmek için iki portreye dokun.</p>'+
    '<div class="ft-checks">'+t.clues.map((a,j)=>'<div class="'+(matches[j]?'met':'')+'">'+
     (matches[j]?icon('tick'):'<i></i>')+clue(a)+'</div>').join('')+'</div>'+
    (hints?note(label(s.seats[hints[0]])+' ve '+label(s.seats[hints[1]])+' yer değiştirsin.'):'')+
    tools('resetTable','helpTable')+
    '<div class="ft-brief">'+who(c.lead)+'<div>'+kicker(data.story[i].title)+'<q>'+c.voice+'</q></div></div>'+
    (ev?'<div class="ft-unlock">'+icon('chat')+'Sofrayı kurunca açılır · '+ev.theme+'</div>':'')+
    link('hikaye','Hikâyeye geç');
  }
  let out=kicker('Sofra hazır · '+s.moves+' hamle · +1 yaprak');
  if(ev){
   out+='<h2 class="ft-title">'+ev.theme+'</h2>'+lines(ev.speaker,ev.line);
   if(s.promise===undefined){
    return out+'<div class="yd-options">'+ev.options.map((o,j)=>
     '<button class="yd-option yd-'+o.path+'"'+action('promise',j)+'>'+icon('chat')+'<span><b>'+o.action+'</b><small>'+game.names[o.path]+' +1</small></span>'+icon('next')+'</button>').join('')+'</div>';
   }
   const o=ev.options[s.promise];
   out+=note('<b>'+o.action+' · '+game.names[o.path]+' +1</b><br>'+o.result+
    '<p>Sonraki bölümün bulmacasını çözersen sözünün devamı açılır.</p>');
  }
  if(s.talk===undefined){
   out+='<h2 class="ft-title">Bu akşam kimi dinlersin?</h2><p class="ft-lede">Her sofrada tek kişiyi dinle. Aynı kişiye döndükçe daha çok şey anlatacak.</p>'+
    '<div class="ft-talk">'+c.guests.map((id,j)=>'<button'+action('talk',j)+'>'+portrait(id)+label(id)+'<small>'+Math.min(3,score.friends[id]||0)+' / 3</small></button>').join('')+'</div>';
  }else{
   const id=c.guests[s.talk],level=Math.min(3,score.friends[id]||1);
   out+=lines(id,get(id).lines[level-1])+'<button class="ft-see"'+action('person',id)+'>'+label(id)+' · Yakınlık '+level+' / 3 '+icon('next')+'</button>';
  }
  return out+link(m.solved(i,s)?'hikaye':'bulmaca',m.solved(i,s)?'Kararını ver':'Bulmacayı çöz');
 }
 function games(){
  popup('<h2>Beş küçük oyun</h2><p>İlk göründüğü bölümde dene. Serbest oyunda ana kaydın ve yaprakların değişmez.</p>'+
   Object.keys(names).map(k=>{
    const i=chapters.findIndex((c,j)=>m.puzzle(j).kind===k);
    return '<button class="ft-sample"'+action('practice',i)+'><b>'+names[k]+' · '+(i+1)+'. bölüm</b>'+instructions[k]+'</button>';
   }).join(''));
 }
 function tiles(i,s,hint){
  const c=chapters[i],p=m.puzzle(i),a=s.puzzle,kind=p.kind,ok=m.solved(i,s);
  const blurb=kind==='budget'?'Oyun parası · '+m.cost(p,a)+' / '+p.target+' ₺':kind==='light'?a.filter(Boolean).length+' / 9 oda':
   kind==='memory'?a.filter(Boolean).length/2+' / '+a.length/2+' çift':s.turns+' hamle';
  let out='<div class="yd-line">'+kicker(ok?'Tamamlandı · +1 yaprak':blurb)+'<button class="yd-info" data-yd="games">5 oyun '+icon('play')+'</button></div>'+
   '<h2 class="ft-title">'+names[kind]+'</h2>'+
   '<p class="ft-lede">'+(ok?'Hatıra defterine bir yaprak daha eklendi.':instructions[kind])+'</p>';
  const pieces=a.map((x,j)=>{
   const selected=s.tile===j,up=selected||s.miss?.includes(j),on=p.goal?selected:!!x;
   let text='',tag='',style='';
   if(kind==='budget'){text=p.items[j]+'<b>'+p.values[j]+' ₺</b>';tag=p.items[j]+' '+p.values[j]+' lira'}
   if(kind==='light'){text=icon(x?'flame':'moon');tag=(j+1)+'. pencere '+(x?'aydınlık':'karanlık')}
   if(kind==='memory'){
    const id=p.deck[j];text=x||up?portrait(id):icon('leaf');
    tag=(j+1)+'. kart · '+(x||up?label(id):'kapalı');
   }
   if(kind==='timeline'){
    const e=data.story[x];text='<b>'+(ok?e.id:j+1)+'</b>'+e.title+icon('swap');tag=text.replace(/<[^>]*>/g,' ');
   }
   if(kind==='photo'){
    const col=(c.art-1)%2*3+x%3,row=Math.floor((c.art-1)%6/2)*2+Math.floor(x/3);
    style=' style="background-position:'+col*20+'% '+row*20+'%"';
    tag=(j+1)+'. yer · '+(x+1)+'. parça';
   }
   return '<button class="'+(kind==='photo'?art(c.art):'')+prop(hint===j,'ft-hint')+prop(up,'ft-up')+'"'+style+
    action('tile',j)+prop(ok||kind==='memory'&&x,'disabled')+' aria-label="'+tag+'" aria-pressed="'+on+'">'+text+'</button>';
  }).join('');
  out+='<div class="ft-tiles ft-'+kind+prop(ok,'ft-finished')+'">'+pieces+'</div>';
  if(!ok){
   if(kind==='budget'&&m.cost(p,a)>p.target)out+=note('Zarfı '+(m.cost(p,a)-p.target)+' ₺ aştın. Bir masrafı geri al.');
   if(s.miss)out+=note('İki farklı yüz. Yeni bir kart aç.');
   if(kind==='timeline'||kind==='photo')out+='<details class="ft-peek"><summary>'+(kind==='photo'?'Fotoğrafa bak':'Bölüm ipuçları')+'</summary>'+
    (kind==='photo'?'<div class="ft-photo-ref '+art(c.art)+'"></div>':a.map(n=>'<p>'+(n+1)+' · '+data.story[n].title+'</p>').join(''))+'</details>';
   return out+tools('resetTiles','helpTiles')+link('hikaye','Hikâyeye geç');
  }
  return out+note('<b>O sırada…</b><br>'+c.side)+link(m.seated(i,s)?'hikaye':'sofra',m.seated(i,s)?'Kararını ver · Çift etki':'Sofrayı kur · Çift etki');
 }
 function profile(id,score){
  const p=get(id),seen=score.friends[id]||0;
  const refs=a=>'<div class="ft-refs">'+a.map(n=>'<button'+action('play',n-1)+' aria-label="'+n+'. bölümü dene">'+n+'</button>').join('')+'</div>';
  if(!p)return;
  const bonds=ties.filter(t=>[t.a,t.b].includes(id)).map(t=>{
   const other=t.a===id?t.b:t.a;
   return '<div class="ft-bond"><button'+action('person',other)+'>'+portrait(other)+'<b>'+label(other)+' · '+t.bond+'</b>'+icon('next')+'</button>'+
    t.change+refs(t.episodes)+'</div>';
  }).join('');
  popup('<div class="ft-bio">'+portrait(id)+kicker('Aile defteri')+'<h2>'+p.name+'</h2><p>'+p.actor+'</p></div>'+
   (p.motive?'<h3>Onu ne harekete geçiriyor?</h3><p>'+p.motive+'</p>'+
    '<h3>Özel konuşmalar · '+Math.min(seen,3)+' / 3</h3>'+p.lines.map((l,k)=>k<seen?note('“'+l+'”'):'').join('')+
    (seen<3?'<small>Sofrada dinlediğinde yeni bir konuşma açılır.</small>':''):'')+
   '<details><summary>Hikâyesi ve bağları · Sürpriz içerir</summary><p>'+p.bio+'</p>'+
   (p.reading?'<h3>Karakter yorumu</h3>'+p.reading:'')+
   (p.episodes.length?'<h3>İzini sür · Serbest oyun</h3>'+refs(p.episodes):'')+bonds+'</details>'+
   '<small>Karakter notları eldeki bölüm ve kadro kayıtlarından derlendi. İç sesler, özel konuşmalar ve portreler oyuna ait.</small>');
 }
 function archive(score){
  const all=portraits.concat(people.map((p,j)=>j+1).filter(id=>!portraits.includes(id)));
  return kicker('59 karakter ve rol · 46 bağ')+'<h2 class="ft-title">Aile defteri</h2>'+
   '<input class="ft-find" type="search" aria-label="Karakter veya oyuncu ara" placeholder="Karakter veya oyuncu ara…" autocomplete="off">'+
   '<details class="ft-peek"><summary>Verdiğin sözler · '+score.words.length+' / 27</summary>'+
   (score.words.length?score.words.slice().reverse().map(w=>note('<b>'+(w.i+1)+'. bölüm · '+w.action+'</b><br>'+w.result+(w.kept?'<p><b>Sözünü tuttun</b> · '+w.after+'</p>':''))).join(''):'Özel sofraları kurduğunda bir söz seçebilirsin.')+'</details>'+
   '<div class="ft-directory">'+all.map(id=>'<button class="ft-card"'+action('person',id)+'>'+portrait(id)+
    '<span>'+label(id)+'</span>'+(get(id).lines?'<small>'+('◆'.repeat(Math.min(3,score.friends[id]||0)))+('◇'.repeat(3-Math.min(3,score.friends[id]||0)))+'</small>':'')+'</button>').join('')+'</div>'+
   '<p class="ft-empty" hidden>Eşleşen karakter bulunamadı. Oyuncu listesini de kontrol edebilirsin.</p>'+
   '<details class="ft-peek"><summary>Oyuncu listesi · 195 kayıt</summary><small>Kaynaklarda aynı oyuncunun farklı kayıtları olabilir. Sezonlar soldan sağa sıralanır.</small>'+
   cast.map(([actor,role,years])=>'<p class="ft-credit"><b>'+actor+'</b> · '+role+'<small>'+years+'</small></p>').join('')+'</details>';
 }
 function filter(input){
  const match=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
  const term=match(input.value.trim());
  let found=0;
  for(const card of document.querySelectorAll('.ft-card')){
   const p=get(card.dataset.i);
   card.hidden=!match(p.name+' '+p.actor+' '+p.label).includes(term);
   if(!card.hidden)found++;
  }
  $('.ft-empty').hidden=found>0;
  for(const item of document.querySelectorAll('.ft-credit'))item.hidden=!match(item.textContent).includes(term);
 }
 function memory(i,before,score,showingSide){
  const c=chapters[i],e=data.story[i];
  const word=score.words.filter(w=>w.i<i).at(-1);
  const prev=data.story[game.replay(before).roles.get(e.role)];
  let past='';
  if(word)past+=note('<b>'+ (word.i+1)+'. bölümde verdiğin söz · '+word.action+'</b><br>'+word.result);
  if(prev)past+=note('<b>'+prev.id+'. bölüm · '+prev.title+'</b><br>'+prev.options[before[prev.id-1]].result);
  return '<div class="ft-chapter">'+kicker('İç ses · '+e.role)+'<q>'+c.voice+'</q>'+
   '<details class="ft-peek"><summary>'+(showingSide?'Bölüm defteri':'O sırada…')+(past?' · Geçmişin izi':'')+'</summary>'+(showingSide?'':'<p>'+c.side+'</p>')+
   past+'<b>İzleyici sorusu</b><p>'+prompts[e.season-1]+'</p><small>Yayın kaydı · TVmaze · '+c.date+'</small></details></div>';
 }
 function epilogue(score){
  const friend=Object.keys(score.friends).sort((a,b)=>score.friends[b]-score.friends[a])[0];
  const last=score.words.at(-1);
  if(!score.leaves)return '';
  return note('<b>'+score.leaves+' yaprak · '+score.words.length+' söz</b><br>'+
   (friend?'Defterin en çok açılan sayfasında '+label(friend)+' var. “'+get(friend).lines[Math.min(3,score.friends[friend])-1]+'”':'')+
   (last?'<p>Son sözün · '+last.action+'</p>':''));
 }
 return {tabs,art,portrait,who,board,dining,tiles,profile,archive,games,memory,epilogue,filter,link};
}
