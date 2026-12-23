# Camera

A helper points the back camera at someone's face. The page finds the eye, checks the photo is good and takes it by itself, one eye at a time. No photo leaves the phone.

## Run it

From the main folder, on a laptop:

    python3 serve.py

On a phone (same wifi as the laptop):

    python3 serve.py phone

Open the link it prints. The phone will warn about the certificate because we made it ourselves, tap through it. Phones don't give the camera to plain http pages.

Add `?debug` to the end of the link to see the numbers behind the checks.

## How the photo works

1. MediaPipe finds the face and both irises in every frame
2. Four checks: centred, lit, eye open, sharp
3. If they all stay ok for 0.8 s the sharpest frame is kept
4. The eye is cut out as a square, 1.5x the iris width. The training photos are cropped the same way so don't change it
5. After both eyes the two 224x224 images go through the model in `public/model`, on the phone
6. Each eye gets a label (`clear`, `cataract` or `unsure`) and a score, in the team result format. With `?debug` you can see the score

`camera.js` finds and crops the eye, `eye-model.js` runs the model, `camera-page.js` has the screens and checks. The words are in `src/text`, under `camera`.

## Left to do

- [ ] good photos in good light on a few real phones
- [ ] refuse a reflection right on the pupil
- [ ] join it to the app

`mediapipe/` is [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) 1.5.0 and Google's face landmark model, Apache 2.0. `onnxruntime/` is [ONNX Runtime Web](https://www.npmjs.com/package/onnxruntime-web) 1.31.1, MIT.
