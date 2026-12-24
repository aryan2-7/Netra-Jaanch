import { useEffect, useReducer } from 'react';
import { createInitialState, screeningReducer } from './state.js';
import { preloadEyeModel } from './adapters/photoCheck.js';
import { TopBar } from './components/TopBar.jsx';
import { StartScreen } from './components/screens/StartScreen.jsx';
import { GoNowScreen } from './components/screens/GoNowScreen.jsx';
import { PhotoScreen } from './components/screens/PhotoScreen.jsx';
import { TestScreen } from './components/screens/TestScreen.jsx';
import { ResultScreen } from './components/screens/ResultScreen.jsx';
import { SlipScreen } from './components/screens/SlipScreen.jsx';

export default function App() {
  const [screeningState, dispatch] = useReducer(
    screeningReducer,
    undefined,
    () => createInitialState({ lang: 'en', useMockData: true })
  );

  // Preload the ~32 MB v2 ONNX model in the background when Live Mode is active.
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

  function handleReset() {
    dispatch({ type: 'RESET' });
  }

  return (
    <div className="min-h-dvh bg-slate-100 flex justify-center">
      <main className="w-full max-w-md min-h-dvh bg-slate-50 shadow-sm flex flex-col">
        <TopBar
          state={screeningState}
          onBack={() => dispatch({ type: 'GO_BACK' })}
          onReset={handleReset}
          onToggleLang={() => dispatch({ type: 'TOGGLE_LANG' })}
          onToggleMock={() => dispatch({ type: 'TOGGLE_MOCK_DATA' })}
        />

        {screeningState.step === 'start' && (
          <StartScreen
            state={screeningState}
            onStart={() => dispatch({ type: 'START_SCREENING' })}
          />
        )}

        {screeningState.step === 'go_now' && (
          <GoNowScreen
            state={screeningState}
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
            onContinue={() => dispatch({ type: 'SET_STEP', step: 'test' })}
          />
        )}

        {screeningState.step === 'test' && (
          <TestScreen
            state={screeningState}
            onVisionResult={(eye, result, source) =>
              dispatch({ type: 'SET_EYE_VISION_RESULT', eye, result, source })
            }
            onContinue={() => dispatch({ type: 'SET_STEP', step: 'result' })}
          />
        )}

        {screeningState.step === 'result' && (
          <ResultScreen
            state={screeningState}
            onBack={() => dispatch({ type: 'GO_BACK' })}
            onGenerateSlip={() => dispatch({ type: 'SET_STEP', step: 'slip' })}
          />
        )}

        {screeningState.step === 'slip' && (
          <SlipScreen state={screeningState} onReset={handleReset} />
        )}
      </main>
    </div>
  );
}
