import { displayValue } from '../export/formatResults.js';
import NumberText from './NumberText.jsx';
import { Badge, Details, Notes, Problems, useOpen } from './ResultPieces.jsx';

const FIELDS = [
  ['entityType', 'Company or LLP'],
  ['listingStatus', 'Listing'],
  ['state', 'State'],
  ['incorporationYear', 'Year of incorporation'],
  ['companyType', 'Company type'],
];

function Facts({ result }) {
  if (result.entityType === 'LLP') {
    return <p className="card-text">LLP. An LLPIN is only a serial number, so it holds no listing, state, year or type.</p>;
  }
  return (
    <dl className="facts">
      {FIELDS.map(([field, label]) => (
        <div key={field}>
          <dt>{label}</dt>
          <dd>{displayValue(result, field)}</dd>
        </div>
      ))}
    </dl>
  );
}

function Card({ result, onUseSuggestion }) {
  const [isOpen, toggle] = useOpen();
  return (
    <li className={`card ${result.isValid ? '' : 'is-invalid'}`}>
      <div className="card-head">
        <NumberText result={result} />
        <Badge isValid={result.isValid} />
      </div>
      {result.isValid ? <Facts result={result} /> : <Problems result={result} onUseSuggestion={onUseSuggestion} />}
      <Notes notes={result.notes} />
      {result.parts.length > 0 && (
        <button type="button" className="text-button card-toggle" aria-expanded={isOpen} onClick={toggle}>
          {isOpen ? 'Hide each part' : 'Show each part'}
        </button>
      )}
      {isOpen && <Details result={result} />}
    </li>
  );
}

/** The phone layout: one result under another instead of a wide table. */
export default function ResultCards({ results, onUseSuggestion }) {
  return (
    <ul className="cards">
      {results.map((r) => <Card key={`${r.id}-${r.normalizedInput}`} result={r} onUseSuggestion={onUseSuggestion} />)}
    </ul>
  );
}
