using System.Collections;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace GhostStation
{
    public enum DemoPhase
    {
        Elevator, Shift, Blackout, Ventilation, Report,
        EcoReveal, Generators, Key, Systems, Chase, Ending
    }

    public sealed class GameDirector : MonoBehaviour
    {
        [Header("References")]
        public GameConfig config;
        public HUDController hud;
        public MissionSystem missions;
        public SaveSystem save;
        public PlayerController player;
        public InventorySystem inventory;
        public PowerSystem power;
        public OxygenSystem oxygen;
        public EcoAI eco;
        public ObserverAI observer;
        public WardrobeCreature wardrobeCreature;
        public DoorQTEController qte;
        public RadioSystem radio;

        [Header("Content")]
        public ItemDefinition flashlight;
        public ItemDefinition keyItem;
        public Transform elevatorDoor;
        public Transform spawnPoint;
        public Transform ecoRevealPoint;

        public DemoPhase Phase { get; private set; } = DemoPhase.Elevator;

        private bool respawning;
        private bool paused;

        private void Awake()
        {
            if (!config) config = Resources.Load<GameConfig>("GameConfig");
            missions.OnObjectiveCompleted += HandleObjective;
            missions.OnMissionCompleted += mission => hud.SetMission(mission, missions);
            qte.OnSuccess += FinishDemo;
            qte.OnFail += () => Kill("chase");
            eco.OnCaught += () => Kill("eco");
            oxygen.OnDeath += () => Kill("oxygen");
            wardrobeCreature.OnKill += () => Kill("wardrobe");
            hud.BindPauseActions(ResumeFromPause, UnstuckFromPause);
        }

        private void Start()
        {
            Time.timeScale = 1f;
            hud.ShowPause(false);
            if (save && save.Run != null)
                missions.Restore(save.Run.completed, save.Run.verified);
            inventory.ResetKeepingFlashlight(flashlight);
            power.SetPhase(PowerPhase.Normal);
            oxygen.Running = true;
            hud.SetMission(missions.Current, missions);
            StartCoroutine(OpenElevator());
        }

        private void Update()
        {
            if (Input.GetKeyDown(KeyCode.Escape) && !respawning && Phase != DemoPhase.Ending)
                SetPaused(!paused);
        }

        public void ResumeFromPause() => SetPaused(false);

        public void UnstuckFromPause()
        {
            if (!paused || !player || !spawnPoint) return;
            if (player.IsHiding) player.SetHiding(false);
            player.Teleport(spawnPoint.position, spawnPoint.eulerAngles.y);
            hud.ShowFeedback("Posição recuperada no ponto de entrada.");
            SetPaused(false);
        }

        private void SetPaused(bool value)
        {
            if (value && (respawning || Phase == DemoPhase.Ending)) return;
            paused = value;
            Time.timeScale = paused ? 0f : 1f;
            if (player) player.CanMove = !paused;
            hud.ShowPause(paused);
            Cursor.lockState = paused ? CursorLockMode.None : CursorLockMode.Locked;
            Cursor.visible = paused;
        }

        private void OnDestroy()
        {
            Time.timeScale = 1f;
            Cursor.visible = false;
            Cursor.lockState = CursorLockMode.Locked;
        }

        private IEnumerator OpenElevator()
        {
            yield return new WaitForSeconds(config ? config.elevatorOpenDelay : 2.2f);
            if (elevatorDoor) elevatorDoor.localRotation = Quaternion.Euler(0f, 100f, 0f);
            hud.SetSubtitle("A porta do elevador abre. O corredor está escuro.");
        }

        private void HandleObjective(string objectiveId)
        {
            switch (objectiveId)
            {
                case "arrival.exit":
                    Phase = DemoPhase.Shift;
                    hud.SetSubtitle("Turno da noite. Plataforma 9. 03:00.");
                    break;

                case "shift.terminal":
                    Phase = DemoPhase.Blackout;
                    power.SetPhase(PowerPhase.Blackout);
                    hud.SetSubtitle("A iluminação falhou. O oxigénio começa a descer.");
                    break;

                case "blackout.lights":
                    Phase = DemoPhase.Ventilation;
                    power.SetPhase(PowerPhase.Emergency);
                    break;

                case "blackout.vent":
                    Phase = DemoPhase.Report;
                    oxygen.RewindVentilation();
                    break;

                case "blackout.report":
                    Phase = DemoPhase.EcoReveal;
                    StartCoroutine(RevealEco());
                    break;

                case "eco.discover":
                    Phase = DemoPhase.Generators;
                    break;

                case "genA":
                case "genB":
                case "genC":
                    if (power.RegisterGenerator())
                    {
                        Phase = DemoPhase.Key;
                        hud.SetSubtitle("Os três estão a rodar. A chave apareceu no quadro de distribuição.");
                    }
                    break;

                case "systems.key":
                    inventory.Add(keyItem);
                    Phase = DemoPhase.Systems;
                    break;

                case "systems.door":
                    hud.SetSubtitle("A Sala dos Sistemas está aberta. Três consolas esperam.");
                    break;

                case "systems.con1":
                    hud.SetSubtitle("Câmaras e luz de segurança restauradas.");
                    TryStartChase();
                    break;

                case "systems.con2":
                    hud.SetSubtitle("Portão de saída desbloqueado.");
                    TryStartChase();
                    break;

                case "systems.con3":
                    if (missions.IsDone("systems.con1") && missions.IsDone("systems.con2"))
                        power.SetPhase(PowerPhase.Distribution);
                    TryStartChase();
                    break;

                case "escape.doors":
                    hud.SetSubtitle("As portas fecharam atrás de ti. Continua.");
                    break;
            }
        }

        private IEnumerator RevealEco()
        {
            yield return new WaitForSeconds(1.4f);
            eco.Reveal(ecoRevealPoint ? ecoRevealPoint.position : transform.position + Vector3.forward * 8f);
            observer.enabled = true;
            wardrobeCreature.enabled = true;
            missions.Complete("eco.discover");
            hud.SetSubtitle("Viste aquilo? Não é um passageiro.");
        }

        private void TryStartChase()
        {
            if (Phase == DemoPhase.Chase || Phase == DemoPhase.Ending) return;
            if (!missions.IsDone("systems.door") ||
                !missions.IsDone("systems.con1") ||
                !missions.IsDone("systems.con2") ||
                !missions.IsDone("systems.con3")) return;
            StartChase();
        }

        private void StartChase()
        {
            Phase = DemoPhase.Chase;
            eco.ForceChase(player.transform.position + Vector3.back * 6f);
            hud.SetSubtitle("Corre para a saída. O painel só abre com o código de evacuação.");
        }

        public void UseExitPanel()
        {
            if (!missions.IsDone("systems.door") ||
                !missions.IsDone("systems.con1") ||
                !missions.IsDone("systems.con2") ||
                !missions.IsDone("systems.con3") ||
                !missions.IsDone("escape.run")) return;
            qte.Begin();
        }

        /// <summary>Call from the systems-door interactable after it opens.</summary>
        public void NotifySystemsDoorOpened() => missions.Complete("systems.door");

        /// <summary>Call from each console with systems.con1, systems.con2 or systems.con3.</summary>
        public void NotifyConsole(string objectiveId)
        {
            if (missions.Complete(objectiveId))
                hud.SetMission(missions.Current, missions);
        }

        /// <summary>Call from the two chase doors when they close behind the player.</summary>
        public void NotifyEscapeDoorClosed() => missions.Complete("escape.doors");

        private void FinishDemo()
        {
            Phase = DemoPhase.Ending;
            player.CanMove = false;
            missions.Complete("demoEnd.credits");
            hud.SetSubtitle("Nós veremos em breve.");
            StartCoroutine(LoadEnding());
        }

        private IEnumerator LoadEnding()
        {
            yield return new WaitForSeconds(3.2f);
            SceneManager.LoadScene("03_Ending");
        }

        private void Kill(string cause)
        {
            if (Phase == DemoPhase.Ending || respawning) return;
            respawning = true;
            if (qte) qte.Cancel();
            save.RegisterDeath();
            StartCoroutine(Respawn());
            hud.SetSubtitle($"Apanhado ({cause}). O que já fizeste continua feito.");
        }

        private IEnumerator Respawn()
        {
            player.CanMove = false;
            yield return new WaitForSeconds(2.4f);
            inventory.ResetKeepingFlashlight(flashlight);
            player.ResetAfterDeath(spawnPoint.position, spawnPoint.eulerAngles.y);
            oxygen.ResetForRespawn();
            power.SetPhase(PowerPhase.Emergency);
            player.CanMove = true;
            hud.SetMission(missions.Current, missions);
            respawning = false;
        }
    }
}
