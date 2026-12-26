# Nepali Audio Clips (Offline Cache)

Aashish — drop recorded Nepali audio files here (`.mp3` or `.ogg`) using these filenames so `playAudio(key)` in `src/adapters/audio.js` plays them automatically offline:

- `start_intro.mp3` — Welcome & consent instructions
- `q_pain.mp3`, `q_suddenVisionLoss.mp3` — The two safety questions
- `go_now_urgent.mp3` — Urgent same-day hospital warning
- `photo_guide.mp3` — How to hold the phone and frame the eye
- `vision_test_intro.mp3` — quick vision test: arm's length, cover one eye, choose the letter
- `result_refer.mp3` — Referral guidance (not a diagnosis)
- `result_no_refer.mp3` — Routine care guidance (not a diagnosis)
- `slip_instructions.mp3` — How to save and show the referral slip

Workbox in `vite.config.js` automatically precaches `*.mp3` and `*.ogg` files for flight mode.

## English clips

The same names with `_en` at the end, for example `start_intro_en.mp3`. They are a computer voice (Kokoro, Apache 2.0, voice `af_heart`), not a person. If you change a line, change it here too.

- `start_intro_en.mp3`: Hello. This app checks the eyes in about three minutes. First, ask the person for permission. The photos stay only on this phone. This is not a diagnosis. To begin, press Start Screening.
- `q_pain_en.mp3`: Is the eye painful? This means pain in or around the eye, or pain from an injury. Press No, or Yes.
- `q_suddenVisionLoss_en.mp3`: Has sight dropped suddenly? This means a sharp drop in vision over hours or days. Press No, or Yes.
- `go_now_urgent_en.mp3`: Go to an eye hospital today. Do not wait for a free camp. If the eye hospital is far, go to the nearest hospital emergency room first. Create the referral slip, and take it with you.
- `photo_guide_en.mp3`: Now, let's take a photo of the eye. Sit in bright, even light, and take off any glasses. Hold the phone twenty centimeters away. Show one eye, not the whole face. The camera takes the photo by itself.
- `vision_test_intro_en.mp3`: Now, let's check the vision. Hold the phone at arm's length. Gently cover one eye, without pressing on it. Look at the letter, and choose the same one below. If you cannot see it, press Cannot see. If you do not read Nepali letters, use the E instead.
- `result_refer_en.mp3`: This person should have an eye exam at an eye hospital. This is not a diagnosis. Only an eye doctor can say what the problem is. Now, create the referral slip.
- `result_no_refer_en.mp3`: No referral is needed today. This is not a diagnosis, and this check can miss some problems. If vision feels blurry, or gets worse, still see an eye doctor.
- `slip_instructions_en.mp3`: This is the referral slip. First, choose your district, to see the nearest eye hospital. Then press Save to keep it as a picture, or press Print. Show this slip to the doctor at the eye hospital.
