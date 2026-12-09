# Ghost Station — Design da demo

## Pitch

Um survival horror psicológico e stealth em primeira pessoa, ambientado em um metrô subterrâneo sem energia. O jogador precisa restaurar a energia e escapar enquanto a Eco observa seus hábitos, reage às rotas e ao ruído e transforma um espaço familiar em uma ameaça legível, mas imprevisível.

## Promessa da experiência

- **Tensão compreensível:** a Eco não age de forma aleatória ou injusta; o ambiente, o áudio e o rádio antecipam mudanças de risco.
- **Escolhas de deslocamento:** correr é rápido e ruidoso; agachar é silencioso e lento; rotas alternativas mudam a exposição ao perigo.
- **Informação com custo:** relógio, lanterna, rádio, ruídos e sinais ambientais ajudam a formar uma leitura incompleta do espaço.
- **Escopo concentrado:** uma missão clara, uma progressão curta e um final inequívoco.

## Decisões fechadas e hipóteses de teste

### Decisões fechadas

- Objetivo macro único: **ativar os três geradores em alas distintas, em qualquer ordem, e escapar pela saída sudoeste**.
- Cenário: metrô subterrâneo sem energia, em primeira pessoa.
- A Eco é adaptativa, baseada em rotas usadas, ruído e hábitos, com comportamento comunicado por pistas.
- O protótipo interno de 10–15 minutos usa **um gerador como candidato** para testar o ciclo, não como escopo da Demo pública.
- A Demo pública para Steam inclui os **três geradores**, em qualquer ordem, e fuga sudoeste após 3/3.
- Os **20–30 minutos são uma hipótese de playtest humano**, não uma duração validada ou promessa; cronometrar as primeiras partidas antes de congelar o corte.
- A planta completa é o **mapa-mestre físico** da Demo e de expansões, não um compromisso de acesso irrestrito a todas as áreas. Bilheteria e Armazém existem fisicamente, mas permanecem trancados e sem chave na Demo; só a ligação nova Praça–Plataforma está aprovada. As regras de acesso e entradas são específicas da Demo e estão detalhadas em [Decisões de escopo](decisoes-e-escopo.md#decisões-fixas-da-demo--mapa-entradas-e-acessibilidade); não alteram o GDD canônico ou o desenho original.
- Controles e nomenclatura seguem a seção própria deste documento.

### Hipóteses a testar

- O jogador entende a relação entre repetição de rotas, ruído e risco sem ver porcentagens ou regras invisíveis.
- Pistas de áudio, rádio e ambiente oferecem informação suficiente para que a Eco pareça ameaçadora, mas justa.
- O ciclo observar → escolher rota → administrar ruído → esconder-se/avançar → interpretar consequências sustenta 10–15 minutos sem fadiga.
- Uma única rota alternativa, quando relevante para o objetivo, produz decisão real em vez de apenas um desvio cosmético.
- O onboarding diegético ensina controles e leitura do espaço sem interromper a tensão.

## Ciclo de jogo

1. **Ler o espaço:** identificar sons, luzes, sinais, relógio, bloqueios e atividade da Eco.
2. **Escolher um caminho:** decidir entre uma rota conhecida, uma alternativa ou uma pausa para observar.
3. **Administrar exposição:** alternar caminhada, corrida e agachamento; controlar o ruído e o uso da lanterna/rádio.
4. **Reagir:** esconder-se em armários, usar iscas sonoras, esperar uma janela ou mudar de direção.
5. **Confirmar progresso:** interagir com o objetivo, interpretar a resposta do ambiente e atualizar o plano de fuga.
6. **Escapar ou recomeçar o trecho:** o final comunica claramente sucesso; uma falha deve apontar a causa por sinais observáveis.

## Fluxo da demo: início, meio e fim

### Início — orientação e primeiro risco

O jogador começa em uma área de serviço próxima à saída sul, com a estação sem energia. Um onboarding diegético apresenta movimento, interação universal, lanterna/rádio, leitura do relógio e a diferença entre deslocamento ruidoso e silencioso. Um primeiro sinal da Eco estabelece que o perigo responde ao som e à presença, sem revelar regras numéricas.

### Meio — restauração da energia

A exploração conecta a praça central às alas da estação. Na Demo pública, o jogador localiza e ativa **três geradores separados, em qualquer ordem**; a progressão 0/3–3/3 restaura a energia e libera a fuga sudoeste. Para o protótipo interno, um único gerador é somente candidato para isolar o ciclo. A Sala de Som pode apoiar pistas e iscas quando fizer sentido no greybox, sem tornar-se requisito adicional de conclusão.

A progressão oferece uma **rota principal** e uma **rota alternativa significativa**, com diferenças de ruído, exposição e informação. Repetir a mesma rota aumenta sinais de atenção da Eco; variar o caminho, observar e reduzir ruído são respostas possíveis. O jogo comunica a mudança por áudio, rádio, ambiente e comportamento, não por porcentagens invisíveis.

### Fim — fuga e encerramento

Após ativar os três geradores, o espaço muda de forma legível: iluminação, sistemas e sons confirmam o avanço. A saída no sudoeste fica disponível, e o jogador atravessa a consequência final da escolha de rota até um encerramento claro de fuga. A Demo não promete múltiplos finais nem uma campanha completa.

## Escopo do protótipo interno — 10–15 min

O protótipo deve validar apenas o ciclo principal:

- um trecho navegável do metrô com praça central e conexões essenciais;
- um gerador como candidato de teste, em vez dos três objetivos da Demo pública;
- uma rota alternativa identificável;
- Eco em estado de perseguição/pressão limitado, com sinais claros de causa e consequência;
- ruído de corrida, agachamento silencioso, armários, relógio, iscas sonoras e interação universal;
- onboarding diegético mínimo;
- início, progressão e final de teste, sem compromisso com acabamento ou conteúdo de expansão.

## Escopo da Demo pública Steam — duração a medir

A Demo amplia o protótipo sem mudar seu objetivo macro:

- três geradores em alas distintas, concluíveis em qualquer ordem;
- energia restaurada em 3/3 e fuga pela saída sudoeste;
- uma rota alternativa significativa entre áreas do mapa;
- exploração controlada das zonas necessárias;
- Eco adaptativa com pistas de áudio, rádio e ambiente;
- final claro de fuga;
- apresentação e polimento suficientes para uma experiência pública curta.

Ficam fora do compromisso: campanha completa, múltiplos objetivos macro, múltiplos finais, sistemas de progressão permanentes e conteúdo adicional não necessário para validar a experiência.

## Mapa-mestre e uso por zonas

A planta completa organiza futuras expansões e serve como referência espacial; a demo usa somente um recorte funcional.

- **Sul — Sala de Serviço 1:** origem candidata para a fatia inicial e orientação.
- **Centro — Bilheteria, Lojinhas e Praça de Alimentação:** nó de leitura e decisão entre caminhos.
- **Noroeste — Gerador 2, Servidores e Plataforma dos Trens:** uma das alas de objetivo e ligação à estação.
- **Leste — Segurança, Ventilação e Armazém:** Segurança e Ventilação podem compor o espaço de circulação; o Armazém existe fisicamente, mas fica trancado e inacessível na Demo. Tem 1 entrada física confirmada e 0 acessíveis; a possível segunda abertura norte segue pendente de revisão e não conta.
- **Sudeste — Gerador 1 e Sala de Som:** uma das alas de objetivo e possível referência para pistas/isca.
- **Sudoeste — Gerador 3, Sala de Espera e Saída:** ala do terceiro objetivo e destino de fuga após 3/3.
- A ligação direta **Gerador 1→Praça** da anotação antiga não é confirmada pela planta e não está aprovada; não contar nem implementar sem evidência visual clara e nova aprovação explícita. A única nova conexão aprovada é Praça–Plataforma.

## Onboarding diegético

O ensino acontece por necessidade imediata e por elementos do cenário: sinalização de serviço, luzes de emergência, mensagens no rádio, sons de sistemas desligados e objetos interagíveis. O jogador aprende primeiro a se mover e interagir, depois a distinguir corrida de agachamento, e então a relacionar ruído, esconderijo e rota. Cada instrução deve ser curta, contextual e confirmada por uma consequência observável.

## Eco: comportamento legível

A Eco observa principalmente **rotas usadas, ruído produzido e hábitos repetidos**. A adaptação deve ser apresentada como uma tendência percebida, não como um sorteio arbitrário:

- repetição de uma rota pode gerar sons, interrupções, presença ou sinais ambientais naquela direção;
- corrida e outras fontes de ruído podem atrair atenção; agachar reduz a exposição, sem torná-la nula;
- rádio, reverberação, mudanças de iluminação, portas, silhuetas e pausas no ambiente antecipam risco;
- a Eco deve oferecer margem de reação: o jogador pode ouvir, interpretar, esconder-se, usar uma isca ou escolher a rota alternativa;
- falhas devem permitir reconstruir a causa a partir de sinais, evitando punição sem leitura;
- regras internas podem ser calibradas durante o teste, mas porcentagens e indicadores invisíveis não são apresentados ao jogador.

## Controles obrigatórios

| Ação | Controle |
|---|---|
| Mover | **WASD / setas** |
| Correr | **Shift** |
| Agachar | **Q** |
| Interação universal | **E** — toque ou segurar conforme a ação |
| Alternar lanterna/rádio | **L / R** |
| Inventário | **1–5** |
| Pausa | **Esc** |

Os mapas e prompts devem excluir **F, V, K e C**. Nenhuma ação da demo deve depender dessas teclas.

## Inclusões e exclusões de design

**Incluído:** horror psicológico, stealth em primeira pessoa, metrô sem energia, leitura por áudio/rádio/ambiente, gestão de ruído, agachamento, armários, relógio como informação, iscas sonoras, rotas alternativas, Eco adaptativa e encerramento claro.

**Excluído do compromisso atual:** conteúdo não aprovado, sistemas paralelos que desviem do objetivo macro, regras expostas em porcentagens, aleatoriedade sem pista, expansão integral da planta, múltiplas campanhas, múltiplos finais e qualquer controle fora da lista obrigatória.
