# Camera

A helper points the back camera at someone's face. The page finds the eye, checks the photo is good and takes it by itself, one eye at a time. No photo leaves the phone.

## In the app

`EyeCamera.jsx` takes the photo of one eye:

    <EyeCamera eye="right" lang="ne" onDone={(photo) => ...} />

`photo` is the 224x224 canvas the model needs, or `null` if they went back. `PhotoScreen.jsx` opens it in Live Mode. To try it on a phone (same wifi), run `npm run phone` and open the Network link. Tap through the certificate warning, then tap the Demo button on the first screen so it says Live.

## Test page

The camera on its own, with the numbers behind the checks. From the main folder, on a laptop:

    python3 serve.py

On a phone (same wifi as the laptop):

    python3 serve.py phone

Open the link it prints. The phone will warn about the certificate because we made it ourselves, tap through it. Phones don't give the camera to plain http pages.

Add `?debug` to the end of the link to see the numbers behind the checks.

## How the photo works

1. A dark screen says "look at something far away" for 5 s, so the pupil opens
2. MediaPipe finds the face and both irises in every frame
3. Four checks: centred, lit, eye open, sharp
4. If they all stay ok for 0.8 s the sharpest frame is kept
5. If the pupil is under 20% of the iris width we ask for softer light and take one more photo, then keep the one with the bigger pupil. If no second photo works out in 20 s we carry on with the first. If the pupil can't be found the photo is kept, a cataract can make it white or grey
6. The eye is cut out as a square, 1.5x the iris width. The training photos are cropped the same way so don't change it
7. After both eyes the two 224x224 images go through the model in `public/model`, on the phone
8. Each eye gets a label (`clear`, `cataract` or `unsure`) and a score, in the team result format. With `?debug` you can see the score

`camera.js` finds and crops the eye, `pupil.js` measures the pupil, `capture.js` has the countdown and the checks, `eye-model.js` runs the model. `EyeCamera.jsx` is the screen in the app and `camera-page.js` the test page, both use `capture.js`. The words are in `src/text`, under `camera`.

## The 20% limit

`SMALL_PUPIL` in `capture.js`. On the training and validation photos (never the test ones) about 5% of the clear eyes are under it. To try it on real eyes, ask first, open the page with `?debug` and read the pupil number under each photo on the last screen.

It can be wrong when a reflection sits on the pupil or the pupil is grey. That costs one extra photo, never a refused one.

## Left to do

- [ ] try the 20% on a few real eyes
- [ ] good photos in good light on a few real phones
- [ ] refuse a reflection right on the pupil

`mediapipe/` is [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) 1.5.0 and Google's face landmark model, Apache 2.0. `onnxruntime/` is [ONNX Runtime Web](https://www.npmjs.com/package/onnxruntime-web) 1.31.1, MIT.
