import { wedding } from './config';

export const panel = 390;
export type Paint = string | CanvasGradient;
export type Button = (key: string, label: string, x: number, y: number, w: number, h: number,
  action: () => void, background: string, foreground: string, radius?: number) => void;

export interface Layout {
  height: number;
  guest: string;
  box(x: number, y: number, w: number, h: number, paint: Paint, radius?: number, stroke?: string): void;
  line(x1: number, y1: number, x2: number, y2: number, color: string, dashes?: number[]): void;
  text(value: string, x: number, y: number, size: number, color: string, options?: TextOptions): void;
  paragraph(value: string, x: number, y: number, width: number, size: number, color: string, options?: TextOptions): void;
  photo(index: number, x: number, y: number, w: number, h: number, options?: PhotoOptions): void;
  circle(x: number, y: number, radius: number, color: string, stroke?: string): void;
  gradient(y: number, h: number, top: string, bottom: string): CanvasGradient;
  button: Button;
  open(): void;
  jump(y: number): void;
  showPhoto(index: number): void;
  map(): void;
  calendar(): void;
  rsvp(): void;
  video(x: number, y: number, w: number, h: number): void;
}

export interface TextOptions {
  align?: CanvasTextAlign;
  font?: 'serif' | 'sans' | 'mono';
  bold?: boolean;
  italic?: boolean;
  maxWidth?: number;
}

export interface PhotoOptions {
  shape?: 'arch' | 'circle';
  mono?: boolean;
  position?: number;
}

const darkRed = '#711f2c';
const news = '#f6efdf';
const black = '#28221f';
const fern = '#243d2d';
const ivory = '#f8f3e6';
const pastel = '#e5ead7';
const film = '#171512';
const silver = '#f6ebd8';
const gold = '#d6b884';
const teal = '#113e47';
const airmail = '#f9f0dc';
const rust = '#9f3926';
const blue = '#2237a7';
const museum = '#f4f1e9';
const lime = '#edec8a';

const left: TextOptions = { align: 'left' };
const right: TextOptions = { align: 'right' };
const label: TextOptions = { font: 'sans', bold: true };
const leftLabel: TextOptions = { ...label, align: 'left' };
const mono: TextOptions = {font: 'mono'};
const italic: TextOptions = {italic: true};

export const scrollHeights = {1: 1410, 2: 1860, 5: 1400} as const;
export const filmChapters = ['Prolog', 'Hari pernikahan', 'Galeri', 'Konfirmasi'] as const;
export const passportTabs = ['Perjalanan', 'Acara', 'Foto'] as const;

export function newspaperCover(d: Layout) {
  const h = d.height;
  d.box(0, 0, panel, h, news);
  d.box(18, 19, 354, 29, darkRed);
  d.text('EDISI PERNIKAHAN', 29, 34, 10, news, leftLabel);
  d.text(wedding.shortDate, 361, 34, 10, news, {...mono, align: 'right'});
  d.text('The Wedding Post', 17, 84, 36, black, {...left, bold: true, maxWidth: 356});
  d.line(18, 113, 372, 113, black);
  d.photo(0, 18, 127, 354, h * .33, {mono: true});
  const y = 145 + h * .33;
  d.text('Dane & Nadia', 18, y + 10, 31, black, left);
  d.line(18, y + 33, 372, y + 33, darkRed);
  d.text(wedding.dateLabel, 18, y + 53, 13, black, {...left,maxWidth:204});
  d.text(wedding.address, 372, y + 53, 12, black, {...right,maxWidth:135});
  d.button('open','Baca edisi pernikahan  →', 18, h - 61, 354, 43, d.open, darkRed, news);
}

