# Ghost Station — Plano de produção

## 1. Propósito e decisões vinculantes

Este documento transforma as decisões aprovadas em ordens de trabalho para o coordenador de produção. Ele orienta a evolução do protótipo até uma eventual Demo pública, sem substituir o GDD original nem a planta original, preservados em `reference/`.

**Estado factual:** existe uma baseline web jogável em Three.js/TypeScript/Vite, preservada em `baseline-web/`, com save local via `localStorage`. O mapa atual ainda não segue a planta. Não há build Steam confirmada nem build jogável em Godot 4.7; a menção a Godot em material de planejamento não aprova migração.

**Estado do teste:** playthrough automatizado em Chromium 151/WebGL2 ativo percorreu três geradores, três consoles, perseguições e extração e chegou aos créditos em 5min55s de tempo de jogo; observou 6 mortes, 7 perseguições e 1 travamento breve, sem softlock ou botão desencravar. Não houve erro fatal de JS; o 403 externo do Amplitude não teve impacto. A 800×450, SwiftShader rendeu ~2,7 FPS por software, não GPU física. `pnpm typecheck` isolado passou (exit 0) e 28 testes foram aprovados, mas a suíte termina com `EMFILE` nos watchers do preview; o gate de QA permanece aberto. Playtest humano, comparação topológica e medição em GPU física pendentes. Ver [registro completo](playthrough-automatizado.md).

**Escopo formal:** protótipo interno de 10–15 minutos com um gerador; futura Demo Steam com três geradores e fuga pelo sudoeste. A faixa de 20–30 minutos é hipótese a medir em playtest humano. O GDD cita 50–90 minutos para a visão ampliada; comparar os dados e decidir a duração por evidência, sem tratar os alvos como simultâneos. A decisão de escopo não transforma a baseline web em build Steam.

Decisões que não devem ser reabertas durante a execução deste plano:

- O repositório permanece privado no GitHub durante todo o desenvolvimento.
- O primeiro marco é um protótipo interno de **10–15 minutos com um gerador**, destinado a validar o ciclo principal; não é uma Demo pública.
- A decisão formal para a futura Demo Steam é **três geradores e fuga pelo sudoeste**, com uma rota alternativa e final claro. **20–30 minutos é hipótese** a medir em playtest humano, não duração validada ou promessa.
- O mapa completo da estação é o mapa-mestre expansível. A Demo usa um recorte jogável dele, sem criar uma geografia descartável ou incompatível com expansões futuras.
- A Eco deve ser adaptativa, mas legível. O jogador deve inferir seu estado por som, rádio e ambiente, sem depender de uma tela numérica de “probabilidade”.
- Controles aprovados: **WASD/setas** para movimento; **Shift** para correr; **Q** para agachar; **E** para interação universal; **L/R** para lanterna/rádio; **1–5** para inventário; **Esc** para pausa. Os comandos **F, V, K e C** não fazem parte do esquema.
- Este plano não fixa datas, orçamento, engine, nomes de pessoas ou promessas comerciais. Responsabilidades são atribuídas por grupo, para que o coordenador distribua as ordens de trabalho conforme a organização existente.

## 2. Norte de produção

Ghost Station é um survival horror psicológico com furtividade tática em primeira pessoa. O ciclo a validar é:

1. **Ler o espaço e a ameaça:** reconhecer marcos, ruídos, rádio, portas, esconderijos e sinais de atividade da Eco.
2. **Escolher uma intenção:** avançar, coletar, ativar um objetivo, provocar uma investigação ou aguardar uma janela segura.
3. **Agir com custo:** caminhar, correr, agachar, usar lanterna/rádio, interagir ou carregar um item altera exposição, ruído e risco.
4. **Interpretar a resposta:** usar som, rádio e ambiente para inferir busca, deslocamento, perda de interesse ou perseguição.
5. **Quebrar a rotina:** alternar rotas e, quando fizer sentido, usar isca sonora e ancoragem tática para manipular a Eco.
6. **Concluir e escapar:** após o objetivo de energia, atravessar uma rota final compreensível até um final explícito.

