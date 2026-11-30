# Ghost Station — revisão de design

## Recomendação em uma frase

**Aprovar a direção da demo, mas não congelar o mapa nem publicar a build atual como representação final do conceito.** A ideia da Eco adaptativa é forte e diferenciadora; a planta enviada e o mapa do protótipo atual ainda descrevem experiências espaciais diferentes.

## O que já funciona como identidade

O núcleo é fácil de explicar e tem apelo: uma estação escura, poucos recursos, uma criatura que aprende rotas repetidas e um jogador que precisa pensar dois passos à frente. A tensão vem da leitura de sinais, do relógio e da escolha entre atravessar, contornar, distrair ou esperar — não apenas de sustos e reflexos.

O melhor material de apresentação é a regra “três passagens ensinam a Eco; a quarta pode virar interceptação”. Ela é concreta, fácil de mostrar em vídeo curto e abre espaço para histórias espontâneas dos jogadores.

## Divergência principal: planta e demo atual

A planta recebida organiza a estação em torno de uma **Plataforma dos Trens** ampla, com um miolo de Praça de Alimentação e lojas, três geradores nas extremidades, uma ala leste de Segurança/Ventilação/Armazém, e uma saída no sudoeste passando pela Sala de Espera. A Sala de Serviço 1 fica no sul e funciona como origem.

Já `src/game/level.ts` implementa outra topologia: Entrada/Elevador, um corredor longitudinal, Segurança a leste, Pátio dos Vagões a oeste, Ventilação, sala de Energia e Sala dos Sistemas no extremo norte. A demo atual também termina após geradores, três consolas, perseguição e sequência de saída. Várias dessas salas podem coexistir com a planta, mas a malha e os marcos atuais não reproduzem o desenho enviado.

**Estas são diferenças entre a intenção de design e a implementação, não bugs presumidos.** A baseline Three.js/Vite deve permanecer intacta enquanto o time prepara a próxima versão.

| Elemento | Planta/GDD e orientação do grupo | Demo atual (`src/game/level.ts`, `missions.ts`, `game.ts`) |
|---|---|---|
| Origem | Sala de Serviço 1, sul/centro | Spawn no Elevador/Entrada ao sul; não há sala de Serviço 1 nomeada como origem. |
| Gerador 1 | Sudeste, junto à Sala de Som | `genA` fica na Sala de Energia, no nordeste; exige fusível e chave inglesa. |
| Gerador 2 | Noroeste, junto à Plataforma dos Trens | `genB` fica no Pátio dos Vagões, setor oeste; a área de trem existe, mas sua ligação e posição não replicam a planta. |
| Gerador 3 | Sudoeste, perto da saída | `genC` fica na Ventilação, no oeste/centro. |
| Malha | Praça, Bilheteria, lojas, Sala de Espera, Som, Servidores e Armazém conectam alas e alternativas | O código usa Entrada, corredor longitudinal, Segurança, Pátio, Ventilação, Energia e Sistemas; vários nós da planta não existem como salas jogáveis explícitas. |
| Ordem | Três objetivos em alas distintas, sem ordem obrigatória | A lista da missão mostra A/B/C, mas o estado de missão aceita objetivos separados. Confirmar em playtest a liberdade percebida e o efeito da exigência extra de ferramenta em `genA`. |
| Extração e Sistemas | Saída no sudoeste, via Sala de Espera, após os três geradores; Sistemas e consoles são opcionais na Demo | A build atual obtém uma chave após os três geradores, exige Sala dos Sistemas e três consolas, inicia perseguição e termina na saída próxima da Entrada. |

**Implicação:** a decisão está fechada: os três geradores liberam a fuga sudoeste pela Sala de Espera; Sala dos Sistemas e consoles não são requisito. A dependência atual de `systemsDistributionComplete` é uma divergência de fluxo a corrigir numa cópia/branch, sem alterar a baseline. A rota não deve ser descrita como mapa desconectado.

## O que preservar e o que simplificar

