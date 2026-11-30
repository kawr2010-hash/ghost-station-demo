using System;
using UnityEngine;

namespace GhostStation
{
    public sealed class WardrobeCreature : MonoBehaviour
    {
        [Serializable]
        public struct Answer
        {
            [TextArea] public string name;
            [TextArea] public string who;
            [TextArea] public string saw;
            public bool glitch;
        }

        public PlayerController player;
        public MissionSystem missions;
        public HUDController hud;
        public Transform[] wardrobes;
        public float voiceThreshold = 0.18f;

        public event Action OnKill;

        private int occupiedWardrobe = -1;
        private float voiceLevel;

        private void Update()
        {
            if (!player || !player.IsHiding) return;
            voiceLevel = Mathf.MoveTowards(voiceLevel, player.MicrophoneLevel, Time.deltaTime * 3f);
            if (voiceLevel >= voiceThreshold) OpenAndKill();
        }

        public Answer Verify(int wardrobeIndex)
        {
            bool glitch = UnityEngine.Random.value < 0.45f;
            return new Answer
            {
                name = glitch ? "NÃO... NÃO É O MEU NOME" : "Ainda não escolhi.",
                who = glitch ? "Eu era o turno da noite." : "Sou quem fica.",
                saw = glitch ? "Vi a porta. A porta viu-me." : "Vi o corredor a mudar.",
                glitch = glitch,
            };
        }

        public void Occupy(int wardrobeIndex)
        {
            occupiedWardrobe = wardrobeIndex;
            voiceLevel = 0f;
        }

        public void OpenAndKill()
        {
            if (occupiedWardrobe >= 0 && wardrobes.Length > occupiedWardrobe)
            {
                Transform wardrobe = wardrobes[occupiedWardrobe];
                if (wardrobe) transform.position = wardrobe.position;
            }
            hud?.SetSubtitle("A porta abre-se. Não é o teu reflexo.");
            OnKill?.Invoke();
        }

        public void Relocate()
        {
            if (wardrobes.Length == 0) return;
            occupiedWardrobe = UnityEngine.Random.Range(0, wardrobes.Length);
        }
    }
}
