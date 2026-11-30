using System;
using UnityEngine;

namespace GhostStation
{
    public sealed class OxygenSystem : MonoBehaviour
    {
        public GameConfig config;
        public PlayerController player;
        public event Action<float, float> OnChanged;
        public event Action OnCritical;
        public event Action OnDeath;

        public float Oxygen { get; private set; }
        public float Ventilation { get; private set; }
        public bool Running { get; set; } = true;

        private bool criticalFired;

        private void Awake()
        {
            Oxygen = config ? config.oxygenMax : 100f;
            Ventilation = 100f;
        }

        private void Update()
        {
            if (!Running || !player) return;

            float lostVentilation = (100f - Ventilation) / 100f;
            float drain = (config ? config.oxygenDrain : 0.22f) + lostVentilation * 0.5f;
            Oxygen = Mathf.Max(0f, Oxygen - drain * Time.deltaTime);
            Ventilation = Mathf.Max(0f, Ventilation - (config ? config.ventilationDrain : 0.35f) * Time.deltaTime * 0.35f);

            if (!criticalFired && config && Oxygen <= config.criticalOxygen)
            {
                criticalFired = true;
                OnCritical?.Invoke();
            }
            if (Oxygen <= 0f)
            {
                Running = false;
                OnDeath?.Invoke();
            }
            OnChanged?.Invoke(Oxygen, Ventilation);
        }

        public void RewindVentilation()
        {
            Ventilation = 100f;
            criticalFired = false;
            OnChanged?.Invoke(Oxygen, Ventilation);
        }

        public void ResetForRespawn()
        {
            // Preserve remaining oxygen and ventilation; grant only an emergency reserve after an asphyxia death.
            Oxygen = Mathf.Clamp(Mathf.Max(Oxygen, 18f), 0f, config ? config.oxygenMax : 100f);
            Ventilation = Mathf.Clamp(Ventilation, 0f, 100f);
            criticalFired = false;
            Running = true;
            OnChanged?.Invoke(Oxygen, Ventilation);
        }
    }
}
