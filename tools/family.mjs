// Ana hikâyenin sırasını ve eski seçimlerini değiştirmeyen ek oyunlar.
// Tohumlar ile kartların sırası kayıt biçiminin bir parçasıdır.
export function familyModel(data){
 const {story,family:{chapters}}=data;
 const range=n=>Array.from({length:n},(_,i)=>i);
 const mix=(seed,list)=>{
  const a=list.slice();
  for(let j=a.length-1;j>0;j--){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const k=Math.floor((seed/4294967296)*(j+1));
   [a[j],a[k]]=[a[k],a[j]];
  }
  return a;
 };
 const same=(a,b)=>a.length===b.length&&a.every((x,j)=>x===b[j]);
 const perm=(a,b)=>Array.isArray(a)&&same(a.slice().sort(),b.slice().sort());
 const within=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
 const flip=(a,x,y)=>{[a[x],a[y]]=[a[y],a[x]]};
 const seatbook=new Map(),games=new Map();
 function table(i){
  if(seatbook.has(i))return seatbook.get(i);
  const c=chapters[i],order=mix(17003*(i+1),c.guests);
  // İki sıra, üç sütun. Her ipucu aynı geçerli oturma planından üretilir.
  const level=story[i].season;
  const clues=[
   ['near',order[0],order[1]],['across',order[2],order[5]],
   ...mix(1349*(i+3),[['middle',order[4]],['row',order[0],order[2]],
    ['left',order[3],order[4]],['apart',order[0],order[4]],['edge',order[3]]])
  ].slice(0,Math.min(5,level+1));
  const positions=seats=>clues.map(([kind,a,b])=>{
   const x=seats.indexOf(a),y=seats.indexOf(b);
   const row=Math.floor(x/3)===Math.floor(y/3);
   return kind==='near'?row&&Math.abs(x-y)===1:kind==='across'?Math.abs(x-y)===3:
          kind==='middle'?x%3===1:kind==='edge'?x%3!==1:kind==='apart'?!row&&x%3!==y%3:
          kind==='row'?row:row&&x+1===y;
  });
  let start=mix(2179*(i+2),order);
  if(i===0||positions(start).every(Boolean))start=[order[0],order[5],order[3],order[1],order[2],order[4]];
  const plan={clues,positions,order,start};
  seatbook.set(i,plan);return plan;
 }
 const seated=(i,s)=>table(i).positions(s.seats).every(Boolean);
 // En az yeri bozarak ulaşılabilen geçerli bir düzene yönlendir.
 function swapHint(i,s){
  const t=table(i),test=s.seats.slice();
  let best=7,answer;
  function search(n){
   if(n===6){
    const changes=test.reduce((sum,id,k)=>sum+Number(s.seats[k]!==id),0);
    if(changes<best&&t.positions(test).every(Boolean)){best=changes;answer=test.slice()}
    return;
   }
   for(let j=n;j<6;j++){flip(test,j,n);search(n+1);flip(test,j,n)}
  }
  search(0);
  const a=answer.findIndex((v,j)=>v!==s.seats[j]);
  return [a,s.seats.indexOf(answer[a])];
 }
 function light(a,n){
  for(const k of range(9)){
   if(Math.abs(k%3-n%3)+Math.abs(Math.floor(k/3)-Math.floor(n/3))<=1)a[k]=1-a[k];
  }
 }
 function puzzle(i){
  if(games.has(i))return games.get(i);
  const e=story[i],c=chapters[i],seed=7919*e.id;
  const cycle=['budget','memory','photo','light','timeline'];
  const type=[1,2,7,9,10,11,23,26,27,51,53,59,64,65,73,83,89,99,102,103,109,129,141,171].includes(e.id)?'budget':cycle[i%5];
  const kind=e.id===2?'memory':type;
  const count=e.season<2?3:e.season<4?4:5;
  let p={kind};
  if(kind==='budget'){
   p.items=mix(seed,['Erzak','Yol','Çatı','Okul','Yakacak','İlaç','Kira','Taksit']).slice(0,count+2);
   if(i===0)p.items=['Çatı','Kitap','Kurs','Boya','Yol'];
   p.values=mix(seed+11,[15,20,30,40,55,65,75,90]).slice(0,p.items.length).map(x=>x+5*(i%7));
   const indices=mix(seed+98,range(p.values.length)).slice(0,e.season<3?2:3);
   p.target=indices.reduce((v,j)=>v+p.values[j],0);
   p.start=p.items.map(()=>0);
  }else if(kind==='memory'){
   const faces=mix(seed,c.guests).slice(0,count);
   p.deck=mix(seed+42,faces.concat(faces));
   p.start=p.deck.map(()=>0);
  }else if(kind==='light'){
   p.start=range(9).fill(1);
   for(const k of mix(seed,range(9)).slice(0,e.season+1))light(p.start,k);
  }else{
   p.goal=kind==='timeline'?mix(seed,range(i)).slice(0,count).sort((a,b)=>a-b):range(6);
   p.start=mix(seed+5,p.goal);
   if(same(p.start,p.goal))flip(p.start,0,1);
  }
  games.set(i,p);return p;
 }
 const cost=(p,a)=>a.reduce((sum,x,j)=>sum+x*p.values[j],0);
 function solved(i,s){
  const p=puzzle(i),a=s.puzzle;
  if(p.kind==='budget')return cost(p,a)===p.target;
  return p.goal?same(p.goal,a):a.every(x=>x===1);
 }
 function start(i){
  return {seats:table(i).start.slice(),puzzle:puzzle(i).start.slice(),moves:0,turns:0};
 }
 // Ödüller ve seçilen kişinin adı kayda yazılmaz, her yüklemede yeniden hesaplanır.
 function valid(i,s){
  if(!within(i,chapters.length)||!s||!perm(s.seats,chapters[i].guests)||
     !within(s.moves,1e8)||!within(s.turns,1e8)||s.seat!==undefined&&(!within(s.seat,6)||seated(i,s)))return false;
  const c=chapters[i],p=puzzle(i),a=s.puzzle;
  if(s.talk!==undefined&&(!within(s.talk,6)||!seated(i,s)))return false;
  if(s.promise!==undefined&&(!c.event||!within(s.promise,2)||!seated(i,s)))return false;
  if(!Array.isArray(a)||a.length!==p.start.length)return false;
  if(p.goal?!perm(a,p.goal):a.some(x=>x!==0&&x!==1))return false;
  if(p.kind==='memory'&&a.some((x,j)=>x!==a[p.deck.indexOf(p.deck[j])]||x!==a[p.deck.lastIndexOf(p.deck[j])]))return false;
  if(s.tile!==undefined&&(!within(s.tile,a.length)||solved(i,s)||!p.goal&&(p.kind!=='memory'||a[s.tile])))return false;
  if(s.miss!==undefined&&(!Array.isArray(s.miss)||p.kind!=='memory'||s.tile!==undefined||s.miss.length!==2||
    s.miss.some(x=>!within(x,a.length)||a[x])||p.deck[s.miss[0]]===p.deck[s.miss[1]]))return false;
  return true;
 }
 function act(i,s,key,n){
  const p=puzzle(i),a=s.puzzle.slice(),t={...s,puzzle:a,seats:s.seats.slice()};
  if(key==='talk'||key==='promise'){
   if(seated(i,s)&&s[key]===undefined&&within(n,key==='talk'?6:2)&&(key==='talk'||chapters[i].event))t[key]=n;
  }else if(key==='seat'&&!seated(i,s)&&within(n,6)){
   if(s.seat===undefined)t.seat=n;
   else{
    if(n!==s.seat){flip(t.seats,n,s.seat);t.moves++}
    delete t.seat;
   }
  }else if(key==='resetTable'&&!seated(i,s)){
   t.seats=table(i).start.slice();t.moves=0;delete t.seat;
  }else if(key==='resetTiles'&&!solved(i,s)){
   t.puzzle=p.start.slice();t.turns=0;delete t.tile;delete t.miss;
  }else if(key==='tile'&&!solved(i,s)&&within(n,a.length)){
   delete t.miss;
   if(p.kind==='budget'){a[n]=1-a[n];t.turns++}
   else if(p.kind==='light'){light(a,n);t.turns++}
   else if(p.kind!=='memory'||!a[n]){
    if(s.tile===undefined)t.tile=n;
    else{
     if(n!==s.tile){
      if(p.kind!=='memory')flip(a,n,s.tile);
      else if(p.deck[n]===p.deck[s.tile])a[n]=a[s.tile]=1;
      else t.miss=[s.tile,n];
      t.turns++;
     }
     delete t.tile;
    }
   }
  }
  return t;
 }
 function hint(i,s){
  const p=puzzle(i),a=s.puzzle;
  if(p.kind==='memory'){
   if(s.tile===undefined)return a.indexOf(0);
   return p.deck.findIndex((id,j)=>id===p.deck[s.tile]&&j!==s.tile);
  }
  if(p.goal){
   if(s.tile===undefined)return p.goal.findIndex((x,j)=>a[j]!==x);
   return a.indexOf(p.goal[s.tile]);
  }
  // En fazla 512 maske. Satın alınanları geri almayı da dene.
  let best=Infinity,first;
  for(let mask=1;mask<(1<<a.length);mask++){
   const attempt=a.slice(),moves=range(a.length).filter(k=>mask&(1<<k));
   if(moves.length>=best)continue;
   for(const k of moves)if(p.kind==='light')light(attempt,k);else attempt[k]^=1;
   if(solved(i,{puzzle:attempt})){first=moves[0];best=moves.length}
  }
  return first;
 }
 function tally(picks,home){
  const scores={B:0,G:0,Y:0},friends={},words=[],last={B:-1,G:-1,Y:-1};
  let leaves=0;
  for(let i=0;i<story.length;i++){
   const s=home[i];
   const level=s?Number(seated(i,s))+Number(solved(i,s)):0;
   leaves+=level;
   if(s?.talk!==undefined){
    const id=chapters[i].guests[s.talk];
    friends[id]=(friends[id]||0)+1;
   }
   if(s?.promise!==undefined){
    const o=chapters[i].event.options[s.promise];
    const kept=!!home[i+1]&&solved(i+1,home[i+1]);
    words.push({i,...o,kept});scores[o.path]+=kept?2:1;last[o.path]=2*i;
   }
   if(picks[i]!==undefined){
    const path=story[i].options[picks[i]].path;
    scores[path]+=level===2?2:1;
    last[path]=2*i+1;
   }
  }
  const ending=Object.keys(scores).sort((a,b)=>scores[b]-scores[a]||last[b]-last[a])[0];
  return {leaves,words,scores,friends,ending};
 }
 return {table,puzzle,cost,start,valid,seated,solved,act,swapHint,hint,tally};
}
