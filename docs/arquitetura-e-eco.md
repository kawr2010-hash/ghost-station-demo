# Arquitetura técnica e comunicação da Eco

## Direção técnica

A proposta da equipe é **Godot 4.7 com GDScript**, sem depender de serviços pagos. O princípio é separar o grafo espacial, o ciclo de jogo, as interações e a Eco para que cada parte possa ser testada sem uma fase artística completa.

### Módulos sugeridos

| Módulo | Responsabilidade | Teste mínimo |
|---|---|---|
| `RoomGraph` | Salas, conexões, custo/risco de rotas e caminho navegável. | Todas as áreas da Demo conectadas conforme o grafo aprovado. |
| `NoiseBus` | Publicar eventos de ruído com origem, intensidade e tempo. | Correr, interagir e ativar gerador produzem eventos distintos e reproduzíveis. |
| `PlayerController` | Movimento, correr, agachar, lanterna/rádio e interação universal. | Controles correspondem ao mapa e aos prompts; sem ações duplicadas. |
| `EcoController` | Estados determinísticos, memória simples por sala e escolha do destino. | Repetir o mesmo seed e eventos produz transições reproduzíveis. |
| `GeneratorObjective` | Um objetivo de energia, feedback e consequência sonora. | Ativação atualiza estado e libera a saída uma única vez. |
| `ExitGate` | Condição de conclusão, final e retorno ao menu. | Saída bloqueada antes do objetivo e aberta após ele; sem softlock. |
| `CueDirector` | Coordenar som, luz e sinais do relógio para estados da Eco. | O jogador consegue inferir o estado sem ler variável/debug. |

Usar sinais/eventos em vez de referências rígidas entre cenas sempre que isso facilitar testes. A organização final das pastas deve ser criada junto do projeto Godot, evitando scaffold de código que não foi validado.

## Máquina de estados mínima

1. **Patrulha/espera:** busca informação no grafo e reage às passagens recentes.
2. **Investigar ruído:** vai até a origem de um som sem iniciar perseguição se não houve contato visual.
3. **Perseguir:** contato visual válido interrompe a investigação e inicia perseguição.
4. **Buscar:** após perder a linha de visão, verifica o setor e possíveis esconderijos.
5. **Resfriar/retomar:** sem estímulo visual ou sonoro por aproximadamente 25 segundos, a pressão local cai e a Eco volta à busca geral.

A memória pode começar simples e determinística: contagem/recência de passagem por setor, limiar interno de pressão e desempate estável com seed. O conceito do GDD de terceira passagem e interceptação da quarta pode entrar como uma regra pequena e testável; se ficar difícil de comunicar ou depurar, deve ser adiado. O valor de 85% é estado interno, não uma barra exibida ao jogador.

## Como ensinar a Eco sem explicar demais

| O que acontece | Sinal principal | Confirmação secundária |
|---|---|---|
| Aproximação | passos/ruído direcional que aumenta com proximidade | oscilação breve de luz ou sinal do rádio |
| Investigação/busca | padrão sonoro de varredura com pausas e mudança de direção | luz/sombra denuncia que a Eco está examinando o setor |
| Resfriamento | som perde intensidade ao longo do tempo | relógio dá uma referência consistente para a janela de ~25s |
| Perseguição | mudança inequívoca no padrão/ritmo de som | a Eco mantém detecção durante o deslocamento, como no GDD |

Esses sinais precisam continuar audíveis/visíveis **enquanto o jogador está escondido**. O relógio não deve entregar coordenadas; deve permitir estimar a janela. Usar a mesma gramática de sinais em cada teste, sem mudar arbitrariamente volume, cor ou duração.

## Rádio, lanterna e controles

- **L:** alternar a lanterna; iluminar o caminho deve ajudar a perceber infraestrutura e cobertura. O custo/risco de ser visto pela Eco precisa ser testado em greybox, antes de fechar arte.
- **R:** sugestão de escopo: rádio como leitura imperfeita de proximidade/direção por interferência, sem mapa e sem posição exata. Não dar ao rádio múltiplas funções concorrentes nesta Demo.
- **E:** interação universal; toque para ação imediata e manter pressionado somente onde uma ação contínua exigir isso. O prompt deve indicar qual dos dois comportamentos vale.
- **Q:** agachar; **Shift:** correr; **WASD/setas:** movimento; **1–5:** inventário; **Esc:** pausa.
- Não usar **F, V, K ou C** em mapas, prompts ou tutoriais. Revalidar todos os textos de controle antes do build público.

## Instrumentação somente de desenvolvimento

Uma camada de debug interna deve mostrar estado da Eco, alvo, contagem de passagens, eventos de ruído e timers. Ela ajuda a diagnosticar bugs e testar 10 execuções com seed fixa; não deve aparecer na build pública. Registrar dados localmente e de forma simples, sem telemetria externa nesta fase.

## CI e builds

Depois de existir um projeto Godot exportável, configurar CI para executar testes lógicos em modo headless e gerar/verificar um build Windows com a versão e os templates fixados. A automação deve falhar de forma clara se testes ou exportação falharem. Não fingir uma pipeline funcional antes de o projeto e seus testes existirem.
