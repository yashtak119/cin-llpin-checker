/** Pasted text can be any length, so a very long part is cut short on screen. */
const MAX_BOXES = 8;

function Boxes({ text }) {
  const chars = [...(text || '?')];
  const shown = chars.length > MAX_BOXES ? [...chars.slice(0, MAX_BOXES - 1), '…'] : chars;
  return (
    <span className="boxes">
      <span className="visually-hidden">{shown.join('')}</span>
      {shown.map((char, i) => (
        <span key={i} className="box" aria-hidden="true">{char}</span>
      ))}
    </span>
  );
}

const place = (from, length) => (length > 1 ? `Characters ${from} to ${from + length - 1}` : `Character ${from}`);

/**
 * The number cut into its parts, one box per character as on a government form.
 * A wrong part is red. The full reason is in the list of problems above it.
 */
export default function Anatomy({ result }) {
  if (!result.parts.length) return null;
  const isSingle = result.parts.length === 1;
  let at = 1;
  return (
    <ol className={`anatomy ${isSingle ? 'is-single' : ''}`}>
      {result.parts.map((part) => {
        const from = at;
        at += part.text.length;
        return (
          <li key={part.key} className={`part ${part.ok ? '' : 'is-wrong'}`}>
            <Boxes text={part.text} />
            <span className="part-body">
              <span className="part-label">{part.label}</span>
              <span className="part-meaning">{part.ok ? part.meaning : 'Not valid'}</span>
              {!isSingle && part.text && <span className="part-place">{place(from, part.text.length)}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
