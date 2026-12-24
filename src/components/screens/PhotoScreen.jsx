import { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ArrowRight,
  Loader2,
  Sun,
  Focus,
  Crosshair,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { AudioButton } from '../AudioButton.jsx';
import { runPhotoCheck } from '../../adapters/photoCheck.js';
import { EYE_ORDER } from '../../state.js';
import {
  areBothPhotosFinalized,
  isEyePhotoFinalized,
  needsPhotoRetake,
} from '../../result.js';
import { t } from '../../i18n.js';

export function PhotoScreen({
  state,
  onPhotoResult,
  onPhotoError,
  onClearPhotoForRetake,
  onContinue,
}) {
  const { lang, useMockData, modelStatus, modelError } = state;
  // Aryan's camera page captures person's RIGHT eye first, then LEFT eye.
  const [activeEye, setActiveEye] = useState('right');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const eyeState = state[activeEye];
  const needsRetake = needsPhotoRetake(eyeState);
  const isFinalized = isEyePhotoFinalized(eyeState);
  const allDone = areBothPhotosFinalized(state);

  async function executeCheck(canvasOrPreviewUrl, options) {
    setLoading(true);
    try {
      const { photo, source } = await runPhotoCheck(canvasOrPreviewUrl, options);
      onPhotoResult(activeEye, photo, source, canvasOrPreviewUrl);

      const willBeAttempts =
        eyeState.photo?.label === 'unsure' ||
        (eyeState.photo === null && eyeState.photoAttempts > 0)
          ? eyeState.photoAttempts + 1
          : 1;

      // Auto-advance from RIGHT eye to LEFT eye only once RIGHT eye is finalized (not unsure #1).
      if (
        activeEye === 'right' &&
        (photo.label === 'clear' ||
          photo.label === 'cataract' ||
          (photo.label === 'unsure' && willBeAttempts >= 2))
      ) {
        setActiveEye('left');
      }
    } catch (err) {
      // Safety rule: if scorePhoto throws, leave `photo` as null — never assume 'clear'.
      onPhotoError(activeEye, err?.message || t(lang, 'photoErrorBody'), canvasOrPreviewUrl);
    } finally {
      setLoading(false);
    }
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

  function getPhotoDisplayText(eye) {
    if (!eye.photo) return t(lang, 'photoNotTested');
    if (eye.photo.label === 'unsure' && eye.photoAttempts >= 2) {
      return t(lang, 'photoLabels.unsureFinal');
    }
    return t(lang, `photoLabels.${eye.photo.label}`);
  }

  const labelTone =
    eyeState.photo?.label === 'clear'
      ? {
          box: 'border-emerald-500 bg-emerald-50 text-emerald-950',
          icon: CheckCircle2,
          iconColor: 'text-emerald-700',
        }
      : eyeState.photo?.label === 'cataract' ||
          (eyeState.photo?.label === 'unsure' && eyeState.photoAttempts >= 2)
        ? {
            box: 'border-red-500 bg-red-50 text-red-950',
            icon: AlertTriangle,
            iconColor: 'text-red-700',
          }
        : {
            box: 'border-amber-500 bg-amber-50 text-amber-950',
            icon: HelpCircle,
            iconColor: 'text-amber-700',
          };

  const ResultIcon = labelTone.icon;

  return (
    <section className="flex flex-col flex-1 justify-between gap-4 p-5">
      <div className="flex flex-col gap-3.5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 leading-tight">
            {t(lang, 'photoTitle')}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t(lang, 'photoBody')}</p>
        </div>

        {/* Person's right/left reminder */}
        <p className="text-xs font-semibold text-brand-dark bg-brand-light border border-brand/25 rounded-xl px-3 py-2">
          {t(lang, 'eyeSideReminder')}
        </p>

        {/* First-time model loading / status notice in Live Mode */}
        {!useMockData && modelStatus === 'loading' && (
          <div className="rounded-xl border border-blue-300 bg-blue-50 px-3 py-2.5 flex items-center gap-2 text-xs font-semibold text-blue-900">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>{t(lang, 'modelLoading')}</span>
          </div>
        )}
        {!useMockData && modelStatus === 'error' && (
          <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-900">
            {t(lang, 'modelErrorPrefix')}: {modelError}
          </div>
        )}

        <AudioButton audioKey="photo_guide" lang={lang} />

        {/* Eye selector: RIGHT first, then LEFT */}
        <div className="grid grid-cols-2 gap-2">
          {EYE_ORDER.map((eye, idx) => {
            const eState = state[eye];
            const done = isEyePhotoFinalized(eState);
            const retake = needsPhotoRetake(eState);
            const selected = activeEye === eye;
            return (
              <button
                key={eye}
                type="button"
                onClick={() => setActiveEye(eye)}
                className={`min-h-14 px-3 py-2 rounded-2xl border-2 text-left transition-colors ${
                  selected
                    ? 'border-brand bg-brand-light text-brand-dark'
                    : 'border-slate-200 bg-white text-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold">
                    {idx + 1}. {t(lang, eye === 'right' ? 'rightEyeShort' : 'leftEyeShort')}
                  </span>
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                  {retake && <RefreshCw className="w-4 h-4 text-amber-700 shrink-0" />}
                </div>
                <p className="text-[11px] font-medium text-slate-600 mt-0.5 truncate">
                  {getPhotoDisplayText(eState)}
                </p>
              </button>
            );
          })}
        </div>

        {/* Camera / Framing Placeholder */}
        <div className="relative rounded-2xl overflow-hidden border-2 border-slate-300 bg-slate-900 aspect-[4/3] flex flex-col items-center justify-center p-4">
          {eyeState.photoPreviewUrl ? (
            <img
              src={eyeState.photoPreviewUrl}
              alt={t(lang, activeEye === 'right' ? 'personRightEye' : 'personLeftEye')}
              className="w-full h-full object-cover absolute inset-0"
            />
          ) : (
            <div className="text-slate-200 flex flex-col items-center gap-2 z-10 text-center">
              <Camera className="w-10 h-10 opacity-85" />
              <span className="text-sm font-bold">
                {t(lang, activeEye === 'right' ? 'personRightEye' : 'personLeftEye')}
              </span>
              <span className="text-xs opacity-80">{t(lang, 'photoFrameGuide')}</span>
            </div>
          )}

          {/* Eye crop target guide overlay */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="w-44 h-28 rounded-2xl border-2 border-dashed border-teal-300 shadow-[0_0_0_9999px_rgba(15,23,42,0.32)]" />
          </div>

          {loading && (
            <div className="absolute inset-0 bg-slate-900/75 flex items-center justify-center z-20">
              <Loader2 className="w-10 h-10 text-white animate-spin" />
            </div>
          )}
        </div>

        {/* Quality checklist */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { key: 'blur', icon: Focus },
            { key: 'light', icon: Sun },
            { key: 'center', icon: Crosshair },
          ].map(({ key, icon: Icon }) => (
            <div
              key={key}
              className="rounded-xl border border-slate-200 bg-white px-2 py-2 flex flex-col items-center text-center gap-1"
            >
              <Icon className="w-4 h-4 text-brand" />
              <span className="text-[11px] font-semibold text-slate-700 leading-tight">
                {t(lang, `photoChecks.${key}`)}
              </span>
            </div>
          ))}
        </div>

        {/* Hidden native camera/file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={loading}
          className="w-full min-h-12 px-4 rounded-xl border-2 border-slate-300 bg-white text-slate-900 text-sm font-bold flex items-center justify-center gap-2 active:bg-slate-100 disabled:opacity-60"
        >
          <Camera className="w-4 h-4" />
          <span>
            {t(lang, 'photoUploadLabel')} (
            {t(lang, activeEye === 'right' ? 'rightEyeShort' : 'leftEyeShort')})
          </span>
        </button>

        {/* Mock simulation controls OR Live adapter notice */}
        {useMockData ? (
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-3.5">
            <p className="text-xs font-bold text-amber-900 mb-2">
              {t(lang, 'photoMockHeading')}{' '}
              {t(lang, activeEye === 'right' ? 'personRightEye' : 'personLeftEye')}
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSimulate('clear')}
                className="min-h-11 px-2 rounded-xl border-2 border-emerald-600 bg-white text-emerald-900 text-xs font-bold active:bg-emerald-50 disabled:opacity-60"
              >
                {t(lang, 'photoSimulateClear')}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSimulate('cataract')}
                className="min-h-11 px-2 rounded-xl border-2 border-red-600 bg-white text-red-900 text-xs font-bold active:bg-red-50 disabled:opacity-60"
              >
                {t(lang, 'photoSimulateCataract')}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSimulate('unsure')}
                className="min-h-11 px-2 rounded-xl border-2 border-amber-600 bg-white text-amber-900 text-xs font-bold active:bg-amber-50 disabled:opacity-60"
              >
                {t(lang, 'photoSimulateUnsure')}
              </button>
            </div>
            <button
              type="button"
              disabled={loading}
              onClick={handleSimulateError}
              className="mt-2 w-full min-h-9 rounded-lg border border-slate-400 bg-white text-slate-700 text-xs font-semibold active:bg-slate-100 disabled:opacity-60"
            >
              {t(lang, 'photoSimulateError')}
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-300 bg-slate-100 p-3 text-xs text-slate-700 leading-relaxed">
            {t(lang, 'photoLivePlaceholder')}
          </div>
        )}

        {/* Model error state (photo remains null — never defaults to clear!) */}
        {eyeState.photoError && (
          <div className="rounded-2xl border-2 border-red-500 bg-red-50 p-3.5 flex items-start gap-2.5 text-red-950">
            <XCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
            <div className="text-xs leading-snug">
              <p className="font-bold text-sm">{t(lang, 'photoErrorTitle')}</p>
              <p className="mt-0.5">{t(lang, 'photoErrorBody')}</p>
              <p className="mt-1 opacity-80">{eyeState.photoError}</p>
            </div>
          </div>
        )}

        {/* Current eye result (NO raw score number shown to patients) */}
        {eyeState.photo && (
          <div className={`rounded-2xl border-2 p-3.5 flex flex-col gap-2.5 ${labelTone.box}`}>
            <div className="flex items-start gap-2.5">
              <ResultIcon className={`w-6 h-6 shrink-0 mt-0.5 ${labelTone.iconColor}`} />
              <div className="text-sm">
                <p className="font-extrabold">
                  {t(lang, activeEye === 'right' ? 'personRightEye' : 'personLeftEye')}:{' '}
                  {getPhotoDisplayText(eyeState)}
                </p>
                <p className="text-xs opacity-80 mt-0.5">
                  {t(lang, 'photoAttemptLabel')} {eyeState.photoAttempts} / 2
                </p>
                {needsRetake && (
                  <p className="text-xs font-semibold mt-1">{t(lang, 'photoRetakeBody')}</p>
                )}
                {!needsRetake &&
                  eyeState.photo.label === 'unsure' &&
                  eyeState.photoAttempts >= 2 && (
                    <p className="text-xs font-semibold mt-1">
                      {t(lang, 'photoUnsureTwiceNote')}
                    </p>
                  )}
              </div>
            </div>

            {needsRetake && (
              <button
                type="button"
                onClick={() => {
                  onClearPhotoForRetake(activeEye);
                  fileInputRef.current?.click();
                }}
                className="w-full min-h-11 rounded-xl bg-amber-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 active:bg-amber-800"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{t(lang, 'photoRetakeButton')}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* 1 Primary Action */}
      <div className="pt-1 pb-2">
        <button
          type="button"
          onClick={onContinue}
          disabled={!allDone || loading}
          className="w-full min-h-16 px-6 rounded-2xl bg-brand text-white text-lg font-bold shadow-sm flex items-center justify-center gap-2.5 active:bg-brand-dark disabled:bg-slate-300 disabled:text-slate-600"
        >
          <span>{t(lang, 'photoContinue')}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
        {!allDone && (
          <p className="text-center text-xs text-slate-600 mt-1.5">
            {isFinalized && activeEye === 'right'
              ? `${t(lang, 'personLeftEye')}: ${t(lang, 'photoNotTested')}`
              : t(lang, 'photoNeedBoth')}
          </p>
        )}
      </div>
    </section>
  );
}
