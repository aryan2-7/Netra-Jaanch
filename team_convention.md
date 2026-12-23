# Netra Jaanch team conventions

Hack-A-Week finals, Dec 23 to 27, 2026. The work plan says **what** to do and by when. This file says **how** we work together.

If a rule here slows us down, agree on a change in the group chat and edit this file.

## 1. The five rules that matter most

1. `main` always opens and runs on a phone. If you break it, fix or revert it before doing anything else.
2. The result format in section 4 does not change without telling everyone first.
3. No datasets, eye photos or names of people in GitHub or the group chat.
4. The app never says "diagnosis", "healthy" or "you have cataract". It only says whether to see an eye doctor.
5. Stuck for 30 minutes? Ask in the group chat.

## 2. Who owns what

| Area | Role | Owner | Folder |
|---|---|---|---|
| Model | Data and checking | Aryan | `ml/data/` |
| Model | Training and export | Aashish | `ml/train/`, `public/model/` |
| Camera + vision test | Camera and photo checks | Aryan | `src/camera/` |
| Camera + vision test | Vision test | Khaniya | `src/vision/` |
| App | Screens and joining | Shresh | `src/app/`, `src/result.js` |
| App | Nepali and offline | Aashish | `src/text/`, `public/audio/`, service worker |
| Doctor + testing | Doctor | Khaniya | `docs/doctor/` |
| Doctor + testing | Photo checks and user tests | Shresh | `docs/testing/` |

- The owner decides how their part works and makes sure it is finished.
- Anyone can help anywhere, but ask the owner before editing their folder.
- If you will miss a deadline, say so as soon as you know, not at the deadline.

## 3. Git and GitHub

**Branches:** `name/short-task`, for example `aryan/eye-crop` or `khaniya/turning-e`.

**Commits:** `area: what changed`, for example `camera: refuse blurry photos`.
Areas: `data`, `model`, `camera`, `vision`, `app`, `text`, `docs`.

**Getting work into `main`:**

1. Pull the latest `main` into your branch.
2. Run the app on a real phone.
3. Open a small pull request that says what changed and how you tested it.
4. One teammate opens it on their phone and approves.
5. If nobody replies in 20 minutes, message the group and merge it yourself. This does not apply to `src/result.js` or anything on the result screens. Those always need a second person.

**Also:**

- Push your work before you sleep, even if unfinished. Use your own branch.
- Never force-push to `main`.
- When a full run works, tag it: `demo-ok-1`, `demo-ok-2`. We can always go back to the last good one.
- Never commit passwords, API keys or `.env` files.
- Put online only the built app, never the whole project folder. Datasets must not go with it.

## 4. The shared result format

Every part reads or writes this one object. **Agree on it tonight, Dec 23**, so the app can be built with fake values.

```js
{
  urgent: false,          // true if any safety question was answered yes
  left: {
    photo:  { label: "clear", score: 0.12 },   // score = chance of cataract, 0 to 1
    vision: { smallest: "6/18", pass: true }
  },
  right: {
    photo:  { label: "unsure", score: 0.48 },
    vision: { smallest: "6/60", pass: false }
  },
  refer: true,            // final answer for the person
  isFake: true            // true while any value is made up
}
```

- `photo.label` is only ever `"clear"`, `"cataract"` or `"unsure"`.
- `left` and `right` mean the **person's** left and right, not the left and right of the screen.
- Not tested yet is `null`. Never use `0`, `""` or `false` for it.

**How `refer` is decided**, in `src/result.js` and nowhere else:

| Situation | What the app does |
|---|---|
| `urgent` is true | Skip the test and show "go now" |
| Either eye has `label: "cataract"` | Refer |
| Either eye has `pass: false` | Refer |
| Photo is `"unsure"` | Ask for one more photo. If still unsure, refer |
| Any part is `null` | Do not show a result. Finish the test first |
| Nothing flagged in either eye | No referral, plus "see a doctor if you notice a problem" |

The vision cut-off is one named value, `VISION_CUTOFF`. It stays at `6/60` with the comment `// TEMPORARY` until the doctor gives us an answer.

## 5. Handing over the model

Aashish gives Shresh two files together, never one alone:

- `public/model/model.onnx`
- `public/model/model.json`

```json
{
  "version": "v1",
  "inputSize": [224, 224],
  "channels": "RGB",
  "scaling": "describe the exact mean and std used in training",
  "classOrder": ["clear", "cataract"],
  "unsureBetween": [0.35, 0.65]
}
```

The numbers above are examples. Replace them with the real ones from training.

- Aryan gives Aashish sample crops at the exact size the app produces, by midday Dec 24.
- Before handover, run the same 10 images in Python and in the browser. Scores should match within 0.01.
- Keep the model file under 100 MB, because GitHub refuses larger files. Smaller also loads faster on a phone.

