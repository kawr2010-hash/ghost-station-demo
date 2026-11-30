using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace GhostStation
{
    [Serializable]
    public sealed class RunData
    {
        public int version = 1;
        public List<string> completed = new List<string>();
        public List<string> verified = new List<string>();
        public int radios;
        public int deaths;
        public long startedAt;
    }

    public sealed class SaveSystem : MonoBehaviour
    {
        private const string FileName = "ghoststation-run.json";
        public RunData Run { get; private set; } = new RunData();

        private string Path => System.IO.Path.Combine(Application.persistentDataPath, FileName);

        private void Awake() => Load();

        public void Load()
        {
            try
            {
                if (!File.Exists(Path))
                {
                    Run = new RunData { startedAt = DateTimeOffset.UtcNow.ToUnixTimeSeconds() };
                    return;
                }
                string json = File.ReadAllText(Path);
                RunData data = JsonUtility.FromJson<RunData>(json);
                Run = data != null && data.version == 1 ? data : new RunData();
                Run.completed ??= new List<string>();
                Run.verified ??= new List<string>();
                Run.radios = Mathf.Clamp(Run.radios, 0, 3);
                Run.deaths = Mathf.Max(0, Run.deaths);
            }
            catch (Exception exception)
            {
                Debug.LogWarning($"Ghost Station: could not read save ({exception.Message}). Starting clean.");
                Run = new RunData();
            }
        }

        public void SaveRun(IEnumerable<string> completed, IEnumerable<string> verified)
        {
            Run.completed = new List<string>(completed ?? Array.Empty<string>());
            Run.verified = new List<string>(verified ?? Array.Empty<string>());
            Save();
        }

        public void RegisterDeath()
        {
            Run.deaths += 1;
            Save();
        }

        public void Clear()
        {
            Run = new RunData { startedAt = DateTimeOffset.UtcNow.ToUnixTimeSeconds() };
            try
            {
                if (File.Exists(Path)) File.Delete(Path);
            }
            catch (Exception exception)
            {
                Debug.LogWarning($"Ghost Station: could not delete save ({exception.Message}).");
            }
        }

        private void Save()
        {
            try
            {
                File.WriteAllText(Path, JsonUtility.ToJson(Run, true));
            }
            catch (Exception exception)
            {
                Debug.LogWarning($"Ghost Station: could not write save ({exception.Message}).");
            }
        }
    }
}
