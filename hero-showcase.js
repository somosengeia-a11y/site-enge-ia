(() => {
  const root = document.querySelector('.hero-showcase');
  if (!root) return;
  const videos = [...root.querySelectorAll('video')];
  const button = root.querySelector('.hero-showcase-toggle');
  let pausedByUser = false;
  const visible = new Set();
  function play(video) { if (!pausedByUser && !document.hidden && visible.has(video)) { video.muted = true; video.play().catch(() => {}); } }
  function refresh() { videos.forEach(video => { if (pausedByUser || document.hidden || !visible.has(video)) video.pause(); else play(video); }); }
  button.addEventListener('click', () => {
    pausedByUser = !pausedByUser;
    button.setAttribute('aria-pressed', String(pausedByUser));
    button.textContent = pausedByUser ? 'Reproduzir demonstrações' : 'Pausar demonstrações';
    refresh();
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target); }); refresh(); }, { threshold: 0.2 });
    videos.forEach(video => observer.observe(video));
  } else { videos.forEach(video => visible.add(video)); refresh(); }
  document.addEventListener('visibilitychange', refresh);
})();
