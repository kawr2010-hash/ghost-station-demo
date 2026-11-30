# GHOST STATION — Pacote de produção Unity

Este pacote traduz a demo jogável em Three.js para uma produção equivalente em **Unity 6 / URP**, pensada para uma pessoa a trabalhar **6 horas por dia**. Não é um projeto Unity compilado: é o plano de arquitetura, os scripts modulares e o calendário de montagem que permitem reconstruir a mesma demo com qualidade de produção.

## O que está incluído

| Documento | Conteúdo |
| --- | --- |
| [01-arquitetura.md](01-arquitetura.md) | Estrutura de pastas, cenas, prefabs, ScriptableObjects e fluxo de dependências. |
| [02-sistemas-e-scripts.md](02-sistemas-e-scripts.md) | Responsabilidade de cada sistema, contratos C#, ligações e ordem de arranque. |
| [03-plano-6h-dia.md](03-plano-6h-dia.md) | Calendário de 14 dias úteis, 6 h/dia, com marcos, critérios de aceitação e buffer. |
| [04-roteiro-e-conteudo.md](04-roteiro-e-conteudo.md) | Roteiro beat a beat, localizações, puzzles, falas e regras da demo. |
| [Scripts/](Scripts/) | Scripts C# modulares, comentados, prontos a colar em `Assets/_Project/Scripts`. |

## Princípios

1. **Uma cena jogável, muitos sistemas.** `02_Station` contém a estação inteira. Cenas adicionais só para boot, menu e ending. Para uma demo single-player, cenas adicionais introduzem estados persistentes sem benefício.
2. **Dados fora do código.** Itens, objetivos, falas, canais de rádio e configuração de criaturas vivem em ScriptableObjects. O código só orquestra.
3. **O jogador nunca perde progresso de missão.** Morrer repõe posição, oxigénio e inventário (só a lanterna fica), mas mantém os objetivos concluídos.
4. **Cada criatura tem uma regra legível.** A Eco aprende rotas; a Observadora nunca ataca; a Criatura dos Armários responde mal e abre o armário se falares escondido.
5. **O susto é coreografado, não aleatório.** A demo tem beats fixos. A IA pode variar a aproximação, nunca o desfecho narrativo.

## Requisitos técnicos

- Unity 6 LTS, pipeline URP, Input System (ou o antigo `Input` nos scripts, com nota de migração).
- NavMesh para a Eco e a Observadora; a Criatura dos Armários não precisa de NavMesh.
- TextMeshPro para toda a UI.
- Um mixer de áudio com buses `Master`, `Music`, `SFX`, `Voice`, `UI`.
- Um `GameConfig` ScriptableObject com tempos, raios e dificuldade.
- Git com LFS para arte/áudio; builds WebGL e Windows.

## Como usar os scripts

1. Cria o projeto Unity 6 URP e a estrutura de pastas de [01-arquitetura.md](01-arquitetura.md).
2. Copia `Scripts/` para `Assets/_Project/Scripts` e organiza os ficheiros pelas pastas de domínio de [01-arquitetura.md](01-arquitetura.md) (`Core`, `Player`, `Systems`, `AI`, `Puzzles`, `UI`, `Audio`).
3. Cria os ScriptableObjects indicados em [02-sistemas-e-scripts.md](02-sistemas-e-scripts.md).
4. Monta a cena cinzenta (greybox) seguindo as medidas de [04-roteiro-e-conteudo.md](04-roteiro-e-conteudo.md).
5. Liga as referências no `GameDirector` e testa cada beat isoladamente antes de juntar.
6. Segue o calendário de [03-plano-6h-dia.md](03-plano-6h-dia.md), sem saltar os marcos de teste.

## Estado da demo

A demo termina com a frase **“Nós veremos em breve.”**, a porta aberta a brilhar, fade para preto, créditos e a mensagem **“Obrigado por ver a nossa Demonstração”**. Os Finais 1 e 3 não fazem parte deste pacote.
