# Original design preservation

## Basis

The supplied `cape.zip`, extracted independently from the rejected rebuilt ZIP, is the design reference. No replacement theme, new logo or alternate color scheme is used.

## Unchanged source

All **23 original CSS files** are retained byte-for-byte at their original paths. The SHA-256 values in `original-design-manifest.json` were calculated from the original upload and matched against this build. `tests/design.test.js` checks them on every test run.

The unchanged visual components are Ferrofluid, Ticker, FlowingMenu, RotatingText, Logo, GooeyNav and DomeGallery. Original logo/favicon files are also covered by the manifest. Original photographic assets remain in `public/`.

The font declarations and Google Fonts families remain Bebas Neue, Inter and DM Sans. The palette remains beige `#f3ece0`, card beige `#e7dfcf`, olive `#24301e` and the related original tokens. No font files from the build environment are bundled.

## Reused original structure

The homepage preserves this sequence:

Hero / ticker bands / proof cards / interactive console / services / philosophy / process / project console / rotating text / call to action / flowing footer.

Original headline outlines, layout classes, buttons, cards, charts and tab treatments remain. The hero keeps its original fluid-background component and configuration. The original header, numbered slide-out drawer, modal shell, page wrappers, footer and animated menu are reused.

## What changed

Agency copy, fake business-result claims and old external destinations have been replaced with cybersecurity program information and functional routes. The existing interactive metrics console now explores the two program prices and learning timelines instead of predicting agency revenue. Project console examples are clearly labeled sample briefs, not completed client work. The existing modal now collects program/interest choices and forwards them to enrollment.

New application, login, verification, student and founder pages implement the requirements that did not exist in the original agency website. They use its navigation, color tokens, fonts, borders, pill buttons and numbered navigation. They are additions, not pixel-identical screens that already existed in the upload.

New operational styles are isolated under `.platform-scope`. `platform-theme.css` adapts them to the supplied design; it does not install a separate public-site theme. `enhancements.css` adds focus states, drawer accessibility, reduced-motion handling, modal scrolling, mobile navigation fit and grid overflow fixes. It is intentionally separate from the 23 original stylesheets.

## Visual verification caveat

The restricted browser harness could not fetch external fonts. Screenshots therefore use browser fallback fonts, while the delivered HTML still requests the original fonts. Compare the original and corrected screenshots under the same harness, and verify final font rendering in an ordinary internet-connected browser. Live GPU/shader behavior also depends on browser and graphics capability.
