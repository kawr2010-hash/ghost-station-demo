# Plano de testes — Ghost Station

## 1. Objetivo e escopo

Validar, primeiro em um protótipo interno de **10–15 minutos**, se o ciclo principal é compreensível, jogável e tecnicamente estável:

1. ler o ambiente e as pistas da Eco;
2. navegar pela estação sem depender de uma rota única;
3. restaurar a energia;
4. usar furtividade, ruído, armários e espera para atravessar a malha;
5. escolher uma rota alternativa quando o miolo estiver arriscado;
6. alcançar uma saída clara e concluir a fuga.

Somente se esse ciclo funcionar sem bloqueios graves, preparar a Demo Steam com **três geradores e fuga sudoeste**. A duração de 20–30 minutos é hipótese a medir, não compromisso; comparar os tempos humanos das primeiras partidas com a referência de 50–90 minutos do GDD. A planta completa permanece como mapa-mestre: a versão testada deve manter a coerência espacial da malha, dos loops, das salas trancadas, dos corredores sem saída e da rota alternativa, sem exigir que todo o mapa seja conteúdo jogável nesta etapa. O protótipo interno de 10–15 minutos usa apenas um gerador.

A Eco pode ser adaptativa, mas deve ser **previsível por pistas claras** de som, rádio e ambiente. O teste não deve ensinar uma porcentagem de probabilidade: o jogador precisa deduzir risco e direção sem HUD explicativo da confiança da Eco.

## 2. Configuração e regras do teste

- Registrar build, configuração de acessibilidade, resolução, dispositivo de entrada e observações do moderador.
- Fazer uma execução limpa, sem explicar a solução. O moderador pode esclarecer apenas falha técnica ou controle que não respondeu.
- Não usar walkthrough, mapa externo ou material do GDD durante a execução.
- Cronometrar início, primeiro entendimento do objetivo, cada morte/reinício, primeiro uso de armário, primeira tentativa de rota alternativa, restauração da energia e saída.
- Gravar tela e áudio apenas com consentimento. Anotar verbalizações espontâneas, hesitações, retornos ao mesmo corredor, tentativas de atravessar portas bloqueadas e momentos em que o jogador identifica a Eco sem vê-la.
- Repetir cada caso de regressão após correção em uma execução limpa.
- Controles obrigatórios: **WASD/setas** para deslocamento, **Shift** para corrida, **Q** para furtividade, **E** para interação/armário, **L/R** para a função contextual definida pela build, **1–5** para seleção de itens/recursos e **Esc** para pausa/menu. Não introduzir nem exigir **F, V, K ou C**.

## 3. Critérios de aprovação do protótipo interno

O protótipo passa para a próxima decisão quando o ciclo de exploração, leitura da Eco, energia e fuga pode ser completado por jogadores sem auxílio, sem bloqueio de progressão e sem erro de controle que comprometa a sessão. Dificuldade, duração e os limiares abaixo são **metas iniciais a calibrar**; não são resultados observados.

## 4. Casos de teste funcionais

Cada caso deve ser executado em uma sessão limpa quando o estado inicial for relevante. Resultado: `Passa`, `Falha`, `Bloqueado` ou `Não aplicável`. Registrar evidência, passos para reproduzir e impacto.

### 4.1 Navegação, controles e orientação

