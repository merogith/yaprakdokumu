import {readFileSync} from 'node:fs';
import {model} from './model.mjs';
export const data=Object.fromEntries(['characters','bonds','episodes','personal','common','rules','retorts','parallels','story','family'].map(key=>[key,JSON.parse(readFileSync(new URL('../data/'+key+'.json',import.meta.url)))]));
export const game=model(data);
