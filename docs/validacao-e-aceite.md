# Validação e critérios de aceite

## O que está sendo validado

O playthrough automatizado em Chromium 151/WebGL2 ativo já abriu e completou um percurso até os créditos. Agora é necessário comparar topologia baseline/GDD/planta e realizar playtest humano. O escopo está formalizado: protótipo interno de 10–15 minutos com um gerador; futura Demo Steam com três geradores e fuga sudoeste. Os 20–30 minutos são hipótese a medir com participantes e comparar por dados com os 50–90 minutos do GDD; acima de 2 horas é alerta do GDD.

## Estado atual — não é aprovação

`pnpm typecheck` isolado passou (exit 0), e 28 testes foram aprovados, mas a suíte termina com `EMFILE` nos watchers de preview, então o gate geral de QA continua aberto. Chromium 151/WebGL2 ativo completou três geradores, três consoles, perseguições e extração até os créditos em 5min55s; ocorreram 6 mortes, 7 perseguições e 1 travamento breve, sem softlock/desencravar e sem erro fatal de JS. O 403 externo do Amplitude não teve impacto. A 800×450, SwiftShader marcou ~2,7 FPS por software — não GPU física. É um percurso automatizado, não mede clareza/duração humana. Detalhes em [registro técnico](playthrough-automatizado.md).

Playtest humano, hardware/GPU física, leitor de tela e testes em Safari/iOS/Firefox continuam pendentes. O save da baseline é local via `localStorage`, sem sincronização.

## Gate de baseline

| Critério | Evidência necessária |
|---|---|
| Inicialização | Estação inicia em navegador com WebGL2 e logs/erros registrados. |
| Execução de testes | Suíte termina sem `EMFILE`; registrar `typecheck`, build, smoke e QA separadamente. |
| Mapa | Registrar topologia da build atual e diferenças frente à planta original. |
| Persistência | Confirmar save local e documentar ausência de sincronização entre dispositivos. |
| Ciclo | Jogar a baseline até um estado de conclusão ou limite claro; observar objetivo, IA, rota e saída sem coaching. |
| Propostas do GDD | Avaliar separadamente os testes de geradores/IA previstos em `plano-de-testes.md`; não chamá-los de recursos implementados. |

## Gate do protótipo interno (10–15 min)

Metas iniciais, não resultados: participantes identificam o objetivo e a saída; interpretam pelo menos duas famílias de pistas; distinguem investigação de ruído de perseguição após percepção real; percebem uma alternativa de rota; conseguem terminar ou explicar o próximo passo sem softlock. Este protótipo interno usa um gerador; a Demo futura foi formalmente definida com três.

## Gate para validar a futura Demo Steam (3 geradores)

Depois do protótipo, comparar baseline, GDD e planta, validar o recorte de três geradores com fuga sudoeste e medir a duração em teste humano. Comparar dados com a hipótese de 20–30 min e a referência GDD de 50–90 min para decidir a duração por evidência. Só considerar build candidata quando duração, controles, rota, final, áudio/acessibilidade e QA tiverem evidências completas. Não há aprovação de publicação ou build Steam hoje.

Ver [plano de testes](plano-de-testes.md), [duração](ritmo-e-duracao.md) e [estado da baseline](estado-da-baseline-web.md).
