# Baseline técnica e leitura da Eco

## Stack existente — preservar

A baseline informada pela equipe é **Three.js + TypeScript + Vite**, com Web Audio, movimento, colisão, navegação em grade/A*, missões/checkpoints, puzzles, iluminação/áudio e Eco. Não migrar para Godot nem criar um protótipo paralelo. Este documento registra contexto para planejamento; não é auditoria linha a linha nem autorização para alterar scripts.

O próximo trabalho é observar partidas humanas dentro dessa base, mantendo a pasta original intacta. A topologia atualmente mais longitudinal que a planta é uma diferença de escopo/design, não bug presumido. Qualquer modificação futura depende de decisão de escopo e verificação reproduzível.

### Verificação automatizada recebida

Em Chromium 151 com WebGL2 ativo, a build abriu; título e movimento W funcionaram, sem erro JavaScript fatal. O autopiloto chegou aos créditos em 5min55s após três geradores, três consolas, perseguições e extração: 6 mortes, 7 perseguições e um travamento breve; não houve softlock reportado nem uso de botão de desencravar. Uma chamada do Amplitude retornou 403 sem bloquear o jogo. Os ~2,7 FPS em 800×450 foram medidos em SwiftShader/software e não servem como benchmark de GPU física. Isso comprova percurso automatizado, não duração de primeira partida ou clareza para iniciantes.

## Diferença de design da IA a observar

| Aspecto | Baseline informada | Intenção do GDD | Tratamento agora |
|---|---|---|---|
| Percepção/decisão | Awareness visual e emboscada após três entradas na mesma zona em 45 s. | Confiança probabilística por setor, patamar de 85% e resfriamento de ~25 s sem estímulos. | Diferença de design para avaliar, não bug presumido nem correção autorizada. |
| Memória | Regra discreta e temporal por zona. | Acúmulo de confiança e antecipação de rota. | Observar se o jogador percebe causa/consequência e se a pressão é justa. |
| Extensão futura | Sistemas atuais já têm comportamento implementado. | Confiança pode direcionar investigação por setor. | Só considerar após evidência; sem teleporte, onisciência ou posição exata no HUD. |

A Eco deve agir como **predadora, não guia**. A leitura vem de som, movimento e consequências ambientais. Não exibir posição exata, estado interno ou barra numérica de probabilidade.

## Acessibilidade sem rastreamento

Captions podem identificar tipo/intensidade do evento (passos, ruído de busca, atividade que diminui), sem coordenadas nem um marcador de onde a Eco está. Incluir alternativa visual para sinais essenciais, mas preservar incerteza tática. Testar se quem não ouve o áudio consegue interpretar a situação sem receber posição/estado exatos.

## Controles a verificar

A configuração aprovada é WASD/setas; Shift; Q; E universal; L/R; 1–5; Esc. Excluir F/V/K/C de mapas, prompts e tutoriais. O update recente de controles afirma que foram removidos, mas relatórios antigos ainda os citam; auditar bindings/telas na baseline antes de afirmar que a atualização está completa.
