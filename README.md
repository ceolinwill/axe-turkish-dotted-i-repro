# axe-core: `label-content-name-mismatch` fails Turkish labels that start with a dotted capital I

axe-core 4.14.0 reports `label-content-name-mismatch` (serious) on `<button aria-label="Verilerimi indir">İndir</button>` on a Turkish page ([dequelabs/axe-core#5512](https://github.com/dequelabs/axe-core/issues/5512)). The visible word "İndir" ("Download") is in the accessible name "Verilerimi indir" ("Download my data"), and only its case differs, so it should pass. The same pattern without a dotted capital I (U+0130) passes.

## Reproduction

Requires Node 20 or later. `npm install` downloads Chrome for Testing through Puppeteer.

```sh
npm install
npm run repro
```

[`index.html`](index.html) is a `lang="tr"` page with two buttons, and [`repro.js`](repro.js) loads it in headless Chrome, runs axe-core with only `label-content-name-mismatch`, and prints the result.

Output:

```text
axe-core 4.14.0, HeadlessChrome/156.0.0.0
passes:     ["#plain"]
violations: ["#dotted"]
label-content-name-mismatch (serious): Elements must have their visible text as part of their accessible name
  <button id="dotted" aria-label="Verilerimi indir">İndir</button>

"İndir".toLowerCase()                       = "i̇ndir" (U+0069 U+0307 U+006E U+0064 U+0069 U+0072)
after NFKD and replacing non-letters/numbers = "i ndir"
"İndir".toLocaleLowerCase("tr")             = "indir"
```

## Expected

Both buttons pass. WCAG 2.5.3 and the ACT label-in-name algorithm compare text case-insensitively, and "İndir" is "indir" in Turkish.

## Actual

`#dotted` is a violation. In [`lib/checks/label/label-content-name-mismatch-evaluate.js`](https://github.com/dequelabs/axe-core/blob/develop/lib/checks/label/label-content-name-mismatch-evaluate.js):

1. `labelContentNameMismatchEvaluate` lowercases both texts with the locale-independent `String.prototype.toLowerCase()`. Under Unicode's default case mapping, U+0130 lowercases to two code points: `i` (U+0069) plus a combining dot above (U+0307). So the visible text becomes `i̇ndir` while the name keeps a plain `indir`.
2. `curateTokens` normalizes to NFKD and replaces everything that isn't `\p{L}` or `\p{N}` with a space. U+0307 is a combining mark (`\p{M}`), so it becomes a word break: the label tokens are `["i", "ndir"]` and the name tokens are `["verilerimi", "indir"]`.
3. `["i", "ndir"]` is not a contiguous run of the name's tokens, so the check fails.

## Environment

- axe-core 4.14.0 (latest on npm; the same code is on `develop` at `6b52b84146`)
- Puppeteer 25.16.0 with HeadlessChrome 156
- Node 24.22.0, macOS 27.2
