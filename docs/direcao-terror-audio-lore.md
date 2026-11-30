# Ghost Station — direção canônica de terror, áudio e lore

**Status:** documento canônico de direção para a Demo, consolidado em 30/11/2026. Orienta a próxima validação, mas **não afirma que as ideias já estejam implementadas**. O GDD continua sendo a fonte dos fatos de jogo; este documento não o substitui. Não altera código, baseline, mapa-mestre ou escopo de produção.

> **Regra de leitura:** **Fato do GDD** descreve o que já está estabelecido; **Direção acordada** é a orientação aceita para o próximo ciclo; **A validar** identifica escolhas de detalhe que ainda precisam de protótipo/playtest. A origem da Eco permanece sem resposta definitiva.

Este é o **único guia canônico** de terror, áudio e lore. [A proposta de áudio e lore](PROPOSTA-AUDIO-LORE.md) permanece como rascunho suplementar não canônico; em caso de divergência, este documento prevalece.

## O que é fato e o que é direção

### Fatos estabelecidos pelo GDD

- **[GDD]** Ghost Station é um survival horror/stealth em primeira pessoa, numa estação de metrô subterrânea abandonada e sem energia. O terror vem da leitura do adversário e do espaço, não de sustos constantes.
- **[GDD]** A Eco é adaptativa: acumula informação por setor, observa ruídos e hábitos, e usa a repetição de rotas. A terceira passagem pode consolidar uma previsão para interceptar a quarta; o GDD também descreve busca, perseguição e uma janela de resfriamento aproximada de 25 segundos.
- **[GDD]** O jogador pode criar uma isca sonora e esconder-se para observar a investigação da Eco. Corrida e outros ruídos podem revelar a presença do jogador.
- **[GDD]** A Demo ampla trabalha com três geradores em setores diferentes. Cada ativação produz ruído importante; após os três, a fuga segue pela saída sudoeste/Sala de Espera.
- **[GDD e decisões do projeto]** O relógio, os sinais do ambiente e o rádio servem à leitura do perigo. A Eco não deve ganhar um marcador de posição exata na HUD.
- **[Limite factual do GDD]** O GDD não estabelece câmeras específicas nem um horário narrativo como 02:17; também não explica a origem, a natureza ou a biografia da Eco. Esses elementos não devem ser apresentados como fatos do GDD.

### Direção acordada para esta revisão

- **[Acordado] Terror por antecipação:** a estação deve parecer grande, apagada e inquietante; tensão cresce quando o jogador reconhece um padrão e entende que a Eco também pode tê-lo reconhecido.
- **[Acordado] Pouca música:** não usar trilha de terror contínua, volume sempre alto ou sustos sonoros aleatórios. Silêncio e retorno gradual do ambiente também constroem tensão.
- **[Acordado] Vocabulário sonoro consistente:** investigação, perseguição e perda de interesse precisam soar diferentes e manter significado estável. Se houver uma assinatura de rota reconhecida, ela deve avisar que o padrão foi percebido, não prometer um ataque imediato.
- **[Acordado] Causa e estado, nunca sorteio enganoso:** todo som que possa ser entendido como atividade da Eco ou mudança de risco precisa corresponder ao estado real da Eco que o justifica. Um cue de investigação só toca quando ela de fato investiga; o de perseguição, quando de fato persegue/aproxima; o de perda de interesse, quando a busca realmente esfria. **Nunca sortear esses cues fora do estado correspondente.** Ambiência pode variar, mas não deve imitar um sinal de ameaça.
- **[Acordado] Áudio espacial sem radar:** direcionalidade e distância aproximadas ajudam a inferir por onde a Eco está, sem coordenadas, seta ou HUD de posição. Áudio melhora a leitura, mas não pode ser a única forma de sobreviver.
- **[Acordado] Lore opcional e contraditória:** anúncios e registros podem divergir entre si e do que o jogador vê. Podem sugerir repetição ou memória da estação, mas não resolver a origem da Eco.
- **[Acordado] Reação após gerador:** depois de um acionamento, o trem parado range/ressoa nos trilhos, sem se mover. O progresso torna o espaço mais presente, não automaticamente seguro.
- **[Acordado] Legendas para sinais importantes:** captions devem identificar o tipo de cue e, quando útil, direção/distância aproximadas; nunca revelar a posição exata da Eco.
- **[Acordado] Validar em fones e em mono:** a experiência precisa continuar justa nos dois casos, sem depender exclusivamente de estéreo.
- **[Acordado] Narrativa pode confundir; sobrevivência, não:** nenhuma instrução necessária, condição de objetivo ou pista crítica de risco fica escondida em anúncio/registro opcional.
- **[Decisão de grupo para a Demo — proposta narrativa a testar, não fato do GDD]** Usar um anúncio de abertura e fazê-lo retornar perto da fuga. O trem visível deve continuar parado, em contraste com a fala “o trem já partiu”; na reaparição, a fala permanece a mesma e mudam apenas a pausa e/ou o ruído.
- **[Acordado para a Demo]** A gravação identificada como 02:17 é opcional e não se conecta a mecânicas, objetivos, estados da Eco ou condições de sobrevivência.
- **[A validar — textos não canônicos]** Os três textos — anúncio de abertura, reaparição e gravação 02:17 — permanecem rascunhos não canônicos até o teste de tom. Captions devem corresponder fielmente à fala audível, sem completar ou alterar o que não se ouve.
- **[Acordado] Escopo e custo enxutos:** manter a Eco como ameaça principal, reutilizar recursos/sons existentes e prototipar com placeholders quando necessário. Sem contratação, gasto, compra de assets ou novo sistema paralelo aprovados.

