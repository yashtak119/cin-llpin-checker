import { shorten } from './words.js';

/** The number as text, with any wrong part underlined. */
export default function NumberText({ result }) {
  const canMark = !result.isValid && result.parts.length > 0;
  return (
    <span className="number">
      {canMark
        ? result.parts.map((p) => (p.ok ? <span key={p.key}>{p.text}</span> : <mark key={p.key}>{p.text || '?'}</mark>))
        : shorten(result.identifierType === 'UNRECOGNIZED' ? result.input : result.normalizedInput, 40)}
    </span>
  );
}
