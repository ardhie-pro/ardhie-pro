interface Theme {
  name: string; slug: string; tone: string; wash: string; colors: string[];
  type: string; opening: string; details: string; photoPrefix?: string; photoPaths?: string[]; photoOrder?: number[];
}
const original: Theme = {
  name:'Original krem-sepia',slug:'original',tone:'#564130',wash:'#f8f4e8',colors:['#F8F4E8','#211D18','#D7C7A3'],
  type:'Serif klasik dengan bingkai krem.',opening:'Sampul potret membuka rangkaian foto dan detail acara.',
  details:'Siapkan potret vertikal berdua, foto masing-masing, dan beberapa momen candid dengan cahaya hangat.',
  photoPaths:['cover.jpg','portrait.jpg','gallery-1.jpg','gallery-2.png','gallery-4.png'].map(file => '../timeless/'+file),
};
const themes: Theme[] = [
  original,
  {name:'The Editorial',slug:'editorial',tone:'#711f2c',wash:'#f8f3e8',colors:['#F8F3E8','#241C19','#9E514F'],type:'Serif tebal dan judul besar.',opening:'Foto terbuka dari tengah seperti halaman majalah.',details:'Jadwal akad dan resepsi langsung terlihat setelah sampul. Cocok untuk potret formal dan foto monokrom.',photoOrder:[2,3]},
  {name:'Garden Romance',slug:'garden-romance',tone:'#31462c',wash:'#edf0df',colors:['#F8F6E9','#31462C','#758955'],type:'Serif miring dengan bingkai lengkung.',opening:'Lingkaran melebar seperti bunga yang mekar.',details:'Tampilkan foto outdoor, buket, atau potret dengan cahaya alami.',photoOrder:[3,1,2]},
  {name:'Balinese Sunset',slug:'balinese-sunset',tone:'#622f26',wash:'#f6e7d7',colors:['#F6E7D7','#522B1F','#A8583E'],type:'Serif hangat dengan kontras terang dan gelap.',opening:'Foto bergeser vertikal seperti rol film.',details:'Pakai potret golden hour, lanskap pantai, atau foto siluet.',photoOrder:[2,3]},
  {name:'Timeless Javanese',slug:'timeless-javanese',tone:'#244437',wash:'#f5efdf',colors:['#F5EFDF','#244437','#B49357'],type:'Serif klasik dengan garis emas tipis.',opening:'Lima foto sampul bisa digeser ke samping sebelum undangan dibuka.',details:'Contoh memakai satu seri foto pengantin Jawa. Siapkan potret berdua, potret masing-masing, dan detail busana adat.',photoPrefix:'javanese-portrait'},
  {name:'Modern Love',slug:'modern-love',tone:'#633e34',wash:'#f9f1e9',colors:['#F9F1E9','#392522','#996551'],type:'Judul sans tebal dan bingkai polaroid.',opening:'Foto polaroid terangkat untuk menampilkan pesan.',details:'Galeri tampil sebelum jadwal. Isi dengan foto candid, studio, dan detail kecil yang berarti.'},
  {name:'Floral Velvet',slug:'canva-floral',tone:'#405132',wash:'#f1e9dc',colors:['#344129','#4B1519','#F1E9DC'],type:'Tipografi skrip, bingkai renda, dan tirai hijau.',opening:'Ketuk amplop bersegel untuk membuka kartu.',details:'Potret nuansa taman, foto candid, dan potret pasangan di dalam bingkai.',photoPaths:['page-1.webp','photo-2.webp','photo-3.webp','photo-4.webp','photo-5.webp'].map(file=>'../canva/'+file)},
];
const options = [
  'Nama tamu pada sampul', 'Hitung mundur', 'Jadwal akad dan resepsi', 'Tautan Google Maps',
  'Simpan tanggal ke kalender', 'Kisah pasangan', 'Galeri foto', 'Musik pembuka', 'RSVP dan ucapan',
];
const photoLabels = ['Sampul','Potret utama','Kisah pertama','Kisah kedua','Penutup'];
const pageTitles = ['Sampul','Daftar isi',...themes.map(theme => theme.name),'Panduan foto','Pilihan elemen'];
const pageIds = ['sampul','daftar-isi',...themes.map(theme => theme.slug),'panduan-foto','pilihan-elemen'];
const pages = document.querySelector<HTMLElement>('#pages')!;
const chapters = document.querySelector<HTMLElement>('#chapters')!;
const chapterChoice = document.querySelector<HTMLSelectElement>('#chapter-choice')!;
const previous = document.querySelector<HTMLButtonElement>('#previous')!;
const next = document.querySelector<HTMLButtonElement>('#next')!;
const progress = document.querySelector<HTMLElement>('#progress')!;
const dialog = document.querySelector<HTMLDialogElement>('#photo-dialog')!;
const dialogImage = dialog.querySelector('img')!;
const numberedRoute = location.pathname.endsWith('/lookbook/');
const assetRoot = numberedRoute ? '../collection/assets/' : 'assets/';
const originalDemo = numberedRoute ? '../1/' : 'https://ardhie-pro.github.io/ardhie-pro/1/';
const demo = (theme: Theme, index: number) => theme === original ? originalDemo : numberedRoute ? '../' + (index+1) + '/' : 'index-' + theme.slug + '.html';
const photo = (theme: Theme, index: number) => theme.photoPaths?.[index] ?? assetRoot + (theme.photoPrefix ?? theme.slug) + '-' + (theme.photoOrder?.[index] ?? index) + '.jpg';
const section = (id: string, classes: string, content: string) =>
  '<section id="' + id + '" class="page ' + classes + '" aria-labelledby="' + id + '-title">' + content + '</section>';
