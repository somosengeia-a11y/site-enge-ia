// Tempos da trilha de áudio e posições aproximadas em metros a partir da
// projeção da demonstração https://openai.com/index/introducing-gpt-6-3-astra/
(() => {
  const video = document.querySelector('#trajetoria video');
  const canvas = document.querySelector('#trajetoria canvas');
  if (!video || !canvas) return;
  const ctx = canvas.getContext('2d');
  // Alternância entre raquetada e quique. Último trecho acompanha a saída da bola.
  const events = [
    [1.337,1.66,12.4],[2.017,-1.69,-5.68],[2.737,-4.29,-14.25],[3.803,1.41,7.87],
    [4.372,2.64,12.3],[5.224,.76,-7.78],[5.849,.38,-12.25],[6.68,-1.75,7.41],
    [7.165,-2.33,13.26],[8.056,1.58,-7.42],[8.614,2.89,-13.79],[9.449,3.21,8.46],
    [9.987,3.46,14.15],[10.914,.16,-7.35],[11.583,-.73,-13.12],[12.308,2.21,8.34],
    [12.81,3.03,14.52],[13.751,-2.36,-6.87],[14.344,-3.97,-14.36],[15.029,-2.75,8.32],
    [15.462,-2.36,15],[16.365,1.88,-7.78],[16.947,3.29,-14.13],[17.775,3.49,8.79],
    [18.304,3.64,14.38],[19.205,-2.45,-6.2],[19.878,-4.1,-14.6],[20.582,-3.12,8],
    [21.103,-2.68,15.07],[22.039,2,-8.28],[22.658,3,-12.79],[23.565,-2.14,7.7],
    [23.987,-2.91,11.34],[24.872,4.21,-9.34],[25.543,6.71,-14.78]
  ].map(([t,x,y])=>[t,480-28*y,272+28*x]);
  const bounces = events.filter((_,i)=>i%2);
  const lime = '#e3ff53';
  function dot(x,y,r,color) {
    ctx.fillStyle=color;
    ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  }
  function draw(){
    const t=video.currentTime;
    const marks=bounces.filter(([time])=>time<=t);
    ctx.fillStyle='#071d32';ctx.fillRect(0,0,960,540);
    ctx.fillStyle='#f0f8ff';ctx.font='600 24px Segoe UI';
    ctx.fillText('VISTA SUPERIOR',36,58);
    ctx.fillStyle=lime;ctx.fillText('QUIQUES    '+String(marks.length).padStart(2,'0')+' / 17',703,58);
    const g=ctx.createLinearGradient(0,118,0,426);
    g.addColorStop(0,'#154878');g.addColorStop(1,'#116378');
    ctx.fillStyle=g;ctx.fillRect(147,118,666,308);
    ctx.strokeStyle='#b5def1';ctx.lineWidth=3;
    ctx.strokeRect(147,118,666,308);ctx.strokeRect(147,157,666,230);
    ctx.strokeRect(301,157,358,230);
    ctx.fillStyle='#b5def1';ctx.fillRect(301,271,358,3);
    ctx.fillStyle='#041a30';ctx.fillRect(473,104,14,336);
    ctx.fillStyle='#fff';ctx.fillRect(478,104,4,336);
    for (const [time,x,y] of marks) {
      const age=t-time;
      if(age<.65)dot(x,y,14+age*45,'rgba(219,255,78,'+(.55-age*.83)+')');
      dot(x,y,10,'#08263b');dot(x,y,7,age<1.3?lime:'#66e6ff');
    }
    const i=events.findIndex(([time])=>time>t);
    if(i>0){
      const [a,x,y]=events[i-1], [b,u,v]=events[i];
      const f=(t-a)/(b-a),px=x+(u-x)*f,py=y+(v-y)*f;
      ctx.beginPath();
      const start=i%2?i-1:i-2;
      ctx.moveTo(...events[start].slice(1));
      ctx.lineTo(x,y);ctx.lineTo(px,py);ctx.lineWidth=5;ctx.strokeStyle=lime;ctx.stroke();
      ctx.shadowColor=lime;ctx.shadowBlur=20;dot(px,py,11,lime);ctx.shadowBlur=0;
    }
    ctx.fillStyle='#cae1fa';ctx.font='24px Segoe UI';
    ctx.fillText('Trajetória estimada',36,503);
    ctx.fillText(marks.length?'Último quique   '+marks.at(-1)[0].toFixed(2).replace('.',',')+' s':'Aguardando saque',646,503);
  }
  let id;
  function tick(){draw();if(!video.paused)id=requestAnimationFrame(tick)}
  video.addEventListener('play',()=>{cancelAnimationFrame(id);tick()});
  for(const e of ['seeked','pause','loadedmetadata'])video.addEventListener(e,draw);
  tick();
})();
