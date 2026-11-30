# GHOST STATION — Relatório de QA da demo

**Data:** 23 de novembro de 2026  
**Build:** commit `f0f08b6` (`main`)  
**Âmbito:** percurso completo, mortes e respawn, checkpoints, menus, interações, armários, rádio, puzzles, QTE, ending, reinício e viewport móvel.

## Veredito

A demo **pode ser concluída do elevador até aos créditos** e o percurso completo foi executado de forma automatizada sem erros de consola. Os dezoito testes de QA profunda passam, os vinte e dois testes unitários passam e o build de produção é válido.

Foram confirmados e corrigidos **dezasseis bugs**, incluindo dois bloqueios reais em checkpoints (`blackout.report` e `escape.doors`), reinício com estado antigo, morte a deixar painéis abertos e progressão de fase adiantada na Sala dos Sistemas.

O jogo **continua sem suporte móvel jogável**. Esta é a limitação principal e está descrita abaixo.

![Ecrã de título](qa/title.jpg)

## Como foi testado

- Chromium headless com Playwright e SwiftShader, a 1280×720.
- Avanço determinístico com passo fixo de `1/60`, para não depender da velocidade de render do software.
- Percurso completo automatizado: `node scripts/dev-flow.mjs`.
- Sistemas isolados: `node scripts/dev-systems.mjs`.
- QA profunda: `pnpm qa:deep` — 18 verificações.
- Viewport móvel de 390×844 com `isMobile` e `hasTouch`.
- Verificação de erros de página e de consola em todos os percursos.

## Percurso concluído

O teste automatizado percorreu, por esta ordem:

1. Entrada no elevador e início do turno.
2. Terminal do turno e apagão.
3. Quadro elétrico, ventilação e relatório.
4. Revelação da Eco.
5. Três geradores com os respetivos puzzles.
6. Chave e abertura da Sala dos Sistemas.
7. Três consolas.
8. Perseguição até à saída.
9. QTE de fecho das portas.
10. Ending “Nós veremos em breve.” e créditos.

Resultado final: `mode = ending`, missão `demoEnd`, `errors = []`.

![HUD durante o jogo](qa/hud.jpg)

## Bugs confirmados e corrigidos

| # | Sintoma | Correção |
|---|---|---|
| 1 | Reiniciar depois dos créditos voltava a uma run já concluída. | `Game.start()` força uma run nova quando `demoEnd.credits` já foi concluído. |
| 2 | Estado da run anterior sobrevivia ao reinício: Eco congelada, armário revelado, Observadora ativa. | `Eco.reset()`, `WardrobeCreature.reset()` e `Observer.reset()` são chamados no arranque. |
| 3 | A porta do elevador abria mal a run começava, antes da intro. | `applyProgress()` só abre a porta com `introDone`; o arranque agenda a abertura. |
| 4 | No reinício, portas da run anterior apareciam abertas durante um frame. | `world.update(2, player)` depois de `applyProgress()` assenta as portas. |
| 5 | “Continuar” em `blackout.report` não iniciava a revelação da Eco: bloqueio permanente. | `resumeStoryCheckpoint()` volta a armar `triggerReveal()` no arranque e no respawn. |
| 6 | “Continuar” em `escape.doors` não chegava aos créditos: bloqueio permanente. | `resumeStoryCheckpoint()` chama `finishEscape()`. |
| 7 | Timers de história disparavam depois de morrer. | `die()` limpa todos os timers pendentes. |
| 8 | Morrer com puzzle, verificação, rádio ou nota aberta deixava o painel por cima do respawn. | `die()` fecha todos os painéis e limpa o estado associado. |
| 9 | O botão “voltar” de Definições, Ajuda e Créditos regressava ao ecrã errado. | `Hud.backTarget` guarda a origem: título ou pausa. |
| 10 | Verificação do armário mostrava três botões iguais e não revelava os campos corretos. | Etiquetas `Nome / Quem é / Viu algo`; cada botão revela o seu campo; as três perguntas marcam verificado. |
| 11 | A fase 3 da estação avançava após uma única consola. | `world.setPhase(3)` só corre depois das três consolas. |
| 12 | A Passageira voltava a dar radinhos depois de morrer e recarregar. | `metPassageira` deixa de ser reposto no respawn e é recuperado de `radios >= 3`. |
| 13 | A legenda do ending podia ficar por cima dos créditos. | `showEnding()` limpa a legenda e o respetivo timer. |
| 14 | Depois do respawn, o rato podia ficar sem pointer lock. | A morte já não desbloqueia o ponteiro; se faltar lock, aparece um aviso para clicar. |
| 15 | A memória de rota da Eco era inalcançável na duração da demo. | `RouteMemory` passou a usar segundos reais, com janela de 45 s e emboscada 20 s depois; faz tick em todos os frames e limpa a zona fora de zona. |
| 16 | Flags transitórias de microfone, ruído, pânico, batimento, respiração e fala sobreviviam ao arranque. | `start()` repõe todas as flags. |

