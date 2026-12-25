/**
 * English + Nepali placeholder i18n dictionary.
 *
 * Note from team:
 *   - Do NOT show raw model score numbers to patients (score is not cataract severity).
 *   - Always show "This is not a diagnosis" on BOTH the result screen and referral slip.
 *   - Left/Right always mean the PERSON's left and right eyes, not the screen's.
 *   - Right eye is checked FIRST, then Left eye (matches Aryan's camera page).
 */

export const DICTIONARY = {
  en: {
    appName: 'Netra Jaanch',
    appSubtitle: 'Cataract Screening Support',
    disclaimer: 'This is not a diagnosis.',
    disclaimerDetail:
      'This tool helps screen for signs of cataract and guide referral to an eye hospital. Only an eye doctor can diagnose.',
    back: 'Back',
    reset: 'New Screening',
    stepLabel: 'Step',
    mockOn: 'Mock ON',
    mockOff: 'Live Mode',
    fakeDataBadge: 'DEMO / FAKE DATA',
    fakeDataNote: 'One or more values were simulated. Do not use for real patients.',
    langSwitch: 'नेपाली',
    listenAudio: 'Listen to instructions',
    audioPlaying: 'Playing audio...',
    audioMissing: 'Audio clip placeholder — add Nepali MP3 to /public/audio/',
    offlineReady: 'Works offline • No names stored',

    // Model loading status (v2 model ~17.1 MB + ~15 MB ONNX WASM)
    modelLoading: 'Loading eye screening model (~32 MB first time)…',
    modelReady: 'Eye model ready on device',
    modelErrorPrefix: 'Model not ready',

    // Eye naming (person's right/left, NOT screen's)
    personRightEye: 'Person’s RIGHT eye',
    personLeftEye: 'Person’s LEFT eye',
    rightEyeShort: 'Right Eye',
    leftEyeShort: 'Left Eye',
    eyeSideReminder: 'Right and left mean the person’s own eyes, not the screen.',
    eyeOrderNote: 'Order: Right eye first, then Left eye.',

    // Screen 1: Start
    startTitle: 'Screen eyes quickly, right at home',
    startBody:
      'A simple 3-minute check with safety questions, eye photos, and a quick vision test.',
    consentNote:
      'Ask permission first. Do not enter the person’s name, phone number, or address. Photos stay on this phone.',
    startButton: 'Start Screening',

    // Screen 2: Questions
    questionsTitle: 'First, check urgent warning signs',
    questionsBody: 'Tap YES if the person has any of these right now.',
    yes: 'YES',
    no: 'NO',
    urgentFlags: {
      pain: {
        label: 'Eye pain',
        hint: 'Hurting or throbbing inside or around the eye',
      },
      redness: {
        label: 'Red eye',
        hint: 'Noticeable redness or swelling',
      },
      injury: {
        label: 'Recent eye injury',
        hint: 'Hit, scratch, dust/chemical splash, or trauma',
      },
      suddenVisionLoss: {
        label: 'Sudden vision loss',
        hint: 'Sight dropped quickly in hours or days',
      },
    },
    questionsContinue: 'Continue to Eye Photos',
    questionsUrgentContinue: 'See Urgent Advice',

    // Screen 2b: Go Now
    goNowBadge: 'Urgent Care Needed',
    goNowTitle: 'Go to an eye hospital today',
    goNowBody:
      'One or more warning signs were selected. Skip the photos and vision test—do not wait for a free camp.',
    goNowReported: 'Reported warning signs',
    goNowAction: 'Create Urgent Referral Slip',
    goNowBackNote: 'Tapped by mistake? Use Back to change your answers.',

    // Screen 3: Photo (Right first, then Left)
    photoTitle: 'Take a photo of each eye',
    photoBody: 'Check the person’s RIGHT eye first, then the LEFT eye in bright, even light.',
    photoFrameGuide: 'Position the eye inside the box',
    photoChecks: {
      blur: 'Sharp (no blur)',
      light: 'Good light (no glare)',
      center: 'Eye centered',
    },
    photoUploadLabel: 'Open Camera / Upload Photo',
    photoMockHeading: 'Mock mode: Simulate check for',
    photoSimulateClear: 'Clear',
    photoSimulateCataract: 'Cataract',
    photoSimulateUnsure: 'Unsure',
    photoSimulateError: 'Simulate Error',
    photoLivePlaceholder:
      'Live mode: Connect Aryan’s src/camera/eye-model.js and copy v2 model.onnx + model.json to public/model/.',
    photoRetakeTitle: 'Photo was unsure — please take 1 more photo',
    photoRetakeBody:
      'Try better lighting and hold steady. If the second photo is still unsure, we will refer this eye.',
    photoRetakeButton: 'Take One More Photo',
    photoUnsureTwiceNote: 'Unsure twice — this eye will be referred for a doctor check.',
    photoErrorTitle: 'Could not check photo',
    photoErrorBody: 'The photo result was left empty (never assumed clear). Please try again.',
    photoAttemptLabel: 'Attempt',
    photoLabels: {
      clear: 'No obvious cataract sign',
      cataract: 'Possible cataract — refer',
      unsure: 'Unsure — retake once',
      unsureFinal: 'Unsure twice — refer',
    },
    photoNotTested: 'Not tested yet',
    photoContinue: 'Continue to Vision Test',
    photoNeedBoth: 'Finish both eyes’ photos (Right, then Left) to continue.',

    // Screen 4: Test (Right first, then Left)
    testTitle: 'Quick Turning-E vision check',
    testBody:
      'Test the person’s RIGHT eye first, then LEFT eye from 40 cm while gently covering the other eye.',
    testPlaceholderNote:
      'Placeholder for Khaniya’s calibrated Turning-E test (src/adapters/visionTest.js). Cut-off: 6/60 temporary until doctor review.',
    pass: 'Pass',
    refer: 'Refer',
    pending: 'Not tested',
    testRunMockHint: 'Mock mode: Record Pass or Refer for each eye',
    testLivePendingNote: 'Live Turning-E test is not wired in yet.',
    testContinue: 'View Screening Result',
    testNeedBoth: 'Record vision results for both eyes to continue.',

    // Screen 5: Result (NO raw score numbers shown to people!)
    resultTitle: 'Screening Summary',
    resultBannerUrgent: 'URGENT: Go to an eye hospital today',
    resultBannerRefer: 'Referral Recommended',
    resultBannerNoRefer: 'No Referral Flagged Today',
    resultGuidanceUrgent:
      'Warning signs need same-day attention by an eye specialist. Do not wait for a free camp.',
    resultGuidanceRefer:
      'At least one eye check flagged a possible concern or stayed unsure. Please visit an eye hospital or free eye camp for a full exam.',
    resultGuidanceNoRefer:
      'No urgent signs or screening flags were found today. If vision feels blurry or worsens, still visit an eye hospital.',
    resultUrgentRow: 'Urgent warning signs',
    resultPhotoLabel: 'Eye photo',
    resultVisionLabel: 'Vision test',
    resultNone: 'None reported',
    resultGenerateSlip: 'Generate Referral Slip',
    resultIncompleteTitle: 'Screening not complete yet',
    resultIncompleteBody:
      'Both eyes need a completed photo and vision test before showing a result.',

    // Screen 6: Slip
    slipTitle: 'Referral Slip',
    slipDate: 'Date',
    slipHospitalsTitle: 'Eye Hospitals & Free Camps (verify before field use)',
    slipConfirmBadgePending: 'Unconfirmed placeholder',
    slipConfirmBadgeOk: 'Confirmed',
    slipSaveImage: 'Save as Image',
    slipSaved: 'Slip saved as PNG image',
    slipSaveError: 'Could not save image. Try Print / Screenshot.',
    slipPrint: 'Print Slip',
    slipNewScreening: 'Start New Screening',
    slipSkippedUrgent: 'Skipped (urgent)',
    slipSkipped: 'Skipped',
    slipNoNameNote: 'No patient name stored — write name by hand only if the patient asks.',
  },

  ne: {
    appName: 'नेत्र जाँच',
    appSubtitle: 'मोतिबिन्दु प्रारम्भिक जाँच',
    disclaimer: 'यो रोगको निदान (diagnosis) होइन।',
    disclaimerDetail:
      'यो एपले आँखामा मोतिबिन्दुको सम्भावित संकेत जाँच्न र आँखा अस्पतालमा रिफर गर्न मात्र मद्दत गर्छ। निदान आँखा चिकित्सकले मात्र गर्न सक्नुहुन्छ।',
    back: 'पछाडि',
    reset: 'नयाँ जाँच',
    stepLabel: 'चरण',
    mockOn: 'डेमो ON',
    mockOff: 'लाइभ मोड',
    fakeDataBadge: 'डेमो / नक्कली डेटा',
    fakeDataNote: 'केही नतिजा नक्कल गरिएका छन्। वास्तविक बिरामीका लागि प्रयोग नगर्नुहोस्।',
    langSwitch: 'English',
    listenAudio: 'निर्देशन सुन्नुहोस्',
    audioPlaying: 'अडियो बज्दैछ...',
    audioMissing: 'अडियो प्लेसहोल्डर — /public/audio/ मा नेपाली MP3 राख्नुहोस्',
    offlineReady: 'अफलाइन चल्छ • नाम राखिँदैन',

    modelLoading: 'आँखा जाँच मोडेल लोड हुँदैछ (पहिलो पटक करिब ३२ MB)…',
    modelReady: 'मोडेल फोनमा तयार छ',
    modelErrorPrefix: 'मोडेल तयार छैन',

    personRightEye: 'बिरामीको दायाँ आँखा',
    personLeftEye: 'बिरामीको बायाँ आँखा',
    rightEyeShort: 'दायाँ आँखा',
    leftEyeShort: 'बायाँ आँखा',
    eyeSideReminder: 'दायाँ र बायाँ भन्नाले बिरामीको आफ्नै आँखा हो, स्क्रिनको होइन।',
    eyeOrderNote: 'क्रम: पहिले दायाँ आँखा, त्यसपछि बायाँ आँखा।',

    startTitle: 'घरमै छिटो आँखा जाँच गर्नुहोस्',
    startBody: 'सुरक्षा प्रश्न, आँखाको फोटो र सानो दृष्टि जाँच — करिब ३ मिनेट।',
    consentNote:
      'पहिले अनुमति लिनुहोस्। बिरामीको नाम, फोन वा ठेगाना नराख्नुहोस्। फोटो यही फोनमा मात्र बस्छ।',
    startButton: 'जाँच सुरु गर्नुहोस्',

    questionsTitle: 'पहिले गम्भीर लक्षण जाँच्नुहोस्',
    questionsBody: 'अहिले यी मध्ये कुनै समस्या छ भने "छ" थिच्नुहोस्।',
    yes: 'छ',
    no: 'छैन',
    urgentFlags: {
      pain: {
        label: 'आँखा दुख्नु',
        hint: 'आँखा भित्र वा वरिपरि दुखाइ हुनु',
      },
      redness: {
        label: 'आँखा रातो हुनु',
        hint: 'आँखा रातो वा सुन्निएको देखिनु',
      },
      injury: {
        label: 'आँखामा चोट लाग्नु',
        hint: 'भर्खरै चोट, कोतरिनु वा केही पस्नु',
      },
      suddenVisionLoss: {
        label: 'एक्कासी कम देख्नु',
        hint: 'केही घण्टा वा दिनमा दृष्टि ह्वात्तै घट्नु',
      },
    },
    questionsContinue: 'फोटो जाँचमा जानुहोस्',
    questionsUrgentContinue: 'तुरुन्त सल्लाह हेर्नुहोस्',

    goNowBadge: 'तुरुन्त उपचार आवश्यक',
    goNowTitle: 'आजै आँखा अस्पताल जानुहोस्',
    goNowBody:
      'गम्भीर लक्षण देखिएको छ। फोटो र दृष्टि जाँच छोड्नुहोस् — शिविर पर्खनु हुँदैन।',
    goNowReported: 'देखिएका लक्षणहरू',
    goNowAction: 'तुरुन्त रिफरल पर्ची बनाउनुहोस्',
    goNowBackNote: 'भूलले थिचियो? सच्याउन "पछाडि" जानुहोस्।',

    photoTitle: 'दुवै आँखाको फोटो खिच्नुहोस्',
    photoBody: 'राम्रो उज्यालोमा पहिले बिरामीको दायाँ आँखा, त्यसपछि बायाँ आँखा खिच्नुहोस्।',
    photoFrameGuide: 'आँखा बाकसको बीचमा राख्नुहोस्',
    photoChecks: {
      blur: 'सफा (धमिलो नहोस्)',
      light: 'राम्रो उज्यालो',
      center: 'आँखा बीचमा',
    },
    photoUploadLabel: 'क्यामेरा / फोटो छान्नुहोस्',
    photoMockHeading: 'डेमो मोड: नक्कल गर्नुहोस् —',
    photoSimulateClear: 'सफा',
    photoSimulateCataract: 'मोतिबिन्दु',
    photoSimulateUnsure: 'अनिश्चित',
    photoSimulateError: 'त्रुटि नक्कल',
    photoLivePlaceholder:
      'लाइभ मोड: src/camera/eye-model.js जोड्नुहोस् र public/model/ मा v2 फाइल राख्नुहोस्।',
    photoRetakeTitle: 'फोटो अस्पष्ट भयो — कृपया अर्को १ फोटो खिच्नुहोस्',
    photoRetakeBody:
      'राम्रो उज्यालोमा फोन नहल्लाई फेरि प्रयास गर्नुहोस्। दोस्रो पटक पनि अस्पष्ट भएमा रिफर गरिनेछ।',
    photoRetakeButton: 'अर्को १ फोटो खिच्नुहोस्',
    photoUnsureTwiceNote: 'दुई पटक अस्पष्ट भएकोले डाक्टरसँग जाँचका लागि रिफर गरिनेछ।',
    photoErrorTitle: 'फोटो जाँच गर्न सकिएन',
    photoErrorBody: 'नतिजा खाली राखिएको छ (सफा मानिएको छैन)। कृपया फेरि प्रयास गर्नुहोस्।',
    photoAttemptLabel: 'प्रयास',
    photoLabels: {
      clear: 'स्पष्ट संकेत देखिएन',
      cataract: 'मोतिबिन्दुको सम्भावना — रिफर',
      unsure: 'अनिश्चित — फेरि १ फोटो खिच्नुहोस्',
      unsureFinal: 'दुई पटक अनिश्चित — रिफर',
    },
    photoNotTested: 'जाँच हुन बाँकी',
    photoContinue: 'दृष्टि जाँचमा जानुहोस्',
    photoNeedBoth: 'अगाडि बढ्न पहिले दायाँ र बायाँ दुवै आँखाको फोटो पूरा गर्नुहोस्।',

    testTitle: 'घुम्ने "E" दृष्टि जाँच',
    testBody: '४० से.मि. दूरीबाट पहिले दायाँ आँखा, त्यसपछि बायाँ आँखा जाँच्नुहोस्।',
    testPlaceholderNote:
      'Khaniya को Turning-E जाँचको प्लेसहोल्डर (src/adapters/visionTest.js)। डाक्टरसँग सल्लाह नहुन्जेल ६/६० अस्थायी मापदण्ड।',
    pass: 'पास',
    refer: 'रिफर',
    pending: 'बाँकी',
    testRunMockHint: 'डेमो मोड: प्रत्येक आँखाको लागि पास वा रिफर छान्नुहोस्',
    testLivePendingNote: 'लाइभ Turning-E जाँच अझै जोडिएको छैन।',
    testContinue: 'नतिजा हेर्नुहोस्',
    testNeedBoth: 'अगाडि बढ्न दुवै आँखाको नतिजा राख्नुहोस्।',

    resultTitle: 'जाँचको सारांश',
    resultBannerUrgent: 'अति जरुरी: आजै आँखा अस्पताल जानुहोस्',
    resultBannerRefer: 'अस्पताल जाँचका लागि रिफर',
    resultBannerNoRefer: 'आज रिफर आवश्यक देखिएन',
    resultGuidanceUrgent:
      'गम्भीर लक्षण भएकाले आजै आँखा चिकित्सकलाई देखाउनुहोस्। शिविर नपर्खनुहोस्।',
    resultGuidanceRefer:
      'सम्भावित समस्या देखिएको वा अनिश्चित भएकाले पूर्ण जाँचका लागि नजिकको आँखा अस्पताल वा शिविरमा जानुहोस्।',
    resultGuidanceNoRefer:
      'आज गम्भीर लक्षण वा मुख्य संकेत देखिएन। तर धमिलो लागेमा आँखा अस्पतालमा जाँच गराउनुहोस्।',
    resultUrgentRow: 'गम्भीर लक्षणहरू',
    resultPhotoLabel: 'आँखाको फोटो',
    resultVisionLabel: 'दृष्टि जाँच',
    resultNone: 'केही छैन',
    resultGenerateSlip: 'रिफरल पर्ची बनाउनुहोस्',
    resultIncompleteTitle: 'जाँच पूरा भएको छैन',
    resultIncompleteBody: 'नतिजा हेर्नुअघि दुवै आँखाको फोटो र दृष्टि जाँच पूरा हुनुपर्छ।',

    slipTitle: 'रिफरल पर्ची',
    slipDate: 'मिति',
    slipHospitalsTitle: 'आँखा अस्पताल र शिविरहरू (पुष्टि गर्न बाँकी)',
    slipConfirmBadgePending: 'पुष्टि हुन बाँकी',
    slipConfirmBadgeOk: 'पुष्टि भएको',
    slipSaveImage: 'फोटोको रूपमा सेभ गर्नुहोस्',
    slipSaved: 'पर्ची PNG फोटोमा सेभ भयो',
    slipSaveError: 'सेभ गर्न सकिएन। प्रिन्ट वा स्क्रिनसट लिनुहोस्।',
    slipPrint: 'प्रिन्ट गर्नुहोस्',
    slipNewScreening: 'नयाँ जाँच सुरु गर्नुहोस्',
    slipSkippedUrgent: 'छोडिएको (अति जरुरी)',
    slipSkipped: 'छोडिएको',
    slipNoNameNote: 'बिरामीको नाम एपमा सेभ हुँदैन — आवश्यक परे हातले मात्र लेख्नुहोस्।',
  },
};

export function t(lang, key) {
  const dict = DICTIONARY[lang] || DICTIONARY.en;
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
