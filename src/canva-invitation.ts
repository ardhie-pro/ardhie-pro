{
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const details = document.querySelector<HTMLElement>('#details')!;
  const envelope = document.querySelector<HTMLAnchorElement>('.open-envelope')!;
  const letter = document.querySelector<HTMLElement>('#pesan')!;
  const seal = document.querySelector<HTMLElement>('#amplop [data-layer="wax-seal"]')!;
  const closedEnvelope = document.querySelector<HTMLElement>('#amplop [data-layer="envelope-body"]')!;
  const letterPieces = letter.querySelectorAll<HTMLElement>('[data-layer^="letter-"]:not([data-layer="letter-flowers-bottom"])');
  const envelopeScene = document.querySelector<HTMLElement>('#amplop')!;
  const stage = envelopeScene.querySelector<HTMLElement>('.envelope-stage')!;
  const flap = stage.querySelector<HTMLElement>('.envelope-flap')!;
  const pullLetter = stage.querySelector<HTMLElement>('.pull-letter')!;
  const grabLetter = envelopeScene.querySelector<HTMLAnchorElement>('.grab-letter')!;
  const readLetter = envelopeScene.querySelector<HTMLAnchorElement>('.read-letter')!;
  const pulledPosition = 'translateY(5.5%) scale(.66)';
  letterPieces.forEach(piece => pullLetter.append(piece.cloneNode(true)));
  const gallery = document.querySelector<HTMLElement>('#galeri')!;
  const frame = gallery.querySelector<HTMLElement>('.gallery-frame')!;
  const galleryImage = frame.querySelector('img')!;
  const thumbnails = Array.from(gallery.querySelectorAll<HTMLButtonElement>('[data-photo]'));
  const photoStatus = gallery.querySelector<HTMLElement>('#photo-status')!;
  const photoLabels = [
    'Dane dan Nadia di taman dengan latar pegunungan',
    'Dane dan Nadia berdiri di bawah pohon',
    'Nadia berbalut gaun putih di taman',
    'Dane dan Nadia berbaring di atas rumput',
    'Dane dan Nadia duduk di taman',
  ];

  const isDetailAnchor = () => Array.from(details.querySelectorAll('section[id]'))
    .some(section => `#${section.id}` === location.hash);
  details.hidden = !isDetailAnchor();
  addEventListener('hashchange', () => {
    if (details.hidden && isDetailAnchor()) {
      details.hidden = false;
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  });

  let readingInMotion = false;
  function readInvitation(event?: MouseEvent) {
    if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
    event?.preventDefault();
    if (readingInMotion) return;
    const sourcePaper = pullLetter.querySelector<HTMLElement>('[data-layer="letter-paper"]')!;
    const from = sourcePaper.getBoundingClientRect();
    details.hidden = false;
    const destination = letter.querySelector<HTMLElement>('[data-layer="letter-paper"]')!;
    const paper = destination.getBoundingClientRect();
    const margin = Math.max(12, (innerHeight - paper.height) / 2);
    const readingTop = scrollY + paper.top - margin;
    history.replaceState(null, '', '#pesan');
    letter.dataset.reading = '';
    letter.focus({preventScroll:true});
    window.scrollTo({top: readingTop, behavior:'instant'});
    if (motion.matches || !from.width || !paper.width || from.bottom < 0 || from.top > innerHeight) return;

    readingInMotion = true;
    const panel = letter.getBoundingClientRect();
    const to = destination.getBoundingClientRect();
    const ratio = from.width / to.width;
    const x = from.left - panel.left - (to.left - panel.left) * ratio;
    const y = from.top - panel.top - (to.top - panel.top) * ratio;
    const overlay = document.createElement('div');
    const veil = document.createElement('div');
    const flight = document.createElement('div');
    overlay.className = 'reading-overlay';
    overlay.setAttribute('aria-hidden','true');
    veil.className = 'reading-veil';
    flight.className = 'reading-flight';
    Object.assign(flight.style, {left:`${panel.left}px`,top:`${panel.top}px`,width:`${panel.width}px`,height:`${panel.height}px`});
    letterPieces.forEach(piece => flight.append(piece.cloneNode(true)));
    overlay.append(veil,flight);
    document.body.append(overlay);
    letter.dataset.inFlight = '';
    veil.animate([{opacity:.52},{opacity:.76,offset:.32},{opacity:0}], {duration:840,easing:'ease-in-out'});
    const zoom = flight.animate([
      {transform:`translate(${x}px,${y}px) scale(${ratio})`},
      {transform:'translate(0,0) scale(1)'},
    ], {duration:840,easing:'cubic-bezier(.22,.72,.22,1)'});
    const settle = () => {
      delete letter.dataset.inFlight;
      overlay.remove();
      readingInMotion = false;
      if (location.hash === '#pesan') window.scrollTo({top:readingTop,behavior:'instant'});
    };
    void zoom.finished.then(settle,settle);
  }

  let opening = false;
  envelope.addEventListener('click', async event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (opening) return;
    opening = true;
    const sceneBox = envelopeScene.getBoundingClientRect();
    const fitOffset = Math.max(0, sceneBox.height * .65 - innerHeight + 18);
    window.scrollTo({top: scrollY + sceneBox.top + fitOffset, behavior: motion.matches ? 'instant' : 'smooth'});
    envelopeScene.dataset.unsealed = '';
    envelopeScene.setAttribute('aria-busy', 'true');
    if (!motion.matches) {
      await seal.animate([
        {opacity: 1, transform: 'translateY(0) scale(1)'},
        {opacity: .8, transform: 'translateY(-9px) scale(1.1)', offset: .35},
        {opacity: 0, transform: 'translateY(-36px) rotate(-22deg) scale(.65)'},
      ], {duration: 340, easing: 'ease-out', fill: 'forwards'}).finished.catch(() => {});
    }
    seal.hidden = closedEnvelope.hidden = true;
    stage.hidden = false;
    envelopeScene.querySelectorAll<HTMLElement>('[data-layer="title"],[data-layer="envelope-caption"]')
      .forEach(layer => { layer.hidden = true; });
    if (!motion.matches) {
      await flap.animate([
        {transform: 'rotateX(0)'},
        {transform: 'rotateX(-178deg)'},
      ], {duration: 500, easing: 'cubic-bezier(.3,.1,.27,1)', fill: 'forwards'}).finished.catch(() => {});
      const rise = pullLetter.animate([
        {transform: 'translateY(64%) scale(.66)'},
        {transform: 'translateY(3.5%) scale(.66)', offset: .86},
        {transform: pulledPosition},
      ], {duration: 1060, easing: 'cubic-bezier(.25,.65,.25,1)', fill: 'forwards'});
      await rise.finished.catch(() => {});
      pullLetter.style.transform = pulledPosition;
      rise.cancel();
    } else {
      flap.style.transform = 'rotateX(-178deg)';
      pullLetter.style.transform = pulledPosition;
    }
    envelope.hidden = true;
    grabLetter.hidden = readLetter.hidden = false;
    envelopeScene.removeAttribute('aria-busy');
    readLetter.focus({preventScroll:true});
  });
  readLetter.addEventListener('click', readInvitation);
  grabLetter.addEventListener('click', readInvitation);

  let dragStart: number|null = null;
  grabLetter.addEventListener('pointerdown', event => {
    if (motion.matches || event.button !== 0 || !event.isPrimary) return;
    dragStart = event.clientY;
    grabLetter.setPointerCapture(event.pointerId);
  });
  grabLetter.addEventListener('pointermove', event => {
    if (dragStart === null || !event.isPrimary) return;
    const distance = Math.min(0, Math.max(-75, event.clientY - dragStart));
    pullLetter.style.transform = `translateY(calc(5.5% + ${distance}px)) scale(.66)`;
  });
  grabLetter.addEventListener('pointerup', event => {
    if (dragStart === null || !event.isPrimary) return;
    if (event.clientY - dragStart < -40) readInvitation();
    dragStart = null;
    pullLetter.style.transform = pulledPosition;
  });
  grabLetter.addEventListener('pointercancel', () => {
    dragStart = null;
    pullLetter.style.transform = pulledPosition;
  });

  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveal.unobserve(entry.target);
        if (motion.matches) continue;
        entry.target.querySelectorAll<HTMLElement>('.layer:not([data-layer="backdrop"])').forEach((layer, index) => {
          const kind = layer.dataset.layer ?? '';
          const portrait = /portrait|polaroid|gallery-main/.test(kind);
          const flowers = kind.startsWith('flowers');
          const x = flowers ? (index % 2 ? 15 : -15) : 0;
          const y = portrait ? 21 : 9;
          layer.animate([
            {opacity: 0, transform: `translate(${x}px,${y}px) scale(${portrait ? '.97' : '1'})`},
            {opacity: 1, transform: 'translate(0,0) scale(1)'},
          ], {duration: portrait ? 820 : 590, delay: Math.min(index * 54, 270),
            easing: 'cubic-bezier(.16,.72,.22,1)', fill: 'backwards'});
        });
      }
    }, {threshold: .18});
    document.querySelectorAll('.scene:not(#pesan)').forEach(section => reveal.observe(section));
  }

  let activePhoto = 1;
  let request = 0;
  async function showPhoto(index: number, direction: number) {
    index = (index + thumbnails.length) % thumbnails.length;
    if (index === activePhoto && !frame.hidden) return;
    const id = ++request;
    const source = new URL(`../canva/photo-${index + 1}.webp`, location.href).href;
    const preload = new Image();
    preload.src = source;
    try { await preload.decode(); }
    catch { return; }
    if (id !== request) return;
    galleryImage.getAnimations().forEach(animation => animation.cancel());
    galleryImage.src = source;
    galleryImage.alt = photoLabels[index];
    frame.hidden = false;
    if (!motion.matches) {
      galleryImage.animate([
        {opacity: .58, transform: `translateX(${direction * 12}%)`},
        {opacity: 1, transform: 'translateX(0)'},
      ], {duration: 360, easing: 'cubic-bezier(.2,.74,.23,1)'});
    }
    activePhoto = index;
    thumbnails.forEach((button, i) => {
      if (i === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    photoStatus.textContent = `Foto ${index + 1} dari ${thumbnails.length}. ${photoLabels[index]}.`;
  }

  const previousPhoto = gallery.querySelector<HTMLButtonElement>('.gallery-prev')!;
  const nextPhoto = gallery.querySelector<HTMLButtonElement>('.gallery-next')!;
  previousPhoto.addEventListener('click', () => void showPhoto(activePhoto - 1, -1));
  nextPhoto.addEventListener('click', () => void showPhoto(activePhoto + 1, 1));
  thumbnails.forEach((button, i) => button.addEventListener('click', () => void showPhoto(i, i < activePhoto ? -1 : 1)));
  gallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const direction = event.key === 'ArrowLeft' ? -1 : 1;
    void showPhoto(activePhoto + direction, direction);
  });
  previousPhoto.hidden = nextPhoto.hidden = false;
  gallery.querySelector<HTMLElement>('.gallery-thumbs')!.hidden = false;
}
