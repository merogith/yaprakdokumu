// Yalnızca seçilen şıklar saklanır. Puanlar ve açılan yollar her seferinde
// aynı sırayla hesaplanır. Kayıt uyumu için mevcut şıkların sırasını koru.
export function storyModel(episodes){
 const tracks=['B','G','Y'];
 const names={B:'Bağ',G:'Gerçek',Y:'Özgürlük'};
 const seasons=[...new Set(episodes.map(e=>e.season))].map(season=>episodes.filter(e=>e.season===season));
 const endings={
  B:['Bir tabak daha','Trabzon’da ilk pazar. Ayşe masayı sayarken Hayriye bir tabak daha çıkarıyor. Haber vermeden gelen çocuğun yeri artık baştan hazır. Kapı çalınca kimse yerinden sıçramıyor.'],
  G:['Açık defter','Ahu yıllar sonra defteri bulduğunda sayfalarda üstü çizilenler bile okunuyor. Leyla kızının yanına oturup en zor sayfayı açıyor. Bu evde hiçbir sorunun cevabı artık “büyüyünce” değil.'],
  Y:['Ayrı anahtarlar','Hayriye beş anahtarı tek halkadan çıkarıyor. Her çocuğuna birer tane veriyor. Yaz gelince mektuplar başka başka yerlerden geliyor, hepsinde aynı soru var. “Anne, bu yaz sen bize gelir misin?”']
 };
 function available(e,picks){
  if(!e?.requires)return false;
  const [id,side]=e.requires;
  return id<=picks.length && picks[id-1]===side;
 }
 function replay(picks){
  if(!Array.isArray(picks)||picks.length>episodes.length)throw Error('Geçersiz bölüm dizisi');
  const scores={B:0,G:0,Y:0},last={B:-1,G:-1,Y:-1},roles=new Map();
  let special=0;
  for(let i=0;i<picks.length;i++){
   const k=picks[i],e=episodes[i];
   if(!Number.isInteger(k)||k<0||k>1+Number(available(e,picks)))throw Error('Geçersiz seçim · '+e.id);
   const path=e.options[k].path;
   scores[path]++;last[path]=i;
   roles.set(e.role,i);
   if(k===2)special++;
  }
  const leading=tracks.slice().sort((a,b)=>scores[b]-scores[a]||last[b]-last[a])[0];
  return {scores,roles,special,leading,ending:picks.length===episodes.length?leading:null};
 }
 return {names,tracks,seasons,endings,available,unlocked:picks=>available(episodes[picks.length],picks),replay};
}
