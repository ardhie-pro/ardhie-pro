{
  const music = document.querySelector<HTMLAudioElement>('#invitation-music');
  const toggle = document.querySelector<HTMLButtonElement>('.music-toggle');
  const coverButton = document.querySelector<HTMLElement>('.scroll-hint');
  if (music && toggle && coverButton) {
    const channel = typeof BroadcastChannel === 'function' && location.protocol !== 'file:'
      ? new BroadcastChannel('dane-nadia-music')
      : null;
    const updateControl = () => {
      toggle.setAttribute('aria-pressed', String(!music.paused));
      toggle.setAttribute('aria-label', music.paused ? 'Putar musik' : 'Jeda musik');
      toggle.title = music.paused ? 'Putar musik' : 'Jeda musik';
    };
    const play = () => {
      void music.play().catch(() => {
        toggle.title = 'Musik belum dapat diputar. Coba lagi.';
      });
    };
    coverButton.addEventListener('click', play, {once: true, capture: true});
    toggle.addEventListener('click', () => music.paused ? play() : music.pause());
    channel?.addEventListener('message', () => music.pause());
    music.addEventListener('play', () => {
      updateControl();
      channel?.postMessage('pause-other-themes');
    });
    music.addEventListener('pause', updateControl);
    addEventListener('pagehide', () => music.pause());
    updateControl();
  }

  const coverPhotos = document.querySelector<HTMLElement>('.cover-photos');
  const coverControls = document.querySelector<HTMLElement>('.cover-controls');
  if (coverPhotos && coverControls) {
    const photos = Array.from(coverPhotos.querySelectorAll('img'));
    const previous = coverControls.querySelector<HTMLButtonElement>('[data-cover-prev]')!;
    const next = coverControls.querySelector<HTMLButtonElement>('[data-cover-next]')!;
    const counter = coverControls.querySelector<HTMLElement>('.cover-count')!;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let index = -1;

    const update = () => {
      const active = Math.round(coverPhotos.scrollLeft / Math.max(1, coverPhotos.clientWidth));
      if (active === index) return;
      index = active;
      counter.textContent = `${index + 1} / ${photos.length}`;
      previous.setAttribute('aria-disabled', String(index === 0));
      next.setAttribute('aria-disabled', String(index === photos.length - 1));
    };
    const show = (destination: number) => {
      const target = Math.max(0, Math.min(photos.length - 1, destination));
      coverPhotos.scrollTo({left: target * coverPhotos.clientWidth, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
    };

    previous.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));
    coverPhotos.addEventListener('scroll', update, {passive: true});
    coverPhotos.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      show(index + (event.key === 'ArrowRight' ? 1 : -1));
    });
    coverControls.hidden = false;
    update();
  }

  const date = document.querySelector('#date');
  const opening = document.querySelector('#opening');
  const event = document.querySelector('#event');
  const gallery = document.querySelector('#gallery');
  const story = document.querySelector('#story');
  // Each placement changes where details appear in the original scroll sequence.
  if (document.body.dataset.theme === 'editorial' && opening && date && event) {
    opening.before(date, event);
  }
  if (document.body.dataset.theme === 'timeless-javanese' && story && gallery) {
    story.before(gallery);
  }
  if (document.body.dataset.theme === 'modern-love' && event && gallery) {
    event.before(gallery);
  }

  const initials = document.querySelector('.monogram');
  if (initials) initials.setAttribute('aria-hidden', 'true');

  const guest = new URLSearchParams(location.search).get('kepada') || new URLSearchParams(location.search).get('to');
  if (guest) {
    const collection = document.querySelector<HTMLAnchorElement>('[data-collection]');
    if (collection) {
      const destination = new URL(collection.href);
      destination.searchParams.set('kepada', guest);
      collection.href = destination.href;
    }
  }
}
