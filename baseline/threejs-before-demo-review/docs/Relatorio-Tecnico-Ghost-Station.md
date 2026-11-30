# GHOST STATION — Relatório Técnico Completo

**Versão:** Demo WebGL publicada  
**Commit analisado:** `42f22288e4edf620bc5915fe15133ad4472db8c6`  
**Data da análise:** 24 de novembro de 2026  
**Jogo:** [ghoststation-hupq52v7.manus.game](https://ghoststation-hupq52v7.manus.game)  
**Tecnologia principal:** Three.js, TypeScript, Vite, Web Audio API e Playwright  
**Idioma da interface:** português europeu  
**Plataformas alvo:** PC/browser; mobile ainda não é uma versão jogável

---

## 1. Resumo executivo

Ghost Station é uma demo de terror e sobrevivência em primeira pessoa para navegador. O jogador assume o papel de uma pessoa presa em uma estação subterrânea abandonada durante o turno da noite. A missão é sair da estação enquanto restaura energia, resolve sistemas, administra oxigênio, evita a criatura Eco e entende os sinais deixados por outros personagens.

A demo não pretende ser um jogo completo de longa duração. Ela funciona como uma vertical slice: apresenta atmosfera, exploração, sistemas de sobrevivência, três criaturas com comportamentos distintos, puzzles, narrativa linear ramificada por mortes e um final fechado com créditos.

O fluxo principal está implementado de ponta a ponta:

1. O jogador começa dentro do elevador.
2. A porta abre após a introdução.
3. O terminal inicia o turno e provoca o apagão.
4. O jogador restaura iluminação e ventilação.
5. A Eco é revelada.
6. Três geradores são ativados.
7. A chave abre a Sala dos Sistemas.
8. Três consoles distribuem energia.
9. A Eco inicia a perseguição.
10. O jogador corre até o painel da saída.
11. Um QTE fecha as portas.
12. A sequência final apresenta a criatura e os créditos.

O problema mais grave encontrado durante a análise era de navegação e colisão, não de carregamento de mapa. Algumas paredes e objetos fechavam passagens reais, e a grade de navegação removia células nas junções entre salas. Esses problemas foram corrigidos no commit atual.

---

## 2. Como jogar

### Link publicado

[**Jogar Ghost Station**](https://ghoststation-hupq52v7.manus.game)

### Controles

| Controle | Função |
|---|---|
| `W A S D` ou setas | Movimento |
| Rato | Olhar ao redor |
| Arrastar no rato | Olhar sem pointer lock, útil em previews embutidos |
| `Shift` | Correr; aumenta velocidade, ruído e risco de ser ouvido |
| `C` | Agachar; reduz velocidade, altura dos olhos e ruído |
| `E` | Interagir, entrar/sair de armários e fechar painéis |
| `F` | Usar item ou manter pressionado em terminais, breaker, manivela e gauge |
| `1`–`5` | Selecionar slots do inventário |
| `L` | Ligar/desligar lanterna |
| `R` | Abrir o rádio |
| `V` | Produzir ruído externo sem microfone |
| `Esc` | Pausar |
| `K` | Desencravar a posição do jogador |

A tecla `C` foi escolhida em vez de `Ctrl` para evitar que `Ctrl+W` feche acidentalmente a aba do navegador.

### Recomendação de primeira partida

Na primeira sala, espere a porta do elevador abrir, caminhe para fora e siga o indicador do terminal. Quando o apagão acontecer, procure o quadro elétrico e depois a sala de Ventilação. A partir da revelação da Eco, use corrida somente quando necessário e use `C` para atravessar áreas perigosas com menos ruído.

---

## 3. Visão de jogo e funcionalidades

### 3.1 Exploração em primeira pessoa

A câmera é controlada pelo mouse e possui pitch vertical limitado para evitar inversão extrema. O jogador tem movimento normal, corrida, agachamento, head bob, ruído de passos, lanterna e interação contextual.

O personagem é representado por um controlador 2D no plano X/Z, com altura de câmera. A colisão considera um círculo de raio aproximado de 0,33 m. Essa escolha simplifica o movimento em corredores axis-aligned e torna a resolução de colisão previsível no browser.

### 3.2 Lanterna e iluminação

A lanterna é o principal recurso de visibilidade. Ela também influencia a detecção da Eco: uma luz forte torna o jogador mais fácil de localizar. O sistema de iluminação possui:

- lanterna sempre disponível após o spawn;
- intensidade configurável;
- fases de energia da estação;
- iluminação ambiente mais forte para reduzir telas completamente ilegíveis;
- pool fixo de dez PointLights;
- seleção das luzes mais próximas do jogador;
- warm-up dos shaders durante o arranque;
- brilho ajustável nas configurações;
- qualidade adaptativa quando a taxa de frames cai.

O pool fixo evita criar e destruir luzes durante as mudanças de fase, reduzindo stutter e recompilação de materiais.

### 3.3 Inventário

O inventário tem cinco slots. A lanterna é restaurada após a morte, enquanto os demais itens são perdidos, de acordo com a regra narrativa da demo. Fusíveis podem ser acumulados. Os itens principais são:

- fusíveis para os geradores;
- chave inglesa para o Gerador A;
- chave da Sala dos Sistemas;
- rádios recebidos da Passageira;
- lanterna.

O progresso de missão permanece após a morte, mas a posição e o inventário não são checkpoints.

### 3.4 Oxigênio e ventilação

Depois do apagão, o oxigênio passa a ser drenado. A ventilação reduz a velocidade do consumo quando restaurada. A manivela da sala de Ventilação recupera oxigênio e reinicia a ventilação.

O sistema pode matar o jogador por asfixia. Após a morte, o jogador retorna à Entrada com oxigênio restaurado e as missões já concluídas preservadas.

### 3.5 Armários

Os armários cumprem duas funções:

1. verificar os sinais de uma pessoa ou criatura;
2. esconder o jogador da Eco.

A verificação apresenta três perguntas: `Nome`, `Quem é` e `Viu algo`. Ao revelar as três respostas, o armário é marcado como verificado. Alguns resultados possuem falhas ou respostas incoerentes, indicando a Criatura dos Armários.

Ao entrar em um armário, o jogador fica protegido de determinadas detecções. Falar usando `V` enquanto escondido produz uma reação perigosa e pode revelar a posição.

A saída do armário foi reforçada com uma busca de pontos livres. O jogo procura posições frontais e laterais que não estejam dentro de objetos, evitando que o jogador saia preso em paredes.

### 3.6 Rádio e microfone

O rádio possui canais e respostas contextuais. A Passageira fornece rádios em uma interação única. A comunicação produz informação narrativa e pode emitir ruído para a Eco.

O microfone real é opcional. A tecla `V` é um substituto determinístico para produzir som externo, permitindo jogar e testar o sistema mesmo sem permissão de microfone.

### 3.7 Puzzles

Existem três tipos de puzzle:

#### Lights Out

Uma grade 3×3 de circuitos. Cada botão alterna a própria célula e as células adjacentes. O objetivo é deixar todas as células ativas.

#### Sequência numérica

O jogador introduz uma sequência indicada por notas ou placas. Exemplos usados na demo:

- Gerador C: `4 · 7 · 1`;
- Console 1: `2 · 9 · 4`.

Uma entrada errada reinicia a sequência.

#### Gauge/pressão

O jogador segura `F` para aumentar a pressão e solta para permitir a queda. É necessário manter a agulha dentro da zona verde pelo tempo exigido.

Todos os puzzles são controlados pela UI real do jogo. O bot de QA não injeta resultados: clica nos circuitos, pressiona dígitos e segura `F` como um jogador.

---

## 4. Mapa e áreas

O mapa é composto por áreas retangulares com paredes axis-aligned, passagens, portas, props e interativos.

### Entrada e Elevador

É o ponto de spawn. O jogador começa dentro do elevador. Durante a introdução, a porta permanece fechada por aproximadamente 2,2 segundos. Depois, abre e libera a saída.

O Gerador A fica na área de Energia e exige fusível e chave inglesa. A Entrada também contém o painel final da fuga e a saída.

### Segurança

Contém o quadro de energia e a Passageira. A área possui uma nota, um NPC e o breaker responsável por restaurar a iluminação de emergência.

### Pátio dos Vagões

É uma área ampla com vagões e elementos de cobertura. A Passageira e o Gerador B estão relacionados a essa parte do mapa. O Pátio também possui ligação com Ventilação.

### Ventilação

A Ventilação possui a manivela necessária para manter o oxigênio. Também contém a Observadora, que observa e transmite informação à Eco, mas não ataca diretamente.

### Energia

Abriga o Gerador A, a chave inglesa e a chave da Sala dos Sistemas. A sala tem vários props e zonas de risco para a Eco.

### Corredor norte e Sala dos Sistemas

A Sala dos Sistemas só pode ser aberta depois dos três geradores e da chave aparecer no quadro de distribuição. Dentro dela existem três consoles:

- Segurança;
- Portas;
- Iluminação e Ventilação.

A fase 3 da estação só é ativada depois que os três consoles são concluídos. Isso evita uma progressão narrativa adiantada ao resolver apenas um console.

### NPC #3 e finais excluídos

A sala do NPC #3 permanece selada nesta demo. Os Finais 1 e 3 não foram implementados no escopo atual; a demo possui o final selecionado no roteiro principal.

---

## 5. Arquitetura de software

### 5.1 Stack

- **TypeScript:** lógica do jogo e tipagem estrita.
- **Three.js:** cena 3D, câmera, meshes, luzes e renderização WebGL.
- **Vite:** desenvolvimento e build.
- **Web Audio API:** áudio sintetizado, passos, ruído, rádio, tensão e efeitos.
- **Playwright:** smoke tests, QA profunda e simulações em Chromium.
- **Vitest:** testes unitários.
- **SwiftShader:** WebGL via software nos testes headless.

### 5.2 Organização de diretórios

| Diretório/arquivo | Responsabilidade |
|---|---|
| `src/main.ts` | Boot da aplicação, eventos globais, settings, loop e superfície de debug |
| `src/game/game.ts` | Orquestração do gameplay, missões, narrativa, puzzles, morte e ending |
| `src/game/level.ts` | Geometria declarativa do mapa, props, portas, áreas e interativos |
| `src/game/world.ts` | Construção Three.js, portas, fases de energia, luzes e armários |
| `src/game/player.ts` | Movimento, câmera, sprint, crouch, stamina e desencravamento |
| `src/game/collision.ts` | AABBs, movimento, LOS, segment test e resolução de colisão |
| `src/game/nav.ts` | Grade de navegação e A* da Eco |
| `src/game/eco.ts` | IA da Eco, visão, audição, patrulha, investigação e perseguição |
| `src/game/observer.ts` | Comportamento da Observadora |
| `src/game/wardrobe.ts` | Criatura dos Armários e lógica de esconderijo |
| `src/game/missions.ts` | Missões concluídas, verificações e checkpoints narrativos |
| `src/game/puzzles.ts` | Lights Out, sequência e gauge |
| `src/game/inventory.ts` | Slots, itens e stacks |
| `src/game/story.ts` | Textos, diálogos, instruções e conteúdo em pt-PT |
| `src/engine/input.ts` | Teclado, mouse, gamepad, touch API e pointer lock |
| `src/engine/renderer.ts` | Presets de qualidade, exposição, brilho e warm-up |
| `src/engine/save.ts` | Settings e estado persistente da run |
| `src/engine/audio.ts` | Síntese de áudio e mixagem |
| `src/ui/hud.ts` | HUD, menus, puzzles, rádio, verificação, QTE, morte e ending |
| `src/styles/main.css` | Layout e tema industrial |

### 5.3 Loop principal

Cada frame executa aproximadamente esta sequência:

1. Atualiza o HUD.
2. Trata morte ou ending.
3. Atualiza timers de história.
4. Processa input global.
5. Aplica olhar e movimento do jogador.
6. Resolve colisões e desencravamento automático.
7. Verifica caminhada para fora do elevador.
8. Atualiza mundo, portas e luzes.
9. Atualiza interações e holds.
10. Atualiza puzzles e QTE.
11. Atualiza microfone, ruído e oxigênio.
12. Atualiza Eco e Observadora.
13. Atualiza memória de rota e tensão.
14. Atualiza HUD e renderiza a cena.

O `Game.step(dt)` usa um delta limitado a 0,05 s para evitar saltos excessivos quando o browser perde foco.

---

## 6. Colisão, navegação e correções críticas

### 6.1 Colisão

O mundo de colisão usa caixas axis-aligned. O jogador se movimenta por tentativa de deslocamento e é empurrado para fora de colliders quando necessário.

Foram implementados:

- `blocked(x, z, radius)`;
- `move(position, radius, dx, dz)`;
- `segmentBlocked(...)`;
- `lineOfSight(...)`;
- `resolve(position, radius, maxDistance, prefer)`;
- busca em anel para encontrar célula livre;
- desencravamento automático;
- desencravamento manual com `K` ou botão no menu de pausa.

A linha de visão ignora pequenas interseções com a caixa do próprio alvo, evitando que uma interação válida falhe por o raio do interativo encostar na parede.

### 6.2 Navegação A*

A Eco usa uma grade de 0,7 m e clearance de aproximadamente 0,42 m. A* utiliza oito vizinhos, impede corte diagonal de cantos e suaviza waypoints quando há linha de visão livre.

A grade é reconstruída quando portas sólidas mudam. Isso é importante para a Sala dos Sistemas e para a porta blindada.

### 6.3 Bug histórico do mapa

O teste inicial mostrou que a grade tinha salas encolhidas em 0,15 m em todos os lados. Como várias áreas compartilham bordas, as células de passagem eram removidas. A estação ficava dividida em componentes desconectados:

- Pátio e Ventilação ficavam isolados;
- Sistemas ficava isolada;
- geradores e consoles apareciam no mapa, mas não eram alcançáveis pela rota;
- o bot caminhava contra a parede e acumulava eventos de stuck.

A correção usa a união inclusiva das áreas de piso e deixa a margem de segurança sob responsabilidade dos colliders. O resultado é:

- todas as salas ligadas à Entrada;
- 29/29 interativos alcançáveis quando as portas necessárias estão abertas;
- 100% das células jogáveis conectadas em cada área no teste de navegação.

---

## 7. IA e criaturas

### 7.1 A Eco

A Eco é a ameaça principal. Ela possui estados:

- `dormant`;
- `patrol`;
- `investigate`;
- `chase`;
- `search`;
- `scripted`.

Ela pode detectar o jogador por:

- linha de visão;
- raio da lanterna;
- ruído de passos;
- corrida;
- rádio;
- fala externa;
- microfone;
- memória de rotas.

Quando o jogador agacha, a distância de detecção visual da silhueta diminui para aproximadamente 7 m. Correr cancela o agachamento, aumenta o ruído e consome stamina.

A Eco também aprende rotas: passagens repetidas por uma mesma zona podem preparar uma emboscada. O sistema foi ajustado para que os tempos da memória sejam atingíveis dentro da duração da demo.

### 7.2 Observadora

A Observadora fica associada à Ventilação. Ela observa e transmite informação, mas não é uma condição direta de morte. Sua presença aumenta a tensão e comunica que o jogador está sendo observado.

### 7.3 Criatura dos Armários

A criatura dos armários é investigada por respostas incoerentes e falhas na verificação. Falar enquanto escondido pode fazer a criatura abrir o armário. A lógica de saída foi protegida por pontos livres para evitar prender o jogador na geometria.

---

## 8. Fluxo narrativo e missões

A sequência de missões é:

1. `arrival.exit` — sair do elevador.
2. `shift.terminal` — concluir o terminal do turno.
3. `blackout.lights` — restaurar o quadro de emergência.
4. `blackout.vent` — rebobinar a ventilação.
5. `blackout.report` — fechar o relatório no terminal.
6. `eco.discover` — sobreviver à revelação da Eco.
7. `genA`, `genB`, `genC` — ligar os três geradores.
8. `systems.key` — pegar a chave.
9. `systems.door` — abrir a Sala dos Sistemas.
10. `systems.con1`, `systems.con2`, `systems.con3` — resolver os três consoles.
11. `escape.run` — alcançar a área da Entrada durante a perseguição.
12. `escape.doors` — vencer o QTE e fechar as portas.
13. `demoEnd.credits` — concluir o ending e chegar aos créditos.

### Checkpoints

Não existem checkpoints de posição ou inventário. Existem checkpoints narrativos persistidos em `localStorage`. Isso significa que, após uma morte, o jogador volta à Entrada, mas não precisa repetir todos os capítulos já concluídos.

O sistema também restaura corretamente estados intermediários como:

- continuar após `blackout.report` e rearmar a revelação da Eco;
- continuar após `escape.doors` e concluir o ending;
- limpar timers narrativos depois da morte;
- fechar puzzles, rádio, notas e verificação ao morrer;
- reiniciar depois dos créditos sem manter uma run terminada.

---

## 9. QA e simulações

### Testes formais

| Verificação | Resultado atual |
|---|---:|
| TypeScript estrito | Passou |
| Testes Vitest/preview | 26/26 |
| Build de produção | Passou |
| Smoke test | Passou |
| QA profunda | 18/18 |
| Alcançabilidade com portas abertas | 29/29 interativos |
| Frames dentro de collider nas partidas | 0 |
| Erros de consola nas partidas | 0 |
| Frames NaN | 0 |

### Bateria de playthrough

O script `scripts/sim/playthrough.mjs` controla o jogo real em Chromium e usa o bot `scripts/sim/bot.js`. O bot:

- usa A* do jogo;
- gira com limite de velocidade como um mouse real;
- mantém teclas WASD/Shift/F;
- pressiona E, C, K e dígitos;
- resolve os três tipos de puzzle;
- pode entrar em armários;
- enfrenta a Eco ativa ou congelada;
- verifica posições, mortes, oxigênio, erros e missões.

Resultado da bateria de 24 partidas:

- 23/24 chegaram aos créditos;
- 456 mortes;
- 463 perseguições;
- 24 entradas em armários;
- 27,92 km percorridos;
- 0 frames dentro de colliders;
- 0 erros de consola;
- 0 usos necessários de `K`;
- média de 9,8 minutos de jogo nas runs concluídas.

A falha isolada foi uma run iniciada em paralelo que ficou esperando a abertura temporizada do elevador. Não houve crash, erro de console ou colisão. A QA profunda e o percurso de controle continuam passando.

### Evidências

- [Relatório detalhado de simulações](qa/sim-playthrough.json)
- [Relatório de alcançabilidade](qa/sim-reach.json)
- [Mapa antes da correção](qa/reach-before.png)
- [Mapa depois da correção](qa/reach-after.png)
- [Relatório de QA anterior e desta ronda](QA-Demo.md)

---

## 10. Performance e carregamento

O jogo é um site WebGL. O carregamento inicial faz:

1. carregar o bundle Vite;
2. criar renderer, cena, luzes e materiais;
3. montar o mundo e colliders;
4. inicializar áudio e input;
5. aquecer shaders temporariamente com objetos escondidos visíveis;
6. iniciar o título e a run.

O problema observado como “mapa não carrega” era, na prática, uma combinação de geometria difícil de atravessar e falta de feedback visual em algumas condições. A correção agora inclui:

- iluminação ambiente mais legível;
- lanterna sempre representada corretamente;
- pool de luzes;
- warm-up;
- preset padrão `medium`;
- sugestão `low` para ponteiros coarse ou hardware com poucos cores;
- ajuste de brilho;
- governador adaptativo de qualidade abaixo de aproximadamente 24 FPS por vários segundos.

O jogo ainda depende da capacidade WebGL do browser. O ambiente de teste usa SwiftShader, portanto o desempenho em GPU real pode ser melhor ou variar por navegador.

---

## 11. Save, morte e recuperação

### Settings

As configurações são salvas em `ghoststation.settings.v2` e incluem:

- volume de música;
- volume de efeitos;
- mute;
- sensibilidade;
- inversão vertical;
- qualidade;
- brilho;
- movimento reduzido;
- microfone;
- voz;
- tutorial concluído.

### Run

O progresso é salvo em `ghoststation.run.v1`. O estado inclui missões, verificações, rádios e número de mortes.

### Morte

Ao morrer:

- timers narrativos são limpos;
- painéis são fechados;
- Eco e Observadora são resetadas conforme o fluxo;
- inventário é resetado, exceto a lanterna;
- jogador volta para o RESPAWN;
- oxigênio e ventilação são restaurados;
- missões concluídas permanecem;
- o jogo tenta manter ou recuperar o controle do mouse.

---

## 12. Pacote Unity

O pacote em `docs/unity/` é uma tradução arquitetural da demo para Unity 6/URP. Ele inclui:

- arquitetura de pastas;
- plano de cenas;
- contratos de sistemas;
- plano de produção de 14 dias a 6 horas por dia;
- roteiro e conteúdo;
- 18 scripts C# modulares.

O `PlayerController.cs` agora possui também:

- agachamento por `KeyCode.C`;
- blend suave da altura da câmera;
- velocidade reduzida para aproximadamente 55%;
- ruído reduzido para aproximadamente 8%;
- corrida levantando o personagem;
- reset do agachamento depois da morte.

A implementação Unity não é um build compilado. O Unity Editor não estava disponível neste ambiente. Os scripts foram estruturados para serem importados em um projeto Unity 6/URP com CharacterController, NavMesh, Input System, TextMeshPro e ScriptableObjects.

---

## 13. Limitações atuais

1. **Mobile não é jogável:** existe aviso no título, mas ainda não há joystick, look pad e botões táteis visuais.
2. **Unity não está compilado:** o pacote contém arquitetura e scripts, não uma cena Unity pronta.
3. **Hardware real ainda precisa de validação:** Safari/iOS, Firefox, GPUs variadas, microfone físico e gamepads.
4. **A bateria automatizada teve uma falha concorrente isolada em 24 runs:** o elevador não avançou em uma execução específica do bot; QA formal e as demais partidas passaram.
5. **A demo tem escopo deliberadamente fechado:** Finais 1 e 3 e NPC #3 não são jogáveis nesta versão.
6. **A experiência depende de teclado e mouse:** o link pode abrir no celular, mas o jogo recomenda PC.

---

## 14. Roadmap técnico recomendado

### Prioridade P0 — suporte mobile

- criar joystick virtual para movimento;
- criar área de look por arrasto;
- criar botões de interação, corrida, agachamento, lanterna e uso;
- adaptar HUD para telas estreitas;
- testar touch real em Android e iOS;
- reduzir custo de luzes e pós-processamento em mobile.

### Prioridade P1 — robustez de runtime

- adicionar uma barreira de segurança para a intro caso o timer do elevador não avance;
- executar a bateria de 100+ seeds sem paralelismo para separar flakiness do browser de bugs reais;
- testar pointer lock em Chrome, Edge, Firefox e Safari;
- adicionar métricas de frame time e memória no painel de QA.

### Prioridade P2 — produção Unity

- criar projeto Unity 6 URP;
- converter `LEVEL_DATA` para JSON de construção de greybox;
- gerar paredes, portas, pisos, pontos de spawn e interativos por Editor script;
- criar NavMesh e cenas reais;
- validar CharacterController e crouch com testes PlayMode;
- importar áudio, VFX e modelos definitivos.

### Prioridade P3 — conteúdo

- adicionar finais alternativos;
- expandir NPC #3;
- acrescentar mais documentos e pistas;
- incluir mais variações de patrulha;
- criar um modo de repetição para QA e speedrun.

---

## 15. Conclusão

Ghost Station está funcional como demo jogável de terror/sobrevivência no PC. A progressão principal pode ser concluída, o mapa está navegável, o sistema de portas e colliders foi corrigido, e o jogo possui ferramentas de recuperação para casos de geometria problemática.

A maior melhoria desta ronda foi transformar uma estação visualmente montada, mas parcialmente desconectada, em um espaço realmente navegável tanto pelo jogador quanto pela IA. O relatório, os mapas de alcançabilidade e os resultados de simulação ficam versionados no repositório.

**Link final:** [jogar Ghost Station](https://ghoststation-hupq52v7.manus.game)
