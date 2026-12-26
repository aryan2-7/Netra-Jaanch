/**
 * English + Nepali dictionary aligned with the Netra Jaanch blueprint.
 *
 * Wording rules:
 *   - Never say "diagnosis", "healthy", or "you have cataract".
 *   - Every result screen and slip must show "यो रोगको पुष्टि भने होइन।" / "This is not a diagnosis."
 *   - Do NOT show raw model score numbers to people.
 *   - Left/Right always mean the PERSON's own eyes, not the screen's.
 *   - Right eye first, then Left eye.
 */

import { toNepaliDate } from './utils/nepaliDate.js';

export const DICTIONARY = {
  ne: {
    appName: 'नेत्र जाँच',
    appSubtitle: 'मोतिबिन्दुको प्रारम्भिक जाँच',
    disclaimer: 'यो रोगको पुष्टि भने होइन।',
    disclaimerDetail:
      'यो एपले मोतिबिन्दुको सम्भावित संकेत जाँच्न र आँखा अस्पतालमा रिफर गर्न मात्र मद्दत गर्छ। निदान आँखा चिकित्सकले मात्र गर्न सक्नुहुन्छ।',
    back: 'पछाडि',
    reset: 'नयाँ जाँच',
    stepPrefix: 'चरण',
    questionPrefix: 'प्रश्न',
    stepPhotoLabel: 'फोटो',
    stepVisionLabel: 'दृष्टि जाँच',
    stepResultLabel: 'नतिजा',
    mockOn: 'डेमो',
    mockOff: 'लाइभ',
    fakeDataBadge: 'डेमो मान',
    fakeDataNote: 'केही नतिजा नक्कली छन्। वास्तविक बिरामीका लागि प्रयोग नगर्नुहोस्।',
    langSwitch: 'English',
    listenAudio: 'सुन्नुहोस्',
    audioPlaying: 'बज्दै छ…',
    pleaseWait: 'कृपया पर्खनुहोस्',

    modelLoading: 'मोडेल लोड हुँदै छ (पहिलो पटक करिब ३२ MB)…',
    modelErrorPrefix: 'मोडेल तयार छैन',

    personRightEye: 'बिरामीको दायाँ आँखा',
    personLeftEye: 'बिरामीको बायाँ आँखा',
    rightShort: 'दायाँ',
    leftShort: 'बायाँ',
    rightEyeShort: 'दायाँ आँखा',
    leftEyeShort: 'बायाँ आँखा',
    eyeSideReminder: 'दायाँ र बायाँ भन्नाले बिरामीको आफ्नै आँखा हो, स्क्रिनको होइन।',

    // Screen 1: Start
    startTitle: '३ मिनेटमा आँखा जाँच',
    offline_saving: 'सेभ हुँदै छ, बन्द नगर्नुहोस्…',
    offline_ready: 'इन्टरनेट बिना पनि चल्छ',
    offline_failed: 'सेभ भएन, पेज फेरि खोल्नुहोस्',
    startBody: 'सुरक्षा प्रश्न, फोटो र दृष्टि जाँच। करिब ३ मिनेट।',
    startStep1: 'सुरक्षा प्रश्न',
    startStep2: 'आँखाको फोटो',
    startStep3: 'दृष्टि जाँच',
    consentShort: 'पहिला अनुमति दिनुहोस्। फोटो यही फोनमा मात्र बस्छ। लोकेसन नजिकको आँखा अस्पताल खोज्न मात्र हो।',
    consentExtra: 'बिरामीको नाम, फोन वा ठेगाना नराख्नुहोस्।',
    startButton: 'जाँच सुरु गर्नुहोस्',

    // Screen 2: Safety questions (1 at a time, 2 total)
    yes: 'छ',
    no: 'छैन',
    urgentFlags: {
      pain: {
        question: 'आँखा दुखेको छ?',
        label: 'आँखा दुख्नु',
        hint: 'आँखाभित्र, वरिपरि वा चोट लागेर दुखेको',
      },
      suddenVisionLoss: {
        question: 'एक्कासी कम देखिन थालेको छ?',
        label: 'एक्कासी कम देख्नु',
        hint: 'केही घण्टा वा दिनमा दृष्टि ह्वात्तै घट्नु',
      },
    },

    // Screen 3: Go to hospital today
    goNowTitle: 'आजै आँखा अस्पताल जानुहोस्',
    goNowBody: 'गम्भीर लक्षण देखिएको छ। शिविर पर्खनु हुँदैन।',
    goNowAction: 'तुरुन्त रिफरल पर्ची बनाउनुहोस्',

    // Screen 4 & 5: Before the photo + Camera
    photoTipLight: 'उज्यालो ठाउँमा बस्नुहोस्',
    photoTipEye: 'एउटा आँखा मात्र, पूरै अनुहार होइन',
    photoTipDistance: 'फोन २० से.मि. टाढा राख्नुहोस्',
    photoGlassesTip: 'चश्मा लगाएको भए खोल्नुहोस्।',
    openCamera: 'क्यामेरा खोल्नुहोस्',
    cameraEyeInRing: 'आँखा घेराभित्र राख्नुहोस्',
    cameraLiveLabel: 'लाइभ क्यामेरा',
    cameraLookFar: 'टाढाको कुनै चीज हेर्नुहोस्',
    cameraChecks: {
      center: 'बीचमा',
      light: 'उज्यालो',
      open: 'आँखा खुला',
      sharp: 'स्पष्ट',
    },
    photoUploadLabel: 'फोटो छान्नुहोस् / खिच्नुहोस्',
    photoMockHeading: 'डेमो मान छान्नुहोस्:',
    photoSimulateClear: 'स्पष्ट',
    photoSimulateCataract: 'मोतिबिन्दुको शंका',
    photoSimulateUnsure: 'अनिश्चित',
    photoSimulateError: 'नक्कली त्रुटि',
    photoRetakeTitle: 'फोटो अस्पष्ट भयो',
    photoRetakeBody: 'कृपया अर्को एउटा फोटो खिच्नुहोस्। दोस्रो पटक पनि अस्पष्ट भएमा रिफर गरिनेछ।',
    photoRetakeButton: 'अर्को फोटो खिच्नुहोस्',
    photoUnsureTwiceNote: 'दुई पटक अस्पष्ट भएकाले डाक्टरसँग जाँचका लागि रिफर गरिनेछ।',
    photoErrorTitle: 'फोटो जाँच गर्न सकिएन',
    photoErrorBody: 'नतिजा खाली राखिएको छ। कृपया फेरि प्रयास गर्नुहोस्।',
    photoLabels: {
      clear: 'स्पष्ट संकेत देखिएन',
      cataract: 'रिफर',
      unsure: 'अनिश्चित',
      unsureFinal: 'रिफर',
    },
    photoNotTested: 'जाँच बाँकी',
    photoContinue: 'दृष्टि जाँचमा जानुहोस्',

    // Screen 6 & 7: Before vision test + Vision test
    testRightHeading: 'दायाँ आँखा जाँच्ने',
    testLeftHeading: 'बायाँ आँखा जाँच्ने',
    testCoverRightGuide: 'हात तन्काएर फोन टाढा समाउनुहोस्। बायाँ आँखा हल्का छोप्नुहोस्।',
    testCoverLeftGuide: 'हात तन्काएर फोन टाढा समाउनुहोस्। दायाँ आँखा हल्का छोप्नुहोस्।',
    testUseE: 'अक्षर नचिन्ने भए E ले जाँच्नुहोस्',
    testUseLetters: 'नेपाली अक्षरले जाँच्नुहोस्',
    testStart: 'सुरु गर्नुहोस्',
    testAskDirection: 'E कता फर्केको छ?',
    testCantSee: 'देखिँदैन',
    testMockQuickLabel: 'डेमो छिटो नतिजा:',
    dirUp: 'माथि',
    dirDown: 'तल',
    dirLeft: 'बायाँ',
    dirRight: 'दायाँ',
    pass: 'पास',
    refer: 'रिफर',
    pending: 'जाँच बाँकी',
    testContinue: 'नतिजा हेर्नुहोस्',

    // Screen 8 & 9: Result (no green, no tick!)
    resultBannerUrgent: 'आजै आँखा अस्पताल जानुहोस्',
    resultBannerRefer: 'अस्पताल जाँचका लागि रिफर',
    resultBannerNoRefer: 'आज रिफर आवश्यक देखिएन',
    resultGuidanceUrgent: 'गम्भीर लक्षण देखिएको छ। शिविर पर्खनु हुँदैन।',
    resultGuidanceRefer: 'नजिकको आँखा अस्पताल वा शिविरमा जानुहोस्।',
    resultGuidanceNoRefer: 'तर धमिलो लागेमा आँखा अस्पतालमा जाँच गराउनुहोस्।',
    resultUrgentRow: 'गम्भीर लक्षण',
    resultPhotoLabel: 'फोटो',
    resultVisionLabel: 'दृष्टि जाँच',
    resultNone: 'केही छैन',
    resultGenerateSlip: 'रिफरल पर्ची बनाउनुहोस्',
    resultIncompleteTitle: 'जाँच पूरा भएको छैन',
    resultIncompleteBody: 'नतिजा हेर्नुअघि दुवै आँखाको फोटो र दृष्टि जाँच पूरा हुनुपर्छ।',

    // Screen 10: Referral slip
    slipTitle: 'रिफरल पर्ची',
    slipDate: 'मिति',
    slipHospitalLabel: 'नजिकको आँखा अस्पतालमा रिफर',
    slipHospitalAny: 'नजिकको आँखा अस्पताल',
    slipHospitalOr: 'वा',
    slipHospitalHours: 'जानुअघि खुल्ने समय बुझ्नुहोस्।',
    slipHospitalFar: 'टाढा भए, पहिले नजिकको अस्पतालको आकस्मिक कक्षमा जानुहोस्।',
    slipPhone: 'फोन',
    slipTime: 'समय',
    slipWhyLabel: 'किन पठाइएको',
    slipWhy: {
      photo_cataract: 'फोटोमा मोतिबिन्दुको सम्भावित संकेत देखियो',
      photo_unsure_twice: 'फोटो दुई पटक स्पष्ट आएन',
      vision_refer: 'ठूला अक्षर राम्ररी देखिएन',
    },
    slipWhySkipped: 'त्यसैले फोटो र दृष्टि जाँच गरिएन।',
    slipAnd: 'र',
    slipEnd: '।',
    slipBothEyes: 'दुवै आँखा',
    slipQuestionsLabel: 'सुरक्षा प्रश्न',
    slipNextLabel: 'अब के गर्ने',
    slipNextUrgent: 'आजै आँखा अस्पताल जानुहोस्। शिविर नपर्खनुहोस्।',
    slipNextRefer: 'आँखा अस्पतालमा पूरा जाँच गराउनुहोस्। आँखा दुखे वा एक्कासी कम देखिए, त्यही दिन जानुहोस्।',
    slipDoctorNote: 'चिकित्सकका लागि: यो फोनबाट गरिएको छोटो जाँच हो। कृपया फेरि जाँच गर्नुहोस्।',
    locationFinding: 'नजिकको आँखा अस्पताल खोज्दै… लोकेसन माग्यो भने अनुमति दिनुहोस्।',
    locationTitle: 'नजिकको आँखा अस्पताल खोज्न लोकेसन दिनुहोस्',
    locationWhy: 'पर्चीमा तपाईंको सबैभन्दा नजिकको आँखा अस्पताल लेखिन्छ। लोकेसन सेभ हुँदैन।',
    locationAllow: 'लोकेसन दिनुहोस्',
    locationLater: 'अहिले होइन',
    locationBlocked: 'लोकेसन दिइएको छैन। वेब ठेगानाको छेउको चिन्ह थिचेर Location लाई अनुमति दिनुहोस्। फोनको सेटिङमा पनि ब्राउजरको लोकेसन खोल्नुहोस्।',
    locationBlockedIphone: 'लोकेसन दिइएको छैन। iPhone मा Settings → Privacy & Security → Location Services खोल्नुहोस्। Safari Websites (वा तपाईंको ब्राउजर) मा “While Using the App” छान्नुहोस्।',
    locationDemo: 'डेमो स्थान: काठमाडौं',
    locationFailed: 'तपाईंको स्थान भेटिएन। बाहिर वा झ्यालनजिक गएर फेरि प्रयास गर्नुहोस्।',
    locationRetry: 'फेरि प्रयास गर्नुहोस्',
    slipPrint: 'प्रिन्ट गर्नुहोस्',
    slipSave: 'सेभ गर्नुहोस्',
    slipSaved: 'पर्ची फोटोको रूपमा सेभ भयो।',
    slipShared: 'पर्ची सेभ वा सेयर भयो।',
    slipSaveError: 'सेभ गर्न सकिएन। प्रिन्ट वा स्क्रिनसट लिनुहोस्।',
    slipSkippedUrgent: 'छोडिएको (अति जरुरी)',
    slipSkipped: 'छोडिएको',
  },

  en: {
    appName: 'Netra Jaanch',
    appSubtitle: 'Cataract Screening Support',
    disclaimer: 'This is not a diagnosis.',
    disclaimerDetail:
      'This tool helps screen for possible signs and guide referral to an eye hospital. Only an eye doctor can diagnose.',
    back: 'Back',
    reset: 'New Screening',
    stepPrefix: 'Step',
    questionPrefix: 'Question',
    stepPhotoLabel: 'Photo',
    stepVisionLabel: 'Vision test',
    stepResultLabel: 'Result',
    mockOn: 'Demo',
    mockOff: 'Live',
    fakeDataBadge: 'Demo value',
    fakeDataNote: 'One or more values are simulated. Do not use for real patients.',
    langSwitch: 'नेपाली',
    listenAudio: 'Listen',
    audioPlaying: 'Playing...',
    pleaseWait: 'Please wait',

    modelLoading: 'Loading eye model (~32 MB first time)…',
    modelErrorPrefix: 'Model not ready',

    personRightEye: 'Person’s right eye',
    personLeftEye: 'Person’s left eye',
    rightShort: 'Right',
    leftShort: 'Left',
    rightEyeShort: 'Right eye',
    leftEyeShort: 'Left eye',
    eyeSideReminder: 'Right and left mean the person’s own eyes, not the screen.',

    startTitle: 'Eye check in 3 minutes',
    offline_saving: 'Saving, please keep this open…',
    offline_ready: 'Works without internet',
    offline_failed: 'Not saved, open the page again',
    startBody: 'Safety questions, eye photo, and vision check. About 3 minutes.',
    startStep1: 'Safety questions',
    startStep2: 'Eye photo',
    startStep3: 'Vision check',
    consentShort: 'Give permission first. Photos stay only on this phone. Location is only used to find the nearest eye hospital.',
    consentExtra: 'Do not enter the person’s name, phone, or address.',
    startButton: 'Start Screening',

    yes: 'Yes',
    no: 'No',
    urgentFlags: {
      pain: {
        question: 'Is the eye painful?',
        label: 'Eye pain',
        hint: 'In or around the eye, or from an injury',
      },
      suddenVisionLoss: {
        question: 'Has sight dropped suddenly?',
        label: 'Sudden vision loss',
        hint: 'Sharp drop in vision over hours or days',
      },
    },

    goNowTitle: 'Go to an eye hospital today',
    goNowBody: 'An urgent sign was reported. Do not wait for a free camp.',
    goNowAction: 'Create urgent referral slip',

    photoTipLight: 'Sit in bright, even light',
    photoTipEye: 'One eye, not the whole face',
    photoTipDistance: 'Hold the phone 20 cm away',
    photoGlassesTip: 'Remove glasses before the photo.',
    openCamera: 'Open camera',
    cameraEyeInRing: 'Keep the eye inside the ring',
    cameraLiveLabel: 'Live camera',
    cameraLookFar: 'Look at something far away',
    cameraChecks: {
      center: 'Centered',
      light: 'Light',
      open: 'Eye open',
      sharp: 'Sharp',
    },
    photoUploadLabel: 'Choose / take photo',
    photoMockHeading: 'Choose demo value:',
    photoSimulateClear: 'No sign',
    photoSimulateCataract: 'Possible sign',
    photoSimulateUnsure: 'Unsure',
    photoSimulateError: 'Simulate error',
    photoRetakeTitle: 'Photo was unclear',
    photoRetakeBody: 'Please take 1 more photo. If unclear twice, this eye will be referred.',
    photoRetakeButton: 'Take one more photo',
    photoUnsureTwiceNote: 'Unclear twice — this eye will be referred for an eye exam.',
    photoErrorTitle: 'Could not check photo',
    photoErrorBody: 'Result left empty (never assumed clear). Please try again.',
    photoLabels: {
      clear: 'No sign found',
      cataract: 'Refer',
      unsure: 'Unsure',
      unsureFinal: 'Refer',
    },
    photoNotTested: 'Not tested',
    photoContinue: 'Continue to vision test',

    testRightHeading: 'Check right eye',
    testLeftHeading: 'Check left eye',
    testCoverRightGuide: 'Hold the phone at arm’s length. Cover the left eye gently.',
    testCoverLeftGuide: 'Hold the phone at arm’s length. Cover the right eye gently.',
    testUseE: 'Use the E instead, no reading needed',
    testUseLetters: 'Use Nepali letters',
    testStart: 'Start',
    testAskDirection: 'Which way does E point?',
    testCantSee: 'Cannot see',
    testMockQuickLabel: 'Demo shortcut:',
    dirUp: 'Up',
    dirDown: 'Down',
    dirLeft: 'Left',
    dirRight: 'Right',
    pass: 'Pass',
    refer: 'Refer',
    pending: 'Not tested',
    testContinue: 'View result',

    resultBannerUrgent: 'Go to an eye hospital today',
    resultBannerRefer: 'Refer for an eye exam',
    resultBannerNoRefer: 'No referral needed today',
    resultGuidanceUrgent: 'An urgent sign was reported. Do not wait for a free camp.',
    resultGuidanceRefer: 'Please visit the nearest eye hospital or free camp.',
    resultGuidanceNoRefer: 'Still see an eye doctor if vision feels blurry or gets worse.',
    resultUrgentRow: 'Urgent signs',
    resultPhotoLabel: 'Photo',
    resultVisionLabel: 'Vision test',
    resultNone: 'None',
    resultGenerateSlip: 'Create referral slip',
    resultIncompleteTitle: 'Check not finished',
    resultIncompleteBody: 'Both eyes need a photo and a vision test before showing a result.',

    slipTitle: 'Referral slip',
    slipDate: 'Date',
    slipHospitalLabel: 'Refer to the nearest eye hospital',
    slipHospitalAny: 'Any eye hospital near you',
    slipHospitalOr: 'or',
    slipHospitalHours: 'Check the opening hours before you go.',
    slipHospitalFar: 'If it is far, go to the nearest hospital emergency room first.',
    slipPhone: 'Phone',
    slipTime: 'Time',
    slipWhyLabel: 'Why',
    slipWhy: {
      photo_cataract: 'the photo showed a possible cataract sign',
      photo_unsure_twice: 'the photo was unclear twice',
      vision_refer: 'the big letters were hard to see',
    },
    slipWhySkipped: 'So the photo and vision test were not done.',
    slipAnd: 'and',
    slipEnd: '.',
    slipBothEyes: 'Both eyes',
    slipQuestionsLabel: 'Safety questions',
    slipNextLabel: 'What to do next',
    slipNextUrgent: 'Go to an eye hospital today. Do not wait for a camp.',
    slipNextRefer: 'Visit an eye hospital for a full check. If the eye hurts or sight drops suddenly, go the same day.',
    slipDoctorNote: 'For the doctor: this was a quick phone check. Please test again.',
    locationFinding: 'Finding the nearest eye hospital… If asked for location, press Allow.',
    locationTitle: 'Allow location to find the nearest eye hospital',
    locationWhy: 'The slip names the eye hospital closest to you. Your location is not saved.',
    locationAllow: 'Allow location',
    locationLater: 'Not now',
    locationBlocked: 'Location was not allowed. Tap the icon beside the web address and allow Location. Also turn on Location for the browser in the settings of the phone.',
    locationBlockedIphone: 'Location was not allowed. On the iPhone, open Settings → Privacy & Security → Location Services. For Safari Websites (or your browser), choose “While Using the App”.',
    locationDemo: 'Demo location: Kathmandu',
    locationFailed: 'Could not find your location. Go outside or near a window, then try again.',
    locationRetry: 'Try again',
    slipPrint: 'Print',
    slipSave: 'Save',
    slipSaved: 'Slip saved as PNG image.',
    slipShared: 'Slip saved or shared.',
    slipSaveError: 'Could not save image. Please print or screenshot.',
    slipSkippedUrgent: 'Skipped (urgent)',
    slipSkipped: 'Skipped',
  },
};

