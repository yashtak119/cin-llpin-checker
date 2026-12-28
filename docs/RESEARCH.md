# CIN and LLPIN format research

Research date: 28 December 2026. This was written before any application code.

**What the checker can and cannot say.** It reads the number. It can say a number is well formed and what each part means. It cannot say the company exists, is active, or is listed today. Only MCA master data can.

Confidence labels:

- **Confirmed**: in the founding government circular or an MCA page
- **Observed**: seen in the CINs of real companies on public company-data sites
- **Secondary**: stated by one or more non-government pages only

## 1. CIN structure (21 characters)

Primary source: Department of Company Affairs Circular 12/2000, dated 25 October 2000 [S1]. It introduced the CIN for companies registered on or after 1 November 2000. We read a republished copy, not the original gazette or MCA file.

| Position | Length | Part | Allowed | Example |
|---|---|---|---|---|
| 1 | 1 | Listing status | `L` or `U` | L |
| 2-6 | 5 | Industry code (NIC) | digits | 17110 |
| 7-8 | 2 | State / registrar code | table in section 3 | MH |
| 9-12 | 4 | Year of incorporation | digits | 1973 |
| 13-15 | 3 | Company type | table in section 4 | PLC |
| 16-21 | 6 | Registration number | digits | 019786 |

- **No checksum.** The circular describes the last six characters as a sequential number and mentions no check digit. Do not add one.
- **`00000` is a real industry code.** The circular assigns it to diversified companies.
- **The industry code can be out of date.** The NIC list has been revised several times, so do not reject a CIN because its code is missing from the current list.

## 2. Listing flag

`L` = listed, `U` = unlisted. No third letter was found in any source.

`L` with a private type (`PTC`) looks contradictory, but Wikipedia's own example CIN is `L01631KA2010PTC096843` [S9]. Show a note, not an error.

## 3. State / registrar codes (47)

These two letters really identify the Registrar of Companies office, so one state can have several codes [S2].

### 3a. Original 35 codes: Confirmed [S1]

| Code | State / UT | Code | State / UT | Code | State / UT |
|---|---|---|---|---|---|
| AN | Andaman and Nicobar Islands | HP | Himachal Pradesh | NL | Nagaland |
| AP | Andhra Pradesh | HR | Haryana | OR | Odisha (older code) |
| AR | Arunachal Pradesh | JH | Jharkhand | PB | Punjab |
| AS | Assam | JK | Jammu and Kashmir | PY | Puducherry |
| BR | Bihar | KA | Karnataka | RJ | Rajasthan |
| CH | Chandigarh | KL | Kerala | SK | Sikkim |
| CT | Chhattisgarh | LD | Lakshadweep | TN | Tamil Nadu |
| DD | Daman and Diu | MH | Maharashtra | TR | Tripura |
| DL | Delhi | ML | Meghalaya | UP | Uttar Pradesh |
| DN | Dadra and Nagar Haveli | MN | Manipur | UR | Uttarakhand (older code) |
| GA | Goa | MP | Madhya Pradesh | WB | West Bengal |
| GJ | Gujarat | MZ | Mizoram | | |

### 3b. Later additions (12)

| Code | Meaning | Confidence | Evidence |
|---|---|---|---|
| TG | Telangana | Confirmed | MCA notice: CINs changed from AP to TG [S3] |
| TS | Telangana | Observed | U78300TS2026PTC226450, incorporated 25 Nov 2026 [S4] |
| OD | Odisha (newer) | Secondary | [S2] |
| UT | Uttarakhand (newer) | Secondary | [S2] |
| LH | Ladakh | Observed | U40102LH2009PTC003068 [S5] |
| PN | Maharashtra (RoC Pune) | Observed | U45201PN1891PLC000090 [S6] |
| TZ | Tamil Nadu (RoC Coimbatore) | Observed | U29308TZ2021PLC036747 [S7] |
| DC | Delhi (RoC Delhi-II, from 16 Feb 2026) | Observed | U46494DC2026PTC469662 [S8] |
| MR | Maharashtra (RoC Mumbai-II, from 16 Feb 2026) | Observed | U78100MR2026PTC479310 [S10] |
| UW | Uttar Pradesh (RoC UP-II, from 16 Feb 2026) | Observed | U10306UW2026PTC256874 [S11] |
| WR | West Bengal (RoC Kolkata-II, from 16 Feb 2026) | Observed | U29100WR2026PTC296990 [S12] |
| ME | Maharashtra (RoC Nagpur, from 16 Feb 2026) | Secondary | [S2]; no real CIN found yet |

