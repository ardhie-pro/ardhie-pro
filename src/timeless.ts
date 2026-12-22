import {wedding as w} from './config';
import {concepts} from './concept-config';

// A fresh Canvas implementation of the supplied visual reference; no CSS.
const theme={id:0,name:'Timeless Original',paper:'#f8f4e8',ink:'#211d18',white:'#fffdf7',accent:'#d7c7a3',tint:'#00000000',filter:'none',motif:'none',video:'flowers.mp4',music:'emerald.wav',musicTitle:'Evergreen Waltz'};
const assetBase=import.meta.env.BASE_URL;
const cream:string=theme.paper,ink:string=theme.ink,white:string=theme.white,shadow:string=theme.id===3?'#071226':theme.ink;
document.title=`${w.couple} — ${theme.name}`;document.body.setAttribute('bgcolor',cream);
document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme.ink);
const c=document.createElement('canvas');const g=c.getContext('2d')!;
for(const [key,value] of Object.entries({marginwidth:'0',marginheight:'0',leftmargin:'0',topmargin:'0'}))document.body.setAttribute(key,value);
c.setAttribute('aria-label',`Undangan pernikahan ${w.bride} dan ${w.groom}. Tekan Tab untuk navigasi, panah untuk menggulir isi undangan.`);document.body.append(c);
const files=['cover.jpg','portrait.jpg','bride.jpg','groom.jpg','gallery-1.jpg','gallery-2.png','gallery-3.png','gallery-4.png','venue-flowers.jpg'];
const venuePhoto=files.indexOf('venue-flowers.jpg');
const images=files.map(file=>{const im=new Image();im.src=`${assetBase}timeless/${file}`;return im;});
const video=document.createElement('video');video.src=`${assetBase}media/${theme.video}`;video.loop=true;video.muted=true;video.playsInline=true;
const audio=document.createElement('audio');audio.src=`${assetBase}music/${theme.music}`;audio.loop=true;audio.preload='auto';audio.volume=.45;audio.hidden=true;document.body.append(audio);
const musicChannel=typeof BroadcastChannel==='function'?new BroadcastChannel('dane-nadia-music'):null;
musicChannel?.addEventListener('message',()=>audio.pause());
audio.addEventListener('play',()=>musicChannel?.postMessage('pause-other-themes'));
audio.addEventListener('error',()=>note('Musik gagal dimuat. Klik tombol musik untuk mencoba lagi.'));
addEventListener('pagehide',()=>audio.pause());
async function playMusic(){try{await audio.play();}catch{note('Klik Putar musik untuk memulai instrumental.');}}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=innerWidth,H=innerHeight,left=0,panel=0,scale=1,viewH=0,scroll=0,target=0,opened=false,coverAlpha=1,motion=!reduced,videoMode=false,last=0,time=0,focused='',toast='',toastEnd=0;
const guest=(new URLSearchParams(location.search).get('kepada')||w.guest).slice(0,65);
type Hit={x:number;y:number;w:number;h:number;action:()=>void};
const hits=new Map<string,Hit>(),buttons=new Map<string,HTMLButtonElement>();
const sections={home:0,couple:0,event:0,story:0,gallery:0,rsvp:0,wish:0,closing:0,end:0};
const eventHeight=1000,chapterGap=116;
const chapterSepia='#594333',chapterSepiaClear='#59433300';
function size(){W=innerWidth;H=innerHeight-5;left=W>=850?Math.floor(W*.65):0;panel=W-left;scale=panel/430;viewH=H/scale;c.width=W;c.height=H;const vh=Math.max(viewH,620);sections.couple=vh+550;sections.event=sections.couple+1400;sections.story=sections.event+eventHeight+chapterGap;sections.gallery=sections.story+760;sections.rsvp=sections.gallery+1140;sections.wish=sections.rsvp+430;sections.closing=sections.wish+690;sections.end=sections.closing+600;target=Math.min(target,sections.end-viewH);}
size();addEventListener('resize',size);
function rect(x:number,y:number,w:number,h:number,fill:string|CanvasGradient,r=0,stroke?:string){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke();}}
function txt(s:string,x:number,y:number,size=16,color=ink,align:CanvasTextAlign='center',italic=false,sans=false){g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.font=`${italic?'italic ':''}${size}px ${sans?'Arial, sans-serif':'Georgia, "Times New Roman", serif'}`;g.fillText(s,x,y);}
function rule(x:number,y:number,x2:number,y2:number,color=white){g.beginPath();g.strokeStyle=color;g.lineWidth=1;g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();}
function paragraph(s:string,x:number,y:number,width=320,size=15,color=ink,italic=false){g.font=`${italic?'italic ':''}${size}px Georgia, serif`;const lines:string[]=[];let line='';for(const word of s.split(' ')){const next=line?`${line} ${word}`:word;if(g.measureText(next).width>width&&line){lines.push(line);line=word;}else line=next;}if(line)lines.push(line);lines.forEach((s,i)=>txt(s,x,y+i*size*1.65,size,color,'center',italic));return lines.length*size*1.65;}
function photograph(id:number,x:number,y:number,w:number,h:number,shade=0,position=.45){const im=images[id];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();rect(x,y,w,h,theme.accent);if(im.complete&&im.naturalWidth){const z=Math.max(w/im.naturalWidth,h/im.naturalHeight);g.filter=theme.filter;g.drawImage(im,x+(w-im.naturalWidth*z)/2,y+(h-im.naturalHeight*z)*position,im.naturalWidth*z,im.naturalHeight*z);g.filter='none';}rect(x,y,w,h,theme.tint);if(shade)rect(x,y,w,h,`rgba(0,0,0,${shade})`);g.restore();}
function gradient(x:number,y:number,w:number,h:number){const gr=g.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,`${shadow}08`);gr.addColorStop(.35,`${shadow}18`);gr.addColorStop(1,`${shadow}e8`);rect(x,y,w,h,gr);}
function ornament(x:number,y:number,size:number){g.save();g.translate(x,y);g.scale(size,size);g.strokeStyle=theme.accent;g.fillStyle=theme.accent;g.globalAlpha=.7;g.lineWidth=1;
 if(theme.motif==='leaves'){g.beginPath();g.moveTo(0,60);g.bezierCurveTo(30,20,-20,-25,20,-70);g.stroke();for(let i=0;i<6;i++){g.beginPath();g.ellipse(i%2?15:-3,40-i*19,6,18,i%2?.6:-.6,0,Math.PI*2);g.stroke();}}
 if(theme.motif==='petals'){for(let i=0;i<7;i++){g.save();g.rotate(i*Math.PI*2/7);g.beginPath();g.ellipse(0,-25,13,29,0,0,Math.PI*2);g.stroke();g.restore();}g.beginPath();g.arc(0,0,8,0,Math.PI*2);g.stroke();}
 if(theme.motif==='stars'){for(const [xx,yy,s] of [[0,0,22],[-35,-33,9],[34,29,7]]){rule(xx-s,yy,xx+s,yy,theme.accent);rule(xx,yy-s,xx,yy+s,theme.accent);}}
 if(theme.motif==='sun'){g.beginPath();g.arc(0,10,37,Math.PI,Math.PI*2);g.stroke();rule(-58,10,58,10,theme.accent);for(let i=0;i<9;i++){const a=Math.PI+i*Math.PI/8;rule(Math.cos(a)*45,10+Math.sin(a)*45,Math.cos(a)*57,10+Math.sin(a)*57,theme.accent);}}
 if(theme.motif==='moon'){g.beginPath();g.arc(0,0,38,.55,Math.PI*1.65);g.bezierCurveTo(-12,-42,-5,29,32,20);g.stroke();for(let i=0;i<3;i++){const xx=36+i*14,yy=-30+i*23;rule(xx-5,yy,xx+5,yy,theme.accent);rule(xx,yy-5,xx,yy+5,theme.accent);}}
 g.restore();}
