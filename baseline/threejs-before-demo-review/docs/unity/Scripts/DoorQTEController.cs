using System;
using System.Collections;
using UnityEngine;

namespace GhostStation
{
    public sealed class DoorQTEController : MonoBehaviour
    {
        public GameConfig config;
        public HUDController hud;
        public event Action OnSuccess;
        public event Action OnFail;

        public bool Running { get; private set; }
        private Coroutine routine;

        public void Begin()
        {
            if (Running) return;
            routine = StartCoroutine(Run(config ? config.doorQteSeconds : 1.55f));
        }

        public void Cancel()
        {
            if (!Running) return;
            if (routine) StopCoroutine(routine);
            Running = false;
            hud?.HideQTE();
        }

        private IEnumerator Run(float seconds)
        {
            Running = true;
            float remaining = seconds;
            hud?.ShowQTE("FECHAR AS PORTAS", seconds);

            while (remaining > 0f)
            {
                remaining -= Time.deltaTime;
                hud?.UpdateQTE(remaining / seconds);
                if (Input.GetKeyDown(KeyCode.E) || Input.GetMouseButtonDown(0))
                {
                    Running = false;
                    hud?.HideQTE();
                    OnSuccess?.Invoke();
                    yield break;
                }
                yield return null;
            }

            Running = false;
            hud?.HideQTE();
            OnFail?.Invoke();
        }
    }
}
