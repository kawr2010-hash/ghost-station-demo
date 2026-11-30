using System;
using System.Collections.Generic;
using UnityEngine;

namespace GhostStation
{
    public enum ItemKind { Flashlight, Wrench, Fuse, Radio, Key }

    [CreateAssetMenu(menuName = "Ghost Station/Item", fileName = "Item_")]
    public sealed class ItemDefinition : ScriptableObject
    {
        public string id;
        public string displayName;
        [TextArea] public string description;
        public Sprite icon;
        public ItemKind kind;
        [Range(0, 20)] public int noise = 2;
        public bool stackable;
        public int maxStack = 9;
    }

    [Serializable]
    public sealed class ObjectiveDefinition
    {
        public string id;
        [TextArea] public string text;
        public bool optional;
        public bool checkpoint = true;
    }

    [CreateAssetMenu(menuName = "Ghost Station/Mission", fileName = "Mission_")]
    public sealed class MissionDefinition : ScriptableObject
    {
        public string id;
        public string chapter = "MISSÃO ATUAL";
        public string title;
        public List<ObjectiveDefinition> objectives = new List<ObjectiveDefinition>();
    }

    [CreateAssetMenu(menuName = "Ghost Station/Game Config", fileName = "GameConfig")]
    public sealed class GameConfig : ScriptableObject
    {
        [Header("Player")]
        public float walkSpeed = 2.6f;
        public float sprintSpeed = 5f;
        public float mouseSensitivity = 1f;
        public float interactionRange = 2.6f;

        [Header("Oxygen")]
        public float oxygenMax = 100f;
        public float oxygenDrain = 0.22f;
        public float ventilationDrain = 0.35f;
        public float criticalOxygen = 26f;

        [Header("Eco")]
        public float ecoPatrolSpeed = 1.4f;
        public float ecoChaseSpeed = 5.6f;
        public float ecoSightRange = 14f;
        public float ecoHearingRange = 18f;
        public float ecoFlashlightRange = 20f;
        [Range(0, 180)] public float ecoSightAngle = 70f;

        [Header("Demo beats")]
        public float elevatorOpenDelay = 2.2f;
        public float terminalHold = 6f;
        public float breakerHold = 2.4f;
        public float crankHold = 2.6f;
        public float doorQteSeconds = 1.55f;
    }
}
