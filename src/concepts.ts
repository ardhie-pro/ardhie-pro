import { wedding } from './config';
import { concepts } from './concept-config';
import {
  panel, scrollHeights, filmChapters, passportTabs, newspaperCover, newspaper,
  gardenCover, garden, cinemaCover, cinema, passportCover, passport,
  museumCover, exhibit, type Layout, type Paint, type PhotoOptions, type TextOptions,
} from './invitation-layouts';

const id = Number(location.pathname.match(/\/([1-5])\/?$/)?.[1] || 1);
const theme = concepts[id-1];
const base = import.meta.env.BASE_URL;
const guest = (new URLSearchParams(location.search).get('kepada') || wedding.guest).slice(0, 65);
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d')!;
const covers = [newspaperCover, gardenCover, cinemaCover, passportCover, museumCover];
const length = id === 1 || id === 2 || id === 5 ? scrollHeights[id] : 0;
const toolbarHeight = 47;

for (const attribute of ['marginwidth','marginheight','leftmargin','topmargin']) document.body.setAttribute(attribute,'0');
document.body.setAttribute('bgcolor', theme.bg);
document.title = wedding.couple + ' — ' + theme.name;
document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme.bg);
canvas.setAttribute('aria-label', theme.name + '. Undangan pernikahan Dane dan Nadia.');
document.body.append(canvas);

const photos = Array.from({length: 4}, (_, index) => {
  const image = new Image();
  image.src = base + 'concepts/' + id + '/' + index + '.jpg';
  return image;
});
const music = document.createElement('audio');
music.hidden = true;
music.src = base + 'music/' + theme.music;
music.loop = true;
music.preload = 'metadata';
music.volume = .45;
document.body.append(music);
const musicChannel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('dane-nadia-music') : null;
musicChannel?.addEventListener('message', () => music.pause());
music.addEventListener('play', () => musicChannel?.postMessage('pause-other-themes'));

const video = document.createElement('video');
if (id === 3) video.src = base + 'media/ocean.mp4';
video.preload = 'none';
video.muted = true;
video.loop = true;
video.playsInline = true;
addEventListener('pagehide', () => {music.pause(); video.pause();});

let width = 0, height = 0, sidebarWidth = 0, panelX = 0, panelScale = 1, contentHeight = 0;
let scroll = 0, scrollTarget = 0, opened = false, chapter = 0, passportTab = 0, selectedPhoto = 0;
let focused = '', toast = '', toastUntil = 0, lastFrame = 0;

type Hit = {
  x: number; y: number; right: number; bottom: number;
  action: () => void; label: string; toolbar: boolean;
};
const hits = new Map<string, Hit>();
const controls = new Map<string, HTMLButtonElement>();
let drawingToolbar = false;

function resize() {
  width = innerWidth;
  height = innerHeight - 5;
  sidebarWidth = width >= 810 ? width - Math.min(520, Math.max(340, Math.round(width * .35))) : 0;
  const available = width - sidebarWidth;
  panelScale = Math.min(available / panel, (height - toolbarHeight) / 435);
  panelX = sidebarWidth + (available - panel * panelScale) / 2;
  contentHeight = (height - toolbarHeight) / panelScale;
  // Canvas dimensions match pointer coordinates without CSS sizing.
  canvas.width = width;
  canvas.height = height;
  ctx.imageSmoothingQuality = 'high';
  jump(scrollTarget);
}
resize();
addEventListener('resize', resize);

