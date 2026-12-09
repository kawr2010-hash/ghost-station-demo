# Roteiro da Demo pública da Steam

A Demo pública vem **depois** do teste interno. Ela deve apresentar uma experiência completa e curta, não tentar entregar todo o metrô.

## Direção formal — duração ainda a validar

- A Demo terá **três geradores em qualquer ordem e fuga pelo sudoeste via Sala de Espera após 3/3**, conforme decisão formal de Direção e Produção.
- **Sala dos Sistemas e os três consoles são opcionais**; não podem bloquear a fuga. A baseline atual exige `systemsDistributionComplete`, discrepância de fluxo confirmada, não bug; a correção será isolada em branch futura do CTO, depois da sincronização, e não entra na publicação corrente.
- **20–30 minutos é uma hipótese**, não compromisso público; medir em playtest humano e resolver a divergência com os 50–90 minutos do GDD a partir dos dados das primeiras partidas ([registro e gate](GATE-CONTAGEM-GERADORES.md)).
- O mapa físico da Demo usa como base a **planta-mestre grande desenhada à mão**, não um laboratório de uma sala. **Bilheteria e Armazém existem fisicamente, mas ficam trancados e inacessíveis; a chave não está disponível na Demo.**
- A única nova conexão aprovada é **Praça de Alimentação–Plataforma dos Trens**; nenhuma área selada ou outra conexão está autorizada a abrir por inferência. Cada sala, exceto a Saída, precisa de duas entradas físicas confirmadas, contadas separadamente da acessibilidade. O Armazém tem **1 entrada física confirmada e 0 acessíveis**; a possível segunda abertura norte está pendente de revisão visual, não conta e deixa o requisito sem solução para essa sala.
- A planta original não confirma **Servidores–Bilheteria**; não contar nem implementar essa ligação sem nova evidência visual clara. A revisão da topologia permanece pendente.
- Uma rota alternativa real, com custo/risco diferente, além da rota principal.
- A Eco aprende hábitos, mas som, rádio e ambiente dão pistas consistentes.
- Um final claro: o jogador entende que concluiu a missão da Demo e vê uma última consequência narrativa.
- A Planta-Mestre inteira permanece como base de expansão, mas os setores não necessários podem ficar fechados nesta versão.

O protótipo interno de 10–15 minutos usa **um gerador**. A anotação visual mais recente contém uma nota antiga de “1 ou 3” que foi supersedida pela decisão formal. A ligação direta **Gerador 1→Praça não está confirmada pela planta e não está aprovada**; não a contar nem implementar sem evidência visual clara e nova aprovação explícita. A revisão de design e as ideias priorizadas são insumos do Lead Game Designer, não um corte aprovado. A única nova conexão aprovada segue sendo Praça–Plataforma.

## Portões de desenvolvimento

### 1. Protótipo interno — 10–15 min

Construir uma fatia curta e repetível, com início, uma tarefa, rota alternativa, Eco legível e final de teste. O foco é provar a tensão e a compreensão do loop; arte final e salas distantes ficam fora.

### 2. Playtests e revisão

Convidar pessoas que não conheçam o projeto. Observar sem explicar as soluções. Corrigir primeiro falhas de compreensão, bloqueios, áudio confuso e duração. Repetir os testes até os sinais do [plano interno](PROTOTIPO-INTERNO.md) serem satisfatórios.

### 3. Demo Steam — duração definida após playtest

Preparar uma fatia pública polida com os três geradores, rota alternativa, fuga sudoeste, sinalização ambiental, tutorial integrado e final. Medir taxa de conclusão, duração humana, escolha de rota, mortes/reinícios, compreensão das pistas e interesse voluntário em acompanhar o jogo; não anunciar 20–30 minutos como compromisso antes dos dados.

### 4. Preparação de distribuição

Antes de publicar, gerar executáveis para as plataformas escolhidas, testar instalação/abertura em máquinas limpas, opções gráficas, resolução, áudio, teclado e controle; revisar créditos/licenças dos assets e conferir página, descrição, screenshots e trailer. Exigir **zero softlocks reproduzíveis e 100% dos bugs bloqueadores/altos corrigidos**, com a matriz de regressão aprovada. **Este repositório ainda não contém um build de Steam pronto nem um envio publicado.** Consulte [validação e aceite](validacao-e-aceite.md).

## O que vale adicionar, por prioridade

### Essencial para a Demo

- Onboarding de 1–2 minutos dentro do jogo: caminhar, correr/agachar, usar E e interpretar uma primeira pista da Eco.
- Prompts e tela “Como Jogar” alinhados aos controles definidos no README; nenhum atalho F/V/K/C.
- Legendas/subtítulos para pistas importantes de áudio, volume separado de ambiente/efeitos e opções de brilho/sensibilidade.
- Feedback claro ao interagir, errar um requisito, concluir o objetivo de energia, ser detectado e escapar.
- Um resumo curto ao final com duração, rota e dica aprendida, sem revelar as probabilidades internas da Eco.
- Português brasileiro revisado; inglês pode entrar na preparação pública se houver orçamento de localização.

### Depois de validar

- Posicionamento variável de um recurso por partida, mantendo pistas suficientes para não virar tentativa e erro.
- Mais de uma configuração de agressividade da Eco para calibrar acessibilidade e tensão.
- Colecionáveis de história ambiental e pequenas diferenças entre rotas, sem aumentar a quantidade de objetivos principais.
- Suporte a controle, remapeamento e testes em Steam Deck/PC portátil.
- Estatísticas locais de partidas para ajudar o jogador a entender hábitos, se isso combinar com o tom.

### Deixar para a expansão

A abertura integral do mapa, duração ampliada de 50–90 minutos, uso da Plataforma como ala extensa, finais alternativos, novas entidades, capítulos e modos adicionais ficam fora da primeira Demo sem nova decisão. A Sala dos Sistemas e os consoles podem existir como conteúdo opcional, mas nunca são requisito da fuga. Os três geradores da Demo não implicam abrir toda a estação.

## Indicadores do teste público

Acompanhar, de forma agregada e respeitando privacidade: quantas pessoas iniciam/concluem a Demo, tempo até cada gerador e até a fuga sudoeste, duração total, rotas escolhidas, mortes/reinícios, compreensão das pistas e feedback qualitativo. Comparar versões e resolver a divergência de duração por dados humanos; não presumir sucesso só por visualizações ou downloads.
