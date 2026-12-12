const canvas = document.querySelector('.hero-wave-canvas');
const canvasContext = canvas?.getContext('2d');
const waveMotion = matchMedia('(prefers-reduced-motion: reduce)');

if (canvasContext) {
  let width = 1, height = 1, frame = 0;
  let visible = false;
  const ribbons = [
    [.73,.15,5.1,.9,.15,'32,109,250',.38],
    [.77,.10,6.5,3.4,.12,'85,169,255',-.31],
    [.85,.11,4.4,1.9,.11,'27,87,218',.24],
    [.88,.07,8.1,2.4,.07,'133,208,255',-.32]
  ];

  function draw(time) {
    canvasContext.clearRect(0,0,width,height);
    for (const [base, amplitude, frequency, offset, spread, color, speed] of ribbons) {
      const phase = time / 1000 * speed + offset;
      for (let lane = 0; lane < 26; lane++) {
        const line = lane / 25 - .5;
        canvasContext.strokeStyle = 'rgba(' + color + ',' + (.08 + (1-Math.abs(line*2))*.17) + ')';
        canvasContext.lineWidth = lane % 7 === 0 ? 1.35 : .8;
        canvasContext.beginPath();
        for (let step = 0; step <= 78; step++) {
          const u = step / 78;
          const edge = .6 + .4 * Math.abs(u*2-1);
          const bend = Math.sin(u*frequency + phase + line*.82) * amplitude * edge;
          const spacing = line*spread*(.54+.46*Math.sin(u*4.7-phase*.57));
          const y = height * (base + bend + spacing);
          if (step === 0) canvasContext.moveTo(0,y);
          else canvasContext.lineTo(u*width,y);
        }
        canvasContext.stroke();
      }
    }
  }

  function animate(time) {
    draw(time);
    frame = requestAnimationFrame(animate);
  }

  function sync() {
    canvas.hidden = waveMotion.matches;
    const play = visible && !document.hidden && !waveMotion.matches;
    if (play && !frame) frame = requestAnimationFrame(animate);
    if (!play && frame) { cancelAnimationFrame(frame); frame = 0; }
  }

  new ResizeObserver(() => {
    width = canvas.parentElement.clientWidth;
    height = canvas.parentElement.clientHeight;
    const scale = Math.min(devicePixelRatio || 1, 1.6);
    canvas.width = Math.round(width*scale);
    canvas.height = Math.round(height*scale);
    canvasContext.setTransform(scale,0,0,scale,0,0);
  }).observe(canvas.parentElement);
  new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; sync(); }).observe(canvas.parentElement);
  document.addEventListener('visibilitychange',sync);
  waveMotion.addEventListener('change',sync);
  sync();
}