export function newspaper(d: Layout) {
  d.box(0, 0, panel, scrollHeights[1], news);
  d.text('THE WEDDING POST', 20, 36, 28, black, {...left, bold:true});
  d.line(20, 60, 370, 60, darkRed);
  d.text('Acara pernikahan', 20, 106, 32, black, left);
  d.text(wedding.dateLabel, 20, 142, 13, darkRed, leftLabel);
  d.line(20, 164, 370, 164, black);
  d.line(195, 175, 195, 301, black);
  for (const [x, title, time] of [[20, 'Akad nikah', wedding.akad],[209,'Resepsi',wedding.reception]] as const) {
    d.text(title, x, 205, 21, black, left);
    d.text(time, x, 240, 12, black, left);
    d.text(wedding.venue, x, 273, 12, black, left);
  }
  d.line(20, 311, 370, 311, black);
  d.button('map', 'Lokasi ↗', 20, 330, 166, 40, d.map, black, news);
  d.button('calendar','Simpan tanggal ↓', 204, 330, 166, 40, d.calendar, darkRed, news);

  d.text('Kisah kami', 20, 438, 31, black, left);
  d.photo(1, 20, 473, 163, 227, {mono:true, position:.3});
  d.button('photo-1','Lihat foto', 32,650,100,34,()=>d.showPhoto(1),black,news);
  d.paragraph('Sebuah pertemuan sederhana memberi kami alasan untuk saling mengenal. Hari ini kami siap memulai babak baru bersama.', 203, 499, 155, 15, black, left);
  d.text('Dane & Nadia', 203, 669, 19, darkRed, {...left, italic:true});
  d.line(20, 740, 370, 740, black);
  d.text('Album pernikahan', 20, 781, 29, black, left);
  d.photo(2, 20, 814, 229, 255, {mono:true, position:.26});
  d.photo(3, 261, 814, 109, 255, {mono:true});
  d.button('photo-2', 'Perbesar foto', 34, 1016, 112, 36, () => d.showPhoto(2), black, news);
  d.button('photo-3', 'Perbesar', 268, 1016, 94, 36, () => d.showPhoto(3), black, news);
  d.line(20, 1110, 370, 1110, darkRed);
  d.text('Untuk tamu undangan', 20, 1159, 27, black, left);
  d.text(d.guest, 20, 1199, 17, black, {...left, maxWidth:350});
  d.button('rsvp','Konfirmasi kehadiran', 20, 1244, 350, 46, d.rsvp, darkRed, news);
  d.text('Foto contoh dari Pexels', 20, 1342, 10, black, {...mono, align:'left'});
}

export function gardenCover(d: Layout) {
  const h = d.height;
  d.box(0, 0, panel, h, fern);
  d.photo(0, 106, -18, 284, h, {position:.42});
  d.box(0, 0, 158, h, d.gradient(0, h, '#243d2d', '#15281f'));
  d.line(22, 26, 134, 26, '#d7bf8e');
  d.text('THE SECRET', 29, 53, 10, '#e8d2a8', leftLabel);
  d.text('GARDEN', 29, 69, 10, '#e8d2a8', leftLabel);
  d.circle(147, h*.45, 88, fern, '#d7bf8e');
  d.text('Dane', 129, h*.40, 42, ivory, italic);
  d.text('& Nadia', 147, h*.50, 37, ivory, italic);
  d.box(20, h - 140, 350, 120, ivory, 56);
  d.text(wedding.dateLabel, 195, h - 111, 14, fern);
  d.text(d.guest, 195, h - 87, 12, fern, {maxWidth:290});
  d.button('open','Buka undangan taman', 74, h - 69, 242, 39, d.open, fern, ivory, 20);
}

