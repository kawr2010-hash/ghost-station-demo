using System;
using UnityEngine;

namespace GhostStation
{
    [Serializable]
    public sealed class InventorySlot
    {
        public ItemDefinition item;
        public int count;
        public bool IsEmpty => item == null || count <= 0;
    }

    public sealed class InventorySystem : MonoBehaviour
    {
        public const int SlotCount = 5;
        public InventorySlot[] slots = new InventorySlot[SlotCount];
        public int activeSlot;
        public RadioSystem radio;

        public event Action OnChanged;
        public event Action<bool> OnFlashlightChanged;

        public ItemDefinition Equipped => IsValid(activeSlot) ? slots[activeSlot].item : null;

        private void Awake()
        {
            for (int i = 0; i < SlotCount; i++) slots[i] = new InventorySlot();
        }

        private void Update()
        {
            if (radio && radio.IsOpen) return;
            for (int i = 0; i < SlotCount; i++)
                if (Input.GetKeyDown((KeyCode)((int)KeyCode.Alpha1 + i))) Equip(i);
        }

        public bool Add(ItemDefinition item, int count = 1)
        {
            if (!item || count <= 0) return false;

            if (item.stackable)
            {
                for (int i = 0; i < SlotCount; i++)
                {
                    if (slots[i].item != item) continue;
                    slots[i].count = Mathf.Min(item.maxStack, slots[i].count + count);
                    OnChanged?.Invoke();
                    return true;
                }
            }

            for (int i = 0; i < SlotCount; i++)
            {
                if (!slots[i].IsEmpty) continue;
                slots[i].item = item;
                slots[i].count = count;
                OnChanged?.Invoke();
                return true;
            }
            return false;
        }

        public bool Remove(string itemId, int count = 1)
        {
            for (int i = 0; i < SlotCount; i++)
            {
                if (slots[i].IsEmpty || slots[i].item.id != itemId) continue;
                slots[i].count -= count;
                if (slots[i].count <= 0) slots[i].item = null;
                OnChanged?.Invoke();
                return true;
            }
            return false;
        }

        public bool Has(string itemId) => Count(itemId) > 0;

        public int Count(string itemId)
        {
            int total = 0;
            foreach (InventorySlot slot in slots)
                if (!slot.IsEmpty && slot.item.id == itemId) total += slot.count;
            return total;
        }

        public void Equip(int index)
        {
            if (!IsValid(index)) return;
            activeSlot = index;
            if (slots[index].item && slots[index].item.kind == ItemKind.Flashlight)
                OnFlashlightChanged?.Invoke(true);
            OnChanged?.Invoke();
        }

        public void ResetKeepingFlashlight(ItemDefinition flashlight)
        {
            for (int i = 0; i < SlotCount; i++) slots[i] = new InventorySlot();
            if (flashlight)
            {
                slots[0].item = flashlight;
                slots[0].count = 1;
            }
            activeSlot = 0;
            OnChanged?.Invoke();
        }

        public void Reset() => ResetKeepingFlashlight(null);

        private static bool IsValid(int index) => index >= 0 && index < SlotCount;
    }
}
