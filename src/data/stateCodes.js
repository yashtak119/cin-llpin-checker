/**
 * Characters 7-8 of a CIN.
 *
 * These letters name a Registrar of Companies (RoC) office, so one state can
 * have more than one code. Sources and confidence: docs/RESEARCH.md, section 3.
 *
 * source: "circular" = Department of Company Affairs Circular 12/2000
 *         "mca"      = an MCA notice
 *         "observed" = seen in the CINs of real companies
 *         "secondary"= stated by a non-government page only
 */
const s = (state, source = 'circular', note = null) => ({ state, source, note });

export const STATE_CODES = {
  AN: s('Andaman and Nicobar Islands'),
  AP: s('Andhra Pradesh'),
  AR: s('Arunachal Pradesh'),
  AS: s('Assam'),
  BR: s('Bihar'),
  CH: s('Chandigarh'),
  CT: s('Chhattisgarh'),
  DC: s('Delhi', 'observed', 'RoC Delhi-II, opened February 2026'),
  DD: s('Daman and Diu'),
  DL: s('Delhi'),
  DN: s('Dadra and Nagar Haveli'),
  GA: s('Goa'),
  GJ: s('Gujarat'),
  HP: s('Himachal Pradesh'),
  HR: s('Haryana'),
  JH: s('Jharkhand'),
  JK: s('Jammu and Kashmir'),
  KA: s('Karnataka'),
  KL: s('Kerala'),
  LD: s('Lakshadweep'),
  LH: s('Ladakh', 'observed'),
  ME: s('Maharashtra', 'secondary', 'RoC Nagpur, opened February 2026'),
  MH: s('Maharashtra'),
  ML: s('Meghalaya'),
  MN: s('Manipur'),
  MP: s('Madhya Pradesh'),
  MR: s('Maharashtra', 'observed', 'RoC Mumbai-II, opened February 2026'),
  MZ: s('Mizoram'),
  NL: s('Nagaland'),
  OD: s('Odisha', 'secondary', 'newer code; older companies have OR'),
  OR: s('Odisha', 'circular', 'older code; newer companies have OD'),
  PB: s('Punjab'),
  PN: s('Maharashtra', 'observed', 'RoC Pune'),
  PY: s('Puducherry'),
  RJ: s('Rajasthan'),
  SK: s('Sikkim'),
  TG: s('Telangana', 'mca', 'TS is also used'),
  TN: s('Tamil Nadu'),
  TR: s('Tripura'),
  TS: s('Telangana', 'observed', 'TG is also used'),
  TZ: s('Tamil Nadu', 'observed', 'RoC Coimbatore'),
  UP: s('Uttar Pradesh'),
  UR: s('Uttarakhand', 'circular', 'older code; newer companies have UT'),
  UT: s('Uttarakhand', 'secondary', 'newer code; older companies have UR'),
  UW: s('Uttar Pradesh', 'observed', 'RoC Uttar Pradesh-II, opened February 2026'),
  WB: s('West Bengal'),
  WR: s('West Bengal', 'observed', 'RoC Kolkata-II, opened February 2026'),
};

/** Codes used elsewhere (such as number plates) that people mix up with CIN codes. */
export const STATE_CODE_HINTS = {
  UK: 'Uttarakhand is UR or UT in a CIN.',
  CG: 'Chhattisgarh is CT in a CIN.',
  LA: 'Ladakh is LH in a CIN.',
};
