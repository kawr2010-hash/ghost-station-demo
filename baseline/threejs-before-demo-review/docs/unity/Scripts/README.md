# Scripts C# — guia rápido

Estes scripts são a espinha da demo. Foram escritos para Unity 6 / URP e não dependem de packages externos além de TextMeshPro e NavMesh.

| Ficheiro | Responsabilidade | Depende de |
| --- | --- | --- |
| `DataDefinitions.cs` | `ItemDefinition`, `MissionDefinition`, `ObjectiveDefinition`, `GameConfig` | — |
| `PlayerController.cs` | Andar, correr, agachar com Q, lanterna com L, microfone opcional, esconder, teleportar | `GameConfig` |
| `InteractionSystem.cs` | Raycast, prompt, holds, interface `IInteractable` | `PlayerController`, `HUDController` |
| `InventorySystem.cs` | 5 slots, stack, equipar, reset | `ItemDefinition` |
| `MissionSystem.cs` | Objetivos, checkpoints, missão atual | `MissionDefinition`, `SaveSystem` |
| `SaveSystem.cs` | JSON de progresso em `persistentDataPath` | — |
| `PowerSystem.cs` | Fases de energia, luzes, geradores | — |
| `OxygenSystem.cs` | Oxigénio, ventilação, morte por asfixia | `GameConfig` |
| `EcoAI.cs` | Patrulha, ouvir, ver, perseguir, memória de rotas | `NavMeshAgent` |
| `ObserverAI.cs` | Observação da ventilação, informação | `EcoAI` |
| `WardrobeCreature.cs` | Verificação, voz, abertura do armário | `PlayerController` |
| `RadioSystem.cs` | Três canais, comandos, ruído | `InventorySystem`, `EcoAI` |
| `PuzzleController.cs` | Lights Out, sequência e gauge, com evento de solução | — |
| `DoorQTEController.cs` | QTE de 1,55 s | `HUDController` |
| `EscapeTrigger.cs` | Conclui `escape.run` à entrada | `MissionSystem` |
| `GameDirector.cs` | Sequência da demo, morte, pausa, desencravar e ending | Todos |
| `HUDController.cs` | HUD, feedback temporário e menu de pausa | TextMeshPro, UI |
| `AudioDirector.cs` | One-shots, tensão e volume master | `AudioMixer` |

## Ordem de criação dos ScriptableObjects

1. `GameConfig` em `Assets/_Project/ScriptableObjects/Config/GameConfig.asset`.
2. Cinco `ItemDefinition`: lanterna, chave inglesa, fusível, radinho, chave.
3. Nove `MissionDefinition` com os objetivos de [04-roteiro-e-conteudo.md](../04-roteiro-e-conteudo.md).
4. Três `RadioChannel` dentro do componente `RadioSystem`.

## Notas de integração

- Mapa de teclado: WASD/setas para andar, Shift (segurar) para correr, Q (segurar) para agachar, E para todas as interações, L para alternar lanterna, R para alternar rádio, 1–5 para equipar e Esc para pausa.
- O `InteractionSystem` usa E para ações rápidas e longas; `IItemRequirement` exige item no inventário e equipado, e `IInteractionFeedback` informa bloqueios. Ligue `InventorySystem` e `RadioSystem` nos campos do componente.
- Para a pausa, crie um painel no Canvas com botões Retomar e Desencravar Posição; ligue o painel, os dois botões e o `HUDController` ao `GameDirector`. O rótulo do botão de desencravar é definido pelo script. A ação reposiciona no `spawnPoint` sem zerar missões ou vitais.
- O pacote contém os hooks de teclado e UI, mas não uma cena Unity montada: referências serializadas e prefabs precisam ser ligados no Inspector.
- O `InteractionSystem` usa o antigo `Input`; se o projeto usar o novo Input System, troca apenas as leituras de `Input.GetKey` por `InputAction` e mantém o resto.
- O `HUDController` é um ponto de partida. O layout final deve ser construído em Canvas 1920×1080, com `Screen Space - Overlay` e escala por altura.
- `EcoAI.CanSeePlayer` usa `sightMask`; exclui a layer `Player` da máscara e usa `QueryTriggerInteraction.Ignore`.
- `WardrobeCreature` deve ficar num GameObject com um `AudioSource`; o `voiceThreshold` é ajustado ao nível do microfone.
- `GameDirector` não trata do `escape.run`; isso é feito pelo `EscapeTrigger` colocado na entrada, com um `BoxCollider` trigger.
- `GameDirector.Kill` deve ser ligado também ao `DoorQTEController.OnFail` e ao `EcoAI.OnCaught`.

## O que falta deliberadamente

- Arte, animações e prefabs finais.
- Layout do HUD e do menu.
- Mistura de áudio e vozes.
- Testes PlayMode.

Estes itens estão calendarizados em [03-plano-6h-dia.md](../03-plano-6h-dia.md).
