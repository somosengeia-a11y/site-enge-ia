export const sectors = {
  mine: {
    name: 'Mineração', title: 'Mina a céu aberto', accent: '#b58248',
    stations: [
      ['Frente de lavra', 'Escavadeira e praça de carregamento', 'Carregamento', 'Aguardando chegada do próximo caminhão', 'Operador de escavadeira', 'Organizar sequência de carregamento', 'Despachante', 'Confirmar a chegada pelo rádio', 'excavator'],
      ['Rota de transporte', 'Caminhão fora de estrada e via interna', 'Transporte', 'Caminhão 07 enviado à manutenção', 'Operador de caminhão', 'Aguardar instrução de despacho', 'Controlador de tráfego', 'Atualizar fila da rota', 'truck'],
      ['Britagem primária', 'Moega, britador e esteira', 'Processamento', 'Acúmulo simulado na fila de descarga', 'Operador de britagem', 'Acompanhar alimentação da moega', 'Técnico de processo', 'Conferir capacidade disponível', 'crusher'],
      ['Pátio de manutenção', 'Box de serviço, bancada e estoque de apoio', 'Manutenção', 'Inspeção do caminhão 07 pendente', 'Mecânico de frota', 'Inspecionar equipamento parado', 'Planejador de manutenção', 'Reservar janela de atendimento', 'workshop']
    ],
    guide: ['Veja onde o material e os caminhões estão esperando', 'Cruze frente de lavra, transporte, britagem e manutenção para distinguir um atraso de carregamento de uma fila de descarga.', 'Se a britagem acumular uma fila e um caminhão sair para manutenção, o despacho pode reorganizar a sequência das viagens conforme o plano e as restrições operacionais.', 'A IA pode agrupar eventos de parada, apontar filas que fogem do padrão e resumir as causas registradas pelo turno. O despacho decide a programação.', 'Tempo de ciclo, espera na descarga, disponibilidade da frota e toneladas processadas por turno.', 'Despacho de frota, balança, telemetria, diário de produção e ordens de manutenção.']
  },
  law: {
    name: 'Advocacia', title: 'Escritório de advocacia', accent: '#658d86',
    stations: [
      ['Atendimento', 'Recepção, sala de reunião e agenda', 'Entrada', 'Documentos de um atendimento incompletos', 'Analista de atendimento', 'Conferir os itens recebidos', 'Advogado responsável', 'Validar o encaminhamento do caso', 'meeting'],
      ['Equipe jurídica', 'Mesas de trabalho e painel de prazos', 'Elaboração', 'Minuta com prazo interno para hoje', 'Advogado da área', 'Preparar minuta para revisão', 'Assistente jurídico', 'Organizar referências do caso', 'desks'],
      ['Revisão e protocolo', 'Estações de revisão e conferência', 'Validação', 'Peça fictícia aguarda aprovação', 'Advogado revisor', 'Revisar a minuta recebida', 'Analista de protocolo', 'Conferir os requisitos do envio', 'review'],
      ['Arquivo e controladoria', 'Estantes, digitalização e controle de prazos', 'Acompanhamento', 'Comprovante de protocolo ainda não registrado', 'Controller jurídico', 'Conciliar prazos e protocolos', 'Assistente de arquivo', 'Classificar o comprovante', 'archive']
    ],
    guide: ['Encontre prazos em risco e saiba quem precisa agir', 'Veja a passagem de um caso pela entrada, elaboração, revisão e protocolo. Cada área mostra a pendência e quem responde pelo próximo passo.', 'Se duas peças vencem no mesmo dia e uma depende de documento externo, a coordenação pode antecipar a revisão da outra e atribuir a cobrança do documento.', 'A IA pode resumir documentos de acesso autorizado, sugerir classificação e destacar pendências. Advogados validam o conteúdo, os prazos e o protocolo.', 'Tempo da entrada à primeira resposta, itens aguardando revisão, atrasos e retrabalho por documentação incompleta.', 'Agenda, tarefas, registro de protocolos e metadados de processos conforme as permissões do escritório.']
  },
  hospital: {
    name: 'Hospital', title: 'Operação hospitalar', accent: '#4a9baf',
    stations: [
      ['Emergência e consultórios', 'Boxes de atendimento, macas, monitorização e posto assistencial', 'Atendimento', 'Box 03 reservado para higienização', 'Médico plantonista', 'Revisar a disponibilidade dos consultórios', 'Técnico de enfermagem', 'Preparar o box de atendimento', 'emergency'],
      ['Centro cirúrgico', 'Sala operatória, mesa cirúrgica, focos, monitores e área de recuperação', 'Cirurgia', 'Sala 02 aguarda conferência da montagem', 'Enfermeiro do centro cirúrgico', 'Conferir a preparação da sala', 'Técnico de centro cirúrgico', 'Conferir os materiais disponíveis', 'surgery'],
      ['Central de materiais', 'Áreas de preparo, armazenamento e equipamentos de esterilização', 'Esterilização', 'Um lote fictício aguarda liberação operacional', 'Técnico da central de materiais', 'Acompanhar a liberação do lote', 'Auxiliar de materiais', 'Organizar a entrega ao centro cirúrgico', 'sterile'],
      ['Embarque de ambulâncias', 'Duas ambulâncias, cobertura de desembarque e passagem de macas', 'Desembarque', 'Vaga 02 reservada para chegada simulada', 'Condutor de ambulância', 'Posicionar o veículo na baia', 'Profissional de transporte assistencial', 'Acompanhar o encaminhamento da maca', 'ambulance'],
      ['Recepção e triagem', 'Balcão, assentos e box de triagem', 'Admissão', 'Dois atendimentos administrativos aguardam cadastro', 'Recepcionista hospitalar', 'Validar dados cadastrais fictícios', 'Enfermeiro de triagem', 'Acompanhar disponibilidade do box', 'triage'],
      ['Diagnóstico', 'Sala de exame e estação técnica', 'Exames', 'Sala 02 indisponível para limpeza', 'Técnico de diagnóstico', 'Conferir a disponibilidade da sala', 'Assistente de agenda', 'Atualizar horários de exame', 'scanner'],
      ['Internação', 'Leitos, monitores e posto de enfermagem', 'Ocupação', 'Um leito aguarda higienização', 'Enfermeiro de unidade', 'Atualizar disponibilidade operacional', 'Agente de hotelaria', 'Confirmar conclusão da higienização', 'beds'],
      ['Apoio e suprimentos', 'Estantes, carrinho e área de dispensação', 'Reposição', 'Carrinho de insumos aguarda reposição', 'Técnico de suprimentos', 'Checar itens do carrinho', 'Auxiliar de logística', 'Separar o lote de reposição', 'supplies']
    ],
    guide: ['Antecipe bloqueios de salas, leitos e recursos de apoio', 'Ambulâncias, pronto atendimento, diagnóstico, cirurgia, internação e suprimentos compartilham o status operacional de salas, leitos e materiais. A cena usa somente dados fictícios, sem prontuários.', 'Se um leito aguarda limpeza e outro ainda está ocupado, a gestão pode acionar a hotelaria e atualizar a disponibilidade para a equipe de internação.', 'A IA pode sinalizar gargalos operacionais, estimar carga por turno e resumir demandas de suprimentos. As equipes responsáveis mantêm as decisões clínicas e de prioridade.', 'Espera por sala, tempo de liberação do leito, ocupação e tempo de reposição de insumos.', 'Agenda, gestão de leitos, chamados de hotelaria, estoque e escala em ambiente autorizado.']
  },
  build: {
    name: 'Construtora', title: 'Canteiro de obras', accent: '#c38c47',
    stations: [
      ['Recebimento e estoque', 'Portaria, pallets e área de entrega', 'Abastecimento', 'Entrega fictícia de aço aguardando conferência', 'Almoxarife', 'Conferir a entrega registrada', 'Encarregado de logística', 'Organizar área de recebimento', 'yard'],
      ['Frente de estrutura', 'Pilares, laje, escoramento e grua', 'Execução', 'Forma aguarda conferência da equipe', 'Mestre de obras', 'Acompanhar execução da frente', 'Engenheiro residente', 'Registrar a inspeção no diário', 'structure'],
      ['Instalações', 'Tubulações, bandejas e bancadas de montagem', 'Interfaces', 'Trecho depende da liberação da estrutura', 'Encarregado de instalações', 'Reprogramar equipe do trecho', 'Técnico de planejamento', 'Verificar dependências no cronograma', 'pipes'],
      ['Escritório de obra', 'Contêiner, mesas e quadro de programação', 'Coordenação', 'Conciliação do avanço diário pendente', 'Planejador de obra', 'Atualizar avanço e restrições', 'Técnico de qualidade', 'Conferir a documentação da frente', 'trailer']
    ],
    guide: ['Veja quais frentes podem avançar hoje', 'Cruze recebimento, estrutura, instalações e escritório para enxergar dependências de equipe, material, espaço e liberação de etapas.', 'Se instalações aguardam a entrega de uma frente da estrutura, o encarregado pode deslocar a equipe para uma área já liberada e atualizar o plano diário.', 'A IA pode comparar o diário de obra com o cronograma, resumir restrições e apontar atividades que dependem de itens atrasados. A engenharia valida a resposta.', 'Frentes liberadas no prazo, horas de equipe em espera, desvios do cronograma e retrabalho.', 'Diário de obra, cronograma, inspeções, controle de recebimento, estoque e modelos BIM quando disponíveis.']
  }
};
