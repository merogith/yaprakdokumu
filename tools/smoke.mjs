import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const js=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
const samples=JSON.parse(fs.readFileSync(new URL('../docs/samples.json',import.meta.url)));
const elements={};const document={querySelector(x){return elements[x]??={innerHTML:'',showModal(){}}}};
const context=vm.createContext({document,navigator:{},assert,samples});
vm.runInContext(js,context);
vm.runInContext(`
help();profile(1);assert.equal(s.interruptAt,3);seat(4);seat(3);assert.equal(s.interruptAt,2);
start();choose('left');next();assert($('article').innerHTML.includes('Usta ekranı'));choose('left');next();assert.equal(s.ledger['4-6'],1);
reset();assert.equal(g.bond(4,6,s.ledger),2);
for(const sample of samples){
 assert.equal(e.id,sample.id);
 sample.seats.forEach((v,i)=>{if(seats[i]!==v){seat(seats.indexOf(v));seat(i)}});
 assert.equal(s.interruptAt,sample.interruptAt);
 profile(e.focus);start();
 for(const l of sample.log){
   assert.equal(g.draw(s).card.id,l.card);choose(l.side);assert.equal(s.stats.join(','),l.after.join(','));next();
 }
 assert.equal(phase,'end');assert.equal(s.status,'won');advance();
}
assert.equal(e.id,1);assert.equal(total,0);
`,context);console.log('Takas, itiraz, geri alma ve 24 akşamın tamamı doğru.');
const proofs=JSON.parse(fs.readFileSync(new URL('../docs/finals.json',import.meta.url)));
{
 const key='carsamba.kulup.1',raw=fs.readFileSync(new URL('./fixtures/v3.json',import.meta.url),'utf8');
 const store=new Map([[key,raw]]),v3=JSON.parse(raw);
 const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
 // İlk sürümde aynı kayıt kesitleri yeniden oynatılarak alınan gösterge ve yaprak değerleri.
 for(const [week,n,phase,stats,leaves] of [
  [1,0,'card',[6,52,48],0],[14,2,'reply',[47,48,52],38],
  [23,0,'seat',[31,47,38],61],[23,1,'reply',[45,42,46],61]
 ]){
  const {seats,picks}=v3.journal[week-1];
  store.set(key,JSON.stringify({journal:v3.journal.slice(0,week-1),seats,picks:picks.slice(0,n),phase}));
  const page=vm.createContext({document,navigator:{},localStorage});
  vm.runInContext(js,page);
  const replay=vm.runInContext('JSON.stringify([e.id,phase,g.version,s.stats,total])',page);
  assert.deepEqual(JSON.parse(replay),[week,phase,3,stats,leaves]);
 }
 store.set(key,raw);
 const cx=vm.createContext({document,navigator:{},localStorage,assert});
 vm.runInContext(js,cx);
 vm.runInContext("assert.equal(phase,'end');assert.equal(total+g.stars(s),66);assert($('article').innerHTML.includes('Perde yeniden açılıyor'))",cx);
 assert.equal(JSON.parse(store.get(key)).version,3);
 vm.runInContext("advance()",cx);
 assert.equal(JSON.parse(store.get(key)).version,4);
 assert.equal(store.size,1);
 console.log('Eski açılış, itiraz, fotoğraf ve 66 yapraklı final korundu. Yeni kampanya güncel kurallarla açıldı.');
}
for(const full of [false,true]){
 const key='carsamba.kulup.1',raw='{"journal":[',store=new Map([[key,raw]]);
 const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>{
  if(full&&k!==key)throw Error('Kota dolu');
  store.set(k,v);
 }};
 const cx=vm.createContext({document,navigator:{},localStorage});
 vm.runInContext(js,cx);
 vm.runInContext("start();choose('left')",cx);
 assert([...store.values()].includes(raw),'Açılamayan kayıt kayboldu');
 if(full)assert.equal(store.get(key),raw);
 else assert.equal(JSON.parse(store.get(key)).phase,'reply');
}
console.log('Bozuk kayıt ve dolu depolama durumlarında eski veri korundu.');
for(const [ending,{stars,path}] of Object.entries(proofs)){
 const saved=new Map();
 const localStorage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)};
 function reload(){
  const cx=vm.createContext({document,navigator:{},assert,localStorage});
  vm.runInContext(js,cx);
  return cx;
 }
 let c=reload();
 for(const [index,{id,seats,picks}] of path.entries()){
  c.plan={id,seats,picks};
  vm.runInContext(`
    assert.equal(e.id,plan.id);
    plan.seats.forEach((v,i)=>{if(seats[i]!==v){seat(seats.indexOf(v));seat(i)}});
    start();
    for(const k of plan.picks){choose(k);next()}
    assert.equal(s.status,'won');assert.equal(phase,'end')
  `,c);
  if([0,5,13,23].includes(index))c=reload();
  if(id<24)vm.runInContext('advance()',c);
 }
 c.expected={ending,stars};
 vm.runInContext(`
   assert.equal(e.id,24);assert.equal(total+g.stars(s),expected.stars);
   assert($('article').innerHTML.includes(expected.ending));notebook();
   assert.equal(($('dialog div').innerHTML.match(/Kararın ·/g)||[]).length,24,'Son akşamın kararı eksik');
   advance()
 `,c);
 c=reload();
 vm.runInContext("assert.equal(e.id,1);assert.equal(total,0);assert.equal(journal.length,0)",c);
 console.log('Kayıttan final',ending,stars)
}