- **Direção aprovada para a Demo Steam:** manter três geradores em alas distintas, concluíveis sem ordem fixa, seguidos pela extração no sudoeste. Esse fluxo testa a navegação não linear e a adaptação da Eco.
- **Protótipo interno:** um gerador pode isolar o teste da leitura da Eco por 10–15 minutos; isso não substitui a validação das três alas da Demo Steam.
- **Duração ainda é hipótese:** 20–30 minutos é a meta atual para playtest, não uma duração validada. O GDD indica 50–90 minutos; cronometrem primeiras partidas e ajustem comprimento de corredores/conteúdo lateral sem cortar geradores antes de congelar o escopo.
- **Execução automatizada em WebGL2:** o autopiloto chegou aos créditos em 5 min 55 s, com 6 mortes, 7 perseguições e um travamento breve; não houve softlock nem uso do botão de desencravar. Isso demonstra conclusão automatizada, não duração de iniciante ou clareza das pistas. O teste marcou ~2,7 FPS em 800×450 com SwiftShader, então não valida desempenho em GPU real.
- **Rerodagem do harness:** 0/12 extrações; com E, a automação avançou seis marcos iniciais, mas parou antes dos geradores. A equipe registrou isso como limite do harness, não como playtest humano nem falha comprovada para jogadores; o gate permanece aberto. Manter separado do percurso automatizado anterior que chegou aos créditos.
- **Sessão de input manual parcial:** uma tentativa prendeu o personagem perto do armário; Esc abriu a pausa e “Desencravar” recuperou a sessão. Na repetição mais recente, CHEGADA foi concluída, mas a verificação de rotina parou no prompt “E · Porta selada”; não avançou ao terminal do posto nem iniciou a extração, com 0 mortes e 0 travamentos completos. O GDD não especifica esse terminal de rotina, embora o relatório técnico e o roteiro de QA da build documentem `arrival.exit → shift.terminal → apagão`. Confirmar se a porta é um bloqueio esperado e, se o terminal for mantido, registrar sua função e acesso no GDD com orientação clara. Não confundir esse passo inicial com Sistemas/consoles pós-geradores, que são opcionais na Demo. É input manual automatizado, não playtest humano.
- **Documentos de produção:** `docs/DEMO-STEAM.md`, `docs/escopo-e-mapa.md` e `docs/riscos-e-decisoes.md` já registram três geradores e fuga sudoeste; manter essa direção consistente.
- **Sala dos Sistemas e consoles:** opcionais na Demo, não bloqueiam a fuga. A build atual exige `systemsDistributionComplete`; corrigir essa divergência numa cópia/branch e testar que 3/3 libera a saída sudoeste.
- **Preservar com limites:** relógio e pouca informação na HUD; ensinar a observar sem revelar um mapa completo da IA.
- **Simplificar na primeira fatia:** deixar a Eco como ameaça principal. As outras entidades e sistemas paralelos só entram se ajudarem o jogador a entender a proposta central.

## Abertura e onboarding do terminal inicial

Proposta para validar na branch, sem alterar a baseline: depois que a porta do elevador abrir, deixar um caminho aberto e curto até o terminal do turno, visível da sala inicial. O primeiro objetivo deve dizer claramente “Inicie o turno no terminal”; o prompt `E` executa a ação, e o terminal confirma “Turno iniciado”. O apagão então cria um segundo objetivo inequívoco: “Restabeleça a energia no quadro de emergência”, com sinalização/iluminação que aponte para o caminho.

O terminal deve confirmar por que a ação funcionou e o que mudou. Se a rota passa por uma porta trancada, ela não deve simplesmente mostrar “Porta selada” sem dizer o que falta ou indicar outro acesso. Testar a sequência com alguém sem contexto: CHEGADA → terminal com E → confirmação do turno → apagão → objetivo do quadro de emergência, tudo sem “Desencravar”. Se o terminal virar um portão confuso ou não for necessário à história, não o tornar obrigatório; removê-lo do caminho crítico ou esclarecer a condição.

## Riscos de compreensão e justiça

A IA tem regras precisas — confiança por setor, patamar de 85%, janela de resfriamento de cerca de 25 segundos e previsão após a terceira passagem — mas o jogador não vê esses valores. Isso cria mistério, porém pode parecer aleatório se o jogo não der pistas confiáveis.