| ID | Verificação executável | Esperado |
|---|---|---|
| NAV-01 | Iniciar uma partida e testar WASD e cada seta, uma direção por vez; combinar direções e parar. | Movimento consistente, sem direção invertida, travamento ou aceleração inesperada; teclado não perde comando ao sair de uma interação. |
| NAV-02 | Testar Shift em área aberta, durante curva e próximo a obstáculo; soltar e pressionar novamente. | Corrida aumenta deslocamento e produz assinatura sonora alta conforme design; não atravessa colisores nem deixa o jogador preso. |
| NAV-03 | Testar Q parado, andando, em curva e próximo da Eco. | Furtividade reduz silhueta/ruído conforme design, sem tornar o jogador invisível de modo inexplicável; alternância é perceptível pelo comportamento e pelo som. |
| NAV-04 | Acionar E em portas, itens, geradores e armários; pressionar repetidamente e afastar durante o progresso. | Cada alvo aceita a interação correta uma vez; prompt corresponde à ação; não há dupla ativação, softlock ou estado parcial incorreto. |
| NAV-05 | Verificar L/R, 1–5 e Esc em jogo, em interação, após morte e nos menus. | Todos respondem à função definida; Esc pausa ou abre menu sem apagar progresso; retornar ao jogo preserva estado. Nenhuma ação necessária usa F/V/K/C. |
| NAV-06 | Percorrer a estação usando marcos visuais e a planta mental, sem minimapa explicativo. | Plataforma, Praça de Alimentação, Bilheteria, Geradores, ala leste e Saída podem ser distinguidos; o jogador consegue voltar ao objetivo sem depender de orientação externa. |
| NAV-07 | Encostar em paredes, cantos, portas, armários e objetos durante caminhada e corrida. | Colisão previsível, sem atravessar geometria, ficar preso ou bloquear passagem essencial. |
| NAV-08 | Reproduzir em cópia isolada o relato de smoke parcial perto do armário; anotar posição e sequência exata de ações, testar Esc → “Desencravar” e depois tentar avançar o objetivo do posto. | Registrar se a recuperação de movimento é repetível e por que o objetivo não avança; o relato atual permanece não confirmado e não deve ser classificado como playtest humano/falha comprovada. Não alterar a baseline. |

### 4.2 Objetivo, progressão e saída

| ID | Verificação executável | Esperado |
|---|---|---|
| OBJ-01 | Começar sem instrução verbal do moderador e perguntar somente depois de um período de observação definido pela sessão: “o que você acha que precisa fazer?”. | O cenário, rádio e/ou prompts comunicam o objetivo macro de restaurar energia e fugir sem texto excessivo. |
| OBJ-02 | Na Demo pública e no jogo completo, visitar os três geradores em ordem variável, ativar cada um uma única vez e retornar ao espaço de circulação. Na fatia interna, exercitar um gerador. | O estado progride de 0/3 a 3/3 e a saída sudoeste abre após o terceiro; cada ativação tem feedback inequívoco. |
| OBJ-03 | Interromper uma ativação e retomá-la, ou sair e voltar após outro objetivo. | O sistema não duplica, perde ou marca incorretamente o objetivo; o estado persistente é compreensível. |
| OBJ-04 | Tentar a Sala de Espera/Saída antes da energia e depois de restaurá-la. | Antes da energia, o bloqueio informa o suficiente sem revelar solução indevida; depois, a saída abre e conduz a um final claro. |
| OBJ-05 | Completar o ciclo de energia e fuga em uma partida nova. | Há condição de vitória explícita, transição/final sem ambiguidade e retorno seguro ao menu ou encerramento. |
| OBJ-06 | Reiniciar após morte e após conclusão. | Reinício não preserva estado indevido nem apaga configurações; o jogador sabe que a nova tentativa começou. |

### 4.3 Eco, pistas e regra de repetição

| ID | Verificação executável | Esperado |
|---|---|---|
| ECO-01 | Observar rádio, ruídos, luzes, ambiente e assinatura sonora antes de um encontro; pedir ao jogador para indicar onde imagina que a Eco está e para onde vai. | Pistas de som, rádio e ambiente são distinguíveis e apontam para uma leitura coerente; o jogador não precisa ver a Eco para formar hipótese. |
| ECO-02 | Repetir deliberadamente a mesma passagem três vezes e tentar a quarta entrada. | A 3ª passagem aumenta a sensação de risco de modo perceptível; a 4ª entrada sofre a interceptação prevista ou uma resposta equivalente, sem parecer teleporte ou punição aleatória. Registrar rota, intervalo e estímulos. |
| ECO-03 | Variar a rota antes da 4ª entrada e comparar com ECO-02. | A quebra de padrão altera a oportunidade de interceptação de forma legível; não há rota sempre segura nem punição inevitável. |
| ECO-04 | Fazer ruído controlado sem contato visual e esconder-se imediatamente. | A Eco investiga o ruído, sua direção/varredura pode ser inferida e não inicia perseguição visual sem avistamento. |
| ECO-05 | Provocar ruído, ser visto durante o deslocamento ou cruzar uma linha de visão. | A consequência diferencia investigação sonora de perseguição visual; a transição é clara por som, rádio e comportamento, sem HUD de probabilidade. |
| ECO-06 | Aguardar oculto aproximadamente uma janela de resfriamento usando o relógio e observar o setor. | Após busca frustrada e sem novos estímulos, a pressão diminui gradualmente; o jogador consegue decidir quando sair, sem garantia absoluta de segurança. |
| ECO-07 | Repetir o mesmo experimento em sala diferente e com intervalo diferente. | A Eco reage ao histórico e às condições da partida, mas a regra permanece previsível; diferenças não parecem bug ou aleatoriedade sem pista. |
| ECO-08 | Atingir uma situação de alta repetição/pressão e testar se som, rádio e ambiente comunicam o cerco. | O patamar crítico é percebido por sinais diegéticos; não aparece porcentagem ou barra explicativa de confiança. |
| ECO-09 | Jogar sem falar em voz alta e, no fim, explicar o que cada pista significava. | A interpretação não depende exclusivamente de tutorial oral do moderador; confusões recorrentes são registradas para ajuste de sinalização. |

