(() => {
  const videos = [...document.querySelectorAll('main video:not(.hero-background-video)')];
  if (!videos.length) return;
  const states = new Map(videos.map(video => [video, { visible: false, userPaused: matchMedia('(prefers-reduced-motion: reduce)').matches, automaticPause: false }]));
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
    video.addEventListener('pause', () => {
      if (state.automaticPause) state.automaticPause = false;
      else if (!video.ended) state.userPaused = true;
    });
    video.addEventListener('play', () => { state.userPaused = false; });
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      const video = entry.target, state = states.get(video);
      state.visible = entry.isIntersecting && entry.intersectionRatio >= .2;
      if (state.visible) playIfVisible(video, state);
      else pauseAutomatically(video, state);
    }), { threshold: 0.2 });
    videos.forEach(video => observer.observe(video));
  } else videos.forEach(video => { const state = states.get(video); state.visible = true; playIfVisible(video, state); });
  document.addEventListener('visibilitychange', () => videos.forEach(video => {
    const state = states.get(video);
    if (document.hidden) pauseAutomatically(video, state);
    else playIfVisible(video, state);
  }));
})();