function note(s:string){toast=s;toastEnd=performance.now()+4200;}
function go(y:number){if(!opened)return;target=Math.max(0,Math.min(sections.end-viewH,y));}
function button(key:string,label:string,x:number,y:number,w:number,h:number,action:()=>void,fill=ink,color=cream,size=13){
 const m=g.getTransform();const p=m.transformPoint({x,y});const q=m.transformPoint({x:x+w,y:y+h});hits.set(key,{x:p.x,y:p.y,w:q.x-p.x,h:q.y-p.y,action});
 if(!buttons.has(key)){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=e=>{e.stopPropagation();hits.get(key)?.action();};b.onfocus=()=>{focused=key;if(key.startsWith('gallery-photo-'))go(sections.gallery+250);if(key==='rsvp')go(sections.rsvp);if(key==='wish')go(sections.wish);if(key.startsWith('calendar-')||key==='map')go(sections.event+150);};b.onblur=()=>focused='';c.append(b);buttons.set(key,b);}buttons.get(key)!.textContent=label;
 if(key.startsWith('gallery-photo-'))buttons.get(key)!.setAttribute('aria-label',`Perbesar foto ${Number(key.split('-').at(-1))+1}`);
 if(key==='gallery-prev'||key==='gallery-next')buttons.get(key)!.setAttribute('aria-label',key==='gallery-prev'?'Foto sebelumnya':'Foto berikutnya');
 if(key==='motion')buttons.get(key)!.setAttribute('aria-label',motion?'Jeda animasi':'Putar animasi');
 if(p.y+h*m.d<0||p.y>H)return;rect(x,y,w,h,fill,h/2);txt(label,x+w/2,y+h/2,size,color);
 if(focused===key){g.strokeStyle=color;g.lineWidth=2;g.strokeRect(x-3,y-3,w+6,h+6);}
}
function openInvitation(){opened=true;void playMusic();if(reduced)coverAlpha=0;note('Selamat datang di hari bahagia Dane & Nadia.');}
function dots(x:number,y:number,w:number,h:number){if(!motion)return;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();for(let i=0;i<34;i++){const xx=x+((i*79.3+Math.sin(time/2400+i)*13)%w),yy=y+((i*113.7+time*.012*(1+i%3))%h);g.globalAlpha=.13+.42*(.5+.5*Math.sin(i+time/1500));g.fillStyle=i%3===0?'#e2c580':white;g.beginPath();g.arc(xx,yy,i%5===0?1.6:.7,0,Math.PI*2);g.fill();}g.restore();}
function background(){if(!left)return;photograph(0,0,0,left,H,.19,.45);if(videoMode&&video.readyState>=2){g.save();g.globalAlpha=.35;const z=Math.max(left/video.videoWidth,H/video.videoHeight);g.drawImage(video,(left-video.videoWidth*z)/2,(H-video.videoHeight*z)/2,video.videoWidth*z,video.videoHeight*z);g.restore();}gradient(0,0,left,H);rule(25,17,left-25,17,white);rule(25,H-20,left-25,H-20,white);txt('The Wedding of',left/2,H*.445,20,white);txt(w.couple,left/2,H*.52,46,white);dots(0,0,left,H);
 button('motion',motion?'Ⅱ':'▶',20,H-114,43,43,()=>{motion=!motion;if(!motion)video.pause();else if(videoMode)void video.play().catch(()=>{});},'#15130fbb',white,17);
 button('background-mode',videoMode?'Latar foto':'Latar video',75,H-105,97,28,()=>{videoMode=!videoMode;if(videoMode&&motion)void video.play().catch(()=>note('Video belum dapat diputar.'));else video.pause();},'#15130f99',white,11);
}
function openingPage(y:number,isCover=false){const vh=isCover?viewH:Math.max(viewH,620),factor=Math.min(1,vh/620);photograph(1,0,y,430,vh,.08,.3);gradient(0,y,430,vh);g.save();if(!isCover&&motion)g.globalAlpha*=1-ease(vh*.09,vh*.42,scroll);txt('The Wedding of',215,y+65,15,white);ornament(55,y+150,.35);ornament(375,y+vh-140,.35);
 const centre=Math.min(vh*.4,335);if(isCover||!motion){txt(w.groom,215,y+centre-63*factor,59*factor,white);txt('&',215,y+centre+2,52*factor,white);txt(w.bride,215,y+centre+67*factor,59*factor,white);}txt(w.dateLabel,215,y+centre+135*factor,13,white);
 if(isCover)button('open','✉  Buka Undangan',128,y+vh*.77,174,45,openInvitation,ink,cream,14);
 else{const remaining=Math.max(0,new Date(w.date).getTime()-Date.now());const nums=[Math.floor(remaining/86400000),Math.floor(remaining/3600000)%24,Math.floor(remaining/60000)%60,Math.floor(remaining/1000)%60];['Hari','Jam','Menit','Detik'].forEach((label,i)=>{rect(105+i*57,y+centre+181,43,43,'#18140fc9',22);txt(String(nums[i]).padStart(2,'0'),126+i*57,y+centre+203,13,white);txt(label,126+i*57,y+centre+240,12,white);});}
 txt('Kepada Yth.',30,y+vh-60,13,white,'left');txt(guest,30,y+vh-34,17,white,'left');rule(30,y+vh-14,400,y+vh-14);g.restore();dots(0,y,430,vh);
}
const monogramOffset=164;
function ease(start:number,end:number,value:number){const fraction=Math.max(0,Math.min(1,(value-start)/(end-start)));return fraction*fraction*(3-2*fraction);}
function quote(y:number){
 rect(0,y,430,550,cream);
 rect(20,y+18,390,515,cream,0,'#d7c7a3');
 const fade=motion?ease(y-240,y+50,scroll):1;
 g.save();g.globalAlpha=fade;
 txt('Dua langkah, satu tujuan',215,y+263,28,ink,'center',true);
 paragraph('Dari jalan yang berbeda, kami bertemu dan memilih melangkah bersama, dengan doa dan rasa syukur.',215,y+320,285,17);
 rule(181,y+224,249,y+224,'#b59b74');
 g.restore();
 if(!motion)txt(w.initials,215,y+monogramOffset,70,ink,'center',true);
}
function flowingNames(quoteStart:number){
 const centre=Math.min(quoteStart*.4,335);
 const fraction=Math.max(0,Math.min(1,scroll/(quoteStart*.88)));
 const gather=ease(0,.92,fraction);
 const suffixAlpha=1-ease(.03,.45,fraction);
 const toY=quoteStart+monogramOffset;
 for(const [name,fromY,finishX] of [[w.groom,centre-63,153],[w.bride,centre+67,277]] as const){
  const y=fromY+(toY-fromY)*fraction;
  const fontSize=59+17*gather;
  g.font=`${fontSize}px Georgia, serif`;
  const firstWidth=g.measureText(name[0]).width;
  const startX=215-g.measureText(name).width/2+firstWidth/2;
  const x=startX+(finishX-startX)*gather;
  const color=y<quoteStart?white:ink;
  txt(name[0],x,y,fontSize,color);
  if(suffixAlpha>0){g.save();g.globalAlpha=suffixAlpha;txt(name.slice(1),x+firstWidth/2,y,fontSize,color,'left');g.restore();}
 }
 const ampY=centre+2+(toY-centre-2)*fraction;
 txt('&',215,ampY,52-9*gather,ampY<quoteStart?white:'#856742','center',true);
}
let inkStartedAt:number|null=null;
function writeBismillah(y:number){
 const text='بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
 const screenY=y-scroll;
 if(screenY>viewH*.93)inkStartedAt=null;
 if(opened&&motion&&inkStartedAt===null&&screenY<viewH*.73)inkStartedAt=time;
 const elapsed=inkStartedAt===null?0:time-inkStartedAt;
 const progress=!motion||screenY<55?1:Math.min(1,elapsed/1350);
 if(progress===0)return 0;

 g.save();
 g.font='29px "Traditional Arabic", "Times New Roman", serif';
 g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.direction='rtl';
 if(progress<1){
  const metrics=g.measureText(text);
  const right=215+metrics.actualBoundingBoxRight+2;
  const width=metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight+4;
  const upperWidth=width*Math.max(0,(progress-.05)/.95);
  g.beginPath();
  g.rect(right-upperWidth,y-43,upperWidth,31);
  g.rect(right-width*progress,y-12,width*progress,48);
  g.clip();
 }
 g.fillText(text,215,y);
 g.restore();
 return !motion||screenY<55?1:ease(990,1550,elapsed);
}
function revealPortrait(image:number,y:number,height:number,fromX:number,name:string,relation:string,parents:string){
 const entrance=motion?ease(y-viewH*.91,y-viewH*.39,scroll):1;
 g.save();
 g.globalAlpha=entrance;
 g.translate(fromX*(1-entrance),23*(1-entrance));
 rect(43,y-5,344,height+10,'#fdfaf2',0,'#d7c7a3');
 photograph(image,48,y,334,height,0,.29);
 txt(name,215,y+height+50,35);
 txt(relation,215,y+height+91,13);
 txt(parents,215,y+height+119,15);
 g.restore();
}
function couple(y:number){
 rect(0,y,430,1400,cream);
 const inkCaption=writeBismillah(y+82);
 g.save();g.globalAlpha=inkCaption;
 txt('Bismillahirrahmanirrahim',215,y+122,15,ink,'center',true);
 paragraph('Dengan memohon rahmat Allah SWT, kami bermaksud menyelenggarakan pernikahan kami.',215,y+156,310,14);g.restore();
 revealPortrait(2,y+215,400,-18,w.brideFull,'Putri dari',w.brideParents);
 txt('&',215,y+795,46,ink,'center',true);
 revealPortrait(3,y+856,360,18,w.groomFull,'Putra dari',w.groomParents);
}
function saveDate(){const start=new Date(w.date);const end=new Date(start.getTime()+6*3600000);const fmt=(d:Date)=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');const stamp=fmt(new Date());const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Lima Kisah//Timeless Memories//ID','BEGIN:VEVENT','UID:dane-nadia@limakisah.local',`DTSTAMP:${stamp}`,`DTSTART:${fmt(start)}`,`DTEND:${fmt(end)}`,`SUMMARY:Pernikahan ${w.bride} dan ${w.groom}`,`LOCATION:${w.venue} - ${w.address}`,'END:VEVENT','END:VCALENDAR'];const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}));a.download='undangan-pernikahan.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);note('Tanggal acara berhasil diunduh.');}
function eventBackdrop(y:number,height:number){
 if(scroll+viewH<y||scroll>y+height)return;
 g.save();g.beginPath();g.rect(0,y,430,height);g.clip();
 if(motion){
  const overscan=65;
  const frameTop=Math.max(y,Math.min(scroll,y+height-viewH));
  const drift=40*(ease(y-viewH,y+height,scroll)*2-1);
  photograph(venuePhoto,0,frameTop-overscan+drift,430,viewH+2*overscan,.12,.23);
 }else{
  photograph(venuePhoto,0,y,430,height,.12,.23);
 }
 const shade=g.createLinearGradient(0,y,0,y+height);
 shade.addColorStop(0,'#20160edb');shade.addColorStop(.43,'#21170e25');shade.addColorStop(1,'#21170e99');
 rect(0,y,430,height,shade);
 const fade=g.createLinearGradient(0,y+height-110,0,y+height);
 fade.addColorStop(0,chapterSepiaClear);fade.addColorStop(1,chapterSepia);
 rect(0,y+height-110,430,110,fade);g.restore();
}
function events(y:number){
 eventBackdrop(y,eventHeight);
 txt('Acara',215,y+62,44,white);
 paragraph('Kami menantikan kehadiran dan doa restu Anda.',215,y+126,310,15,white);
 for(let i=0;i<2;i++){
  const yy=y+245+i*335;
  const cardTop=yy-63;
  const entrance=motion?ease(cardTop-viewH*.91,cardTop-viewH*.45,scroll):1;
  g.save();g.globalAlpha=entrance;
  g.translate((i===0?-19:19)*(1-entrance),32*(1-entrance));
  rect(39,yy-63,352,326,'#fcf6e9ed',6,'#d7c7a3');
  rule(155,yy-36,275,yy-36,'#a58a63');
  txt(i?'Resepsi':'Akad Nikah',215,yy+5,33);
  txt(w.dateLabel,215,yy+57,15);
  txt(i?w.reception:w.akad,215,yy+88,14);
  txt(w.venue,215,yy+133,21);
  txt(w.address,215,yy+162,14);
  button(`calendar-${i}`,'Simpan tanggal  ↓',132,yy+200,166,36,saveDate);
  g.restore();
 }
 button('map','Navigasi lokasi  ↗',125,y+910,180,40,()=>window.open(w.mapUrl,'_blank','noopener,noreferrer'));
}
function chapterDivider(y:number){
 rect(0,y,430,chapterGap,chapterSepia);
 const middle=y+chapterGap/2;
 const unfold=motion?ease(middle-viewH*.78,middle-viewH*.48,scroll):1;
 if(unfold===0)return;
 g.save();g.globalAlpha=unfold;
 rule(202-62*unfold,middle,202,middle,'#c4a783');
 rule(228,middle,228+62*unfold,middle,'#c4a783');
 rect(212,middle-3,6,6,'#cdb18b',3);
 g.restore();
}
function enterSection(y:number,side=0){
 const amount=motion?ease(y-viewH*.9,y-viewH*.51,scroll):1;
 g.save();g.globalAlpha*=amount;
 g.translate(side*(1-amount),24*(1-amount));
}
function story(y:number){
 if(scroll+viewH<y||scroll>y+760)return;
 rect(0,y,430,760,chapterSepia);
 const entrance=motion?ease(y-viewH*.83,y-viewH*.34,scroll):1;
 g.save();g.globalAlpha=entrance;
 photograph(4,0,y,430,760,.64);
 g.restore();
 const fade=g.createLinearGradient(0,y,0,y+115);
 fade.addColorStop(0,chapterSepia);fade.addColorStop(1,chapterSepiaClear);
 rect(0,y,430,115,fade);
 enterSection(y+101);
 txt('Kisah Cinta',215,y+119,42,white);
 g.restore();
 const lineStart=y+165,lineEnd=y+650;
 const reach=motion?Math.max(lineStart,Math.min(lineEnd,scroll+viewH*.68)):lineEnd;
 rule(215,lineStart,215,reach,'#fffdf788');
 const entries=[['2022','Pertemuan pertama','Sebuah pertemuan sederhana menjadi awal cerita yang tak pernah kami duga.'],['2025','Memilih bersama','Lewat banyak percakapan dan perjalanan, kami menemukan rumah dalam satu sama lain.'],['2027','Menuju selamanya','Dengan doa keluarga, kami memulai babak baru dan mengikat janji sehidup semati.']];
 entries.forEach(([year,title,body],i)=>{
  const yy=y+180+i*174;
  enterSection(yy);
  rect(211,yy-4,8,8,cream,4);
  g.restore();
  enterSection(yy+20,i%2===0?-20:20);
  rect(45,yy+20,340,126,'#15120de0',4);
  txt(`${year} / ${title}`,215,yy+47,20,white);
  paragraph(body,215,yy+80,290,13,white);
  g.restore();
 });
}
let gallerySlide=0;
let galleryTransition:{previous:number;direction:number;started:number}|null=null;
function changeGallerySlide(direction:number){
 if(motion&&galleryTransition&&time-galleryTransition.started<430)return;
 galleryTransition=motion?{previous:gallerySlide,direction,started:time}:null;
 gallerySlide=(gallerySlide+direction+4)%4;
}
function showPhoto(id:number){const image=images[id];if(!image.complete||!image.naturalWidth)return;const dialog=document.createElement('dialog');const img=document.createElement('img');img.src=image.src;img.alt=`Foto kenangan ${id-3}`;const z=Math.min((W-90)/image.naturalWidth,(H-150)/image.naturalHeight,1);img.width=Math.floor(image.naturalWidth*z);img.height=Math.floor(image.naturalHeight*z);const label=document.createElement('p');label.textContent='Foto demo dari referensi Timeless Snapshot / Wevitation';const close=document.createElement('button');close.textContent='Tutup foto';close.onclick=()=>dialog.close();dialog.append(img,label,close);dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();}
function gallery(y:number){
 rect(0,y,430,1140,cream);
 enterSection(y+44);
 txt('Galeri',215,y+65,44);txt('A few moments, a lifetime of memories.',215,y+112,14,ink,'center',true);
 g.restore();
 enterSection(y+160);
 g.save();g.beginPath();g.rect(25,y+160,380,440);g.clip();
 const swap=galleryTransition&&motion?galleryTransition:null;
 const progress=swap?ease(0,430,time-swap.started):1;
 if(swap&&progress<1){
  const distance=380*swap.direction;
  photograph(4+swap.previous,25-distance*progress,y+160,380,440);
  photograph(4+gallerySlide,25+distance*(1-progress),y+160,380,440);
 }else{
  photograph(4+gallerySlide,25,y+160,380,440);
  galleryTransition=null;
 }
 g.restore();
 button('gallery-prev','‹',38,y+355,35,35,()=>changeGallerySlide(-1),'#00000088',white,27);
 button('gallery-next','›',357,y+355,35,35,()=>changeGallerySlide(1),'#00000088',white,27);
 g.restore();
 for(let i=0;i<4;i++){
  const x=25+(i%2)*196,yy=y+622+Math.floor(i/2)*235;
  enterSection(yy+(i%2)*47,i%2===0?-15:15);
  photograph(4+i,x,yy,184,220);
  const m=g.getTransform(),p=m.transformPoint({x,y:yy});
  hits.set(`photo-hit-${i}`,{x:p.x,y:p.y,w:184*scale,h:220*scale,action:()=>showPhoto(4+i)});
  button(`gallery-photo-${i}`,'⊕',x+145,yy+182,30,29,()=>showPhoto(4+i),'#00000099',white,19);
  g.restore();
 }
}
type Response={name:string;attendance:string;message:string;at:string};
function responses():Response[]{try{const data=JSON.parse(localStorage.getItem('timeless-responses')||'[]');return Array.isArray(data)?data.filter(x=>x&&typeof x.name==='string'&&typeof x.message==='string'):[];}catch{return [];}}
function responseDialog(wishOnly=false){if(document.querySelector('dialog'))return;const d=document.createElement('dialog'),form=document.createElement('form');form.method='dialog';const h=document.createElement('h2');h.textContent=wishOnly?'Ucapan & Doa':'Konfirmasi Kehadiran';const note=document.createElement('p');note.textContent='Demo: jawaban disimpan di browser ini.';form.append(h,note);
 const name=document.createElement('input');name.required=true;name.maxLength=70;name.placeholder='Nama Anda';const label=document.createElement('label');label.textContent='Nama ';label.append(name);form.append(label,document.createElement('br'),document.createElement('br'));
 const attend=document.createElement('select');const attendLabel=document.createElement('label');attendLabel.textContent='Kehadiran ';for(const s of ['Hadir','Tidak hadir','Masih menunggu']){const o=document.createElement('option');o.textContent=s;attend.append(o);}attendLabel.append(attend);if(!wishOnly)form.append(attendLabel,document.createElement('br'),document.createElement('br'));
 const message=document.createElement('textarea');message.placeholder='Tulis ucapan & doa';message.rows=4;message.cols=28;message.maxLength=500;message.required=wishOnly;const messageLabel=document.createElement('label');messageLabel.textContent='Ucapan ';messageLabel.append(message);form.append(messageLabel,document.createElement('br'),document.createElement('br'));
 const send=document.createElement('button');send.textContent='Simpan';send.type='submit';const close=document.createElement('button');close.type='button';close.textContent='Batal';close.onclick=()=>d.close();form.append(send,document.createTextNode(' '),close);
 form.onsubmit=e=>{e.preventDefault();if(!name.value.trim()){name.setCustomValidity('Isi nama terlebih dahulu.');name.reportValidity();return;}if(wishOnly&&!message.value.trim()){message.setCustomValidity('Isi ucapan terlebih dahulu.');message.reportValidity();return;}try{const data=responses();data.unshift({name:name.value.trim(),attendance:wishOnly?'':attend.value,message:message.value.trim(),at:new Date().toISOString()});localStorage.setItem('timeless-responses',JSON.stringify(data.slice(0,60)));d.close();noteToast();}catch{note.textContent='Penyimpanan tidak tersedia. Jawaban belum tersimpan.';}};
 name.oninput=()=>name.setCustomValidity('');message.oninput=()=>message.setCustomValidity('');d.append(form);d.onclose=()=>d.remove();document.body.append(d);d.showModal();
}
function noteToast(){note('Terima kasih! Jawaban tersimpan di browser ini.');}
function gift(){const d=document.createElement('dialog');const h=document.createElement('h2');h.textContent='Tanda Kasih';const p=document.createElement('p');p.textContent='Doa dan kehadiran Anda adalah hadiah terindah bagi kami.';const p2=document.createElement('p');p2.textContent='Informasi rekening atau alamat kado dapat diisi oleh pasangan.';const b=document.createElement('button');b.textContent='Tutup';b.onclick=()=>d.close();d.append(h,p,p2,b);d.onclose=()=>d.remove();document.body.append(d);d.showModal();}
function rsvp(y:number){
 rect(0,y,430,430,cream);
 enterSection(y+18);
 rect(31,y+18,368,242,'#efe5d7',5,'#d7c7a3');
 txt('RSVP',215,y+65,44);
 paragraph('Kehadiran Anda akan menjadi bagian terindah dari hari bahagia kami.',215,y+124,310,15);
 button('rsvp','Konfirmasi Kehadiran',109,y+203,212,42,()=>responseDialog());
 g.restore();
 enterSection(y+279);
 rect(31,y+279,368,132,'#fdf7ec',5,'#d7c7a3');
 txt('Tanda Kasih',215,y+311,30);
 button('gift','Kirim Kado  ♡',142,y+351,146,39,gift);
 g.restore();
}
function wishes(y:number){rect(0,y,430,690,cream);txt('Ucapan & Doa',215,y+66,40);paragraph('Titipkan doa dan harapan baik untuk perjalanan baru kami.',215,y+122,300,15);button('wish','Tulis ucapan  ↗',128,y+196,174,41,()=>responseDialog(true));const records=responses().filter(x=>x.message).slice(0,3);if(!records.length){rule(70,y+307,360,y+307,'#c9bfab');txt('Ruang untuk doa-doa terindah.',215,y+375,22,ink,'center',true);paragraph('Jadilah yang pertama meninggalkan ucapan untuk kami.',215,y+427,290,14);}else records.forEach((entry,i)=>{const yy=y+292+i*120;txt(entry.name.slice(0,35),44,yy,16,ink,'left');paragraph(entry.message.slice(0,125),215,yy+35,340,13);rule(44,yy+93,386,yy+93,'#d8cfbd');});}
function closing(y:number){photograph(0,0,y,430,600,.52);paragraph('Atas kehadiran dan doa restu Anda, kami mengucapkan terima kasih.',215,y+123,306,17,white);txt('Dengan cinta,',215,y+256,17,white);txt(w.couple,215,y+315,43,white);txt(w.shortDate,215,y+385,14,white);txt(theme.name,215,y+485,12,white);txt('Foto demo mengikuti referensi Wevitation',215,y+517,10,white);button('top','Kembali ke awal  ↑',130,y+550,170,32,()=>go(0),cream,ink,12);}
function chooseTheme(){if(document.querySelector('dialog'))return;const d=document.createElement('dialog');const title=document.createElement('h2');title.textContent='Dane & Nadia — Pilihan Konsep';d.append(title);for(const item of concepts){const row=document.createElement('p'),b=document.createElement('button');b.textContent=`${item.id}. ${item.name}`;b.onclick=()=>{audio.pause();location.href=`${assetBase}${item.id}/`;};row.append(b);d.append(row);}const close=document.createElement('button');close.textContent='Tutup';close.onclick=()=>d.close();d.append(close);d.onclose=()=>d.remove();document.body.append(d);d.showModal();}
function controls(){const x=left?25:12;button('themes',left?'Timeless Original · Pilih konsep  ▾':'Original  ▾',x,left?34:12,left?242:113,32,chooseTheme,cream,ink,12);if(opened){const mx=left?20:W-139,my=left?H-164:12;button('music',audio.paused?'♫ Putar musik':'♫ Jeda musik',mx,my,127,34,()=>{if(audio.paused)void playMusic();else audio.pause();},ink,cream,12);buttons.get('music')!.setAttribute('aria-label',`${audio.paused?'Putar':'Jeda'} musik ${theme.musicTitle}`);}}
function nav(){const width=Math.min(panel-36,300),xx=left+(panel-width)/2,yy=H-65;rect(xx,yy,width,51,cream,27);const items:[keyof typeof sections,string,string][]=[['home','Awal','▤'],['couple','Pasangan','♡'],['gallery','Galeri','▧'],['rsvp','RSVP dan kado','♧'],['wish','Ucapan','···']];const current=scroll<sections.couple?'home':scroll<sections.gallery?'couple':scroll<sections.rsvp?'gallery':scroll<sections.wish?'rsvp':'wish';items.forEach(([section,label,icon],i)=>{const x=xx+7+i*(width-14)/5;button(`nav-${section}`,icon,x,yy+5,(width-14)/5,41,()=>go(sections[section]),current===section?ink:cream,current===section?cream:ink,23);buttons.get(`nav-${section}`)!.setAttribute('aria-label',label);});}
function render(now:number){requestAnimationFrame(render);if(document.hidden||now-last<32)return;const delta=Math.min(now-last,100);last=now;if(motion)time+=delta;scroll=motion?scroll+(target-scroll)*.17:target;if(opened)coverAlpha=Math.max(0,coverAlpha-(motion?.06:1));hits.clear();rect(0,0,W,H,'#15120d');background();g.save();g.beginPath();g.rect(left,0,panel,H);g.clip();g.translate(left,0);g.scale(scale,scale);rect(0,0,430,viewH,cream);g.save();g.translate(0,-scroll);openingPage(0);const quoteStart=Math.max(viewH,620);quote(quoteStart);couple(sections.couple);events(sections.event);chapterDivider(sections.event+eventHeight);story(sections.story);gallery(sections.gallery);rsvp(sections.rsvp);wishes(sections.wish);closing(sections.closing);
 if(motion&&scroll<sections.couple){flowingNames(quoteStart);}
 if(scroll+viewH>quoteStart+418&&scroll<sections.couple+48){const start=quoteStart+418;const end=sections.couple+48;const reach=motion?ease(quoteStart-35,sections.couple-240,scroll):1;rule(215,start,215,start+(end-start)*reach,'#b59b74');}
 g.restore();
 if(coverAlpha>0){g.save();g.globalAlpha=coverAlpha;g.translate(0,opened?-100*(1-coverAlpha):0);openingPage(0,true);g.restore();}g.restore();
 if(!opened){for(const [key] of hits)if(!['open','motion','background-mode','themes'].includes(key))hits.delete(key);for(const [key,b] of buttons)b.tabIndex=['open','motion','background-mode','themes'].includes(key)?0:-1;}else{for(const [key,b] of buttons)b.tabIndex=key==='open'?-1:0;nav();}controls();
 if(toast&&now<toastEnd){const width=Math.min(panel-30,370);rect(left+(panel-width)/2,H-117,width,38,'#1d1912ed',8);txt(toast,left+panel/2,H-98,11,cream,'center',false,true);}}
c.onclick=e=>{if(e.target!==c)return;const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;for(const b of [...hits.values()].reverse())if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){b.action();break;}};
c.addEventListener('wheel',e=>{e.preventDefault();go(target+e.deltaY/scale);},{passive:false});let touch=0;c.addEventListener('touchstart',e=>{touch=e.touches[0].clientY;},{passive:true});c.addEventListener('touchmove',e=>{e.preventDefault();go(target+(touch-e.touches[0].clientY)/scale);touch=e.touches[0].clientY;},{passive:false});
addEventListener('keydown',e=>{if(document.querySelector('dialog'))return;const step:Record<string,number>={ArrowDown:80,ArrowUp:-80,PageDown:viewH*.8,PageUp:-viewH*.8};if(e.key in step){e.preventDefault();go(target+step[e.key]);}if(e.key==='Home')go(0);if(e.key==='End')go(sections.end);});requestAnimationFrame(render);