### 4.3.1 Prova sonora de baixo custo

Executar estes casos na fatia interna e em uma cópia/branch isolada, antes de produzir áudio ou vozes finais. O moderador não explica a Eco, a regra de rota ou o significado das pistas. SND-01 é o gate de compreensão acordado; os demais casos registram legibilidade, acessibilidade e preservação do lore.

| ID | Verificação executável | Esperado |
|---|---|---|
| SND-01 | Com cinco jogadores de primeira viagem, sem explicação externa, repetir a mesma rota três vezes e tocar o motivo de rota aprendida antes da entrada seguinte. Perguntar de forma neutra: “o que você entendeu desse som e o que faria agora?”. | **Gate: pelo menos 4/5** inferem que a Eco aprendeu/reconheceu o padrão e que repetir a rota aumenta o risco de interceptação. Não precisam apontar localização; o som não deve sugerir ataque garantido. Se falhar, ajustar e testar com participantes não expostos à versão anterior. |
| SND-02 | Sem HUD de posição, tocar em ordem variada as três assinaturas fixas — investigar, perseguir/interceptar e perder interesse — em situações controladas. Perguntar o que a Eco está fazendo, sem fornecer opções antes da resposta espontânea; conferir também o estado real registrado. | Pelo menos 4/5 distinguem investigação de perseguição/interceptação. Registrar separadamente a leitura de perda de interesse; cada cue ocorre apenas no estado real correspondente, sem falso alarme. Retunar motivo confundido; perda de interesse é gradual e não promete segurança absoluta. |
| SND-03 | Percorrer as áreas já aprovadas para a prova: plataforma/trilhos, circuito leste de ventilação e setor de energia/geradores. Atravessar os bolsões de silêncio e escutar ações críticas em cada camada. | Cada área tem identidade audível e ao menos um bolsão de silêncio intencional; beds não imitam a Eco nem mascaram passos, ameaça ou interação. Ao surgir pista crítica, abrir espaço reduzindo temporariamente ambiente/rádio. Não criar salas novas. |
| SND-04 | Jogar uma sessão ignorando todos os fragmentos de rádio/anúncios; em outra, ouvir os fragmentos opcionais sobre a última viagem. Perguntar depois o que foi entendido, sem confirmar teorias. | O objetivo e a fuga continuam claros sem rádio. Os fragmentos contradizem-se de propósito, nenhum deles é necessário para vencer ou confirma sozinho a origem da Eco; interpretações de lore ficam registradas como hipóteses do jogador. |
| SND-05 | Ativar o primeiro gerador e aguardar/continuar jogando sem interagir com o trem. Repetir em nova sessão para confirmar o gatilho. | O evento sonoro do trem vazio ocorre uma única vez por sessão, após a ativação, sem travar movimento ou progressão e sem afirmar uma origem sobrenatural específica. A ausência de movimento visível do trem não torna o evento incompreensível. |
| SND-06 | Conferir captions e alternativa visual discreta para todos os sons críticos (três estados da Eco, motivo de rota, feedback essencial de gerador, trem e fala de rádio); testar com fones estéreo, em mono, em baixa luz e com efeitos reduzidos. | Todo som crítico tem caption legível e coerente, com direção/distância apenas aproximadas quando úteis; alternativa visual não mostra posição exata. A pista essencial continua acessível sem depender de estéreo ou volume extremo; não contradizer o som nem indicar segurança garantida. |

