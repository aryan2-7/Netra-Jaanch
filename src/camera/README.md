# Camera

A helper holds the back camera about 20 cm in front of one eye. The page finds the eye, checks the photo is good and takes it by itself, one eye at a time. No photo leaves the phone.

Phones start with the back camera. A round button on the picture flips to the front one and back, and the left eye starts with the camera the right eye used. The front camera and laptop webcams are shown mirrored. Only the screen is mirrored: the finder and the model always get the real picture.

## In the app

`EyeCamera.jsx` takes the photo of one eye:

    <EyeCamera eye="right" lang="ne" lookFar={!lookedFar} onLookedFar={() => setLookedFar(true)} front={front} onFlip={setFront} onDone={(photo) => ...} />

`photo` is the 224x224 canvas the model needs, or `null` if they went back. `lookFar` starts with the countdown (step 1 below), `onLookedFar` says it is done, so the other eye can go without. `PhotoScreen.jsx` opens it in Live Mode. To try it on a phone (same wifi), run `npm run phone` and open the Network link. Tap through the certificate warning. The button on the first screen has to say Live, not Demo.

## Test page

The camera on its own, with the numbers behind the checks. From the main folder, on a laptop:

    python3 serve.py

On a phone (same wifi as the laptop):

    python3 serve.py phone

Open the link it prints. The phone will warn about the certificate because we made it ourselves, tap through it. Phones don't give the camera to plain http pages.

Add `?debug` to the end of the link to see the numbers behind the checks.

## How the photo works

1. A dark screen says "look at something far away" for 5 s, so the pupil opens. Only once per person, not for every photo. The camera is still off, the phone asks to allow it after the countdown
2. The camera zooms in 2.4x, so the eye is big without going too close to focus. Up to 2x is real camera zoom if the phone allows it, the rest is using only the middle of the video. A 4K video has enough detail without camera zoom
3. Our own small eye finder finds the iris in every frame. It needs only the eye, not the face
4. Four checks: centred, lit, eye open, sharp
5. If they all stay ok for 0.8 s the sharpest frame is kept. The finder looks at it six more times to get the circle exact
6. If the nose seems to be on the wrong side it says "this looks like the other eye" for 5 s. It can be wrong, so it never blocks the photo, but then the next screen asks if this is really the right or left eye
7. If the pupil is under 20% of the iris width we ask for softer light, wait 8 s with the camera off and take one more photo, then keep the one with the bigger pupil. If no second photo works out in 20 s, or the camera does not come back, we carry on with the first. If the pupil can't be found the photo is kept, a cataract can make it white or grey
8. The eye is cut out as a square, 1.5x the iris width. The training photos are cropped the same way so don't change it
9. After both eyes the two 224x224 images go through the model in `public/model`, on the phone
10. Each eye gets a label (`clear`, `cataract` or `unsure`) and a score, in the team result format. With `?debug` you can see the score

`eye-finder.js` finds the eye with `eye-finder.onnx`, `camera.js` zooms and crops, `pupil.js` measures the pupil, `capture.js` has the countdown and the checks, `eye-model.js` runs the model. `EyeCamera.jsx` is the screen in the app and `camera-page.js` the test page, both use `capture.js`. The words are in `src/text`, under `camera`.

## The 20% limit

`SMALL_PUPIL` in `capture.js`. On the training and validation photos (never the test ones) about 5% of the clear eyes are under it. To try it on real eyes, ask first, open the page with `?debug` and read the pupil number under each photo on the last screen.

It can be wrong when a reflection sits on the pupil or the pupil is grey. That costs one extra photo, never a refused one.

## The eye finder

`eye-finder.onnx` (5 MB) is a MobileNetV3-Small trained on the photos we already had, never on the locked test photos. It only gives the circle of the iris, and how sure it is that there is an eye, that the eye is open and that the nose is on the right. It knows nothing about cataract.

On 418 open eyes it was not trained on it accepted 99.8%, and it accepted 0.9% of 226 views without an eye. The circle is off by 4% of the iris radius in the middle case. On the 128 validation photos the cataract model gives almost the same answers with its crops as with the training crops (AUC 0.984 and 0.991). These are saved photos, not a live phone.

`src/camera` before this used MediaPipe and the whole face, it is still in git at 84a405b.

## Left to do

- [ ] try it on a few real phones, also the zoom and how close they can focus
- [ ] half closed eyes: there were only a few photos to test this on
- [ ] try the 20% on a few real eyes
- [ ] good photos in good light on a few real phones
- [ ] refuse a reflection right on the pupil

`onnxruntime/` is [ONNX Runtime Web](https://www.npmjs.com/package/onnxruntime-web) 1.31.1, MIT.
