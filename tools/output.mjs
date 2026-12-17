import {readFileSync, writeFileSync} from 'node:fs';

// İzleyici ve CI yalnız karşılaştırır. Geliştiricinin derleme komutları dosyayı üretir.
export function output(path,content){
 if(!process.argv.includes('--check'))return writeFileSync(path,content);
 if(readFileSync(path,'utf8')!==content)throw Error('Derleme güncel değil: '+path.pathname.split('/').pop());
}
