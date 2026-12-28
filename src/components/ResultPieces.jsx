import { useState } from 'react';
import { toSentence } from '../export/formatResults.js';
import Anatomy from './Anatomy.jsx';
import Icon from './Icon.jsx';
import { useCopy } from './useCopy.js';

/** FileSure sends /company/<anything>/<CIN or LLPIN> to the right company page. */
const fileSurePage = (id) => `https://www.filesure.in/company/company/${id}`;

export function Badge({ isValid }) {
  return (
    <span className={`badge ${isValid ? 'is-valid' : 'is-invalid'}`}>
      <Icon name={isValid ? 'valid' : 'invalid'} />
      {isValid ? 'Valid' : 'Not valid'}
    </span>
  );
}

export function Problems({ result, onUseSuggestion }) {
  return (
    <div className="problems">
      {result.errors.map((message) => (
        <p key={message}>{message}</p>
      ))}
      {result.suggestion && (
        <p className="suggestion">
          Did you mean <span className="number">{result.suggestion}</span>?{' '}
          <button type="button" className="text-button" onClick={() => onUseSuggestion(result)}>Use this number</button>
        </p>
      )}
    </div>
  );
}

export function Notes({ notes }) {
  if (!notes.length) return null;
  return <p className="notes">{notes.join(' ')}</p>;
}

export function Details({ result }) {
  const { label, copy } = useCopy('Copy as text');
  return (
    <div className="details">
      <Anatomy result={result} />
      <div className="details-actions">
        {result.isValid && (
          <a className="button quiet" href={fileSurePage(result.normalizedInput)} target="_blank" rel="noreferrer">
            Look it up on FileSure
          </a>
        )}
        <button type="button" className="button quiet" onClick={() => copy(toSentence(result))}>{label}</button>
      </div>
    </div>
  );
}

/** Remembers whether one result is open. */
export function useOpen(initial = false) {
  const [isOpen, setIsOpen] = useState(initial);
  return [isOpen, () => setIsOpen((v) => !v)];
}