export function toLocalDigits(value, lang = 'ne') {
  const s = String(value);
  if (lang !== 'ne') return s;
  const map = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return s.replace(/[0-9]/g, (d) => map[Number(d)]);
}

const MONTHS = {
  ne: ['वैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज', 'कात्तिक', 'मङ्सिर', 'पुस', 'माघ', 'फागुन', 'चैत'],
  en: ['Baisakh', 'Jestha', 'Asar', 'Shrawan', 'Bhadau', 'Asoj', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chait'],
};

/** The date on the slip, always the Nepali calendar: "२०८३ पुस १०" or "10 Poush 2083 BS". */
export function formatDate(value, lang = 'ne') {
  const bs = toNepaliDate(value);
  if (bs) {
    const month = MONTHS[lang === 'ne' ? 'ne' : 'en'][bs.month - 1];
    return lang === 'ne' ? toLocalDigits(`${bs.year} ${month} ${bs.day}`, lang) : `${bs.day} ${month} ${bs.year} BS`;
  }
  // Outside the table, for example when the clock of the phone is wrong: a normal date, marked as one.
  const d = new Date(value);
  const plain = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  return lang === 'ne' ? `इ.सं. ${toLocalDigits(plain, lang)}` : `${plain} AD`;
}

/** The time on the slip: "बेलुका ७:५८" or "7:58 PM". */
export function formatTime(value, lang = 'ne') {
  const d = new Date(value);
  const hour = d.getHours();
  const clock = `${hour % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
  if (lang !== 'ne') return `${clock} ${hour < 12 ? 'AM' : 'PM'}`;
  const part = hour < 4 || hour >= 20 ? 'राति' : hour < 12 ? 'बिहान' : hour < 16 ? 'दिउँसो' : 'बेलुका';
  return `${part} ${toLocalDigits(clock, lang)}`;
}

export function t(lang, key) {
  const dict = DICTIONARY[lang] || DICTIONARY.ne;
  const parts = key.split('.');
  let cur = dict;
  for (const part of parts) {
    if (cur && typeof cur === 'object' && part in cur) {
      cur = cur[part];
    } else {
      return key;
    }
  }
  return cur;
}
