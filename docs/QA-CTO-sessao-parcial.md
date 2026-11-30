# Ghost Station — registro de QA manual

> Cópia do relatório do CTO, com o endereço do jogo omitido para preservar a entrega privada. Os caminhos de captura `/tmp/` são referências locais históricas, não anexos incluídos no repositório.

**Estado: em andamento.** Este arquivo fica fora da baseline e será completado após a tentativa jogada e a cópia de trabalho isolada.

## Build e condições

- Build pública preexistente observada: endereço omitido neste documento público; informar apenas em mensagem privada.
- Sessão: controle manual automatizado — teclado/mouse normais enviados ao Chromium; não é playtest humano e não é o harness de autopilot.
- WebGL2: ativo no Chromium local (`WebKit WebGL`), com renderização por software/llvmpipe. Taxa observada anteriormente: cerca de 4–8 FPS; não representa desempenho em GPU física.
- A build pública não foi modificada nem republicada. A árvore original `/workspace/ghoststation_work/ghoststation` permanece sem alterações. Não tocar em `/workspace/ghost-station-demo`, que está sincronizando.

## Sessão jogada — ainda parcial

- **Progresso:** objetivo `A CHEGADA` concluído ao pressionar E para sair do elevador. O objetivo atual, **“Concluir a verificação de rotina no teu posto”**, ainda está pendente.
- **Rota observada:** saída do elevador; avanço pelo corredor escuro; prompt visual de armário W4 (“F Verificar armário”); exploração manual e recuos/reorientações para localizar o terminal. O terminal ainda não foi encontrado nem concluído.
- **Último estado observado:** aproximadamente 11:35 no relógio do jogo; HUD com oxigênio e ventilação em 100%, sem inventário de radinhos. Sem morte registrada.
- **Mortes:** 0 até agora.
- **Travamentos:** nenhum congelamento total observado nesta sessão; o jogo continua respondendo. Baixo FPS de software limita avaliação de desempenho e pode tornar a navegação lenta.
- **Extração:** não iniciada; nenhum painel de saída usado.
- **Entrada/teclas:** E completou a saída do elevador. No armário, o texto do DOM incluiu conteúdo de verificação, mas a captura visual permaneceu no corredor com “F Verificar armário”; portanto, a ação E nesse armário não conta como sucesso visual confirmado. Registrar como inconclusiva/sem resposta visível. A discrepância de UI/inputs deve permanecer separada: prompt mostra F, mas a produção reporta E como interação funcional.
- **Outros sintomas de rede:** início da sessão exibiu erros HTTP 403/400 e falha de configuração remota do Amplitude; sem erro JavaScript de runtime reportado.

## Pistas de navegação e evidência estática (sem edição)

- `docs/unity/04-roteiro-e-conteudo.md`, linhas 47–54: roteiro coloca o terminal do posto na Entrada, à esquerda, e pede manter E por 6 segundos; depois o apagão começa.
- `src/game/level.ts`, linhas 275–277 e 447–450: mesa/terminal perto de `x=-6.2, z≈20.9`; elevador em `x=0, z=26.4`; raio de interação do terminal 2.4.
- `src/game/game.ts`, linhas 791–802: completar o hold no terminal conclui `shift.terminal` e dispara o apagão.
- Saída da proposta nova: após três geradores, liberar fuga sudoeste pela Sala de Espera; Sala dos Sistemas e consoles ficam opcionais até aprovação explícita. Esta mudança está autorizada para uma cópia isolada somente após o teste jogado; nada foi alterado ainda.
- A build atual exige a conclusão dos três consoles de Sistemas: `systemsDistributionComplete()` em `src/game/progression.ts:14–16`; `updateChase()` em `src/game/game.ts:872–894` e `useExitPanel()` em `src/game/game.ts:926–937` são condicionados por isso. O mapa também marca o painel de saída disponível somente após a distribuição (`game.ts:636–637`).

## Restrições de execução

