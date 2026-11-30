using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.AI;

namespace GhostStation
{
    public enum EcoState { Dormant, Patrol, Investigate, Chase, Ambush }

    [RequireComponent(typeof(NavMeshAgent))]
    public sealed class EcoAI : MonoBehaviour
    {
        public GameConfig config;
        public PlayerController player;
        public Transform[] patrolPoints;
        public LayerMask sightMask;
        public event Action OnCaught;
        public event Action OnSight;

        public EcoState State { get; private set; } = EcoState.Dormant;
        public Vector3 Position => transform.position;

        private NavMeshAgent agent;
        private readonly Dictionary<string, List<float>> routeMemory = new Dictionary<string, List<float>>();
        private int patrolIndex;
        private float lostTimer;
        private float investigateTimer;
        private bool ambushArmed;
        private string ambushZone;
        private float ambushTimer;

        private void Awake()
        {
            agent = GetComponent<NavMeshAgent>();
            agent.updateRotation = true;
        }

        private void Update()
        {
            if (State == EcoState.Dormant || !player) return;

            bool sees = CanSeePlayer();
            if (sees && State != EcoState.Chase)
            {
                State = EcoState.Chase;
                OnSight?.Invoke();
            }

            switch (State)
            {
                case EcoState.Patrol:
                    Patrol();
                    break;
                case EcoState.Investigate:
                    Investigate();
                    break;
                case EcoState.Chase:
                    Chase(sees);
                    break;
                case EcoState.Ambush:
                    ambushTimer -= Time.deltaTime;
                    if (sees)
                    {
                        State = EcoState.Chase;
                    }
                    else if (ambushTimer <= 0f)
                    {
                        State = EcoState.Patrol;
                    }
                    break;
            }
        }

        public void Reveal(Vector3 position)
        {
            transform.position = position;
            State = EcoState.Patrol;
            agent.speed = config.ecoPatrolSpeed;
            if (patrolPoints.Length > 0) agent.SetDestination(patrolPoints[0].position);
        }

        public void ForceChase(Vector3 position)
        {
            transform.position = position;
            State = EcoState.Chase;
            agent.speed = config.ecoChaseSpeed;
            agent.SetDestination(player.transform.position);
        }

        public void HearNoise(Vector3 position, float radius)
        {
            if (State == EcoState.Chase || State == EcoState.Dormant) return;
            if (Vector3.Distance(transform.position, position) > radius) return;
            State = EcoState.Investigate;
            investigateTimer = 6f;
            agent.SetDestination(position);
        }

        private void Patrol()
        {
            agent.speed = config.ecoPatrolSpeed;
            if (!agent.pathPending && agent.remainingDistance < 0.8f)
            {
                patrolIndex = (patrolIndex + 1) % Mathf.Max(1, patrolPoints.Length);
                if (patrolPoints.Length > 0) agent.SetDestination(patrolPoints[patrolIndex].position);
            }
        }

        private void Investigate()
        {
            investigateTimer -= Time.deltaTime;
            if (investigateTimer <= 0f || (!agent.pathPending && agent.remainingDistance < 0.8f))
            {
                State = EcoState.Patrol;
            }
        }

        private void Chase(bool sees)
        {
            agent.speed = config.ecoChaseSpeed;
            agent.SetDestination(player.transform.position);

            if (sees)
            {
                lostTimer = 0f;
            }
            else
            {
                lostTimer += Time.deltaTime;
                if (lostTimer > 6f)
                {
                    State = EcoState.Investigate;
                    investigateTimer = 5f;
                }
            }

            if (Vector3.Distance(transform.position, player.transform.position) < 1.4f)
                OnCaught?.Invoke();
        }

        private bool CanSeePlayer()
        {
            if (player.IsHiding) return false;
            Vector3 eye = transform.position + Vector3.up * 1.7f;
            Vector3 target = player.transform.position + Vector3.up * 1.2f;
            Vector3 direction = target - eye;
            float distance = direction.magnitude;
            float range = player.FlashlightOn ? config.ecoFlashlightRange : config.ecoSightRange;
            if (distance > range) return false;
            if (Vector3.Angle(transform.forward, direction) > config.ecoSightAngle * 0.5f) return false;
            return !Physics.Raycast(eye, direction.normalized, distance, sightMask, QueryTriggerInteraction.Ignore);
        }

        /// <summary>Three passes through the same zone within ten minutes prepare the fourth-pass ambush.</summary>
        public void RegisterRoute(string zoneId, float clockMinutes)
        {
            if (!routeMemory.TryGetValue(zoneId, out List<float> times))
            {
                times = new List<float>();
                routeMemory[zoneId] = times;
            }
            times.RemoveAll(time => clockMinutes - time > 10f);
            times.Add(clockMinutes);

            if (ambushArmed && zoneId == ambushZone && times.Count >= 3)
            {
                State = EcoState.Ambush;
                ambushArmed = false;
                ambushTimer = 6f;
                agent.SetDestination(player.transform.position);
                return;
            }

            if (times.Count >= 3)
            {
                ambushArmed = true;
                ambushZone = zoneId;
            }
        }
    }
}
