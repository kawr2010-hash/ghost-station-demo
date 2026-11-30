# Plano de produção — Ghost Station

## Princípio de planejamento

O plano é orientado por gates, não por uma promessa de data. Ainda não há capacidade semanal confirmada, rota validada nem escopo público escolhido; por isso não é responsável manter estimativa de semanas. EP pode criar calendário e estimativas somente após confirmar disponibilidade da equipe, critérios e alternativa pública escolhida. Nenhum gasto externo está aprovado.

A sequência crítica é: **snapshot versionado e sincronizado → inventário técnico e acesso WebGL2 → comparação da baseline com GDD/planta → protótipo interno → prova sonora provisória → playtest → decisão pública → estimativa e trava de escopo → produção final (incluindo assets e vozes finais) → QA/build → Steam**. Após a sincronização, o CTO poderá abrir uma branch separada para corrigir o fluxo aprovado; a baseline e a publicação corrente permanecem sem essa mudança até testes, regressão e revisão. A pasta original da baseline permanece intocada.

## Sprint de 24 horas — build testável

Meta definida em 2026-11-30: buscar um build testável em até 24 horas, **sem ampliar escopo, modificar a baseline ou publicar nova build antes dos gates**. É uma meta da equipe, não garantia de conclusão. O snapshot foi confirmado no remoto em `c8581bd` (108/108 arquivos incluídos idênticos); o pacote de QA e a revisão atual foram sincronizados em `2480709`. O CTO pode iniciar uma branch separada, documentando testes e regressão e pedindo revisão antes de integrar.

Pendências reais: concluir o percurso interativo até objetivo/extração, esclarecer em separado o terminal inicial e o prompt “E · Porta selada”, validar a regra aprovada de extração sem Sistemas/consoles, investigar `EMFILE` e revisar a build candidata. A última sessão foi parcial e automatizada, não playtest humano; não houve extração. A existência de um build local anterior não significa que esses gates foram atendidos.

## Fases e saídas verificáveis

| Fase | Trabalho | Responsável primário | Saída / dependência |
|---|---|---|---|
| **P0 — Registro e inventário** | Manter no GitHub o snapshot Three.js/TypeScript/Vite anterior à revisão da Demo; inventariar fonte, configuração, assets, controles, scripts e limites; reconciliar relatórios históricos. | CTO + EP | Snapshot confirmado no remoto e inventário publicado. Não equivale a revisão de código completa nem a aprovação de build. |
| **P0.5 — Correção de fluxo isolada (após P0)** | CTO implementa em branch separada que 3/3 geradores liberem a fuga sudoeste pela Sala de Espera sem exigir Sala dos Sistemas nem três consoles. | CTO | Teste explícito sem Sistemas/consoles, testes/regressão documentados e revisão antes de integrar. Não alterar snapshot nem misturar a branch na publicação corrente. |
| **P1 — Ambiente de avaliação** | Registrar a execução automatizada já feita em Chromium 151 com WebGL2 e reservar validação de performance para GPU física. | CTO | A build abriu, título e W funcionaram sem erro JavaScript fatal; 403 do Amplitude não bloqueou. Autopiloto concluiu 3 geradores, 3 consolas, perseguições e extração em 5min55s, com 6 mortes, 7 perseguições e 1 travamento breve; sem softlock reportado e sem botão de desencravar. ~2,7 FPS em 800×450 foram com SwiftShader/software, não benchmark físico. |
| **P2 — Sobreposição de mapa e rota** | LD compara planta-mestre, GDD e mapa implementado; identifica salas/conexões realmente navegáveis, rota, onboarding e sinais de metrô. | LD | Overlay e rota aprovados antes de tratar qualquer sala/conexão como conteúdo existente ou necessário. |
| **P3 — Protótipo interno** | Validar em sessão de 10–15 min: explorar, criar ruído/isca, ler a Eco, esconder-se, cumprir o objetivo e terminar. Um gerador pode ser usado como candidato de isolamento, não como decisão pública. | CTO + LD | Ciclo observável e sessões reproduzíveis. Se terminar com um gerador, rotular como modo autônomo/truncado, não extração GDD completa. |
| **P3.5 — Prova sonora de baixo custo** | Em cópia interna, testar ambiência por ala, bolsões de silêncio, três assinaturas da Eco, motivo de rota repetida, fragmentos opcionais de rádio/anúncio, evento do trem vazio e captions críticos, conforme [pacote de prova sonora](pacote-prova-sonora.md). | CTO + LD | Prova provisória e sem custo externo; gate 4/5 para compreensão da pista confiável. Não produzir assets/vozes finais, alterar a baseline nem publicar build nesta etapa. |
| **P4 — Playtest humano e tempo** | Observar as primeiras partidas humanas sem explicação externa; cronometrar duração e registrar compreensão, rota, mortes, travamentos e softlocks. | EP + LD + CTO | Gate inicial: pelo menos 4/5 concluem sem explicação, entendem uma pista confiável e nenhum softlock é observado. A hipótese pública é 20–30 min, frente aos 50–90 min do GDD; nenhum playtest humano ocorreu ainda. |
| **P5 — Corte público e documentação** | Manter três geradores em ordem livre e fuga sudoeste. Usar os tempos humanos para confirmar ou revisar a hipótese de duração antes de congelar o corte. | EP + LD + CTO | Se longo, cortar primeiro corredores/conteúdo lateral, mantendo os três objetivos. Se pistas forem confusas, ajustar áudio/onboarding antes de expor estado da Eco no HUD. Atualizar em conjunto todos os documentos de coordenação e materiais Steam para refletir decisão e evidência. Estimar calendário/custo apenas após capacidade confirmada; não comprometer gasto externo. |
| **P6 — Produção da opção aprovada** | Somente após o scope lock e o aceite da prova sonora: finalizar conteúdo necessário, assets/vozes/áudio, acessibilidade, onboarding e polimento. Rádio e lanterna precisam ter funções distintas e compreensíveis. | CTO + LD | Conteúdo limitado à opção aprovada; áudio final preserva a leitura aprovada no gate. Não abrir alas/sistemas adicionais por padrão. |
| **P7 — QA e build** | Resolver ou isolar `EMFILE` no watcher de preview; executar testes separados e reproduzíveis; escolher/validar o empacotamento Windows/Steam; testar instalação, controles, desempenho e acessibilidade. | CTO + QA | Resultados separados: `pnpm typecheck` terminou isoladamente com código 0; a suíte aprova 28 testes, mas `pnpm test && pnpm typecheck` para em `EMFILE` no watcher do preview, inclusive com uma worker e limite de arquivos maior. Isso não é gate de QA completo. |
| **P8 — Materiais Steam** | Preparar texto, capturas e build correspondente ao escopo escolhido; validar no fluxo Steamworks. | EP + LD | Materiais fiéis à versão. Lançamento depende de conta, App ID, requisitos e revisão externa; não há data prometida. |