### 3c. Look-alikes to reject with a helpful hint

`UK` (Uttarakhand is UR/UT), `CG` (Chhattisgarh is CT), `LA` (Ladakh is LH). These are used elsewhere, for example on vehicle plates, but were not found in any CIN source.

GST uses two-digit numbers (27 = Maharashtra). That is a different system.

### 3d. Telangana: sources disagree

One report says CINs moved from TS to TG in 2024 [S13]. Another says TS is the newer code [S2]. New companies were still receiving TS in November 2026 [S4]. **Accept both.**

## 4. Company type codes (12)

| Code | Show as | Circular wording (summarised) | Confidence |
|---|---|---|---|
| PTC | Private limited company | Private, Indian non-government | Confirmed [S1] |
| PLC | Public limited company | Public, Indian non-government | Confirmed [S1] |
| GOI | Government company (Central) | Union Government company | Confirmed [S1] |
| SGC | Government company (State) | State Government company | Confirmed [S1] |
| NPL | Not-for-profit company (Section 8) | Section 25 company (1956 Act) | Confirmed [S1] |
| FTC | Private company, foreign-owned | Private foreign company incorporated in India | Confirmed [S1] |
| FLC | Public company, foreign-owned | Public foreign company incorporated in India | Confirmed [S1] |
| ULL | Public company, unlimited liability | Same | Confirmed [S1] |
| ULT | Private company, unlimited liability | Same | Confirmed [S1] |
| GAP | Public company limited by guarantee | By guarantee, with share capital, public | Confirmed [S1] |
| GAT | Private company limited by guarantee | By guarantee, with share capital, private | Confirmed [S1] |
| OPC | One person company | Not in the circular; came with the 2013 Act | Secondary [S2, S14] |

### Common errors online

- **FLC is not "Financial Lease Company".** Several popular pages say so [S14, S15]. The circular says public limited foreign company incorporated in India.
- **GAP / GAT are not "General Association".** The circular says limited by guarantee.
- **Producer companies have no code of their own.** The law treats them as private companies [S16], and their CINs carry PTC, for example U01409AP2022PTC121413 [S17]. The checker cannot identify one from the number.

## 5. LLPIN structure

Three letters, a hyphen, four digits: `AAA-1234`. Seven characters without the hyphen.

- **Confirmed** by MCA's own 2012 list of LLPs, for example `AAA-7497` [S18].
- It encodes **nothing**: no state, year, type or listing status [S19, S20]. The page must say "Not part of an LLPIN" rather than leave blanks.
- No checksum was found.
- One page gives a 10-character pattern ending in `/LLP`. It conflicts with MCA's list and was ignored.

## 6. Other numbers people may paste

| Number | Shape | What to say |
|---|---|---|
| FCRN (foreign company) | F + 5 digits, e.g. F03117 [S21] | "This is a foreign company number, not a CIN" |
| DIN (director) | 8 digits [S20] | "This looks like a director number" |
| PAN | 10 characters [S20] | "This looks like a PAN" |
| FLLPIN (foreign LLP) | **Format not found** | Do not claim support |

## 7. Proposed rules

**Invalid**