export function garden(d: Layout) {
  d.box(0, 0, panel, scrollHeights[2], ivory);
  d.line(195, 224, 195, 1475, '#b6bf9f', [2, 5]);
  d.circle(195, 54, 29, pastel);
  d.text(wedding.initials, 195, 55, 18, fern, italic);
  d.text('Tumbuh bersama', 195, 117, 37, fern, italic);
  d.paragraph('Kami mengundang keluarga dan sahabat untuk merayakan hari pernikahan kami.', 195, 163, 283, 15, fern);
  d.photo(1, 24, 248, 163, 281, {shape:'arch', position:.39});
  d.button('photo-1','Lihat foto', 50,479,111,34,()=>d.showPhoto(1),ivory,fern,17);
  d.text('Dane', 211, 340, 40, fern, {...left, italic:true});
  d.paragraph(wedding.groomParents, 211, 382, 147, 14, fern, left);
  d.photo(2, 203, 498, 163, 275, {shape:'arch'});
  d.button('photo-2','Lihat foto', 229,723,111,34,()=>d.showPhoto(2),ivory,fern,17);
  d.text('Nadia', 173, 625, 37, fern, {...right, italic:true});
  d.paragraph(wedding.brideParents, 173, 672, 143, 14, fern, right);

  d.box(32, 812, 326, 420, pastel, 84);
  d.text('Janji di taman', 195, 866, 32, fern, italic);
  d.text(wedding.dateLabel, 195, 908, 13, fern, label);
  d.line(82, 936, 308, 936, fern);
  d.text('Akad nikah', 88, 971, 16, fern, left);
  d.text(wedding.akad, 306, 971, 12, fern, right);
  d.text('Resepsi', 88, 1013, 16, fern, left);
  d.text(wedding.reception, 306, 1013, 12, fern, right);
  d.text(wedding.venue, 195, 1072, 21, fern);
  d.text(wedding.address, 195, 1097, 13, fern);
  d.button('map','Arah ke taman ↗', 59, 1137, 132, 39, d.map, fern, ivory, 20);
  d.button('calendar','Simpan tanggal', 199, 1137, 132, 39, d.calendar, fern, ivory, 20);

  d.photo(3, 39, 1281, 312, 291, {shape:'arch'});
  d.button('photo-3','Lihat foto', 114, 1517, 162, 36, () => d.showPhoto(3), ivory, fern, 18);
  d.text('Sampai jumpa di taman', 195, 1632, 27, fern, italic);
  d.button('rsvp','Konfirmasi & titipkan doa', 66, 1681, 258, 45, d.rsvp, fern, ivory, 23);
  d.text('Foto contoh dari Pexels', 195, 1783, 10, fern, label);
}

export function cinemaCover(d: Layout) {
  const h = d.height;
  d.photo(0, 0, 0, panel, h, {position:.36});
  d.box(0, 0, panel, h, d.gradient(0,h,'#00000058','#100b0af5'));
  d.box(19, 22, 352, 26, film);
  d.text('A FILM CALLED FOREVER', 195, 35, 10, gold, mono);
  d.text('Dane', 26, h*.51, 61, silver, {...leftLabel});
  d.text('& Nadia', 26, h*.51+55, 57, silver, {...leftLabel});
  d.line(27, h - 109, 361, h - 109, gold);
  d.text(wedding.dateLabel, 28, h - 87, 12, silver, {...mono, align:'left'});
  d.button('open','▶  Mulai film', 28, h - 61, 334, 43, d.open, silver, film, 22);
}

