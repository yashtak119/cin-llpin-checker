import { useId, useState } from 'react';
import { COMPANY_TYPES } from '../data/companyTypes.js';
import { STATE_CODES } from '../data/stateCodes.js';
import { parseCIN } from '../engine/index.js';
import { EXAMPLE_CIN } from '../sample.js';
import Anatomy from './Anatomy.jsx';
import Icon from './Icon.jsx';

const example = parseCIN(EXAMPLE_CIN);
const states = Object.entries(STATE_CODES).sort(([, a], [, b]) => a.state.localeCompare(b.state));

/**
 * Opens and closes a list of codes. We do not use <details>: with a closed one
 * on the page, Chrome took 14 seconds to delete a 12,000-line list from the
 * text box. Leaving closed content out of the page avoids that.
 */
function Reference({ title, children }) {
  const [isOpen, setIsOpen] = useState(false);
  const id = useId();
  return (
    <div className="reference">
      <h3>
        <button type="button" aria-expanded={isOpen} aria-controls={isOpen ? id : undefined} onClick={() => setIsOpen((v) => !v)}>
          {title}
          <Icon name="down" />
        </button>
      </h3>
      {isOpen && <div id={id}>{children}</div>}
    </div>
  );
}

/** How to read the numbers, and every code we accept. */
export default function Guide({ showExample }) {
  return (
    <section className="guide" aria-labelledby="guide-title">
      <h2 id="guide-title">{showExample ? 'How to read a CIN' : 'The codes in a CIN'}</h2>
      {showExample && (
        <>
          <p>Every Indian company has a 21-character Corporate Identity Number. This one belongs to Reliance Industries.</p>
          <div className="panel example">
            <Anatomy result={example} />
          </div>
          <p>
            An LLP has an LLPIN instead, such as <span className="number">AAA-1234</span>. It is three letters and four
            digits given in order, so it says nothing about the state, the year or the partners.
          </p>
        </>
      )}
      <div className="panel references" id="codes">
        <Reference title={`All ${states.length} state codes`}>
          <p>The code names the registrar’s office, so some states have more than one.</p>
          <dl className="codes">
            {states.map(([code, { state, note }]) => (
              <div key={code}>
                <dt className="number">{code}</dt>
                <dd>{state}{note && <small>{note}</small>}</dd>
              </div>
            ))}
          </dl>
        </Reference>
        <Reference title={`All ${Object.keys(COMPANY_TYPES).length} company types`}>
          <dl className="codes is-wide">
            {Object.entries(COMPANY_TYPES).map(([code, { name, detail }]) => (
              <div key={code}>
                <dt className="number">{code}</dt>
                <dd>{name}<small>{detail}</small></dd>
              </div>
            ))}
          </dl>
        </Reference>
      </div>
    </section>
  );
}
