# 02 — Sistemas, contratos C# e ligações

Os scripts em [Scripts/](Scripts/) são deliberadamente pequenos e independentes. Esta secção explica o contrato de cada um e a ordem em que devem ser montados.

## 1. `GameDirector`

**Papel:** máquina de estados da demo. É o único que conhece a sequência narrativa.

```csharp
public enum DemoPhase
{
    Elevator, Shift, Blackout, Ventilation, Report,
    EcoReveal, Generators, Key, Systems, Chase, Ending
}
```

**Responsabilidades**

- Arrancar a intro e abrir a porta do elevador aos 2,2 s.
- Escutar `MissionSystem.OnObjectiveCompleted` e disparar o beat seguinte.
- Guardar referências para `PowerSystem`, `OxygenSystem`, `EcoAI`, `HUDController`.
- Chamar `EcoAI.Reveal()` uma única vez, no fim do relatório.
- Iniciar a perseguição quando o jogador sai da Sala dos Sistemas.
- No QTE falhado, chamar `GameDirector.Kill("chase")`.

**Não faz:** puzzles, dano, inventário, movimento.

**Ligações no Inspector**

| Campo | Referência |
| --- | --- |
| `hud` | `HUDController` |
| `power` | `PowerSystem` |
| `oxygen` | `OxygenSystem` |
| `eco` | `EcoAI` |
| `observer` | `ObserverAI` |
| `wardrobeCreature` | `WardrobeCreature` |
| `missions` | `MissionSystem` |
| `save` | `SaveSystem` |
| `qte` | `DoorQTEController` |

## 2. `PlayerController`

**Papel:** movimento em primeira pessoa, corrida, agachamento segurado, lanterna e esconderijo.

- `CharacterController` com gravidade própria.
- `MoveSpeed = 2,6 m/s`, `SprintSpeed = 5,0 m/s`, `CrouchSpeed = 1,4 m/s`.
- Shift (segurar) corre; Q (segurar) agacha, reduz velocidade/ruído e baixa a câmera; L alterna a lanterna.
- Correr emite ruído: `NoiseLevel = 1.0`; andar `0.35`; parado `0.05`.
- A lanterna é um `Light` filho da câmara. `FlashlightOn` é público para o HUD.
- `SetHiding(bool, Transform anchor)` desativa o `CharacterController` e move a câmara para o armário.
- O rato usa `Input.GetAxis("Mouse X/Y")`; sensibilidade vem de `GameConfig`.

**Contrato**

```csharp
public float NoiseLevel { get; }
public bool IsHiding { get; }
public bool FlashlightOn { get; set; }
public void Teleport(Vector3 position, float yaw);
public void SetHiding(bool hiding, Transform anchor = null);
```

## 3. `InteractionSystem`

**Papel:** decidir o que o jogador pode fazer e mostrar o prompt.

- Raycast a 2,6 m a partir da câmara.
- Interface `IInteractable` com `Prompt`, `CanInteract`, `Interact(PlayerController)`, `HoldSeconds`.
- Se `HoldSeconds > 0`, o input `Interact` é contínuo e uma barra enche.
- Prioridade: **interactável à frente** > armário próximo. O armário só ganha se não houver interactável no cone.
- `E` é a interação universal, para ações rápidas ou seguradas. Só ações que exigem item verificam o inventário e o slot equipado; uma tentativa inválida exibe feedback curto. `1–5` seleciona o slot.

```csharp
public interface IInteractable
{
    string Prompt { get; }
    bool CanInteract(PlayerController player);
    float HoldSeconds { get; }
    void Interact(PlayerController player);
}
```

**Porque não usar `OnMouseDown`:** o raycast central é previsível, funciona com pointer lock e não depende de colliders gigantes.

## 4. `InventorySystem`

**Papel:** cinco slots, item equipado, ruído.

| Slot | Conteúdo inicial | Uso |
| --- | --- | --- |
| 1 | Lanterna | `L` liga/desliga; nunca sai do inventário. |
| 2 | Chave inglesa | O item precisa estar no inventário para abrir o painel do Gerador A. |
| 3 | Fusível (stack) | Equipa o fusível; usa `E` para iniciar um gerador. |
| 4 | Radinho | `R` abre o painel de rádio. |
| 5 | Chave da Sala dos Sistemas | Equipa a chave; usa `E` para abrir a porta blindada. |