export function cinema(d: Layout, chapter: number, change: (index: number) => void) {
  const h = d.height;
  d.box(0, 0, panel, h, film);
  d.text(filmChapters[chapter], 24, 27, 11, gold, {...mono, align:'left'});
  d.text((chapter+1) + ' / 4', 366, 27, 11, gold, {...mono,align:'right'});
  d.line(24, 49, 366, 49, '#ffffff38');
  if (chapter === 0) {
    d.video(24, 68, 342, h*.39);
    d.box(24, 68, 342, h*.39, d.gradient(68,h*.39,'#00000000','#0000008d'));
    d.text('Dane & Nadia', 24, h*.63, 35, silver, left);
    d.paragraph('Berawal dari satu pertemuan. Kini kami siap menjalani cerita yang sama.', 24, h*.71, 324, 15, silver, left);
  }
  if (chapter === 1) {
    d.text('Hari pernikahan', 24, 91, 32, silver, left);
    d.text(wedding.dateLabel, 24, 125, 13, gold, leftLabel);
    d.box(24, 150, 342, h - 240, '#28231c', 4);
    d.text('Akad nikah', 44, 179, 18, silver, left);
    d.text(wedding.akad, 345, 179, 12, gold, right);
    d.line(44, 203, 345, 203, gold, [4,4]);
    d.text('Resepsi', 44, 225, 18, silver, left);
    d.text(wedding.reception, 345, 225, 12, gold, right);
    d.text(wedding.venue, 44, 267, 18, silver, left);
    d.button('map','Lokasi ↗', 44, h - 146, 131, 35, d.map, silver, film);
    d.button('calendar','Simpan tanggal', 187, h - 146, 158, 35, d.calendar, silver, film);
  }
  if (chapter === 2) {
    const ph = Math.min(271, (h-162)/2);
    for(let i=0;i<4;i++) {
      const x = 24 + (i%2)*175;
      const y = 67 + Math.floor(i/2)*(ph+12);
      d.photo(i, x, y, 166, ph, {position:.3});
      d.button('photo-'+i, 'Lihat foto '+(i+1), x+8, y+ph-37, 117, 30, () => d.showPhoto(i), film, silver, 15);
    }
  }
  if (chapter === 3) {
    d.photo(3, 24, 67, 342, h*.38, {position:.25});
    d.text('Sampai jumpa', 24, h*.61, 34, silver, left);
    d.text(d.guest, 24, h*.69, 15, gold, {...left,maxWidth:342});
    d.button('rsvp','Konfirmasi kehadiran', 24, h-137, 342, 42, d.rsvp, silver, film, 21);
  }

  d.line(24, h-69, 366, h-69, '#ffffff38');
  if(chapter > 0) d.button('prev','←  Kembali',24,h-54,120,37,()=>change(chapter-1),'#342d22',silver);
  if(chapter < 3) d.button('next','Bab berikutnya  →',201,h-54,165,37,()=>change(chapter+1),silver,film);
}

export function passportCover(d: Layout) {
  const h = d.height;
  d.box(0, 0, panel, h, airmail);
  d.photo(0, 0, 0, panel, h*.53, {position:.35});
  d.box(0, 0, panel, h*.53, d.gradient(0,h*.53,'#00000000','#113e4775'));
  d.box(16, h*.43, 358, h*.56-3, airmail, 12, teal);
  d.text('KARTU POS DARI BALI', 33, h*.49, 11, rust, leftLabel);
  d.text(wedding.couple, 32, h*.59, 36, teal, left);
  d.line(32, h*.655, 356, h*.655, teal, [3,4]);
  d.text('Untuk', 33, h*.705, 12, teal, leftLabel);
  d.text(d.guest, 33, h*.755, 17, teal, {...left,maxWidth:317});
  d.button('open','Buka kartu pos  →', 32, h-64, 326, 42, d.open, teal, airmail, 5);
}

export function passport(d: Layout, tab: number, change: (index: number) => void) {
  const h = d.height;
  d.box(0, 0, panel, h, airmail);
  for(let i=0;i<panel;i+=20) d.box(i,0,12,5,i%40===0?teal:rust);
  d.text('Postcards from Bali', 22, 40, 30, teal, left);
  passportTabs.forEach((name,index) => {
    d.button('tab-'+index,name,22+index*116,71,112,39,()=>change(index),
      tab===index?teal:'#e7dbc0',tab===index?airmail:teal,4);
  });

  if(tab===0){
    const ph = Math.min(h*.38,h-295);
    d.photo(1, 24, 128, 342, ph, {position:.22});
    d.text('Satu tujuan', 24, 156+ph, 33, teal, {...left, italic:true});
    d.paragraph('Kami menantikan pertemuan denganmu di Tanjung Benoa, Bali.', 24, 191+ph, 336, 15, teal, left);
    d.button('rsvp','Konfirmasi kehadiran', 24, h-60, 342, 42, d.rsvp, teal, airmail, 5);
  }
  if(tab===1){
    d.text(wedding.dateLabel, 22, 146, 16, teal, left);
    d.line(39, 186, 39, 303, rust, [3,4]);
    for(const [y,title,time] of [[194,'Akad nikah',wedding.akad],[250,'Resepsi',wedding.reception]] as const){
      d.circle(39,y,5,rust);
      d.text(title,58,y,18,teal,left);
      d.text(time,365,y,12,teal,right);
    }
    d.circle(39,304,5,rust);
    d.text(wedding.venue,58,304,18,teal,left);
    d.text(wedding.address,58,333,14,teal,left);
    d.button('map','Peta tujuan ↗', 22, h-62, 165, 43, d.map, teal, airmail, 5);
    d.button('calendar','Simpan tanggal', 201, h-62, 165, 43, d.calendar, rust, airmail, 5);
  }
  if(tab===2){
    const ph = (h-172)/2;
    for(let i=0;i<4;i++){
      const x=22+(i%2)*177;
      const y=129+Math.floor(i/2)*(ph+12);
      d.box(x,y,166,ph, '#fffcf3', 3);
      d.photo(i,x+8,y+8,150,ph-47,{position:.30});
      d.button('photo-'+i,'Buka foto '+(i+1),x+8,y+ph-35,150,29,()=>d.showPhoto(i), '#f0e5cd',teal,2);
    }
  }
}

