using UnityEngine;

namespace GhostStation
{
    [RequireComponent(typeof(Collider))]
    public sealed class EscapeTrigger : MonoBehaviour
    {
        public MissionSystem missions;
        public HUDController hud;

        private void Reset()
        {
            GetComponent<Collider>().isTrigger = true;
        }

        private void OnTriggerEnter(Collider other)
        {
            if (!other.GetComponent<PlayerController>()) return;
            if (missions.Complete("escape.run"))
                hud.SetSubtitle("Chegaste à entrada. O painel da saída está à tua direita.");
        }
    }
}
