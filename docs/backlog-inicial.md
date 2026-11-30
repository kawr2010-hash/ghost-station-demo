# Backlog inicial — Ghost Station

Este backlog coordena a pré-produção sem autorizar mudanças de código. Repositório privado; baseline web jogável preservada. Escopo formal: protótipo interno com um gerador; futura Demo Steam com três geradores e fuga sudoeste. Não há build Steam confirmada nem migração de engine.

## M0 — Preparar revisão da baseline

| Tarefa | Entrega |
|---|---|
| M0-01 | Usar o smoke automatizado Chromium 151/WebGL2 (concluído) como evidência técnica; agendar/registrar playtest humano e teste em GPU física. |
| M0-02 | Documentar percurso automatizado e completar playtest humano sem alterar código; registrar save localStorage e limitações. |
| M0-03 | Reexecutar suíte até terminar sem `EMFILE`; `pnpm typecheck` isolado exit 0 e 28 testes aprovados, mas gate geral permanece aberto. |
| M0-04 | Comparar mapa atual com planta e marcar adjacências diferentes. |
| M0-05 | Marcar o blockout como não aprovado e validar/remover conexão Gerador 1→Praça. |

## M1 — Protótipo interno de 10–15 minutos

| Tarefa | Entrega |
|---|---|
| M1-01 | Definir e testar o ciclo interno de 10–15 min com um gerador, conforme escopo formal. |
| M1-02 | Testar ruído, investigação, visão, perseguição, repetição, busca e esconderijo na baseline. |
| M1-03 | Testar topologia, loops, distribuição de itens, ordem de objetivos e ausência de softlock. |
| M1-04 | Confirmar que o jogador entende objetivo, custo do ruído e saída sem instrução oral. |

## M2 — Gate de escopo e direção

| Tarefa | Entrega |
|---|---|
| M2-01 | Comparar resultados do playtest com o sistema de energia 0/3–3/3 e Eco adaptativa descritos no GDD. |
| M2-02 | Escopo já decidido: três geradores e fuga sudoeste na futura Demo Steam; validar topologia contra GDD/planta, sem reabrir a contagem sem nova decisão formal. |
| M2-03 | Aprovar ou redesenhar o blockout, com validação do conector G1→Praça. |
| M2-04 | Medir com humanos a duração do protótipo (10–15 min, 1 gerador) e da versão futura (3 geradores); comparar a hipótese 20–30 min com GDD 50–90 min e decidir duração por dados. |
| M2-05 | Só então decidir necessidades de implementação, engine e escopo técnico. |

## M3 — Se aprovado: preparar Demo pública Steam (20–30 min)

| Tarefa | Entrega |
|---|---|
| M3-01 | Preparar recorte futuro de três geradores com fuga sudoeste, rota alternativa e final claro; faixa 20–30 min permanece hipótese humana. |
| M3-02 | Validar pistas da Eco e acessibilidade: mono, captions, sinalização não dependente de cor/pan, flashes reduzidos. |
| M3-03 | Testar navegador/hardware suportado, estabilidade, saída, salvamento e compatibilidade da build escolhida. |
| M3-04 | Preparar checklist da Steam apenas após build candidata e revisão de publicação. |

## Regra de entrada

Toda tarefa nova precisa indicar hipótese, decisão que depende dela, teste de aceitação, impacto no mapa e risco de regressão. Não mudar código, expandir mapa ou anunciar lançamento enquanto M0–M2 estiverem abertos.