O teste não é apenas “chegar ao fim”. Deve demonstrar que o jogador entende por que uma rota ficou perigosa, consegue escolher um contrajogo e percebe o resultado dessa escolha.

### 2.1 Geografia de referência

A planta original é a fonte de verdade do mapa-mestre. O recorte inicial deve preservar uma malha assimétrica, com loops e pontos de decisão, e não convertê-la em corredor linear. São referências do GDD:

- Sala de Serviço como origem com mais de uma saída;
- Geradores distribuídos por alas distintas, com ativação ruidosa;
- Plataforma dos Trens como marco visual e zona aberta de risco/cobertura;
- Praça de Alimentação como nó central;
- Lojinhas e Bilheteria como eixo de exploração e desvio;
- Sala de Som como espaço natural de isca e leitura da Eco;
- Segurança, Ventilação e Armazém como contorno alternativo;
- Sala de Espera e Saída como extração final;
- portas trancadas e ramais sem saída aparente usados para criar decisão, não confusão arbitrária.

O protótipo pode usar apenas parte desses espaços, desde que contenha origem, objetivo, retorno, rota alternativa, ponto de leitura da ameaça e conclusão. A topologia deve deixar ganchos claros para o restante do mapa-mestre.

No sistema de energia do GDD, os três geradores ficam em extremidades diferentes, podem ser ativados em qualquer ordem e contam uma vez cada; progresso 0/3–3/3, com energia restaurada e saída sudoeste liberada em 3/3. Energia não é bateria consumível do jogador, e a Sala dos Sistemas não é requisito de fuga no GDD. A decisão formal da Demo futura mantém três geradores; a topologia da baseline ainda precisa ser comparada com o mapa-mestre.

## 3. Fases, entregáveis e gates

### Fase 0 — Preparação e contrato de escopo

**Objetivo:** transformar as decisões aprovadas em um pacote de trabalho comum antes de ampliar conteúdo.

**Entregáveis:**

- Este plano registrado em `docs/plano-de-producao.md`.
- Folha de escopo do protótipo interno com início, objetivo, rota de retorno, contrajogo, falha e final de teste.
- Mapa de referência do recorte, derivado da planta original, com salas, conexões, loops, marcos, portas trancadas, esconderijos e pontos de teste da Eco.
- Tabela de controles aprovada, contendo somente WASD/setas, Shift, Q, E, L/R, 1–5 e Esc.
- Checklist de sinais de Eco: fonte sonora, rádio, iluminação/ambiente, estado de portas e vestígios de passagem.
- Critérios de aceite das fases seguintes, copiados para as ordens de trabalho de cada grupo.

**Responsabilidades:** Produção coordena e congela o escopo; Design descreve o loop e a leitura esperada; Sistemas/IA define estados observáveis da Eco; Level Art/Áudio marca o espaço e os canais de feedback; QA/Playtest prepara roteiros e registro; Produção/Release garante o repositório privado e a rastreabilidade das decisões.

**Gate 0 — pronto para construir:** o coordenador consegue apontar, em um único mapa e uma única folha, onde o jogador começa, o que busca, por onde pode voltar, como pode manipular a Eco e como termina o teste. Nenhuma tarefa depende de controle removido ou de conteúdo não aprovado.

### Fase 1 — Protótipo interno do ciclo principal (10–15 min)

**Objetivo:** validar a interação entre exploração, energia, rotas, ameaça adaptativa e contrajogo em uma sessão curta e repetível.

**Conteúdo mínimo:**

