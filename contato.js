(() => {
  const form=document.querySelector('#contact-form');
  if(!form)return;
  const field=form.elements.mensagem;
  const areas=new Map(Object.entries({
    engenharia:'automatizar desenhos, simulações ou relatórios de engenharia',
    atendimento:'melhorar o atendimento pelo WhatsApp',
    processos:'automatizar etapas de um processo no ERP',
    logistica:'melhorar o planejamento de estoque e compras',
    gestao:'acompanhar equipes e indicadores de produção',
    consultoria:'organizar um treinamento de IA para minha equipe'
  }));
  const area=areas.get(new URLSearchParams(location.search).get('area'));
  let estimate='';
  try {
    if(location.hash==='#contato' && !area)estimate=sessionStorage.getItem('enge-estimativa')||'';
    sessionStorage.removeItem('enge-estimativa');
  }catch{}
  if(!field.value)field.value=area?'Gostaria de '+area+'.\n\nMinha prioridade é ':estimate?estimate+'\n\nA atividade é ':'';
  const status=form.querySelector('output');
  form.addEventListener('input',e=>{e.target.setCustomValidity('');status.textContent=''});
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    for(const el of [form.elements.nome,field]){
      if(!el.value.trim()){
        el.setCustomValidity('Preencha este campo.');
        el.reportValidity();
        return;
      }
    }
    const {nome,email,empresa}=form.elements;
    const body=['Olá, Enge IA! Meu nome é '+nome.value.trim()+'.',empresa.value.trim()&&'Empresa: '+empresa.value.trim(),email.value.trim()&&'E-mail: '+email.value.trim()].filter(Boolean).join('\n')+'\n\n'+field.value.trim();
    const channel=e.submitter?.value;
    if(channel==='copy'){
      try{
        await navigator.clipboard.writeText(body);
        status.textContent='Mensagem copiada. Cole no canal de sua preferência.';
      }catch{
        const fallback=document.createElement('textarea');
        fallback.value=body;
        fallback.readOnly=true;
        status.textContent='Selecione e copie o texto abaixo.';
        status.append(fallback);
        fallback.select();
      }
      return;
    }
    const text=encodeURIComponent(body);
    status.textContent='Confirme o envio no aplicativo. Se ele não abrir, copie a mensagem.';
    if(channel==='zap')window.open('https://wa.me/5511915025829?text='+text,'_blank','noopener,noreferrer');
    else location.href='mailto:contato@somosengeia.com.br?subject=Projeto%20de%20IA&body='+text;
  });
})();
