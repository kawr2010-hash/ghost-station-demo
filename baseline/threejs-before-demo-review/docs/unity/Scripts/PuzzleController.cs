using System;
using UnityEngine;

namespace GhostStation
{
    public enum PuzzleKind { LightsOut, Sequence, Gauge }

    /// <summary>
    /// One component for the three demo puzzles. Put it on the generator/console,
    /// wire OnSolved to MissionSystem.Complete, and drive the visuals from OnStateChanged.
    /// </summary>
    public sealed class PuzzleController : MonoBehaviour
    {
        [Header("Kind")]
        public PuzzleKind kind = PuzzleKind.LightsOut;

        [Header("Lights Out")]
        [Min(2)] public int size = 3;
        [Tooltip("Row-major starting mask. 1 = lit. Leave empty for the demo pattern.")]
        public int[] lightsOutStart;

        [Header("Sequence")]
        public string sequenceSolution = "294";

        [Header("Gauge")]
        [Range(0f, 100f)] public float gaugeGreenMin = 42f;
        [Range(0f, 100f)] public float gaugeGreenMax = 58f;
        public float gaugeHoldSeconds = 2.8f;
        public float gaugeRisePerSecond = 26f;
        public float gaugeFallPerSecond = 18f;

        public event Action OnSolved;
        public event Action OnMistake;
        public event Action OnStateChanged;

        public bool Solved { get; private set; }
        public string SequenceInput => input;
        public float Gauge => gauge;
        public float GaugeHold => hold;

        private bool[] cells;
        private string input = string.Empty;
        private float gauge = 30f;
        private float hold;
        private bool gaugePressed;

        private void Awake() => ResetPuzzle();

        private void Update()
        {
            if (kind != PuzzleKind.Gauge || Solved) return;

            gauge = Mathf.Clamp(gauge + (gaugePressed ? gaugeRisePerSecond : -gaugeFallPerSecond) * Time.deltaTime, 0f, 100f);
            bool inGreen = gauge >= gaugeGreenMin && gauge <= gaugeGreenMax;
            hold = inGreen ? hold + Time.deltaTime : 0f;

            if (hold >= gaugeHoldSeconds)
            {
                Solved = true;
                OnSolved?.Invoke();
            }
            OnStateChanged?.Invoke();
        }

        public void ResetPuzzle()
        {
            Solved = false;
            input = string.Empty;
            hold = 0f;
            gauge = 30f;
            cells = new bool[Mathf.Max(2, size) * Mathf.Max(2, size)];

            if (lightsOutStart != null && lightsOutStart.Length == cells.Length)
            {
                for (int i = 0; i < cells.Length; i++) cells[i] = lightsOutStart[i] != 0;
            }
            else if (cells.Length == 9)
            {
                // The demo's generator A starts with the four corners lit.
                cells[0] = cells[2] = cells[6] = cells[8] = true;
            }
            OnStateChanged?.Invoke();
        }

        public bool IsCellOn(int index) => cells != null && index >= 0 && index < cells.Length && cells[index];

        public void PressCell(int index)
        {
            if (kind != PuzzleKind.LightsOut || Solved || cells == null) return;
            if (index < 0 || index >= cells.Length) return;

            int width = Mathf.Max(2, size);
            int row = index / width;
            int column = index % width;
            Toggle(index);
            if (row > 0) Toggle(index - width);
            if (row < width - 1) Toggle(index + width);
            if (column > 0) Toggle(index - 1);
            if (column < width - 1) Toggle(index + 1);

            bool allOff = true;
            foreach (bool cell in cells) if (cell) { allOff = false; break; }
            if (allOff)
            {
                Solved = true;
                OnSolved?.Invoke();
            }
            OnStateChanged?.Invoke();
        }

        public void PressDigit(int digit)
        {
            if (kind != PuzzleKind.Sequence || Solved) return;
            if (digit < 0 || digit > 9) return;

            input += digit.ToString();
            if (!sequenceSolution.StartsWith(input, StringComparison.Ordinal))
            {
                input = string.Empty;
                OnMistake?.Invoke();
            }
            else if (input == sequenceSolution)
            {
                Solved = true;
                OnSolved?.Invoke();
            }
            OnStateChanged?.Invoke();
        }

        public void SetGaugePressed(bool pressed) => gaugePressed = pressed;

        public void SolveInstantly()
        {
            if (Solved) return;
            Solved = true;
            OnSolved?.Invoke();
            OnStateChanged?.Invoke();
        }

        private void Toggle(int index)
        {
            if (index >= 0 && index < cells.Length) cells[index] = !cells[index];
        }
    }
}