- Após concluir ou encerrar a tentativa de sessão manual, aplicar mudanças somente numa cópia isolada de `/workspace/ghoststation_work/ghoststation`.
- Preservar a origem e a publicação existente; não editar nem publicar nova revisão. Não usar a árvore sincronizada `/workspace/ghost-station-demo`.
- Mudanças previstas na cópia isolada: controles/prompts para WASD/setas, Shift, Q, E universal, L/R, 1–5 e Esc; remover F/V/K/C do mapa e prompts principais; ajustar a regra de fuga conforme proposta aprovada.
- Depois: rodar `pnpm typecheck` e testes relevantes, listar arquivos alterados e requisitos de publicação sem publicar.

## Atualização da tentativa manual — observações e reprodução pendente

Após a navegação exploratória, a sessão voltou ao hall do elevador e permaneceu ativa. O HUD passou por 23:57 e chegou a 06:00; missão de rotina ainda pendente, oxigênio/ventilação em 100%, nenhuma morte e nenhuma extração. A captura `/tmp/gs-manual-entry-crossing.png` mostra o portal listrado amarelo/preto no hall; `/tmp/gs-manual-turn-wall3.png` mostra o hall novamente, com a missão ainda pendente. Essa run continua classificada como entrada manual automatizada, não como playtest humano.

A reprodução parcial do bloqueio ocorreu com as seguintes entradas: após voltar pelo hall, `S` por 3 s deixou a vista no corredor/hall junto ao prompt “F Verificar armário” (`/tmp/gs-manual-back-entry2.png`, relógio do jogo por volta de 16:13); manter `S` por mais 5 s deixou visível “PRESO? USE ESC → DESENCRAVAR” junto ao prompt do armário (`/tmp/gs-manual-return-terminal1.png`, por volta de 17:39). A captura mostra corredor estreito, porta/armário lateral à esquerda e passagem escura à frente; não houve congelamento total do navegador. A missão continuou pendente.

Na recuperação, `Escape` abriu a pausa, mas K e um clique direto não ativaram a ação. `Tab` destacou “Desencravar” e `Enter` acionou-a: o status voltou ao jogo com “POSIÇÃO CORRIGIDA” (`/tmp/gs-manual-unstuck4.png`). Isso é recuperação funcional do bloqueio de posição; não houve morte. Houve nova resposta HTTP 400 no console, sem erro JavaScript de runtime. Depois de recuperar, a sessão seguiu ativa e voltou ao hall.

**Ainda a reproduzir conforme orientação da direção:** retornar ao W4, capturar posição/prompt antes da ação, testar E mesmo com o prompt visual F, e então retomar o mesmo movimento até observar se o bloqueio aparece novamente. Se a sessão recuperar, continuar rumo ao terminal em `z≈20,9`, manter E por 6 s com o terminal visível e registrar o resultado. Nada foi editado na baseline ou publicado.

### Correção de identificação — painel de verificação aberto com E

A captura `/tmp/gs-manual-w4-before-e.png` registra a posição e o prompt visual `F Verificar armário` antes da ação. Pressionar `E` abriu o painel de verificação; a captura `/tmp/gs-manual-w4-after-e.png` mostra explicitamente **“VERIFICAÇÃO · ARMÁRIO W2 · ENTRADA”**, com botão `ENTRAR (F)`. Portanto, esta reprodução confirma que E abre o painel apesar do prompt F, mas o objeto encontrado é W2, não W4. A reprodução pedida especificamente no W4 e a verificação do hold E no terminal ainda estão pendentes. Não contar esse painel como conclusão do objetivo de rotina.

### Run reiniciada — confirmação do W4 e do controle E

A run anterior foi reiniciada pelo botão interno “Reiniciar Demo” (sem efeito fora do jogo). Na run atual, `E` concluiu “A CHEGADA”; depois, `W` por 3 s e mais 2 s levou pelo corredor principal ao prompt visual `F Verificar armário` (`/tmp/gs-manual-direct-w4-w2more.png`, relógio 05:15). Pressionar `E` abriu o painel cujo título confirma **“VERIFICAÇÃO · ARMÁRIO W4 · CORREDOR”** (`/tmp/gs-manual-w4-panel-open.png`, 06:43), embora o prompt visual continue F. Assim, E foi confirmado no W4 e abriu a verificação; a tarefa de rotina do posto segue pendente. Nenhuma morte ou extração. O painel mostra “ENTRAR (F)” como próximo passo — controle divergente a registrar, não foi acionado.