- Origem legível e duas escolhas iniciais de deslocamento.
- Um objetivo de energia que exige ida e retorno ou travessia equivalente.
- Pelo menos uma rota alternativa real, com custo e benefício compreensíveis.
- Um esconderijo e oportunidade de aguardar uma janela de resfriamento.
- Uma interação de isca sonora e uma situação em que a terceira passagem possa ser usada como ancoragem tática, sem exigir descoberta de regra invisível.
- Eco capaz de investigar ruído, reforçar uma zona por repetição, perseguir após contato visual e perder certeza após busca frustrada.
- Feedback combinado de som, rádio e ambiente para os estados relevantes da Eco.
- Falha recuperável e reinício rápido para permitir comparação entre tentativas.
- Final de teste inequívoco, mesmo que provisório, informando conclusão ou neutralização.

**Entregáveis por grupo:**

- **Design:** fluxo de uma sessão, regras do objetivo, riscos, tutorialização diegética mínima e perguntas de playtest.
- **Sistemas/IA:** estados e transições verificáveis da Eco; registro de passagens, ruído e contato visual; regras de investigação, perseguição, resfriamento e priorização; instrumentação para reconstruir cada tentativa.
- **Level Art/Áudio:** blockout navegável; marcos espaciais; contraste entre áreas abertas, cobertura e becos; paisagem sonora funcional; rádio e sinais ambientais com significado distinto.
- **QA/Playtest:** smoke test; casos de controle; planilha de observação sem ensinar a solução; classificação de bloqueio, clareza, tensão e defeito.
- **Produção/Release:** build interna reproduzível, changelog, lista de riscos abertos, controle de acesso privado e pacote de evidências do gate.

**Gate 1 — validar ou parar:** o protótipo só avança se testes internos mostrarem, com evidência gravada ou observação estruturada, que:

- jogadores conseguem descrever o objetivo e alcançar uma primeira decisão sem instrução oral contínua;
- jogadores percebem ao menos um sinal de que a Eco mudou de interesse ou posição;
- jogadores conseguem explicar, depois da tentativa, por que repetir uma rota aumenta o risco;
- existe ao menos uma ação de contrajogo escolhida intencionalmente e cujo efeito é percebido;
- a rota alternativa é usada por decisão, não apenas por acaso ou bloqueio defeituoso;
- a sessão cabe no alvo de 10–15 minutos para a validação, sem depender de uma sequência única de sorte;
- não há bloqueador que impeça terminar, reiniciar ou interpretar os sinais principais.

Os valores acima são **critérios de validação**, não fatos sobre o jogo atual. Se o gate falhar, o trabalho retorna ao protótipo para corrigir a causa observada; não se adiciona conteúdo público para compensar falta de clareza.

### Fase 2 — Iteração orientada por evidência

**Objetivo:** corrigir os problemas que impediram o Gate 1 e confirmar que o aprendizado se mantém em novas tentativas.

**Entregáveis:**

- Lista priorizada de problemas, cada um ligado a uma observação e a um grupo responsável.
- Uma hipótese por alteração: mudança, comportamento esperado e verificação.
- Nova rodada curta com participantes ou condições equivalentes às do primeiro teste.
- Registro comparável de navegação, tensão, compreensão da ameaça e uso de contrajogo.
- Decisão explícita do coordenador: validar o núcleo e iniciar a Demo pública, ou repetir a iteração.

**Gate 2 — autorização de expansão:** só abrir a Fase 3 quando os critérios do Gate 1 forem atendidos de forma consistente e quando a equipe conseguir explicar a Eco em termos de sinais percebidos pelo jogador, não apenas por valores internos. Escopo visual, narrativa e itens extras não passam à frente de clareza e estabilidade.

### Fase 3 — Demo pública condicionada da Steam (20–30 min)

**Objetivo:** converter o núcleo validado em uma experiência pública curta, completa e autocontida.

**Escopo obrigatório:**

