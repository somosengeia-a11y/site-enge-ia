(() => {
  const videos = document.querySelectorAll('.chat-demo-card video, .atendimento-hero-demo video');
  if (!videos.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) { videos.forEach(video => { video.removeAttribute('autoplay'); video.pause(); }); return; }
  const play = video => { video.muted = true; video.play().catch(() => {}); };
  const inView = new Set();
  const resume = new Set();
  const pending = new Set();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        inView.add(entry.target);
        if (document.hidden) pending.add(entry.target);
        else play(entry.target);
      } else {
        inView.delete(entry.target);
        pending.delete(entry.target);
        entry.target.pause();
      }
    }), { threshold: 0.2 });
    videos.forEach(video => observer.observe(video));
  } else videos.forEach(video => { inView.add(video); if (document.hidden) pending.add(video); else play(video); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      inView.forEach(video => { if (!video.paused) { resume.add(video); video.pause(); } });
    } else {
      new Set([...resume, ...pending]).forEach(video => { if (inView.has(video)) play(video); });
      resume.clear();
      pending.clear();
    }
  });
})();
