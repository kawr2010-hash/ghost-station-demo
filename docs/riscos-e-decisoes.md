# Riscos, decisões e ideias adicionais

## Decisões de produção registradas

| ID | Decisão | Motivo / condição de revisão |
|---|---|---|
| D-01 | Demo pública de 10–15 minutos; sessão interna pode durar 20–30 minutos. | Preserva a recomendação executiva e usa a sugestão técnica como janela de validação, sem inflar conteúdo. |
| D-02 | Um único gerador ativo e um objetivo de energia/escape. | Prova o ciclo central antes de expandir para três geradores. |
| D-03 | Quatro conjuntos jogáveis; Praça como nó de tensão; Plataforma como marco visual fechado. | Mantém a silhueta do mapa sem abrir todas as alas. |
| D-04 | Eco determinística por estados e seed fixa na validação inicial. | Torna bugs reproduzíveis. Memória probabilística mais sofisticada só após passar o gate. |
| D-05 | Arte e áudio finais começam depois da validação do ciclo. | Evita investir esforço em conteúdo que talvez precise ser redesenhado. |
| D-06 | Sem orçamento externo comprometido. | Usar equipe, ferramentas e capacidade existentes; custos futuros exigem nova decisão. |

## Registro de riscos

| Risco | Sinal de alerta | Mitigação / responsável a designar |
|---|---|---|
| **Crescimento do mapa antes de provar o loop** (principal) | Proposta de abrir novas salas ou adicionar geradores antes do Gate C. | Recorte de quatro conjuntos; mudanças passam por decisão de escopo e impacto no prazo. Produção/direção. |
| **Eco parece injusta ou aleatória** | Jogador não consegue relacionar som, visão e chegada da Eco. | Greybox, sinais consistentes, seed fixa, replay e teste sem guia. Design/engenharia. |
| **A lógica interna é grande demais para uma Demo curta** | Muito tempo calibrando pesos/85%/memória sem feedback perceptível. | Começar por estados e contadores simples; mover aprendizado avançado para backlog pós-gate. Engenharia. |
| **Rádio e lanterna confundem ou trivializam a ameaça** | Jogador ignora pistas ambientais ou usa um aparelho como solução universal. | Uma função principal por aparelho; teste A/B no greybox antes de produzir assets finais. Design/áudio. |
| **Objetos aleatórios escondem bugs e confundem playtest** | A mesma falha não se reproduz ou o jogador perde tempo procurando item. | Seed fixa e layout previsível até M3; randomização somente se houver evidência de valor. Engenharia/design. |
| **Meta de desempenho sem máquina definida** | “60 FPS” não pode ser reproduzido pela equipe. | Nomear o PC de referência em pré-produção e registrar resolução/configuração. Produção/QA. |
| **A build Windows ou Steamworks atrasa a entrega** | Exportação não testada ou acesso/conta/metadados indisponíveis perto do fim. | Validar export cedo; verificar acesso Steamworks no início; manter publicação como gate separado. Engenharia/produção. |
| **Arquivos binários crescem e tornam o histórico pesado** | Modelos, áudio e vídeo grandes são adicionados sem política. | Usar Git LFS para assets realmente grandes; revisar armazenamento antes de adicionar lotes. A cópia atual da planta tem cerca de 4 MB e fica no Git normal. |
| **Escopo/horas reais diferem das premissas** | Uma pessoa acumula programação, arte, áudio e QA; milestone escorrega. | Medir disponibilidade no pré-semana; estender o cronograma em vez de cortar validação. Produção. |

## Ideias adicionais — priorizadas e com gate

### Prioridade alta, baixo custo

- **Sinais com gramática consistente:** aproximação, varredura e resfriamento usam padrões distintos de áudio/luz/relógio. Isso torna a Eco “legível” sem expor a IA.
- **Placas diegéticas curtas:** instruções de emergência e rótulos de energia ensinam função do gerador, saída bloqueada e infraestrutura sem tutorial longo.
- **Replay/seed interno e painel de debug:** ajuda a equipe a reproduzir comportamento sem mostrar números internos ao jogador.
- **Contraste de rotas:** Praça é curta e exposta; Ventilação/Segurança é o contorno. O jogador decide com informação incompleta, mas não às cegas.

### Testar somente depois do ciclo básico

- **Rádio como leitura imperfeita de direção/proximidade**, não marcador de posição exato. Manter ruído e pistas do cenário como fonte principal.
- **Feedback de energia à distância:** após ligar o gerador, uma luz/ronco distante confirma que a estação reagiu e orienta a fuga.
- **Um micro-momento de identidade visual do metrô:** silhueta do vagão, anúncio interrompido ou sinalização antiga; apenas se couber no percurso e não virar conteúdo novo.

### Não colocar na primeira Demo

Segundo e terceiro geradores, mapa inteiro aberto, 50–90 minutos de conteúdo, coleta complexa, sistemas adaptativos difíceis de reproduzir, cosméticos, múltiplos finais ou trabalho externo pago. Revisitar após dados de compreensão, conclusão e feedback.

## Git e ferramentas

O repositório foi planejado como privado. As referências foram copiadas para `reference/`. Há padrões Git LFS documentados para assets grandes, mas Git LFS não está instalado neste ambiente; antes de adicionar arquivos cobertos por esses padrões, instalar e inicializar Git LFS no ambiente de desenvolvimento usado pela equipe.
