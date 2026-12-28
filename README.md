# CIN & LLPIN Checker

Paste a list of Indian company numbers (CINs) and LLP numbers (LLPINs). For each one the page says whether it is valid, exactly what is wrong if it isn't, and what it means: company or LLP, listed or unlisted, state, year of incorporation and company type.

**What "valid" means here.** The number is written correctly. It does not prove that the company exists or is active today. Only MCA records can do that, so every valid result links to its FileSure page.

A take-home project for FileSure. Not an official FileSure page.

## Run it

Needs Node 22 or newer.

```sh
npm install
npm run dev      # open the page while working on it
npm test         # run the tests
npm run build    # make the final files in dist/
```

## How it works

```
pasted text
  -> engine/validateBulkInput   splits lines, skips blanks, finds repeats, counts
  -> engine/validateIdentifier  decides: CIN, LLPIN, or some other number
  -> engine/parseCIN            cuts 21 characters into 6 parts, checks each part
     engine/parseLLPIN          checks 3 letters + 4 digits
  -> one result object per number
  -> components/                shows it as a table, cards, or one large result
     export/                    turns the same objects into CSV or Excel text
```

| Folder | What is in it |
|---|---|
| `src/data` | State codes and company types, with where each came from. To add a code, edit only this |
| `src/engine` | All the rules. Knows nothing about the page, so it can be tested alone |
| `src/export` | CSV and clipboard text |
| `src/components`, `src/styles` | What people see |
| `tests` | Real numbers, every kind of mistake, and very long input |
| `docs/RESEARCH.md` | The formats, the code tables, sources, and what is still unsure |

There is no server. Everything runs in the browser and nothing that is pasted leaves it.

## The formats

A CIN has 21 characters:

| Characters | Part | Example |
|---|---|---|
| 1 | L (listed) or U (unlisted) | L |
| 2-6 | Industry code | 17110 |
| 7-8 | State, by registrar's office | MH |
| 9-12 | Year of incorporation | 1973 |
| 13-15 | Company type | PLC |
| 16-21 | Registration number | 019786 |

An LLPIN is three letters and four digits, such as `AAA-1234`. It is only a serial number, so it holds no state, year or type.

Neither has a check digit, as far as we could find.

## Decisions

- **Every problem is reported, not only the first**, so a number can be fixed in one go.
- **Mistakes are never fixed silently.** If `O` was typed for `0`, the page asks "Did you mean ...?" and the number stays invalid until you accept.
- **Harmless formatting is accepted.** Lower case, spaces, a missing LLPIN hyphen and list numbers are fine, and a note says when spaces inside a number were ignored.
- **Odd but possible is a note, not an error.** A listed private company is unusual, but such CINs exist.
- **Pasting checks at once. Typing waits for the button**, so a half-typed number is not called wrong.
- **One box per character.** A CIN is shown cut into its six parts, as on a government form, so a wrong part is easy to spot.
- **The totals are also the filters**, so there is one row to read instead of two.
- **Long lists show "Checking your list…"** only when there is really something to wait for. Short ones are instant.
- **Up to 10,000 lines at a time.** Past that, the page says how many lines it left out.

## Known limits

- It cannot tell a real number from an invented one that follows the rules.
- The code `ME` (RoC Nagpur) comes from one secondary source. We did not find a real CIN with it.
- Farmer producer companies carry the private company code, so they show as private.
- Foreign LLP numbers (FLLPIN) are not supported, because we could not confirm their format.
- "In the future" is judged by the date on the visitor's device.
- The earliest year accepted is 1850. That is our choice, not an MCA rule.

## Put it online

**GitHub Pages.** Push to `main`. In the repository, open Settings, then Pages, and set Source to "GitHub Actions". The workflow in `.github/workflows/deploy.yml` tests, builds and publishes. If the first run failed because Pages was not on yet, open Actions and run it again.

**Vercel or Netlify.** Import the repository. Build command `npm run build`, output folder `dist`.

Fonts: Geist and Geist Mono, SIL Open Font License.
