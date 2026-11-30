using System;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace GhostStation
{
    public sealed class HUDController : MonoBehaviour
    {
        private float feedbackRemaining;

        private void Update()
        {
            if (feedbackRemaining <= 0f) return;
            feedbackRemaining -= Time.deltaTime;
            if (feedbackRemaining <= 0f && subtitleText) subtitleText.text = string.Empty;
        }

        [Header("Mission")]
        public TMP_Text missionChapter;
        public TMP_Text missionTitle;
        public Transform objectiveList;
        public GameObject objectivePrefab;

        [Header("Vitals")]
        public Image oxygenFill;
        public TMP_Text oxygenValue;
        public Image ventilationFill;
        public TMP_Text ventilationValue;

        [Header("Interaction")]
        public GameObject promptRoot;
        public TMP_Text promptText;
        public TMP_Text promptKey;
        public Image holdFill;

        [Header("Pause")]
        public GameObject pauseRoot;
        public Button resumeButton;
        public Button unstuckButton;

        private Action resumeAction;
        private Action unstuckAction;

        private void Awake()
        {
            if (resumeButton) resumeButton.onClick.AddListener(() => resumeAction?.Invoke());
            if (unstuckButton)
            {
                unstuckButton.onClick.AddListener(() => unstuckAction?.Invoke());
                TMP_Text label = unstuckButton.GetComponentInChildren<TMP_Text>();
                if (label) label.text = "DESENCRAVAR POSIÇÃO";
            }
            if (pauseRoot) pauseRoot.SetActive(false);
        }

        [Header("Dialogue")]
        public GameObject dialogueRoot;
        public TMP_Text speakerText;
        public TMP_Text dialogueText;
        public TMP_Text subtitleText;

        [Header("QTE")]
        public GameObject qteRoot;
        public TMP_Text qteLabel;
        public Image qteFill;

        public void SetMission(MissionDefinition mission, MissionSystem missions)
        {
            if (!mission) return;
            if (missionChapter) missionChapter.text = mission.chapter;
            if (missionTitle) missionTitle.text = mission.title;
            if (!objectiveList || !objectivePrefab) return;

            foreach (Transform child in objectiveList) Destroy(child.gameObject);
            foreach (ObjectiveDefinition objective in mission.objectives)
            {
                GameObject row = Instantiate(objectivePrefab, objectiveList);
                TMP_Text text = row.GetComponentInChildren<TMP_Text>();
                if (text) text.text = objective.text;
                Transform tick = row.transform.Find("Tick");
                if (tick) tick.gameObject.SetActive(missions.IsDone(objective.id));
            }
        }

        public void SetVitals(float oxygen, float ventilation)
        {
            if (oxygenFill) oxygenFill.fillAmount = oxygen / 100f;
            if (ventilationFill) ventilationFill.fillAmount = ventilation / 100f;
            if (oxygenValue) oxygenValue.text = $"{Mathf.RoundToInt(oxygen)}%";
            if (ventilationValue) ventilationValue.text = $"{Mathf.RoundToInt(ventilation)}%";
        }

        public void SetPrompt(string text, string key)
        {
            if (!promptRoot) return;
            promptRoot.SetActive(!string.IsNullOrEmpty(text));
            if (promptText) promptText.text = text;
            if (promptKey) promptKey.text = key;
        }

        public void BindPauseActions(Action resume, Action unstuck)
        {
            resumeAction = resume;
            unstuckAction = unstuck;
        }

        public void ShowPause(bool visible)
        {
            if (pauseRoot) pauseRoot.SetActive(visible);
        }

        public void SetHold(string text, float normalized)
        {
            SetPrompt(text, "E");
            if (holdFill) holdFill.fillAmount = Mathf.Clamp01(normalized);
        }

        public void ShowDialogue(string speaker, string text)
        {
            if (dialogueRoot) dialogueRoot.SetActive(true);
            if (speakerText) speakerText.text = speaker;
            if (dialogueText) dialogueText.text = text;
        }

        public void HideDialogue()
        {
            if (dialogueRoot) dialogueRoot.SetActive(false);
        }

        public void SetSubtitle(string text)
        {
            feedbackRemaining = 0f;
            if (subtitleText) subtitleText.text = text;
        }

        public void ShowFeedback(string text, float seconds = 2.4f)
        {
            if (subtitleText) subtitleText.text = text;
            feedbackRemaining = seconds;
        }

        public void ShowQTE(string label, float seconds)
        {
            if (qteRoot) qteRoot.SetActive(true);
            if (qteLabel) qteLabel.text = label;
            if (qteFill) qteFill.fillAmount = 1f;
        }

        public void UpdateQTE(float normalized)
        {
            if (qteFill) qteFill.fillAmount = Mathf.Clamp01(normalized);
        }

        public void HideQTE()
        {
            if (qteRoot) qteRoot.SetActive(false);
        }
    }
}
