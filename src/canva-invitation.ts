{
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const details = document.querySelector<HTMLElement>('#details')!;
  const envelope = document.querySelector<HTMLAnchorElement>('.open-envelope')!;
  const letter = document.querySelector<HTMLElement>('#pesan')!;
  const letterImage = letter.querySelector('img')!;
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
      const animation = envelope.animate([
        {backgroundColor: 'transparent'},
        {backgroundColor: '#f9e4c938'},
        {backgroundColor: 'transparent'},
      ], {duration: 200, easing: 'ease-out'});
      void animation.finished.then(() => {
        letterImage.animate([
          {opacity: .55, transform: 'translateY(30px) scale(.99)'},
          {opacity: 1, transform: 'translateY(0) scale(1)'},
        ], {duration: 680, easing: 'cubic-bezier(.2,.74,.23,1)'});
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
        if (!motion.matches) {
          entry.target.animate([
            {opacity: .76, transform: 'translateY(16px)'},
            {opacity: 1, transform: 'translateY(0)'},
          ], {duration: 570, easing: 'cubic-bezier(.16,.72,.22,1)'});
        }
      }
    }, {threshold: .18});
    details.querySelectorAll('.scene:not(#pesan) .art').forEach(image => reveal.observe(image));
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
