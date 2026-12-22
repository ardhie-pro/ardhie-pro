{
  const music = document.querySelector<HTMLAudioElement>('#invitation-music');
  const toggle = document.querySelector<HTMLButtonElement>('.music-toggle');
  const coverButton = document.querySelector<HTMLButtonElement>('.scroll-hint');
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