## Gates de decisão

1. **Gate WebGL2:** automação em Chromium 151 com WebGL2 ativo já alcançou os créditos; a tentativa anterior com `AllowWebgl2:false` foi de outro ambiente. ~2,7 FPS de SwiftShader não validam desempenho; medir em GPU física.
2. **Gate de rota:** LD confirma por overlay o que existe e o que precisa ser ajustado à planta-mestre.
3. **Gate do protótipo:** o ciclo interno de 10–15 min pode ser observado de ponta a ponta.
4. **Gate da prova sonora:** em cinco jogadores de primeira viagem e sem explicação externa, pelo menos 4/5 entendem pelo motivo de rota repetida que a Eco aprendeu o padrão e que reutilizar a rota aumenta o risco de interceptação. A prova não usa HUD de posição e não exige localizar a Eco. Registrar também o resultado das três assinaturas, da ambiência, dos fragmentos opcionais, do trem e das captions.
5. **Gate humano:** cronometrar primeiras partidas, buscar 4/5 conclusões sem explicação externa, compreensão da pista confiável e zero softlocks observados; registrar amostra e limitações.
6. **Gate de corte e duração:** os três geradores e fuga sudoeste estão definidos; 20–30 min ainda é hipótese. Congelar o corte somente após medir sessões humanas e atualizar todos os documentos coerentemente.
7. **Gate de release:** QA encerrada, build reproduzível e teste Steamworks concluído antes de preparar publicação.

## Dependências que não podem ser invertidas

- Ambiente com WebGL2 antes de jogar/comparar a baseline.
- Inventário e overlay antes de congelar rota ou pedir arte final.
- Ruído, ocultação e sinais da Eco funcionando antes de calibrar tutorial/áudio final.
- Protótipo interno antes de playtest; playtest antes da decisão pública.
- Prova sonora provisória depois do protótipo e antes de assets/vozes finais; passar o gate de compreensão e revisar captions antes do áudio final.
- Medição de duração humana antes de congelar o corte ou anunciar tempo; manter os três objetivos e cortar conteúdo lateral primeiro se necessário.
- Resolução/isolamento do `EMFILE`, build repetível e QA antes de candidata Steam.
- Capacidade da equipe e dependências Steamworks antes de prazos de lançamento.

## Paralelismo permitido

Enquanto se prepara o ambiente e o overlay, podem ser organizadas referências visuais/sonoras e critérios de teste sem produzir grande volume de conteúdo final. A documentação de loja pode ser rascunhada, mas textos/capturas finais dependem da opção pública e de build estável. O teste de resistência de 30 minutos é QA, não duração prometida da Demo.
