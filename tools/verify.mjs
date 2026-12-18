import './check_story.mjs';
import './check_family.mjs';
import {data,game as g} from './load.mjs';
import assert from 'node:assert/strict';
import {output} from './output.mjs';
const {episodes:E,characters:P,bonds:B,rules:R,common:C,personal:H,retorts:X}=data;
const parallels=data.parallels;
assert.equal(parallels?.length,24,'24 bölümün dizi bağı eksiksiz olmalı');
for(const note of parallels)assert.equal(data.story[note.tv-1].season,note.season);
assert.equal(R.version,4);assert.equal(R.trustPerBond,2);assert.equal(R.maxReaction,8);
assert.deepEqual(new Set(parallels.map(p=>p.season)),new Set([1,2,3,4,5]));
for(const e of E){
 const note=parallels.find(p=>p.tv===e.tv);
 assert(note&&note.focus===e.focus&&note.event&&note.theme&&note.character&&note.parallel.includes(g.people[e.focus].name),'Eksik bölüm bağı '+e.id);
}
const unique=a=>new Set(a).size===a.length, tags=Object.keys(R.tags);
assert.equal(P.length,24);assert.equal(E.length,24);assert.equal(C.length,72);assert.equal(H.length,72);assert.equal(X.length,24);
assert(unique(E.map(e=>e.focus)));assert(unique(X.map(x=>x.owner)));assert(unique(B.map(b=>[b.a,b.b].sort().join(','))));
assert.equal(B.length,66);
for(const b of B)assert(g.people[b.a]&&g.people[b.b]&&b.a!==b.b&&Number.isInteger(b.value)&&Math.abs(b.value)<=R.relationCap&&b.why);
const ids=[...H,...C,...X].map(c=>c.id).concat(E.map(e=>'e'+e.id));
assert(ids.every(id=>typeof id==='string'&&id.length>0)&&unique(ids));
P.forEach((p,i)=>{
 assert.equal(p.id,i+1);assert(p.age>=18&&R.traits[p.trait]&&p.aside&&p.bio&&tags.includes(p.trigger)&&p.motive);
 assert([p.talk,p.temper,p.tact,p.insistence].every(n=>Number.isInteger(n)&&n>=1&&n<=5));
 assert(p.likes.length===2&&p.hates.length===2&&unique([...p.likes,...p.hates])&&[...p.likes,...p.hates].every(t=>tags.includes(t)));
 assert.equal(H.filter(c=>c.owner===p.id).length,3); assert(E.filter(e=>e.cast.includes(p.id)).length>=3);
});
const perm=a=>a.length?a.flatMap(x=>perm(a.filter(b=>x!==b)).map(p=>[x,...p])):[[]];
const tables=E.map(e=>perm(e.cast.slice(1)).filter(a=>a[0]<a[4]).map(a=>[e.cast[0],...a]));
E.forEach((e,i)=>{
 const x=X[i];
 assert(e.id===i+1&&e.cast.length===6&&unique(e.cast)&&e.cast.includes(e.focus)&&e.cast.every(id=>g.people[id])&&e.left.echo&&e.right.echo&&e.intro&&e.outro);
 assert(x.against===e.focus&&e.cast.includes(x.owner)&&x.owner!==e.focus&&x.episode===e.id);
 assert.equal(x.returnAt,E.find(z=>z.id>e.id&&z.cast.includes(x.owner)&&z.cast.includes(x.against))?.id??null);
 assert(x.left.relationship*x.right.relationship===-1&&x.left.recall&&x.right.recall&&x.opening.left&&x.opening.right);
 assert.equal(tables[i].length,60);
 for (const a of tables[i]){
  const s=g.begin(e,a);
  assert.equal(s.interruptAt,Math.abs(a.indexOf(x.owner)-a.indexOf(e.focus))%4===1?2:3);
  assert.deepEqual(g.begin(e,a.slice().reverse()).stats,s.stats);
  for(const k of ['left','right']){
    let t=g.play(s,k);
    if(t.interruptAt===3){assert.notEqual(g.draw(t).speaker,x.owner);t=g.play(t,'right')}
    const d=g.draw(t);
    assert.equal(d.speaker,x.owner);assert.equal(d.card.quote,x.opening[k]);
    for(const z of ['left','right']){
      let r=g.play(t,z);assert.equal(r.memory.length,1);assert.equal(r.memory[0].after,g.bond(x.owner,e.focus)+x[z].relationship);assert.deepEqual(t.ledger,{});
      assert.equal(g.bond(x.owner,e.focus,r.ledger),r.memory[0].after);
      const trust=t.stats[1]+x[z].delta[1]+g.reaction(t,x.owner,x.tag).delta[1]-2*x[z].relationship;
      assert.equal(r.stats[1],Math.max(0,Math.min(100,trust)));
    }
  }
 }
});
for(const c of [...C,...H,...E,...X]){
 assert(tags.includes(c.tag)&&c.title&&(c.quote||c.opening)&&c.left.delta[0]*c.right.delta[0]<0,c.id);
 for(const o of [c.left,c.right])assert(o.label&&o.reply&&o.delta.length===3&&o.delta.every(Number.isInteger));
}
const score=s=>!['open','won'].includes(s.status)?-500:Math.min(100-s.stats[0],s.stats[1],s.stats[2])*2+(.25*(100-s.stats[0]+s.stats[1]+s.stats[2]))-(s.memory.at(-1)?.after??0)*.35;
function run(s,mask,log){
 const orig=s.stats;
 while(s.status==='open'){
   let left=g.play(s,'left'),right=g.play(s,'right');
   const side=mask===null?(score(left)>=score(right)?'left':'right'):((mask>>s.turn)&1?'right':'left');
   const next=side==='left'?left:right;
   if(log)log.push({card:g.draw(s).card.id,speaker:next.last,side,before:s.stats,after:next.stats});
   s=next;
 }
 if(s.status==='won')assert.deepEqual(Object.values(s.counts).sort(),[1,1,1,1,2,2]);
 return s;
}
let samples=[],N=128,rows=E.map(e=>({id:e.id,random:0,low:0,high:0,smart:0,three:0})),retries=0,ends={},recalls=X.filter(x=>x.returnAt).length;
for(let i=0;i<N;i++){
 let s=null,stars=0;
 for(let j=0;j<E.length;j++){
  const e=E[j],seed=(Math.imul(i+1,2654435761)+Math.imul(j,1013904223))>>>0;
  const start=a=>s?g.advance(s,seed,a):g.begin(e,a,undefined,seed);
  const a=tables[j].map(start).sort((a,b)=>a.stats[0]-b.stats[0]);const row=rows[j],mask=(i*93+j*43)&255;
  for(const [k,v] of [['random',(i*13+j*41)%60],['low',0],['high',59]])row[k]+=Number(run(a[v],mask).status==='won');
  let n=0,log=[],win=run(a[n],null,log);row.smart+=Number(win.status==='won');row.three+=Number(g.stars(win)===3);
  while(win.status!=='won'&&n<59){log=[];n++;win=run(a[n],null,log)}
  retries+=Number(n>0);assert.equal(win.status,'won');
  s=win;stars+=g.stars(s);
  if(!i)samples.push({id:e.id,seats:s.seats,seed,interruptAt:s.interruptAt,history:g.revisit(s),log,stars:g.stars(s),memory:s.memory.at(-1)});
 }
 assert.equal(s.history.length,192);assert.equal(s.memory.length,24);
 const result=g.finale(stars,s.ledger);ends[result]=(ends[result]??0)+1;
}
const speeches=samples.flatMap(s=>s.log),remembered=samples.flatMap(s=>s.history);
assert.deepEqual(new Set(speeches.map(t=>t.speaker)),new Set(P.map(p=>p.id)));
assert(speeches.every(t=>ids.includes(t.card)));
assert.equal(remembered.length,16);
for(const m of remembered)assert.deepEqual(m,samples.find(s=>s.memory.id===m.id).memory);
console.log(P.length,'konuşmacı,',B.length,'bağ,',ids.length,'kart,',ids.length*2,'karar,',remembered.length,'geri dönüş');
const totals=R.acts.map((_,j)=>Object.fromEntries(['random','low','high','smart','three'].map(k=>[k,Number((rows.slice(j*6,j*6+6).reduce((a,b)=>a+b[k],0)*100/(6*N)).toFixed(1))])));
console.log({totals,ends,retries,recalls});
assert(rows[18].random>=Math.ceil(N*.40),'19. akşamdaki ani zorluk artışını incele');
assert(totals[3].random>58&&totals[3].random<75,'Son perde dengesi');
assert(totals.every((v,i)=>v.low>v.high&&(!i||v.random<totals[i-1].random)));
assert(ends['Aynı saatte, haftaya']>=N*.35&&ends['Sessiz grup']>=N*.20);
for (const [k,v] of Object.entries({samples,report:{N,totals,rows,ends,retries,recalls}}))output(new URL('../docs/'+k+'.json',import.meta.url),JSON.stringify(v,null,2));
// Final koşullarına salt puan dengelemenin ötesinde ulaşılabilir mi?
const proofs={};
for(const care of [10,0,-10,1,2,3,4,5,6,7,8,9,-1,-2,-3])for(let i=0;i<1;i++){
 let s=null,stars=0,path=[];
 for(let j=0;j<E.length;j++){
  const seed=(Math.imul(i+1,2654435761)+Math.imul(j,1013904223))>>>0;
  let t=tables[j].map(a=>s?g.advance(s,seed,a):g.begin(E[j],a,undefined,seed)).sort((a,b)=>a.stats[0]-b.stats[0])[0];
  const picks=[];
  while(t.status==='open'){
   const merit=k=>score(g.play(t,k))-care*(g.draw(t).card[k].relationship??0);
   const k=merit('left')>=merit('right')?'left':'right';
   t=g.play(t,k);picks.push(k);
  }
  if(t.status!=='won')break;
  path.push({id:t.e.id,seed,seats:t.seats,picks});s=t;stars+=g.stars(t);
 }
 if(path.length===24){const ending=g.finale(stars,s.ledger);proofs[ending]??={stars,path};}
 if(Object.keys(proofs).length===3)break;
}
assert.equal(Object.keys(proofs).length,3);console.log('Final yolları',Object.keys(proofs));
output(new URL('../docs/finals.json',import.meta.url),JSON.stringify(proofs,null,2));
assert.equal(new Set(E.map(e=>e.tv)).size,24);
for(const n of [9,20,86,91,100,102,173])assert(E.some(e=>e.tv===n));
for(const e of E) {
 assert(new URL(e.source).hostname==='www.kanald.com.tr');
 let a=g.begin(e,e.cast);
 while(!g.canSkip(a)){
  assert.throws(()=>g.play(a,'skip'));
  a=g.play(a,'left')
 }
 const b=g.play(a,'skip');assert(b.skipped&&!g.canSkip(b));assert.throws(()=>g.play(b,'skip'));
 assert.equal(b.stats[1],Math.max(0,a.stats[1]-6));assert.equal(b.stats[2],a.stats[2]);
 assert.equal(g.skipCost(a)[0],a.counts[g.draw(a).speaker]?-15:-10)
}
const photoE=E.find(e=>e.tv===91),reunion=E.find(e=>e.tv===173);
let u=g.begin(photoE,photoE.cast);
while(u.turn+1!==u.interruptAt)u=g.play(u,'left');
const photos=['left','right'].map(k=>g.play(u,k).memory);
const watched=photos.map(m=>g.begin(reunion,reunion.cast,[0,0,0],123,[],{},m));
assert.deepEqual(watched.map(g.photoCost),[[-4,5,0],[6,-3,0]]);
const [a,b]=watched.map(s=>g.play(s,'left').stats);
assert.equal(b[0]-a[0],10);assert.equal(a[1]-b[1],8);
console.log('Kumanda ve 91 / 173 bağlantısı doğrulandı.');
