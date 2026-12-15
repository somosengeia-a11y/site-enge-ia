(() => {
  const form=document.querySelector('#contact-form');
  if(!form)return;
  const field=form.elements.mensagem;
  const areas=new Map(Object.entries({
    engenharia:'automatizar desenhos, simulações ou relatórios de engenharia',
    atendimento:'melhorar o atendimento pelo WhatsApp',
    processos:'automatizar etapas de um processo no ERP',
    logistica:'automatizar a reposição de estoque, as compras ou o planejamento de rotas',
    gestao:'acompanhar equipes e indicadores de produção',
    consultoria:'organizar um treinamento de IA para minha equipe'
  }));
  const area=areas.get(new URLSearchParams(location.search).get('area'));
  if(!field.value)field.value=area?'Gostaria de '+area+'.\n\nMinha prioridade é ':'';
  const status=form.querySelector('output');
  let sending=false;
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
    const details=[['Área de interesse','diagnostic-area'],['Softwares','diagnostic-software'],['Pessoas envolvidas','diagnostic-people'],['Frequência ou tempo gasto','diagnostic-time'],['Disponibilidade para conversar','diagnostic-availability']].map(([label,id])=>{const value=document.getElementById(id).value.trim();return value?label+': '+value:''}).filter(Boolean);
    const message=[field.value.trim(),...details].join('\n');
    if(message.length>1500){field.setCustomValidity('Reduza o texto para enviar os detalhes em até 1500 caracteres.');field.reportValidity();return;}
    const body=['Olá, Enge IA! Meu nome é '+nome.value.trim()+'.',empresa.value.trim()&&'Empresa: '+empresa.value.trim(),email.value.trim()&&'E-mail: '+email.value.trim()].filter(Boolean).join('\n')+'\n\n'+message;
    const channel=e.submitter?.value;
    if(sending)return;
    if(!channel || channel==='site'){
      if(!email.value.trim() || !email.value.includes('@') || !email.value.split('@').pop().includes('.')){
        email.setCustomValidity('Informe um e-mail para receber a resposta da equipe.');
        email.reportValidity();
        return;
      }
      const controls=[...form.querySelectorAll('button,input,textarea')];
      const payloadData=Object.fromEntries(new FormData(form));
      payloadData.mensagem=message;
      const payload=JSON.stringify(payloadData);
      sending=true;
      controls.forEach(c=>c.disabled=true);
      status.textContent='Enviando sua solicitação…';
      try{
        const result=await fetch('https://enge-ia-contato.enge-contato-api.workers.dev/contato',{
          method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
          headers:{'Content-Type':'application/json'},body:payload,signal:AbortSignal.timeout(18000)
        });
        if(result.status===204){
          form.reset();
          field.value='';
          status.textContent='Mensagem enviada à Enge IA. Nossa equipe responderá pelo e-mail informado.';
          document.dispatchEvent(new Event('enge-lead'));
        }else if(result.status===429)status.textContent='Muitas tentativas. Aguarde um minuto ou use o WhatsApp.';
        else if(result.status===400)status.textContent='Confira seu nome, e-mail e mensagem antes de enviar.';
        else throw new Error();
      }catch{
        status.textContent='Não foi possível confirmar o envio. Seus dados continuam no formulário. Tente novamente ou use o WhatsApp.';
      }finally{
        controls.forEach(c=>c.disabled=false);
        sending=false;
      }
      return;
    }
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
    document.dispatchEvent(new CustomEvent('enge-contact',{detail:channel==='zap'?'whatsapp':'email'}));
    const text=encodeURIComponent(body);
    status.textContent='Confirme o envio no aplicativo. Se ele não abrir, copie a mensagem.';
    if(channel==='zap')window.open('https://wa.me/5511915025829?text='+text,'_blank','noopener,noreferrer');
    else location.href='mailto:contato@somosengeia.com.br?subject=Projeto%20de%20IA&body='+text;
  });
})();
