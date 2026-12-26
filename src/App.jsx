import { useEffect, useReducer } from 'react';
import { createInitialState, screeningReducer } from './state.js';
import { useLocation } from './utils/location.js';
import { preloadEyeModel } from './adapters/photoCheck.js';
import { LocationAsk } from './components/LocationAsk.jsx';
import { LoadingOverlay } from './components/LoadingLogo.jsx';
import { StartScreen } from './components/screens/StartScreen.jsx';
import { QuestionsScreen } from './components/screens/QuestionsScreen.jsx';
import { GoNowScreen } from './components/screens/GoNowScreen.jsx';
import { PhotoScreen } from './components/screens/PhotoScreen.jsx';
import { TestScreen } from './components/screens/TestScreen.jsx';
import { ResultScreen } from './components/screens/ResultScreen.jsx';
import { SlipScreen } from './components/screens/SlipScreen.jsx';

export default function App() {
  const [screeningState, dispatch] = useReducer(
    screeningReducer,
    undefined,
    () => createInitialState({ lang: 'ne', useMockData: false })
  );

  // Looks again for the slip, in case the phone has moved since the app was opened.
  const location = useLocation();
  const { refresh } = location;
  useEffect(() => {
    if (screeningState.step === 'slip') refresh();
  }, [screeningState.step, refresh]);

  // Preload v2 ONNX model in the background when Live Mode is active.
  useEffect(() => {
    if (screeningState.useMockData) return;

    let cancelled = false;
    dispatch({ type: 'SET_MODEL_STATUS', status: 'loading' });

    preloadEyeModel({ useMockData: false }).then((res) => {
      if (cancelled) return;
      if (res.status === 'ready') {
        dispatch({ type: 'SET_MODEL_STATUS', status: 'ready' });
      } else {
        dispatch({ type: 'SET_MODEL_STATUS', status: 'error', error: res.error });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [screeningState.useMockData]);

  // Keep `go_now` and `result` completely still (blueprint rule).
  const shouldAnimate =
    screeningState.step !== 'go_now' &&
    screeningState.step !== 'result' &&
    screeningState.step !== 'start';
  const motionClass = shouldAnimate
    ? screeningState.navDir === 'back'
      ? 'nj-back'
      : 'nj-next'
    : '';

  const handleReset = () => dispatch({ type: 'RESET' });

  return (
    <div className="min-h-dvh bg-[#EFE4DA] flex justify-center">
      {/* Shows animated eyes loading logo only if preload takes > 500ms */}
      <LoadingOverlay
        active={!screeningState.useMockData && screeningState.modelStatus === 'loading' && screeningState.step === 'start'}
        lang={screeningState.lang}
      />

      {screeningState.step === 'start' && <LocationAsk location={location} lang={screeningState.lang} />}

      <main className="w-full max-w-[420px] min-h-dvh bg-paper shadow-[0_0_0_1px_#D8C8C0] flex flex-col overflow-x-clip">
        <div key={screeningState.step} className={`${motionClass} flex flex-1 flex-col`}>
          {screeningState.step === 'start' && (
            <StartScreen
              state={screeningState}
              onStart={() => dispatch({ type: 'START_SCREENING' })}
              onToggleLang={() => dispatch({ type: 'TOGGLE_LANG' })}
              onToggleMock={() => dispatch({ type: 'TOGGLE_MOCK_DATA' })}
            />
          )}

          {screeningState.step === 'questions' && (
            <QuestionsScreen
              state={screeningState}
              onSetFlag={(key, value) =>
                dispatch({ type: 'SET_URGENT_FLAG', key, value })
              }
              onBackToStart={() => dispatch({ type: 'GO_BACK' })}
              onComplete={() => dispatch({ type: 'SUBMIT_QUESTIONS' })}
            />
          )}

          {screeningState.step === 'go_now' && (
            <GoNowScreen
              state={screeningState}
              onBack={() => dispatch({ type: 'GO_BACK' })}
              onCreateSlip={() => dispatch({ type: 'SET_STEP', step: 'slip' })}
            />
          )}

          {screeningState.step === 'photo' && (
            <PhotoScreen
              state={screeningState}
              onPhotoResult={(eye, photo, source, previewUrl) =>
                dispatch({ type: 'SET_EYE_PHOTO_RESULT', eye, photo, source, previewUrl })
              }
              onPhotoError={(eye, error, previewUrl) =>
                dispatch({ type: 'SET_EYE_PHOTO_ERROR', eye, error, previewUrl })
              }
              onClearPhotoForRetake={(eye) =>
                dispatch({ type: 'CLEAR_EYE_PHOTO', eye, keepAttempts: true })
              }
              onBack={() => dispatch({ type: 'GO_BACK' })}
              onContinue={() => dispatch({ type: 'SET_STEP', step: 'test' })}
            />
          )}

          {screeningState.step === 'test' && (
            <TestScreen
              state={screeningState}
              onVisionResult={(eye, result, source) =>
                dispatch({ type: 'SET_EYE_VISION_RESULT', eye, result, source })
              }
              onBack={() => dispatch({ type: 'GO_BACK' })}
              onContinue={() => dispatch({ type: 'SET_STEP', step: 'result' })}
            />
          )}

          {screeningState.step === 'result' && (
            <ResultScreen
              state={screeningState}
              onBack={() => dispatch({ type: 'GO_BACK' })}
              onGenerateSlip={() => dispatch({ type: 'SET_STEP', step: 'slip' })}
              onReset={handleReset}
            />
          )}

          {screeningState.step === 'slip' && (
            <SlipScreen
              state={screeningState}
              location={location}
              onBack={() => dispatch({ type: 'GO_BACK' })}
            />
          )}
        </div>
      </main>
    </div>
  );
}
