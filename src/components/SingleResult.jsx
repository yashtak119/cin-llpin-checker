import NumberText from './NumberText.jsx';
import { Badge, Details, Notes, Problems } from './ResultPieces.jsx';

function headline(result) {
  if (result.entityType === 'LLP') return 'A limited liability partnership (LLP)';
  const type = result.companyType.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
  return `${result.listingStatus} ${type}, registered in ${result.state} in ${result.incorporationYear}`;
}

/** One number gets the whole width, opened up, instead of a one-row table. */
export default function SingleResult({ result, onUseSuggestion }) {
  return (
    <div className={`panel single ${result.isValid ? '' : 'is-invalid'}`}>
      <Badge isValid={result.isValid} />
      {result.isValid ? (
        <p className="headline">{headline(result)}</p>
      ) : (
        <>
          {!result.parts.length && <p className="headline"><NumberText result={result} /></p>}
          <Problems result={result} onUseSuggestion={onUseSuggestion} />
        </>
      )}
      {result.isValid && result.entityType === 'LLP' && (
        <p>An LLPIN is only a serial number. It holds no listing, state, year or company type.</p>
      )}
      <Notes notes={result.notes} />
      <Details result={result} />
    </div>
  );
}
