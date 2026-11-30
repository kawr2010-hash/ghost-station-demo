# Ordens de trabalho — grupos de Ghost Station

As ordens abaixo refletem as decisões atuais. Nenhum grupo deve tratar o gate de validação como aprovação antecipada de lançamento.

## Design e Level Design

- Especificar o ciclo do protótipo de 10–15 min e a fatia proposta para a Demo pública; 20–30 min é hipótese para playtest, não compromisso.
- Usar a planta como mapa-mestre; definir o recorte, marcos de orientação, loops e o desvio alternativo.
- Criar objetivo macro único de restaurar energia e escapar, com começo, meio e encerramento legíveis.
- Atualizar todos os prompts e “Como Jogar” aos controles aprovados; retirar F/V/K/C.
- Distinguir decisões fechadas de hipóteses a validar.

## Sistemas e IA

- O snapshot e o pacote foram confirmados no remoto (`c8581bd`, 108/108 arquivos incluídos idênticos; QA e revisão atualizados em `2480709`). Abrir branch separada para fazer 3/3 geradores liberarem a fuga sudoeste via Sala de Espera sem exigir Sala dos Sistemas nem os três consoles; a dependência `systemsDistributionComplete` atual é discrepância de fluxo aprovada para correção, não bug.
- Validar fuga sem entrar em Sistemas/usar consoles, documentar testes e regressão e solicitar revisão antes de integrar. Não editar a baseline nem misturar a branch na publicação corrente.
- Investigar em separado a condição inicial `arrival.exit → shift.terminal → apagão`: após CHEGADA, o prompt “E · Porta selada” permaneceu e não se alcançou o terminal de rotina. Confirmar rota e condição esperada antes de classificar; o GDD não a especifica. Não confundir essa etapa com a regra de extração após 3/3.
- Especificar a Eco por estados/pistas compreensíveis: investigação de ruído, busca, perda de interesse e perseguição.
- Garantir que a adaptação responda a padrões sem teletransporte, detecção injusta ou previsões impossíveis de ler.
- Definir telemetria mínima para repetições de rota, ruído, uso de esconderijo e leitura de pistas.
- Evitar expor porcentagens internas como substituto de comunicação diegética.

## Level Art e Áudio

- Propor marcos visuais e sinalização diegética para objetivo, bloqueios, energia e retorno à saída.
- Executar primeiro a [prova sonora de baixo custo](pacote-prova-sonora.md), em cópia interna e antes de assets/vozes finais: ambiência por ala com bolsões de silêncio; três assinaturas fixas da Eco; motivo sonoro de rota repetida; fragmentos opcionais e contraditórios de rádio/anúncios; evento do trem vazio após ativar gerador; captions para sons críticos. Usar material provisório interno, sem contratação/gasto, sem posição exata no HUD e sem resolver a origem da Eco.
- Manter a rota alternativa perceptível, mas não sinalizada como rota sempre segura.
- Priorizar legibilidade e desempenho antes de acabamento de áreas que não entram na fatia.

## QA e Playtest

- Executar primeiro o protótipo interno em sessões curtas e registrar observações, sem ensinar a solução antes da tentativa.
- Testar controles, compreensão do objetivo, leitura da Eco, custo de ruído, esconderijos, rota alternativa, bloqueios e saída.
- Rodar os casos SND-01–06 do plano de testes com cinco participantes de primeira viagem; para o gate principal, pelo menos 4/5 devem entender sem explicação externa que a Eco aprendeu a rota repetida e que repeti-la aumenta risco de interceptação. Registrar respostas literais, captions, confusões e limitações da amostra.
- Separar falha de design, bug e falta de instrução; reportar severidade, passos de reprodução e impacto.
- LD registra o relato parcial; CTO reproduziu aviso de posição presa partindo do W4 junto à barreira da Entrada e recuperou a sessão via Esc e clique em “Desencravar”. Continuar a investigação e a tentativa de concluir o posto em cópia isolada. O resultado é input manual automatizado, não playtest humano; não houve travamento completo nem código alterado.
- Recomendar avançar à Demo pública apenas se os critérios iniciais do plano de testes forem atendidos e não houver bloqueadores críticos.

## Produção e Release

- Após conferir snapshot, documentos e ausência de segredos, tornar o repositório público conforme autorização do proprietário; manter sem despesas e deixar explícito que o host não garante seis meses. Versionar decisões e documentos; não publicar builds ou correções de branch sem os gates correspondentes.
- A meta da sprint é um build testável em até 24 horas, não aprovação automática nem promessa de conclusão; manter o site sem novo deploy até playthrough, testes e revisão.
- Coordenar dependências e gates; não prometer data, escopo comercial, engine ou lançamento sem decisão registrada.
- Depois do gate, preparar a checklist da Demo Steam com duração definida após playtest (20–30 min é hipótese): estabilidade, onboarding, rota alternativa, encerramento e comunicação da página.
- Registrar mudanças de escopo em `docs/decisoes-e-escopo.md` antes de atualizar tarefas derivadas.
