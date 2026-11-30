using System;
using UnityEngine;

namespace GhostStation
{
    /// <summary>The ventilation observer never attacks; it watches and sells information.</summary>
    public sealed class ObserverAI : MonoBehaviour
    {
        public PlayerController player;
        public EcoAI eco;
        public Transform watchPoint;
        public float sightRange = 12f;
        [Range(0, 180)] public float sightAngle = 55f;
        public LayerMask sightMask;

        public bool Watching { get; private set; }
        public event Action<bool> OnWatchingChanged;
        public event Action<Vector3> OnIntel;

        private float intelCooldown;

        private void Update()
        {
            if (!player) return;
            bool watching = CanSee();
            if (watching != Watching)
            {
                Watching = watching;
                OnWatchingChanged?.Invoke(watching);
            }

            if (!watching) return;
            intelCooldown -= Time.deltaTime;
            if (intelCooldown > 0f) return;
            intelCooldown = 4f;
            OnIntel?.Invoke(player.transform.position);
            eco?.HearNoise(player.transform.position, 26f);
        }

        private bool CanSee()
        {
            if (player.IsHiding) return false;
            Vector3 origin = watchPoint ? watchPoint.position : transform.position;
            Vector3 target = player.transform.position + Vector3.up * 1.2f;
            Vector3 direction = target - origin;
            if (direction.magnitude > sightRange) return false;
            if (Vector3.Angle(transform.forward, direction) > sightAngle * 0.5f) return false;
            return !Physics.Raycast(origin, direction.normalized, direction.magnitude, sightMask, QueryTriggerInteraction.Ignore);
        }
    }
}
