using System;
using System.Collections.Generic;
using UnityEngine;

namespace GhostStation
{
    [Serializable]
    public sealed class RadioChannel
    {
        public string id;
        public string displayName;
        [TextArea] public string command;
        public bool locked;
    }

    public sealed class RadioSystem : MonoBehaviour
    {
        public List<RadioChannel> channels = new List<RadioChannel>();
        public InventorySystem inventory;
        public HUDController hud;
        public EcoAI eco;
        public MissionSystem missions;
        public AudioSource staticSource;

        public event Action<string> OnTransmit;

        private int activeChannel;

        private void Update()
        {
            if (Input.GetKeyDown(KeyCode.R)) Toggle();
            if (!IsOpen) return;
            if (Input.GetKeyDown(KeyCode.Alpha1)) Select(0);
            if (Input.GetKeyDown(KeyCode.Alpha2)) Select(1);
            if (Input.GetKeyDown(KeyCode.Alpha3)) Select(2);
            if (Input.GetKeyDown(KeyCode.E)) Transmit();
        }

        public bool IsOpen { get; private set; }

        public void Toggle()
        {
            if (!inventory || !inventory.Has("radio"))
            {
                hud?.SetSubtitle("Não tens radinho. A Passageira no pátio tem alguns.");
                return;
            }
            IsOpen = !IsOpen;
            if (staticSource) staticSource.loop = IsOpen;
            hud?.SetPrompt(IsOpen ? "Fechar o radinho" : "Abrir o radinho", "R");
        }

        public void Select(int index)
        {
            if (index < 0 || index >= channels.Count || channels[index].locked) return;
            activeChannel = index;
            if (staticSource) staticSource.pitch = 1f + index * 0.05f;
        }

        public void Transmit()
        {
            if (!IsOpen || channels.Count == 0) return;
            RadioChannel channel = channels[Mathf.Clamp(activeChannel, 0, channels.Count - 1)];
            OnTransmit?.Invoke(channel.id);

            switch (channel.id)
            {
                case "lucas":
                    hud?.SetSubtitle("Lucas: \"Ainda a ouço. Do lado norte.\"");
                    break;
                case "passageira":
                    eco?.HearNoise(new Vector3(-18f, 0f, 6f), 40f);
                    hud?.SetSubtitle("Um estrondo no vagão. A Eco muda de direção.");
                    break;
                case "interfone":
                    missions?.Complete("radio.interfone");
                    hud?.SetSubtitle("Interfone e Som: \"...\"");
                    break;
            }
        }
    }
}
