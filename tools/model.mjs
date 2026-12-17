// Saf denge modeli. Tarayıcı bağımlılığı, saat, gizli rastgelelik ve dosya erişimi yok.
export function model({characters, episodes, personal, common, rules, bonds, retorts},version=rules.version) {
 const legacy=version===3;
 if(!legacy&&version!==rules.version)throw Error('Bilinmeyen kural sürümü');
 const acts=legacy?rules.acts.map((a,i)=>({...a,bonus:rules.legacyBonus[i]})):rules.acts;
 const trustPerBond=legacy?0:rules.trustPerBond;
 const maxReaction=legacy?9:rules.maxReaction;
 const people = Object.fromEntries(characters.map(p=>[p.id,p]));
 const key=(a,b)=>a<b?a+'-'+b:b+'-'+a;
 const entries=Object.fromEntries(bonds.map(row=>[key(row.a,row.b),row.value]));
 const disputes=Object.fromEntries(retorts.map(row=>[row.episode,row]));
 const bond=(a,b,ledger={})=>ledger[key(a,b)]??entries[key(a,b)]??0;
 const revisit=s=>s.memory.filter(m=>m.returnAt===s.e.id);
 const pair=s=>disputes[s.e.id];
 const groupShot=s=>s.memory.find(m=>m.id==='r14')?.side==='left';
 const photoCost=s=>s.e.id===23?(groupShot(s)?[-4,5,0]:[6,-3,0]):[0,0,0];
 const canSkip=s=>s.status==='open'&&s.turn>=s.interruptAt&&!s.skipped;
 const skipCost=s=>[-10-(s.counts[draw(s).speaker]?5:0),-6,0];
 const clamp=(n,max=100)=>Math.min(max,Math.max(0,n));
 const add=(a,b)=>a.map((v,i)=>v+b[i]);
 const act=e=>acts[Math.floor((e.id-1)/6)];
 function begin(e,seats,carry=[0,0,0],seed=1,history=[],ledger={},memory=[]) {
   if(seats.length!==6 || new Set(seats).size!==6 || e.cast.some(id=>!seats.includes(id))) throw Error('Geçersiz masa');
   const pairHeat=seats.reduce((s,id,i)=>s+bond(id,seats[(i+1)%6],ledger),0);
   const gap=Math.abs(seats.indexOf(e.focus)-seats.indexOf(disputes[e.id].owner));
   const interruptAt=gap===1||gap===5?2:3;
   const relief=legacy?0:rules.openingRelief[e.id]??0;
   return {e,skipped:false,ledger:{...ledger},memory:[...memory],interruptAt,pairHeat,relief,lastTag:null,seats:[...seats],seed:seed>>>0,history:[...history],counts:{},last:null,turn:0,
     stats:add(add(act(e).start,carry),[2*pairHeat-relief,0,0]).map(x=>clamp(x)),status:'open'};
 }
 function weights(s) {
   const silent=s.seats.filter(id=>!s.counts[id]).length;
   return s.e.cast.map(id=>{
     if(s.turn===0) return id===s.e.focus?1:0;
     if(s.turn+1===s.interruptAt)return id===pair(s).owner?1:0;
     if(s.turn+1<s.interruptAt && id===pair(s).owner)return 0;
     const p=people[id], n=s.counts[id]??0;
     if(n>=2 || (n && rules.turns-s.turn===silent))return 0;
     const boost=s.last!==id&&p.trigger===s.lastTag?1+rules.insistenceRate*p.insistence:1;
     return Math.round(boost*100*(2+p.talk)*(p.trait==='kursu'?1.3:1)*(n?0.65:1)*(s.last===id?(p.trait==='yanki'?0.9:0.45):1));
   });
 }
 function draw(s) {
   if(s.status!=='open') throw Error('Akşam kapandı');
   let seed=s.seed;
   function pick(list,ws) {
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     let x=seed/4294967296*ws.reduce((a,b)=>a+b,0);
     for(let i=0;i<ws.length;i++) if((x-=ws[i])<0)return list[i];
     throw Error('Boş havuz');
   }
   const speaker=pick(s.e.cast,weights(s)), p=people[speaker];
   if(!s.turn){
     const intro=s.e.id===23?(groupShot(s)?'Zamanlayıcıyı kurduk. Hepimiz karedeyiz. ':'Geçen fotoğrafta da bir kişi eksikti. '):'';
     return {speaker,card:{...s.e,quote:intro+s.e.quote,id:'e'+s.e.id},seed};
   }
   if(s.turn+1===s.interruptAt){
     const x=pair(s);
     return {speaker,card:{...x,quote:x.opening[s.storySide]},seed};
   }
   const special=personal.filter(c=>c.owner===speaker);
   const unseen=special.filter(c=>!s.history.includes(c.id)).length;
   const appearances=episodes.filter(e=>e.id>=s.e.id && e.cast.includes(speaker)).length;
   const privateTurn=unseen>0 && (!s.counts[speaker] || speaker===s.e.focus || speaker===pair(s).owner)
     && (appearances<=unseen || unseen===special.length || (appearances%2===0 && speaker!==s.e.focus));
   const pool=privateTurn?special:common;
   const recent=pool.map(c=>s.history.lastIndexOf(c.id));
   const cutoff=recent.includes(-1)?0:Math.max(0,s.history.length-64);
   const candidates=pool.filter((c,i)=>recent[i]<cutoff);
   const card=pick(candidates,candidates.map(c=>p.likes.includes(c.tag)?4:p.hates.includes(c.tag)?1:2));
   return {speaker,card,seed};
 }
 function reaction(s,speaker,tag) {
   const center=s.seats.indexOf(speaker),p=people[speaker];
   const rows=s.seats.map((id,i)=>{
     const q=people[id], d=Math.min(Math.abs(i-center),6-Math.abs(i-center));
     const base=q.hates.includes(tag)?1+Math.ceil(q.temper/2):q.likes.includes(tag)?-Math.ceil(q.tact/2):0;
     const social=d===1?bond(id,speaker,s.ledger):0;
     const extra=d!==1?0:q.trait==='fitil'&&base>0?2:q.trait==='tampon'&&base<0?-2:0;
     const value=d===0?0:d===1?base+social+extra:d===3?Math.trunc(base/2):Math.sign(base);
     return {id,d,base,social,extra,value};
   });
   const raw=rows.reduce((n,r)=>n+r.value,0);
   return {rows,raw,delta:[act(s.e).heat+clamp(raw+6,maxReaction+6)-6,p.trait==='tanik'&&tag==='sir'?3:0,p.trait==='hesap'&&tag==='para'?3:0]};
 }
 function play(s,side) {
   if(!['left','right'].includes(side)&&!(side==='skip'&&canSkip(s)))throw Error('Geçersiz seçim');
   const {speaker,card,seed}=draw(s), r=reaction(s,speaker,card.tag);
   const extra=s.turn===0?photoCost(s):[0,-trustPerBond*(card[side]?.relationship??0),0];
   const change=side==='skip'?skipCost(s):add(add(card[side].delta,r.delta),extra), stats=add(s.stats,change).map(x=>clamp(x)), turn=s.turn+1;
   const status=stats[0]>=100?'fight':stats[1]<=0?'walk':stats[2]<=0?'broke':turn===rules.turns?'won':'open';
   const carry=s.turn?s.carry:(card[side].delta[0]<0?[-5,0,0]:[3,card[side].delta[1]>3?5:0,card[side].delta[2]>3?5:0]);
   let ledger=s.ledger,memory=s.memory;
   if(card[side]?.relationship!==undefined){
     const a=card.against,b=speaker,before=bond(a,b,ledger),cap=rules.relationCap;
     const after=clamp(before+card[side].relationship+cap,2*cap)-cap;
     ledger={...ledger,[key(a,b)]:after};
     memory=[...memory,{id:card.id,a,b,before,after,recall:card[side].recall,returnAt:card.returnAt,side}];
   }
   return {...s,seed,stats,status,turn,carry,skipped:s.skipped||side==='skip',lastTag:side==='skip'?null:card.tag,ledger,memory,storySide:s.turn?s.storySide:side,last:speaker,counts:{...s.counts,[speaker]:(s.counts[speaker]??0)+1},history:[...s.history,card.id]};
 }
 function stars({e,stats:[r,t,k],status}) {
   const [maxHeat,minStock]=act(e).bonus;
   return status==='won'?1+Number(r<=maxHeat)+Number(Math.min(t,k)>=minStock):0;
 }
 function advance(s,seed,seats=episodes[s.e.id]?.cast) {
   if(s.status!=='won'||s.e.id===episodes.length)throw Error('İlerleme kapalı');
   return begin(episodes[s.e.id],seats,s.carry,seed,s.history,s.ledger,s.memory);
 }
 function finale(total,ledger){
   const sum=Object.entries(ledger).reduce((a,[k,v])=>a+v-(entries[k]??0),0);
   return total>=56&&sum<=-4?'Perde yeniden açılıyor':total>=42&&sum<8?'Aynı saatte, haftaya':'Sessiz grup';
 }
 return {version,trustPerBond,begin,weights,draw,reaction,play,people,act,bond,stars,advance,finale,revisit,pair,canSkip,skipCost,groupShot,photoCost};
}
