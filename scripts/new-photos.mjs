import{mkdir,writeFile}from'node:fs/promises';
const groups=[
 [[14557584,'Mehmet Turgut Kirkgoz'],[5729205,'Jin Wedding'],[11588741,'TH Team'],[34250533,'Rafi Sariadi']],
 [[37188040,'Mehmet Altintas'],[27060172,'Casper Somia'],[29624052,'Masood Aslami'],[26741258,'Anna Frolova']],
 [[13470059,'Marvin Malmis Ponce'],[34905647,'Ricky S'],[33677398,'Ruyat Supriazi'],[33986841,'Studio Dreamview']],
 [[27442594,'Alexander Mass'],[16625636,'Josh Withers'],[5085331,'Jonathan Borba'],[6543009,'Risa Nagasaka']],
 [[17845908,'Diep Bui'],[10792761,'Thieu Hoang Phuoc'],[5902752,'Ahmad Zakaria'],[36119010,'Juriadi Paddo']]
];
const credits=[];
for(let group=0;group<groups.length;group++){
 await mkdir(`public/concepts/${group+1}`,{recursive:true});
 await Promise.all(groups[group].map(async([id,author],i)=>{const url=`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600&q=88`;const r=await fetch(url);if(!r.ok)throw Error(`${id}: ${r.status}`);const buffer=Buffer.from(await r.arrayBuffer());const file=`concepts/${group+1}/${i}.jpg`;await writeFile('public/'+file,buffer);credits.push({theme:group+1,file,id,author,source:`https://www.pexels.com/photo/${id}/`});console.log(`${file}: ${buffer.length} bytes`);}));
}
await writeFile('public/concepts/credits.json',JSON.stringify(credits,null,2));
await writeFile('public/concepts/SOURCES.md','# Foto baru untuk lima konsep\n\nFoto stok pengantin untuk contoh desain; tidak menyatakan identitas orang dalam foto sebagai Dane dan Nadia.\n\nLisensi Pexels: https://www.pexels.com/license/\n\n'+credits.map(c=>`- Konsep ${c.theme}, ${c.file}: ${c.author} — ${c.source}`).join('\n')+'\n');
