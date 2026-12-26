import { useRef, useState } from 'react';
import { Camera, Sun, ScanEye, Smartphone } from 'lucide-react';
import { TopBar } from '../TopBar.jsx';
import { GuidePicture } from '../GuidePicture.jsx';
import { EyePairIndicator } from '../EyePairIndicator.jsx';
import { runPhotoCheck } from '../../adapters/photoCheck.js';
import { EyeCamera } from '../../camera/EyeCamera.jsx';
import {
  areBothPhotosFinalized,
  needsPhotoRetake,
} from '../../result.js';
import { t, toLocalDigits } from '../../i18n.js';

/**
 * Screens 4 (Before the photo) & 5 (Camera) combined cleanly inside the `photo` step.
 * - Right eye FIRST, then Left eye (person's own eyes, not screen sides).
 * - Unsure #1 returns to Screen 4 with `photoRetakeTitle`/`photoRetakeBody`.
 * - Unsure #2 finalizes and marks the eye for referral.
 * - Model errors keep `photo: null` (never assumed clear).
 * - Shows `waiting-eye.svg` while checking the photo (no percentages).
 */
export function PhotoScreen({
  state,
  onPhotoResult,
  onPhotoError,
  onClearPhotoForRetake,
  onBack,
  onContinue,
}) {
  const { lang, useMockData, modelStatus, modelError } = state;
  const [activeEye, setActiveEye] = useState('right');
  const [mode, setMode] = useState('intro'); // 'intro' | 'camera'
  const [loading, setLoading] = useState(false);
  const [lookedFar, setLookedFar] = useState(false); // one countdown is enough for both eyes
  const [frontCamera, setFrontCamera] = useState(false); // the back one, until they flip it
  const fileInputRef = useRef(null);

  const eyeState = state[activeEye];
  const isRetake = needsPhotoRetake(eyeState);
  const allDone = areBothPhotosFinalized(state);

  const stepTitle = `${t(lang, 'stepPrefix')} ${toLocalDigits(2, lang)}/${toLocalDigits(4, lang)}: ${t(lang, 'stepPhotoLabel')}`;
  const eyeHeading = t(
    lang,
    activeEye === 'right' ? 'personRightEye' : 'personLeftEye'
  );
  const eyeShort = t(lang, activeEye === 'right' ? 'rightEyeShort' : 'leftEyeShort');

  async function executeCheck(canvasOrPreviewUrl, options, previewUrl = canvasOrPreviewUrl) {
    setLoading(true);
    try {
      const { photo, source } = await runPhotoCheck(canvasOrPreviewUrl, options);
      const willBeAttempts =
        eyeState.photo?.label === 'unsure' ||
        (eyeState.photo === null && eyeState.photoAttempts > 0)
          ? eyeState.photoAttempts + 1
          : 1;

      onPhotoResult(activeEye, photo, source, previewUrl);

      if (photo.label === 'unsure' && willBeAttempts < 2) {
        // Ask for ONE more photo on Screen 4
        setMode('intro');
      } else if (activeEye === 'right') {
        // Move cleanly to the person's LEFT eye intro screen
        setActiveEye('left');
        setMode('intro');
      } else {
        // Both eyes finalized -> move straight to vision test
        onContinue();
      }
    } catch (err) {
      // Safety rule: never default to 'clear' when the model fails.
      onPhotoError(activeEye, err?.message || t(lang, 'photoErrorBody'), previewUrl);
      setMode('intro');
    } finally {
      setLoading(false);
    }
  }

  // Live Mode: the camera gives a canvas, or null if they went back
  async function handleEyePhoto(photo) {
    if (!photo) {
      setMode('intro');
      return;
    }
    await executeCheck(photo, { useMockData: false }, null);
  }

  async function handleSimulate(mockLabel) {
    await executeCheck(eyeState.photoPreviewUrl, {
      useMockData: true,
      mockLabel,
      mockError: false,
    });
  }

  async function handleSimulateError() {
    await executeCheck(eyeState.photoPreviewUrl, {
      useMockData: true,
      mockError: true,
    });
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';

    if (eyeState.photoPreviewUrl && eyeState.photoPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(eyeState.photoPreviewUrl);
    }
    const previewUrl = URL.createObjectURL(file);

    await executeCheck(previewUrl, {
      useMockData,
      mockLabel: 'clear',
    });
  }

  function handleHeaderBack() {
    if (mode === 'camera') {
      setMode('intro');
      return;
    }
    if (activeEye === 'left' && !allDone) {
      setActiveEye('right');
      return;
    }
    onBack();
  }

  // Hidden native file/camera input shared across intro & camera views
  const hiddenInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept="image/*"
      capture="environment"
      onChange={handleFileChange}
      className="hidden"
    />
  );

  // Screen 5 — real camera in Live Mode
  if (mode === 'camera' && !useMockData) {
    if (!loading) {
      return (
        <EyeCamera
          eye={activeEye}
          lang={lang}
          lookFar={!lookedFar}
          onLookedFar={() => setLookedFar(true)}
          front={frontCamera}
          onFlip={setFrontCamera}
          onDone={handleEyePhoto}
        />
      );
    }
    return (
      <section className="flex flex-col flex-1 min-h-dvh bg-paper text-ink items-center justify-center gap-4 px-6">
        <img src="/waiting-eye.svg" alt="" className="w-20 h-20" />
        <p role="status" className="text-[20px] font-bold">{t(lang, 'pleaseWait')}</p>
      </section>
    );
  }

  // Screen 5 — Dark Camera View (drawing for Demo Mode)
  if (mode === 'camera') {
    const checks = [
      { key: 'center', on: true },
      { key: 'light', on: true },
      { key: 'open', on: true },
      { key: 'sharp', on: false },
    ];

    return (
      <section className="nj-cam flex flex-col flex-1 min-h-dvh bg-[#17100D] text-white">
        {hiddenInput}
        <TopBar
          lang={lang}
          title={eyeShort}
          audioKey="photo_guide"
          showBack
          onBack={handleHeaderBack}
          inverted
        />

        <p className="text-center text-[22px] leading-[1.3] font-semibold px-5 pb-3 text-white">
          {t(lang, 'cameraEyeInRing')}
        </p>

        {/* Camera viewport with eye ring overlay */}
        <div className="relative flex-1 min-h-[280px] bg-[#40343A] flex items-center justify-center overflow-hidden p-3">
          {eyeState.photoPreviewUrl ? (
            <img
              src={eyeState.photoPreviewUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <span className="absolute text-[17px] text-white/80 font-medium bottom-[30%]">
              {t(lang, 'cameraLiveLabel')}
            </span>
          )}

          <svg
            className="w-full h-full max-w-[300px] max-h-[360px] relative z-10 pointer-events-none"
            viewBox="0 0 300 360"
            aria-hidden="true"
          >
            <circle cx="150" cy="180" r="126" fill="none" stroke="#FFFFFF" strokeWidth="3" />
            <path
              d="M150 54A126 126 0 0 1 276 180"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              d="M78 180Q150 112 222 180Q150 248 78 180Z"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
            />
            <circle cx="150" cy="180" r="26" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          </svg>

          {/* Inline waiting-eye loader while checking photo */}
          {loading && (
            <div className="absolute inset-0 z-20 bg-paper/95 text-ink flex flex-col items-center justify-center gap-4 px-6">
              <img src="/waiting-eye.svg" alt="" className="w-20 h-20" />
              <p className="text-[20px] font-bold">{t(lang, 'pleaseWait')}</p>
            </div>
          )}
        </div>

        {/* 4 quality status circles */}
        <ul className="grid grid-cols-4 px-2 pt-3 pb-2 flex-none">
          {checks.map((c) => (
            <li
              key={c.key}
              className="text-center text-[17px] font-semibold leading-[1.3] flex flex-col items-center gap-1.5"
            >
              <span
                className={`w-6 h-6 rounded-full border-[3px] border-white block ${
                  c.on ? 'bg-white' : 'bg-transparent'
                }`}
                aria-hidden="true"
              />
              <span>{t(lang, `cameraChecks.${c.key}`)}</span>
            </li>
          ))}
        </ul>

        {/* Upload / Mock demo bar */}
        <div className="px-5 pb-5 pt-1 flex flex-col gap-2 flex-none">
          <button
            type="button"
            disabled={loading}
            onClick={() => fileInputRef.current?.click()}
            className="w-full min-h-12 px-4 rounded-[20px] border-2 border-white/70 bg-white/10 text-white text-[17px] font-bold active:bg-white/20 disabled:opacity-60"
          >
            {t(lang, 'photoUploadLabel')}
          </button>

          {useMockData && (
            <div className="rounded-[20px] bg-white/10 border border-white/25 p-2.5">
              <p className="text-[16px] font-semibold text-white/90 text-center mb-2">
                {t(lang, 'photoMockHeading')} {eyeShort}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSimulate('clear')}
                  className="min-h-11 rounded-xl bg-white text-ink text-[16px] font-bold active:bg-slate-200 disabled:opacity-60"
                >
                  {t(lang, 'photoSimulateClear')}
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSimulate('cataract')}
                  className="min-h-11 rounded-xl bg-gold text-ink text-[16px] font-bold active:opacity-90 disabled:opacity-60"
                >
                  {t(lang, 'photoSimulateCataract')}
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSimulate('unsure')}
                  className="min-h-11 rounded-xl border-2 border-white text-white text-[16px] font-bold active:bg-white/20 disabled:opacity-60"
                >
                  {t(lang, 'photoSimulateUnsure')}
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleSimulateError}
                  className="min-h-11 rounded-xl border-2 border-white/60 text-white/90 text-[16px] font-bold active:bg-white/20 disabled:opacity-60"
                >
                  {t(lang, 'photoSimulateError')}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  // Screen 4 — Before the photo
  const modelBlocking = !useMockData && modelStatus === 'loading';

  return (
    <section className="flex flex-col flex-1 min-h-dvh bg-paper">
      {hiddenInput}
      <TopBar
        lang={lang}
        title={stepTitle}
        audioKey="photo_guide"
        showBack
        onBack={handleHeaderBack}
        showVessel
        vesselStep={2}
      />

      <div className="flex-1 overflow-y-auto px-5 pt-2 pb-3 flex flex-col gap-3">
        <EyePairIndicator activeEye={activeEye} lang={lang} />

        <h1 className="text-center text-[30px] leading-[1.25] font-bold text-ink text-balance">
          {eyeHeading}
        </h1>

        <GuidePicture name="photo" />

        {/* Unsure retake guidance (1st unsure only) */}
        {isRetake && (
          <div className="rounded-2xl border-2 border-ink bg-gold/40 p-3.5 text-ink">
            <p className="text-[19px] font-bold">{t(lang, 'photoRetakeTitle')}</p>
            <p className="text-[17px] leading-[1.4] mt-0.5">{t(lang, 'photoRetakeBody')}</p>
          </div>
        )}

        {/* Model error state — photo remains null */}
        {eyeState.photoError && (
          <div className="rounded-2xl border-2 border-urgent bg-white p-3.5 text-ink">
            <p className="text-[19px] font-bold text-urgent">{t(lang, 'photoErrorTitle')}</p>
            <p className="text-[17px] leading-[1.4] mt-0.5">{t(lang, 'photoErrorBody')}</p>
          </div>
        )}

        {/* Model still loading message (blueprint rule) */}
        {!useMockData && modelStatus === 'loading' && (
          <div className="rounded-2xl bg-brand-light px-4 py-3 flex items-center gap-3 text-ink">
            <img src="/waiting-eye.svg" alt="" className="w-10 h-10 shrink-0" />
            <p className="text-[17px] font-semibold">{t(lang, 'modelLoading')}</p>
          </div>
        )}

        {!useMockData && modelStatus === 'error' && (
          <div className="rounded-2xl border-2 border-urgent bg-white px-4 py-3 text-[17px] font-semibold text-urgent">
            {t(lang, 'modelErrorPrefix')}: {modelError}
          </div>
        )}

        {/* 3 crisp photo tips */}
        <ul className="self-center space-y-2 pt-1 text-[20px] font-semibold text-ink">
          <li className="flex items-center gap-3">
            <Sun className="w-7 h-7 text-brand shrink-0" strokeWidth={2.2} />
            <span>{t(lang, 'photoTipLight')}</span>
          </li>
          <li className="flex items-center gap-3">
            <ScanEye className="w-7 h-7 text-brand shrink-0" strokeWidth={2.2} />
            <span>{t(lang, 'photoTipEye')}</span>
          </li>
          <li className="flex items-center gap-3">
            <Smartphone className="w-7 h-7 text-brand shrink-0" strokeWidth={2.2} />
            <span>{t(lang, 'photoTipDistance')}</span>
          </li>
        </ul>

        <p className="text-center text-[17px] text-ink-soft font-medium">
          {t(lang, 'photoGlassesTip')}
        </p>
      </div>

      {/* Single primary action at the bottom */}
      <div className="nj-foot">
        <button
          type="button"
          disabled={modelBlocking || loading}
          onClick={() => {
            if (isRetake) {
              onClearPhotoForRetake(activeEye);
            }
            setMode('camera');
          }}
          className="w-full min-h-[64px] px-4 rounded-[20px] bg-brand text-white text-[22px] font-bold flex items-center justify-center gap-2.5 active:bg-brand-dark disabled:opacity-60"
        >
          <Camera className="w-7 h-7 shrink-0" strokeWidth={2.2} />
          <span>{t(lang, isRetake ? 'photoRetakeButton' : 'openCamera')}</span>
        </button>
      </div>
    </section>
  );
}
