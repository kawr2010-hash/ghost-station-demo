# Validação e critérios de aceite

Os critérios abaixo são **gates propostos**, não resultados já alcançados. A decisão criativa fixa três geradores em ordem livre e fuga sudoeste; a duração de 20–30 minutos continua hipótese. Nenhum playtest humano ocorreu até agora.

## Gate 0 — ambiente que permita jogar

- **Automação técnica já realizada:** a build abriu em Chromium 151 com WebGL2; título e movimento W funcionaram sem erro JavaScript fatal. O autopiloto percorreu três geradores, três consolas, perseguições e extração até os créditos em **5min55s**, com 6 mortes, 7 perseguições e um travamento breve; não foi reportado softlock e não há botão de desencravar.
- A chamada do Amplitude retornou 403 e não bloqueou a partida.
- Uma tentativa anterior em outro ambiente abriu a página, mas não iniciou a estação porque reportou `AllowWebgl2:false`; o resultado foi limitação daquele ambiente, não prova de defeito na build.
- O tempo 5min55s é de autopiloto, não de pessoa iniciante; a execução não prova clareza das pistas nem duração humana. Cerca de 2,7 FPS em 800×450 foram medidos com SwiftShader/software e não representam benchmark de GPU física.
- Registrar navegador/versão, sistema, GPU/renderer, resolução e logs em testes futuros. Teste automatizado não conta como playtest humano.
- **Checagem interativa parcial do CTO:** W/Shift+W moveram o personagem; Q, L, R, E e Esc deram respostas visíveis. O teste parou antes de concluir “Verificação de rotina” no posto; não é playthrough concluído nem playtest de participante. Os 4–6 FPS reportados não são benchmark de hardware real.
- **Atualização manual de smoke test:** o personagem ficou preso perto do armário; Esc abriu pausa e “Desencravar” recuperou a sessão, sem avançar o objetivo do posto. Registrar posição/ações e reproduzir antes de atribuir severidade; LD documenta e CTO tenta avançar o objetivo. Continua observação parcial, não playtest humano nem falha confirmada, e não houve alteração da baseline.
- A primeira automação de 12 execuções terminou 0/12 porque o harness segurava `KeyF` em vez de `KeyE`; não é medida de usabilidade. A repetição corrigida, ainda somente no clone isolado, também terminou 0/12 extrações: as 12 chegaram a `eco.discover`, pararam em `hold:vent.crank` antes dos geradores, com 870 mortes, 0 eventos de travamento e 0 falhas de navegação. O harness ainda não completou o objetivo; não concluir que isso mede usabilidade ou que um jogador humano não avança. Gate aberto para diagnosticar o bot e validar interativamente/humanamente.

## Protótipo interno e playtest

- Duração do protótipo interno: 10–15 minutos. Um gerador é apenas candidato para isolar o loop; se usado até o final, identificar o modo como interno/autônomo/truncado.
- A Demo pública está definida criativamente com **três geradores em ordem livre e fuga sudoeste após todos**. O GDD descreve 50–90 minutos; 20–30 minutos é uma hipótese, não promessa.
- Regressão de fluxo aprovada: após ativar os três geradores, a fuga deve liberar pelo sudoeste via Sala de Espera sem entrar na Sala dos Sistemas nem usar os três consoles; ambos são opcionais. A condição atual `systemsDistributionComplete` é discrepância confirmada, não bug. Validar somente na branch futura do CTO, após a sincronização do snapshot; a baseline/publicação corrente não muda.
- Cronometrar as primeiras partidas humanas antes de congelar o corte. Observar cinco participantes sem explicação oral, se disponíveis. Gate inicial: pelo menos **4/5 concluem sem explicação externa**, compreendem uma pista confiável da Eco e **zero softlocks observados**.
- Registrar tempo de cada partida, rota, mortes, uso de rádio/lanterna, primeiro ponto de confusão, inferência da pista e bloqueios. Se a amostra for menor, declarar a limitação; não apresentar como aprovação estatística.
- Se o tempo ficar longo, cortar primeiro corredores e conteúdo lateral, preservando os três objetivos. Se as pistas não forem claras, ajustar áudio/onboarding antes de considerar mostrar estado da Eco no HUD.

## Eco e ciclo

- O jogador consegue observar relação entre ruído, investigação, busca e diminuição da pressão sem ver posição/estado exatos da Eco no HUD.
- Lanterna, rádio e interação universal têm funções distintas e prompts coerentes.
- Captions e alternativa visual acessível comunicam pistas essenciais sem remover incerteza tática.
- Testar entradas/saídas de esconderijo, eventos sem linha de visão, perseguição, reinício, objetivo sob pressão e transições de energia/fuga.
- A diferença entre awareness/emboscada da baseline e confiança probabilística/setorial descrita no GDD é hipótese de design a avaliar, não bug confirmado.

## Estado atual de QA (parcial)

- **`pnpm typecheck` isolado terminou com código 0.**
- A suíte aprova **28 testes**, mas `pnpm test && pnpm typecheck` para antes de chegar ao typecheck por `EMFILE` no watcher do preview; o problema persiste com uma worker e limite de arquivos aumentado. Isso não é aprovação completa.
- Há relatórios históricos que diferem em contagens/escopo; usar execução limpa e reproduzível como fonte atual.
- A automação até os créditos é resultado técnico separado; não substitui playtest humano. Nesta rodada não houve novo teste de código nem avaliação humana; não afirmar que a build/QA foi revalidada.
- Próximo diagnóstico: executar typecheck e testes de núcleo/preview em processos separados, guardar exit codes e logs, isolar a causa de `EMFILE` sem editar a implementação no escuro.

## Release candidate

- Testar instalação/execução e a decisão de empacotamento Windows/Steam após prova técnica.
- Fechar `EMFILE`, regressões, softlocks e desempenho no PC de referência (ainda não definido).
- Conferir WASD/setas, Shift, Q, E, L/R, 1–5 e Esc em bindings, HUD, tutorial e páginas; remover F/V/K/C de mapas/prompts/tutorial. A revisão atual do LD encontrou F/V em “Como Jogar”, então este critério continua aberto; corrigir em cópia/branch antes da Demo, sem editar a baseline agora.
- Validar áudio, captions, sinais visuais, pause/retorno, reinício, resolução e controles.
- Testar build reproduzível antes de textos, capturas ou material público.
