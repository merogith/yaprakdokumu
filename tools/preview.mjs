import {data} from './load.mjs';
import {readFileSync as read} from 'node:fs';
import {output} from './output.mjs';
import {createHash} from 'node:crypto';
const path=p=>new URL('../'+p,import.meta.url);
const template=read(path('design/sofra.template'),'utf8');
const src=['model','story','family'].map(name=>read(path('tools/'+name+'.mjs'),'utf8').replace('export function','function')).join('\n');
const css=[1,2,3,4].map(n=>'.pg'+n+'{background-image:url(data:image/webp;base64,'+read(path('design/kadro'+n+'.webp')).toString('base64')+')}').join('\n');
const file=p=>read(path('design/'+p),'utf8');
const embed=(name,mime)=>'url(data:'+mime+';base64,'+read(path('design/'+name)).toString('base64')+')';
const fonts=['fraunces','nunito'].flatMap(family=>['latin-ext','latin'].map(subset=>{
 const name=family==='fraunces'?'Fraunces':'Nunito';
 const range=subset==='latin'?'U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2190-2193,U+2212':'U+0100-02FF,U+0300-036F,U+1E00-1EFF,U+20A0-20CF';
 return '@font-face{font-family:'+name+';font-weight:200 900;font-display:swap;unicode-range:'+range+';src:'+embed('fonts/'+family+'-'+subset+'.woff2','font/woff2')+' format("woff2")}';
})).join('\n');
const art=['sofra','salon'].map((name,i)=>(i?'.salon':'.wood,.ft-wood')+'{background-image:'+embed(name+'.webp','image/webp')+'}').join('\n');
const licenses=['fraunces','nunito'].map(name=>file('fonts/'+name+'-LICENSE.txt').trim()).join('\n\n');
const scenes=['mevsimler','mekan1','mekan2','tekin1','tekin2','tekin3'].map((name,i)=>
 (i<3?'.yd-bank-'+i:'.ft-pg-'+(i-3))+'{background-image:'+embed(name+'.webp','image/webp')+'}').join('\n');
const blocks={STYLE:['sofra','hikaye','family'].map(k=>file(k+'.css')).join('\n'),PORTRAITS:[fonts,art,css,scenes].join('\n'),ICONS:file('simgeler.svg'),
 LICENSES:licenses.replaceAll('&','&amp;').replaceAll('<','&lt;'),MODEL:src,MOTION:file('hareket.js'),DATA:JSON.stringify(data).replaceAll('<','\\u003c')};
blocks.STORY=file('family.js')+'\n'+file('hikaye.js');
const html=template.replace(/\b(STYLE|PORTRAITS|ICONS|MODEL|MOTION|DATA|LICENSES|STORY)\b/g,k=>blocks[k]);
const worker=read(path('design/sw.template'),'utf8');
const hash=createHash('sha256').update(html).update(worker);
for(const file of ['app.webmanifest','simge192.png','simge512.png'])hash.update(read(path(file)));
output(path('index.html'),html);
output(path('sw.js'),worker.replace('BUILD_HASH',hash.digest('hex').slice(0,16)));