- um objetivo principal de energia, com estado de progresso compreensível;
- ao menos uma rota alternativa que altere risco, tempo ou exposição;
- um final claro, com transição e mensagem suficientes para o jogador saber que terminou;
- onboarding dentro do ambiente, sem exigir material externo para entender o básico;
- Eco adaptativa e legível através de som, rádio e ambiente, sem transformar a interface em painel técnico;
- mapa recortado do mapa-mestre, preservando conexões e áreas que possam crescer depois;
- controles e pausa conforme a tabela aprovada;
- fluxo de início, pausa, reinício, falha, conclusão e retorno ao menu testado.

O objetivo macro da Demo é ativar os três geradores e escapar pela saída sudoeste. O protótipo interno usa um gerador. O estudo de blockout em `docs/blockout-proposto.md` é não aprovado, e a ligação direta Gerador 1→Praça precisa ser validada antes de ser usada. O playthrough humano medirá clareza e duração da versão de três geradores; 20–30 min continua hipótese a comparar com a referência de 50–90 min do GDD.

**Entregáveis por grupo:**

- **Design:** roteiro de 20–30 minutos; progressão do objetivo; localização de pistas e escolhas; final; critérios de não-retorno e recuperação; passagens que ensinem sem texto excessivo.
- **Sistemas/IA:** ajuste da adaptação sem picos opacos; ferramentas de diagnóstico; persistência correta do progresso da sessão; comportamento consistente em salas, portas e rotas alternativas.
- **Level Art/Áudio:** passe de composição, leitura de marcos, cobertura e silhueta; áudio direcional e camadas de ambiente; rádio com função informativa; mixagem que não esconda sinais essenciais; polimento sem comprometer desempenho ou navegação.
- **QA/Playtest:** matriz de compatibilidade dos controles; testes de primeira execução, retorno, falha, final e repetição de rota; playtests sem assistência; regressão; classificação de severidade e evidência.
- **Produção/Release:** checklist de build pública; notas de versão; revisão de conteúdo; preservação do repositório privado durante desenvolvimento; aprovação final baseada nos gates, sem prometer disponibilidade, desempenho ou recursos não verificados.

**Gate 3 — candidato a Demo pública:**

- um jogador novo identifica objetivo, caminho inicial e condição de conclusão;
- a rota alternativa é descoberta ou indicada por affordance espacial, sem depender de tentativa cega;
- o final ocorre de modo claro; playtests humanos medem a duração da Demo de três geradores e comparam a faixa hipotética de 20–30 minutos com a referência de 50–90 minutos do GDD;
- os sinais de som, rádio e ambiente são distinguíveis e não contradizem o estado da Eco;
- pelo menos uma decisão de contrajogo é tomada com intenção e associada a resultado observável;
- não há defeito bloqueador em iniciar, pausar, interagir, alternar inventário, falhar, reiniciar ou concluir;
- o recorte não contém becos, portas ou objetivos que pareçam erro de conteúdo quando são decisões de design;
- QA e Produção conseguem reproduzir e classificar os problemas restantes, com nenhum risco crítico sem mitigação aceita.

### Fase 4 — Preparação de release e manutenção controlada

**Objetivo:** empacotar somente o que passou pelos gates, mantendo espaço para correções e evitando ampliar o escopo sem evidência.

**Entregáveis:**

- build candidata identificada e reproduzível;
- checklist de controles e telas de fluxo concluído;
- relatório de QA com bloqueadores resolvidos ou decisão explícita de não liberar;
- lista de limitações conhecidas, escrita de forma factual;
- pacote de feedback e registros manuais de playtest, quando disponíveis, sem tratar métricas sugeridas como resultados comprovados;
- plano de correção pós-build priorizado por impacto em clareza, tensão, navegação e compreensão do contrajogo.

**Gate 4 — pronto para encaminhamento de release:** aprovação conjunta de Produção/Release, QA/Playtest e dos grupos responsáveis pelas áreas com risco aberto. A aprovação significa apenas que a build atende ao escopo validado; não constitui promessa comercial nem substitui exigências da plataforma.