```csharp
public bool Add(ItemDefinition item, int count = 1);
public bool Remove(string itemId, int count = 1);
public bool Has(string itemId);
public int Count(string itemId);
public ItemDefinition Equipped { get; }
```

Ao morrer, `ResetKeepingFlashlight()` limpa os slots 2–5. O `GameDirector` reativa todos os pickups do mundo para evitar softlocks; os puzzles que já foram resolvidos continuam resolvidos.

## 5. `MissionSystem`

**Papel:** objetivos, checkpoints e HUD.

- Lista de `MissionDefinition` por ordem.
- `Complete(objectiveId)` é idempotente.
- Dispara `OnObjectiveCompleted` e `OnMissionCompleted`.
- `Current` devolve a primeira missão com objetivos por concluir.
- `VisibleObjectives` junta os opcionais ainda não feitos.
- O save é escrito no evento, não no `Update`.

```csharp
public event Action<string> OnObjectiveCompleted;
public event Action<MissionDefinition> OnMissionCompleted;
public bool Complete(string objectiveId);
public bool IsDone(string objectiveId);
public MissionDefinition Current { get; }
```

## 6. `PowerSystem`

**Papel:** fases de energia e puzzles.

```csharp
public enum PowerPhase { Normal, Blackout, Emergency, Distribution }
```

| Fase | Luz | Trigger |
| --- | --- | --- |
| `Normal` | Luz principal, néon estável | Início |
| `Blackout` | Só vermelho de emergência, luzes piscam | Terminal do turno |
| `Emergency` | Corredores com luz de emergência | Breaker restaurado |
| `Distribution` | Iluminação plena, geradores a rodar | Três geradores |

Cada gerador/consola tem um `PuzzleController` com um dos três tipos:

1. **Lights Out** — 3×3, cada célula inverte as vizinhas. Solução por máscara de 9 bits.
2. **Sequência** — código de 3 dígitos; erro limpa a entrada e conta uma falha.
3. **Gauge** — segurar `E` sobe a pressão e exibe progresso; a agulha tem de ficar na zona verde durante 2,8 s. A acumulação conta sempre que está na zona; o desafio é manter a agulha lá com toques curtos.

O componente está em [Scripts/PuzzleController.cs](Scripts/PuzzleController.cs). Liga `OnSolved` a `MissionSystem.Complete` e usa `OnStateChanged` para atualizar LEDs, dígitos ou a agulha.

## 7. `OxygenSystem`

**Papel:** relógio de sobrevivência.

- Oxigénio máximo 100; drena `0,22/s` com ventilação a 100, mais `0,5/s` por cada 25% de ventilação perdida.
- Ventilação cai `0,35/s` durante o apagão; o crank repõe para 100 e rebobina o temporizador.
- Abaixo de 26, o HUD entra em crítico e o som de respiração acelera.
- A 0, o jogador morre por asfixia.
- Após renascer, oxigénio e ventilação conservam o estado restante; depois de asfixia, há apenas uma reserva mínima de 18% de oxigénio. A manivela da ventilação pode ser usada uma vez por run.

```csharp
public float Oxygen { get; }
public float Ventilation { get; }
public void RewindVentilation();   // chamado pelo crank
public event Action<float, float> OnChanged; // oxigénio, ventilação
```

## 8. `EcoAI`

**Papel:** a criatura principal. Aprende rotas e prepara uma emboscada.

```csharp
public enum EcoState { Dormant, Patrol, Investigate, Chase, Ambush }
```

**Regras**

- Patrulha por waypoints com `NavMeshAgent`.
- Ouve ruído (`NoiseEvent`) num raio de 18 m; investiga o ponto.
- Vê o jogador se estiver no cone de 70° e a menos de 14 m, ou se a lanterna estiver ligada a menos de 20 m.
- `RouteMemory` regista a zona e o minuto de cada passagem. À terceira passagem na mesma janela de 10 minutos, marca emboscada; na quarta, espera no ponto cego.
- Em `Chase`, velocidade 5,6 m/s; se o jogador se esconder, perde-o ao fim de 6 s e passa a `Investigate`.
- `ForceChase(Vector3)` só é usado pelo `GameDirector` nos beats.

**Anti-frustração:** a Eco nunca aparece a menos de 12 m do spawn do jogador nos primeiros 30 s; nunca bloqueia a única saída de uma sala.

