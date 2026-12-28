const NOT_IN_LLPIN = 'Not part of an LLPIN';

/** What the page shows for a field: a value, or why there isn't one. */
export function displayValue(result, field) {
  if (result[field] !== null) return String(result[field]);
  return result.isValid && result.entityType === 'LLP' ? NOT_IN_LLPIN : '';
}

const COLUMNS = [
  ['Line', (r) => r.line],
  ['Pasted as', (r) => r.input],
  ['Number', (r) => r.normalizedInput],
  ['Result', (r) => (r.isValid ? 'Valid format' : 'Not valid')],
  ['Company or LLP', (r) => (r.isValid ? r.entityType : '')],
  ['Listing', (r) => displayValue(r, 'listingStatus')],
  ['State', (r) => displayValue(r, 'state')],
  ['Year of incorporation', (r) => displayValue(r, 'incorporationYear')],
  ['Company type', (r) => displayValue(r, 'companyType')],
  ['What is wrong', (r) => r.errors.join(' ')],
  ['Suggested correction', (r) => r.suggestion ?? ''],
  ['Notes', (r) => r.notes.join(' ')],
];

/** A cell starting with = + - @ can run as a formula in Excel, so we defuse it. */
const safeCell = (value) => {
  const text = String(value);
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
};

const toRows = (results) => [COLUMNS.map(([name]) => name), ...results.map((r) => COLUMNS.map(([, get]) => safeCell(get(r))))];

export const toCSV = (results) =>
  `\uFEFF${toRows(results)
    .map((row) => row.map((cell) => (/[",\r\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell)).join(','))
    .join('\r\n')}`;

/** Tab-separated, so it lands in separate cells when pasted into Excel or Sheets. */
export const toClipboardTable = (results) =>
  toRows(results)
    .map((row) => row.map((cell) => cell.replace(/[\t\r\n]+/g, ' ')).join('\t'))
    .join('\n');

/** One plain sentence, for the copy button on a single result. */
export function toSentence(result) {
  const { normalizedInput: number } = result;
  if (!result.isValid) return `${number}: not valid. ${result.errors.join(' ')}`;
  if (result.entityType === 'LLP') return `${number}: valid LLPIN format. LLP.`;
  return `${number}: valid CIN format. ${result.listingStatus}, ${result.companyType}, ${result.state}, incorporated ${result.incorporationYear}.`;
}

export function downloadCSV(results) {
  const url = URL.createObjectURL(new Blob([toCSV(results)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'cin-checker-results.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