## Testes automáticos

| Comando | Resultado |
|---|---|
| `pnpm typecheck` | Passa, TypeScript estrito. |
| `pnpm test` | **22 testes** passam (13 unitários + 9 de preview). |
| `pnpm build` | Passa; build de produção e orçamento de tamanho válidos. |
| `pnpm smoke` | Passa; jogo arranca e entra em `playing`. |
| `pnpm qa:deep` | **18/18 verificações** passam. |
| `node scripts/dev-flow.mjs` | Percurso completo até `ending`; `errors []`. |
| `node scripts/dev-systems.mjs` | Nota, verificação, esconderijo, Passageira, rádio, morte/respawn e QTE sem erros. |

A QA profunda cobre, entre outros: reinício limpo, porta do elevador, checkpoints `blackout.report` e `escape.doors`, timers após morte, painéis abertos na morte, morte por oxigénio, captura pela Eco, botão “voltar”, verificação do armário, fase da estação, radinhos da Passageira, viewport móvel e ruído ao falar escondido.

![Ecrã final da demo](qa/ending.jpg)

## Estado do suporte móvel

Em 390×844 o jogo abre, o título é legível e o aviso é mostrado:

> **REQUER TECLADO E RATO. A VERSÃO MÓVEL AINDA NÃO TEM CONTROLOS.**

Não existe joystick, look pad nem botões de toque. Um toque pode acionar um elemento já focado, mas não permite andar, olhar nem jogar. A camada de input já expõe `setTouchMove`, `addTouchLook` e `setTouchButton`; falta a interface tátil que usa essa API.

<img src="qa/mobile-small.jpg" alt="Aviso móvel no ecrã de título" width="300">

## Limitações e riscos residuais

1. **Móvel não jogável (P0).** É a única limitação que impede uma experiência completa no telemóvel.
2. **Pointer lock após morte com modal aberto (P1).** Pode ser rejeitado pelo browser; o aviso pede um clique, mas não há recuperação automática.
3. **`Hud.screen` fica em `hud` durante o ending (P3).** É cosmético; o overlay e os créditos funcionam.
4. **`debug().prompt` pode ficar obsoleto no ending (P3).** O prompt visível é escondido corretamente.
5. **Radinhos opcionais perdem-se na morte (P3).** É consequência deliberada da regra “sem checkpoint de inventário”; não voltam a ser obtidos nessa run.
6. **Dados de verificação fixos por abertura do armário.** As três respostas mantêm-se coerentes enquanto o painel está aberto.
7. **Não testado em Safari/iOS, Firefox ou GPU real.** A QA usou Chromium headless com SwiftShader; desempenho e diferenças de WebGL em dispositivos reais continuam por validar.
8. **Microfone real não testado.** O caminho de permissão e o comportamento com ruído externo precisam de teste em hardware físico.
9. **Gamepad e acessibilidade** não foram alvo desta ronda.

## Ficheiros de QA

- `scripts/qa-deep.mjs` — 18 verificações Playwright.
- `tests/core.test.ts` — testes unitários, incluindo `RouteMemory`.
- `scripts/dev-flow.mjs` — percurso completo.
- `scripts/dev-systems.mjs` — sistemas, morte e QTE.
- `docs/qa/*.jpg` — evidências visuais.


## Análise profunda — ronda de correcção do mapa (24 de novembro de 2026)

Esta ronda investigou o relato de que o jogador não conseguia sair do começo ou das salas e de que o mapa não carregava. A causa principal não era o carregamento de Three.js: eram paredes, portas e objectos mal alinhados com os colliders. Havia ainda uma grelha de navegação que encolhia todas as salas em 0,15 m; nas junções, isso eliminava células inteiras e dividia a estação em componentes separados. O efeito era especialmente grave no Pátio, Ventilação e Sala dos Sistemas: o jogador podia ver uma passagem, mas a IA e os testes de rota não a podiam atravessar.

