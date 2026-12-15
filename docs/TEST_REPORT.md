# Corrected build verification

Verified on 14 December 2026 using Node 22.16.0 and Chromium in the supplied environment.

## Automated tests: 24 passed

`npm test` passes all 24 tests. Three tests compare the delivered source against hashes calculated from the ORIGINAL uploaded `cape.zip`: 23 original stylesheets, seven original visual components, and two original brand assets remain byte-identical.

The other 21 tests cover domain logic and actual HTTP requests against isolated SQLite-backed test servers. Coverage includes inclusive price totals and tax rounding; IST weeks and Sunday cutoffs; invalid dates and unsafe links; signatures; CSV escaping; certificate eligibility; QR structure; authentication/role/ownership denial; drafts, submission, review and revision history; specialization locking; assessment access; first-choice project allocation; milestone review; private uploads; authoritative payment totals; captured-payment fulfillment and deduplication; upgrade pricing; public certificate verification and revocation; settings, templates and notes; refund exceptions; signed webhooks; live-checkout gates; and email-event deduplication.

## Production bundle: passed

`npm run build` succeeds. The archive includes the resulting `dist/` plus editable source. `npm run check` runs both the automated suite and production build.

## Browser routes: 60 viewport/route checks passed

Thirty routes were rendered at both 1440-pixel desktop and 390-pixel mobile widths: 13 public routes, seven student routes and ten founder routes. No uncaught page errors, component crashes or document-width overflow were observed. Horizontal tab lists are intentionally scrollable.

The original and corrected homepage were rendered for comparison. The corrected homepage, student dashboard, founder dashboard and mobile weekly check-in screen were captured and representative screens visually inspected.

## Browser interactions exercised

1. Original navigation drawer opening and Escape dismissal.
2. Original enrollment modal forwarding the selected program and first preference.
3. Student check-in draft saved to the actual backend.
4. Student weekly submission entering the manual-review state.
5. Founder opening the record and saving feedback, a score and a revision request.
6. Student seeing that feedback and the revision submission action.
7. Login/application handoff preserving foundation/GRC selection, application fields, consent and simulated INR 4,000 enrollment. The resulting order was checked through the API: 400000 paise and paid status, not merely a frontend success screen.

The machine-readable results are in `browser-check-results.json` and `browser-interaction-results.json`.

## Environment limits

Browser policy blocks local URL navigation. Browser tests therefore load the SAME React application into a MemoryRouter harness and bridge requests to the actual local HTTP API. Production uses BrowserRouter. This checks component rendering and interactions, not live deployment paths, proxy configuration, OAuth redirects, gateway windows or deployed CSP compatibility.

External Google Fonts were unavailable in the harness. Captured previews use fallback fonts; the original font families and font links remain unchanged in the delivered HTML. Internet-connected staging verification is needed for exact final font rendering and GPU/shader behavior.

## Not verified

No live Google sign-in, Razorpay transaction/refund, Resend delivery, DNS setup, production deployment, tax-invoice compliance, independent security audit, penetration test, high-volume load test or comprehensive accessibility audit was performed. No real money was charged or real email sent. Runtime demo records and databases are excluded from the archive and seeded on local startup.