Recomendação: manter os números escondidos e criar uma linguagem sensorial consistente. A terceira passagem pode alterar o ritmo de luzes ou o padrão sonoro do setor; passos e reverberação devem indicar aproximação/direção sem entregar uma posição exata; uma busca frustrada deve gradualmente perder intensidade. O jogador precisa poder aprender a regra por observação e atribuir o resultado às próprias escolhas.

A isca sonora e a ancoragem da Eco são os momentos mais originais do GDD. Devem ser ensinados por uma situação segura e legível antes de serem necessários em uma perseguição real.

## Controles e apresentação

O conjunto aprovado para todos os comandos é WASD/setas para mover, Shift para correr, Q para agachar, E como interação universal, L/R para alternar lanterna/rádio, 1–5 para inventário e Esc para pausar. A tela “Como Jogar” da build ainda mostra F e V; tratar isso como divergência de UI a corrigir na cópia/branch antes da Demo. Remover F/V/K/C dos mapas e prompts, e auditar também tutorial, README e materiais de captura antes de congelar.

O texto atual está em português europeu. Para este público e para a primeira validação local, recomendo revisão completa em português brasileiro, sem mudar nomes próprios nem o tom de terror. Depois, decidir se inglês entra já na demo ou em uma etapa posterior.

## Mais fortes melhorias de design antes da demo

1. Fazer a planta-mestre sustentar três alas de gerador conectadas por loops; no protótipo isolado, validar primeiro uma ala e uma rota alternativa, sem transformar isso automaticamente no escopo da Demo pública.
2. Garantir que a primeira volta ensine iluminação, interação e uma pista da Eco sem punição impossível de recuperar.
3. Fazer o erro custar tempo/recursos, mas não apagar uma run inteira antes de o jogador entender o sistema.
4. Fazer a saída no sudoeste ser visualmente reconhecível desde cedo, ainda que permaneça bloqueada.
5. Dar à estação identidade de metrô: sinalização de plataformas, mapas de linha incompletos, anúncios interrompidos, numeração de setores e sons espaciais diferentes por ala.
6. Validar leitura de som para jogadores sem áudio: legendas direcionais opcionais, ícones e configurações para brilho, movimento de câmera e volume.

## Decisão registrada para a equipe

Manter intacto o baseline atual e usar a planta enviada como **mapa-mestre**. A Demo Steam tem três geradores sem ordem obrigatória e fuga sudoeste pela Sala de Espera; um gerador fica só no protótipo interno de 10–15 minutos. Sistemas e consoles são opcionais. A próxima correção de fluxo deve acontecer numa cópia/branch: três geradores liberam a extração sudoeste. Antes de congelar o corte público, medir em playtest humano a meta de 20–30 minutos frente aos 50–90 minutos do GDD, e confirmar caminhos alternativos. O fluxo automatizado que chega aos créditos não substitui o playtest de primeira viagem.

## Fontes e evidências

- GDD e planta fornecidos pela equipe: [GDD original](../originals/GhostStation-GDD-original.pdf) e [planta original](../originals/planta-mapa-original.jpg).
- Implementação atual: `src/game/level.ts`, `src/game/story.ts` e [relatório de QA existente](QA-Demo.md). O QA legado registra um percurso completo automatizado; não equivale a um playtest público.
- A Valve descreve a demo como uma pequena parte jogável que demonstra as mecânicas centrais e recomenda equilíbrio entre gerar interesse e não entregar a experiência inteira: [Steamworks — Demos](https://partner.steamgames.com/doc/store/application/demos).
- A Steam exige uma página “Em breve” por pelo menos duas semanas antes do lançamento do jogo e recomenda enviar a página para revisão com sete dias úteis de antecedência: [Steamworks — Coming Soon](https://partner.steamgames.com/doc/store/coming_soon). Uma Demo tem App ID separado; a página separada é opcional e exige conteúdo específico da Demo, incluindo trailer e pelo menos cinco capturas: [Steamworks — Demos](https://partner.steamgames.com/doc/store/application/demos).
- Wishlists ajudam a notificar interessados, mas não garantem visibilidade algorítmica; a Valve cita resposta dos jogadores — compras, jogo e avaliações — entre os sinais relevantes: [Steamworks — Visibility](https://partner.steamgames.com/doc/marketing/visibility).
