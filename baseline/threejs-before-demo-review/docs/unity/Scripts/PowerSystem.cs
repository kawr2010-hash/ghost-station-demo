using System;
using UnityEngine;

namespace GhostStation
{
    public enum PowerPhase { Normal, Blackout, Emergency, Distribution }

    public sealed class PowerSystem : MonoBehaviour
    {
        public Light[] mainLights;
        public Light[] emergencyLights;
        public Renderer[] emissiveFixtures;
        public Material emergencyMaterial;
        public event Action<PowerPhase> OnPhaseChanged;

        public PowerPhase Phase { get; private set; } = PowerPhase.Normal;
        public int GeneratorsOnline { get; private set; }

        private Material[] originalMaterials;

        private void Awake()
        {
            originalMaterials = new Material[emissiveFixtures.Length];
            for (int i = 0; i < emissiveFixtures.Length; i++)
                if (emissiveFixtures[i]) originalMaterials[i] = emissiveFixtures[i].sharedMaterial;
        }

        public void SetPhase(PowerPhase phase)
        {
            Phase = phase;
            bool main = phase == PowerPhase.Normal || phase == PowerPhase.Distribution;
            bool emergency = phase == PowerPhase.Blackout || phase == PowerPhase.Emergency;

            foreach (Light light in mainLights) if (light) light.enabled = main;
            foreach (Light light in emergencyLights) if (light) light.enabled = emergency;

            for (int i = 0; i < emissiveFixtures.Length; i++)
            {
                Renderer fixture = emissiveFixtures[i];
                if (!fixture) continue;
                if (!main && emergency && emergencyMaterial) fixture.sharedMaterial = emergencyMaterial;
                else if (originalMaterials[i]) fixture.sharedMaterial = originalMaterials[i];
            }

            OnPhaseChanged?.Invoke(phase);
        }

        public bool RegisterGenerator()
        {
            GeneratorsOnline = Mathf.Min(3, GeneratorsOnline + 1);
            return GeneratorsOnline >= 3;
        }

        public void ResetGenerators() => GeneratorsOnline = 0;
    }
}
