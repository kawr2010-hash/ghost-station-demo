# Publicação da Demo na Steam — checklist condicional

O recorte criativo está definido: **três geradores em ordem livre e fuga sudoeste após todos**. Um gerador é apenas candidato do protótipo interno de 10–15 min. A hipótese de 20–30 min não é compromisso: o GDD descreve 50–90 min e as primeiras partidas humanas ainda precisam ser cronometradas antes do corte final.

## Antes de decidir a versão pública

- [ ] Inventariar a baseline Three.js/TypeScript/Vite sem modificar implementação.
- [ ] Comparar mapa implementado com GDD/planta por overlay do LD.
- [ ] Validar o protótipo interno de 10–15 min; se usar um gerador, rotulá-lo como teste interno/autônomo, não como Demo pública nem extração completa GDD.
- [ ] Fazer overlay do código com GDD/planta e validar os três geradores em alas distintas, ordem livre e fuga sudoeste via Sala de Espera após todos; provar que Sala dos Sistemas e os três consoles são opcionais. A exigência atual `systemsDistributionComplete` é discrepância confirmada, corrigida somente em branch do CTO após sincronizar a baseline e revisada antes de integrar.
- [ ] Cronometrar as primeiras partidas humanas antes do scope lock: 4/5 concluem sem explicação, entendem pista confiável e zero softlocks observados, registrando limitações da amostra.
- [ ] Usar o playtest para avaliar a hipótese de 20–30 min contra o intervalo de 50–90 min do GDD. Se longa, cortar primeiro corredores/conteúdo lateral, mantendo os três objetivos.
- [ ] Se as pistas forem confusas, priorizar áudio/onboarding antes de considerar mostrar estado da Eco no HUD.
- [ ] Atualizar em conjunto documentos de escopo, plano, riscos, validação e materiais da loja após o playtest, mantendo mensagem e evidência coerentes.

## Antes de enviar uma candidata

- [ ] Confirmar responsável Steamworks, produto/App ID e fluxo de teste.
- [ ] Definir formato de build pública depois da decisão de tecnologia e garantir que o código foi versionado por um processo aprovado.
- [ ] Fechar QA: `pnpm typecheck` isolado terminou com código 0; a suíte aprova 28 testes, mas `pnpm test && pnpm typecheck` para no watcher do preview com `EMFILE`, inclusive com uma worker/limite de arquivos maior.
- [ ] Distinguir a automação já concluída de playtest/performance: Chromium 151 com WebGL2 percorreu o fluxo até os créditos em 5min55s (6 mortes, 7 perseguições, 1 travamento breve; sem softlock reportado). ~2,7 FPS a 800×450 foram com SwiftShader/software, não GPU física; tempo e clareza humanos ainda não medidos.
- [ ] Revisar controles e prompts: WASD/setas, Shift, Q, E, L/R, 1–5 e Esc; sem F/V/K/C.
- [ ] Confirmar captions e alternativas visuais acessíveis sem mostrar posição/estado exato da Eco.
- [ ] Garantir que texto, capturas e trailer correspondem à versão e à condição de extração entregues.

## Avaliar a hipótese de sucesso

Antes de publicar, combinar indicadores disponíveis: conclusão, duração, compreensão de pistas, feedback voluntário, bugs e interesse na página (como wishlists, se houver essa leitura). Não interpretar amostra pequena como prova de sucesso comercial nem prometer vendas. Não instalar telemetria externa sem decisão de privacidade e escopo.
