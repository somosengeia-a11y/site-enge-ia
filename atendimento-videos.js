(() => {
  const videos = document.querySelectorAll('.chat-demo-card video');
  if (!videos.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const play = video => { video.muted = true; video.play().catch(() => {}); };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting && !document.hidden) play(entry.target);
      else entry.target.pause();
    }), { threshold: 0.2 });
    videos.forEach(video => observer.observe(video));
  } else videos.forEach(play);
})();
