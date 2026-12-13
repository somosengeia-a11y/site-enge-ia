const toast=document.querySelector('#toast');let timer;
    function say(message){toast.textContent=message;toast.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('show'),2600)}
    document.querySelectorAll('.agent').forEach(agent=>agent.addEventListener('click',()=>{document.querySelector('.agent.selected')?.classList.remove('selected');agent.classList.add('selected');const name=document.createElement('b');
      name.textContent=agent.dataset.name;
      document.querySelector('#agentDetail').replaceChildren(name,' · '+agent.dataset.status+' — '+agent.dataset.role);
    }));
    document.querySelector('#newTask').addEventListener('click',()=>say('Na aplicação configurada, esta ação inicia uma nova demanda.'));
    document.querySelector('#activityButton').addEventListener('click',()=>document.querySelector('#queueTitle').scrollIntoView({behavior:'smooth',block:'center'}));
    document.querySelector('#showAll').addEventListener('click',()=>say('Esta demonstração apresenta quatro frentes fictícias.'));
    document.querySelector('#queueFilter').addEventListener('click',()=>say('A fila reúne execução, próximas etapas e revisões.'));
    document.querySelector('#reviewTask').addEventListener('click',()=>say('A revisão humana é um ponto de decisão da equipe.'));
    document.querySelector('#laterTask').addEventListener('click',()=>say('A entrega continua marcada para conferência nesta demonstração.'));
    document.querySelector('#teamButton').addEventListener('click',()=>document.querySelector('#fluxo').scrollIntoView({behavior:'smooth',block:'center'}));