## 9. `ObserverAI`

**Papel:** a criatura da ventilação. **Nunca ataca.**

- Fica atrás da grade; observa o corredor.
- Se o jogador se aproximar, desaparece e deixa uma pista (sussurro, marca, luz).
- `OnIntel` informa a Eco da posição do jogador, com atraso de 4 s.
- O HUD mostra “ESTÁS A SER OBSERVADO” quando o jogador entra no cone.

## 10. `WardrobeCreature`

**Papel:** a criatura dos armários.

- As três perguntas de verificação (Nome / Quem é / Viu algo) são feitas do lado de fora pelo microfone, uma por fala; há botões/teclas 1–3 como alternativa.
- Se o jogador fala ao microfone enquanto está escondido, abre o armário e mata; não existe tecla V de fallback.
- E abre ou fecha o armário. Abrir sem verificar pode resultar numa emboscada; respostas incoerentes de um Mimic identificado bloqueiam a abertura.
- Não persegue; aparece e desaparece.

**Verificação (3 perguntas):** Nome / Quem é / Viu algo. As três respostas são necessárias para marcar a verificação como concluída no save.

## 11. `RadioSystem`

**Papel:** três radinhos e três canais.

| Canal | Comando | Efeito |
| --- | --- | --- |
| Lucas | `1` | Dá a distância aproximada da Eco; ruído 11 m. |
| Passageira | `2` | Faz a Eco mover-se para o vagão; ruído 14 m. |
| Interfone e Som | `3` | Desbloqueia o objetivo opcional; só estática. |

`R` abre/fecha. `E` transmite. O ruído do rádio atrai a Eco — é uma escolha, não um botão seguro.

## 12. `DoorQTEController`

**Papel:** o reflexo final.

- Duração 1,55 s.
- `E` ou clique fecha as portas.
- Sucesso: porta blindada fecha, portão abre, criatura diz a frase, ending.
- Falha: a Eco apanha o jogador; morte normal, sem checkpoint de posição.

```csharp
public void Begin(); // usa GameConfig.doorQteSeconds, 1,55 s por omissão
public void Cancel();
public event Action OnSuccess;
public event Action OnFail;
```

## 13. `SaveSystem`

**Papel:** checkpoints de missão.

- `SaveRun(completed, verified)` grava `completed`, `verified`, `radios`, `deaths`, `startedAt`.
- `Load()` valida versão e limites.
- `Clear()` no botão “nova partida”.
- Nunca grava posição, rotação, oxigénio ou inventário.

## 14. `AudioDirector`

**Papel:** mixagem e feedback.

- Buses: `Master`, `Music`, `SFX`, `Voice`, `UI`.
- Passos: 4 variações por superfície, pitch aleatório ±6%.
- Correr aumenta o volume dos passos e o ruído.
- A lanterna tem um clique; o rádio tem estática loop.
- A Eco tem um loop de baixa frequência que sobe com a proximidade.
- A voz das criaturas passa por um `AudioMixerGroup` com distorção e filtro passa-banda.

## 15. Ordem de montagem no Inspector

1. Cria o `GameConfig` e os `ItemDefinition`.
2. Monta o `Player` e testa andar/correr/lanterna numa sala cinzenta.
3. Monta o `GameDirector` vazio e liga `HUD`, `MissionSystem`, `SaveSystem`.
4. Adiciona o terminal, o breaker e o crank; testa o apagão.
5. Adiciona a Eco e o `OxygenSystem`; testa ouvir/ver/esconder.
6. Adiciona os geradores e os puzzles; testa os três tipos.
7. Adiciona a chave, a porta e as consolas; testa a distribuição.
8. Adiciona a perseguição, o QTE e o ending.
9. Só no fim: arte, luzes, áudio e polimento.

## 16. Testes mínimos

- **EditMode:** `MissionSystem` idempotente; `InventorySystem` com 5 slots; `RouteMemory` conta três passagens; `SaveSystem` tolera JSON inválido.
- **PlayMode:** apagão chega à fase 1; os três geradores concluem; a porta dos sistemas abre com a chave; o QTE falhado mata; o QTE bem-sucedido mostra o ending.
- **Manual:** jogar a demo inteira sem consola de erros, com altifalantes e com microfone desligado.