const thumb = (theme: Theme, index: number) =>
  '<button type="button" class="thumb-example" data-photo="' + photo(theme,index) + '" data-alt="Contoh ' + photoLabels[index].toLowerCase() + ' untuk ' + theme.name + '">' +
  '<img src="' + photo(theme,index) + '" alt="" loading="lazy"><span>' + photoLabels[index] + '</span></button>';
const pageLink = (id: string, name: string) => '<a href="#'+id+'">'+name+'</a>';

pages.insertAdjacentHTML('beforeend',section('sampul','cover',
  '<div><p class="kicker">Dane &amp; Nadia</p><h1 id="sampul-title">Wedding <i>lookbook.</i></h1>'+
  '<p class="lede">Tujuh pilihan undangan dengan contoh foto dan elemen yang bisa kamu pilih untuk hari pernikahanmu.</p>'+
  '<div class="cover-actions"><a class="cta" href="#daftar-isi">Buka lookbook →</a>'+
  '<a class="cta cover-original" href="'+originalDemo+'">Original krem-sepia ↗</a></div></div><div class="cover-collage" aria-hidden="true">'+
  '<img class="cover-portrait" src="'+photo(original,0)+'" alt="" fetchpriority="high">'+
  '<div class="cover-side">'+[themes[4],themes[1]].map(theme=>'<img src="'+photo(theme,0)+'" alt="">').join('')+'</div></div>'));

pages.insertAdjacentHTML('beforeend',section('daftar-isi','',
  '<p class="kicker">Koleksi undangan</p><h2 id="daftar-isi-title">Daftar isi</h2>'+
  '<p class="lede">Bandingkan karakter tiap tema, lalu lihat pilihan foto dan elemen untuk undanganmu.</p>'+
  '<div class="toc-grid">'+pageIds.slice(2).map((id,index)=>pageLink(id,pageTitles[index+2])).join('')+'</div>'));

for(const [index,theme] of themes.entries()){
  const chips=theme.colors.map(color=>'<span class="swatch"><i style="--chip:'+color+'" aria-hidden="true"></i>'+color+'</span>').join('');
  pages.insertAdjacentHTML('beforeend',section(theme.slug,'theme-page',
    '<div class="theme-content" style="--tone:'+theme.tone+';--wash:'+theme.wash+'">'+
    '<h2 id="'+theme.slug+'-title">'+theme.name+'</h2><div class="design-grid">'+
    '<button class="theme-cover" type="button" data-photo="'+photo(theme,0)+'" data-alt="Contoh sampul '+theme.name+'" aria-label="Perbesar sampul">'+
    '<img src="'+photo(theme,0)+'" alt="" loading="lazy"></button>'+
    '<div class="theme-meta"><h3>Palet warna</h3><div class="swatches">'+chips+'</div>'+
    '<h3>Judul &amp; pembuka</h3><p>'+theme.type+' '+theme.opening+'</p>'+
    '<h3>Foto yang cocok</h3><p>'+theme.details+'</p></div></div>'+
    '<div class="examples"><h3>Contoh penempatan foto</h3><div class="photo-strip">'+
    photoLabels.slice(0,theme.photoOrder?.length ?? photoLabels.length).map((_,i)=>thumb(theme,i)).join('')+'</div></div>'+
    '<div class="theme-actions"><a class="cta" href="'+demo(theme,index)+'">Buka demo ↗</a>'+
    '<button type="button" class="cta alt" data-select-theme="'+theme.slug+'">Pilih tema ini →</button></div></div>'));
}

pages.insertAdjacentHTML('beforeend',section('panduan-foto','',
  '<h2 id="panduan-foto-title">Foto yang bisa kamu siapkan</h2>'+
  '<p class="lede">Mulai dari 5 foto beresolusi asli. Sisakan ruang di atas kepala agar wajah tetap terlihat di layar HP.</p>'+
  '<div class="photo-guide">'+[
    [themes[4],0,'Sampul · 1 foto','Pilih potret vertikal dengan wajah di tengah dan ruang di atas untuk nama.'],
    [themes[2],2,'Kisah & galeri · 3 foto','Campurkan potret dekat, foto seluruh badan, dan satu detail seperti buket atau cincin.'],
    [themes[5],4,'Penutup · 1 foto','Pilih ekspresi candid atau foto dengan ruang kosong untuk tulisan terima kasih.'],
  ].map(([theme,index,name,copy])=>'<figure><img src="'+photo(theme as Theme,index as number)+'" alt="Contoh '+name+'" loading="lazy"><figcaption><strong>'+name+'</strong><p>'+copy+'</p></figcaption></figure>').join('')+
  '</div><p class="lede">Foto dalam lookbook ini adalah contoh dari paket tema. Untuk undangan jadi, siapkan foto yang ingin kamu tampilkan.</p>'));

