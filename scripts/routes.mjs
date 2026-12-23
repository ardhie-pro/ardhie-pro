import {mkdir,readFile,writeFile} from 'node:fs/promises';
import ts from 'typescript';

const directory = 'dist/collection/';
for (const [name, source] of [['enhancements','collection-enhancements'], ['book','lookbook']]) {
  const {outputText} = ts.transpileModule(await readFile('src/' + source + '.ts','utf8'), {
    compilerOptions: {target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None},
  });
  await writeFile(directory + name + '.js', outputText);
}
const canva = ts.transpileModule(await readFile('src/canva-invitation.ts','utf8'), {
  compilerOptions: {target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None},
});
await writeFile('dist/canva/player.js',canva.outputText);

const original = await readFile('dist/index.html','utf8');
for (const route of ['1','original']) {
  await mkdir('dist/' + route,{recursive:true});
  await writeFile('dist/' + route + '/index.html',original);
}

const themes = ['editorial','garden-romance','balinese-sunset','timeless-javanese','modern-love','canva-floral'];
for(const [index, name] of themes.entries()){
  const route = 'dist/' + (index+2);
  const invitation = await readFile(directory + 'index-' + name + '.html','utf8');
  await mkdir(route,{recursive:true});
  const numbered = invitation
    .replaceAll('src="assets/', 'src="../collection/assets/')
    .replace(/src="(invitation|enhancements)\.js(?=["?])/g, 'src="../collection/$1.js')
    .replace(/href="(polish|photo-cover)\.css"/g, 'href="../collection/$1.css"')
    .replace('href="index.html" data-collection', 'href="../" data-collection')
    .replace('href="lookbook.html#', 'href="../lookbook/#');
  await writeFile(route + '/index.html', numbered);
}
const catalog = await readFile(directory + 'index.html','utf8');
const online = catalog
  .replaceAll('src="assets/', 'src="./collection/assets/')
  .replaceAll('src="../timeless/', 'src="./timeless/')
  .replaceAll('src="../canva/', 'src="./canva/')
  .replace('href="catalog.css', 'href="./collection/catalog.css')
  .replace('href="lookbook.html"', 'href="./lookbook/"')
  .replace(/href="[^"]+" data-route="(\d+)"/g, 'href="./$1/" data-route="$1"');
await writeFile('dist/index.html',online);
await writeFile('dist/404.html',online);
await writeFile('dist/.nojekyll','');
const book = await readFile(directory + 'lookbook.html','utf8');
await mkdir('dist/lookbook',{recursive:true});
await writeFile('dist/lookbook/index.html',book
  .replace('href="book.css','href="../collection/book.css')
  .replace('src="book.js','src="../collection/book.js')
  .replaceAll('href="index.html"','href="../"'));
console.log('Katalog, lookbook, dan tujuh undangan siap.');