## 6. Data and photos

- Datasets live in the team folder, not in GitHub. Put `ml/data/raw/` and `*.zip` in `.gitignore`.
- We only have the CatScreen **sample** for now. Start training on open datasets and do not wait for locked ones.
- Locked datasets need a signed agreement. Read who is allowed to use the files before sharing them, even inside the team.
- Every dataset gets a row in the data sheet: link, licence, image count, date downloaded.
- Use photos of the **front** of the eye only. Many "cataract" datasets show the retina, which is no use to us.
- Remove duplicates across **all** datasets before splitting. Small public sets often reuse the same images.
- List every image in `ml/data/splits.csv` with the columns `path,patient_id,split,label,source`. `split` is `train`, `val` or `test`.
- If a dataset has no patient IDs, leave `patient_id` empty and say so when we share results.
- Label names are `clear` and `cataract` in every dataset, in lower case.
- Split by patient. One person's photos stay in one set only.
- The test set is locked. Run it **once**, at the end. Do not tune anything on it.
- Ask before photographing anyone, and say what it is for. Delete the photo if they change their mind.
- File names use numbers, not names: `p01_left_01.jpg`.
- In the app, photos stay on the phone and are never uploaded.

## 7. Code

- Files and folders: `lower-case-with-dashes.js`. Python files: `lower_case.py`.
- JavaScript names: `camelCase`. Python names: `snake_case`. Fixed values: `UPPER_CASE`.
- Comments say **why**, not what.
- All text people see goes in `src/text/ne.json` (Nepali) and `src/text/en.json` (English). Never type it inside a screen.
- Fake values must set `isFake: true`, and the screen must show "Demo value".
- Train on Aashish's PC first. Use Colab or Kaggle as a backup, only for data we are allowed to upload.
- Using AI to write code is fine if the event rules allow it. Whoever commits it must be able to explain it to a judge.
- Test on a real phone using the **https** link. Phone browsers block the camera on plain http.

### AI checkers

Three checkers live in the repo. They only report problems. A person decides and fixes.

| Checker | Run it | Who |
|---|---|---|
| `result-format-checker` | Before merging anything that reads or writes the result | Shresh |
| `data-leak-checker` | After every change to `splits.csv`, and before the final test | Aryan |
| `safety-wording-checker` | Before merging any text, slip, slide or audio script | Aashish and Khaniya |

The instructions are in `.agents/skills/`. The files in `.claude/agents/` only point to them, so edit the ones in `.agents/skills/`.

## 8. What we say, in the app and to judges

| Say | Do not say |
|---|---|
| "Possible sign. Please see an eye doctor." | "You have cataract." |
| "No sign found in this check." | "Your eyes are fine." |
| "This is not a diagnosis." | "AI diagnosis" |
| "An eye doctor we spoke to suggested..." (only if true) | "Verified" or "approved by a doctor" |
| "We agreed on __ of 20 photos." | "Clinically validated" |

- Every result screen and slip shows "This is not a diagnosis".
- Share the real numbers, including bad ones. Report slit-lamp results and phone-photo results separately.
- Name only the datasets we really trained on. Asking for access to a dataset does not count as using it.
- Use the doctor's name only with a clear yes.

## 9. Talking to each other

- **Group chat** is for decisions and blockers. If we decide something on a call, one person writes it in the chat.
- **Check-in every evening at 8:00 pm**, 10 minutes at most. Each person says: what I finished, what is next, what is blocking me.
- Tick off your jobs in the work plan before the check-in. Ticks are saved only in your own browser, so also tell the group.
- **Disagreements:** talk for 10 minutes, then the owner of that part decides. For safety or wording, choose the more careful option.

## 10. What "done" means

A job is done when all of these are true:

- [ ] It meets the "Finished when" line in the work plan
- [ ] It works on a real phone, if it is part of the app
- [ ] It is merged into `main`
- [ ] The person who needs it next has been told

## 11. Deadlines that block other people

| When | From | To | What |
|---|---|---|---|
| Dec 23, tonight | Everyone | Shresh | Result format agreed |
| Dec 23, tonight | Khaniya | Doctors | Three messages sent |
| Dec 24, midday | Aryan | Aashish | Sample eye crops |
| Dec 25, midday | Aashish | Shresh | `model.onnx` and `model.json` |
| Dec 25, evening | Khaniya | Everyone | Cut-off, urgent signs and wording from the doctor |
| Dec 26, morning | Everyone | Everyone | **No new features** |

**From Dec 26 morning:**

- Only fixes go into `main`, and every fix needs a second person to check it.
- If the model is not ready, show the AI score as an experiment and rely on the vision test. Write this decision in the chat.
- After the backup video is recorded, change nothing unless the demo is broken.

---

Agreed by: Aashish ☐  Aryan ☐  Khaniya ☐  Shresh ☐