1. Wrong length: state how many characters were found and how many are needed.
2. Wrong character in a part: name the part and position. Report every bad part, not only the first.
3. First letter not L or U.
4. State code not in the 47. Add a hint for UK, CG and LA.
5. Type code not in the 12.
6. Year in the future (from today's date), or before 1850. The oldest year in one register-based list is 1857 [S22]. 1850 is our cut-off, not an MCA rule.
7. Registration number `000000`. This is our inference: the number is sequential.

**Valid, with a note**

1. `L` with PTC or OPC.
2. OPC with a year before 2013: possibly a converted company.
3. Older codes (OR, UR): valid, older code.
4. Spaces or hyphens inside a CIN, or an LLPIN without its hyphen: accept and show what was cleaned.

**Never**

- Change a wrong character and pass the result. For O/0 or I/1 mix-ups, say "did you mean ...?" and keep it invalid.
- Say "verified", "registered" or "active".

## 8. Still open

| Question | How to settle it |
|---|---|
| Is ME in use? | Find a Nagpur company incorporated after 16 Feb 2026 on MCA |
| Did the merged UT of Dadra and Nagar Haveli and Daman and Diu get a new code? | Look up a recent Silvassa company on MCA |
| FLLPIN format | Look up a foreign LLP on MCA |
| OD and UT | Look up one recent company in each state |

## Sources

- S1 Circular 12/2000 (republished): https://taxmanagementindia.com/visitor/detail_circular.asp?ID=11108
- S2 FalconEbiz, CIN format and codes, updated 22 Nov 2026: https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html
- S3 MCA notice archive: https://www.mca.gov.in/MinistryV2/noticearchieve.html
- S4 https://www.falconebiz.com/company/SREEKARIX-PRIVATE-LIMITED-U78300TS2026PTC226450
- S5 https://www.zaubacorp.com/LADAKH-ECO-TECH-PRIVATE-LIMITED-U40102LH2009PTC003068
- S6 https://www.corpintel.io/incorporated-in/1891
- S7 https://www.registerkaro.in/company/cie-hosur-limited-U29308TZ2021PLC036747
- S8 https://www.falconebiz.com/company/LECREC-PRIVATE-LIMITED-U46494DC2026PTC469662
- S9 https://en.wikipedia.org/wiki/Corporate_Identification_Number
- S10 https://www.trust.fundraksha.com/company/vinsuda-private-limited-u78100mr2026ptc479310
- S11 https://vaidamconsultancy.in/company/
- S12 https://tracxn.com/d/legal-entities/india/newerax-private-limited/__4mwlmjNSfl0rULtkN_FfoWSpW5II2v91Wqp9ZwnQzqk
- S13 https://taxscan.in/mca-portal-update-telangana-govt-orders-update-of-corporate-identification-numbers-from-ts-to-tg-uploaded/403048
- S14 https://www.bajajfinserv.in/what-is-cin
- S15 https://razorpay.com/rize/blogs/?p=789
- S16 MCA, Producer Company provisions: https://www.mca.gov.in/content/dam/mca/pdf/Producer_Company.pdf
- S17 https://www.zaubacorp.com/company/U01409AP2022PTC121413
- S18 MCA, List of LLPs 2012: https://www.mca.gov.in/Ministry/pdf/List%20of%20LLPs-2012.pdf
- S19 https://www.incorpx.io/blog/llpin-llp-identification-number
- S20 https://corpintel.io/blog/llpin-cin-fcrn-identifier-differences
- S21 https://www.zaubacorp.com/LENZING-AKTIENGESELLSCHAFT-PLC-F03117
- S22 https://corpintel.io/incorporated-in

## Where the test numbers come from

`tests/realNumbers.js` uses real numbers from the pages above, plus:

- U72900KA2010PTC086596 and AAA-7677: opened on filesure.in
- U01114TG2018PTC125003: tofler.in
- U91990TZ1889GAP000136: https://corpintel.io/incorporated-in/1889
- U24231UR1891PLC000005 and L01132WB1891PLC000687: S6
- U67120WB1893NPL000761: instafinancials.com
- AAA-7497, AAA-7492 and AAA-7538: S18

## FileSure links

`https://www.filesure.in/company/company/<number>` sent us to the right page for one CIN and one LLPIN on 28 December 2026. The page uses this for "Look it up on FileSure". It is not a documented API, so it could change.
