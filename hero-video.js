(() => {
  const video = document.querySelector('.hero-background-video');
  const button = document.querySelector('.hero-video-play');
  if (!video || !button) return;
  video.muted = true;
  video.defaultMuted = true;
  const play = () => video.play().then(() => { button.hidden = true; }).catch(() => { button.hidden = false; });
  play();
  button.addEventListener('click', play);
})();
