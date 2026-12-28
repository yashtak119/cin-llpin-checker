/**
 * Removes formatting that never changes which number was meant: spaces,
 * bullets, list numbers, quotes, "CIN:" labels and different kinds of dash.
 * It never changes a letter or digit into a different one.
 */
const INVISIBLE = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g;
const DASHES = /[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/g;
const FULL_WIDTH = /[\uFF10-\uFF19\uFF21-\uFF3A\uFF41-\uFF5A]/g;
const LABEL = /^(?:CIN|LLPIN)(?:\s*(?:NO|NUMBER)\.?)?\s*[:=#\-\s]\s*(?=\S)/i;
const LIST_MARKER = /^(?:[\u2022\u2023\u25AA\u25CF\u00B7*>\-]+\s*|\(?\d{1,5}[.)]\s*)(?=[A-Za-z])/;

const OPENING = new Set('"\'\u2018\u2019\u201C\u201D([{< ');
const CLOSING = new Set('"\'\u2018\u2019\u201C\u201D)]}>.,;: ');

/**
 * Trims quotes, brackets and punctuation from both ends. This is a loop and
 * not a regular expression because the regular expression took minutes on a
 * line with hundreds of thousands of dots.
 */
function trimEnds(text) {
  let start = 0;
  let end = text.length;
  while (start < end && OPENING.has(text[start])) start += 1;
  while (end > start && CLOSING.has(text[end - 1])) end -= 1;
  return text.slice(start, end);
}

/** Upper-cases a-z only, so look-alike letters from other scripts are still caught. */
export const upperAscii = (text) => text.replace(/[a-z]/g, (c) => c.toUpperCase());

export function cleanText(raw) {
  let text = raw
    .replace(INVISIBLE, '')
    .replace(DASHES, '-')
    .replace(FULL_WIDTH, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/\s+/g, ' ')
    .trim();
  text = text.replace(LIST_MARKER, '').replace(LABEL, '');
  text = trimEnds(text);
  return upperAscii(text);
}
