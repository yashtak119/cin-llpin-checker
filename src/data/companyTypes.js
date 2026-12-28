/**
 * Characters 13-15 of a CIN. Sources: docs/RESEARCH.md, section 4.
 *
 * Eleven codes come from Circular 12/2000. OPC was added with the Companies
 * Act, 2013. `isPrivate` is only used to spot unusual combinations.
 */
const t = (name, detail, isPrivate = false) => ({ name, detail, isPrivate });

export const COMPANY_TYPES = {
  PTC: t('Private limited company', 'Includes farmer producer companies, which have no code of their own.', true),
  PLC: t('Public limited company', 'A public company that is not government or foreign owned.'),
  OPC: t('One person company', 'A private company with a single member.', true),
  GOI: t('Government company (Central)', 'Owned by the Government of India.'),
  SGC: t('Government company (State)', 'Owned by a State Government.'),
  NPL: t('Not-for-profit company', 'Licensed under Section 8 (Section 25 before 2013).'),
  FTC: t('Private company, foreign owned', 'Set up in India as a private company with a foreign parent.', true),
  FLC: t('Public company, foreign owned', 'Set up in India as a public company with a foreign parent.'),
  GAP: t('Public company limited by guarantee', 'Members guarantee an amount if the company closes.'),
  GAT: t('Private company limited by guarantee', 'Members guarantee an amount if the company closes.', true),
  ULL: t('Public company, unlimited liability', 'Members have no limit on what they may owe.'),
  ULT: t('Private company, unlimited liability', 'Members have no limit on what they may owe.', true),
};
