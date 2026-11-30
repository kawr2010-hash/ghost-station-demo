# Ghost Station — proposta de áudio, atmosfera e lore

> **RASCUNHO SUPLEMENTAR — NÃO CANÔNICO.** O único documento de direção vigente é [Ghost Station — direção canônica de terror, áudio e lore](direcao-terror-audio-lore.md). Este arquivo conserva material de discussão; não é um segundo guia, não aprova implementação e não altera o GDD, o escopo ou a baseline. Em caso de divergência, prevalece o documento canônico.

**Estado:** proposta de design para discussão e prototipagem; não altera o cânone do GDD nem aprova implementação ou escopo.

## Intenção

O terror deve nascer da espera e da leitura de sinais, não de sustos constantes. A estação parece continuar funcionando sem energia; a Eco parece aprender como o jogador pensa. O áudio tem dois trabalhos distintos:

- tornar a sobrevivência legível: o jogador consegue distinguir investigação, busca, perseguição e resfriamento;
- contar uma história incompleta: o jogador sente que a estação repete algo que aconteceu, sem receber uma explicação definitiva sobre a origem da Eco.

A regra de ouro é: a lore pode ser ambígua; as pistas que afetam a vida do jogador, não.

## Gramática sonora da Eco

Usar poucos motivos reconhecíveis, sempre com o mesmo significado. Não tocar tudo ao mesmo tempo: a mixagem deve abrir espaço para o som mais importante daquele instante.

1. **Ambiente neutro:** ruído baixo e contínuo de trilhos, transformadores e ar parado. Pausas reais no som são intencionais; o silêncio excessivo é um sinal de mudança, não um efeito reproduzido a cada minuto.
2. **Investigação de ruído:** depois de uma isca, responder com um toque metálico distante, seguido por passos ou vibração que se deslocam na direção aproximada da origem do ruído. O jogador aprende que a Eco está investigando, sem receber uma seta ou posição exata.
3. **Rota reconhecida:** na terceira passagem repetida, uma assinatura curta e consistente surge no setor: por exemplo, uma nota metálica que volta com atraso impossível ou um relé que cessa de piscar. É o aviso de que a rota deixou de ser neutra, não um alarme de “vai ser atacado agora”.
4. **Interceptação/perseguição:** quando a Eco escolhe interceptar ou inicia perseguição, o motivo da rota se aproxima e ganha ritmo, com direção espacial aproximada. A mudança precisa ser perceptível antes de a ameaça alcançar o jogador, mas não deve garantir uma rota segura.
5. **Busca e resfriamento:** passos interrompidos, ruído que se afasta e intervalos cada vez maiores comunicam uma busca frustrada. O decaimento acompanha a janela de cerca de 25 segundos do GDD, sem um som que revele a hora exata em que o corredor fica seguro.

A terceira passagem e as pistas de perseguição não devem depender de volume alto. Evitar “stingers” aleatórios que pareçam ataque iminente quando nenhuma regra de perigo mudou.

## Assinaturas das salas da planta

Cada espaço ganha uma textura útil à orientação, sem se tornar uma trilha musical permanente:

- **Sala de Serviço:** ambiente fechado, relé elétrico irregular e ventilação muito baixa; é a referência de segurança inicial.
- **Plataforma dos Trens:** reverberação longa, metal que estala ao esfriar e vibração de trilho sem movimento visível; deixa o tamanho da estação assustador.
- **Praça de Alimentação:** teto aberto e eco amplo, placas ou persianas que vibram; os passos ficam difíceis de localizar com precisão, então sinais da Eco devem continuar claros.
- **Sala de Som:** alto-falante com ruído próprio, útil para ensinar a isca. O som de isca do jogador precisa ser distinguível do áudio falso da estação.
- **Segurança/Ventilação:** ventilador com pulso previsível e mudanças de corrente de ar; serve de rota alternativa e contraste acústico.
- **Sala de Espera/Saída:** placas com zumbido fraco e reverb mais seco; o caminho de extração pode ser reconhecido pelo espaço, sem marcador de Eco.