### Ideias que continuam propostas, não cânone

- **[A validar]** Timbres exatos, ritmo, volume, assinatura de cada sala, desenho de um cue de rota reconhecida e processamento espacial. O princípio é estável; a implementação sonora ainda deve ser testada.
- **[A validar]** Quais anúncios, registros, vozes, personagens e contradições entram na Demo. Os exemplos das propostas não são falas canônicas por si só.
- **[Não canônico até teste/aprovação narrativa]** Qualquer câmera específica (inclusive câmera quatro), horário narrativo específico (inclusive 02:17 ou 03:00), Plataforma 9, Lucas, Passageira, sala inexistente, voz no armário e qualquer explicação para o blecaute ou para a Eco. São propostas, não fatos estabelecidos pelo GDD; não acrescentá-las ao cânone por aparecerem numa proposta.
- **[A validar]** Opções de volume separadas, tratamento visual alternativo e intensidade de sustos devem ser conferidos na interface real antes de serem anunciados como recursos disponíveis.

## Direção de áudio

### 1. Atmosfera: peso sem excesso

A cama ambiental deve sugerir infraestrutura subterrânea — ar parado, vibração distante e metal sob tensão — sem competir com passos, interação, rádio ou sinais de risco. A música é rara. Pausas de som são escolhas de ritmo, não um efeito recorrente usado como alarme falso.

Cada espaço pode ter uma identidade acústica que ajude na orientação, usando a planta-mestre como referência. Não inventar ligações ou áreas novas para justificar uma textura. O ambiente de uma sala não deve ser confundido com a assinatura da Eco.

### 2. Gramática da Eco: cada cue precisa de causa

| Estado real | Cue consistente | O que o jogador pode inferir | Limite de justiça |
|---|---|---|---|
| Investigando uma isca/ruído | Resposta distante e deslocamento sonoro em direção aproximada à fonte | A Eco está verificando aquele ruído | Só tocar se o estado de investigação foi realmente acionado; não entregar posição exata |
| Perseguindo/interceptando | Assinatura reconhecível que se aproxima e ganha ritmo/pressão | Há perigo ativo e tempo para reagir | Não depender de pico de volume, grito ou stinger aleatório; sinal deve anteceder o contato |
| Busca frustrada/perda de interesse | Passos ou ruído ficam mais espaçados e distantes; ambiente retorna gradualmente | A pressão está diminuindo | Não marcar o segundo exato em que a área fica segura |
| Reconheceu padrão de rota, se esse estado for usado | Mudança curta e repetível numa assinatura já ensinada | A rota deixou de ser neutra | Não significa, por si só, que o ataque começou |

**Vínculo obrigatório:** nenhum cue de ameaça pode surgir só para “dar medo”. Gatilho, estado da IA e cue precisam permanecer alinhados em todas as áreas. Se um cue não corresponde a uma mudança real de estado, removê-lo ou tratá-lo como ambiência claramente não ameaçadora; não reclassificá-lo como pista depois.

O jogador deve conseguir distinguir os próprios passos, sons de interação e atividade da Eco. Uma isca tem resposta causal clara: o jogador produz o ruído, ouve a reação real e então decide esconder-se, esperar ou mudar de rota.

### 3. Mixagem: o que nunca pode ser encoberto

Ordem de prioridade, da mais alta para a mais baixa, adotada como diretriz de design:

1. **Interação e feedback de objetivo** — ação executada, estado do gerador e instrução essencial.
2. **Pistas de ameaça que mudam uma decisão** — investigação, perseguição/interceptação e perda de interesse.
3. **Passos e sons do jogador** — o custo acústico das próprias escolhas precisa ser audível.
4. **Rádio, anúncios e lore opcional** — nunca competir com uma pista de sobrevivência.
5. **Ambiência e música** — criar peso e espaço, sem mascarar os itens acima.

