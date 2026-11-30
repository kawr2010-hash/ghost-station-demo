# Riscos e decisões — Ghost Station

## Decisões vigentes

| Tema | Estado atual |
|---|---|
| Privacidade | Repositório privado durante o desenvolvimento. |
| Baseline | Build web jogável Three.js/TypeScript/Vite; source preservada em `baseline-web/`; save local em `localStorage`. |
| Código | Preservar sem alterações nesta etapa; comparação com GDD/planta e playtest humano ainda pendentes. |
| Duração | Protótipo interno: 10–15 min, um gerador. Demo futura: três geradores e fuga sudoeste. 20–30 min é hipótese a medir; confrontar com GDD 50–90 min por dados; acima de 2 h é alerta do GDD. |
| Geradores | Decisão formal: um no protótipo interno; três na futura Demo Steam, em qualquer ordem, com saída sudoeste. |
| Planta | Mapa atual não segue a planta. Blockout é não aprovado; G1→Praça é conector hipotético a validar. |
| Engine | Nenhuma migração. Godot 4.7 aparece em planejamento, mas sem build jogável. |
| Steam | Não há build Steam confirmada nem aprovação/publicação. |

## Riscos e mitigação

| Risco | Mitigação |
|---|---|
| A duração da Demo de três geradores diverge da hipótese | Medir tempos em playtest humano e comparar a distribuição com a hipótese 20–30 min e a referência 50–90 min do GDD; propor ajuste por dados. |
| Blockout cria conexão não suportada | Validar G1→Praça em greybox; remover ou redesenhar se a planta não sustentar. |
| Playthrough automatizado não representa experiência humana ou GPU real | Chromium 151/WebGL2 chegou aos créditos em 5min55s (3 geradores, 3 consoles, perseguições/extração), com 6 mortes, 7 perseguições e 1 travamento breve; 800×450 SwiftShader ~2,7 FPS (software). Medir clareza/duração com pessoas e FPS em GPU física. |
| QA não termina limpa | `pnpm typecheck` isolado exit 0; 28 testes aprovados, mas suíte termina em `EMFILE` nos watchers do preview. Resolver e repetir; não declarar gate aprovado com erro. |
| IA atual difere do GDD | Separar awareness/behavior atual das propostas; avaliar escopo após playtest, sem classificar gap como bug automaticamente. |
| Demo curta conflita com duração do GDD | Tratar 10–15, 20–30 e 50–90 min como alvos de escopos distintos; medir sem misturá-los. |
| A Eco vira guia ou injusta | Sem setas/posições/barras; ensinar por som, movimento e ritmo; testar reação, investigação e resfriamento. |
| Acessibilidade não é testada | Validar mono, captions, alternativas visuais, flash reduzido; registrar leitor de tela e hardware/browser como pendências. |
| Save é interpretado como sincronizado | Informar que `localStorage` é local e não sincroniza entre dispositivos. |

## Ideias de baixo risco para testar

Sinais ambientais diegéticos; mixagem em que SFX críticos têm prioridade sobre música; captions e pistas visuais redundantes por textura/pose/direção; rota alternativa com troca clara entre exposição e cobertura; e painel interno de QA para repetir seeds sem expor probabilidades na interface. São propostas, não recursos confirmados.
