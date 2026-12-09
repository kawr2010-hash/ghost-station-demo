# Registro de decisão e gate de playtest

**Decisão formal da Direção e Produção:** a Demo Steam pública terá **três geradores em qualquer ordem e fuga sudoeste pela Sala de Espera após 3/3**. A **Sala dos Sistemas e os três consoles são opcionais**. O protótipo interno de 10–15 minutos usará **um gerador** como candidato. O código atual exige `systemsDistributionComplete`; isso é uma **discrepância de fluxo confirmada, não bug**. Após preservar/sincronizar a baseline, o CTO implementará a correção somente em branch separada, validará a fuga sem Sistemas/consoles, documentará testes/regressão e pedirá revisão antes de integrar. A baseline e publicação corrente não recebem essa mudança.

## Duração: divergência aberta para validação por dados

O alvo de **20–30 minutos** para a Demo é uma hipótese a medir em playtest humano, não um compromisso de duração. O GDD indica **50–90 minutos** para a experiência ampliada, com sessões acima de 2 horas como alerta. Essa divergência deve permanecer registrada e ser resolvida com dados das primeiras partidas humanas — não presumida como decidida por documentos antigos.

## Playthrough automatizado de gameplay

O relatório do CTO registra execução em **Chromium 151 com WebGL2 ativo**: o título/objetivo de elevador abriu, W moveu o personagem e não houve erro JavaScript fatal. Um **403 do Amplitude externo** não impediu o jogo. O autopiloto concluiu o fluxo atual em **5min55s de tempo de jogo**, passando pelos **3 geradores, 3 consoles, perseguição e extração**. Houve **6 mortes, 7 perseguições e um travamento breve**; não ocorreu softlock nem foi usada ação de desencravar (o registro anterior também informa que não havia botão para isso).

A execução foi a **800×450 com SwiftShader**, em torno de **2,7 FPS**. SwiftShader é renderização por software; esse número não mede desempenho em GPU física. O tempo de 5min55s é tempo da simulação automatizada, não duração humana. O resultado não comprova clareza para iniciantes nem prontidão de publicação. Reproduzir e investigar o travamento na regressão.

## Checks técnicos de build e suíte

`pnpm typecheck` terminou isoladamente com código 0. A suíte aprovou 28 testes, mas o processo terminou com `EMFILE` nos watchers do preview, então o gate técnico continua parcial/aberto. `pnpm build` passou em execução separada anterior; isso não é uma build Steam nem aprovação de release.

Uma avaliação anterior carregou o título mas não iniciou a estação porque o ambiente tinha `AllowWebgl2:false`; esse resultado foi inconclusivo, não prova falha da build. Não há build publicada ou pronta na Steam.

## Checagem interativa e QA isolado desta preparação

O CTO reportou resposta visível a **W/Shift+W, Q, L, R, E e Esc**, mas a checagem parou antes de concluir “Verificação de rotina” no posto. É um teste **parcial**, não um playthrough completo nem dado de duração humana. Os **4–6 FPS** informados são do ambiente de teste, não benchmark de hardware.

**Atualização de input manual automatizado (QA parcial):** CHEGADA foi concluída; a rotina não foi concluída e a extração não começou. Partindo do W4, `S` por 3 s e depois 5 s reproduziu o aviso de posição presa junto à barreira da Entrada; Esc e o clique em “Desencravar” recuperaram a sessão sem congelamento completo. Na aproximação posterior, o prompt permaneceu “E · Porta selada” e não havia terminal visível/interagível para testar E por 6 s. Foram registradas **0 mortes e 0 travamentos completos**. A sessão não é playtest humano. A porta selada é um ponto de fluxo a esclarecer, não bug presumido: investigar o passo inicial `arrival.exit → shift.terminal → apagão` separadamente da extração pós-geradores. Ver [relatório parcial](QA-CTO-sessao-parcial.md). A baseline não foi alterada.

Na cópia isolada: `pnpm smoke` passou; o QA profundo informou “All checks passed”; reachability passou **136/136**. O navgrid padrão mostrou **25/29**, com três consoles e uma nota atrás da porta da Sala dos Sistemas fechada. O resultado **29/29 com `--doors open` é apenas diagnóstico de conectividade artificial**; não valida a rota normal nem o fluxo de progressão. A porta fechada não prova mapa desconectado. A Produção agora fechou a decisão de fluxo: Sistemas/consoles são opcionais; testar a fuga normal depois da correção em branch.

