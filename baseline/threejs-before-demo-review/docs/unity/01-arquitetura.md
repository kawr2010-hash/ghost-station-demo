# 01 — Arquitetura, pastas e cenas

## 1. Vista geral

A demo é um **single-player linear com áreas abertas**. O `GameDirector` é o único dono do estado narrativo; todos os outros sistemas reagem a eventos. A UI nunca altera o mundo diretamente: envia intenções ao `GameDirector` ou ao sistema dono.

```mermaid
flowchart TD
  GD[GameDirector<br/>fase da demo, beats, falas] --> MS[MissionSystem<br/>objetivos e checkpoints]
  GD --> PS[PowerSystem<br/>apagão, geradores, consolas]
  GD --> OX[OxygenSystem<br/>oxigénio e ventilação]
  GD --> EC[EcoAI<br/>patrulha, investigação, perseguição]
  GD --> OB[ObserverAI<br/>ventilação, informação]
  GD --> WC[WardrobeCreature<br/>voz, verificação, morte]
  GD --> QTE[DoorQTEController]
  GD --> SV[SaveSystem]
  PC[PlayerController] --> INT[InteractionSystem]
  PC --> INV[InventorySystem]
  PC --> FL[Flashlight]
  INT --> GD
  INV --> GD
  MS --> HUD[HUD / UI]
  OX --> HUD
  PS --> HUD
  EC --> HUD
  AUD[AudioDirector] --- GD
  RAD[RadioSystem] --- GD
```

**Regra de ouro:** o `GameDirector` não contém lógica de puzzle, de IA ou de inventário. Contém o **quando**: quando apaga a luz, quando revela a Eco, quando fecha a porta, quando mostra o ending.

## 2. Estrutura de pastas

```text
Assets/
├── _Project/
│   ├── Art/
│   │   ├── Characters/          # Eco, Observadora, Criatura dos Armários
│   │   ├── Environment/         # módulos de estação, túneis, vagões
│   │   ├── Props/               # geradores, consolas, armários, breakers
│   │   ├── Materials/
│   │   ├── Textures/
│   │   └── UI/
│   ├── Audio/
│   │   ├── Ambience/            # zumbido, gotejamento, ventoinhas
│   │   ├── SFX/                 # passos, portas, ferramentas, sustos
│   │   ├── Voice/               # Lucas, Passageira, Interfone, criaturas
│   │   └── Music/
│   ├── Prefabs/
│   │   ├── Player/
│   │   ├── Creatures/
│   │   ├── Interactables/
│   │   ├── Doors/
│   │   └── UI/
│   ├── Scenes/
│   │   ├── 00_Boot.unity
│   │   ├── 01_MainMenu.unity
│   │   ├── 02_Station.unity
│   │   └── 03_Ending.unity
│   ├── Scripts/
│   │   ├── Core/                # GameDirector, GameConfig, ServiceLocator
│   │   ├── Player/              # PlayerController, Flashlight, Footsteps
│   │   ├── Interaction/         # InteractionSystem, IInteractable, Door, Pickup
│   │   ├── Systems/             # Mission, Inventory, Oxygen, Power, Radio, Save
│   │   ├── AI/                  # EcoAI, ObserverAI, WardrobeCreature
│   │   ├── Puzzles/             # PuzzleController, LightsOut, Sequence, Gauge
│   │   ├── UI/                  # HUD, PauseMenu, VerifyPanel, RadioPanel
│   │   └── Audio/               # AudioDirector, AmbienceZone
│   ├── ScriptableObjects/
│   │   ├── Items/
│   │   ├── Missions/
│   │   ├── Dialogue/
│   │   ├── RadioChannels/
│   │   └── Config/
│   ├── Settings/
│   │   ├── URP/
│   │   ├── Input/
│   │   └── AudioMixer.mixer
│   └── Tests/
│       ├── EditMode/
│       └── PlayMode/
├── ThirdParty/
└── Plugins/
```

### Porque esta estrutura

- `_Project` no topo separa código próprio de packages e assets de loja.
- `Art`, `Audio` e `Prefabs` espelham o pipeline de produção, não a narrativa. Assim, um artista encontra tudo sem conhecer o código.
- `Scripts` está dividido por **domínio**, não por tipo de ficheiro. `AI/EcoAI.cs` e `AI/ObserverAI.cs` partilham vocabulário; `Systems/` contém estado de jogo.
- `ScriptableObjects` é a camada de conteúdo. Um designer muda uma fala ou um objetivo sem recompilar.

## 3. Cenas

| Cena | Carrega | Contém | Nunca contém |
| --- | --- | --- | --- |
| `00_Boot` | Primeiro | `BootLoader`, definições, pedido de qualidade, ecrã de loading | Gameplay |
| `01_MainMenu` | Após boot | Menu, definições, créditos, botão “Entrar na estação” | Estação |
| `02_Station` | Ao começar | Estação inteira, player, criaturas, UI de jogo, `GameDirector` | Menu principal |
| `03_Ending` | No fim | Ecrã de ending, créditos, botão “Voltar ao início” | Gameplay |

