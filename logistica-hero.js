(() => {
  const video = document.querySelector('.logistica-hero-demo video');
  if (!video) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.removeAttribute('autoplay');
    video.pause();
    return;
  }
  let visible = false;
  const play = () => { video.muted = true; video.play().catch(() => {}); };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible && !document.hidden) play();
      else video.pause();
    }, { threshold: 0.2 });
    observer.observe(video);
  } else { visible = true; if (!document.hidden) play(); }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
    else if (visible) play();
  });
})();
