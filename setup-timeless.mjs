import {mkdir,writeFile} from 'node:fs/promises';
const base='https://cdn.wevitation.com/v3/34a41eb8-f115-430b-8384-165f671ab776/';
const assets={
 'cover.jpg':'cover/34a41eb8-f115-430b-8384-165f671ab776_background_1.jpg',
 'portrait.jpg':'cover/34a41eb8-f115-430b-8384-165f671ab776_background_2.jpg',
 'bride.jpg':'photos/34a41eb8-f115-430b-8384-165f671ab776_bride1.jpg',
 'groom.jpg':'photos/34a41eb8-f115-430b-8384-165f671ab776_bride2.jpg',
 'gallery-1.jpg':'gallery/Yws8Eq2k70ehkcbGzf9E1bbXYxuMyhkcH0OOLe5M.jpg',
 'gallery-2.png':'gallery/YJShSSw9iuiAz21d9GivTI1PFbe7dG4tDtbv6kS5.png',
 'gallery-3.png':'gallery/HDBJrrvjrq2JkLKrSWv9afg5NHgBkDKZqXH3xRUo.png',
 'gallery-4.png':'gallery/lzfvU4Ya91Nq96xoID02dlxsHWXms83ykKAut9SE.png'
};
await mkdir('public/timeless',{recursive:true});
await Promise.all(Object.entries(assets).map(async([name,path])=>{const r=await fetch(base+path);if(!r.ok)throw Error(`${name}: ${r.status}`);const bytes=Buffer.from(await r.arrayBuffer());await writeFile('public/timeless/'+name,bytes);console.log(`${name}: ${bytes.length} bytes`);}));
await writeFile('public/timeless/SOURCES.txt','Referensi desain dan foto contoh: https://www.wevitation.com/demo/timeless-snapshot\nFoto demo berasal dari CDN Wevitation. Implementasi TypeScript/Canvas dibuat ulang untuk pratinjau lokal. Ganti foto demo dengan foto pasangan klien sebelum penerbitan.\n'+Object.entries(assets).map(([name,path])=>`${name}: ${base+path}`).join('\n'));