**Decisão:** a estação é uma só cena. As áreas (Entrada, Segurança, Pátio, Energia, Ventilação, Sistemas) são **zonas espaciais** com triggers, não cenas adicionais. Isto evita transições, mantém a IA e o oxigénio vivos e simplifica o save.

### Fluxo de cenas

```text
00_Boot → 01_MainMenu → 02_Station → 03_Ending → 01_MainMenu
```

O `GameDirector` vive em `02_Station`. Não usa `DontDestroyOnLoad`; o ending recebe apenas os dados que precisa (tempo, mortes, verificações) através de um `EndingData` estático ou de `PlayerPrefs`.

## 4. Prefabs críticos

| Prefab | Componentes | Notas |
| --- | --- | --- |
| `Player` | `CharacterController`, `PlayerController`, `InteractionSystem`, `InventorySystem`, `AudioSource` (passos), `Light` (lanterna) | Cápsula 1,8 m; câmara a 1,65 m; lanterna spot 35°. |
| `Eco` | `NavMeshAgent`, `EcoAI`, `AudioSource`, `Animator` | Agente rápido, mas com `stoppingDistance` curto. |
| `Observer` | `ObserverAI`, `Animator`, `AudioSource` | Nunca entra em chase. |
| `WardrobeCreature` | `WardrobeCreature`, `AudioSource` | Sem NavMesh; aparece/desaparece por armário. |
| `Door` | `Door`, `BoxCollider`, `AudioSource` | Auto, blindada e portão. |
| `Generator` | `Interactable`, `PuzzleController`, `AudioSource` | Três variantes de puzzle. |
| `Wardrobe` | `Wardrobe`, `Interactable`, `BoxCollider` | Verificação + esconderijo. |
| `HUD` | `Canvas`, `HUDController` | `Screen Space - Overlay`, escala 1920×1080. |

## 5. ScriptableObjects

```csharp
[CreateAssetMenu(menuName = "Ghost Station/Item")]
public class ItemDefinition : ScriptableObject
{
    public string id;
    public string displayName;
    public Sprite icon;
    public ItemKind kind;          // Flashlight, Wrench, Fuse, Radio, Key
    public int noise;              // ruído emitido ao usar
    public bool stackable;
}
```

| SO | Campos principais |
| --- | --- |
| `ItemDefinition` | id, nome, ícone, tipo, ruído, stackable |
| `MissionDefinition` | id, capítulo, título, objetivos ordenados |
| `ObjectiveDefinition` | id, texto, opcional, checkpoint |
| `DialogueLine` | speaker, texto, perfil de voz, duração |
| `RadioChannel` | id, nome, comando, desbloqueado |
| `CreatureConfig` | velocidades, raios, tempos de memória |
| `GameConfig` | oxigénio, dano, QTE, tempos de hold |

## 6. Camadas e colisões

| Layer | Colide com | Uso |
| --- | --- | --- |
| `Player` | World, Interactables, Doors | CharacterController |
| `World` | Player, Creatures | Paredes, chão, vagões |
| `Interactables` | Player raycast | Geradores, consolas, pickups |
| `Doors` | Player, Creatures | Portas automáticas e blindadas |
| `Creatures` | World, Player | NavMesh e triggers |
| `Hide` | — | Armários; desativa colisão do player ao esconder |
| `UI` | — | Canvas |

O raycast de interação usa `Physics.Raycast` com `QueryTriggerInteraction.Ignore` e máscara `Interactables | Doors | Pickups`.

## 7. Persistência

Dois ficheiros JSON em `Application.persistentDataPath`:

```json
{
  "version": 1,
  "completed": ["arrival.exit", "shift.terminal"],
  "verified": ["w1", "w3"],
  "radios": 2,
  "deaths": 1,
  "startedAt": 1764000000
}
```

As definições ficam separadas (`settings.json`). Morrer **não** reescreve `completed`. O save é escrito em cada checkpoint e no fim da run; nunca a cada frame.

## 8. Ordem de arranque

1. `BootLoader` lê definições e aplica qualidade.
2. `01_MainMenu` espera pelo botão.
3. `02_Station` acorda: `GameDirector.Awake` cria referências; `GameDirector.Start` restaura as missões do save, reinicia o inventário e aplica `PowerSystem.SetPhase(Normal)`.
4. `GameDirector.Start` corre a intro do elevador (2,2 s) e liberta o player.
5. A partir daí, tudo reage a eventos: `OnObjectiveCompleted`, `OnPhaseChanged`, `OnOxygenCritical`, `OnPlayerCaught`.

## 9. Critérios de arquitetura

- Nenhum script de UI contém regras de jogo.
- Nenhum puzzle conhece a Eco; o `GameDirector` é que liga os dois.
- A Eco não teleporta sem evento explícito (`ForceChase` é a exceção documentada).
- O save nunca guarda posição nem inventário.
- Todos os textos estão em ScriptableObjects ou num único `Strings.pt-PT.json`, nunca espalhados por prefabs.
