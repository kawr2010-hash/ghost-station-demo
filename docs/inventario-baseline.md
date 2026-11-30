# Inventário da baseline — Ghost Station

## Pasta e preservação

A equipe apontou `/workspace/ghoststation_work/ghoststation` como baseline. A pasta foi inspecionada sem alterar arquivos. **Não existe `.git` nessa pasta**, portanto não há branch, histórico ou remote local a confirmar. A cópia seletiva está em [`../baseline/threejs-before-demo-review/`](../baseline/threejs-before-demo-review/), marcada como anterior à revisão da Demo; os 108 arquivos de origem correspondem aos 108 arquivos copiados, comparados por caminho e SHA-256, sem divergências. Dependências, exports gerados, QA auxiliar e metadados locais/segredos foram excluídos. O push será confirmado antes de declarar a sincronização remota concluída.

O `package.json` registra Three.js, `@dimforge/rapier3d-compat`, TypeScript, Vite, Vitest e Playwright. Scripts declarados incluem `pnpm test` (`vitest run`), `pnpm typecheck` (`tsc --noEmit`), `pnpm smoke`, `pnpm qa:deep` e simulações. O inventário aqui registra dados dos arquivos e informes da equipe; não certifica linha a linha nem altera a implementação.

## Escopo funcional informado

A baseline jogável é WebGL com Three.js, TypeScript e Vite; inclui Web Audio, movimento, colisão, grade A*, missões/checkpoints, puzzles, luz/áudio e Eco com estados patrol/investigate/chase/search e memória por setor. O fluxo amplo reportado inclui apagão/ventilação, três geradores, chave, três consolas e fuga. A decisão criativa final da Demo pública é três geradores em qualquer ordem e fuga sudoeste; um gerador é candidato apenas para o protótipo interno de 10–15 min.

A documentação do jogo descreve Entrada/Elevador, Segurança, Pátio dos Vagões, Energia, Ventilação e Sistemas. Isso difere da planta do GDD; a planta deve ser tratada como mapa-mestre e proposta de revisão, a ser sobreposta por LD ao mapa atual.

## GDD relevante para o gate

O GDD coloca os três geradores em alas distintas, permite ativá-los em qualquer ordem e libera a extração sudoeste pela Sala de Espera depois de todos. A Produção decidiu formalmente que a Sala dos Sistemas e os três consoles são opcionais; a condição atual `systemsDistributionComplete` é discrepância de fluxo a corrigir só em branch do CTO após sincronizar a baseline. Um cenário interno de um gerador pode isolar o ciclo; se terminar ali, deve ser identificado como modo truncado/autônomo e não como extração completa.

## Diferença da Eco para avaliação

Segundo a equipe, o comportamento atual inclui awareness visual e emboscada após três entradas na mesma zona em 45 s. O GDD descreve confiança probabilística por setor, patamar de 85% e resfriamento de aproximadamente 25 s sem estímulos. Registrar como diferença de design a avaliar em playtest — não bug presumido nem correção aprovada. Uma camada de confiança é apenas possibilidade futura, sem teleporte nem conhecimento perfeito.

## Estado de verificação

- **Percurso automatizado:** Chromium 151 com WebGL2 abriu a build; título e movimento W funcionaram, sem erro JavaScript fatal. Autopiloto passou por três geradores, três consolas, perseguições e extração até os créditos em **5min55s**: 6 mortes, 7 perseguições e 1 travamento breve. Não foi reportado softlock; não houve botão de desencravar. Uma chamada do Amplitude retornou 403 e não bloqueou o jogo.
- **Desempenho:** aproximadamente 2,7 FPS em 800×450 com SwiftShader/software. Isso não é benchmark de GPU física nem evidência de desempenho esperado em hardware real.
- **Limite de evidência:** o percurso automatizado não mede duração humana, clareza para iniciantes nem compreensão de pistas. Ainda não houve playtest humano; cronometrar primeiras partidas antes de congelar o corte de 20–30 min (hipótese frente aos 50–90 min do GDD).
- **`pnpm typecheck`:** execução isolada terminou com código 0.
- **Suíte:** 28 testes aprovados, mas `pnpm test && pnpm typecheck` para no watcher de preview por `EMFILE`, inclusive com uma worker e limite de arquivos aumentado; o typecheck isolado é resultado separado. QA segue parcial.
- Uma tentativa anterior em ambiente com `AllowWebgl2:false` não iniciou a estação; a execução posterior em Chromium 151 demonstrou que a limitação era específica daquele ambiente, não prova de falha da build.
- O reteste automatizado corrigido foi executado no clone isolado, mas não concluiu a missão: 0/12 extrações, seis marcos iniciais até `eco.discover`, bloqueio do harness em `hold:vent.crank`, 870 mortes, 0 eventos de travamento e 0 falhas de navegação. Não é medida de usabilidade; investigar input/alvo/hold e manter gate aberto. Não houve novo playtest humano e a implementação/baseline original não foram alteradas.

## GitHub

O proprietário autorizou tornar `https://github.com/kawr2010-hash/ghost-station-demo` público, sem gastos, após auditoria do snapshot, documentos e segredos. A visibilidade será alterada após confirmar o push; registrar a hora de confirmação da mudança e da publicação Pages. A pasta local da baseline não possui `.git` e permaneceu sem alterações; o snapshot não tem histórico original atribuível e deve permanecer marcado como pré-revisão da Demo.