function box(x:number,y:number,w:number,h:number,paint:Paint,radius=0,stroke?:string) {
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,radius);
  ctx.fillStyle = paint;
  ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
}
function circle(x:number,y:number,radius:number,paint:string,stroke?:string) {
  ctx.beginPath();
  ctx.arc(x,y,radius,0,Math.PI*2);
  ctx.fillStyle=paint;
  ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
}
function line(x1:number,y1:number,x2:number,y2:number,color:string,dashes:number[] = []) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.setLineDash(dashes);
  ctx.beginPath();
  ctx.moveTo(x1,y1);
  ctx.lineTo(x2,y2);
  ctx.stroke();
  ctx.restore();
}
function gradient(y:number,h:number,top:string,bottom:string) {
  const paint = ctx.createLinearGradient(0,y,0,y+h);
  paint.addColorStop(0,top);
  paint.addColorStop(1,bottom);
  return paint;
}
function font(size:number,options:TextOptions) {
  const families = { sans:'Arial, sans-serif', serif:'Georgia, serif', mono:'Consolas, monospace' };
  return (options.italic ? 'italic ' : '') + (options.bold ? '700 ' : '') + size + 'px ' + families[options.font || 'serif'];
}
function text(value:string,x:number,y:number,size:number,color:string,options:TextOptions = {}) {
  ctx.font=font(size,options);
  ctx.fillStyle=color;
  ctx.textAlign=options.align || 'center';
  ctx.textBaseline='middle';
  if(options.maxWidth) ctx.fillText(value,x,y,options.maxWidth);
  else ctx.fillText(value,x,y);
}
function paragraph(value:string,x:number,y:number,maxWidth:number,size:number,color:string,options:TextOptions = {}) {
  ctx.font=font(size,options);
  let row='', offset=0;
  for(const word of value.split(' ')){
    const candidate=row ? row+' '+word : word;
    if(row && ctx.measureText(candidate).width > maxWidth){
      text(row,x,y+offset,size,color,options);
      row=word;
      offset+=size*1.5;
    }else row=candidate;
  }
  if(row) text(row,x,y+offset,size,color,options);
}
function photo(index:number,x:number,y:number,w:number,h:number,options:PhotoOptions = {}) {
  const top=ctx.getTransform().transformPoint({x,y}).y;
  if(top > height || top+h*ctx.getTransform().d < 0) return;
  ctx.save();
  ctx.beginPath();
  if(options.shape==='circle') ctx.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);
  else ctx.roundRect(x,y,w,h,options.shape==='arch' ? [w/2,w/2,0,0] : 0);
  ctx.clip();
  box(x,y,w,h,theme.accent);
  const image=photos[index];
  if(image.complete && image.naturalWidth) {
    const zoom=Math.max(w/image.naturalWidth,h/image.naturalHeight);
    if(options.mono) ctx.filter='grayscale(1)';
    ctx.drawImage(image,x+(w-image.naturalWidth*zoom)/2,
      y+(h-image.naturalHeight*zoom)*(options.position ?? .45),image.naturalWidth*zoom,image.naturalHeight*zoom);
  }
  ctx.restore();
}
function motionFrame(x:number,y:number,w:number,h:number) {
  photo(1,x,y,w,h,{position:.3});
  if(video.readyState < 2 || video.paused) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x,y,w,h);
  ctx.clip();
  const zoom=Math.max(w/video.videoWidth,h/video.videoHeight);
  ctx.drawImage(video,x+(w-video.videoWidth*zoom)/2,y+(h-video.videoHeight*zoom)/2,
    zoom*video.videoWidth,zoom*video.videoHeight);
  ctx.restore();
}