export function museumCover(d: Layout) {
  const h = d.height;
  d.box(0, 0, panel, h, museum);
  d.box(0, 0, 121, h, blue);
  d.text('THE ART', 18, 43, 20, museum, leftLabel);
  d.text('OF US', 18, 70, 20, museum, leftLabel);
  d.circle(89, h*.35, 48, lime);
  d.photo(0, 113, 45, 253, h*.43, {position:.13});
  d.photo(1, 23, h*.49, 101, h*.23, {position:.3});
  d.text('Dane', 146, h*.59, 37, blue, leftLabel);
  d.text('& Nadia', 146, h*.68, 35, blue, leftLabel);
  d.text(wedding.shortDate, 149, h*.77, 12, blue, {...mono,align:'left'});
  d.button('open','Masuk ke galeri  →', 145, h-66, 220, 44, d.open, lime, blue);
}

export function exhibit(d: Layout, selected: number, select: (index: number) => void) {
  const photoHeight=Math.min(296,d.height-225);
  const strip=photoHeight+98;
  const events=strip+140;
  d.box(0, 0, panel, scrollHeights[5], museum);
  d.text('Galeri Dane & Nadia', 24, 39, 28, blue, leftLabel);
  d.line(24, 65, 366, 65, blue);
  d.photo(selected, 24, 83, 342, photoHeight, {position:.18});
  d.button('photo-featured','Perbesar foto', 36, photoHeight+35, 127, 37, () => d.showPhoto(selected), blue, museum);
  for(let i=0;i<4;i++){
    const x = 24+i*87;
    d.photo(i,x,strip,81,53,{position:.25});
    d.button('select-'+i, 'Foto '+(i+1), x, strip+53, 81, 31, () => select(i), selected===i?blue:lime, selected===i?museum:blue);
  }
  d.button('event-jump','Lihat jadwal pernikahan ↓', 24, strip+91, 342, 37, () => d.jump(events), blue, museum);

  d.box(0, events, 390, 437, blue);
  d.text('Jadwal pernikahan', 24, events+49, 28, museum, leftLabel);
  d.text(wedding.dateLabel, 24, events+95, 15, lime, leftLabel);
  for(const [offset,title,time] of [[153,'Akad nikah',wedding.akad],[223,'Resepsi',wedding.reception]] as const){
    d.line(24,events+offset-27,366,events+offset-27,museum);
    d.text(title,24,events+offset,18,museum,leftLabel);
    d.text(time,366,events+offset,12,museum,right);
  }
  d.text(wedding.venue, 24, events+294, 21, lime, leftLabel);
  d.text(wedding.address, 24, events+324, 14, museum, left);
  d.button('map','Lihat lokasi ↗',24,events+367,162,40,d.map,lime,blue);
  d.button('calendar','Simpan tanggal',203,events+367,163,40,d.calendar,museum,blue);

  d.text('Sampai jumpa,', 24, 1148, 31, blue, leftLabel);
  d.text(d.guest, 24, 1193, 18, blue, {...left,maxWidth:341});
  d.button('rsvp','Konfirmasi & ucapan',24,1241,342,45,d.rsvp,lime,blue);
  d.text('Foto contoh dari Pexels',24,1340,10,blue,{...mono,align:'left'});
}
