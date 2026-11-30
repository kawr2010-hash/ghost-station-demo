# Backlog inicial de coordenação

Este backlog acompanha a baseline Three.js/TypeScript/Vite existente. Não cria projeto paralelo nem autoriza alteração na implementação antes de inventário, escopo e playtest. Estimativas ficam em aberto até confirmar capacidade semanal e opção pública.

## P0 — Snapshot e inventário

- [x] **B-001** Confirmar no remoto o snapshot da baseline anterior à revisão da Demo, sem mexer na pasta original; incluir fonte/assets/config/lockfile e excluir dependências, exports gerados e segredos. Confirmado no commit `c8581bd`; comparação 108/108 arquivos incluídos, sem diferenças. — CTO + EP.
- [ ] **B-002** Completar inventário de fonte, arquivos de configuração, controles, sistemas e diferenças dos relatórios; registrar limitações, não assumir que os relatórios históricos são QA atual. — CTO.
- [ ] **B-003** Confirmar equipe/disponibilidade, máquina de referência e processo de build. — EP + CTO; bloqueia estimativa detalhada.
- [ ] **B-004** Confirmar acesso e responsável Steamworks/App ID. — EP; não bloqueia inventário/protótipo.

## P1 — Ambiente e mapa

- [ ] **B-101** Preparar navegador/máquina com WebGL2 habilitado; iniciar baseline sem mudar código e registrar versão, renderer, GPU, logs e resultado. — CTO; tentativa anterior reportou `AllowWebgl2:false`.
- [ ] **B-102** Fazer overlay da planta-mestre, GDD e layout real da baseline. — LD.
- [ ] **B-103** Identificar rota jogável, salas/conexões, saída, cobertura e onboarding; não tratar proposta antiga como mapa aprovado. — LD.
- [ ] **B-104** Auditar controles/bindings/prompts: WASD/setas, Shift, Q, E, L/R, 1–5, Esc; corrigir “Como Jogar”, que o LD/CTO confirmou ainda mostra F/V. Remover F/V/K/C dos mapas e prompts em uma cópia/branch de trabalho antes da Demo; não alterar a baseline neste pacote. — CTO + LD.

## P2 — Protótipo interno 10–15 min

- [ ] **B-201** Percorrer e documentar o ciclo atual em ambiente WebGL2: explorar, gerar ruído/isca, observar Eco, esconder-se, cumprir objetivo e terminar. — CTO + LD.
- [ ] **B-202** Testar sinais da Eco por som/luz/contexto e função distinta de rádio/lanterna; sem posição/estado exatos no HUD. — CTO.
- [ ] **B-203** Se necessário, usar um gerador como candidato para isolar o loop; se a sessão termina aí, rotulá-la como modo autônomo/truncado, não extração GDD completa. — LD + CTO.
- [ ] **B-204** Garantir observabilidade/reinício e registrar duração, confusões, falhas e acessibilidade. — CTO.
- [ ] **B-205** Montar em cópia interna a prova sonora provisória do [pacote de produção](pacote-prova-sonora.md): ambiência por ala e bolsões de silêncio; três assinaturas fixas da Eco; motivo para rota repetida; rádio/anúncios opcionais contraditórios; evento de trem vazio após ativar gerador; captions críticos. Executar os casos SND-01–06 e o gate 4/5 antes de assets/vozes finais. Sem gasto, contratação, mudança da baseline ou publicação de build. — CTO + LD.

## P3 — QA e playtest

