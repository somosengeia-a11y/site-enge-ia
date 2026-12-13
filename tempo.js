(() => {
  const box=document.querySelector('#estimativa');
  const fields=[...box.querySelectorAll('input[type=number]')];
  const out=box.querySelector('output');
  const finance=box.querySelector('details');
  const link=box.querySelector('#levar');
  const fmt=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
  const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const preview=document.querySelector('.time-preview');
  let summary='';
  function line(tag,text){
    const node=document.createElement(tag);
    node.textContent=text;
    out.append(node);
  }
  function update(){
    const [count,before,after,rate,setup,monthly,percent]=fields.map(el=>el.valueAsNumber);
    const hours=count*(before-after)/60;
    const gross=hours*rate*(hours<0?1:percent/100);
    const cost=setup+12*monthly;
    const net=12*gross-cost;
    const roi=net*100/cost;
    const payback=setup/(gross-monthly);
    out.replaceChildren();
    summary='';
    link.hidden=true;
    preview.hidden=true;
    if(fields.some((el,i)=>(i<3||finance.open)&&(!el.value||!el.validity.valid)) ||
      !Number.isFinite(hours) || (finance.open&&!Number.isFinite(net))){
      line('small','Confira os valores. Use números positivos ou zero e uma porcentagem entre 0 e 100.');
      return;
    }
    preview.hidden=false;
    link.hidden=false;
    preview.querySelectorAll('i').forEach((bar,i)=>{
      const minutes=i?after:before;
      bar.style.setProperty('--ratio',String(minutes/Math.max(before,after)));
      bar.previousElementSibling.querySelector('b').textContent=fmt.format(count*minutes/60)+' h';
    });
    line('strong',fmt.format(Math.abs(hours))+' h');
    line('span',hours>0?'poupadas por mês':hours<0?'a mais por mês':'de diferença');
    line('small',fmt.format(count*before/60)+' h hoje → '+fmt.format(count*after/60)+' h com IA');
    summary='Gostaria de avaliar uma rotina com '+fmt.format(count)+' execuções por mês. Hoje são '+fmt.format(before)+' min por execução. A estimativa com IA e revisão é de '+fmt.format(after)+' min.';
    if(finance.open){
      const pay=gross<=monthly?'Sem retorno mensal positivo':setup===0?'Sem investimento inicial':fmt.format(payback)+' meses';
      line('small','Valor mensal estimado após custos recorrentes');
      line('b',money.format(gross-monthly));
      line('small','Saldo estimado no primeiro ano');
      line('b',money.format(net));
      line('small','Retorno sobre os custos do primeiro ano');
      line('b',cost?fmt.format(roi)+'%':'Sem custos para calcular a taxa');
      line('small','Prazo de retorno simples');
      line('b',pay);
      if (document.querySelector('#incluir-custos').checked) summary+=' Cenário ilustrativo com hora de '+money.format(rate)+', implantação de '+money.format(setup)+', custo mensal de '+money.format(monthly)+' e aproveitamento de '+fmt.format(percent)+'%. Saldo no primeiro ano de '+money.format(net)+'.';
    }
  }
  box.addEventListener('input',update);
  finance.addEventListener('toggle',update);
  link.addEventListener('click',()=>{
    try { sessionStorage.setItem('enge-estimativa',summary); } catch {}
  });
  update();
})();