pages.insertAdjacentHTML('beforeend',section('pilihan-elemen','',
  '<h2 id="pilihan-elemen-title">Susun pilihanmu</h2>'+
  '<p class="lede">Pilih tema dan centang bagian yang kamu inginkan. Salin ringkasannya untuk disampaikan ke pembuat undangan.</p>'+
  '<div class="choices"><div><label for="theme-choice"><strong>Tema pilihan</strong></label><select id="theme-choice">'+
  themes.map(theme=>'<option value="'+theme.slug+'">'+theme.name+'</option>').join('')+
  '</select><fieldset><legend>Elemen undangan</legend>'+
  options.map((option,index)=>'<label class="choice"><input type="checkbox" value="'+option+'" '+([2,3,6,7].includes(index)?'checked':'')+'>'+option+'</label>').join('')+
  '</fieldset></div><div><label for="summary"><strong>Ringkasan pilihan</strong></label><textarea id="summary" readonly></textarea>'+
  '<div class="copy-row"><button class="cta" id="copy" type="button">Salin ringkasan</button><span id="copy-status" role="status"></span></div>'+
  '<p class="hint">RSVP dan ucapan pada demo tersimpan di browser.</p></div></div>'));

chapters.innerHTML=pageIds.map((id,index)=>pageLink(id,pageTitles[index])).join('');
chapterChoice.innerHTML=pageIds.map((id,index)=>'<option value="'+id+'">'+pageTitles[index]+'</option>').join('');
const themeChoice=document.querySelector<HTMLSelectElement>('#theme-choice')!;
const summary=document.querySelector<HTMLTextAreaElement>('#summary')!;
const copyStatus=document.querySelector<HTMLElement>('#copy-status')!;
const checkboxes=Array.from(pages.querySelectorAll<HTMLInputElement>('input[type=checkbox]'));
const sections=Array.from(pages.querySelectorAll<HTMLElement>('.page'));
const links=Array.from(chapters.querySelectorAll('a'));
let active=0;

function display() {
  active=Math.max(0,pageIds.indexOf(location.hash.slice(1)));
  sections.forEach((element,index)=>element.hidden=index!==active);
  links.forEach((link,index)=>index===active?link.setAttribute('aria-current','page'):link.removeAttribute('aria-current'));
  chapterChoice.value=pageIds[active];
  previous.disabled=active===0;
  next.disabled=active===sections.length-1;
  progress.textContent=(active+1)+' / '+sections.length;
  window.scrollTo(0,0);
}
function move(step: number) {
  const destination=pageIds[active+step];
  if(destination) location.hash=destination;
}
function updateSummary() {
  const title=themeChoice.selectedOptions[0].textContent;
  const parts=checkboxes.filter(box=>box.checked).map(box=>'• '+box.value);
  summary.value=['Pilihan undangan',title,'','Elemen yang dipilih',...parts,'','Foto: sampul, kisah & galeri, dan penutup.'].join('\n');
  copyStatus.textContent='';
}
pages.addEventListener('click',event=>{
  const button=(event.target as HTMLElement).closest<HTMLButtonElement>('button');
  if(button?.dataset.photo) {
    dialogImage.src=button.dataset.photo;
    dialogImage.alt=button.dataset.alt || 'Contoh foto undangan';
    dialog.showModal();
  }
  if(button?.dataset.selectTheme) {
    themeChoice.value=button.dataset.selectTheme;
    updateSummary();
    location.hash='pilihan-elemen';
  }
});
dialog.querySelector('button')!.onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{if(event.target===dialog) dialog.close();});
previous.onclick=()=>move(-1);
next.onclick=()=>move(1);
chapterChoice.onchange=()=>{ location.hash=chapterChoice.value; };
themeChoice.onchange=updateSummary;
checkboxes.forEach(box=>box.onchange=updateSummary);
document.querySelector<HTMLButtonElement>('#copy')!.onclick=async()=>{
  try{await navigator.clipboard.writeText(summary.value);copyStatus.textContent='Ringkasan disalin.';}
  catch{summary.select();copyStatus.textContent='Ringkasan dipilih. Tekan Ctrl+C untuk menyalin.';}
};
addEventListener('hashchange',display);
addEventListener('keydown',event=>{
  if(dialog.open || (event.target as HTMLElement).closest('input,select,textarea,button,a')) return;
  if(event.key==='ArrowRight') move(1);
  if(event.key==='ArrowLeft') move(-1);
});
updateSummary();
display();
