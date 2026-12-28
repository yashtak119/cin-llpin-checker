import { useRef, useState } from 'react';
import InputPanel from './components/InputPanel.jsx';
import Results from './components/Results.jsx';
import Guide from './components/Guide.jsx';
import { useChecker } from './useChecker.js';

export default function App() {
  const { text, output, isEmptyAttempt, isChecking, type, paste, check, clear, loadSample, applySuggestion } = useChecker();
  const [checkCount, setCheckCount] = useState(0);
  const inputRef = useRef(null);
  const resultsRef = useRef(null);

  const goToResults = () => {
    // Wait for the results to be on the page before moving to them.
    requestAnimationFrame(() => {
      resultsRef.current?.focus({ preventScroll: true });
      resultsRef.current?.scrollIntoView({ block: 'start' });
    });
  };

  const startCheck = () => {
    setCheckCount((n) => n + 1);
    check((found) => {
      if (found) goToResults();
      else inputRef.current?.focus();
    });
  };

  return (
    <>
      <a className="skip-link" href="#numbers">Skip to the checker</a>
      <header className="band">
        <div className="wrap">
          <div className="bar">
            <p className="site-name">
              <img src="./favicon.svg" alt="" width="28" height="28" />
              CIN &amp; LLPIN Checker
            </p>
            <a href="#codes">Code lists</a>
          </div>
          <h1>Check a CIN or LLPIN</h1>
          <p className="intro">
            Paste one number or a whole list. See if each one is written correctly, what is wrong if it isn’t, and what it
            says about the company.
          </p>
        </div>
      </header>

      <main className="wrap">
        <InputPanel
          inputRef={inputRef}
          text={text}
          output={output}
          isEmptyAttempt={isEmptyAttempt}
          isChecking={isChecking}
          onType={type}
          onPaste={paste}
          onCheck={startCheck}
          onClear={() => {
            clear();
            inputRef.current?.focus();
          }}
          onSample={loadSample}
          onSeeResults={goToResults}
        />
        {output && (
          <Results key={checkCount} sectionRef={resultsRef} output={output} isChecking={isChecking} onUseSuggestion={applySuggestion} />
        )}
        <Guide showExample={!output} />
      </main>

      <footer className="wrap footer">
        <p>A take-home project made for FileSure. This is not an official FileSure page.</p>
      </footer>
    </>
  );
}
