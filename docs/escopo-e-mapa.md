# Escopo e leitura da planta

## Fonte de verdade e divergência

A planta e o GDD são o **mapa-mestre/referência de design**; a baseline implementada tem um layout diferente. Não assumir que as salas ou conexões do desenho já existem no jogo. LD deve criar um overlay entre desenho, GDD e mapa jogável antes de fechar a rota.

## Decisões fixas de mapa da Demo — não alteram o GDD canônico

A Demo toma como base física a planta-mestre grande desenhada à mão, não um laboratório de uma sala. **Bilheteria e Armazém existem fisicamente, mas ficam trancados e inacessíveis porque a chave não está disponível na Demo.** A única nova conexão aprovada é Praça de Alimentação–Plataforma dos Trens; não se autorizam outras conexões, abertura de áreas seladas ou rotas inferidas. Essas regras são específicas do escopo da Demo e não reescrevem o GDD nem a imagem original. Veja [a decisão completa](decisoes-e-escopo.md#decisões-fixas-da-demo--mapa-entradas-e-acessibilidade) e [a planta-mestre](PLANTA-MESTRA.md).

Cada sala física, exceto a Saída, deve possuir pelo menos duas entradas físicas confirmadas. Essa contagem é independente da acessibilidade: uma porta trancada conta como abertura física, mas não como acesso jogável. O Armazém tem **1 entrada física confirmada e 0 entradas acessíveis** na Demo. A possível segunda abertura norte está pendente de revisão visual e não conta; o mínimo de duas entradas permanece não resolvido, sem presumir destino ou adicionar ligação. Qualquer outro cômodo que pareça conflitar com o mínimo também deve ser sinalizado para revisão, não “corrigido” por uma conexão inventada.

A planta original não confirma **Servidores–Bilheteria**. Não contar nem implementar essa ligação sem nova evidência visual clara; a revisão da topologia permanece pendente enquanto esse ponto não for resolvido.

O GDD descreve a Sala de Serviço como origem; três geradores em alas distintas, ativáveis em qualquer ordem; Praça como nó central; Plataforma como marco/área aberta; e extração no sudoeste pela Sala de Espera depois de reativar os três. Decisão formal da Produção: a Sala dos Sistemas e os três consoles são opcionais.

## Protótipo interno — 10–15 min

O primeiro teste deve validar o ciclo na baseline existente: explorar, criar ruído/isca, interpretar reação da Eco, usar esconderijo, cumprir um objetivo e terminar a sessão. Um gerador pode ser **candidato para isolar esse loop**, mas não define a Demo pública.

Se o protótipo terminar após um único gerador, ele deve ser nomeado como **modo de teste truncado/autônomo**. Não deve ser descrito como se cumprisse a extração do GDD. LD precisa confirmar quais 3–4 espaços do mapa implementado são realmente necessários e navegáveis antes de selecionar a rota.

## Demo pública — escopo criativo definido, duração a validar

A decisão criativa final da Produção fixa **três geradores em alas distintas, concluíveis em qualquer ordem, e fuga pelo sudoeste após os três**. Um gerador continua sendo apenas candidato do protótipo interno de 10–15 minutos. Não transformar essa fatia em escopo público nem alterar a baseline por inferência.

A faixa de **20–30 minutos é hipótese de playtest, não compromisso**; o GDD descreve uma experiência mais ampla de 50–90 minutos. Antes de congelar o corte, cronometrar as primeiras partidas humanas em ambiente compatível e registrar duração, mortes, confusões, pistas compreendidas e softlocks. O resultado informa o corte e a comunicação pública; não se presume que o GDD ou a meta de 20–30 minutos tenham sido validados.

Se as partidas ficarem longas, cortar primeiro corredores e conteúdo lateral, mantendo os três objetivos e a fuga sudoeste. Se as pistas da Eco não forem claras, ajustar áudio e onboarding antes de considerar expor qualquer estado da Eco no HUD. A decisão está fechada: Sistemas e três consoles não bloqueiam a extração pública. A baseline atual exige `systemsDistributionComplete`; é discrepância de fluxo confirmada, não bug, e só será corrigida em branch do CTO após preservar/sincronizar o snapshot. Testar a fuga sem Sistemas/consoles e revisar a regressão antes de integrar; não misturar a mudança na publicação corrente.

## Divergências de mapa a verificar

A revisão do LD identifica diferenças de implementação que precisam ser tratadas como **diferenças de design, não bugs presumidos**. A planta organiza Sala de Serviço 1 ao sul/centro, Gerador 1 a sudeste junto à Sala de Som, Gerador 2 a noroeste junto à Plataforma dos Trens, Gerador 3 a sudoeste perto da saída e fuga via Sala de Espera. A baseline, em `src/game/level.ts`, usa Entrada/Elevador, corredor longitudinal, Segurança a leste, Pátio dos Vagões a oeste, Ventilação, Energia e Sistemas ao norte. A extração implementada também acrescenta chave, Sala dos Sistemas, três consolas e uma saída próxima à Entrada; isso difere do fluxo GDD de três geradores e saída sudoeste.

LD deve sobrepor planta, GDD e mapa jogável e confirmar rota, conexões e legibilidade antes de qualquer revisão de level design. Registrar se itens, portas ou sistemas existentes são necessários ao fluxo aprovado; não os remover nem os tornar requisito sem decisão. A orientação criativa atual mantém três objetivos e fuga sudoeste via Sala de Espera, mas não autoriza modificar a pasta original.

## Melhorias priorizadas para avaliar, não implementações aprovadas

1. Dar a cada ala uma assinatura sensorial (eco metálico da Plataforma, ventilação, zumbido elétrico nos geradores, anúncios interrompidos) para orientar sem mapa tático completo.
2. Tornar iscas e reação da Eco legíveis em etapas — ruído, investigação, afastamento — e ensinar isso em situação segura. Sinais de luz/som podem mudar com rotas repetidas, mas sem porcentagens, posição exata ou estado explícito no HUD.
3. Reforçar sinalização diegética de metrô e tornar a saída sudoeste reconhecível cedo, mesmo quando bloqueada; manter caminhos alternativos com riscos distintos.
4. Priorizar onboarding, captions opcionais com direção aproximada, apoio visual sem depender apenas de cor, volume separado e ajustes de brilho/câmera/redução de flashes.

Essas propostas orientam o teste de design; não aprovam novas mecânicas nem alterações no snapshot. Se pistas não forem claras, revisar primeiro áudio e onboarding.

## Checklist de coerência após playtest e antes do scope lock

- [ ] Registrar tempos das primeiras partidas humanas e a decisão de duração pública; 20–30 minutos continua hipótese até esse gate.
- [ ] Confirmar três geradores em ordem livre e fuga sudoeste após os três; identificar claramente o protótipo de um gerador como interno/truncado.
- [ ] Se longa, reduzir primeiro corredores/conteúdo lateral sem cortar objetivos; se pistas forem confusas, priorizar áudio/onboarding antes de mexer no HUD.
- [ ] Atualizar em conjunto README, escopo/mapa, plano, backlog, validação/aceite, riscos, inventário e checklist Steam para refletirem a mesma decisão e evidência.
- [ ] Atualizar GDD, rota/planta de produção e materiais públicos apenas mediante revisão/aprovação correspondente; não publicar promessa de duração antes de medi-la.

## Grafo exploratório do teste interno

Este esquema é só uma pergunta para LD validar dentro da baseline, não uma rota aprovada nem um mapa final:

```mermaid
flowchart LR
    S["Origem real a confirmar"] --> G["Área de energia / gerador candidato"]
    G --> P{"Nó central / pátio<br/>risco e orientação"}
    G --> V["Contorno alternativo<br/>se conectado no jogo"]
    P --> V
    V --> X["Retorno / final do teste<br/>condição depende do modo"]
    M["GDD + desenho<br/>mapa-mestre"] -. "comparar com baseline" .-> P
```

## Referências

- [GDD original](../reference/ghost-station-gdd.pdf): topologia completa, três geradores, extração e intenção de IA.
- [Planta original](../reference/ghost-station-map-original.jpg): relações espaciais desenhadas pelo criador.
- [Revisão de design do LD](revisao-de-design.md) e [ideias priorizadas](ideias-priorizadas.md): diagnóstico e propostas recebidas; preservar como referência, não como implementação aprovada.
- [Inventário da baseline](inventario-baseline.md): estrutura, status de QA e diferenças conhecidas.
