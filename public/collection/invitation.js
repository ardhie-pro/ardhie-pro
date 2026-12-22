const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const guest=((new URLSearchParams(location.search).get('kepada')||new URLSearchParams(location.search).get('to'))||'Tamu Undangan').slice(0,100);$$('[data-guest]').forEach(e=>e.textContent=guest);
const gift=$('.gift'),photoStage=$('.photo-stage');const clamp=n=>Math.max(0,Math.min(1,n));
const progress=el=>clamp(-el.getBoundingClientRect().top/Math.max(1,el.offsetHeight-el.querySelector('.sticky').offsetHeight));
let waiting=false;
function sceneFrame(){
 if(!reduced){
  const p=progress(gift),open=clamp((p-.035)/.70),s=1-Math.pow(1-open,2);
  gift.style.setProperty('--gift-p',p);gift.style.setProperty('--gift-shift',s*52+'%');gift.style.setProperty('--title-alpha',1-clamp(p/.32));gift.style.setProperty('--title-y',(-32*p)+'px');gift.style.setProperty('--hint-alpha',1-clamp(p/.22));

  // Individual scroll choreography. Each theme uses different properties from the same normalized progress.
  gift.style.setProperty('--editorial-scale',1-.025*s);
  gift.style.setProperty('--iris-radius',(125*(1-s))+'%');
  gift.style.setProperty('--garden-scale',1-.13*s);
  gift.style.setProperty('--film-up',(-105*s)+'%');
  gift.style.setProperty('--film-scale',1+.025*s);
  gift.style.setProperty('--door-left',(-105*s)+'deg');
  gift.style.setProperty('--door-right',(105*s)+'deg');
  gift.style.setProperty('--polaroid-x',(45*s)+'px');
  gift.style.setProperty('--polaroid-y',(-115*s)+'%');
  gift.style.setProperty('--polaroid-tilt',(-18*s)+'deg');
  gift.style.setProperty('--polaroid-scale',1-.13*s);
  const hint=$('.scroll-hint');hint.style.pointerEvents=p>.23?'none':'auto';hint.tabIndex=p>.23?-1:0;
  const q=progress(photoStage),reveal=clamp((q-.025)/.72),t=1-Math.pow(1-reveal,2);
  photoStage.style.setProperty('--curtain-shift',t*55+'%');photoStage.style.setProperty('--photo-scale',1.12-.12*t);photoStage.style.setProperty('--stage-alpha',1-clamp(q/.28));photoStage.style.setProperty('--stage-scale',1+q*.1);photoStage.style.setProperty('--photo-text-alpha',clamp((q-.42)/.35));photoStage.style.setProperty('--photo-text-y',(1-clamp((q-.42)/.35))*20+'px');

  photoStage.style.setProperty('--bloom-radius',(123*t)+'%');
  photoStage.style.setProperty('--stage-wipe',(105*t)+'%');
  photoStage.style.setProperty('--stage-door-left',(-105*t)+'deg');
  photoStage.style.setProperty('--stage-door-right',(105*t)+'deg');
  photoStage.style.setProperty('--scrap-left',(-43*t)+'%');
  photoStage.style.setProperty('--scrap-right',(43*t)+'%');
  photoStage.style.setProperty('--scrap-up',(-95*t)+'%');
  photoStage.style.setProperty('--scrap-down',(95*t)+'%');
  photoStage.style.setProperty('--scrap-tilt',(-12*t)+'deg');
  photoStage.style.setProperty('--scrap-tilt2',(12*t)+'deg');
  photoStage.style.setProperty('--stage-photo-tilt',(-3*(1-t))+'deg');
 }
 waiting=false;
}
function schedule(){if(!waiting){waiting=true;requestAnimationFrame(sceneFrame)}}
if(gift&&photoStage){
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);sceneFrame();
}
if(gift) $('.scroll-hint').addEventListener('click',()=>{
  if(reduced) gift.querySelector('.gift-message').scrollIntoView({behavior:'instant'});
  else window.scrollTo({top:gift.offsetTop+(gift.offsetHeight-gift.querySelector('.sticky').offsetHeight)*.79,behavior:'smooth'});
});
if(!reduced&&'IntersectionObserver'in window){
 document.documentElement.classList.add('motion');const io=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}})},{threshold:.07,rootMargin:'0px 0px -16px 0px'});
 $$('.reveal').forEach(el=>io.observe(el));
}
function tick(){const target=new Date(document.body.dataset.date).getTime();let s=Math.max(0,Math.floor((target-Date.now())/1000));[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].forEach((n,i)=>$$('.count b')[i].textContent=String(n).padStart(2,'0'))}tick();setInterval(tick,1000);
const slider=$('.slider'),slides=$$('.slide'),thumbs=$$('.thumb');let active=0;function mark(i){active=Math.max(0,Math.min(slides.length-1,i));thumbs.forEach((t,k)=>t.setAttribute('aria-current',String(k===active)));$('.gallery-caption').textContent=(active+1)+' / '+slides.length+' · Geser untuk melihat foto';$('.prev').disabled=active===0;$('.next').disabled=active===slides.length-1;}
function slideTo(i){i=Math.max(0,Math.min(slides.length-1,i));slider.scrollTo({left:i*slider.clientWidth,behavior:reduced?'instant':'smooth'});mark(i)}
thumbs.forEach((t,i)=>t.addEventListener('click',()=>slideTo(i)));$('.prev').addEventListener('click',()=>slideTo(active-1));$('.next').addEventListener('click',()=>slideTo(active+1));slider.addEventListener('scroll',()=>mark(Math.round(slider.scrollLeft/Math.max(1,slider.clientWidth))),{passive:true});addEventListener('resize',()=>slider.scrollTo({left:active*slider.clientWidth,behavior:'instant'}));mark(0);
const box=$('.lightbox');let prev;slides.forEach(slide=>slide.addEventListener('click',()=>{prev=slide;box.querySelector('img').src=slide.querySelector('img').src;box.querySelector('img').alt=slide.querySelector('img').alt;box.showModal();box.querySelector('button').focus()}));function close(){box.close()}box.addEventListener('close',()=>prev?.focus());box.querySelector('button').addEventListener('click',close);box.addEventListener('click',e=>{if(e.target===box)close()});addEventListener('keydown',e=>{if(e.key==='Escape'&&box.open)close()});
const storageKey='wedding-v3-'+document.body.dataset.theme;let state={rsvp:null,wishes:[]};try{const previous=JSON.parse(localStorage.getItem(storageKey)||'null');if(previous&&Array.isArray(previous.wishes))state=previous}catch{}function save(){try{localStorage.setItem(storageKey,JSON.stringify(state));return true}catch{return false}}
const form=$('#rsvp-form');if(state.rsvp){form.elements.nama.value=state.rsvp.nama;form.elements.hadir.value=state.rsvp.hadir;form.elements.jumlah.value=state.rsvp.jumlah}else if(guest!=='Tamu Undangan')form.elements.nama.value=guest;
form.addEventListener('submit',e=>{e.preventDefault();state.rsvp=Object.fromEntries(new FormData(form));form.querySelector('.status').textContent=save()?'Konfirmasi tersimpan di perangkat ini.':'Konfirmasi dibuat namun tidak dapat disimpan.'});
const wishForm=$('#wish-form');if(guest!=='Tamu Undangan')wishForm.elements.nama.value=guest;function renderWishes(){const list=$('.wishes-list');list.replaceChildren();for(const w of state.wishes.slice(0,20)){let card=document.createElement('article');card.className='wish';let name=document.createElement('strong'),msg=document.createElement('p');name.textContent=w.nama;msg.textContent=w.ucapan;card.append(name,msg);list.append(card)}if(!state.wishes.length){const p=document.createElement('p');p.className='demo-note';p.textContent='Jadilah yang pertama memberikan ucapan.';list.append(p)}}
wishForm.addEventListener('submit',e=>{e.preventDefault();state.wishes.unshift(Object.fromEntries(new FormData(wishForm)));state.wishes=state.wishes.slice(0,20);wishForm.querySelector('.status').textContent=save()?'Ucapan tersimpan di perangkat ini.':'Ucapan ditampilkan selama halaman terbuka.';wishForm.elements.ucapan.value='';renderWishes()});renderWishes();
$$('[data-calendar]').forEach(b=>b.addEventListener('click',()=>{const ceremony=b.closest('.event-card').querySelector('.time').textContent.match(/(\d{2})[.:](\d{2})/);const date=document.body.dataset.date;const start=new Date(date.slice(0,11)+ceremony[1]+':'+ceremony[2]+':00'+date.slice(-6));const format=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');const title=b.dataset.calendar==='akad'?'Akad nikah Dane & Nadia':'Resepsi Dane & Nadia';const place=document.body.dataset.place.replaceAll(',','\\,');const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Wedding//Invitation//ID','BEGIN:VEVENT','UID:dane-nadia-'+b.dataset.calendar+'@example.invalid','DTSTAMP:'+format(new Date()),'DTSTART:'+format(start),'DTEND:'+format(new Date(+start+7200000)),'SUMMARY:'+title,'LOCATION:'+place,'END:VEVENT','END:VCALENDAR'].join('\r\n');const u=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));const a=document.createElement('a');a.href=u;a.download='dane-nadia-'+b.dataset.calendar+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}));
