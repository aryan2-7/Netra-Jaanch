/**
 * Team-only page for trying the vision test without the rest of the app.
 * Run `npm run dev`, then open /src/vision/index.html
 * Not part of the built app.
 */
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';  // same look as the app
import { LEVELS } from './score.js';
import { loadPxPerMm } from './screen-size.js';
import { LetterE, TurningE } from './turning-e.jsx';

const BUTTON = 'min-h-14 px-4 rounded-2xl bg-brand text-white font-bold';  // button style

// Shows a line and both Es to measure with a real ruler.
function RulerCheck({ onBack }) {
  const pxPerMm = loadPxPerMm();  // saved size from the card step
  if (!pxPerMm) {  // card not matched yet
    return (
      <div className="p-5 flex flex-col gap-4">
        <p>Match the bank card first: start the test once.</p>
        <button type="button" className={BUTTON} onClick={onBack}>Back</button>
      </div>
    );
  }
  return (
    <div className="p-5 flex flex-col gap-6 bg-white flex-1">
      <h1 className="text-2xl font-extrabold">Ruler check</h1>
      <div>
        <p>This line should be 50 mm</p>
        {/* 50 mm turned into pixels */}
        <div style={{ width: 50 * pxPerMm, height: 4, background: '#000' }} />
      </div>
      {/* one E for each size */}
      {LEVELS.map((level) => (
        <div key={level.name}>
          <p className="mb-2">{level.name}: should be {level.heightMm} mm tall</p>
          <LetterE heightPx={level.heightMm * pxPerMm} />
        </div>
      ))}
      <button type="button" className={BUTTON} onClick={onBack}>Back</button>
    </div>
  );
}

// Lists every answer for one eye, after the test.
function EyeReport({ name, report }) {
  return (
    <div className="rounded-2xl bg-white border-2 border-slate-200 p-4">
      <h2 className="font-extrabold">{name}</h2>
      {/* the result the app will get */}
      <pre className="text-sm" data-testid={`result-${name}`}>{JSON.stringify(report.result)}</pre>
      <ol className="text-sm list-decimal pl-6">
        {/* what was shown and what was answered */}
        {report.answers.map((a, i) => (
          <li key={i}>
            {a.level}: shown {a.shown}, answered {a.given} {a.shown === a.given ? '✓' : '✗'}
          </li>
        ))}
      </ol>
    </div>
  );
}

// The page itself: home, ruler check, right eye, left eye.
function TestPage() {
  const [view, setView] = useState('home');  // which screen is open
  const [lang, setLang] = useState('en');  // language
  const [reports, setReports] = useState({});  // results for each eye

  // Saves the result of one eye, then opens the next screen.
  function finish(eye, next) {
    return (result, answers) => {
      setReports((old) => ({ ...old, [eye]: { result, answers } }));
      setView(next);
    };
  }

  return (
    <main className="mx-auto w-full max-w-md min-h-dvh bg-slate-50 flex flex-col">
      {/* home screen */}
      {view === 'home' && (
        <div className="p-5 flex flex-col gap-4">
          <h1 className="text-2xl font-extrabold">Vision test: team test page</h1>
          <button type="button" className={BUTTON} onClick={() => { setReports({}); setView('right'); }}>
            Test both eyes
          </button>
          <button type="button" className={BUTTON} onClick={() => setView('ruler')}>Ruler check</button>
          <button type="button" className={BUTTON} onClick={() => setLang(lang === 'en' ? 'ne' : 'en')}>
            {lang === 'en' ? 'नेपाली' : 'English'}
          </button>
          {reports.right && <EyeReport name="right" report={reports.right} />}
          {reports.left && <EyeReport name="left" report={reports.left} />}
        </div>
      )}
      {/* ruler check */}
      {view === 'ruler' && <RulerCheck onBack={() => setView('home')} />}
      {/* key makes React start fresh for the second eye */}
      {view === 'right' && <TurningE key="right" eye="right" lang={lang} onDone={finish('right', 'left')} />}
      {view === 'left' && <TurningE key="left" eye="left" lang={lang} onDone={finish('left', 'home')} />}
    </main>
  );
}

// Puts the page on the screen.
createRoot(document.getElementById('root')).render(<TestPage />);
