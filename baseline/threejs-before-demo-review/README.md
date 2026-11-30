# GHOST STATION — demonstração

Uma demo de **terror e sobrevivência em primeira pessoa**, feita para o browser com Three.js, TypeScript e Vite. É um único turno da noite numa estação subterrânea abandonada: restaurar a energia, atravessar três áreas, resolver os geradores e sair antes que a Eco te encontre.

O jogo está em **português europeu**. A câmara é primeira pessoa, o áudio é sintetizado em Web Audio e o microfone é opcional.

## Jogar

```bash
pnpm install
pnpm dev      # http://localhost:3000
```

Abre o URL, clica em **ENTRAR NA ESTAÇÃO** e usa o rato para olhar. O jogo pede pointer lock; `Esc` liberta o cursor e abre a pausa.

### Controlos

| Tecla | Ação |
| --- | --- |
| `W A S D` / setas | Andar |
| Rato | Olhar |
| `Shift` (segurar) | Correr (mais rápido, mas faz mais ruído) |
| `Q` (segurar) | Agachar: reduz altura da câmera, velocidade e ruído |
| `E` (apertar/segurar) | Interação universal; também mantém ações longas |
| `L` | Alternar a lanterna |
| `R` | Alternar o rádio |
| `1–5` | Selecionar/equipar um slot do inventário |
| `Esc` | Pausar e abrir o menu (inclui desencravar posição) |
| Arrastar no rato | Olhar quando o pointer lock for recusado ou o jogo estiver embebido |

> **Telemóvel:** esta demo requer teclado e rato. A versão móvel ainda não tem joystick nem botões de toque; o título mostra esse aviso em ecrãs com ponteiro coarse. A arquitetura de input já expõe `setTouchMove`, `addTouchLook` e `setTouchButton`, mas falta a camada visual de controlos.

## O que a demo inclui

O fluxo completo do brief: elevador, turno da noite, apagão, breaker, ventilação, relatório, revelação da Eco, três geradores com puzzles distintos, chave e Sala dos Sistemas, três consolas, perseguição, QTE de portas, aparição final com **“Nós veremos em breve.”**, créditos e a mensagem **“Obrigado por ver a nossa Demonstração”**.

As áreas são Entrada/Elevador, Segurança, Pátio dos Vagões, Energia, Ventilação e Sistemas. A sala do NPC #3 está selada. Os Finais 1 e 3 não fazem parte desta demo.

### As três criaturas

- **A Eco** aprende as rotas: três passagens pela mesma zona preparam uma emboscada na quarta. Vê a lanterna antes de te ver a ti.
- **A Observadora** da ventilação nunca ataca. Observa e passa informação à Eco.
- **A Criatura dos Armários** tem falhas de voz e respostas ilógicas. Se falares enquanto estás escondido, abre o armário.

### Os seis sistemas

Verificação em armários por microfone, luz interna, som interno, som externo, oxigénio/ventilação com rebobinagem e três radinhos com canais e comandos. O microfone é opcional; as perguntas dos armários também podem ser selecionadas pela interface ou pelas teclas 1–3.

## Estrutura

| Caminho | Papel |
| --- | --- |
| `src/game/game.ts` | Orquestração da demo: beats, interações, morte, puzzles, QTE, ending. |
| `src/game/level.ts` | Planta, salas, paredes, adereços, luzes, interativos, armários, notas. |
| `src/game/world.ts` | Geometria, portas, fases de energia, luzes, armários. |
| `src/game/player.ts` | Controlador FPS, lanterna, head bob, esconderijo. |
| `src/game/eco.ts` | IA da Eco e memória de rotas. |
| `src/game/observer.ts` | Observadora da ventilação. |
| `src/game/wardrobe.ts` | Criatura dos armários. |
| `src/game/missions.ts` | Objetivos, checkpoints e estado das missões. |
| `src/game/inventory.ts` | Cinco slots, stack e itens. |
| `src/game/puzzles.ts` | Lights Out, sequência e gauge. |
| `src/game/story.ts` | Todos os textos em pt-PT. |
| `src/engine/` | Loop, input, renderer, áudio, microfone, voz, save. |
| `src/ui/hud.ts` | HUD, ecrãs, modais, QTE, morte e ending. |
| `src/styles/main.css` | Tema industrial âmbar. |
| `docs/unity/` | Pacote de produção Unity: arquitetura, scripts C# e plano de 14 dias. |

## Scripts

```bash
pnpm typecheck   # TypeScript estrito
pnpm test        # testes unitários e de preview
pnpm build       # typecheck + build + orçamento de tamanho + metadados de partilha
pnpm smoke       # fumo no browser (precisa de `pnpm dev` noutro terminal)
pnpm qa:deep     # QA de checkpoints, morte, menus, reinício, mobile e viewport (precisa de `pnpm dev`)
```

O build de produção fica em `dist/`. O script de partilha injeta favicon, OG/Twitter e o `game-sharing.json`.

## Save e morte

O progresso de missão fica em `localStorage` (`ghoststation.run.v1`). As definições ficam em `ghoststation.settings.v2`. Morrer repõe a posição inicial e o inventário (só a lanterna fica), mas **mantém os objetivos concluídos e o estado de oxigénio/ventilação**; após asfixia, o oxigénio recebe apenas uma reserva mínima de 18%. Não há checkpoints de posição nem de inventário.

## QA

O relatório da última passagem está em [docs/QA-Demo.md](docs/QA-Demo.md): análise profunda, alcançabilidade do mapa, simulações de partidas, bugs corrigidos e limitações residuais.

## Créditos

Tipografia ManusCC0 (CC0 1.0), three.js (MIT), Vite, TypeScript. Vozes e som sintetizados em Web Audio. A capa de partilha foi gerada para esta demo.

## Pacote Unity

O jogo jogável é WebGL. Para uma produção equivalente em Unity 6/URP, consulta [docs/unity/README.md](docs/unity/README.md): inclui estrutura de pastas e cenas, contratos dos sistemas, 18 scripts C# modulares e um plano de montagem de 14 dias a 6 h/dia.
