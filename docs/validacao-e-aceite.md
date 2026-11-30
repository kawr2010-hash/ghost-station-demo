# Validação e critérios de aceite

Os números abaixo são **metas iniciais para decidir**, não resultados já medidos. Ajustá-los após o primeiro playtest sem relaxar o princípio central: o jogador precisa entender sinais justos da Eco e conseguir concluir o ciclo.

## Experiência e compreensão

- Duração-alvo da Demo pública: **10–15 minutos** para uma primeira sessão.
- O jogador consegue, sem explicação oral, identificar o objetivo de energia e perceber que a saída só abre após a ativação.
- Após jogar, pelo menos 8 de 10 participantes de teste (se houver 10 disponíveis) conseguem explicar que ruído atrai/informa a Eco e que a busca pode esfriar; se não houver amostra suficiente, registrar a limitação em vez de tratar como aprovação estatística.
- Jogadores reconhecem por som/luz/relógio quando a Eco se aproxima, investiga e perde interesse; os sinais continuam presentes quando estão escondidos.
- Lanterna e rádio têm funções distintas e são descobertos sem confundir a função de interação universal.
- O atalho pela Praça e o contorno Ventilação/Segurança comunicam escolhas reais de risco/cobertura.

## Robustez da Eco e do ciclo

- **10 execuções reproduzíveis com seed fixa**: a Eco não fica presa, não ignora ruído/objetivo e sempre consegue percorrer os destinos alcançáveis.
- Mesma sequência de inputs/seed deve produzir decisões equivalentes o bastante para depuração.
- Gerador, estado de energia e saída não podem ficar dessincronizados após reinício, interação repetida ou perseguição.
- **Nenhum softlock conhecido** no ciclo completo; fazer pelo menos um teste de resistência de 30 minutos em build de QA. O soak não altera a duração da Demo.
- Testar os casos de borda: isca sem linha de visão; visão durante deslocamento; jogador escondido durante os ~25 segundos; gerador acionado sob pressão; morte/reinício; sair da rota/entrar em porta trancada.

## Desempenho e entrega

- Alvo: **60 FPS em 1080p** no PC de referência registrado no início do projeto. Sem identificar CPU/GPU/RAM, a meta ainda não é verificável.
- Build Windows criada de forma repetível em CI depois de fixar Godot 4.7 e templates.
- Mapa de controles e prompts conferidos: WASD/setas, Shift, Q, E, L/R, 1–5, Esc; sem F/V/K/C.
- Teste de instalação/execução, áudio, resolução, pause/retorno, reinício e encerramento.
- Sem dependência de material externo (vídeos/guias) para completar o tutorial básico.

## Roteiro de teste por gate

1. **Greybox:** percurso, portas, colisões, alcance da saída e legibilidade do mapa.
2. **Ciclo sem arte:** realizar isca, observar investigação, esconder-se, esperar resfriamento, ligar gerador e escapar.
3. **Teste de compreensão:** observação silenciosa de jogadores; anotar primeira confusão e primeira inferência correta.
4. **Regressão fixa:** 10 execuções com seed e eventos controlados; registrar estado/transição da Eco.
5. **Soak/performance:** 30 minutos, 1080p no PC de referência; medir gargalos e procurar softlocks.
6. **Release candidate:** validar build Windows e revisar todos os textos, controles e assets de loja.

## Decisão do gate

A Demo não avança para publicação se a Eco parecer arbitrária, se os sinais forem ilegíveis, se jogadores não entenderem o objetivo, se houver bloqueio conhecido ou se a build não cumprir o PC de referência. Corrigir o ciclo é preferível a adicionar tutorial extenso, salas ou um segundo gerador.