### 4.4 Ruído, furtividade, armários e espera

| ID | Verificação executável | Esperado |
|---|---|---|
| MEC-01 | Comparar caminhada, corrida (Shift), furtividade (Q), ativação de gerador e ruído intencional no mesmo setor. | Cada ação possui assinatura sonora distinguível e consequência proporcional; correr é útil e arriscado, não uma opção sempre correta. |
| MEC-02 | Usar Q para atravessar uma interseção próxima à Eco sem contato visual. | A travessia furtiva é possível quando bem executada; a Eco não detecta por regra invisível nem ignora uma ação claramente audível. |
| MEC-03 | Entrar em armário com E, permanecer parado, sair e tentar entrar durante perseguição. | Entrada/saída têm prompt e feedback claros; armário permite aguardar e observar, com risco e limites consistentes; não cria invulnerabilidade acidental. |
| MEC-04 | Usar armário para aguardar a janela de resfriamento após uma isca sonora. | O jogador consegue testar a estratégia e compreender o momento de saída pelo relógio e pelas pistas, sem precisar de HUD de probabilidade. |
| MEC-05 | Sair do armário no momento errado, fazer ruído e repetir a tentativa. | A falha é recuperável ou comunica claramente a consequência; não há bloqueio permanente de progressão. |

### 4.5 Rota alternativa, locks e legibilidade espacial

| ID | Verificação executável | Esperado |
|---|---|---|
| MAP-01 | Diante de ameaça no miolo, testar uma rota alternativa usando apenas ligações confirmadas pela planta e aprovadas para a Demo. Manter o Armazém fechado e fora do percurso acessível. | A rota alternativa é real, navegável e útil, com custo/risco próprio, sem atravessar o Armazém trancado nem depender de uma conexão inferida. |
| MAP-02 | Comparar a rota principal e a alternativa após um gerador gerar ruído, usando somente conexões confirmadas pela planta e as decisões aprovadas para a Demo. | O jogador entende quando vale mudar de rota. A ligação Gerador 1→Praça da anotação antiga não é contada nem implementada; a única nova conexão aprovada é Praça–Plataforma. |
| MAP-03 | Testar cada porta trancada e corredor sem saída em exploração e durante fuga. | O bloqueio é visual/sonoramente legível, não parece falha de interação e não fecha a única saída sem aviso suficiente. |
| MAP-04 | Entrar deliberadamente em um ramal bloqueado e retornar. | O jogador consegue reconhecer o erro, retornar sem ficar preso e atualizar sua leitura do mapa. |
| MAP-05 | Chegar à saída por uma rota alternativa depois de concluir objetivos. | A saída e seus prompts não dependem de uma ordem não comunicada; a rota alternativa não quebra o gatilho do final. |

### 4.6 Acessibilidade e legibilidade dos prompts

| ID | Verificação executável | Esperado |
|---|---|---|
| ACC-01 | Ler todos os prompts de interação em monitor pequeno, resolução baixa suportada e distância normal de jogo. | Texto, contraste, tamanho, posição e duração permitem leitura sem pausar repetidamente. |
| ACC-02 | Observar prompts de porta bloqueada, gerador, armário, saída e item em situações de baixa luz e alta tensão. | Prompt não se confunde com fundo, ruído visual ou outro alvo; a ação e o estado são inequívocos. |
| ACC-03 | Testar volume de efeitos, rádio e ambiente separadamente e em conjunto, incluindo configuração reduzida. | As pistas críticas permanecem distinguíveis ou têm apoio visual acessível; reduzir volume não torna o objetivo impossível. |
| ACC-04 | Testar pausa, retorno, remapeamento/opções disponíveis e leitura de menus. | Opções são navegáveis com os controles fixos e não escondem comandos essenciais; Esc sempre oferece saída segura. |
| ACC-05 | Solicitar que o jogador descreva o prompt sem ajuda ao aproximar-se de cada interação principal. | O prompt nomeia a ação real, não usa termos ambíguos e aparece no momento adequado. |
| ACC-06 | Conferir que nenhuma instrução, tutorial ou prompt exige F, V, K ou C. | A build usa somente o conjunto aprovado: WASD/setas, Shift, Q, E, L/R, 1–5 e Esc. |

