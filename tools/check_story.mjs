import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {storyModel} from './story.mjs';
const episodes=JSON.parse(readFileSync(new URL('../data/story.json',import.meta.url)));
const game=storyModel(episodes);
const club=JSON.parse(readFileSync(new URL('../data/episodes.json',import.meta.url)));
for(const week of club)assert.equal(episodes[week.tv-1].source,week.source,'Sofra bölüm adresi '+week.tv);
const ids=new Set(), links=new Set(), titles=new Set(), actions=new Set(), results=new Set();
let count=0, echoes=0;
assert.equal(episodes.length,174);
const lengths=[38,42,38,41,15];
let start=1;
for(const [i,n] of lengths.entries()){
 const season=episodes.filter(e=>e.season===i+1);
 assert.equal(season.length,n);
 assert.equal(season[0].id,start);start+=n;
}
function unique(set,x){
 assert(x && !/[<>]/.test(x) && !set.has(x),x);
 set.add(x);
}
for(const [i,e] of episodes.entries()){
 assert.equal(e.id,i+1);
 unique(ids,String(e.id));unique(titles,e.title);unique(links,e.source);
 const special={47:'-parca-1',67:'-1-parca'};
 assert.match(e.source,new RegExp('^https://www[.]kanald[.]com[.]tr/yaprakdokumu/(bolumler/)?'+e.id+'-bolum'+(special[e.id]||'')+'(/\\d+)?$'));
 assert(e.scene.length>=34 && e.scene.length<=245,e.id);
 assert(e.role && e.other && e.role!==e.other,e.id);
 assert([2,3].includes(e.options.length));
 for(const [j,o] of e.options.entries()){
  unique(actions,o.action);unique(results,o.result);
  assert(o.action.length<=54 && o.result.length>=22,e.id);
  assert(['B','G','Y'].includes(o.path));
  let picks=Array(i).fill(0);
  if(j===2){
   echoes++;
   const [id,k]=e.requires;
   assert(id>=1 && id<e.id && [0,1].includes(k));
   picks[id-1]=1-k;
   assert(!game.unlocked(picks));
   assert.throws(()=>game.replay([...picks,j]));
   picks[id-1]=k;
   assert(game.unlocked(picks));
  }
  const state=game.replay([...picks,j]);
  assert.equal(state.scores[o.path],picks.filter((p,t)=>episodes[t].options[p].path===o.path).length+1);
  count++;
 }
 assert.notEqual(e.options[0].path,e.options[1].path,e.id);
 assert.equal(new Set(e.options.map(o=>o.path)).size,e.options.length);
}
assert.equal(echoes,28);assert.equal(count,376);
assert.equal(new Set(episodes.map(e=>e.role)).size,16);
assert.equal(game.replay([0,0]).leading,'G','Eşitlikte son tercih');
assert.equal(game.replay([1,1]).leading,'B','Eşitlikte son tercih');
for(const bad of [[-1],[0.2],['0'],[2],[null],Array(175).fill(0),{}])assert.throws(()=>game.replay(bad));
for(const path of ['B','G','Y']){
 const picks=episodes.map(e=>Math.max(0,e.options.slice(0,2).findIndex(o=>o.path===path)));
 assert.equal(game.replay(picks).ending,path);
}
console.log('5 sezon, 174 bölüm, '+count+' seçim, '+echoes+' koşullu yol ve üç son doğrulandı.');
