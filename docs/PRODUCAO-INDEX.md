# Índice do pacote de produção

## Decisão vigente

 A decisão formal registrada em [Gate de contagem dos geradores](GATE-CONTAGEM-GERADORES.md) prevalece sobre propostas antigas: a Demo pública terá **três geradores em alas distintas, em qualquer ordem, e fuga sudoeste via Sala de Espera após 3/3**. Sala dos Sistemas e três consoles são opcionais. O código atual exige `systemsDistributionComplete`; é discrepância de fluxo confirmada, não bug. O CTO corrigirá em branch separada somente após a baseline estar preservada e sincronizada. O protótipo interno de 10–15 minutos usa um gerador apenas como candidato. **20–30 minutos é uma hipótese para playtest humano**, não promessa; cronometrar as primeiras partidas antes de congelar o corte.

## Produção, escopo e validação

- [Plano de produção](plano-de-producao.md) — fases, sequência, dependências e gates.
- [Backlog inicial](backlog-inicial.md) — tarefas priorizadas e responsáveis.
- [Ordens de trabalho](ordens-de-trabalho.md) — entregas delegáveis por função.
- [Decisões e escopo](decisoes-e-escopo.md) — registro de limites e escolhas vigentes.
- [Riscos e decisões](riscos-e-decisoes.md) — riscos abertos e respostas.
- [Plano de testes](plano-de-testes.md) — casos e observações para validação.
- [Pacote de prova sonora](pacote-prova-sonora.md) — prova barata, anterior a assets/vozes finais, com critérios de ambiência, assinaturas da Eco, rádio, trem e captions.
- [Validação e aceite](validacao-e-aceite.md) — critérios de conclusão e distinção entre QA e playtest.
- [Publicação Steam](publicacao-steam.md) e [Demo Steam](DEMO-STEAM.md) — preparação de build e página.
- [Protótipo interno](PROTOTIPO-INTERNO.md) — fatia de 10–15 minutos para validar o ciclo.
- [Hospedagem pública](hospedagem-publica.md) — GitHub Pages sem custo para repositório público, limites, ausência de claim e ressalva dos seis meses.

## Design, mapa e referências

- [Design da Demo](design-da-demo.md) — objetivo, fluxo, escopo, controles e uso da planta.
- [Escopo e mapa](escopo-e-mapa.md) — recorte de conteúdo e relação com o mapa-mestre.
- [Planta-mestre](PLANTA-MESTRA.md) e [overlay editável das decisões da Demo](PLANTA-MESTRA.mmd). A [anotação antiga de blockout](PLANTA-MESTRA-BLOCKOUT-AMBIENTES.png) é proposta visual não aprovada; em particular, Gerador 1–Praça não está confirmado nem pode ser implementado. Só Praça–Plataforma é a nova conexão aprovada.
- [Direção canônica de terror, áudio e lore](direcao-terror-audio-lore.md) — guia vigente; a origem da Eco continua ambígua e exemplos de fala não são cânone.
- [Proposta suplementar de áudio e lore](PROPOSTA-AUDIO-LORE.md) — rascunho não canônico, subordinado ao guia vigente.
- [Revisão do Lead Game Designer](revisao-de-design.md) — última versão preservada byte a byte (SHA-256: `2a795ee7e199ba9009d54910521933c56d3a7979872d2039f912ff20b64b523e`). Separa o autopiloto histórico que chegou aos créditos, o reteste do harness com `E` (0/12 extrações) e a sessão de input manual parcial (CHEGADA concluída, rotina pendente, `E · Porta selada`, 0 mortes e 0 travamentos completos). O terminal inicial `arrival.exit → shift.terminal → apagão` deve ser esclarecido separadamente da extração; não presumir bug nem tratar como playtest humano. A revisão propõe melhorias de onboarding para validação em branch, sem afirmar implementação ou aprovação de escopo. Após 3/3 a fuga sudoeste via Sala de Espera não exige Sistemas/consoles. A discrepância `systemsDistributionComplete` será corrigida somente em branch separada e revisada antes de integração.
- [Relatório parcial do CTO](QA-CTO-sessao-parcial.md) — cópia do anexo com o endereço da build omitido por privacidade; caminhos de capturas temporárias são históricos e não são anexos incluídos.
- [Ideias priorizadas](ideias-priorizadas.md) — propostas para avaliação, não compromissos automáticos.
- [Propostas preexistentes do LD](../proposals/README.md) e [blockout proposto](blockout-proposto.md) — preservados como insumos; não substituem a decisão formal nem a revisão mais recente acima.
- Referências-fonte: [GDD](../reference/ghost-station-gdd.pdf) e [planta original](../reference/ghost-station-map-original.jpg).

Registros preexistentes do remoto: [playthrough automatizado](playthrough-automatizado.md), [estado de baseline-web](estado-da-baseline-web.md) e [ritmo/duração](ritmo-e-duracao.md). Trate-os como históricos quando divergirem dos registros atuais em [estado da baseline](ESTADO-BASELINE.md) e [gate de QA](GATE-CONTAGEM-GERADORES.md).

## Baseline e estado técnico

- [Inventário da baseline](inventario-baseline.md), [estado e lacunas](ESTADO-BASELINE.md), [arquitetura e Eco](arquitetura-e-eco.md).
- [Snapshot seletivo da baseline Three.js](../baseline/threejs-before-demo-review/SNAPSHOT.md) e [código-fonte copiado](../baseline/threejs-before-demo-review/).
- A pasta remota preexistente [`baseline-web/`](../baseline-web/) foi mantida; auditoria de conteúdo encontrou 81/108 arquivos da origem, 27 ausentes e diferenças em `README.md`/`.gitignore`. Ela não é o snapshot fiel auditado desta entrega nem a origem do workflow de publicação.
- [QA legado](../baseline/threejs-before-demo-review/docs/QA-Demo.md) é evidência histórica, não playtest humano nem aprovação de release. Suas capturas e dados auxiliares em `docs/qa/` foram deliberadamente excluídos do snapshot; por isso, links de imagem/dados internos desse relatório podem não abrir. A execução automatizada mais recente e os limites de desempenho estão registrados em `ESTADO-BASELINE.md` e `GATE-CONTAGEM-GERADORES.md`.

A pasta original da baseline foi mantida sem alterações. Nenhum documento afirma que haja build Steam pronta, duração humana validada ou teste em GPU física.
