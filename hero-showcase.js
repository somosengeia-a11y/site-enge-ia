(() => {
  const section = document.querySelector('.hero-showcase');
  if (!section) return;

  const clips = [...section.querySelectorAll('video')];
  const background = document.querySelector('.hero-background-video');
  const videos = background ? [background, ...clips] : clips;
  const toggle = section.querySelector('.hero-showcase-toggle');
  const visible = new Set();
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (paused) {
    toggle.textContent = 'Reproduzir animações';
    videos.forEach(video => { video.autoplay = false; video.pause(); });
  }

  function refresh() {
    for (const video of videos) {
      if (paused || document.hidden || !visible.has(video)) {
        video.pause();
      } else if (video.paused) {
        video.muted = true;
        video.play().catch(() => {});
      }
    }
  }

  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.textContent = paused ? 'Reproduzir animações' : 'Pausar animações';
    refresh();
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      refresh();
    }, { rootMargin: '180px 0px' });
    videos.forEach(video => observer.observe(video));
  } else {
    videos.forEach(video => visible.add(video));
    refresh();
  }
  document.addEventListener('visibilitychange', refresh);
  document.addEventListener('pointerdown', refresh, { once: true });
  window.addEventListener('pageshow', refresh);
})();
