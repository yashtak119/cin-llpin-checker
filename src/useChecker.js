import { useEffect, useRef, useState } from 'react';
import { validateBulkInput } from './engine/index.js';
import { SAMPLE_LIST } from './sample.js';

const RECHECK_DELAY = 300;

/** Longer text takes long enough to notice, so the page shows that it is working. */
const LARGE_TEXT = 50000;
const PAINT_DELAY = 40;

/**
 * Holds the pasted text and its results.
 *
 * Pasting checks straight away. Typing waits for the button, so a half-typed
 * number is not called wrong. Once there are results, they follow every edit,
 * so the page never shows results for text that has since changed.
 */
export function useChecker() {
  const [text, setText] = useState('');
  const [output, setOutput] = useState(null);
  const [isEmptyAttempt, setIsEmptyAttempt] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const run = (value) => {
    clearTimeout(timer.current);
    const next = validateBulkInput(value);
    setOutput(next.summary.total ? next : null);
    return next.summary.total > 0;
  };

  /** Large text is checked just after the "Checking" message is on screen. */
  const start = (value, onDone) => {
    clearTimeout(timer.current);
    if (value.length < LARGE_TEXT) {
      const found = run(value);
      onDone?.(found);
      return;
    }
    setIsChecking(true);
    timer.current = setTimeout(() => {
      const found = run(value);
      setIsChecking(false);
      onDone?.(found);
    }, PAINT_DELAY);
  };

  const update = (value) => {
    setText(value);
    setIsEmptyAttempt(false);
    setIsChecking(false);
    clearTimeout(timer.current);
  };

  const type = (value) => {
    update(value);
    if (!output) return;
    if (!value.trim()) setOutput(null);
    else timer.current = setTimeout(() => run(value), RECHECK_DELAY);
  };

  const replaceAndRun = (value) => {
    update(value);
    start(value);
  };

  const check = (onDone) =>
    start(text, (found) => {
      setIsEmptyAttempt(!found);
      onDone(found);
    });

  /** Puts a suggested number in place of the one on that line. */
  const applySuggestion = (result) => {
    const lines = text.split(/\r\n|\r|\n/);
    const at = result.line - 1;
    lines[at] = lines[at].includes(result.input)
      ? lines[at].replace(result.input, () => result.suggestion)
      : result.suggestion;
    replaceAndRun(lines.join('\n'));
  };

  return {
    text,
    output,
    isEmptyAttempt,
    isChecking,
    type,
    paste: replaceAndRun,
    check,
    clear: () => {
      update('');
      setOutput(null);
    },
    loadSample: () => replaceAndRun(SAMPLE_LIST),
    applySuggestion,
  };
}
