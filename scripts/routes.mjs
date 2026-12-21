import {mkdir,copyFile,writeFile} from 'node:fs/promises';
for(let id=1;id<=5;id++){await mkdir(`dist/${id}`,{recursive:true});await copyFile('dist/index.html',`dist/${id}/index.html`);}
await mkdir('dist/original',{recursive:true});await copyFile('dist/index.html','dist/original/index.html');
await copyFile('dist/index.html','dist/404.html');await writeFile('dist/.nojekyll','');
console.log('Five static routes ready: /1 /2 /3 /4 /5');
