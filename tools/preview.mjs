import {data} from './load.mjs';
import {readFileSync as read} from 'node:fs';
import {output} from './output.mjs';
const path=p=>new URL('../'+p,import.meta.url);
const template=read(path('design/sofra.template'),'utf8');
const src=read(path('tools/model.mjs'),'utf8').replace('export function model','function model');
const css=[1,2,3,4].map(n=>'.pg'+n+'{background-image:url(data:image/webp;base64,'+read(path('design/kadro'+n+'.webp')).toString('base64')+')}').join('\n');
output(path('index.html'),template.replace('MODEL',()=>src).replace('DATA',()=>JSON.stringify(data).replaceAll('<','\\u003c')).replace('PORTRAITS',()=>css));
