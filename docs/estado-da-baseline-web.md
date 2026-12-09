# Estado da baseline web — Ghost Station

## O que existe hoje

Há uma build web jogável de Ghost Station construída com **Three.js, TypeScript e Vite**. A fonte de referência para continuidade está versionada em [`baseline-web/`](../baseline-web/); ela deve ser preservada como baseline enquanto a equipe avalia a direção da Demo. O save é local no navegador via `localStorage`; não há sincronização entre dispositivos.

Esta build web **não é uma build da Steam** e não confirma publicação, empacotamento ou compatibilidade com Steam. A decisão de escopo da futura Demo é três geradores com fuga pelo sudoeste; o protótipo interno usa um gerador. A duração de 20–30 minutos é hipótese a medir com participantes humanos, após validação do protótipo.

## O que não deve ser confundido com a build atual

- Um dossiê técnico anterior propõe **Godot 4.7**, mas não há build jogável em Godot nem decisão de migração aprovada.
- A topologia da build web atual ainda **não segue a planta desenhada**. A planta é o alvo de revisão de Level Design e o mapa-mestre para a topologia futura; não descreve a geometria atual do jogo.
- Um gerador é o escopo do **protótipo interno**; Direção/Produção decidiu formalmente três geradores e fuga sudoeste para a futura Demo Steam. Essa decisão de produto não significa que a baseline atual implemente a topologia da planta. Não alterar código nesta etapa.
- As mecânicas mais amplas do GDD são **direção/proposta de design**, não comprovação de que estejam implementadas na build atual.

## Verificações reportadas para a baseline

A atualização reportou **28 testes** passando e **17 cenários de QA** aprovados para a build web existente; `pnpm typecheck` passou quando executado isoladamente. Ainda assim, a suíte termina com erro `EMFILE` no watcher de preview, inclusive após aumentar o limite de arquivos e usar um worker. Portanto, o gate de QA da cópia **não está limpo**; não afirmar validação técnica completa sem uma execução que termine sem erro. Esses números não validam a futura Demo Steam.

Ainda estão pendentes: leitor de tela, hardware real e testes em Safari/iOS/Firefox. A interface web pode funcionar em mais ambientes, mas essas plataformas não devem ser anunciadas como validadas.

Um playthrough automatizado em **Chromium 151 com WebGL2 ativo** abriu título/objetivo; W moveu o personagem; o autopiloto passou por **três geradores, três consoles, perseguições e extração**, chegando aos créditos em **5min55s de tempo de jogo**. Foram observadas **6 mortes, 7 perseguições e 1 travamento breve**, sem softlock ou botão desencravar. Não houve erro fatal de JS; um **403 externo do Amplitude** não teve impacto. Em **800×450 com SwiftShader**, a execução ficou em cerca de **2,7 FPS** por renderização de software, não uma medição de GPU física. Um harness anterior bloqueou WebGL2 (`AllowWebgl2:false`); essa limitação foi superada nesta execução, não em todos os ambientes.

O percurso automatizado não valida clareza humana, duração real para jogadores nem FPS em GPU física. Playtest humano, comparação topológica com GDD/planta e avaliação em GPU física continuam pendentes. O teste automatizado não torna a build web uma Demo Steam pronta. Veja [registro técnico completo](playthrough-automatizado.md).

## Controles canônicos

WASD/setas para mover; Shift para correr; Q para agachar; E para interação universal (toque ou segurar conforme a ação); L/R para alternar lanterna e rádio; 1–5 para inventário; Esc para pausar. F/V/K/C ficam fora do mapa de controles, dos prompts e de “Como Jogar”.

## Direção de energia no GDD — proposta, não implementação

Na planta-alvo e no GDD, energia é progressão da estação por **três geradores em extremidades distintas**, em qualquer ordem. Cada um conta uma vez; o estado vai de **0/3 a 3/3**; 3/3 restaura a energia e libera a saída sudoeste. Não tratar isso como bateria consumível do jogador nem acrescentar a Sala dos Sistemas como pré-requisito obrigatório da fuga sem apoio explícito no GDD. Cada ativação produz ruído crítico.

Essa é a leitura de design do GDD, não uma afirmação de implementação na baseline. A decisão formal para a futura Demo Steam é três geradores e saída sudoeste; um gerador pertence ao protótipo interno. A comparação da topologia atual com GDD/planta ainda é necessária.

## Diferença entre IA atual e direção do GDD

A build atual usa awareness visual contínua para iniciar perseguição, emboscada após três entradas na mesma zona dentro de 45 segundos e busca de aproximadamente 6 segundos. O GDD propõe, como direção futura, confiança probabilística por setor, limiar crítico interno (~85%), influência de ruído/visitas, previsão da quarta entrada, isca/ancoragem e queda de pressão sem estímulos em cerca de 25 segundos. Na proposta, ruído sem contato visual leva à investigação; contato visual real durante o deslocamento pode iniciar perseguição. Separar a awareness de detecção imediata da confiança por setor usada para investigação, varredura e interceptação.

Isso é um **gap de design entre a baseline atual e a proposta do GDD**, não um bug automaticamente. A equipe deve escolher o escopo da Demo antes de implementar ou substituir sistemas. A Eco é uma predadora adaptativa, não um guia: evitar setas, barras numéricas, marcadores de posição ou alertas persistentes sobre estados ocultos. Ensinar pela gramática de som, movimento e ritmo, sem onisciência, teleporte ou contorno através de paredes. A busca deve esfriar perto de 25 segundos sem estímulos, sem countdown explícito.

Direção de áudio/acessibilidade proposta: música cede aos efeitos críticos; mixagem mono precisa continuar legível; captions e alternativas visuais usam textura, pose e direção, sem depender só de cor ou pan; reduzir flashes. Tudo isso requer validação e não deve ser descrito como recurso já implementado.

## Blockout

O estudo visual em [`blockout-proposto.md`](blockout-proposto.md) é uma proposta não aprovada. A rota compacta ilustra um gerador e uma bifurcação conceitual entre Praça e Ventilação/Segurança, mas não confirma conexões físicas. A ligação direta Gerador 1→Praça não aparece na planta original e não está aprovada; não contar nem implementar sem evidência visual clara e nova aprovação explícita. A arte não substitui nem altera a planta original; a única nova conexão atualmente aprovada é Praça–Plataforma.

## Fontes no repositório

- [`baseline-web/`](../baseline-web/) — código-fonte da baseline jogável preservada.
- [`../reference/ghost-station-gdd.pdf`](../reference/ghost-station-gdd.pdf) — GDD original.
- [`../reference/ghost-station-map-original.jpg`](../reference/ghost-station-map-original.jpg) — planta desenhada original.
- [`escopo-e-mapa.md`](escopo-e-mapa.md) — proposta de recorte e mapa-alvo.