- [ ] **B-301** Executar typecheck e testes de núcleo/preview em processos separados; guardar logs e exit codes; investigar `EMFILE`. — CTO.
- [ ] **B-305** Concluir a interação “Verificação de rotina” e identificar por que o bot não avança em `hold:vent.crank`. A primeira bateria 12× usou `KeyF` em vez de `KeyE`; a repetição com `E`, apenas no clone isolado, ainda ficou 0/12 antes dos geradores (seis marcos iniciais, 870 mortes, 0 eventos de travamento/0 falhas de navegação). Diagnosticar input/alvo/hold no harness e validar interativamente; nenhum dos 0/12 é medida de usabilidade. Não mudar baseline/build. — CTO + QA.
- [ ] **B-306** Investigar o bloqueio de posição reproduzido partindo do W4 (`S` 3 s + 5 s), que se manifestou junto à barreira da Entrada e foi recuperado com Esc e clique em “Desencravar”. A tentativa de input manual automatizado segue parcial, sem conclusão de rotina ou extração; não houve congelamento completo. Trabalhar em cópia isolada, sem alterar a baseline. — LD + CTO.
- [ ] **B-307** Investigar separadamente o fluxo inicial `arrival.exit → shift.terminal → apagão`: CHEGADA concluída, mas “E · Porta selada” permaneceu e o terminal não ficou interagível. Confirmar rota, função e condição da porta, sem presumir bug; o GDD não especifica esse terminal. Se mantido, documentar função e acesso. Não confundir com a alteração de saída após 3/3. — CTO + LD.
- [ ] **B-302** Rodar cinco playtests humanos de primeira viagem, sem explicação externa; incluir o gate SND-01 (4/5 entendem pelo motivo de rota repetida que a Eco aprendeu o padrão e que repetir aumenta o risco de interceptação), além de buscar 4/5 conclusões e zero softlocks observados. — EP + LD + CTO.
- [ ] **B-303** Cronometrar as primeiras partidas humanas antes de congelar o corte; registrar duração, rota, mortes, pistas, primeiro ponto de confusão e limitações da amostra. — EP.
- [ ] **B-304** Avaliar a diferença da Eco entre baseline e intenção do GDD sem classificá-la como bug nem aprovar correção automática. — CTO + EP.

## P4 — Corte e duração pública (escopo criativo já decidido)

- [ ] **B-401** Validar rota para três geradores em alas distintas, ordem livre e fuga sudoeste pela Sala de Espera após os três; comparar código, GDD e planta. — LD + CTO.
- [ ] **B-402** Após confirmar no remoto o snapshot e os documentos, implementar em branch separada a fuga liberada por 3/3 sem exigir Sala dos Sistemas nem os três consoles; documentar testes e regressão e pedir revisão antes de integrar. A dependência `systemsDistributionComplete` atual é discrepância confirmada, não bug. Não alterar baseline nem misturar branch na publicação corrente. — CTO.
- [ ] **B-403** Medir partidas humanas e tratar 20–30 min como hipótese; GDD descreve 50–90 min. — EP.
- [ ] **B-404** Se longo, cortar primeiro corredores/conteúdo lateral, mantendo três objetivos; se pistas forem confusas, ajustar áudio/onboarding antes do HUD. — LD + CTO.
- [ ] **B-405** Após o playtest, atualizar juntos README, escopo, plano, backlog, validação, riscos, inventário, checklist Steam e documentos de design afetados para refletir a mesma evidência e duração. — EP + LD.
- [ ] **B-406** Estimar conteúdo e calendário após cronometrar partidas e confirmar capacidade; não comprometer gasto/contratação. — EP.

## P5 — Produção, QA e Steam (após scope lock)

- [ ] **B-501** Produzir apenas salas, arte/áudio e onboarding da opção aprovada.
- [ ] **B-502** Validar captions/alternativas visuais e funções de lanterna/rádio.
- [ ] **B-503** Fechar `EMFILE`, regressões e softlocks; executar testes reproduzíveis.
- [ ] **B-504** Escolher e validar empacotamento Windows/Steam; registrar máquina de referência e desempenho.
- [ ] **B-505** Revisar controles em jogo, material de página e capturas; só preparar conteúdo público após build compatível.
- [ ] **B-506** Aprovar publicação depois de build, QA, conta e requisitos Steamworks confirmados.

## Regra de entrada

Cada nova tarefa declara qual critério melhora, dependências, responsável e estimativa após capacidade confirmada. Qualquer alteração da implementação exige escopo aprovado e revisão; ideias sobre a Eco ou conteúdo não entram como correção aprovada por padrão.