## 4. Responsabilidades e interface entre grupos

### Design

Manter a intenção do loop, a topologia de decisões e a curva de compreensão. Especificar o que o jogador deve inferir em cada sala, qual é o custo de cada rota e qual contrajogo é legítimo. Não resolver falhas de leitura apenas com texto instrucional; primeiro revisar espaço, som, rádio e consequência.

### Sistemas/IA

Implementar e expor estados testáveis da Eco: investigação, deslocamento previsto, perseguição, busca, resfriamento e redistribuição de atenção. Garantir que repetição, ruído, contato visual e quebra de rota produzam efeitos coerentes. Fornecer diagnóstico suficiente para separar erro de sistema de decisão inesperada do jogador.

### Level Art/Áudio

Construir a hierarquia espacial do mapa-mestre e do recorte: marcos, eixos, cobertura, loops, becos e portas. Fazer cada canal de informação cumprir uma função: som comunica presença/direção, rádio contextualiza ou confirma estado, ambiente mostra consequência e orientação. Evitar ruído decorativo que concorra com sinais críticos.

### QA/Playtest

Testar comportamento observável, não intenções internas. Reproduzir casos de rota repetida, isca, esconderijo, busca frustrada, contato visual, objetivo concluído e final. Observar sem conduzir; registrar onde a interpretação falhou. Separar severidade técnica de problema de design e vincular cada achado a uma etapa/gate.

### Produção/Release

Converter gates em ordens de trabalho sem inventar compromissos de calendário. Proteger o escopo, garantir builds identificadas, organizar dependências, manter o repositório privado e impedir que o polimento avance enquanto o núcleo não estiver validado. Toda mudança deve declarar impacto no loop, no mapa-mestre e nos testes já aprovados.

## 5. Critérios simples de validação

Os critérios abaixo são **metas de validação sugeridas** para orientar observação. Não são resultados já alcançados nem compromissos de produto.

### Clareza

- O jogador consegue dizer o objetivo atual com suas próprias palavras.
- Ao encontrar uma interação, entende o que pode fazer e recebe resposta perceptível.
- Após uma falha, consegue apontar uma causa provável em vez de descrevê-la como aleatória.

### Tensão

- Há períodos de antecipação e decisão, não apenas perseguição contínua ou exploração sem risco.
- A ameaça parece responsiva às ações do jogador, mas não onisciente.
- O jogador reconhece quando vale esperar, correr, agachar ou trocar de rota.

### Navegação

- O jogador identifica pelo menos um marco e usa sua posição para decidir.
- A rota alternativa pode ser reencontrada depois de uma falha.
- Portas trancadas e becos comunicam estado e função, sem aparentar colisão ou conteúdo faltante.

### Compreensão de contrajogo

- O jogador entende que ruído pode provocar investigação sem necessariamente iniciar perseguição.
- O jogador consegue usar um esconderijo para observar ou aguardar uma janela.
- O jogador percebe que repetir passagens alimenta o risco e consegue testar uma mudança de rota.
- O jogador distingue uma consequência causada por sua ação de uma mudança normal de patrulha.

## 6. Riscos e mitigação

