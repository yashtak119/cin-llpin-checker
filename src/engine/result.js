/**
 * Every line the engine reads becomes one object of this shape, valid or not.
 * Anything the number cannot tell us stays null; the page decides how to say so.
 */
export function createResult(fields) {
  return {
    input: '', // exactly what was pasted
    normalizedInput: '', // what we checked
    identifierType: 'UNRECOGNIZED', // CIN | LLPIN | UNRECOGNIZED
    entityType: null, // Company | LLP
    isValid: false,
    listingStatus: null, // Listed | Unlisted
    state: null,
    stateCode: null,
    incorporationYear: null,
    companyType: null,
    companyTypeCode: null,
    registrationNumber: null,
    industryCode: null,
    parts: [], // the number cut into pieces: { key, label, text, meaning, ok }
    errors: [], // sentences, in the order the parts appear
    errorCodes: [],
    notes: [], // things worth knowing about a number that is still valid
    suggestion: null, // a likely correction, never applied for the user
    ...fields,
  };
}
