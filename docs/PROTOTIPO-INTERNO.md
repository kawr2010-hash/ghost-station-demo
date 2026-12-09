# Protótipo interno — teste do loop

## Objetivo

Validar, em uma sessão curta, se o jogador entende e se diverte com o núcleo de Ghost Station: observar a Eco, inferir o que ela está fazendo e escolher quando mudar de rota. A duração-alvo é **10–15 minutos**. Este é um teste interno de design, não o build público da Steam.

## Fatia jogável

- Início na **Sala de Serviço 1**.
- Uma meta principal de energia e fuga com **um gerador**. Gerador 1 é uma localização candidata, a confirmar no greybox; o escopo de um gerador para o protótipo interno está decidido.
- Fluxo de teste proposto: **Serviço → gerador único → saída de teste**, com Gerador 1/Sala de Som como opção de localização a validar contra a planta e a baseline.
- A Praça e os setores Segurança/Ventilação podem orientar a seleção da fatia, mas sua proximidade ou papel de rota não aprova conexões físicas. Não presumir nem adicionar ligações ausentes da planta; a única nova conexão aprovada é Praça–Plataforma.
- A ligação direta **Gerador 1→Praça** da anotação antiga não está confirmada pela planta nem aprovada; não contar nem implementá-la. A única nova conexão aprovada é Praça–Plataforma; qualquer outra exige evidência visual clara e nova aprovação explícita.
- Depois de religar a energia, disparar uma mudança clara de estado da Eco e permitir uma retirada curta até a saída de teste. A Demo pública tem três geradores e fuga sudoeste; não extrapolar sua duração a partir deste protótipo interno.
- Colocação de itens fixa durante os testes iniciais, para que sessões diferentes comparem o mesmo balanceamento. Randomização fica para depois que o loop estiver claro.

O blockout deve respeitar as conexões da [planta-mestre](PLANTA-MESTRA.md). Para o protótipo, salas fora da fatia podem ser portas trancadas, silhuetas ou áreas sem acesso; não é preciso construir o metrô inteiro.

## Recursos e bloqueios

Consumo de carga pela lanterna ou pelo rádio ainda é **hipótese a validar**, não uma regra do GDD. Testar a situação de energia/carga zerada antes de um objetivo obrigatório. Recursos opcionais nunca podem tornar a conclusão impossível; um item necessário precisa de reserva ou de uma forma de recuperação acessível antes de qualquer bloqueio irreversível.

## A Eco: adaptativa, não arbitrária

O jogador não vê porcentagens de confiança. A Eco pode aprender passagens repetidas e investigar ruídos, mas cada estado importante deve deixar pistas coerentes em mais de um canal:

| Estado percebido | Som | Rádio | Ambiente |
| --- | --- | --- | --- |
| Patrulha | Passos distantes e lentos | Sinal limpo ou ruído de fundo leve | Luzes estáveis |
| Investigando um estímulo | Passos direcionais aproximando-se do ponto do ruído | Dois pulsos curtos de estática | Luminárias da área de busca piscam em âmbar |
| Busca concentrada/cerco | Passos próximos, varredura e pausa antes da entrada | Três pulsos repetidos, reconhecíveis | Luz de emergência pulsa; portas/objetos vibram de forma sutil |
| Perdendo interesse | Passos se afastam e diminuem | Sinal volta a ficar limpo | Luzes param de piscar |

Os padrões devem ser ensinados no contexto antes de serem cobrados. Som e rádio precisam de legendas/subtítulos opcionais; a informação essencial não pode depender apenas de cor. Correr e repetir uma rota têm consequência perceptível, não uma punição invisível.

## Critérios para considerar o loop promissor

Metas iniciais de playtest — **hipóteses a ajustar com observação**, não resultados já medidos:

- Uma pessoa que não conhece o jogo consegue concluir ou chegar ao final do teste em até 15 minutos, sem explicação oral do desenvolvedor.
- Ao menos 2 de cada 3 participantes conseguem apontar uma pista que indicou onde/a que a Eco estava reagindo.
- Os participantes percebem diferença entre repetir a rota e variar o caminho, e conseguem nomear uma decisão tática própria.
- Não há bloqueio de progressão, interação sem feedback ou trecho de espera sem informação útil.
- A rota escolhida, duração, mortes, momentos de confusão e feedback voluntário são anotados; não coletar voz ou dados pessoais sem consentimento.

Se os jogadores descrevem a Eco como “aleatória” ou não notam as pistas, o próximo trabalho é melhorar feedback e onboarding — não simplesmente reduzir a dificuldade.