function button(key:string,label:string,x:number,y:number,w:number,h:number,action:()=>void,background:string,foreground:string,radius=0) {
  const matrix = ctx.getTransform();
  const start = matrix.transformPoint({x,y});
  const end = matrix.transformPoint({x:x+w,y:y+h});
  hits.set(key,{x:start.x,y:start.y,right:end.x,bottom:end.y,action,label,toolbar:drawingToolbar});
  if(end.y < 0 || start.y > height) return;
  box(x,y,w,h,background,radius);
  text(label,x+w/2,y+h/2,12,foreground,{font:'sans',maxWidth:w-14});
  if(focused===key){
    ctx.strokeStyle=foreground;
    ctx.lineWidth=2;
    ctx.strokeRect(x+2,y+2,w-4,h-4);
  }
}
function syncControls() {
  for(const [key,hit] of hits) {
    let element = controls.get(key);
    if(!element) {
      element=document.createElement('button');
      element.type='button';
      element.onclick = event => {
        event.stopPropagation();
        hits.get(key)?.action();
      };
      element.onfocus = () => {
        focused=key;
        const current = hits.get(key);
        if(!current || current.toolbar || !length || !opened) return;
        if(current.y < 0 || current.bottom > height-toolbarHeight) {
          jump(scroll + current.y/panelScale - 34);
        }
      };
      element.onblur = () => {focused='';};
      controls.set(key,element);
      canvas.append(element);
    }
    if(element.textContent!==hit.label) element.textContent=hit.label;
    element.hidden=false;
  }
  for(const [key,element] of controls) if(!hits.has(key)) element.hidden=true;
}
function notify(message:string) {
  toast=message;
  toastUntil=performance.now()+4200;
}
function jump(position:number) {
  const maxScroll = opened ? Math.max(0,length-contentHeight) : 0;
  scrollTarget=Math.max(0,Math.min(maxScroll,position));
}
function playMusic() {
  void music.play().catch(() => notify('Tekan Putar musik untuk mencoba lagi.'));
}
function open() {
  opened=true;
  scroll=0;
  jump(0);
  playMusic();
  if(id===3 && !prefersReducedMotion.matches) void video.play().catch(() => {});
}
function changeChapter(index:number) {
  chapter = Math.max(0,Math.min(filmChapters.length-1,index));
  if(chapter===0 && !prefersReducedMotion.matches) void video.play().catch(() => {});
  else video.pause();
}
function map() {
  window.open(wedding.mapUrl,'_blank','noopener,noreferrer');
}
function calendar() {
  const start = new Date(wedding.date);
  const end = new Date(start.getTime()+6*3600000);
  const format = (date:Date) => date.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const body = [
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Dane Nadia//Wedding//ID',
    'BEGIN:VEVENT','UID:dane-nadia@wedding.local','DTSTAMP:'+format(new Date()),
    'DTSTART:'+format(start),'DTEND:'+format(end),
    'SUMMARY:Pernikahan Dane dan Nadia','LOCATION:'+wedding.venue+' - '+wedding.address,
    'END:VEVENT','END:VCALENDAR',
  ].join('\r\n');
  const url=URL.createObjectURL(new Blob([body],{type:'text/calendar;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='dane-nadia.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
}
function dialog(title:string) {
  const element=document.createElement('dialog');
  const heading=document.createElement('h2');
  heading.textContent=title;
  element.append(heading);
  element.addEventListener('close',() => element.remove());
  return element;
}
function closeButton(element:HTMLDialogElement,label='Tutup') {
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.onclick=() => element.close();
  return button;
}
function showPhoto(index:number) {
  if(document.querySelector('dialog')) return;
  const source=photos[index];
  if(!source.naturalWidth) return;
  const element=dialog('Foto '+(index+1));
  const image=document.createElement('img');
  const scale=Math.min((width-75)/source.naturalWidth,(height-185)/source.naturalHeight,1);
  image.src=source.src;
  image.alt='Foto contoh pengantin dari Pexels';
  image.width=Math.max(1,Math.floor(source.naturalWidth*scale));
  image.height=Math.max(1,Math.floor(source.naturalHeight*scale));
  const credit=document.createElement('p');
  credit.textContent='Foto contoh dari Pexels';
  element.append(image,credit,closeButton(element));
  document.body.append(element);
  element.showModal();
}
function rsvp() {
  if(document.querySelector('dialog')) return;
  const element=dialog('Untuk Dane & Nadia');
  const form=document.createElement('form');
  const note=document.createElement('p');
  note.textContent='Konfirmasi dan ucapan demo disimpan di browser ini.';
  const name=document.createElement('input');
  name.required=true;
  name.maxLength=70;
  name.placeholder='Nama Anda';
  const attendance=document.createElement('select');
  for(const value of ['Hadir','Tidak hadir','Masih menunggu']) attendance.add(new Option(value,value));
  const message=document.createElement('textarea');
  message.maxLength=500;
  message.rows=4;
  message.cols=26;
  const fields = [['Nama',name],['Kehadiran',attendance],['Ucapan',message]] as const;
  form.append(note);
  for(const [caption,input] of fields){
    const row=document.createElement('p');
    const label=document.createElement('label');
    label.append(caption+' ',input);
    row.append(label);
    form.append(row);
  }
  const submit=document.createElement('button');
  submit.type='submit';
  submit.textContent='Simpan';
  form.append(submit,' ',closeButton(element,'Batal'));
  name.oninput=() => name.setCustomValidity('');
  form.onsubmit=event => {
    event.preventDefault();
    if(!name.value.trim()){
      name.setCustomValidity('Isi nama terlebih dahulu.');
      name.reportValidity();
      return;
    }
    try {
      const stored=JSON.parse(localStorage.getItem('dane-nadia-responses')||'[]');
      const responses=Array.isArray(stored)?stored:[];
      responses.push({name:name.value.trim(),attendance:attendance.value,message:message.value,
        theme:theme.name,time:new Date().toISOString()});
      localStorage.setItem('dane-nadia-responses', JSON.stringify(responses));
      element.close();
      notify('Terima kasih. Jawaban demo tersimpan.');
    } catch {
      note.textContent='Jawaban belum tersimpan. Penyimpanan browser tidak tersedia.';
    }
  };
  element.append(form);
  document.body.append(element);
  element.showModal();
}
function chooseTheme() {
  if(document.querySelector('dialog')) return;
  const element=dialog('Pilihan undangan');
  const query=location.search;
  for(const [path,name] of [['original','Timeless Original'],...concepts.map(item=>[String(item.id),item.name])] as const){
    const row=document.createElement('p');
    const link=document.createElement('a');
    link.href=base+path+'/'+query;
    link.textContent=name;
    row.append(link);
    element.append(row);
  }
  element.append(closeButton(element));
  document.body.append(element);
  element.showModal();
}

function sidebar() {
  if(!sidebarWidth) return;
  photo(0,0,0,sidebarWidth,height,{mono:id===1,position:id===5?.12:.32});
  box(0,0,sidebarWidth,height,gradient(0,height,'#140e0a15','#140e0ad4'));
  const center=sidebarWidth/2;
  line(28,25,sidebarWidth-28,25,'#faf4dfad');
  line(28,height-25,sidebarWidth-28,height-25,'#faf4dfad');
  text(theme.name,center,height*.635,15,'#fff5df',{font:'sans',maxWidth:sidebarWidth-50});
  text(wedding.couple,center,height*.53,Math.min(61,sidebarWidth*.095),'#fff8ec',
    {italic:id===2||id===4,font:id===5?'sans':'serif',bold:id===5,maxWidth:sidebarWidth-50});
}
function toolbar() {
  drawingToolbar=true;
  const y=height-toolbarHeight;
  box(sidebarWidth,y,width-sidebarWidth,toolbarHeight,theme.bg);
  line(sidebarWidth,y,width,y,id===3?'#ffffff33':'#00000029');
  button('themes','Pilih konsep ▾',panelX+8,y+8,110,31,chooseTheme,theme.ink,theme.bg,15);
  if(opened){
    const rightEdge=panelX+panel*panelScale;
    button('music',music.paused?'♫ Putar':'♫ Jeda',rightEdge-87,y+8,79,31,
      ()=>music.paused?playMusic():music.pause(),theme.ink,theme.bg,15);
    button('home','Sampul',panelX+(panel*panelScale-65)/2,y+8,65,31,()=>{
      opened=false;scroll=0;jump(0);chapter=0;passportTab=0;music.pause();video.pause();
    },theme.bg,theme.ink);
  }
  drawingToolbar=false;
}
function render(now:number) {
  requestAnimationFrame(render);
  if(document.hidden || now-lastFrame<32) return;
  lastFrame=now;
  scroll = prefersReducedMotion.matches ? scrollTarget : scroll+(scrollTarget-scroll)*.21;
  hits.clear();
  box(0,0,width,height,theme.bg);
  sidebar();
  ctx.save();
  ctx.beginPath();
  ctx.rect(sidebarWidth,0,width-sidebarWidth,height-toolbarHeight);
  ctx.clip();
  ctx.translate(panelX,0);
  ctx.scale(panelScale,panelScale);
  if(opened && length) ctx.translate(0,-scroll);
  const layout:Layout={height:contentHeight,guest,box,line,text,paragraph,photo,circle,gradient,button,
    open,jump,showPhoto,map,calendar,rsvp,video:motionFrame};
  if(!opened) covers[id-1](layout);
  else if(id===1) newspaper(layout);
  else if(id===2) garden(layout);
  else if(id===3) cinema(layout,chapter,changeChapter);
  else if(id===4) passport(layout,passportTab,index=>passportTab=index);
  else exhibit(layout,selectedPhoto,index=>selectedPhoto=index);
  ctx.restore();
  toolbar();
  syncControls();
  if(toast && now<toastUntil) {
    const toastWidth=Math.min(panel*panelScale-16,320);
    const x=panelX+(panel*panelScale-toastWidth)/2;
    box(x,height-95,toastWidth,36,theme.ink,8);
    text(toast,x+toastWidth/2,height-77,11,theme.bg,{font:'sans',maxWidth:toastWidth-12});
  }
}
requestAnimationFrame(render);

canvas.addEventListener('click',event=>{
  if(event.target!==canvas) return;
  const bounds=canvas.getBoundingClientRect();
  const x=event.clientX-bounds.left,y=event.clientY-bounds.top;
  for(const hit of [...hits.values()].reverse()) {
    if(!hit.toolbar && (x<sidebarWidth || y>=height-toolbarHeight)) continue;
    if(x>=hit.x && x<=hit.right && y>=hit.y && y<=hit.bottom){hit.action();break;}
  }
});
canvas.addEventListener('wheel',event=>{
  if(!opened || !length || event.offsetX<sidebarWidth) return;
  event.preventDefault();
  jump(scrollTarget+event.deltaY/panelScale);
},{passive:false});
let touchX=0,touchY=0,touchDelta=0;
canvas.addEventListener('touchstart',event=>{
  touchX=event.touches[0].clientX;
  touchY=event.touches[0].clientY;
  touchDelta=0;
},{passive:true});
canvas.addEventListener('touchmove',event=>{
  if(!opened || touchX<sidebarWidth) return;
  event.preventDefault();
  touchDelta=event.touches[0].clientX-touchX;
  if(length) {
    jump(scrollTarget+(touchY-event.touches[0].clientY)/panelScale);
    touchY=event.touches[0].clientY;
  }
},{passive:false});
canvas.addEventListener('touchend',()=>{
  if(opened && id===3 && Math.abs(touchDelta)>45) changeChapter(chapter+Math.sign(-touchDelta));
});
addEventListener('keydown',event=>{
  if(!opened || document.querySelector('dialog')) return;
  if(id===3 && ['ArrowLeft','ArrowRight'].includes(event.key)){
    event.preventDefault();
    changeChapter(chapter+(event.key==='ArrowRight'?1:-1));
  }
  if(!length) return;
  const keys:Record<string,number>={ArrowDown:85,ArrowUp:-85,PageDown:contentHeight*.78,PageUp:-contentHeight*.78};
  if(event.key in keys){event.preventDefault();jump(scrollTarget+keys[event.key]);}
  if(event.key==='Home'){event.preventDefault();jump(0);}
  if(event.key==='End'){event.preventDefault();jump(length);}
});
