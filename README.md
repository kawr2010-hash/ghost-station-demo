# Ghost Station — Demo para Steam

> **Dossiê de pré-produção e coordenação.** Esta versão organiza o escopo, a rota, os marcos e os critérios da Demo; ainda não contém um build jogável. A prioridade é provar um ciclo curto e legível antes de produzir o mapa completo.

## A proposta em uma frase

Um survival horror de metrô em que o jogador aprende a **ler a Eco** — pelos sons, sinais de luz e relógio — para criar uma distração, esperar a busca passar, religar um gerador e escapar.

## Recorte da Demo pública

- **Duração-alvo:** 10–15 minutos.
- **Objetivo:** reativar apenas o Gerador 1 e alcançar a saída.
- **Rota-base:** Sala de Serviço → Sala de Som/Gerador 1 → retorno por Ventilação/Segurança → Sala de Espera/Saída.
- **Uma rota alternativa:** cruzamento mais curto e exposto pela Praça de Alimentação.
- **Espaços acessíveis:** quatro conjuntos compactos (Serviço; Som/Gerador 1; Ventilação/Segurança; Espera/Saída). A Praça funciona como nó de tensão, não como ala inteira; a Plataforma dos Trens é um marco visual e permanece fechada.
- **Ciclo:** explorar → criar ruído/isca → ler a Eco e se esconder → cumprir o objetivo → escapar.
- **Base técnica indicada pela equipe:** Godot 4.7, GDScript, módulos independentes, grafo de salas e IA determinística por estados.

O GDD descreve a visão ampliada da estação, três geradores e partidas de 50–90 minutos. Isso **não é o escopo da primeira Demo Steam**. A fatia pública será curta; a equipe pode testar internamente por 20–30 minutos e fazer um teste de resistência de 30 minutos sem adicionar conteúdo só para alongar a Demo. Ver [escopo e mapa](docs/escopo-e-mapa.md) e [plano de produção](docs/plano-de-producao.md).

## Controles previstos

| Ação | Controle |
|---|---|
| Mover | WASD ou setas |
| Correr | Shift |
| Agachar | Q |
| Interação universal (toque/manter conforme o contexto) | E |
| Alternar lanterna | L |
| Alternar rádio | R |
| Inventário | 1–5 |
| Pausar | Esc |

**F, V, K e C não devem aparecer** no mapa de controles, nas instruções nem nos tutoriais. O rádio deve ter uma função única e compreensível na Demo; a sugestão atual é captar interferência direcional imperfeita da Eco, sem substituir os sinais do cenário.

## Marcos de produção

1. Travar escopo, plataforma de teste e critérios de aceite.
2. Montar a rota em greybox e validar navegação/controles.
3. Fazer o ciclo principal funcionar com arte provisória.
4. Testar a Eco e o objetivo; só então congelar escopo.
5. Produzir arte/áudio finais, polir, testar e gerar build Windows.
6. Preparar materiais e validar o fluxo de publicação na Steam.

O detalhamento, as dependências, os riscos e o backlog estão em `docs/`. As referências entregues foram preservadas em [`reference/`](reference/): GDD original e planta desenhada.

## Estado e regra de escopo

- **Fase:** pré-produção / planejamento.
- **Orçamento externo:** não comprometido.
- **Próximo gate:** aprovar o recorte de quatro conjuntos jogáveis e iniciar o greybox.
- Conteúdo novo só entra na Demo se ajudar a ensinar ou testar o ciclo principal; geradores 2 e 3, alas completas e sistemas avançados ficam para depois da validação.
