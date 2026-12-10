import { sectors } from './ambientes-3d-setores.js';
const guides = {
  shop: {
    title: 'Decida qual carro entra na próxima vaga',
    intro: 'O chefe de oficina acompanha, no mesmo mapa, os veículos em diagnóstico ou reparo, os elevadores em uso e os profissionais disponíveis. Cada baia pode reunir a ordem de serviço, a próxima tarefa e o motivo de uma espera.',
    example: 'Um carro no elevador aguarda uma peça. Com a previsão de chegada e as baias à vista, o chefe de oficina pode decidir se mantém o carro ali, libera o elevador para outro serviço ou realoca o técnico. A recepção ganha uma previsão mais clara para comunicar ao cliente.',
    ai: 'Com dados da agenda, das ordens e do estoque, a IA pode resumir o histórico do veículo, apontar serviços aguardando peça e sugerir uma sequência compatível com os equipamentos e a equipe disponíveis. O responsável confirma a mudança.',
    metrics: 'Tempo da entrada à entrega, horas de elevador bloqueado, espera por peças, entregas no prazo e retornos pelo mesmo defeito.',
    inputs: 'Agenda, ordens de serviço, estoque, escala e status das baias.'
  },
  hangar: {
    title: 'Identifique o que pode atrasar a liberação de uma aeronave',
    intro: 'A coordenação acompanha as frentes de manutenção, as equipes e os equipamentos por aeronave. Planejamento consulta a sequência das tarefas. Qualidade acompanha as inspeções e os registros que ainda precisam de revisão.',
    example: 'Duas aeronaves precisam da mesma plataforma no mesmo horário. A coordenação identifica o conflito e consulta quais tarefas podem avançar em paralelo. Se a inspeção final ainda aguarda um registro, a equipe consegue identificar a pendência e acionar o responsável.',
    ai: 'Com ordens, escala, registros de inspeção e disponibilidade dos equipamentos, a IA pode resumir pendências por aeronave e sinalizar conflitos de recursos ou risco de atraso. A equipe responsável valida as ações e a liberação.',
    metrics: 'Tempo de permanência no hangar, horas de espera por recursos, tarefas concluídas no prazo e tempo para fechar pendências de qualidade.',
    inputs: 'Ordens de manutenção, escala, disponibilidade de equipamentos e registros de inspeção.'
  }
};

export function showOperationsGuide(key) {
  const fields = ['title', 'intro', 'example', 'ai', 'metrics', 'inputs'];
  const guide = guides[key] || Object.fromEntries(fields.map((field, index) => [field, sectors[key].guide[index]]));
  for (const [field, copy] of Object.entries(guide)) {
    document.querySelector('[data-operations="' + field + '"]').textContent = copy;
  }
}
