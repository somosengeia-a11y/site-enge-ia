(() => {
  const videos = [...document.querySelectorAll('main video:not(.hero-background-video)')];
  if (!videos.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const states = new Map(videos.map(video => [video, { visible: false, userPaused: reduced, automaticPause: false }]));
  function pauseAutomatically(video, state) {
    if (!video.paused) { state.automaticPause = true; video.pause(); }
  }
  function playIfVisible(video, state) {
    if (state.visible && !document.hidden && !state.userPaused) {
      video.muted = true;
      video.defaultMuted = true;
      video.play().catch(() => {});
    }
  }
  videos.forEach(video => {
    const state = states.get(video);
    video.muted = true;
    video.defaultMuted = true;
    if (reduced) {
      video.autoplay = false;
      video.pause();
    } else if (video.autoplay && !document.hidden) {
      video.play().catch(() => {});
    }
    video.addEventListener('pause', () => {
      if (state.automaticPause) state.automaticPause = false;
      else if (!video.ended) state.userPaused = true;
    });
    video.addEventListener('play', () => { state.userPaused = false; });
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      const video = entry.target, state = states.get(video);
      state.visible = entry.isIntersecting;
      if (state.visible) playIfVisible(video, state);
      else pauseAutomatically(video, state);
    }), { rootMargin: '180px 0px' });
    videos.forEach(video => observer.observe(video));
  } else videos.forEach(video => { const state = states.get(video); state.visible = true; playIfVisible(video, state); });
  const resume = () => videos.forEach(video => {
    if (video.paused) playIfVisible(video, states.get(video));
  });
  window.addEventListener('pageshow', resume);
  document.addEventListener('pointerdown', resume, { once: true });
  document.addEventListener('visibilitychange', () => videos.forEach(video => {
    const state = states.get(video);
    if (document.hidden) pauseAutomatically(video, state);
    else playIfVisible(video, state);
  }));
})();
