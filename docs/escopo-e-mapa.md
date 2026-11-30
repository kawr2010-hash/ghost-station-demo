# Escopo e leitura da planta

## O que a Demo precisa provar

A primeira Demo não precisa provar toda a estação; precisa provar que **ler a Eco e manipular seu foco é divertido, tenso e compreensível**. A promessa pública é uma sessão curta de 10–15 minutos com um objetivo claro e uma conclusão.

### Dentro do primeiro recorte

- Uma partida single-player em primeira pessoa.
- Um gerador ativo (Gerador 1), com ativação barulhenta e consequência perceptível.
- Um objetivo macro: restabelecer energia e escapar.
- Eco com estados determinísticos e sinais observáveis de aproximação, busca e resfriamento.
- Um esconderijo, uma isca de ruído e uma rota alternativa que demonstrem o contra-jogo.
- Quatro conjuntos jogáveis: **Sala de Serviço**, **Sala de Som/Gerador 1**, **Ventilação/Segurança**, **Sala de Espera/Saída**.
- A **Praça de Alimentação** como cruzamento curto e exposto, não como uma ala com lojas abertas.
- A **Plataforma dos Trens** como marco visual à distância; não é um espaço explorável nesta Demo.
- Seed fixa nos testes de sistema e de balanceamento; aleatoriedade só depois que o ciclo estiver validado.

### Fora do primeiro recorte

Geradores 2 e 3; alas completas de Sistemas/Servidores, Armazém, Bilheteria, Lojinhas, Sala de Espera expandida e Plataforma; partidas de 50–90 minutos; conteúdo narrativo colecionável extenso; IA probabilística avançada que seja difícil de depurar; geração aleatória de objetivo que impeça reproduzir bugs; contratação externa. Esses itens podem voltar ao plano após evidência de que o ciclo curto funciona.

## Fluxo proposto

1. **Começo — Sala de Serviço:** aprender movimento, interação e observar o relógio; saída bloqueada.
2. **Ida — Sala de Som/Gerador 1:** ouvir a Eco, criar uma isca controlada ou escolher uma passagem silenciosa; reativar o único gerador.
3. **Volta — escolha sob pressão:** após o ruído do gerador, a Praça oferece um atalho mais curto e exposto; Ventilação/Segurança oferece o contorno recomendado, mais protegido.
4. **Final — Sala de Espera/Saída:** atravessar a última porta e encerrar a Demo. O objetivo e a condição de conclusão devem ser inequívocos.

O grafo abaixo é uma **proposta de greybox**, não um redesenho definitivo da planta. Ele preserva a rota curta sugerida pela direção criativa e deixa explícita a bifurcação de risco.

```mermaid
flowchart LR
    S["Sala de Serviço<br/>spawn e tutorial"] --> G["Sala de Som / Gerador 1<br/>isca + objetivo único"]
    G -->|"atalho: curto e exposto"| P{"Praça de Alimentação<br/>nó de tensão"}
    G -->|"contorno: cobertura"| V["Ventilação / Segurança<br/>rota alternativa"]
    P --> V
    V --> X["Sala de Espera / Saída<br/>final"]
    P -. "vista / orientação" .-> T["Plataforma dos Trens<br/>marco visual, bloqueada"]
    B["Outras alas do GDD<br/>fechadas nesta Demo"] -. "expansão futura" .-> P
```

## Regras para não deixar o mapa crescer

- Toda sala aberta deve ensinar, testar ou concluir um elemento do ciclo. Se não tiver função, vira porta fechada, vista ou conteúdo futuro.
- A Plataforma pode impressionar pela silhueta do vagão, luzes e profundidade; não precisa ser atravessável para cumprir a função de orientação.
- A Praça deve gerar decisão espacial (atalho exposto versus contorno), não virar um segundo nível.
- Portas fechadas precisam indicar de modo legível que estão trancadas e não sugerir falsamente um caminho obrigatório.
- Não colocar itens colecionáveis ou ramais sem saída se alongarem o percurso sem aprofundar a leitura da Eco.
- A rota de retorno deve ser distinta da ida o bastante para testar a quebra de hábito, mas simples o bastante para caber em 10–15 minutos.

## Controle de duração

Alvo de playtest: Demo pública concluída em 10–15 minutos por quem está vendo o ciclo pela primeira vez. Se o teste ficar mais longo, primeiro simplificar deslocamentos, clarificar o objetivo e reduzir fricção; **não adicionar salas** para acomodar a duração antiga do GDD. Repetições e sessões de 20–30 minutos ficam para validação interna.

## Referências-fonte

- [GDD original](../reference/ghost-station-gdd.pdf): visão ampliada, IA, controles descritos no documento, topologia e régua de tempo antiga.
- [Planta desenhada](../reference/ghost-station-map-original.jpg): adjacências e nomes dos espaços que inspiram o grafo compacto.
