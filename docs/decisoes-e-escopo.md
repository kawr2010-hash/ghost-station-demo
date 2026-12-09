# Decisões de escopo — Ghost Station Demo

## Norte do projeto

A promessa central é sobreviver a uma Eco que aprende padrões, usando leitura do espaço, gestão de ruído e escolha de rota — não reflexos rápidos nem sustos arbitrários.

## Decisões fixas da Demo — mapa, entradas e acessibilidade

Estas são restrições de escopo da Demo. Não reescrevem nem substituem o GDD original, e não alteram a imagem da planta desenhada pelo criador. O GDD continua sendo a referência canônica para o design geral; estas decisões governam somente o corte e o estado de acesso da Demo.

- A base física da Demo é a **planta-mestre grande desenhada à mão**, não um laboratório de uma sala. Áreas podem estar seladas, mas não se deve substituir a topologia-mestre por um mapa linear.
- **Bilheteria e Armazém existem fisicamente** no mapa da Demo, mas permanecem trancados e inacessíveis: a chave necessária não está disponível nesta Demo.
- A única **nova conexão** aprovada é **Praça de Alimentação–Plataforma dos Trens**. Não abrir áreas seladas, nem inferir, adicionar ou presumir outras conexões com base em proximidade, rótulos ou esquemas antigos; relações existentes só podem ser tratadas como existentes quando confirmadas pela planta original.
- A planta original **não confirma Servidores–Bilheteria**. Não contar essa ligação como existente nem implementá-la sem nova evidência visual clara. A revisão da topologia permanece pendente enquanto esse ponto não for resolvido.
- Cada sala física, **exceto a Saída**, deve ter no mínimo **duas entradas físicas**. Uma entrada é uma porta/abertura física distinta para dentro da sala. Contagem de portas e acessibilidade de jogo são critérios separados: uma porta trancada continua sendo entrada física, mas não torna a sala acessível; uma abertura inferida não conta como porta confirmada.
- Se o desenho original parecer mostrar menos de duas entradas, ou se a abertura for ambígua, registrar a sala para revisão. Não inventar conexão, destino ou porta para cumprir a regra. O **Armazém tem 1 entrada física confirmada e 0 entradas acessíveis** na Demo; a possível segunda abertura norte está pendente de revisão visual e não conta. O mínimo de duas entradas permanece não resolvido para essa sala, sem atribuir destino nem acrescentar conexão.

## Fases e gates

1. **Protótipo interno (10–15 min):** testar se o jogador entende o objetivo, lê as pistas da Eco, aprende o custo do ruído e consegue usar ao menos uma alternativa tática. O protótipo não precisa de acabamento visual avançado.
2. **Gate de validação:** revisar playtests e corrigir bloqueios de compreensão, navegação, justiça percebida, acessibilidade dos prompts e bugs críticos. Se o ciclo não for compreendido ou parecer injusto, iterar aqui; não avançar por calendário.
3. **Demo pública Steam:** somente após o gate, criar uma fatia polida com três geradores, rota alternativa e fuga pelo sudoeste. A duração de 20–30 minutos é hipótese a medir em playtest humano, não compromisso; resolver a divergência com os 50–90 minutos do GDD a partir dos dados das primeiras partidas.
4. **Expansões:** a planta completa continua sendo o mapa-mestre; áreas fora da fatia pública ficam reservadas para conteúdo futuro.

## Decisões de experiência

- A Eco é adaptativa, mas suas intenções precisam ser inferíveis por pistas de áudio, rádio e ambiente.
- A repetição de rotas cria pressão; os jogadores recebem pistas e oportunidades de mudar de plano, em vez de um aviso numérico de probabilidade.
- Corrida gera risco sonoro; furtividade e esconderijos servem como contrajogo, não como invulnerabilidade.
- A Demo pública tem três geradores e fuga sudoeste; o protótipo interno de 10–15 minutos testa um gerador.
- A duração pública de 20–30 minutos é uma hipótese a validar com playtest humano, não uma promessa; manter registrada a divergência com a faixa de 50–90 minutos do GDD.
- A ligação direta Gerador 1→Praça da anotação visual **não está confirmada pela planta nem aprovada**. Não a contar nem implementar; a antiga anotação é material de proposta, não autorização. A única nova conexão atualmente aprovada é Praça–Plataforma.
- O mapa prioriza loops, marcos visuais e pelo menos um desvio que contorne a rota central sob risco.

## Decisão formal de fluxo — após sincronização da baseline

- Com **três geradores ativos**, a fuga sudoeste deve ser liberada pela **Sala de Espera**, conforme planta/GDD.
- A **Sala dos Sistemas e os três consoles são opcionais**; não podem bloquear a conclusão da Demo.
- A condição atual `systemsDistributionComplete` é uma **discrepância de fluxo confirmada, não bug**. A decisão aprova corrigi-la numa branch separada do CTO somente depois de a baseline e este pacote estarem preservados e sincronizados no remoto.
- A implementação futura deve provar a fuga sem visitar Sistemas nem usar consoles, documentar testes e regressão e passar por revisão antes de qualquer integração. A baseline e publicação corrente ficam sem essa correção.

## Controles obrigatórios

WASD/setas para mover; Shift para correr; Q para agachar; E para interação universal (toque ou segurar conforme a ação); L/R para alternar lanterna e rádio; 1–5 para inventário; Esc para pausar. Excluir F/V/K/C de mapas, prompts e instruções.

## Hipóteses a testar, não fatos

- Jogadores conseguem notar as pistas da Eco sem uma barra de confiança visível.
- Uma rota alternativa é descoberta e escolhida quando a rota central fica perigosa.
- A Eco parece consistente e adaptativa, não aleatória ou onisciente.
- A sequência dos três geradores sustenta tensão sem transformar a Demo em repetição; duração e ritmo só serão avaliados com dados humanos.

As metas quantitativas e a forma de medir essas hipóteses ficam no plano de testes e devem ser ajustadas com dados reais de playtest.