A primeira bateria de 12 execuções registrou **0/12** no objetivo do posto porque o bot mantinha `KeyF` enquanto a build mapeia a interação para `KeyE`; esse resultado não é indicador de usabilidade. Na repetição corrigida, feita apenas no clone isolado e usando `E`, o harness terminou **0/12 extrações**: todas as 12 execuções registraram os seis marcos iniciais até `eco.discover`, ficaram em `hold:vent.crank` e não chegaram aos geradores, consoles ou créditos. Houve **870 mortes**, **0 eventos de travamento** e **0 falhas de navegação** reportados. A automação ainda não representa evidência de usabilidade nem permite concluir que um jogador humano não avança; o resultado exige diagnóstico do harness e teste interativo/humano. **Gate permanece aberto.**

## Validação humana ainda pendente

Fazer playtests sem explicação externa para medir tempo real, entendimento do objetivo e das pistas da Eco, escolhas de rota, mortes, travamentos e conclusão. Os dados humanos — não o autopiloto — devem avaliar a hipótese de 20–30 minutos contra a referência de 50–90 minutos do GDD.

## Gates restantes

1. Fazer playtests humanos sem explicação externa, medindo tempo real, entendimento do objetivo e das pistas da Eco, escolhas de rota, mortes, travamentos e conclusão. Usar esses dados para avaliar a hipótese de 20–30 minutos diante da faixa de 50–90 minutos do GDD; isso não reabre automaticamente a contagem formal de geradores.
2. Comparar a topologia e o fluxo da baseline com o GDD original e a planta original. A Demo já está definida com três geradores; a comparação valida a implementação, a rota e a extração, não reabre a decisão formal sem nova decisão da Direção/Produção.
3. Não contar nem implementar a ligação direta **Gerador 1→Praça** da anotação antiga: a planta original não a confirma e ela não está aprovada. Só nova evidência visual clara e aprovação explícita poderiam reabrir essa hipótese; por ora, a única nova conexão aprovada é Praça–Plataforma.
4. Reproduzir e investigar a ocorrência automatizada de personagem travado; confirmar colisões, pathfinding, retorno e recuperação. Antes da Demo, exigir zero softlocks reproduzíveis e 100% dos bugs bloqueadores/altos corrigidos.
5. Só então revisar a duração, o recorte jogável e os textos de publicação. A publicação depende de build candidata, QA e fluxo Steamworks; nenhum build Steam está pronto ou enviado.

## Regras de escopo que continuam valendo

- No jogo completo, os três geradores ficam em extremidades distintas, podem ser ativados em qualquer ordem e contam uma vez cada; a progressão 0/3–3/3 restaura energia e libera a saída sudoeste.
- A Demo pública também usa três geradores e a saída sudoeste, conforme a decisão formal. O protótipo interno de 10–15 minutos testa somente um.
- Após 3/3 geradores, validar a fuga sudoeste pela Sala de Espera sem entrar na Sala dos Sistemas nem usar os três consoles; ambos são opcionais. A exigência atual de `systemsDistributionComplete` é discrepância de fluxo a corrigir apenas em branch futura, nunca no snapshot/pacote de publicação corrente.
- Um objetivo opcional sem carga não pode tornar a conclusão impossível. O GDD não confirma consumo de energia pela lanterna ou rádio.
- Os controles canônicos continuam WASD/setas, Shift, Q, E universal, L/R, 1–5 e Esc; F/V/K/C não entram nos prompts.

## Fontes internas

A [revisão de design](revisao-de-design.md) e as [ideias priorizadas](ideias-priorizadas.md) são insumos do Lead Game Designer, não cortes aprovados por si sós. Este registro formal de Direção e Produção prevalece sobre propostas anteriores conflitantes. Consulte também o [estado da baseline](ESTADO-BASELINE.md), o [roteiro da Demo](DEMO-STEAM.md), a [planta-mestre](PLANTA-MESTRA.md) e os [critérios de validação](validacao-e-aceite.md).
