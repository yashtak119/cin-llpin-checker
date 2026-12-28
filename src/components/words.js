const format = new Intl.NumberFormat('en-IN');
export const number = (n) => format.format(n);
export const plural = (n, word) => (n === 1 ? word : `${word}s`);

/** Pasted text can be any length. Long pieces are cut for display only. */
export const shorten = (text, max = 60) => (text.length > max ? `${text.slice(0, max)}…` : text);
