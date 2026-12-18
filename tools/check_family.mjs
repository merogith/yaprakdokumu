import assert from 'node:assert/strict';
import {data} from './load.mjs';
import {familyModel} from './family.mjs';
const m=familyModel(data),f=data.family,seen=new Set(),played={};
assert.deepEqual([f.chapters.length,f.people.length,f.ties.length,f.cast.length,f.portraits.length],[174,59,46,195,36]);
assert.equal(new Set(f.chapters.map(c=>c.voice)).size,174);
assert.equal(new Set(f.chapters.map(c=>c.side)).size,174);
assert.equal(f.chapters.filter(c=>c.event).length,27);
for(const id of f.portraits)assert(f.chapters.filter(c=>c.guests.includes(id)).length>=3,'Üç konuşma · '+id);
const starts=new Set();
for(const [i,c] of f.chapters.entries()){
 assert(c.voice.length>20&&c.side.length>30&&c.art>=1&&c.art<=18);
 assert.equal(new Set(c.guests).size,6);
 for(const id of c.guests)assert(f.portraits.includes(id)&&f.people[id-1].lines.length===3);
 if(c.event)assert(c.guests.includes(c.event.speaker)&&c.event.options.length===2&&c.event.options.every(o=>o.after.length>30));
 if(i<138)assert(!c.guests.includes(32),'Ali Sarper erken geldi');
 if(i>=126)assert(!c.guests.includes(15));
 const p=m.puzzle(i);
 seen.add(p.kind);
 let s=m.start(i);
 starts.add(s.seats.map(id=>m.table(i).order.indexOf(id)).join(''));
 assert(m.valid(i,s)&&!m.seated(i,s)&&!m.solved(i,s));
 assert(!m.valid(i,{...s,seats:[1,1,1,1,1,1]}));
 assert(!m.valid(i,{...s,talk:0}));
 assert(!m.valid(i,{...s,puzzle:[-9]}));
 for(let step=0;!m.seated(i,s)&&step<10;step++){
  const [a,b]=m.swapHint(i,s);
  s=m.act(i,s,'seat',a);assert(m.valid(i,s));
  s=m.act(i,s,'seat',b);assert(m.valid(i,s));
 }
 assert(m.seated(i,s),'Masa '+(i+1));
 s=m.act(i,s,'talk',0);
 if(c.event)s=m.act(i,s,'promise',1);
 assert(m.valid(i,s));
 for(let step=0;!m.solved(i,s)&&step<36;step++){
  const n=m.hint(i,s);
  assert(Number.isInteger(n));
  s=m.act(i,s,'tile',n);
  assert(m.valid(i,s),'Hamle '+(i+1));
 }
 assert(m.solved(i,s),'Bulmaca '+(i+1));
 assert.deepEqual(m.act(i,s,'tile',2),s);
 played[i]=JSON.parse(JSON.stringify(s));
}
assert.equal(seen.size,5);
assert(starts.size>120);
const result=m.tally(data.story.map(()=>0),played);
assert.equal(result.leaves,348);
assert.equal(result.words.length,27);
assert.equal(result.words.filter(w=>w.kept).length,27);
assert.equal(Object.values(result.scores).reduce((a,b)=>a+b),402);
assert(!m.tally([0],{0:played[0]}).words[0].kept);
assert(m.tally([0],{0:played[0],1:played[1]}).words[0].kept);
assert.equal(Object.values(result.friends).reduce((a,b)=>a+b),174);
assert.equal(m.tally([0],{}).scores.B,1);
assert.deepEqual(m.tally([],{}).words,[]);
console.log('174 sofra ve 174 bulmaca çözüldü · 27 söz, 59 profil ve puanlar doğrulandı.');
