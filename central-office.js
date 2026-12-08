(() => {
  const room = document.querySelector('#officeRoom');
  const toggle = document.querySelector('#officeToggle');
  const selected = document.querySelector('#officeSelected');
  const walkers = [...document.querySelectorAll('.office-agent')];
  if (!room || !walkers.length) return;

  const cast = [
    { name: 'Gerente de projeto', role: 'coordena o plano e conecta as frentes', route: [[20, 63], [43, 35], [61, 69], [36, 68]], stops: [['reading','Conferindo prioridades'],['waiting','Plano para revisão'],['typing','Organizando o plano'],['reading','Revisando a próxima etapa']] },
    { name: 'Analista de fontes', role: 'localiza referências e cruza as evidências', route: [[17, 59], [31, 64], [40, 35], [17, 59]], stops: [['reading','Lendo referências'],['typing','Registrando evidências'],['waiting','Fontes para conferência'],['reading','Conferindo uma fonte']] },
    { name: 'Analista de dados', role: 'compara tabelas e sinaliza diferenças', route: [[49, 59], [60, 63], [53, 36], [49, 59]], stops: [['typing','Comparando dados'],['reading','Verificando diferenças'],['waiting','Análise para revisão'],['typing','Anotando os resultados']] },
    { name: 'Coordenador', role: 'reúne contribuições e prepara pontos de revisão', route: [[77, 59], [66, 67], [57, 35], [77, 59]], stops: [['waiting','Entrega em revisão humana'],['reading','Lendo a síntese'],['typing','Organizando a entrega'],['waiting','Aguardando decisão']] },
    { name: 'Especialista de documentação', role: 'estrutura um rascunho para a equipe avaliar', route: [[86, 54], [78, 61], [64, 37], [86, 54]], stops: [['typing','Preparando entrega'],['reading','Conferindo o contexto'],['waiting','Rascunho para revisão'],['typing','Finalizando o rascunho']] },
  ];
  const descriptions = {walking:'se deslocando entre estações',typing:'escrevendo e estruturando uma etapa',reading:'pesquisando e conferindo referências',waiting:'aguardando uma decisão da equipe'};
  const statesPt = {walking:'Caminhando',typing:'Produzindo',reading:'Pesquisando',waiting:'Aguardando revisão'};
  const pointIndex = new Array(walkers.length).fill(0);
  let timer = null;
  let turn = 0;

  function updateWalker(index, state, bubble) {
    const element = walkers[index];
    const person = cast[index];
    element.dataset.state = state;
    element.querySelector('.office-bubble').textContent = bubble;
    element.setAttribute('aria-label', `${person.name}, ${statesPt[state].toLowerCase()}: ${bubble}`);
    if (index === selectedIndex) showSelection(index);
  }
  let selectedIndex = -1;
  function showSelection(index) {
    const person = cast[index];
    const state = walkers[index].dataset.state;
    selected.querySelector('b').textContent = `${person.name} · ${statesPt[state]}`;
    selected.querySelector('span').textContent = `${person.role} — ${descriptions[state]}.`;
  }
  walkers.forEach((element, index) => element.addEventListener('click', () => {
    selectedIndex = index;
    showSelection(index);
    walkers.forEach(other => other.classList.remove('chosen'));
    element.classList.add('chosen');
  }));

  function moveOne() {
    if (room.classList.contains('paused')) return;
    const index = turn % walkers.length;
    const person = cast[index];
    const element = walkers[index];
    const destination = (pointIndex[index] + 1) % person.route.length;
    const [x, y] = person.route[destination];
    element.style.setProperty('--x', `${x}%`);
    element.style.setProperty('--y', `${y}%`);
    updateWalker(index, 'walking', 'Indo para outra estação…');
    pointIndex[index] = destination;
    window.setTimeout(() => {
      if (!room.classList.contains('paused')) {
        const [state, activity] = person.stops[destination];
        updateWalker(index, state, activity);
      }
    }, 2450);
    turn++;
  }
  function start() { if (!timer) timer = window.setInterval(moveOne, 2300); }
  function stop() { if (timer) window.clearInterval(timer); timer = null; }

  toggle.addEventListener('click', () => {
    const paused = room.classList.toggle('paused');
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.innerHTML = paused ? '▶ &nbsp; Retomar' : 'Ⅱ &nbsp; Pausar';
    document.querySelector('.office-live').lastChild.textContent = paused ? ' PAUSADO' : ' SIMULAÇÃO AO VIVO';
    if (paused) stop(); else start();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (!room.classList.contains('paused')) start(); });
  start();
})();
