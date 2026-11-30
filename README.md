# Ghost Station — Demo

Dossiê privado de pré-produção, baseline web e validação da futura Demo. O projeto já tem uma build web jogável preservada em [`baseline-web/`](baseline-web/), feita com Three.js, TypeScript e Vite. Ela **não é uma build Steam**. Não há migração aprovada para Godot.

## Direção e estágios

O objetivo é testar Ghost Station como survival horror psicológico em primeira pessoa, em que o jogador lê e manipula o foco da Eco por som, movimento, ritmo e escolha de rota. O primeiro marco é um protótipo interno de **10–15 minutos**, com um gerador. A decisão formal de escopo para a futura Demo pública da Steam é **três geradores e fuga pelo sudoeste**. A faixa de **20–30 minutos é hipótese**, a medir com playtest humano; não significa que a build atual esteja pronta para a Steam.

A planta completa é o mapa-mestre de revisão/expansão, mas a topologia da build web atual ainda não a segue. O estudo de blockout em [`proposals/`](proposals/) é uma proposta não aprovada; a ligação Gerador 1–Praça precisa de validação. Preserve a baseline sem alterações nesta etapa.

## GDD versus recorte da Demo

O GDD descreve energia como progresso da estação por três geradores em extremidades distintas, em qualquer ordem: estado 0/3–3/3; cada gerador conta uma vez; 3/3 restaura energia e libera a saída sudoeste. Isso não é uma bateria do jogador e o GDD não exige a Sala dos Sistemas para fugir. A Direção/Produção formalizou três geradores e saída sudoeste para a Demo futura; o protótipo interno usa um gerador.

O GDD original indica 50–90 minutos e alerta acima de 2 horas. A faixa de 20–30 minutos da Demo é hipótese a medir por playtest humano e comparar com a referência do GDD para decidir por dados; o tempo de execução automatizada não mede duração ou clareza humana.

## Propostas do Lead e decisão vigente

A revisão do Lead mantém **três geradores como intenção do jogo completo e do mapa-mestre**. A alternativa anterior de um gerador na Demo Steam foi substituída pela decisão formal de três; os dois anexos do Lead permanecem preservados como propostas, não como aprovação de seus demais cortes. Um gerador é o escopo do protótipo interno. Detalhes em [`proposals/README.md`](proposals/README.md).

## Baseline web: estado factual

- Código-fonte preservado em `baseline-web/`; save local via `localStorage`, sem sincronização entre dispositivos.
- O mapa da build atual ainda não segue a planta desenhada.
- A build web é jogável; não há build Steam confirmada nem versão jogável em Godot 4.7. Godot aparece em um dossiê de planejamento, sem migração aprovada.
- `pnpm typecheck` isolado passou (exit 0); 28 testes foram aprovados, mas a suíte termina com `EMFILE` nos watchers do preview, então o gate geral de QA continua aberto.
- Playthrough automatizado em Chromium 151/WebGL2 ativo: título/objetivo abriram, W moveu o personagem, e o autopiloto passou por 3 geradores, 3 consoles, perseguições e extração, chegando aos créditos em 5min55s de tempo de jogo. Observou 6 mortes, 7 perseguições e 1 travamento breve; sem softlock ou botão desencravar. Sem erro fatal de JS; um 403 externo do Amplitude não teve impacto. Em 800×450 com SwiftShader: ~2,7 FPS por renderização de software, não medição de GPU física.
- Esse percurso automatizado não valida clareza humana, duração de jogadores nem FPS em GPU física. Playtest humano e avaliação em GPU física seguem pendentes. Um harness anterior bloqueou WebGL2; a execução posterior o superou naquele ambiente.
- Leitor de tela, hardware real e testes em Safari/iOS/Firefox continuam pendentes.
- A build atual usa awareness visual contínua para chase, emboscada após três entradas na mesma zona em 45 s e busca de cerca de 6 s. A proposta do GDD de confiança por setor, previsão da quarta entrada e busca perto de 25 s é um gap de design a avaliar, não um bug automaticamente.

## Eco e acessibilidade — direção proposta

A Eco deve ser uma predadora adaptativa, não um guia. Evitar setas, barras numéricas, marcadores de posição e alertas persistentes de estados ocultos. Pistas de som, movimento e ritmo devem permitir inferir aproximação, investigação, perseguição e perda de interesse; ruído sem contato visual leva à investigação, e perseguição depende de percepção real. Evitar conhecimento perfeito, teleporte ou contorno através de paredes.

Como proposta de acessibilidade, música cede aos efeitos críticos, a mixagem continua legível em mono, captions e sinais visuais usam textura/pose/direção sem depender só de cor ou panorâmica, e flashes são reduzidos. Essas diretrizes ainda precisam de implementação e teste.

## Controles canônicos

| Ação | Controle |
|---|---|
| Mover | WASD ou setas |
| Correr | Shift |
| Agachar | Q |
| Interação universal | E — toque ou segurar conforme a ação |
| Lanterna / rádio | L / R |
| Inventário | 1–5 |
| Pausar | Esc |

Não usar F/V/K/C no mapa principal de controles, prompts ou “Como Jogar”.

## Arquivos principais

- [`docs/estado-da-baseline-web.md`](docs/estado-da-baseline-web.md) — fatos, lacunas e estado de QA.
- [`docs/design-da-demo.md`](docs/design-da-demo.md) — fluxo, experiência e hipóteses.
- [`docs/plano-de-producao.md`](docs/plano-de-producao.md) — plano consolidado de produção e gates.
- [`docs/plano-de-testes.md`](docs/plano-de-testes.md) — regressão da baseline, hipóteses do GDD e gates.
- [`docs/playthrough-automatizado.md`](docs/playthrough-automatizado.md) — condições e resultados exatos do autopiloto, separados da validação humana.
- [`docs/decisoes-e-escopo.md`](docs/decisoes-e-escopo.md) — decisões vigentes e questões ainda bloqueadas.
- [`docs/validacao-e-aceite.md`](docs/validacao-e-aceite.md) — critérios e estado de validação.
- [`docs/escopo-e-mapa.md`](docs/escopo-e-mapa.md) — planta-mestre, recorte, decisões de geradores e blockout.
- [`docs/ordens-de-trabalho.md`](docs/ordens-de-trabalho.md) — ordens atualizadas para os grupos.
- [`docs/backlog-inicial.md`](docs/backlog-inicial.md) — etapas e tarefas por gate.
- [`docs/arquitetura-e-eco.md`](docs/arquitetura-e-eco.md) — direção técnica conceitual, não implementação.
- [`docs/riscos-e-decisoes.md`](docs/riscos-e-decisoes.md) — riscos e mitigações vigentes.
- [`docs/publicacao-steam.md`](docs/publicacao-steam.md) — checklist futuro, não status de prontidão.
- [`docs/blockout-proposto.md`](docs/blockout-proposto.md) — proposta visual não aprovada.
- [`docs/ritmo-e-duracao.md`](docs/ritmo-e-duracao.md) — diferença entre duração do GDD, protótipo e Demo futura.
- [`reference/`](reference/) — GDD original e planta original, preservados sem alterações.
- [`proposals/`](proposals/) — blockout e documentos do Lead, preservados como propostas não aprovadas.

## Privacidade e estado

O repositório permanece privado durante o desenvolvimento. O pacote não confirma publicação, aprovação da Steam, data de lançamento, migração de engine nem aprovação do blockout.
