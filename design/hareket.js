// Kartlar düğmelerle, klavyeyle veya yatay sürüklemeyle oynanabilir.
const normalMotion=()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let lastFrame=null;
function animateTurn(){
 if(typeof window==='undefined')return;
 const article=$('article'),portraits=[...document.querySelectorAll('.seat')];
 const rects=new Map(portraits.map(el=>[el.dataset.person,el.getBoundingClientRect()]));
 const from=lastFrame;
 lastFrame={phase,rects,stats:[...s.stats],night:e.id};
 document.querySelector('.stack .back')?.remove();
 if(from&&keyboardMode){
  if(from.phase!==phase)$('nav button').focus({preventScroll:true});
  else if(phase==='seat')portraits.find(el=>el.dataset.person===focusedSeat)?.focus({preventScroll:true});
 }
 if(!from||!normalMotion()||!article.animate)return;
 const ease='cubic-bezier(.18,.85,.25,1)';
 // Ekranda zaten yer değiştirmiş portreleri önceki konumdan yeni koltuklarına taşı.
 if(phase==='seat'&&from.phase==='seat'&&from.night===e.id){
  for(const el of portraits){
   const start=from.rects.get(el.dataset.person),end=rects.get(el.dataset.person);
   if(!start)continue;
   const x=start.left-end.left,y=start.top-end.top;
   if(Math.abs(x)+Math.abs(y)>3){
    el.animate([{transform:'translate('+x+'px,'+y+'px)',zIndex:4},
     {transform:'translate('+x/2+'px,'+(y/2+(x>0?16:-16))+'px) scale(1.06)',zIndex:4,offset:.46},
     {transform:'none',zIndex:4}],{duration:380,easing:ease});
   }else if(el.classList.contains('hot'))el.animate([{transform:'scale(.93)'},{transform:'scale(1.07)'},{transform:'none'}],{duration:250,easing:ease});
  }
 }
 if(from.phase!==phase){
  const dir=choice==='left'?-1:1;
  // Kartın sırtı dönene kadar cevap kapalı kalır. DOM'da tek bir karar kartı bulunur.
  if(phase==='reply'){
   const back=document.createElement('div');
   back.className='back';back.setAttribute('aria-hidden','true');back.innerHTML=icon('leaf');
   article.after(back);
   const turn=back.animate([{transform:'rotateY(0)'},{transform:'rotateY('+(dir*90)+'deg)'}],
    {duration:125,easing:'ease-in',fill:'forwards'});
   turn.onfinish=()=>back.remove();
  }
  const entry=phase==='reply'
   ?[{opacity:0,transform:'rotateY('+(-dir*90)+'deg)'},{opacity:1,transform:'rotateY('+(-dir*64)+'deg)',offset:.22},{transform:'rotateY('+(dir*4)+'deg)',offset:.77},{transform:'none'}]
   :[{opacity:.25,transform:'translateY(17px) rotate(-3deg) scale(.97)'},{opacity:1,transform:'translateY(-3px) rotate(.55deg)',offset:.74},{transform:'none'}];
  article.animate(entry,{duration:phase==='end'?440:phase==='reply'?270:310,delay:phase==='reply'?120:0,fill:'backwards',easing:ease});
  if(phase==='card')$('.seat.hot')?.animate([{transform:'scale(.95)'},{transform:'scale(1.06)'},{transform:'none'}],{duration:340,easing:ease});
  if(phase==='end')article.querySelectorAll('.earned').forEach((el,i)=>el.animate([
   {opacity:0,transform:'translateY(-8px) rotate(-60deg) scale(.5)'},
   {opacity:1,transform:'scale(1.2)',offset:.65},{transform:'none'}
  ],{delay:165+100*i,duration:330,easing:ease,fill:'backwards'}));
 }
 document.querySelectorAll('.meter').forEach((el,i)=>{
  const change=s.stats[i]-from.stats[i];
  if(!change)return;
  el.querySelector('u').animate([{width:from.stats[i]+'%'},{width:s.stats[i]+'%'}],{duration:460,easing:ease});
  if(phase!=='reply'&&!(phase==='seat'&&from.phase==='seat'))return;
  const tag=document.createElement('span');
  tag.textContent=fmt(change);tag.className='float';tag.setAttribute('aria-hidden','true');el.append(tag);
  const a=tag.animate([{opacity:0,transform:'translateY(-10px)'},{opacity:1,transform:'translateY(0)',offset:.25},{opacity:1,offset:.68},{opacity:0,transform:'translateY(8px)'}],{duration:1030,easing:'ease-out'});
  a.onfinish=()=>tag.remove();
 });
}
let keyboardMode=false,focusedSeat=null;
function bindCards(){
 const card=$('article');
 let gesture=null;
 document.addEventListener('keydown',ev=>{keyboardMode=true;focusedSeat=ev.target.closest('.seat')?.dataset.person});
 document.addEventListener('pointerdown',()=>keyboardMode=false,true);
 card.addEventListener('pointerdown',ev=>{
  if(phase!=='card'||ev.button!==0||!ev.isPrimary||ev.target.closest('button,a'))return;
  gesture={id:ev.pointerId,x:ev.clientX,y:ev.clientY,state:s};
  card.setPointerCapture(ev.pointerId);
 });
 function clear(){
  gesture=null;card.style.transform='';
  document.querySelectorAll('.picked').forEach(b=>b.classList.remove('picked'));
 }
 card.addEventListener('pointermove',ev=>{
  if(gesture?.id!==ev.pointerId)return;
  const x=ev.clientX-gesture.x,y=ev.clientY-gesture.y;
  if(Math.abs(y)>Math.abs(x)&&Math.abs(y)>12)return clear();
  if(normalMotion())card.style.transform='translateX('+Math.max(-14,Math.min(x*.15,14))+'px) rotate('+Math.max(-3,Math.min(3,x/32))+'deg)';
  document.querySelectorAll('.choice').forEach((b,i)=>b.classList.toggle('picked',Math.abs(x)>=62&&Math.abs(x)>1.45*Math.abs(y)&&i===(x<0?0:1)));
 });
 card.addEventListener('pointerup',ev=>{
  if(gesture?.id!==ev.pointerId)return;
  const x=ev.clientX-gesture.x,y=ev.clientY-gesture.y;
  const valid=s===gesture.state&&phase==='card'&&Math.abs(x)>=62&&Math.abs(x)>1.45*Math.abs(y);
  clear();
  if(valid)choose(x<0?'left':'right');
 });
 for(const type of ['pointercancel','lostpointercapture'])card.addEventListener(type,clear);
}
if(typeof window!=='undefined')bindCards();
