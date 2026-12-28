import { useMemo, useState } from 'react';
import { MAX_LINES } from '../engine/index.js';
import { downloadCSV, toClipboardTable } from '../export/formatResults.js';
import { useMediaQuery } from '../useMediaQuery.js';
import ResultCards from './ResultCards.jsx';
import ResultsTable from './ResultsTable.jsx';
import SingleResult from './SingleResult.jsx';
import { useCopy } from './useCopy.js';
import { number, plural } from './words.js';

const PAGE_SIZE = 100;

const FILTERS = [
  { key: 'total', label: 'All', test: () => true },
  { key: 'valid', label: 'Valid', test: (r) => r.isValid },
  { key: 'invalid', label: 'Not valid', test: (r) => !r.isValid },
  { key: 'companies', label: 'Companies', test: (r) => r.isValid && r.entityType === 'Company' },
  { key: 'llps', label: 'LLPs', test: (r) => r.isValid && r.entityType === 'LLP' },
  { key: 'duplicates', label: 'Repeated', test: (r) => r.isDuplicate },
];

/** Empty values always go last, whichever way the column is sorted. */
function sortResults(results, { key, direction }) {
  if (key === 'line' && direction === 'ascending') return results;
  const sign = direction === 'ascending' ? 1 : -1;
  return [...results].sort((a, b) => {
    const x = a[key];
    const y = b[key];
    if (x === null || y === null) return (x === null) - (y === null);
    const order = typeof x === 'string' ? x.localeCompare(y) : x - y;
    return order * sign || a.id - b.id;
  });
}

export default function Results({ sectionRef, output, isChecking, onUseSuggestion }) {
  const { results, summary, skippedLines } = output;
  const [filterKey, setFilterKey] = useState('total');
  const [sort, setSort] = useState({ key: 'line', direction: 'ascending' });
  const [shown, setShown] = useState(PAGE_SIZE);
  const isWide = useMediaQuery('(min-width: 1080px)');
  const { label: copyLabel, copy } = useCopy('Copy for Excel');

  // A filter can run out of matches after an edit. Fall back to all results.
  const filter = summary[filterKey] ? FILTERS.find((f) => f.key === filterKey) : FILTERS[0];
  const visible = useMemo(() => sortResults(results.filter(filter.test), sort), [results, filter, sort]);
  const page = visible.slice(0, shown);

  const changeSort = (key) =>
    setSort((now) => ({ key, direction: now.key === key && now.direction === 'ascending' ? 'descending' : 'ascending' }));

  return (
    <section className="results" ref={sectionRef} tabIndex={-1} aria-labelledby="results-title" aria-busy={isChecking}>
      <div className="results-head">
        <h2 id="results-title">
          {results.length === 1 ? 'Result' : `${number(summary.total)} numbers checked`}
        </h2>
        <div className="actions">
          <button type="button" className="button quiet" onClick={() => copy(toClipboardTable(visible))}>{copyLabel}</button>
          <button type="button" className="button quiet" onClick={() => downloadCSV(visible)}>Download CSV</button>
        </div>
      </div>
      <p className="scope">
        Valid means the number is written correctly. It does not prove that the company exists or is active today. To
        confirm that, look it up on FileSure or MCA.
      </p>
      {skippedLines > 0 && (
        <p className="warning" role="alert">
          Only the first {number(MAX_LINES)} lines were checked. {number(skippedLines)} more {plural(skippedLines, 'line')}{' '}
          {skippedLines === 1 ? 'was' : 'were'} left out. Paste them separately.
        </p>
      )}

      {results.length === 1 ? (
        <SingleResult result={results[0]} onUseSuggestion={onUseSuggestion} />
      ) : (
        <>
          <div className="filters" role="group" aria-label="Show">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`filter filter-${f.key}`}
                aria-pressed={f === filter}
                disabled={summary[f.key] === 0}
                onClick={() => {
                  setFilterKey(f.key);
                  setShown(PAGE_SIZE);
                }}
              >
                <span className="filter-label">{f.label}</span> <strong>{number(summary[f.key])}</strong>
              </button>
            ))}
          </div>
          {isWide ? (
            <ResultsTable results={page} sort={sort} onSort={changeSort} onUseSuggestion={onUseSuggestion} />
          ) : (
            <ResultCards results={page} onUseSuggestion={onUseSuggestion} />
          )}
          {visible.length > shown && (
            <div className="more">
              <p>Showing {number(shown)} of {number(visible.length)}</p>
              <button type="button" className="button quiet" onClick={() => setShown((n) => n + PAGE_SIZE)}>
                Show {Math.min(PAGE_SIZE, visible.length - shown)} more
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
