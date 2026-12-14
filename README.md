# CAPE - original design, cybersecurity platform

This corrected build starts from the original **cape.zip**. It does not use the replacement marketing website from the earlier delivery.

## What stays the same

The original beige/olive palette, Bebas Neue / Inter / DM Sans font declarations, logo assets, outlined headline treatment, pill buttons, hero layout, fluid-background component, animated ticker bands, section order, interactive console layouts, project tabs, slide-out navigation, enrollment modal shell and flowing footer are retained. All 23 original CSS files are byte-identical. Seven unchanged visual components and the original brand assets are checked by an automated design-preservation test.

The existing public sections now explain the cybersecurity organization rather than the former agency. New student/admin workflows use the original navigation and visual tokens. Extra styles live in separate scoped files; small accessibility and narrow-screen overflow repairs live in `src/enhancements.css`. See `docs/DESIGN_PRESERVATION.md` for the precise boundary between preserved source and new functionality.

## Run the included preview

Install Node.js **22.16 or later**, extract this folder, and run from its root:

```bash
node server/index.js
```

Open `http://localhost:3001`. The included `dist/` frontend and dependency-free Node backend make this preview possible without running npm install first. Keep `dist/`, `server/` and `shared/` together. Do not open `index.html` directly as a file.

The default is **local demo mode**. At `/login`, choose a fictional student, founder, or demo applicant. The applicant can test enrollment and simulated checkout. No real money is charged and no emails are sent. Changes persist in `data/demo.sqlite`; this runtime data is not included in the archive. Stop the process and remove `data/` to reset the demo.

Demo mode binds to loopback and must not be published as a public service. Production startup rejects demo mode.

## Edit the source

```bash
npm ci
npm run dev
```

The frontend development server is at `http://localhost:5173`, with `/api` proxied to the backend on port 3001. Stop the preview server before running `npm run dev` to avoid a port conflict.

Without a `.env` file, the development script chooses the correct application origin automatically. When using `.env`, set `APP_URL` to the address in the browser: `http://localhost:5173` for development, or `http://localhost:3001` for the prebuilt preview. Mutation requests are checked against this origin.

```bash
npm test
npm run build
npm start
```

Rebuild after editing frontend code to update the included production bundle. `npm run check` runs the tests and build together.

## Business flow

- **4 weeks / INR 4,000 total, GST included:** common cybersecurity foundations, live training, assessments and Sunday check-ins.
- **12 weeks / INR 8,000 total, GST included:** the same foundations plus eight weeks of specialization project work.
- Direct application, interest collection, full payment, private Google-authenticated student workspace, weekly evidence submissions and manual founder review.
- Student scores and feedback, specialization preference before the project starts, assigned projects, milestones, assignments/exams/defense, completion-based certificates with public IDs and QR verification.
- Founder management of applications, student histories, cohorts, resources, sessions, projects, assessments, payments, communication templates and schedules, certificates and settings.

The price is **not** INR 4,000/8,000 plus GST. Server-side order totals are 400000 and 800000 paise. The tax split assumes the requested 18% rate; tax/legal configuration must be approved before taking real payments.

## Live integrations and deployment

Server-side integration code exists for Google authentication through Supabase, Razorpay payments/webhooks, and Resend messages from onboarding and communications identities. This build has **not** been deployed, and no provider credentials were supplied. Real OAuth redirects, transactions, refunds and email delivery have not been verified against your accounts.

Use `.env.example` and `docs/LAUNCH_CHECKLIST.md` to configure a persistent single-instance Node service, HTTPS, credentials, email domain, intake dates, policies and business settings. Keep secrets server-side. SQLite data and private uploads require durable storage and backups; this is not a drop-in stateless serverless deployment.

Live checkout is intentionally gated until configuration is complete. Output is a payment receipt/tax summary, **not a statutory GST invoice**. Inbound mailbox hosting, malware scanning, independent security review, production load tests and legal/accounting approval are not included.

## Source map

| Folder / file | Purpose |
| --- | --- |
| `src/sections`, original `src/components` | Preserved original website structure, adapted copy and interactions |
| `src/pages` | Public route wrappers plus application, student and admin workflows |
| `src/platform-base.css`, `src/platform-theme.css` | Scoped operational-screen styling in the original visual language |
| `src/enhancements.css` | Isolated accessibility and responsive overflow repairs |
| `server` | Node HTTP API, SQLite storage, authorization, providers and worker |
| `shared/catalog.js` | Program prices, specializations, curriculum and default business settings |
| `public` | Original uploaded images, logo and favicon |
| `dist` | Prebuilt frontend for immediate local preview |
| `tests` | Domain/API and original-design preservation tests |
| `docs` | Launch, security, API, preservation and verification notes |

CAPE Studio remains the provisional name from the uploaded design. The visible original logo is deliberately retained rather than replaced by an automatically generated brand. Upgrade pricing, final policies, actual sessions, attendance approach, enabled specializations and exact placement assistance remain founder configuration decisions.

## Verification limits

See `docs/TEST_REPORT.md`. Browser testing used an in-memory router harness connected to the real local API because the build environment blocks browser URL navigation. External Google Fonts were unavailable inside that harness; the original font links and font families are preserved in the delivered site. Preview images therefore show fallback fonts, not a change to the design's font selection. Validate real font loading, production routing, external providers and representative devices on staging.
