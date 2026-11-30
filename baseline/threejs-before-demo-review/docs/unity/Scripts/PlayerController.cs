using UnityEngine;

namespace GhostStation
{
    [RequireComponent(typeof(CharacterController))]
    public sealed class PlayerController : MonoBehaviour
    {
        [Header("References")]
        public Camera viewCamera;
        public Light flashlight;
        public GameConfig config;

        [Header("Microphone")]
        public bool monitorMicrophone = true;
        [Min(0.1f)] public float microphoneSensitivity = 7f;
        public float MicrophoneLevel { get; private set; }

        [Header("Crouch")]
        [Range(0.35f, 0.9f)] public float crouchSpeedFactor = 0.55f;
        public float crouchCameraHeight = 1.02f;
        public float crouchTransitionSpeed = 8f;

        [Header("State")]
        public float NoiseLevel { get; private set; }
        public bool IsHiding { get; private set; }
        public bool FlashlightOn { get; set; } = true;
        public bool CanMove { get; set; } = true;
        public bool IsCrouching { get; private set; }

        private CharacterController controller;
        private float pitch;
        private float verticalVelocity;
        private float crouchBlend;
        private float standingCameraHeight = 1.62f;
        private AudioClip microphoneClip;
        private string microphoneDevice;
        private readonly float[] microphoneSamples = new float[128];
        private Vector3 hidingPosition;
        private Quaternion hidingRotation;

        private void Awake()
        {
            controller = GetComponent<CharacterController>();
            if (!viewCamera) viewCamera = GetComponentInChildren<Camera>();
            if (viewCamera) standingCameraHeight = viewCamera.transform.localPosition.y;
            Cursor.lockState = CursorLockMode.Locked;
        }

        private void Start()
        {
            if (!monitorMicrophone || Microphone.devices.Length == 0) return;
            try
            {
                microphoneDevice = Microphone.devices[0];
                microphoneClip = Microphone.Start(microphoneDevice, true, 1, 44100);
            }
            catch
            {
                microphoneDevice = null;
                microphoneClip = null;
            }
        }

        private void Update()
        {
            UpdateMicrophone();
            if (!CanMove || IsHiding)
            {
                NoiseLevel = Mathf.MoveTowards(NoiseLevel, 0.05f, Time.deltaTime);
                UpdateFlashlight();
                return;
            }

            Look();
            IsCrouching = Input.GetKey(KeyCode.Q);
            if (Input.GetKeyDown(KeyCode.L)) ToggleFlashlight();
            Move();
            UpdateFlashlight();
        }

        private void Look()
        {
            float sensitivity = config ? config.mouseSensitivity : 1f;
            float mouseX = Input.GetAxisRaw("Mouse X") * sensitivity;
            float mouseY = Input.GetAxisRaw("Mouse Y") * sensitivity;

            transform.Rotate(Vector3.up, mouseX, Space.World);
            pitch = Mathf.Clamp(pitch - mouseY, -85f, 85f);
            viewCamera.transform.localRotation = Quaternion.Euler(pitch, 0f, 0f);
        }

        private void Move()
        {
            Vector2 input = new Vector2(Input.GetAxisRaw("Horizontal"), Input.GetAxisRaw("Vertical"));
            input = Vector2.ClampMagnitude(input, 1f);
            bool sprinting = (Input.GetKey(KeyCode.LeftShift) || Input.GetKey(KeyCode.RightShift)) && input.sqrMagnitude > 0.01f && !IsCrouching;

            float walkSpeed = config ? config.walkSpeed : 2.6f;
            float sprintSpeed = config ? config.sprintSpeed : 5f;
            if (sprinting) IsCrouching = false;
            crouchBlend = Mathf.MoveTowards(crouchBlend, IsCrouching ? 1f : 0f, Time.deltaTime * crouchTransitionSpeed);
            float speed = sprinting ? sprintSpeed : walkSpeed * Mathf.Lerp(1f, crouchSpeedFactor, crouchBlend);
            Vector3 move = (transform.right * input.x + transform.forward * input.y) * speed;

            if (controller.isGrounded && verticalVelocity < 0f) verticalVelocity = -2f;
            verticalVelocity += Physics.gravity.y * Time.deltaTime;
            move.y = verticalVelocity;
            controller.Move(move * Time.deltaTime);

            float targetNoise = input.sqrMagnitude < 0.01f ? 0.05f : sprinting ? 1f : Mathf.Lerp(0.35f, 0.08f, crouchBlend);
            NoiseLevel = Mathf.MoveTowards(NoiseLevel, targetNoise, Time.deltaTime * 2f);
            if (viewCamera)
            {
                Vector3 local = viewCamera.transform.localPosition;
                local.y = Mathf.Lerp(standingCameraHeight, crouchCameraHeight, crouchBlend);
                viewCamera.transform.localPosition = local;
            }
        }

        private void UpdateMicrophone()
        {
            if (!monitorMicrophone || string.IsNullOrEmpty(microphoneDevice) || !microphoneClip)
            {
                MicrophoneLevel = Mathf.MoveTowards(MicrophoneLevel, 0f, Time.deltaTime * 10f);
                return;
            }

            int position = Microphone.GetPosition(microphoneDevice);
            if (position <= 0) return;
            int offset = (position - microphoneSamples.Length + microphoneClip.samples) % microphoneClip.samples;
            if (!microphoneClip.GetData(microphoneSamples, offset)) return;
            float sum = 0f;
            for (int i = 0; i < microphoneSamples.Length; i++) sum += microphoneSamples[i] * microphoneSamples[i];
            float rms = Mathf.Sqrt(sum / microphoneSamples.Length);
            MicrophoneLevel = Mathf.MoveTowards(MicrophoneLevel, Mathf.Clamp01(rms * microphoneSensitivity), Time.deltaTime * 12f);
        }

        private void OnDestroy()
        {
            if (!string.IsNullOrEmpty(microphoneDevice) && Microphone.IsRecording(microphoneDevice))
                Microphone.End(microphoneDevice);
        }

        private void UpdateFlashlight()
        {
            if (flashlight) flashlight.enabled = FlashlightOn;
        }

        public void ToggleFlashlight()
        {
            FlashlightOn = !FlashlightOn;
        }

        public void Teleport(Vector3 position, float yaw)
        {
            controller.enabled = false;
            transform.SetPositionAndRotation(position, Quaternion.Euler(0f, yaw, 0f));
            controller.enabled = true;
            verticalVelocity = 0f;
        }

        public void SetHiding(bool hiding, Transform anchor = null)
        {
            IsHiding = hiding;
            controller.enabled = !hiding;
            if (hiding && anchor)
            {
                hidingPosition = transform.position;
                hidingRotation = transform.rotation;
                transform.SetPositionAndRotation(anchor.position, anchor.rotation);
            }
            else if (!hiding)
            {
                transform.SetPositionAndRotation(hidingPosition, hidingRotation);
            }
        }

        public void ResetAfterDeath(Vector3 spawn, float yaw)
        {
            IsHiding = false;
            IsCrouching = false;
            crouchBlend = 0f;
            controller.enabled = true;
            FlashlightOn = true;
            Teleport(spawn, yaw);
        }
    }
}