## 5. Sessão de playtest curta

### Roteiro do moderador

1. **Abertura (até 2 min):** explicar apenas que é uma experiência de metrô e que o participante deve jogar como jogaria sozinho. Confirmar consentimento para gravação, sensibilidade a terror e dispositivo de entrada.
2. **Reconhecimento (2–3 min):** entregar controle e observar se o participante descobre deslocamento, interação e objetivo sem tutorial oral. Não apontar portas, geradores ou rota.
3. **Execução livre (até 10 min):** deixar o participante tentar restaurar energia, interpretar a Eco, testar ruído/furtividade e alcançar a saída. Se morrer, permitir uma nova tentativa curta; não resolver o enigma.
4. **Sonda sem indução (1–2 min):** perguntar o que faria agora, onde acredita que a Eco está e por que escolheria determinada rota. Não confirmar respostas durante a partida.
5. **Encerramento (2–3 min):** aplicar as perguntas pós-teste, registrar compreensão, frustração, intenção de continuar e pontos de confusão.

Para validar a duração completa, fazer uma segunda rodada interna com o mesmo núcleo de sistemas e permitir 10–15 minutos totais por participante. Se o ciclo não puder ser compreendido nesse intervalo, corrigir clareza e bloqueios antes de expandir conteúdo.

### Perguntas pós-teste

- Qual era o objetivo principal? Como você sabia que estava avançando?
- O que você entendeu pelas pistas do rádio, do som e do ambiente? Qual pista foi mais confiável?
- O que você acha que aconteceu na 3ª passagem e o que esperava na 4ª?
- Como você distinguiu investigação por ruído de perseguição após ser visto?
- Quando decidiu correr, andar furtivamente ou esperar em um armário? O que sustentou essa decisão?
- Você percebeu uma rota alternativa? Quando ela pareceu melhor que a rota pelo miolo?
- Alguma porta ou corredor pareceu bugado, ou apenas bloqueado por design?
- Em algum momento você deixou de saber o próximo passo? O que teria ajudado sem um HUD de porcentagem?
- Algum comando, prompt, texto, som ou contraste impediu a ação?
- Você conseguiu identificar a saída e entender o final? O que mudaria para continuar jogando?

## 6. Métricas e gate (metas iniciais a calibrar)

As proporções abaixo são **metas iniciais para calibrar após as primeiras rodadas**, nunca resultados observados e nunca substitutos de evidência qualitativa. Calcular por participante e por build; excluir sessões interrompidas por falha externa, mas registrar essas falhas separadamente.

### Gate do protótipo interno

- **Próximo objetivo:** pelo menos 4 de 5 participantes identificam verbalmente o próximo objetivo sem dica direta após uma transição de estado.
- **Pistas da Eco:** pelo menos 4 de 5 interpretam corretamente ao menos duas de três famílias de pista (som, rádio, ambiente) em um cenário preparado, sem barra ou porcentagem de probabilidade.
- **Regra de repetição:** pelo menos 3 de 5 antecipam que repetir a rota aumenta o risco ou percebem a consequência na 4ª entrada; registrar toda interpretação errada, mesmo que o jogador sobreviva.
- **Gate SND-01 da prova sonora:** em cinco jogadores de primeira viagem e sem explicação externa, pelo menos 4/5 entendem pelo motivo sonoro que a Eco aprendeu a rota repetida e que reutilizá-la aumenta o risco de interceptação. Registrar amostra, pergunta neutra e respostas; não contar como acerto uma explicação dada pelo moderador.
- **Ruído versus furtividade:** pelo menos 4 de 5 explicam a diferença entre correr/ruído, furtividade e contato visual após experimentar as ações.
- **Armários e espera:** pelo menos 3 de 5 usam ou descrevem um armário como ferramenta de espera/observação, sem concluir que é invulnerabilidade garantida.
- **Rota alternativa:** pelo menos 4 de 5 encontram ou reconhecem uma rota alternativa quando o caminho principal é sinalizado como arriscado.
- **Conclusão sem bloqueio:** pelo menos 4 de 5 chegam a um estado de conclusão ou identificam corretamente o último passo sem ajuda; nenhum participante fica preso por bloqueio de geometria, estado ou porta.
- **Controles/prompts:** pelo menos 4 de 5 executam deslocamento, corrida, furtividade, interação, pausa e seleção necessários sem comando não aprovado; nenhum caso crítico exige F/V/K/C.

