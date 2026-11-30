# Decisões e questões abertas — Ghost Station

## Decisões atuais

- Repositório GitHub **privado** durante o desenvolvimento; build/código web existente é preservado como baseline em `baseline-web/`.
- Preservar a baseline sem alteração de código nesta etapa. Um playthrough automatizado com Chromium 151/WebGL2 ativo já chegou aos créditos; comparação espacial com o GDD/planta e playtest humano continuam necessários.
- O alvo de validação inicial é um protótipo interno de **10–15 minutos**. Um gerador é apenas candidato para esse protótipo.
- Decisão formal de Direção/Produção: a futura Demo pública terá **três geradores e fuga pelo sudoeste**. A faixa de **20–30 minutos é hipótese a medir em playtest humano**, não tempo validado. Não há build Steam confirmada.
- A planta desenhada é alvo de revisão de Level Design e mapa-mestre, não a topologia da build web atual.
- A Eco deve ser adaptativa e legível, mas predadora, não guia. O jogador deduz intenção por pistas de som, movimento e ritmo; sem barra de confiança, setas, marcador de posição ou alertas persistentes de estado oculto.
- Controles canônicos: WASD/setas, Shift, Q, E, L/R, 1–5 e Esc. Excluir F/V/K/C do mapa de controles, prompts e “Como Jogar”.
- O sistema de energia do GDD é progressão da estação por três geradores, em qualquer ordem, estado 0/3–3/3, cada um conta uma vez, e 3/3 libera a saída sudoeste. Não é bateria consumível; a Sala dos Sistemas não é pré-requisito de fuga no GDD.
- A revisão do Lead mantém três geradores como intenção do jogo completo/mapa-mestre. Escopos anteriores propunham um para a Demo pública; essa alternativa foi substituída pela decisão formal de três. Os anexos do Lead seguem como propostas e não aprovam outros cortes.

## Questões abertas — não decidir sem teste

1. O playtest humano confirma clareza do ciclo e qual duração emerge para a Demo de três geradores? Medir a hipótese de 20–30 min e compará-la com os 50–90 min do GDD; ajustar a duração por evidência, sem reabrir a decisão de três geradores sem nova decisão formal.
2. O conector direto Gerador 1→Praça do blockout é válido? Ele não aparece na planta original; validar em greybox antes de aprovar a rota.
3. Qual parte da topologia será recortada para a Demo, mantendo loops/alternativas sem prometer a planta completa como conteúdo jogável?
4. Quanto da Eco adaptativa do GDD entra na Demo? O gap com o comportamento atual é uma diferença de design, não bug automaticamente.
5. Como os dados de playtest humano conciliam o protótipo de 10–15 min, a hipótese da Demo de 20–30 min e a referência do GDD de 50–90 min? Acima de 2 h permanece alerta do GDD.
6. Qual hardware real servirá para medir desempenho e quais plataformas/browser adicionais serão testados?

## Estado de validação

`pnpm typecheck` isolado passou (exit 0), e 28 testes foram aprovados; a suíte termina com `EMFILE` nos watchers de preview, portanto o gate geral de QA continua aberto. No playthrough automatizado Chromium 151/WebGL2, o autopiloto percorreu três geradores, três consoles, perseguições e extração e chegou aos créditos em 5min55s de tempo de jogo. Houve 6 mortes, 7 perseguições e 1 travamento breve, sem softlock ou botão desencravar; não houve erro fatal de JS. O 403 externo do Amplitude não teve impacto. A 800×450, SwiftShader ficou em ~2,7 FPS por ser renderização de software, não medida de GPU física. Isso não valida clareza ou duração humana; playtest humano, GPU física e comparação baseline/GDD/planta seguem pendentes.

Leitor de tela, hardware real e Safari/iOS/Firefox também estão pendentes. O save da baseline é local (`localStorage`), sem sincronização. Um dossiê de Godot 4.7 não contém build jogável e não representa migração aprovada.

## Ideias para avaliação, não compromissos de implementação

Priorizar durante a revisão: sinais consistentes de aproximação/investigação/perseguição/resfriamento; áudio crítico mais claro que música e legível em mono; captions e equivalentes visuais por textura/pose/direção; reduzir flashes; pistas ambientais diegéticas; rota alternativa com risco e benefício legíveis; e testes de itemização/conectividade antes de expandir mapa. Nenhum item vira recurso confirmado sem implementação e QA.