| Risco | Sinal de alerta | Mitigação e acompanhamento |
|---|---|---|
| Eco parece injusta ou aleatória | Jogadores não relatam o que a Eco ouviu, viu ou investigou | Sistemas/IA reduz estados opacos; Level Art/Áudio reforça sinais; QA testa causa e efeito em cenários isolados |
| Feedback sobrecarregado ou contraditório | Rádio, som e ambiente indicam leituras diferentes | Design define prioridade por estado; Áudio cria vocabulário consistente; QA testa cada sinal isoladamente |
| Mapa-mestre vira labirinto sem orientação | Jogadores repetem a mesma sala sem reconhecer marcos ou loops | Level Art marca eixos e silhuetas; Design limita decisões concorrentes; Playtest mede recuperação de rota |
| Rota alternativa existe só no papel | Participantes nunca a escolhem ou só a usam quando a principal quebra | Design atribui vantagem e custo claros; Level Art comunica a entrada; QA valida escolha deliberada |
| Regra da repetição não é compreendida | Jogadores repetem passagem sem perceber mudança de risco | Sistemas produz consequência consistente; Áudio/ambiente mostram escalada; Design cria comparação segura |
| Objetivo de energia não tem prioridade legível | Jogadores exploram itens, mas não sabem o que desbloqueia a saída | Design reduz ambiguidades; Level Art dá estado visual; Rádio confirma progresso sem resolver tudo |
| Final parece interrupção ou derrota | Jogadores não sabem se concluíram a Demo | Design define condição; Level Art/Áudio faz a transição; QA testa todos os caminhos de chegada |
| Escopo cresce antes da validação | Novas salas, itens ou narrativa entram enquanto o loop falha | Produção aplica Gate 1/2; adição deve declarar benefício e não bloquear correção do núcleo |
| Controles divergem ou conflitam | Testes mencionam comandos removidos ou ações sem tecla | Produção mantém tabela única; QA varre prompts, tutorial e pausa; eliminar referências a F/V/K/C |
| Polimento oculta problemas de navegação | Visual melhora, mas playtest continua perdido | Gate de leitura vem antes do passe final; Level Art usa blockout legível como aceite |
| Builds não reproduzem o estado testado | Defeito desaparece ou surge sem identificação | Produção identifica cada build, registra configuração e preserva evidência mínima de reprodução |
| Desenvolvimento público prematuro expõe decisões instáveis | Pressão para divulgar antes do Gate 2 | Manter repositório privado e separar protótipo interno de Demo; só Produção/Release muda o status |

## 7. Lista curta de tarefas iniciais acionáveis

1. **Produção:** registrar este plano e abrir uma lista de tarefas por fase, com cada item ligado a um gate.
2. **Design:** desenhar o recorte do protótipo sobre a planta original, marcando origem, objetivo, retorno, rota alternativa, esconderijo, ponto de isca, marco e final.
3. **Design + Sistemas/IA:** escrever uma ficha de estados da Eco em linguagem observável: o que dispara cada estado e o que o jogador ouve/vê.
4. **Level Art/Áudio:** preparar blockout do recorte e inventário de sinais para som, rádio e ambiente, sem depender de acabamento visual.
5. **Sistemas/IA:** preparar cenários isolados para ruído, repetição de rota, contato visual, busca frustrada, resfriamento e ancoragem.
6. **QA/Playtest:** montar o roteiro de uma sessão interna de 10–15 minutos e ficha de observação com clareza, tensão, navegação e contrajogo.
7. **QA + Produção/Release:** validar a tabela de controles em todas as telas e remover referências a F, V, K e C.
8. **Produção/Release:** definir o formato de identificação de builds e o pacote mínimo de evidências do Gate 1, mantendo o repositório privado.
9. **Todos os grupos:** listar dependências e bloqueadores do protótipo; não iniciar trabalho de Demo pública até a decisão formal do Gate 2.

## 8. Regra de mudança de escopo

Uma mudança só entra no plano quando o coordenador registra: problema observado, hipótese de melhoria, grupo responsável, impacto no mapa-mestre, impacto nos controles, teste de aceitação e risco de regressão. Mudanças que aumentem salas, sistemas ou acabamento, mas não melhorem clareza, tensão, navegação ou compreensão do contrajogo, ficam fora do protótipo e da Demo até nova decisão baseada em evidência.

## 9. Referências internas

- `reference/GhostStation-GDD-original.pdf` — visão, loop, Eco, controles e taxonomia espacial de referência.
- `reference/planta-mapa-original.jpg` — planta de referência do mapa-mestre expansível.
