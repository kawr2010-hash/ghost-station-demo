# Riscos e decisões em aberto

## Decisões e fatos atuais

| Tema | Estado atual |
|---|---|
| Baseline | WebGL existente em Three.js/TypeScript/Vite. Preservar; sem migração nem protótipo paralelo. A automação em Chromium 151/WebGL2 concluiu fluxo até créditos em 5min55s. |
| Protótipo interno | 10–15 min; um gerador é apenas candidato. Se terminar ali, rotular como teste interno/truncado. |
| Demo pública | Escopo criativo final: três geradores em ordem livre e fuga sudoeste via Sala de Espera após 3/3; Sistemas e três consoles opcionais. 20–30 min é hipótese para playtest, não compromisso; cronometrar partidas humanas antes do corte. |
| Fluxo atual | A baseline exige `systemsDistributionComplete`; discrepância de fluxo confirmada, não bug. CTO implementa só em branch após sincronização, testa fuga sem Sistemas/consoles e pede revisão antes de integrar; não alterar baseline nem publicar a branch corrente. |
| Automação | Build abriu no Chromium 151/WebGL2; título e W funcionaram sem erro JS fatal; autopiloto concluiu 3 geradores, 3 consolas, perseguições e extração; 6 mortes, 7 perseguições, 1 travamento breve; sem softlock reportado. 403 do Amplitude não bloqueou. |
| Performance | ~2,7 FPS a 800×450 com SwiftShader/software; não é benchmark de GPU física. Automação não prova duração/clareza humana. |
| Mapa | Planta/GDD = mapa-mestre; topologia implementada mais longitudinal difere e precisa de overlay do LD; diferença de design, não bug presumido. |
| Eco | Diferença de design atual vs GDD a avaliar, não bug presumido. Uma camada de confiança futura não foi aprovada. |
| QA | `pnpm typecheck` isolado retornou código 0. Suíte aprova 28 testes, mas `pnpm test && pnpm typecheck` para no watcher de preview por `EMFILE`, persistindo com uma worker e limite maior. QA parcial. |
| GitHub | Proprietário autorizou repositório público sem gastos após auditoria do snapshot/documentos e varredura de segredos. Confirmar sincronização no remoto antes de concluir; a origem não tem `.git` e permanece intacta. O host gratuito não garante permanência de seis meses. |
| Orçamento | Nenhuma despesa externa aprovada. |

## Riscos e mitigação

| Risco | Sinal de alerta | Mitigação / responsável |
|---|---|---|
| Duração humana maior que a hipótese | A automação de 5min55 é confundida com a duração de iniciante ou com a hipótese de 20–30 min. | Cronometrar as primeiras partidas humanas antes do corte; se longa, cortar primeiro corredores/conteúdo lateral, mantendo três geradores; EP + LD. |
| Um gerador interpretado como extração GDD | Conteúdo truncado é apresentado como conclusão completa do GDD. | Identificar como modo autônomo/truncado e explicar limite; LD + EP. |
| Três geradores tratados como compatíveis automaticamente com 20–30 min | Prazo/conteúdo prometidos sem percurso observado. | Validar ritmo após o gate e reestimar; não assumir duração comercial. |
| Planta confundida com mapa implementado | Corridors/rooms inexistentes entram no plano ou sala Sistemas vira requisito de extração. | Overlay de LD; checar rota no jogo; GDD não torna Sistemas obrigatório. |
| Correção futura contamina a baseline/publicação corrente | Mudança de fluxo é aplicada no snapshot ou integrada sem regressão. | CTO trabalha em branch após sincronização; testa fuga via Sala de Espera sem Sistemas/consoles, documenta regressão e aguarda revisão antes de integrar/publicar. |
| Diferença da Eco chamada de bug | Awareness + 3 entradas/45 s é substituída às cegas por 85%/25 s. | Comparar design no playtest; nenhuma correção automática. CTO + EP. |
| Eco vira guia ou marcador | HUD revela localização/estado exato. | Som/movimento e consequência; captions/visual acessível sem coordenadas. |
| Gate de QA bloqueado | `EMFILE` persiste no watcher de preview apesar de 28 testes aprovados. | Preservar os resultados separados, coletar logs/exit codes e corrigir/explicar antes da release; CTO + QA. |
| Baseline sem histórico original | A pasta-fonte não possui `.git`, então não há commit upstream a preservar. | Manter a origem intacta, rotular o snapshot como pré-revisão e conferir o commit criado no remoto autorizado para público após auditoria; não atribuir histórico que não existe. EP + CTO. |
| Controles/reportes discordantes | Documento antigo cita C/F/K, update posterior diz que foram removidos. | Auditoria de bindings e prompts na baseline; corrigir só após escopo consolidado. CTO + QA. |

## Sugestão futura, não aprovada

Depois de validar o ciclo, considerar uma camada de confiança por setor que influencie a investigação da Eco sem teleporte, onisciência ou posição exposta no HUD. Deve ser comparada com a regra existente por dados de playtest e adicionada ao backlog somente após decisão explícita. Captions, sinais visuais equivalentes e registro reproduzível são também itens para validar, não provas de que o sistema atual está errado.
