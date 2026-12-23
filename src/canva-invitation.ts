{
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const details = document.querySelector<HTMLElement>('#details')!;
  const envelope = document.querySelector<HTMLAnchorElement>('.open-envelope')!;
  const letter = document.querySelector<HTMLElement>('#pesan')!;
  const seal = document.querySelector<HTMLElement>('#amplop [data-layer="wax-seal"]')!;
  const closedEnvelope = document.querySelector<HTMLElement>('#amplop [data-layer="envelope-body"]')!;
  const letterPieces = letter.querySelectorAll<HTMLElement>('[data-layer^="letter-"]:not([data-layer="letter-flowers-bottom"])');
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

  envelope.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const firstOpen = details.hidden;
    details.hidden = false;
    if (firstOpen && !motion.matches) {
      closedEnvelope.animate([
        {transform: 'rotate(0)'},
        {transform: 'rotate(-1.4deg) scale(1.025)'},
        {transform: 'rotate(0)'},
      ], {duration: 280, easing: 'ease-in-out'});
      const liftSeal = seal.animate([
        {opacity: 1, transform: 'translateY(0) rotate(0) scale(1)'},
        {opacity: 0, transform: 'translateY(-22px) rotate(-16deg) scale(.7)'},
      ], {duration: 300, easing: 'ease-in', fill: 'forwards'});
      void liftSeal.finished.then(() => {
        const rise = Math.round(letter.clientHeight * .14);
        letterPieces.forEach(piece => piece.animate([
          {opacity: 0, transform: `translateY(${rise}px)`},
          {opacity: 1, transform: 'translateY(0)'},
        ], {duration: 920, easing: 'cubic-bezier(.18,.7,.22,1)', fill: 'backwards'}));
        letter.scrollIntoView({behavior: motion.matches ? 'instant' : 'smooth'});
      }).catch(() => letter.scrollIntoView());
    } else {
      letter.scrollIntoView({behavior: motion.matches ? 'instant' : 'smooth'});
    }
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
