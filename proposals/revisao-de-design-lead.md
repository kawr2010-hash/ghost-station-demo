# Ghost Station — revisão de design

## Recomendação em uma frase

**Aprovar a direção da demo, mas não congelar o mapa nem publicar a build atual como representação final do conceito.** A ideia da Eco adaptativa é forte e diferenciadora; a planta enviada e o mapa do protótipo atual ainda descrevem experiências espaciais diferentes.

## O que já funciona como identidade

O núcleo é fácil de explicar e tem apelo: uma estação escura, poucos recursos, uma criatura que aprende rotas repetidas e um jogador que precisa pensar dois passos à frente. A tensão vem da leitura de sinais, do relógio e da escolha entre atravessar, contornar, distrair ou esperar — não apenas de sustos e reflexos.

O melhor material de apresentação é a regra “três passagens ensinam a Eco; a quarta pode virar interceptação”. Ela é concreta, fácil de mostrar em vídeo curto e abre espaço para histórias espontâneas dos jogadores.

## Divergência principal: planta e demo atual

A planta recebida organiza a estação em torno de uma **Plataforma dos Trens** ampla, com um miolo de Praça de Alimentação e lojas, três geradores nas extremidades, uma ala leste de Segurança/Ventilação/Armazém, e uma saída no sudoeste passando pela Sala de Espera. A Sala de Serviço 1 fica no sul e funciona como origem.

Já `src/game/level.ts` implementa outra topologia: Entrada/Elevador, um corredor longitudinal, Segurança a leste, Pátio dos Vagões a oeste, Ventilação, sala de Energia e Sala dos Sistemas no extremo norte. A demo atual também termina após geradores, três consolas, perseguição e sequência de saída. Várias dessas salas podem coexistir com a planta, mas a malha e os marcos atuais não reproduzem o desenho enviado.

**Estas são diferenças entre a intenção de design e a implementação, não bugs presumidos.** A baseline Three.js/Vite deve permanecer intacta enquanto o time decide o level design da próxima versão.

| Elemento | Planta/GDD e orientação do grupo | Demo atual (`src/game/level.ts`, `missions.ts`, `game.ts`) |
|---|---|---|
| Origem | Sala de Serviço 1, sul/centro | Spawn no Elevador/Entrada ao sul; não há sala de Serviço 1 nomeada como origem. |
| Gerador 1 | Sudeste, junto à Sala de Som | `genA` fica na Sala de Energia, no nordeste; exige fusível e chave inglesa. |
| Gerador 2 | Noroeste, junto à Plataforma dos Trens | `genB` fica no Pátio dos Vagões, setor oeste; a área de trem existe, mas sua ligação e posição não replicam a planta. |
| Gerador 3 | Sudoeste, perto da saída | `genC` fica na Ventilação, no oeste/centro. |
| Malha | Praça, Bilheteria, lojas, Sala de Espera, Som, Servidores e Armazém conectam alas e alternativas | O código usa Entrada, corredor longitudinal, Segurança, Pátio, Ventilação, Energia e Sistemas; vários nós da planta não existem como salas jogáveis explícitas. |
| Ordem | Três objetivos em alas distintas, sem ordem obrigatória | A lista da missão mostra A/B/C, mas o estado de missão aceita objetivos separados. Confirmar em playtest a liberdade percebida e o efeito da exigência extra de ferramenta em `genA`. |
| Extração e Sistemas | Saída no sudoeste, via Sala de Espera, após os três geradores | Depois dos três geradores, a demo obtém chave, exige Sala dos Sistemas e três consolas, inicia perseguição e termina na saída próxima da Entrada. O GDD descreve a Sala dos Sistemas como setor de suporte/progressão, mas não a define como requisito final. |

**Implicação:** preservar a intenção do mapa-mestre ao revisar level design; não alterar a build atual por inferência. Se a equipe optar por manter a Sala dos Sistemas e as consolas como etapa obrigatória, registrar essa ampliação no GDD e atualizar o mapa/fluxo. Se não houver essa decisão, a condição de fuga proposta pelo GDD é: concluir os três geradores e alcançar a saída sudoeste.

## O que preservar e o que simplificar

- **Preservar como intenção principal:** três geradores em alas distintas, concluíveis sem ordem fixa, seguidos pela extração no sudoeste. Esse fluxo é o que testa de fato a navegação não linear e a adaptação da Eco.
- **Usar um gerador apenas como protótipo isolado, se necessário:** a fatia interna de 10–15 minutos pode testar a leitura da Eco com o Gerador 1, mas não deve ser confundida com o fluxo final do mapa-mestre.
- **Resolver a divergência de escopo antes da demo pública:** `docs/DEMO-STEAM.md`, `docs/escopo-e-mapa.md` e `docs/riscos-e-decisoes.md` propõem atualmente um único gerador também para a versão pública; isso difere da intenção mais recente do grupo e do GDD. Se essa for uma redução deliberada, atualizar GDD e materiais de loja. Se o GDD/mapa-mestre prevalecer, manter os três geradores na Demo pública e cortar etapas que não estejam apoiadas no documento.
- **Manter em aberto, não presumir:** a Sala dos Sistemas pode continuar como conteúdo de suporte, investigação ou expansão; só deve bloquear o final se a equipe aprovar e documentar essa condição.
- **Preservar com limites:** relógio e pouca informação na HUD; ensinar a observar sem revelar um mapa completo da IA.
- **Simplificar na primeira fatia:** deixar a Eco como ameaça principal. As outras entidades e sistemas paralelos só entram se ajudarem o jogador a entender a proposta central.

