# System proposal — landing page, touch input

The tool records nothing. The first section shows what this project draws today and what its ledger already records. Each block under "Details and counts" is a count and a choice that stays with the person who decides for this project. Nothing here reviews the product, and the drift report holds the project to a value only once it is recorded in the ledger under that person's name.

## The system this project starts with

What the shipped components draw with brand recipe `expressive-brand`, and what this project's ledger records. The brand recipe's values are engine defaults, not measured; counts over measured design systems are under "Details and counts".

| | Value | Where it comes from |
|---|---|---|
| Default height of controls (buttons, inputs, selects, tabs) | 40px; the other shipped sizes are 28, 32, 36, 44, 52px | the brand recipe, not measured. Not recorded. |
| Corner of buttons and the controls that share it | 10px | the brand recipe, not measured |
| Corner of inputs, selects, and textareas | the skin's corner | the skin, not measured; no brand recipe sets it |
| Corner of list rows | 10px | the brand recipe, not measured |
| Corner of cards | 16px | the brand recipe, not measured |
| Padding inside a section card and the other pattern cards | not a fixed value in this brand recipe | the brand recipe, not measured |
| Gap between sections | not a fixed value in this brand recipe | the brand recipe, not measured |
| Side margin of the page | not a fixed value in this brand recipe | the brand recipe, not measured |

Floor: rule `CRAFT-control-heights` says "Touch surfaces provide at least 44px targets". The default height drawn here, 40px, is under it.

## To take it

No entry is offered: the height the look draws, 40px, is under the touch floor (rule `CRAFT-control-heights`). To record a default of 44px with the sizes around it: `propose-system.mjs --project-root . --surface touch --default-height 44`.

## Details and counts

- Corpus: run `2026-11-12`. 4 design systems measured on full product screens (2 product systems, 2 kits; 23 published demo screens), 1 more on a form fragment only. Desktop consoles at 1440 wide, the same pages narrowed to 390; no touch measurement. One system counts once.
- Project: page `landing` (corpus rows: all page types pooled) · density `comfortable` · brand recipe `expressive-brand` · ledger `.styleseed/decisions.json` (0 entries; next id `D-001`)
- Rule: a corpus value is proposed when it leads on at least 3 measured systems, on at least two thirds of the systems measured for its row, with at least 1 product system among them. Below that the counts are shown and nothing is proposed.
- **This run holds no touch measurement, so nothing below is proposed from the corpus.** To get a measured basis, measure a reference you choose or your own screens and pass it with `--reference <slug>`.

## 1. Control height (`controlHeights`)

**No measured basis.** The corpus has no touch measurement.

- Floor: rule `CRAFT-control-heights` says "Touch surfaces provide at least 44px targets".
- Depends on: input mode (this proposal is for touch input) and density (the project says `comfortable`). The corpus measures neither relationship.
- Options: 28, 32, 36, 40, 44, 52px (engine default, not measured: brand recipe expressive-brand: default controls 40px; the components of this StyleSeed version draw 28, 32, 36, 40, 44, 52px; 28, 32, 36, 40px are under the floor).
- If recorded: the drift report reads any other control height as `violates D-…`. Add the other sizes the product uses to `values` first, or record an exception later.

Entry for a default height, with the sizes around it: `propose-system.mjs --project-root . --surface touch --default-height <px>`. Entry for a set the project brings: `propose-system.mjs --project-root . --surface touch --entry controlHeights=<values>`

## 2. Type sizes (`typeSizes`)

**No measured basis.** The corpus has no touch measurement.

- Depends on: input mode (this proposal is for touch input) and density (the project says `comfortable`). The corpus measures neither relationship.
- Options: 14, 16px (engine default, not measured: button md 14px, input 16px under 768 wide, table 14px).
- If recorded: the drift report reads any text size outside the set as `violates D-…`.

Entry for a chosen value: `propose-system.mjs --project-root . --surface touch --entry typeSizes=<values>`

## 3. Corner radius (`radii`)

**No measured basis.** The corpus has no touch measurement.

- Depends on: the brand recipe (the project says `expressive-brand`). The corpus measures no such relationship.
- Options: 10, 16px (engine default, not measured: brand recipe expressive-brand: control 10px, inset 10px, surface 16px).
- If recorded: the drift report reads any other radius as `violates D-…` (999 stands for a pill).

Entry for a chosen value: `propose-system.mjs --project-root . --surface touch --entry radii=<values>`

## 4. Table row height (`tableRowHeights`)

**No measured basis.** The corpus has no touch measurement.

- Depends on: input mode (this proposal is for touch input) and density (the project says `comfortable`). The corpus measures neither relationship.
- Options: 40px (engine default, not measured: table header cell 40px; body rows have no fixed height).
- If recorded: the drift report, run with `--structure`, reads any other table row height as `violates D-…`.

Entry for a chosen value: `propose-system.mjs --project-root . --surface touch --entry tableRowHeights=<values>`

## 5. Spacing unit (`spacingBase`)

**No measured basis.** The corpus has no touch measurement.

- Depends on: density (the project says `comfortable`). The corpus measures no such relationship.
- Options: 4px (engine default, not measured: every step of the starting scale in rule CRAFT-spacing-scale is a multiple of 4).
- If recorded: the drift report reads a screen whose measured spacing base differs as `violates D-…`.

Entry for a chosen value: `propose-system.mjs --project-root . --surface touch --entry spacingBase=<values>`

## Measured systems

AWS Cloudscape (product system, 8 screens) · Ant Design Pro (kit, 10 screens) · shadcn/ui (kit, 2 screens) · GitHub Primer (product system, 3 screens) · IBM Carbon (product system, 1 form fragment only). Published demo screens, measured 2026-11-12. Per-system values are in the StyleSeed repository, with that run.

## Recording

Append the entries the person chose to `.styleseed/decisions.json` (a JSON array; create it when missing), give each the next `D-` number, and fill `approvedBy` with the name the person gives and `date` with today's date. An entry with an empty name does not compile. Then resolve again; the bundle lists the entries under "Project decisions" and the drift report measures against them.
