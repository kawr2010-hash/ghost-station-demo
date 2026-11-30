using System;
using System.Collections.Generic;
using UnityEngine;

namespace GhostStation
{
    public sealed class MissionSystem : MonoBehaviour
    {
        public List<MissionDefinition> missions = new List<MissionDefinition>();
        public List<ObjectiveDefinition> optionalObjectives = new List<ObjectiveDefinition>();
        public SaveSystem save;

        public event Action<string> OnObjectiveCompleted;
        public event Action<MissionDefinition> OnMissionCompleted;

        private readonly HashSet<string> completed = new HashSet<string>();
        private readonly HashSet<string> verified = new HashSet<string>();

        public IReadOnlyCollection<string> CompletedIds => completed;
        public IReadOnlyCollection<string> VerifiedIds => verified;

        public bool IsDone(string objectiveId) => completed.Contains(objectiveId);
        public bool IsVerified(string wardrobeId) => verified.Contains(wardrobeId);

        public bool Complete(string objectiveId)
        {
            if (string.IsNullOrWhiteSpace(objectiveId) || !completed.Add(objectiveId)) return false;

            OnObjectiveCompleted?.Invoke(objectiveId);
            MissionDefinition mission = FindMission(objectiveId);
            if (mission && IsMissionComplete(mission)) OnMissionCompleted?.Invoke(mission);
            ObjectiveDefinition objective = FindObjective(objectiveId);
            if (!objective || objective.checkpoint) save?.SaveRun(completed, verified);
            return true;
        }

        public void MarkVerified(string wardrobeId)
        {
            if (!verified.Add(wardrobeId)) return;
            save?.SaveRun(completed, verified);
        }

        public MissionDefinition Current
        {
            get
            {
                foreach (MissionDefinition mission in missions)
                    if (!IsMissionComplete(mission)) return mission;
                return missions.Count > 0 ? missions[missions.Count - 1] : null;
            }
        }

        public bool IsMissionComplete(MissionDefinition mission)
        {
            if (!mission || mission.objectives.Count == 0) return false;
            foreach (ObjectiveDefinition objective in mission.objectives)
                if (!completed.Contains(objective.id)) return false;
            return true;
        }

        public List<ObjectiveDefinition> VisibleObjectives()
        {
            var list = new List<ObjectiveDefinition>();
            MissionDefinition mission = Current;
            if (mission) list.AddRange(mission.objectives);
            foreach (ObjectiveDefinition objective in optionalObjectives)
                if (!completed.Contains(objective.id)) list.Add(objective);
            return list;
        }

        public void Restore(IEnumerable<string> completedIds, IEnumerable<string> verifiedIds)
        {
            completed.Clear();
            verified.Clear();
            if (completedIds != null) foreach (string id in completedIds) completed.Add(id);
            if (verifiedIds != null) foreach (string id in verifiedIds) verified.Add(id);
        }

        private MissionDefinition FindMission(string objectiveId)
        {
            foreach (MissionDefinition mission in missions)
                foreach (ObjectiveDefinition objective in mission.objectives)
                    if (objective.id == objectiveId) return mission;
            return null;
        }

        private ObjectiveDefinition FindObjective(string objectiveId)
        {
            foreach (MissionDefinition mission in missions)
                foreach (ObjectiveDefinition objective in mission.objectives)
                    if (objective.id == objectiveId) return objective;
            return null;
        }
    }
}
