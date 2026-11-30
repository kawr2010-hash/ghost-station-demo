# Pacote de produção — prova sonora de baixo custo

**Estado da prova:** especificação e plano ainda não validados por playtest. O gate humano de compreensão e o QA acústico permanecem pendentes; este documento não é evidência de aprovação.

## Decisão e limites

Este pacote valida a linguagem sonora de *Ghost Station* em uma fatia interna, antes de produzir assets ou vozes finais. A prova deve usar recursos já disponíveis e sons provisórios simples, feitos internamente; não requer contratação, compra, licenças novas ou gravação profissional. Não autoriza alterar a baseline, integrar código, abrir áreas fora do recorte aprovado ou publicar uma nova build. A implementação futura deve ficar em cópia/branch isolada até revisão e gates.

O objetivo é aumentar tensão e atmosfera sem depender de sustos aleatórios nem de um HUD que revele a posição exata da Eco. O som ajuda a deduzir intenção e risco, mas não pode ser a única forma de sobreviver.

## Relação com o GDD e a direção vigente

O GDD fundamenta a prova, mas não especifica todos os detalhes de áudio:

- Nas pp. 1–2, define que o jogador lê pistas ambientais/sonoras, que a Eco aprende a repetição de rotas, prioriza interceptar a quarta entrada após consolidar três passagens repetidas e perde confiança gradualmente após uma busca frustrada de cerca de 25 segundos sem novos estímulos. Também descreve a investigação de ruído como contra-jogo.
- Na p. 3, descreve o vagão parado nos trilhos durante o blecaute, o ruído crítico de cada gerador e a Sala de Som como espaço para manipulação acústica.
- O GDD não fixa timbres, falas ou uma origem para a Eco. A [direção canônica de terror, áudio e lore](direcao-terror-audio-lore.md) define os princípios acordados desta revisão; esta prova os transforma em entregas testáveis sem converter exemplos de diálogo em lore canônico.

Referência: [GDD de Ghost Station](../reference/ghost-station-gdd.pdf).

## Entregas da prova

| ID | Entrega | Especificação de produção |
|---|---|---|
| SND-A | Ambiência por ala | Usar três camas ambientais reutilizáveis, reaproveitadas nas zonas existentes com variações leves: plataforma/trilhos, circuito leste de ventilação e setor de energia/geradores. Só criar uma quarta cama se o playtest mostrar que as áreas ficam indistinguíveis. Prever bolsões intencionais de silêncio em pontos de circulação. Ambiência não imita a Eco nem mascara passos, sinais de ameaça ou feedback de objetivo; reduzir temporariamente cama/rádio quando uma pista crítica precisa de espaço. Não criar salas novas. |
| SND-B | Três assinaturas fixas da Eco | Criar e manter motivos reconhecíveis para **investigar** ruído, **perseguir/interceptar** e **perder interesse**. Cada motivo tem identidade estável entre áreas e toca somente quando o estado real correspondente ocorre; sem falsos alarmes ou stingers sorteados. Direcionalidade pode sugerir movimento/distância aproximados, nunca marcador, coordenada ou posição exata. A perda de interesse esfria gradualmente, coerente com a janela aproximada do GDD, sem prometer segurança absoluta. |
| SND-C | Motivo de rota repetida | Após consolidar a repetição, tocar uma variação breve e repetível de uma assinatura já ensinada, sinalizando que a Eco reconheceu o padrão e que a reutilização seguinte está sob risco de interceptação. O GDD estabelece três passagens repetidas e risco na quarta entrada; a janela atual de implementação (três cruzamentos em 45 s) é apenas parâmetro de ajuste, não cânone. Disparar somente no evento real de reconhecimento, sem aleatoriedade nem regra nova. Comunica risco, não ataque garantido nem posição atual da Eco. |
| SND-D | Rádio/anúncios opcionais | Escrever ao menos dois fragmentos curtos sobre a última viagem, opcionais e deliberadamente contraditórios. Um anúncio pode reaparecer uma vez com pequena alteração como hipótese de teste, sem canonizar fala. Nenhum fragmento resolve a contradição, confirma a origem da Eco ou contém instrução indispensável para vencer. O objetivo, os geradores e a saída continuam compreensíveis sem ouvi-los. Usar texto/voz de rascunho; nenhuma voz final nesta fase. |
| SND-E | Evento do trem vazio | Após um acionamento de gerador (usar o primeiro na sessão de prova para gatilho reproduzível), disparar uma única vez um rangido/ressonância reconhecível como vindo do trem vazio e imóvel. Deve criar tensão sem bloquear controle/progressão, exigir inspeção ou revelar quem/o que originou o som; não pressupõe movimento visível do vagão. |
| SND-F | Captions e alternativa visual | Captionar todos os sinais críticos: cues da Eco, motivo de rota, feedback essencial de gerador e evento do trem; incluir rádio quando houver fala. Descrever o som e, quando útil, a direção/distância aproximadas — sem nomear estados internos da IA, posição exata ou intenção oculta. Acrescentar alternativa visual discreta para pistas essenciais; sem seta, marcador persistente ou radar. |

