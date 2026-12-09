# Estado da baseline e lacunas

Este registro separa evidência da build web existente de recomendações e verificações ainda pendentes. O código da baseline foi preservado sem alterações nesta preparação. A planta original é o mapa-mestre; a anotação visual mais recente é uma **proposta de blockout**, não a topologia implementada nem o mapa final.

## Estado da decisão de mapa da Demo — documentação, não implementação

- A decisão de design usa como base física da Demo a planta-mestre grande desenhada à mão; Bilheteria e Armazém devem existir no layout, mas ficam trancados e inacessíveis porque a chave não está disponível nesta Demo.
- A única nova conexão aprovada é Praça de Alimentação–Plataforma dos Trens. Cada sala, exceto a Saída, precisa de no mínimo duas entradas físicas confirmadas; isso é contado separadamente do acesso jogável. O Armazém tem **1 entrada física confirmada e 0 acessíveis**. A possível segunda abertura norte está pendente de revisão visual e não conta; o requisito permanece sem solução para essa sala, sem destino ou ligação presumidos.
- A planta original não confirma **Servidores–Bilheteria**; não contar nem implementar essa ligação sem nova evidência visual clara. A revisão da topologia permanece pendente até resolver esse ponto.
- Isso é uma decisão documental de escopo, específica da Demo — não uma alteração do GDD canônico ou da planta original. O arquivo original da planta e o código da baseline permanecem sem alteração; a build existente ainda tem o layout diferente descrito neste registro. Esta atualização não executa merge nem aciona publicação/deploy.

Veja [Decisões de escopo](decisoes-e-escopo.md), [Escopo e mapa](escopo-e-mapa.md) e [Planta-mestre](PLANTA-MESTRA.md).

## Checks técnicos da baseline

- O projeto de código presente é uma demo jogável para navegador, feita com **Three.js, TypeScript e Vite**; salvar progresso/ajustes usa `localStorage`.
- `pnpm typecheck` terminou isoladamente com código 0. A suíte aprovou **28 testes**, mas terminou com `EMFILE` nos watchers do preview; o gate técnico continua parcial/aberto. `pnpm build` passou em execução separada anterior, sem equivaler a aprovação de release.
- Em Chromium 151 não houve erro JavaScript fatal. Um **403 do Amplitude externo** não impediu a simulação.

## Playthrough automatizado — não é playtest humano

- Com WebGL2 ativo, o título/objetivo de elevador abriu e W moveu o personagem. O autopiloto concluiu o fluxo atual em **5min55s de tempo de jogo**, passando pelos **3 geradores, 3 consoles, perseguição e extração**.
- Ocorreram **6 mortes, 7 perseguições e 1 travamento breve**; sem softlock e sem ação de desencravar usada. Registro anterior informa que não havia botão de desencravar. Reproduzir e investigar o travamento.
- A execução foi a **800×450 em SwiftShader (~2,7 FPS)**. Renderização por software não mede GPU física. O tempo automatizado não é duração humana e essa execução não valida clareza para iniciantes.

## Checagem interativa do CTO — parcial

O CTO reportou que **W/Shift+W moveram** o personagem e **Q, L, R, E e Esc deram respostas visíveis**. A checagem parou antes de concluir o objetivo do posto (“Verificação de rotina”); portanto, registre-a como **parcial**, não como playthrough concluído nem como playtest humano de duração/compreensão. Os **4–6 FPS** reportados pertencem ao ambiente de teste e não são benchmark de hardware real.

