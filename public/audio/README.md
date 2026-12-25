# Nepali Audio Clips (Offline Cache)

Aashish — drop recorded Nepali audio files here (`.mp3` or `.ogg`) using these filenames so `playAudio(key)` in `src/adapters/audio.js` plays them automatically offline:

- `start_intro.mp3` — Welcome & consent instructions
- `q_pain.mp3`, `q_suddenVisionLoss.mp3` — The two safety questions
- `go_now_urgent.mp3` — Urgent same-day hospital warning
- `photo_guide.mp3` — How to hold the phone and frame the eye
- `vision_test_intro.mp3` — Turning-E instructions (cover one eye, 40 cm)
- `result_refer.mp3` — Referral guidance (not a diagnosis)
- `result_no_refer.mp3` — Routine care guidance (not a diagnosis)
- `slip_instructions.mp3` — How to save and show the referral slip

The clips here are a computer voice made with [Piper](https://github.com/OHF-Voice/piper1-gpl), voice `ne_NP-google-medium`, trained on the Nepali speech data [OpenSLR 43](https://openslr.org/43/) from Google (CC BY-SA 4.0).

Workbox in `vite.config.js` automatically precaches `*.mp3` and `*.ogg` files for flight mode.
