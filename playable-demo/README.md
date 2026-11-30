# Ghost Station — Demo jogável

Fonte da demo web em primeira pessoa, feita com Three.js, TypeScript e Vite. O jogador ativa três geradores em alas diferentes, em qualquer ordem, e foge pela saída sudoeste via Sala de Espera. A Sala dos Sistemas e os consoles são opcionais. O jogo está em português europeu; microfone é opcional.

## Como jogar

Abra a página publicada no navegador ou rode localmente. Requer computador, teclado, mouse e suporte a WebGL2; a demo ainda não oferece joystick ou botões de toque para celular. No navegador, clique em **ENTRAR NA ESTAÇÃO** e use o mouse para olhar. `Esc` libera o cursor e abre a pausa.

| Ação | Controle |
|---|---|
| Mover | WASD ou setas |
| Olhar | Mouse |
| Correr | Segurar Shift |
| Agachar | Q |
| Interagir ou manter uma ação longa | E (toque ou segurar conforme o contexto) |
| Alternar lanterna | L |
| Alternar rádio | R |
| Selecionar item | 1–5 |
| Pausar e abrir o menu | Esc |

## Executar localmente

Requer Node.js e pnpm:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Para compilar a build estática, execute `pnpm build`; a saída fica em `dist/`.

## QA desta build

- TypeScript: passou.
- Testes: 29/29 passaram.
- Build: passou; tamanho estimado de transferência de 2,13 MB, incluindo a imagem de prévia social.
- Simulação de alcance: 136/136 verificações passaram.
- Navegação: com a porta opcional dos Sistemas aberta, 27/27 interativos são alcançáveis. Com a porta bloqueada, só os quatro objetos da sala opcional ficam fora de alcance.
- QA profundo de navegador: passou, incluindo recarga repetida de oxigênio pelo manípulo de ventilação.
- Partida completa automatizada sem teletransporte: três geradores e fuga concluídos; zero travamentos, zero uso do recurso de desencravar e zero frames dentro de colisores; duas mortes.

O QA é automatizado e não substitui playtest humano nem teste de desempenho em hardware real.

## Estrutura do projeto

- `src/game/`: missão, nível, colisões, navegação, criaturas, inventário e puzzles.
- `src/engine/`: loop, entrada, renderização, áudio, microfone, voz e save.
- `src/ui/`: HUD, menus, tutoriais e telas de fim.
- `scripts/`: build, regressões de navegador e simulações automatizadas.

Veja o README na raiz do repositório para o link da demo publicada e o resumo de publicação.