Em uma atualização de smoke test, o personagem ficou preso perto do armário; Esc abriu a pausa e “Desencravar” recuperou a sessão. Na tentativa posterior com teclado/mouse automatizados, a CHEGADA foi concluída. Partindo do W4, manter `S` por 3 s e depois mais 5 s reproduziu o aviso de posição presa junto à barreira da Entrada; o jogo continuou renderizando e clicar em “Desencravar” retornou a sessão com “POSIÇÃO CORRIGIDA”. Não foi congelamento completo. A rotina continuou pendente: após movimentos de contorno, o prompt permaneceu “E · Porta selada” e o terminal não ficou visível/interagível, portanto não foi possível testar o hold de 6 s. Houve **0 mortes, 0 travamentos completos e nenhuma extração iniciada**. Não é playtest humano nem conclusão de que a porta seja bug. Ver [relatório parcial do CTO](QA-CTO-sessao-parcial.md).

Separar o fluxo inicial `arrival.exit → shift.terminal → apagão`, antes dos geradores, da correção de extração após 3/3. O GDD não especifica esse terminal de rotina; confirmar se a porta selada é esperada, o caminho e a interação corretos, e documentar a função e acesso caso o terminal seja mantido. A baseline permanece intacta.

A primeira bateria automatizada de 12 execuções terminou em **0/12** no mesmo objetivo. A inspeção revelou que o harness segurava `KeyF`, mas o binding de interação da build é `KeyE`; portanto, aquele resultado **não mede usabilidade**. A correção foi aplicada somente ao harness na cópia isolada. A repetição corrigida com `E` também terminou **0/12 extrações**: todas as 12 chegaram aos seis marcos iniciais até `eco.discover`, pararam em `hold:vent.crank` antes dos geradores e não chegaram aos créditos. O relatório soma **870 mortes**, **0 eventos de travamento** e **0 falhas de navegação**. Como o harness ainda não completou o objetivo, este resultado tampouco é evidência de usabilidade nem prova que pessoas não consigam avançar; o gate permanece aberto para diagnóstico e teste interativo/humano. O navgrid com portas abertas deu 29/29 apenas como diagnóstico, não como validação da rota normal; a Sala dos Sistemas trancada não prova mapa desconectado e a decisão já foi fechada: Sistemas/consoles são opcionais. O fonte, a build e a baseline permanecem intocados.

## Decisão formal de fluxo aprovada — implementação futura isolada

Após 3/3 geradores, a Demo deve liberar a fuga sudoeste pela Sala de Espera; Sala dos Sistemas e os três consoles são opcionais. A baseline atual exige `systemsDistributionComplete`: discrepância de fluxo confirmada, não bug. Depois de preservar e sincronizar o snapshot, o CTO implementará em branch separada, provará a fuga sem Sistemas/consoles, documentará testes/regressão e solicitará revisão antes de integrar. Essa mudança não altera o snapshot nem a publicação corrente.

## Limites e validação pendente

- Playtest humano continua necessário para medir duração, compreensão e escolhas de rota. A hipótese da Demo é 20–30 min; o GDD indica 50–90 min, e a divergência será resolvida com dados das primeiras partidas.
- Uma avaliação anterior carregou o título mas a estação não iniciou com WebGL2 desabilitado (`AllowWebgl2:false`); esse resultado foi inconclusivo, não prova falha da build.
- Não há build Steam pronta ou publicada. O playthrough automatizado não é gate de publicação.
- A planta atual do código não corresponde ao desenho enviado, e a baseline contém etapas além do recorte interno de 10–15 min; este pacote não afirma que a revisão de mapa ou o build de Steam já estejam prontos.
- Os controles canônicos são WASD/setas, Shift, Q, E, L/R, 1–5 e Esc. A revisão mais recente do LD registrou que “Como Jogar” ainda mostra F/V; corrigir a UI e os prompts em cópia/branch antes da Demo. A build atual e a baseline não foram alteradas nesta tarefa.

## Resultados reportados em registros anteriores

- Um registro anterior reporta `pnpm smoke` e **17 cenários de QA profundo** aprovados; esse resultado é histórico e não substitui a repetição da matriz abaixo na build candidata.
- Relatórios técnicos antigos descrevem correções de colisão e navegação na versão web analisada. Não os tratar como certificação da planta-mestre nem como confirmação de estabilidade em hardware real.
- O relatório antigo e documentos Unity podem mostrar C/F/K/V; são referências históricas, **não a fonte de verdade dos controles atuais**. O GDD original também contém descrições de interação incompatíveis com a decisão atual de E universal.