### Gate para a Demo Steam pública — duração a validar

- O ciclo completo é concluível em uma execução limpa pela maioria da amostra interna, sem alongamento causado por confusão evitável. Registrar a distribuição dos tempos humanos e compará-la com a hipótese de 20–30 minutos e a referência de 50–90 minutos do GDD; só então decidir e registrar a duração-alvo pública.
- Não há bloqueador aberto de progressão, saída ou retorno ao menu; falhas críticas são reproduzíveis, atribuídas e corrigidas ou explicitamente retiradas do escopo.
- A Eco oferece contra-jogo legível: jogadores conseguem justificar decisões por pistas, não por tentativa aleatória ou memorização de uma rota única.
- A rota alternativa funciona do início ao fim, a saída tem estado pré/pós-energia compreensível e o final comunica claramente a conclusão.
- Prompts, contraste, áudio essencial e pausa foram aprovados nas configurações suportadas; não há interação principal dependente de F/V/K/C.
- Os limiares acima foram recalibrados com dados de pelo menos uma rodada interna adicional e nenhuma métrica crítica piorou após correções.

## 7. Severidade de bugs

- **S0 — bloqueador:** impede iniciar, jogar, restaurar energia, alcançar a saída ou retornar ao menu; softlock; crash; perda/corrupção de progresso; controle essencial inutilizável; risco de exposição indevida de dados. Não publicar.
- **S1 — crítico:** quebra o ciclo principal, torna a Eco ilegível ou injusta, elimina a rota alternativa, permite escapar da progressão, deixa o jogador preso em geometria ou faz a saída/final não reconhecer a conclusão. Corrigir ou remover o caso antes do gate público.
- **S2 — alto:** afeta uma mecânica importante, um prompt, uma pista crítica, uma porta bloqueada ou uma configuração de acessibilidade, mas há contorno consistente. Só publicar com contorno testado e sem queda dos limiares de compreensão.
- **S3 — médio:** erro localizado de colisão, áudio, texto, feedback ou visual que não impede a conclusão, mas confunde ou reduz a legibilidade. Corrigir antes da publicação quando afetar objetivo, Eco ou navegação.
- **S4 — baixo:** cosmético, editorial ou de polimento sem impacto no entendimento, controle ou fluxo. Pode entrar no backlog com reprodução e evidência.

Todo bug deve conter: ID do caso, build, pré-condições, passos reproduzíveis, resultado esperado, resultado atual, frequência, severidade, evidência e estado de correção. Reclassificar após o reteste.

## 8. Critérios de pronto (Definition of Done)

A fase interna está pronta quando todos os casos críticos foram executados, o ciclo de energia–rota–fuga foi concluído sem bloqueio, as pistas permitem dedução sem HUD de probabilidade, a regra de repetição é percebida, ruído/furtividade/armários têm respostas consistentes e a rota alternativa foi validada.

A Demo Steam pública está pronta somente quando os critérios do gate forem atendidos, não houver S0 ou S1 aberto no fluxo principal, controles e prompts estiverem coerentes com o conjunto fixo, a saída e o final estiverem claros, a duração-alvo tiver sido escolhida com base em partidas humanas e as evidências de acessibilidade/legibilidade estiverem registradas. Os 20–30 minutos continuam hipótese até essa validação; se as primeiras partidas ficarem longas, cortar primeiro corredores/conteúdo lateral, preservando os três geradores. Itens cosméticos ou de acabamento que não alterem esses critérios podem permanecer no backlog, sempre com severidade e risco documentados.
