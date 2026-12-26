# Netra Jaanch · नेत्र जाँच

**Open the app: https://netra-jaanch.aryan9725.workers.dev/**

<p align="center">
  <img src="docs/readme/banner.webp" alt="Netra Jaanch: a 3-minute eye check on a phone, shown on three phone screens in Nepali" width="100%">
</p>

Netra Jaanch is a phone app that helps a health worker or family member decide who should see an eye doctor for possible cataract. It asks two safety questions, takes a photo of each eye, runs a short vision test, and makes a referral slip that names the nearest eye hospital.

It works in Nepali and English, with voice guidance in both. After the first load it works without internet.

> [!IMPORTANT]
> **This is not a diagnosis.** Netra Jaanch is a hackathon prototype. It has not been tested on patients or approved by a doctor. Only an eye doctor can diagnose cataract.

Built by four students for the Hack-A-Week finals, December 23 to 27, 2026.

## How it works

<table>
  <tr>
    <th width="33%">1. Start</th>
    <th width="33%">2. Safety questions</th>
    <th width="33%">3. Eye photo</th>
  </tr>
  <tr>
    <td align="center" width="33%"><img src="docs/readme/1-start.webp" alt="Start screen with three steps: safety questions, eye photo, vision check" width="220"></td>
    <td align="center" width="33%"><img src="docs/readme/2-questions.webp" alt="Question screen: Is the eye painful? No or Yes" width="220"></td>
    <td align="center" width="33%"><img src="docs/readme/3-photo.webp" alt="Photo guide: bright even light, one eye, phone 20 cm away" width="220"></td>
  </tr>
  <tr>
    <td align="center" valign="top" width="33%">Ask permission first. Photos stay on the phone.</td>
    <td align="center" valign="top" width="33%">Pain or sudden vision loss means "go today".</td>
    <td align="center" valign="top" width="33%">The camera finds the eye and takes the photo itself.</td>
  </tr>
  <tr>
    <th width="33%">4. Vision test</th>
    <th width="33%">5. Result</th>
    <th width="33%">6. Referral slip</th>
  </tr>
  <tr>
    <td align="center" width="33%"><img src="docs/readme/4-vision-test.webp" alt="Vision test: a Nepali letter with four letters to choose from" width="220"></td>
    <td align="center" width="33%"><img src="docs/readme/5-result.webp" alt="Result screen: refer for an eye exam, with each eye listed" width="220"></td>
    <td align="center" width="33%"><img src="docs/readme/6-slip.webp" alt="Referral slip for Kathmandu: what to do next and the nearest eye hospital" width="220"></td>
  </tr>
  <tr>
    <td align="center" valign="top" width="33%">Letters get smaller. There is an E for people who do not read.</td>
    <td align="center" valign="top" width="33%">Shows what was found for each eye.</td>
    <td align="center" valign="top" width="33%">Says why, what to do next, and the nearest eye hospital.</td>
  </tr>
</table>

*The screenshots use demo values, not a real person.*

### How the app decides

```mermaid
flowchart TD
    Q{"Eye pain or sudden<br/>vision loss?"} -- Yes --> U["Go to an eye hospital today"]
    Q -- No --> P["Photo and vision test<br/>for both eyes"]
    P --> D{"Possible cataract sign,<br/>photo unclear twice,<br/>or vision test not passed,<br/>in either eye?"}
    D -- Yes --> R["Refer for an eye exam"]
    D -- No --> N["No referral today.<br/>See a doctor if sight gets worse"]
```

- One good result never cancels a bad one.
- If any part is missing, the app shows no result.
- If the model fails, the photo stays empty. It is never counted as clear.

All of these rules live in one file, [`src/result.js`](src/result.js).

## What is inside

| Part | How it works | Where |
|---|---|---|
| **Camera** | Our own small model finds the iris. Four checks decide when the photo is good enough. | [`src/camera/`](src/camera/) |
| **Photo check** | A MobileNetV3-Large model gives each eye *clear*, *cataract* or *unsure*. It runs on the phone with ONNX Runtime Web. | [`public/model/`](public/model/) |
| **Vision test** | Picks the next letter size from all the answers so far, and usually finishes in 8 to 14 answers per eye. | [`src/vision/`](src/vision/) |
| **Referral slip** | Gives the reason, both safety answers, what to do next, and the nearest eye hospital, found from the location of the phone. Urgent people only see hospitals listed with emergency eye care. | [`src/utils/`](src/utils/) |
| **Voice** | Nine clips in each language, one for each step. Nepali is a recorded person. English is a computer voice. | [`public/audio/`](public/audio/) |
| **App** | React and Vite, installable as a web app and saved on the phone for offline use. | [`src/`](src/) |
| **Training** | PyTorch code to train, check and export the photo model. | [`ml/`](ml/) |

The first load is about 41 MB, because the models are saved on the phone.

**Privacy:** photos are checked on the phone and are not uploaded. The app never asks for a name, phone number or address. It asks for the location on the start page, only to find the nearest eye hospital, and does not save it or send it anywhere.

## What we have measured so far

| Photo model v2 | |
|---|---|
| Training photos | 630 |
| Validation photos | 128 |
| Locked test photos | 134, **result not published yet** |
| Validation AUC, training-style crops | 0.991 |
| Validation AUC, crops from our eye finder | 0.984 |

AUC is how well the model ranks cataract photos above clear ones, where 1 is perfect and 0.5 is guessing. **These numbers come from saved photos, not live phone photos or patients**, and real use will probably be harder. We used the validation photos to choose the model, so they are also a hopeful estimate.

Photos of the same eye, person or series were kept in one set as far as we could tell. The sources do not give patient IDs, so we cannot be certain.

## What it cannot do yet

- **The vision cut-off is temporary.** It is 6/60 until an eye doctor advises us.
- **Letter size and distance are estimates.** The test assumes a typical phone screen held 60 cm away. Holding it closer makes the test easier, so a weak eye could pass.
- **The Nepali letter sizes** still need to be compared with the turning E on real people.
- **The camera** needs testing on more phones and in different light.
- **The hospital list has not been checked by phone.** The slip shows names and places, but no phone numbers until someone has called. "Nearest" is a straight line from the phone, not the road distance. Without location permission the slip names no hospital.
- **It only looks for possible cataract and weak near vision.** It can miss other eye problems. Anyone with a worry about their eyes should see an eye doctor.

## Team

| | Worked on |
|---|---|
| **Aashish Dangal** | Photo model, app design, Nepali text and audio, vision test |
| **Aryan Khatri** | Camera, eye finder, data |
| **Pratisthit Khaniya** | First version of the vision test (turning E), referral slip details, README |
| **Shresh Khanal** | App screens, referral rules, slip |

How we work together: [`team_convention.md`](team_convention.md)

## Credits

- [ONNX Runtime Web](https://www.npmjs.com/package/onnxruntime-web), MIT
- [Baloo 2](https://github.com/EkType/Baloo2) font, [SIL Open Font License](public/fonts/OFL.txt)
- [Lucide](https://lucide.dev) icons, ISC
- English voice made with [Kokoro](https://github.com/hexgrad/kokoro), Apache 2.0
- MobileNetV3 weights from [torchvision](https://github.com/pytorch/vision), used as the starting point for training
- District positions from [geoJSON-Nepal](https://github.com/mesaugat/geoJSON-Nepal), MIT
- The photo sources are listed in the `source` column of [`ml/data/splits.csv`](ml/data/splits.csv). The photos themselves are not in this repository.
