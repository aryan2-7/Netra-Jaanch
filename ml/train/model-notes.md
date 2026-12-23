# Model notes

## v2, Dec 23

v2 is a larger MobileNetV3, trained with phone-style blur, noise, bad light and colour casts. It replaces v1 in `public/model/`. It is not the final handover: it has not been tested on real phone photos or in the browser yet.

### For Aryan

**Nothing to change in your crop.** The model still expects what `src/camera/camera.js` makes: a square centred on the iris, 1.5 times the iris width, at 224x224.

**What we need from you**

1. Sample crops from your camera page by midday Dec 24, from people who said yes. Put them in the team folder, not on GitHub or in the group chat.
2. Save the crop itself, without the drawn circle or text. PNG is best, because it adds no extra compression.
3. If you can, include a few photos your checks refused. They show whether the checks stop the photos the model gets wrong.
4. The reflection check on your list matters. Glare and bluish pupils are among the things that fool the model.

**Merging:** our branches both change `.gitignore`. Whoever merges second should keep the lines from both.

### For Shresh

- Always take `model.onnx` and `model.json` together. The "unsure" range is now 0.28 to 0.65, so read it from `model.json` and do not type it in the code.
- The file is 17.1 MB (v1 was 6.4 MB). On one PC core it takes about 4 ms per photo (v1 about 1 ms). Not timed on a phone yet.

### Results

**Comparing the recipes.** 758 train and validation photos, each scored by a model that never trained on that eye. Total mistakes at a 0.5 cut-off:

| | v1 recipe | v2 recipe |
|---|---|---|
| Normal photos, round 1 | 38 | 28 |
| Normal photos, round 2 | 30 | 21 |
| Degraded photos, round 1 | 60 | 35 |
| Degraded photos, round 2 | 50 | 30 |

**The actual files, on the 128 validation photos** (58 cataract, 70 clear), using each model's "unsure" range:

| | v1 | v2 |
|---|---|---|
| Cataract wrongly called clear | 2 | 2 |
| Clear wrongly called cataract | 1 | 2 |
| Unsure | 6 | 3 |

**On 5 degraded copies of each validation photo** (640 in total):

| | v1 | v2 |
|---|---|---|
| Cataract wrongly called clear | 33 | 18 |
| Clear wrongly called cataract | 4 | 9 |

### Be honest about these

- On the 128 validation photos, v2 makes one more firm mistake than v1. We chose it because its recipe won both rounds on the 758 photos.
- "Degraded" photos are our own imitation of bad phone shots, made much like the ones v2 trained on, so that test favours v2.
- The validation photos also chose the model and its "unsure" range, so those numbers are a bit optimistic.
- Faint cataract behind a small pupil is still the weak spot. v2 finds 13 of the 16 cataracts in the SLP-VLD validation photos, the same as v1.
- The datasets have no patient IDs. Photos known to be of the same eye, person or series are kept in one split.
- The locked test set has not been used.

### Make it again

    python ml/train/train.py --seeds 0 1 2
    python ml/train/evaluate.py large0
    python ml/train/export_onnx.py large0 --version v2

On Windows, set `PYTHONUTF8=1` first or the export can stop with a `UnicodeEncodeError`.