Uma sala não deve emitir a assinatura de outra se isso confundir navegação. A Eco pode imitar ou deformar sons, mas o jogo deve primeiro ensinar a versão confiável.

## Rádio, iscas e mixagem

O rádio é um instrumento imperfeito, não um detector da Eco. Ele pode captar fragmentos de anúncios, interferência e uma mudança de sinal quando a Eco está ativa, mas não exibe direção precisa nem resolve a ameaça sozinho. Uma isca sonora deve ter resposta causal clara: o jogador cria o ruído, ouve a reação à distância, e então escolhe esconder-se, esperar ou mudar de rota.

Prioridade de mixagem, do mais importante ao mais baixo:

1. interação e feedback do objetivo;
2. pistas de ameaça que alteram decisões;
3. passos e sons do jogador;
4. rádio e anúncios de lore;
5. cama ambiental e música rara.

Quando a Eco dá uma pista crítica, baixar por alguns segundos o ambiente e o rádio; não competir com a informação. Manter controles separados de ambiente, efeitos e rádio.

## Lore por fragmentos, sem fechar a origem

O GDD apresenta a Eco, a estação apagada, o rádio, a sala de som e as pistas operacionais, mas não fixa a causa da criatura. Preservar isso. Não explicar que a Eco é fantasma, máquina ou vítima na primeira Demo; deixar o jogador comparar relatos incompletos.

- **Boletim no início:** instruções banais do turno e um aviso sobre a última viagem que parece ter sido cortado antes do motivo.
- **Registro de segurança:** alguém confirma que ouviu um anúncio repetido, enquanto a gravação seguinte mostra o microfone desligado.
- **Reação ao gerador:** após a energia voltar, acende-se a estação, mas um som de trem percorre os trilhos sem que o vagão se mova. O progresso do jogador torna o espaço mais presente, não automaticamente seguro.
- **Última reaparição:** uma frase neutra de anúncio retorna mais tarde com a pausa ou a entonação ligeiramente errada. A Eco parece ter aprendido a voz da estação, sem explicar se entende o que diz.

Exemplo de fragmento opcional, sujeito a revisão de narrativa:

> “Atenção, passageiros. O serviço permanece interrompido. Aguarde novas instruções.”
>
> Mais tarde, a mesma gravação termina com uma segunda voz, meio segundo atrasada: “...aguarde.”

Lore nunca deve esconder instrução necessária em áudio opcional. Legendas preservam pistas, e o jogador pode concluir objetivos mesmo sem ouvir todos os registros.

## Recorte de protótipo de áudio

Validar primeiro uma única sequência curta, sem nova entidade, sistema de energia portátil ou composição musical extensa:

- uma cama ambiental por sala aberta;
- cinco estados sonoros da Eco acima;
- uma isca no espaço da Sala de Som;
- um anúncio que reaparece uma vez com alteração sutil;
- um retorno sonoro após ativar um gerador.

Playtest com pessoas sem contexto: perguntar o que entenderam de cada som, quando pensaram que a Eco estava investigando ou perseguindo e se o silêncio mudou uma decisão. Meta inicial: pelo menos 4 de 5 distinguir investigação de perseguição e notar uma pista aprendível, sem tutorial externo. Se não entenderem, ajustar consistência, volume e timing antes de adicionar mais camadas de lore.

## Acessibilidade e guardrails

- Legendas opcionais para pistas importantes, com tipo e direção aproximada — nunca a posição exata da Eco.
- Alternativa visual sutil para pistas essenciais; não exigir estéreo ou audição perfeita para concluir a Demo.
- Controles separados de volume, opção de reduzir sustos repentinos, flashes e tremor de câmera.
- Evitar ruídos contínuos muito agudos ou picos desconfortáveis; manter o contraste pelo ritmo, timbre e silêncio.
- Não usar mudança sonora sem consequência mecânica, nem mudar o significado de uma pista depois de ensiná-la.