## Recomendações de implementação

- Preservar o código atual e pedir revisão do CTO antes de migrar engine ou sobrescrever a baseline. Godot 4.7 foi proposto, não aprovado; Three.js/Vite é a base que existe.
- Avaliar a planta como revisão futura do layout. Fazer primeiro o blockout da fatia aprovada e validar conectividade, rotas e retorno.
- Separar no design a progressão de energia da estação da eventual carga portátil. Direção/Produção definiram três geradores e fuga sudoeste na Demo; o protótipo interno usa um. Lanterna/rádio não têm consumo de energia confirmado.
- Na IA, testar o spawn da emboscada fora da linha de visão, com tempo para reagir. Conferir que qualquer fallback de pathfinding respeite paredes/portas e não pareça teleporte.
- Manter a Eco como predadora: sem setas, barra numérica, marcador de posição, contorno através de paredes ou alerta persistente de estado oculto. Os sinais existem quando o jogador pode percebê-los; som de gerador e resposta da Eco precisam ser distinguíveis.
- Tratar save local como armazenamento do navegador, não como Steam Cloud: exibir recuperação clara diante de storage indisponível/corrompido e decidir o comportamento de duas abas antes da candidata pública.

## Pendências explícitas

- Reexecutar smoke e QA profundo contra a build atualizada; executar a matriz de aceitação, incluindo conclusão, pausa/retomada, energia/carga zerada antes de objetivo obrigatório, interações repetidas, lanterna/rádio, backtracking, colisões e softlocks.
- Leitor de tela, acessibilidade de captions/feedback visual, PC de hardware real e combinações de áudio mono permanecem por testar.
- Compatibilidade com **Safari, iOS e Firefox** permanece pendente; o protótipo anterior foi desenhado para teclado e mouse.
- Testar save indisponível ou privado, dado corrompido, duas abas concorrentes, reinício e migração de versão. Sincronização em nuvem não existe na baseline.
- Avaliar a diferença de IA entre GDD e build: a build usa awareness visual contínua para perseguição, emboscada após três entradas na mesma zona em 45 s e busca de 6 s; o GDD propõe confiança probabilística por setor, limiar de ~85%, previsão da quarta entrada e resfriamento perto de 25 s. É um **gap de design a decidir após leitura do fonte, não bug confirmado**.
- Testar áudio/captions em mono e sem dependência apenas de cor ou pan estéreo; reduzir flashes e não abafar SFX urgentes com música durante perseguição.
- Testar em máquina real as colisões e a impressão de navegação da Eco, em especial qualquer rota de fallback; os relatórios anteriores não cobrem todas as combinações de plataforma.

## Escopo completo versus primeira Demo

O GDD e a decisão formal de Direção/Produção preveem três geradores em alas distintas, ativáveis em qualquer ordem e contados uma vez cada; 0/3–3/3 restaura energia e libera a fuga sudoeste pela Sala de Espera. Sistemas e consoles são opcionais, conforme decisão aprovada; a condição atual `systemsDistributionComplete` será corrigida somente em branch separada do CTO, depois da sincronização da baseline. O protótipo interno usa um gerador. A duração de 20–30 min é hipótese a medir em partidas humanas, não promessa; a referência ampliada do GDD é 50–90 min e sessões acima de 2 h são alerta. Resolver a divergência com os dados das primeiras partidas. A ligação direta Gerador 1→Praça da anotação antiga não está confirmada pela planta nem aprovada; não a contar nem implementar. A única nova conexão aprovada é Praça–Plataforma. A [revisão de design](revisao-de-design.md) e as [ideias priorizadas](ideias-priorizadas.md) são insumos; o registro formal prevalece sobre propostas anteriores conflitantes.
