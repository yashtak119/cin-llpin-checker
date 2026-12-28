import { useDeferredValue, useMemo, useRef } from 'react';
import { countEntries } from '../engine/index.js';
import Icon from './Icon.jsx';
import { number, plural } from './words.js';

const PLACEHOLDER = 'L17110MH1973PLC019786\nU72900KA2010PTC086596\nAAA-1234';

/** Says what is happening: waiting, checking, nothing to check, or done. */
function getStatus({ text, output, isEmptyAttempt, isChecking }) {
  if (isChecking) return { kind: 'busy', message: 'Checking your list…' };
  if (output) {
    const { total, valid, invalid } = output.summary;
    if (!invalid) return { kind: 'good', icon: 'valid', message: total === 1 ? 'Valid.' : `All ${number(total)} valid.` };
    if (total === 1) return { kind: 'bad', icon: 'invalid', message: 'Not valid.' };
    return { kind: 'mixed', icon: 'invalid', message: `${number(valid)} valid, ${number(invalid)} not valid.` };
  }
  if (isEmptyAttempt) return { kind: 'bad', icon: 'info', message: 'Paste a CIN or LLPIN above to get started.' };
  if (text.trim()) return { kind: 'idle', icon: 'info', message: 'Ready to check.' };
  return { kind: 'idle', icon: 'lock', message: 'Checked on your device. Nothing you paste is sent anywhere.' };
}

export default function InputPanel({
  inputRef, text, output, isEmptyAttempt, isChecking, onType, onPaste, onCheck, onClear, onSample, onSeeResults,
}) {
  const wasPasted = useRef(false);
  // Counting a long list must not slow down typing, so it may follow a moment later.
  const countedText = useDeferredValue(text);
  const count = useMemo(() => countEntries(countedText), [countedText]);
  const status = getStatus({ text, output, isEmptyAttempt, isChecking });

  return (
    <form
      className="panel sheet"
      onSubmit={(event) => {
        event.preventDefault();
        onCheck();
      }}
    >
      <div className="sheet-head">
        <label htmlFor="numbers">CINs and LLPINs, one per line</label>
        <p className={`count ${count ? 'has-some' : ''}`}><strong>{number(count)}</strong> {plural(count, 'number')}</p>
      </div>
      <textarea
        id="numbers"
        ref={inputRef}
        value={text}
        placeholder={PLACEHOLDER}
        spellCheck={false}
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect="off"
        aria-describedby="status"
        aria-invalid={isEmptyAttempt || undefined}
        onPaste={() => {
          wasPasted.current = true;
        }}
        onChange={(event) => {
          const { value } = event.target;
          if (wasPasted.current) onPaste(value);
          else onType(value);
          wasPasted.current = false;
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            onCheck();
          }
        }}
      />
      <div className="sheet-foot">
        <p id="status" className={`status is-${status.kind}`} role="status">
          {status.kind === 'busy' ? <span className="spinner" aria-hidden="true" /> : <Icon name={status.icon} />}
          <span>
            {status.message}
            {output && !isChecking && (
              <>
                {' '}
                <button type="button" className="text-button" onClick={onSeeResults}>See results</button>
              </>
            )}
          </span>
        </p>
        <div className="actions">
          {text ? (
            <button type="button" className="button quiet" onClick={onClear}>Clear</button>
          ) : (
            <button type="button" className="button quiet" onClick={onSample}>Try a sample</button>
          )}
          <button type="submit" className="button primary">Check numbers</button>
        </div>
      </div>
    </form>
  );
}
