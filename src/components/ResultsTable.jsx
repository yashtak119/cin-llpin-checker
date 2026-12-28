import { Fragment } from 'react';
import { displayValue } from '../export/formatResults.js';
import Icon from './Icon.jsx';
import NumberText from './NumberText.jsx';
import { Badge, Details, Notes, Problems, useOpen } from './ResultPieces.jsx';

const COLUMNS = [
  { key: 'line', label: 'Line' },
  { key: 'normalizedInput', label: 'Number' },
  { key: 'isValid', label: 'Result' },
  { key: 'entityType', label: 'Company or LLP' },
  { key: 'listingStatus', label: 'Listing' },
  { key: 'state', label: 'State' },
  { key: 'incorporationYear', label: 'Year' },
  { key: 'companyType', label: 'Company type' },
];

function ValidCells({ result }) {
  if (result.entityType === 'LLP') {
    return (
      <>
        <td>LLP</td>
        <td colSpan={4} className="muted">An LLPIN is only a serial number. It holds no listing, state, year or type.</td>
      </>
    );
  }
  return (
    <>
      <td>Company</td>
      {['listingStatus', 'state', 'incorporationYear', 'companyType'].map((field) => (
        <td key={field}>{displayValue(result, field)}</td>
      ))}
    </>
  );
}

function Row({ result, onUseSuggestion }) {
  const [isOpen, toggle] = useOpen();
  const hasDetails = result.parts.length > 0;
  return (
    <Fragment>
      <tr className={`${result.isValid ? '' : 'is-invalid'} ${isOpen ? 'is-open' : ''}`}>
        <td className="line">{result.line}</td>
        <td>
          <NumberText result={result} />
          <Notes notes={result.notes} />
        </td>
        <td><Badge isValid={result.isValid} /></td>
        {result.isValid ? (
          <ValidCells result={result} />
        ) : (
          <td colSpan={5}><Problems result={result} onUseSuggestion={onUseSuggestion} /></td>
        )}
        <td className="toggle-cell">
          {hasDetails && (
            <button type="button" className="toggle" aria-expanded={isOpen} aria-label={`Details for ${result.normalizedInput}`} onClick={toggle}>
              <Icon name="down" />
            </button>
          )}
        </td>
      </tr>
      {isOpen && (
        <tr className="details-row">
          <td colSpan={9}><Details result={result} /></td>
        </tr>
      )}
    </Fragment>
  );
}

export default function ResultsTable({ results, sort, onSort, onUseSuggestion }) {
  return (
    <div className="panel table-frame">
      <table>
        <thead>
          <tr>
            {COLUMNS.map(({ key, label }) => {
              const direction = sort.key === key ? sort.direction : null;
              return (
                <th key={key} scope="col" aria-sort={direction ?? undefined}>
                  <button type="button" onClick={() => onSort(key)}>
                    {label}
                    <span className={`sort-mark ${direction ?? ''}`} aria-hidden="true" />
                  </button>
                </th>
              );
            })}
            <th scope="col"><span className="visually-hidden">Details</span></th>
          </tr>
        </thead>
        <tbody>
          {results.map((r) => <Row key={`${r.id}-${r.normalizedInput}`} result={r} onUseSuggestion={onUseSuggestion} />)}
        </tbody>
      </table>
    </div>
  );
}
