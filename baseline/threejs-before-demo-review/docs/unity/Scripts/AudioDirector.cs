using UnityEngine;
using UnityEngine.Audio;

namespace GhostStation
{
    /// <summary>
    /// Small audio facade for the demo. Keep the mixer graph in the scene, expose
    /// one-shots and a single 0..1 tension value to the rest of the game.
    /// </summary>
    public sealed class AudioDirector : MonoBehaviour
    {
        public AudioMixer mixer;
        public AudioMixerGroup sfxGroup;
        public AudioMixerGroup voiceGroup;
        public AudioSource oneShotSource;
        public AudioSource tensionSource;

        [Header("Mixer parameters")]
        public string masterParameter = "MasterVolume";
        public string tensionParameter = "Tension";

        public float Tension { get; private set; }

        public void Play(AudioClip clip, float volume = 1f, float pitch = 1f, bool voice = false)
        {
            if (!clip || !oneShotSource) return;
            oneShotSource.outputAudioMixerGroup = voice ? voiceGroup : sfxGroup;
            oneShotSource.pitch = pitch;
            oneShotSource.PlayOneShot(clip, Mathf.Clamp01(volume));
        }

        public void SetTension(float value)
        {
            Tension = Mathf.Clamp01(value);
            if (mixer && !string.IsNullOrEmpty(tensionParameter))
                mixer.SetFloat(tensionParameter, Mathf.Lerp(-24f, 0f, Tension));
            if (tensionSource)
                tensionSource.volume = Mathf.Lerp(0.05f, 0.8f, Tension);
        }

        public void SetMaster(float linear)
        {
            if (!mixer || string.IsNullOrEmpty(masterParameter)) return;
            float db = linear <= 0.0001f ? -80f : Mathf.Log10(Mathf.Clamp01(linear)) * 20f;
            mixer.SetFloat(masterParameter, db);
        }

        public void PlayFootstep(AudioClip[] clips, bool sprinting)
        {
            if (clips == null || clips.Length == 0) return;
            AudioClip clip = clips[Random.Range(0, clips.Length)];
            Play(clip, sprinting ? 0.9f : 0.45f, Random.Range(0.94f, 1.06f));
        }
    }
}
