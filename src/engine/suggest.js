/**
 * Finds a likely correction when letters and digits that look alike were
 * swapped (O and 0, I and 1, S and 5...). The result is only offered to the
 * user. The number they pasted stays invalid.
 */
const TO_DIGIT = { O: '0', Q: '0', D: '0', I: '1', L: '1', Z: '2', S: '5', G: '6', B: '8' };
const TO_LETTER = { 0: 'O', 1: 'I', 2: 'Z', 5: 'S', 6: 'G', 8: 'B' };

/**
 * @param {string} text  the cleaned number
 * @param {string} shape same length as text: "A" = letter expected, "9" = digit
 */
export function swapLookAlikes(text, shape) {
  if (text.length !== shape.length) return null;
  let out = '';
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    const wantsDigit = shape[i] === '9';
    const fits = wantsDigit ? /[0-9]/.test(c) : /[A-Z]/.test(c);
    if (fits) out += c;
    else {
      const swap = (wantsDigit ? TO_DIGIT : TO_LETTER)[c];
      if (!swap) return null;
      out += swap;
    }
  }
  return out === text ? null : out;
}
