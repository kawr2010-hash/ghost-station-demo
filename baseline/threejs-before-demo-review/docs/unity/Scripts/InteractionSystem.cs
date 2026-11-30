using UnityEngine;

namespace GhostStation
{
    public interface IInteractable
    {
        string Prompt { get; }
        bool CanInteract(PlayerController player);
        float HoldSeconds { get; }
        void Interact(PlayerController player);
    }

    /// <summary>Optional requirement: the matching item must be present and equipped in slots 1–5.</summary>
    public interface IItemRequirement
    {
        string RequiredItemId { get; }
        string RequiredItemName { get; }
    }

    /// <summary>Optional explanation for a closed mission gate or another non-item blocker.</summary>
    public interface IInteractionFeedback
    {
        string BlockedReason { get; }
    }

    public sealed class InteractionSystem : MonoBehaviour
    {
        public PlayerController player;
        public GameConfig config;
        public LayerMask interactMask = ~0;
        public HUDController hud;
        public InventorySystem inventory;
        public RadioSystem radio;

        private IInteractable current;
        private float holdTimer;

        private void Update()
        {
            if (!player || player.IsHiding || !player.CanMove || (radio && radio.IsOpen))
            {
                Clear();
                return;
            }

            FindTarget();
            if (!current)
            {
                Clear();
                return;
            }

            string blockedReason = GetBlockedReason(current);
            bool canInteract = string.IsNullOrEmpty(blockedReason);
            string prompt = current.HoldSeconds > 0f ? $"{current.Prompt} · segure E ({current.HoldSeconds:0.#} s)" : current.Prompt;
            hud?.SetPrompt(blockedReason ?? prompt, canInteract || !string.IsNullOrEmpty(blockedReason) ? "E" : "—");

            if (!canInteract)
            {
                holdTimer = 0f;
                hud?.SetHold(blockedReason ?? prompt, 0f);
                if (!string.IsNullOrEmpty(blockedReason) && Input.GetKeyDown(KeyCode.E)) hud?.ShowFeedback(blockedReason);
                return;
            }

            if (current.HoldSeconds <= 0f)
            {
                if (Input.GetKeyDown(KeyCode.E)) current.Interact(player);
                return;
            }

            if (Input.GetKey(KeyCode.E))
            {
                holdTimer += Time.deltaTime;
                hud?.SetHold(current.Prompt, holdTimer / current.HoldSeconds);
                if (holdTimer >= current.HoldSeconds)
                {
                    holdTimer = 0f;
                    current.Interact(player);
                }
            }
            else
            {
                holdTimer = 0f;
                hud?.SetHold(current.Prompt, 0f);
            }
        }

        private void FindTarget()
        {
            current = null;
            if (!player.viewCamera) return;

            Ray ray = new Ray(player.viewCamera.transform.position, player.viewCamera.transform.forward);
            float range = config ? config.interactionRange : 2.6f;
            if (!Physics.Raycast(ray, out RaycastHit hit, range, interactMask, QueryTriggerInteraction.Collide)) return;

            current = hit.collider.GetComponentInParent<IInteractable>();
        }

        private string GetBlockedReason(IInteractable target)
        {
            if (target is IItemRequirement requirement)
            {
                if (!inventory || !inventory.Has(requirement.RequiredItemId))
                    return $"Falta {requirement.RequiredItemName}.";
                if (!inventory.Equipped || inventory.Equipped.id != requirement.RequiredItemId)
                    return $"Equipa {requirement.RequiredItemName} com 1–5.";
            }

            if (target.CanInteract(player)) return null;
            return (target as IInteractionFeedback)?.BlockedReason ?? "Não podes interagir agora.";
        }

        private void Clear()
        {
            current = null;
            holdTimer = 0f;
            hud?.SetPrompt(null, string.Empty);
            hud?.SetHold(string.Empty, 0f);
        }
    }
}
