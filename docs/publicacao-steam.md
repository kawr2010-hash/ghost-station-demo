# Preparação da Demo para Steam

Este é um checklist de coordenação, não uma garantia de aprovação ou data. A página e a build pública dependem do acesso e do fluxo real do Steamworks.

**Status:** a baseline atual é uma build web jogável; não há build Steam confirmada nem publicação aprovada. A decisão formal da futura Demo é três geradores e fuga sudoeste; o protótipo interno usa um gerador. 20–30 minutos é hipótese a medir em playtest humano e comparar com a referência de 50–90 minutos do GDD. O playthrough automatizado de 5min55s não valida duração humana nem prontidão Steam.

## Antes de montar a candidata

- [ ] Confirmar quem tem acesso Steamworks e quem pode publicar builds/página.
- [ ] Confirmar o produto/App ID, configuração da Demo e branch de teste conforme o fluxo disponível na conta.
- [ ] Escolher nome, descrição curta, descrição longa e lista de controles coerentes com o build.
- [ ] Preparar capturas reais da Demo, sem prometer mecânicas que não estão no recorte.
- [ ] Preparar key art/cápsulas e um trailer curto apenas se houver capacidade interna; não contratar produção por padrão.
- [ ] Verificar idioma de lançamento e consistência dos textos.
- [ ] Conferir se a página deixa claro que é uma Demo curta de terror/stealth e que a experiência termina após um objetivo.

## Antes de enviar a build

- [ ] Testar instalação limpa em Windows e executar sem editor/ferramentas de desenvolvimento.
- [ ] Conferir resolução 1080p no PC de referência, 60 FPS-alvo, áudio, pause, reinício e saída.
- [ ] Remover painel de debug, logs intrusivos e recursos não destinados ao jogador.
- [ ] Revisar prompts e mapa de controles: WASD/setas, Shift, Q, E, L/R, 1–5 e Esc; nenhum F/V/K/C.
- [ ] Confirmar que objetivo, consequências sonoras, estados da Eco e saída são legíveis sem guia externo.
- [ ] Passar 10 execuções de seed fixa, teste de resistência de 30 minutos e a verificação de ausência de softlock.
- [ ] Conferir que a captura, o trailer e o texto descrevem a mesma versão entregue.

## Gate de publicação

A produção só recomenda tornar a Demo pública depois de playtests humanos da versão de três geradores, duração/clareza avaliadas contra a hipótese de 20–30 minutos e o GDD, QA limpo, build candidata reproduzível e validação no fluxo Steamworks. A baseline web não é essa build. Revisão, configuração de conta e requisitos externos continuam dependências; não anunciar publicação nem compatibilidade sem evidência.