## Como manter a prova barata

Usar um único percurso interno existente e poucos segundos de áudio provisório por evento; reutilizar camadas e parâmetros simples quando possível. A prova não precisa de mix final, variações extensas, atuação, trilha completa nem assets exclusivos. Priorizar, nesta ordem, feedback de interação/objetivo, ameaça, passos do jogador, rádio/lore opcional e ambiência/música. Registrar cada som com nome, estado real, gatilho, área, intenção, prioridade de mix e caption correspondente. O escopo termina quando é possível testar as hipóteses abaixo — não quando há acabamento de produção.

## Critérios de aceite e gates

1. **Gate principal de compreensão — 4/5:** testar cinco jogadores de primeira viagem em sessões limpas, sem explicação externa. Após três passagens pela mesma rota, tocar o motivo SND-C antes da entrada seguinte. Com uma pergunta neutra (por exemplo, “o que você entendeu desse som e o que faria agora?”), pelo menos quatro participantes devem inferir por conta própria que a Eco percebeu/aprendeu a repetição e que repetir a rota aumenta o risco de interceptação. Não se exige apontar a localização da Eco; ataque garantido não é a leitura pretendida. Se falhar, ajustar o motivo e repetir com participantes não expostos à versão anterior.
2. **Medida secundária — legibilidade dos estados:** sem HUD de posição ou explicação externa, observar se os participantes distinguem investigação de perseguição/interceptação. Registrar também como reconhecem perda de interesse; se algum estado for confundido, retunar antes de áudio final. Cada cue deve corresponder ao estado real da Eco — nenhum sinal de ameaça toca apenas para “dar medo”.
3. **Ambiência e silêncio:** cada área testada tem identidade audível e ao menos um bolsão de silêncio intencional; a pausa não parece falha, não vira alarme falso e não esconde uma pista crítica quando a Eco age.
4. **Rádio e lore:** os fragmentos são realmente opcionais; completar o objetivo sem ouvi-los não é mais difícil. Relatos contraditórios não são apresentados como solução definitiva e nenhuma versão confirma a origem da Eco.
5. **Trem e progressão:** o evento ocorre uma vez após o acionamento escolhido do gerador, é percebido sem interromper movimento/interação e não muda requisitos de progressão; o trem não se move visualmente nesta prova.
6. **Medida secundária — acessibilidade, mono e mixagem:** testar com fones estéreo e em mono, além de efeitos reduzidos. Captions e alternativa visual discreta mantêm pistas essenciais acessíveis sem posição exata; nenhum cue crítico depende de pan estéreo, volume extremo ou audição perfeita. Rádio/ambiência não cobrem a pista e não há pico desconfortável.
7. **Limite de produção:** não produzir assets/vozes finais nem publicar build antes do aceite da prova, do playtest e do scope lock. Registrar cópia/branch de teste, participantes, respostas literais, erros de interpretação e alterações feitas.

O pacote só passa à produção final de áudio depois de atender ao Gate principal, revisar os demais critérios e obter o gate humano previsto no plano. O resultado é evidência para decisão, não aprovação de release.