Quando surgir uma pista crítica, reduzir temporariamente ambiência, música e/ou rádio conforme necessário. O cue crítico não deve depender de volume extremo. Controles separados de ambiente, efeitos e rádio são uma **recomendação a validar**, não um recurso já confirmado.

### 4. Espaço, captions e acessibilidade

- Mixar direção e distância de forma aproximada, não como radar. Reverberação pode tornar o espaço inquietante, mas não deve contradizer um cue mecânico ensinado.
- Caption sugerido: “passos à direita, distantes” ou “metal se aproximando”; sem coordenadas, marcador persistente ou localização exata.
- Legendar os sinais importantes e oferecer uma alternativa visual discreta para pistas de sobrevivência essenciais, para que mono, audição limitada ou ausência de fones estéreo não bloqueiem a conclusão.
- Conferir se os sinais continuam reconhecíveis em mono; não presumir que pan estéreo sobreviva à conversão.
- **A validar:** testar inteligibilidade, conforto de volume e transições entre silêncio e som; evitar agudos contínuos e picos desconfortáveis.

### 5. Rádio, anúncios e geradores

O rádio é um instrumento imperfeito de leitura/lore, não um detector nem solução automática para a Eco. Interferência ou fragmentos podem sugerir atividade, mas não dão posição precisa. Anúncios e registros são opcionais; contradição cria mistério, não uma nova regra de sobrevivência.

Cada gerador precisa de feedback de ativação reconhecível. Após um dos acionamentos, inserir o rangido/ressonância do trem imóvel como resposta da estação. A causa do som permanece ambígua; ele não deve insinuar que o vagão se moveu se isso não aconteceu no jogo.

## Lore: fragmentos sem resposta definitiva

A história pode dar versões incompatíveis sobre o turno, a estação ou os registros. O jogador pode sair com dúvidas sobre o que ouviu, quando ocorreu e quem gravou. O jogador **não** pode ficar em dúvida sobre para onde ir, se um gerador contou como ativado, se a Eco está investigando ou se já está perseguindo.

- Deixar anúncios/registros fora do caminho crítico e permitir terminar sem coletar todos.
- Preferir detalhes operacionais incompletos, repetições e contradições observáveis a documentos longos de exposição.
- Manter a origem da Eco em aberto. Não a declarar fantasma, máquina, vítima, gravação ou outra coisa.
- Falas citadas nas propostas são material de teste de tom; confirmar o roteiro e a variante de português antes de torná-las canônicas.
- O rangido após um gerador é uma anomalia sonora, não uma explicação.

## Protótipo e validação de baixo custo

Validar uma sequência curta usando o que já existe/placeholder, sem contratar, comprar áudio ou ampliar a demo: cama ambiental contida; cues de investigação, perseguição e perda de interesse; uma isca; um anúncio opcional que reaparece com pequena diferença; ativação de gerador e rangido do trem parado.

Playtest sem explicação externa, em fones estéreo e em mono. Registrar separadamente:

1. As pessoas distinguem investigação de perseguição e percebem quando a Eco perde interesse?
2. Cada cue é atribuído a um evento/estado real, sem falsos alarmes?
3. A direção aproximada ajuda sem revelar posição exata? Em mono, captions/alternativa visual bastam?
4. Objetivos e pistas de sobrevivência continuam claros sem ouvir registros opcionais?
5. O silêncio ou a repetição mudaram uma decisão, em vez de apenas assustar?

**Meta de teste herdada das propostas, ainda a confirmar:** pelo menos 4 de 5 participantes distinguem investigação de perseguição e reconhecem ao menos uma pista aprendível sem tutorial externo. Se falhar, ajustar consistência, timing, mix e captions antes de adicionar lore. O gate de QA também deve confirmar que a sequência não cria bloqueio de progresso.

## Escopo e referências

Esta direção não autoriza mudança da baseline, mapa-mestre, controles, fluxo de três geradores, novos inimigos, novos sistemas, contratação ou gasto. Implementação futura deve ocorrer somente em cópia/branch de trabalho após o gate de design.

- [GDD original](../originals/GhostStation-GDD-original.pdf) — pilares, Eco, isca sonora, geradores e layout da estação.
- [Decisões de escopo](decisoes-e-escopo.md) — direção da Demo e critérios do projeto.
- [Revisão de design](revisao-de-design.md) — baseline, mapa-mestre e pistas justas.
- [Planta-mestre](PLANTA-MESTRA.md) — referência espacial; não presumir conexões não validadas.
- [Rascunho suplementar de áudio e lore](PROPOSTA-AUDIO-LORE.md) — ideias de origem, não fonte canônica nem aprovação de implementação.
- Nenhum arquivo de implementação foi alterado; esta direção não implica que as ideias já existam na build.
