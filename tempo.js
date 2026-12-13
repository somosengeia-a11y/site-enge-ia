(() => {
  const box = document.querySelector('#estimativa');
  const fields = [...box.querySelectorAll('input')];
  const out = box.querySelector('output');
  const fmt = new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
  function update(){
    const [count,before,after] = fields.map(el=>el.valueAsNumber);
    const hours = count*(before-after)/60;
    if(fields.some(el=>!el.validity.valid) || !Number.isFinite(hours)){
      out.textContent='Confira os três valores. Use um número inteiro positivo para as execuções.';
      return;
    }
    const preview=document.querySelector('.time-preview');
    preview.querySelectorAll('i').forEach((bar,i)=>{
      const minutes=i?after:before;
      bar.style.setProperty('--length',100*minutes/Math.max(before,after)+'%');
      bar.previousElementSibling.querySelector('b').textContent=fmt.format(count*minutes/60)+' h';
    });
    const value=document.createElement('strong');
    value.textContent=fmt.format(Math.abs(hours))+' h';
    const delta=hours>0?'poupadas por mês':hours<0?'a mais por mês':'de diferença';
    const detail=document.createElement('small');
    detail.textContent=fmt.format(count*before/60)+' h hoje  →  '+fmt.format(count*after/60)+' h com IA';
    out.replaceChildren(value,delta,detail);
  }
  box.addEventListener('input',update);
  update();
})();
