# Ghost Station — planejamento da Demo

> **Repositório de coordenação autorizado a ficar público sem custos após auditoria final.** O snapshot fiel desta entrega está em `baseline/threejs-before-demo-review/` e preserva o projeto Three.js/TypeScript/Vite anterior à revisão da Demo, sem dependências instaladas, exports gerados ou segredos. A pasta original da equipe foi mantida intacta. O remoto já continha `baseline-web/`; ela foi preservada como legado, mas a auditoria encontrou 81/108 arquivos de origem, 27 ausentes e diferenças em `README.md`/`.gitignore`, portanto não é a cópia fiel nem o alvo de publicação desta entrega.

## A proposta

Um survival horror de metrô em que o jogador aprende a **ler a Eco** — por sons, sinais de luz e pelo contexto — para criar uma distração, se esconder, cumprir objetivos e escapar. A Eco é predadora, não guia: não se revela sua posição ou estado exatos no HUD.

## Escopo em validação

- **Protótipo interno:** sessão de 10–15 minutos para validar o ciclo principal. Um gerador é apenas candidato para isolar o teste; se a sessão terminar nele, identificá-la como modo autônomo/truncado, não como a extração completa prevista no GDD.
- **Demo pública na Steam:** decisão criativa final: três geradores em alas distintas, em qualquer ordem, e fuga sudoeste após todos. A meta de 20–30 minutos é hipótese para playtest, não compromisso; o GDD descreve 50–90 minutos. Cronometrar as primeiras partidas humanas antes de congelar o corte.
- **GDD e mapa-mestre:** a planta enviada é o mapa-mestre; o layout implementado e a condição de saída atual diferem. Decisão formal: após 3/3 geradores, fugir pelo sudoeste via Sala de Espera; Sala dos Sistemas e três consoles são opcionais. O código atual exige `systemsDistributionComplete`; isso é discrepância de fluxo confirmada, não bug. CTO fará a correção só em branch separada após sincronizar a baseline.
- **Tecnologia:** preservar a baseline web existente. Não migrar para Godot nem abrir protótipo paralelo. Qualquer decisão de empacotamento para Steam deve vir após prova técnica e escopo aprovado.

Consulte o [índice do pacote de produção](docs/PRODUCAO-INDEX.md), além do [inventário da baseline](docs/inventario-baseline.md), [escopo e mapa](docs/escopo-e-mapa.md), [plano de produção](docs/plano-de-producao.md), [backlog](docs/backlog-inicial.md), [validação e aceite](docs/validacao-e-aceite.md), [registro do gate de contagem](docs/GATE-CONTAGEM-GERADORES.md), [planta-mestre](docs/PLANTA-MESTRA.md), [plano de testes](docs/plano-de-testes.md), [Demo Steam](docs/DEMO-STEAM.md), [protótipo interno](docs/PROTOTIPO-INTERNO.md), [revisão de design do LD](docs/revisao-de-design.md) e [ideias priorizadas](docs/ideias-priorizadas.md). As referências originais GDD e planta estão em [`reference/`](reference/).

## Controles esperados

| Ação | Controle |
|---|---|
| Mover | WASD ou setas |
| Correr | Shift |
| Agachar | Q |
| Interação universal (toque/manter conforme o contexto) | E |
| Alternar lanterna | L |
| Alternar rádio | R |
| Inventário | 1–5 |
| Pausar | Esc |

**F, V, K e C não devem aparecer** no mapa de controles, prompts nem tutoriais. Auditar a baseline antes de afirmar que todos os textos e bindings foram atualizados.

## Responsabilidades e sequência

- **LD:** sobrepor planta, GDD e mapa implementado; fechar rota, salas e onboarding.
- **CTO:** conduzir inventário técnico, preparar ambiente WebGL2 compatível e validar o ciclo/sinais audiovisuais na baseline.
- **EP:** coordenar gates, responsáveis e playtest; registrar decisões sem assumir custo externo.

O reteste corrigido foi concluído apenas no clone isolado: **0/12 extrações**. As 12 execuções avançaram pelos seis marcos iniciais até `eco.discover`, mas pararam em `hold:vent.crank`, antes dos geradores; o relatório soma 870 mortes e nenhum `stuckEvent`/`navFail`. O harness passou a usar `E`, mas ainda não completou o objetivo. Isso não mede usabilidade humana nem prova que jogadores não conseguem avançar. O primeiro 0/12 com `F` era falha do harness; o gate continua aberto e requer diagnóstico do bot e validação interativa/humana.

Separadamente, a checagem manual mais recente foi um **smoke test parcial**: o personagem ficou preso perto do armário; Esc abriu a pausa e “Desencravar” recuperou a sessão, mas o objetivo do posto não avançou. O LD registrará o caso e o CTO tentará reproduzi-lo com posição/ações exatas e avançar o objetivo. É observação aberta, não playtest humano nem falha confirmada; a baseline não foi alterada.

A sequência é **snapshot/inventário → comparação de mapa e ciclo → protótipo interno → playtest humano cronometrado → corte/duração → produção/QA/build → materiais Steam**. Em Chromium 151 com WebGL2, a build abriu; título e movimento W funcionaram, sem erro JavaScript fatal. O autopiloto percorreu três geradores, três consolas, perseguições e extração até os créditos em **5min55s**, com 6 mortes, 7 perseguições e um travamento breve; o relato não encontrou softlock e não houve botão de desencravar. O pedido de Amplitude retornou 403, sem bloquear o jogo. Esses dados são de automação, não duração de iniciante nem prova de clareza. Os ~2,7 FPS em 800×450 foram medidos com SwiftShader/software, não em GPU física. Uma tentativa anterior em outro ambiente falhou com `AllowWebgl2:false`; essa limitação não impediu a execução no Chromium compatível. Ainda não houve playtest humano. Separadamente, `pnpm typecheck` terminou com código 0; a suíte aprova 28 testes, mas `pnpm test && pnpm typecheck` para no watcher de preview com `EMFILE`, inclusive com uma worker e limite de arquivos maior. QA permanece parcial.

## Repositório e estado

O snapshot da baseline fica em [`baseline/threejs-before-demo-review/`](baseline/threejs-before-demo-review/), separado das referências e do planejamento. Ele não é uma versão aprovada para Steam nem prova de QA/playtest. A publicação atual, se habilitada, permanece esse snapshot sem a futura correção de fluxo; a branch do CTO não será integrada nem publicada antes de regressão e revisão. Se as primeiras partidas humanas excederem a hipótese de 20–30 minutos, cortar primeiro corredores/conteúdo lateral, preservando os três geradores; se pistas forem confusas, ajustar áudio/onboarding antes de revelar estado da Eco no HUD. Nenhum orçamento externo foi comprometido.
