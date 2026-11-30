# Baseline web jogável — Ghost Station

Esta pasta preserva em subdiretório separado o código-fonte da baseline web existente, construída com Three.js, TypeScript e Vite. Não é uma build Steam e não confirma publicação, migração de engine ou prontidão para release.

## Requisitos e execução local

Com Node.js e pnpm instalados, execute os comandos a partir desta pasta:

```sh
pnpm install
pnpm dev
```

Para verificações locais:

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm smoke
pnpm qa:deep
```

`pnpm typecheck` isolado passou com exit 0 e 28 testes foram aprovados; a suíte completa ainda termina com `EMFILE` nos watchers do preview, então o gate geral de QA permanece aberto.

## Playthrough automatizado reportado

Chromium 151 com WebGL2 ativo abriu título/objetivo; W moveu o personagem; o autopiloto percorreu três geradores, três consoles, perseguições e extração, chegando aos créditos em 5min55s de tempo de jogo. Ocorreram 6 mortes, 7 perseguições e 1 travamento breve, sem softlock ou botão desencravar. Sem erro fatal de JavaScript; um 403 externo do Amplitude não teve impacto. Em 800×450, SwiftShader ficou em aproximadamente 2,7 FPS por renderização de software, não medida de GPU física. Este resultado não mede clareza/duração humana ou desempenho em GPU física; veja [`../docs/playthrough-automatizado.md`](../docs/playthrough-automatizado.md).

## Escopo e diferenças conhecidas

A planta desenhada está preservada em `../reference/ghost-station-map-original.jpg`; o mapa da baseline atual ainda não segue essa topologia. Direção/Produção decidiu formalmente: protótipo interno de 10–15 minutos com um gerador; futura Demo Steam com três geradores e fuga sudoeste. A faixa de 20–30 minutos é hipótese a medir com participantes humanos e comparar com os 50–90 minutos do GDD. A baseline continua sendo uma cópia web de referência, não a implementação aprovada da Demo Steam.

Godot 4.7 aparece em material de planejamento, mas não há build jogável em Godot nem migração aprovada. Os arquivos-fonte foram preservados; `.env`, credenciais, dependências instaladas, dados locais e saídas de build não foram incluídos.
