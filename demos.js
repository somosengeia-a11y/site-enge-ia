const serviceVideos = [...document.querySelectorAll('[data-service-video]')];
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

if (serviceVideos.length && 'IntersectionObserver' in window && !prefersReducedMotion.matches) {
  const visibility = new Map(serviceVideos.map(video => [video, 0]));
  const userPaused = new WeakSet();
  const automaticPause = new WeakSet();
  let activeVideo = null;

  function pauseAutomatically(video) {
    if (video && !video.paused) {
      automaticPause.add(video);
      video.pause();
    }
  }

  function playVisibleVideo() {
    const next = document.hidden ? null : serviceVideos.reduce((best, video) => {
      const ratio = visibility.get(video);
      return ratio >= .65 && !userPaused.has(video) && (!best || ratio > visibility.get(best)) ? video : best;
    }, null);
    if (activeVideo !== next) pauseAutomatically(activeVideo);
    activeVideo = next;
    if (activeVideo?.paused) activeVideo.play().catch(() => {});
  }

  for (const video of serviceVideos) {
    video.addEventListener('pause', () => {
      if (automaticPause.delete(video) || document.hidden || visibility.get(video) < .65) return;
      userPaused.add(video);
    });
    video.addEventListener('play', () => {
      userPaused.delete(video);
      for (const other of serviceVideos) {
        if (other !== video) pauseAutomatically(other);
      }
      activeVideo = video;
    });
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) visibility.set(entry.target, entry.intersectionRatio);
    playVisibleVideo();
  }, { threshold: [0, .65, .8, 1] });
  serviceVideos.forEach(video => observer.observe(video));
  document.addEventListener('visibilitychange', playVisibleVideo);
}