A nova sequência para reproduzir o bloqueio físico no W4 ainda está em andamento; usar a cena de jogo com prompt F, registrar as teclas e confirmar se o aviso de desencravar aparece. Após isso, tentar o terminal do posto mantendo E por 6 s.

### Reprodução do bloqueio partindo do W4

A captura de posição anterior (`/tmp/gs-manual-w4-pre-freeze-clear.png`, relógio 09:07) mostra a personagem no corredor, prompt `F Verificar armário`, câmera elevada e a passagem escura à frente. A partir dessa posição em W4, segurei `S` por 3 s (`/tmp/gs-manual-w4-after-s3.png`, 09:52); não surgiu aviso de bloqueio. Mantive `S` por mais 5 s (`/tmp/gs-manual-w4-after-s8.png`, 10:35), após o que surgiu **“PRESO? USE ESC → DESENCRAVAR”**. A imagem mostra a personagem junto à barreira listrada amarelo/preto; a cena continuou renderizando e o estado ainda respondia, portanto não foi congelamento completo do navegador. O bloqueio foi reproduzido partindo do W4, mas manifestou-se ao recuar até a barreira da Entrada, não junto ao armário. Nenhuma morte, rotina e extração pendentes; HUD de oxigênio/ventilação permaneceu em 100%.

**Recuperação a registrar:** executar Escape → Desencravar, confirmar o retorno ao jogo, e depois avançar até o terminal do posto para manter E por 6 s.

### Recuperação após o aviso

`Escape` abriu a pausa; o menu listou `CONTINUAR` e `DESENCRAVAR (K)`. Nesta tentativa, `Tab` seguido de `Enter` não ativou Desencravar (a opção Continuar permaneceu realçada); clicar no botão `DESENCRAVAR` ativou a função e o jogo retornou com a mensagem **“POSIÇÃO CORRIGIDA”** (`/tmp/gs-manual-w4-unstuck-click.png`). A run não foi reiniciada e não houve morte. A captura após a correção ainda mostra a personagem muito próxima da barreira listrada, então a posição visual não comprova que tenha sido movida para longe; o HUD e os controles voltaram a responder.


## Encerramento desta tentativa — QA parcial

- **Resultado:** tentativa encerrada sem concluir a verificação de rotina. A CHEGADA foi concluída; “Concluir a verificação de rotina no teu posto” permanece pendente.
- **Após recuperação:** prossegui com movimentos manuais de contorno (`A` 1 s, `D` 1 s e `S` 1,5 s, além de avanços anteriores com `S`). O prompt continuou **“E · Porta selada”**; o terminal não ficou visível/interagível. Por isso, não mantive E por 6 s: não havia prompt ou confirmação visual do terminal, e não há conclusão a reportar.
- **Bloqueio:** aviso “PRESO? USE ESC → DESENCRAVAR” reproduzido partindo do W4, junto à barreira da Entrada. Esc abriu a pausa; o botão Desencravar, clicado diretamente, devolveu a run ao jogo com “POSIÇÃO CORRIGIDA”. O Tab/Enter desta recuperação não acionou o botão. A cena continuou renderizando; foi bloqueio de movimento/posição, não congelamento total.
- **Mortes:** 0. **Travamentos completos:** 0 observados nesta tentativa; houve o bloqueio reproduzido acima. **Extração:** não iniciada. **Rotina:** pendente. HUD observado após a recuperação com oxigênio e ventilação a 100%; último estado do jogo por volta de 05:04.
- **Classificação e limite:** input manual automatizado de teclado/mouse em Chromium, não playtest humano nem autopilot. WebGL2 por software/llvmpipe (aprox. 4–8 FPS) limita a avaliação de desempenho.
- **Evidência final:** `/tmp/gs-manual-terminal-route-s15.png` mostra a área após a aproximação; o status do DOM manteve “E · Porta selada”. Evidências anteriores do W4, recuperação e aviso de bloqueio estão listadas acima.
- **Código e publicação:** nenhuma alteração de código, cópia ou publicação foi feita nesta etapa; a baseline e a build pública existente foram preservadas. A sessão de QA parcial está fechada. Aguardar confirmação da Produção de que o snapshot completo e a auditoria da baseline terminaram; só então retomar mudanças numa cópia/branch isolada. Nenhum `pnpm typecheck` foi rodado, pois não houve alteração de código.