## Riscos de compreensão e justiça

A IA tem regras precisas — confiança por setor, patamar de 85%, janela de resfriamento de cerca de 25 segundos e previsão após a terceira passagem — mas o jogador não vê esses valores. Isso cria mistério, porém pode parecer aleatório se o jogo não der pistas confiáveis.

Recomendação: manter os números escondidos e criar uma linguagem sensorial consistente. A terceira passagem pode alterar o ritmo de luzes ou o padrão sonoro do setor; passos e reverberação devem indicar aproximação/direção sem entregar uma posição exata; uma busca frustrada deve gradualmente perder intensidade. O jogador precisa poder aprender a regra por observação e atribuir o resultado às próprias escolhas.

A isca sonora e a ancoragem da Eco são os momentos mais originais do GDD. Devem ser ensinados por uma situação segura e legível antes de serem necessários em uma perseguição real.

## Controles e apresentação

A versão atual do código e a tela “Como Jogar” já adotam o conjunto aprovado pelo designer: WASD/setas, Shift, Q, E universal, L/R, 1–5 e Esc. Essa é a única tabela de comandos que deve aparecer na tela principal de controles. Verificar também prompts contextuais, tutorial, README, captura de trailer e eventual pacote Unity antes de congelar.

O texto atual está em português europeu. Para este público e para a primeira validação local, recomendo revisão completa em português brasileiro, sem mudar nomes próprios nem o tom de terror. Depois, decidir se inglês entra já na demo ou em uma etapa posterior.

## Mais fortes melhorias de design antes da demo

1. Fazer a planta-mestre sustentar três alas de gerador conectadas por loops; no protótipo isolado, validar primeiro uma ala e uma rota alternativa, sem transformar isso automaticamente no escopo da Demo pública.
2. Garantir que a primeira volta ensine iluminação, interação e uma pista da Eco sem punição impossível de recuperar.
3. Fazer o erro custar tempo/recursos, mas não apagar uma run inteira antes de o jogador entender o sistema.
4. Fazer a saída no sudoeste ser visualmente reconhecível desde cedo, ainda que permaneça bloqueada.
5. Dar à estação identidade de metrô: sinalização de plataformas, mapas de linha incompletos, anúncios interrompidos, numeração de setores e sons espaciais diferentes por ala.
6. Validar leitura de som para jogadores sem áudio: legendas direcionais opcionais, ícones e configurações para brilho, movimento de câmera e volume.

## Decisão recomendada para a equipe

Manter intacto o baseline atual e usar a planta enviada como **mapa-mestre**. Antes da Demo Steam, aprovar a distribuição dos três geradores, confirmar caminhos alternativos e extração sudoeste, decidir se a Sala dos Sistemas é opcional ou obrigatória e alinhar `DEMO-STEAM.md`, `escopo-e-mapa.md` e `riscos-e-decisoes.md` com essa decisão. Um teste interno curto pode isolar o Gerador 1; o resultado não valida sozinho o loop de três alas nem autoriza reduzir o escopo público sem atualizar o GDD.

## Fontes e evidências

- GDD e planta fornecidos pela equipe: [GDD original](../originals/GhostStation-GDD-original.pdf) e [planta original](../originals/planta-mapa-original.jpg).
- Implementação atual: `src/game/level.ts`, `src/game/story.ts` e [relatório de QA existente](../docs/QA-Demo.md). O QA legado registra um percurso completo automatizado; não equivale a um playtest público.
- A Valve descreve a demo como uma pequena parte jogável que demonstra as mecânicas centrais e recomenda equilíbrio entre gerar interesse e não entregar a experiência inteira: [Steamworks — Demos](https://partner.steamgames.com/doc/store/application/demos).
- A Steam exige uma página “Em breve” por pelo menos duas semanas antes do lançamento do jogo e recomenda enviar a página para revisão com sete dias úteis de antecedência: [Steamworks — Coming Soon](https://partner.steamgames.com/doc/store/coming_soon). Uma Demo tem App ID separado; a página separada é opcional e exige conteúdo específico da Demo, incluindo trailer e pelo menos cinco capturas: [Steamworks — Demos](https://partner.steamgames.com/doc/store/application/demos).
- Wishlists ajudam a notificar interessados, mas não garantem visibilidade algorítmica; a Valve cita resposta dos jogadores — compras, jogo e avaliações — entre os sinais relevantes: [Steamworks — Visibility](https://partner.steamgames.com/doc/marketing/visibility).