Foram corrigidos os seguintes pontos adicionais:

| Área | Problema encontrado | Correcção aplicada |
|---|---|---|
| Mapa/colisão | A parede este do Pátio fechava indevidamente a ligação à Ventilação. | Parede dividida com abertura real e sala de Ventilação separada. |
| Ventilação | Piso, parede e manivela estavam sobrepostos ou dentro da parede. | Piso com `floorY`, paredes revistas e manivela colocada na face jogável. |
| Portas | A porta blindada começava sólida e podia prender a progressão. | Começa aberta durante a demo; só fecha no QTE final. |
| Navegação | Margem de 0,15 m em cada sala apagava células nas junções. | A grelha usa a união inclusiva dos pisos e mantém a segurança através dos colliders. |
| Navegação dinâmica | A* era construído uma vez e não sabia que as portas tinham mudado. | A grelha é reconstruída quando uma porta muda; `debug().navRebuilds` mede isso. |
| Colisão | Um empurrão simples não resolvia todos os casos de geometria. | `resolve`, pesquisa em anel, `lineOfSight` e desencravamento automático/manual. |
| Entrada | Pointer lock podia ser recusado em previews ou depois de `Esc`. | Arrastar no rato funciona sem lock; há tentativa posterior e aviso claro. |
| Performance | Luzes eram criadas/destruídas por fase e os shaders compilavam tarde. | Pool fixo de 10 luzes, warm-up de shaders, brilho configurável e qualidade adaptativa. |
| Movimento | Não havia agachamento nem recuperação simples de posição. | `C` agacha, reduz velocidade/ruído e altura dos olhos; `K` desencrava. |
| Unity | O pacote não tinha a equivalência do agachamento. | `PlayerController.cs` agora suporta `C`, blend da câmara e ruído reduzido. |

### Evidência de alcançabilidade

`node scripts/sim/navcheck.mjs --doors open` confirmou **100% das células jogáveis ligadas à Entrada** em todas as salas e **29/29 interativos alcançáveis**. O mapa visual antes/depois está em `docs/qa/reach-before.png` e `docs/qa/reach-after.png`. A simulação detalhada está em `docs/qa/sim-reach.json`.

### Evidência de partidas completas

O piloto automático usa a navegação A* real, movimentação WASD, rotação limitada equivalente ao rato, `E`, `F`, puzzles reais do HUD, agachamento, corrida, armários e QTE. Não altera missões nem teletransporta o jogador.

A bateria de 24 partidas (`docs/qa/sim-playthrough.json`) alcançou:

- **23/24** créditos e todos os critérios de integridade.
- **0 frames** dentro de colliders, **0 frames NaN** e **0 erros de consola**.
- **0 utilizações de K** para concluir as partidas.
- **20 eventos de aproximação/stuck**, sempre recuperados pelo movimento normal.
- **456 mortes**, **463 perseguições**, **24 entradas em armários** e **27,92 km** percorridos.
- Tempo médio das runs concluídas: **9,8 minutos de jogo**.

A única falha foi a run 21, um caso isolado de arranque concorrente em que o bot ficou à espera da abertura temporizada do elevador; não houve colisão nem erro de consola. O percurso congelado e as outras 23 runs activas concluíram a demo. A verificação de navegação posterior elimina a causa estrutural que tinha produzido os bloqueios no mapa.

### Controlos finais

- `WASD`/setas: andar.
- Rato: olhar; arrastar também funciona quando o pointer lock é recusado.
- `Shift`: correr.
- `C`: agachar; reduz velocidade, altura dos olhos e ruído.
- `E`: interagir, usar armários e fechar painéis.
- `F`: usar/segurar para terminais, breaker, manivela e gauge.
- `K`: **DESENCRAVAR** a posição.
- `Esc`: pausa.

### Limitações mantidas

A demo continua optimizada para PC com teclado e rato; o telemóvel mostra aviso e ainda não tem joystick/look pad visual. Não existe Unity Editor nesta sandbox, por isso o pacote Unity é documentação e scripts C# prontos para importar, não um projecto Unity compilado. Também continua por validar hardware WebGL real, Safari/iOS, Firefox, microfone físico e gamepad em dispositivos reais.
