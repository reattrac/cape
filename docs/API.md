# API overview

All endpoints are same-origin. JSON writes use `Content-Type: application/json`. Browser mutations require a matching Origin. Authenticated calls use the HttpOnly `cape_session` cookie. Errors return `{ "error": "..." }` with a meaningful status. Do not expose the demo login on a public deployment.

| Endpoint | Access | Purpose |
|---|---|---|
| GET `/api/health`, `/api/config`, `/api/me` | Public | Health, public settings and session identity |
| POST `/api/demo/login` | Local demo only | Clearly labeled sample identity |
| GET `/api/auth/google`, `/api/auth/callback` | Public OAuth flow | Server-side Google/Supabase authentication |
| POST `/api/logout` | Signed in | End session |
| GET `/api/state` | Signed in | Role-filtered workspace state |
| POST `/api/applications` | Student | Save profile, preferences and consent |
| POST `/api/orders` | Student | Server-priced enrollment or separately priced upgrade |
| POST `/api/demo/pay` | Local demo owner | Simulated capture; no actual charge |
| POST `/api/payments/verify` | Order owner, live | Signature/provider capture verification |
| GET `/api/orders/:id` | Owner/founder | Payment state |
| POST `/api/webhooks/razorpay` | Signed provider request | Capture, failure and full-refund reconciliation |
| POST `/api/preferences` | Active student, before week 5 | Change first preference |
| POST `/api/upgrade-requests` | Active foundation student | Record interest when upgrade pricing is undecided |
| POST `/api/checkins` | Active owner | Save draft or submit opened weekly update |
| POST `/api/submissions` | Active owner | Assignment, exam or defense response |
| POST `/api/project/milestone` | Assigned project student | Individual milestone evidence |
| POST `/api/files?name=...` | Signed in | Raw private upload, validated type/size |
| GET `/api/files/:id` | Owner/founder | Private attachment download |
| GET `/api/receipts/:id` | Owner/founder | Printable paid acknowledgement, not statutory invoice |
| GET `/api/certificates/:id/print` | Owner/founder | Printable HTML certificate |
| GET `/api/verify/:id` | Public | Minimal verification record |
| GET `/api/verify/:id/qr.svg` | Public | QR code to the verification route |
| PUT `/api/admin/records/:collection` | Founder | Cohorts, sessions, resources, assessments, project templates, announcements |
| PUT `/api/admin/students/:id` | Founder | Cohort, active/paused state, private note |
| POST `/api/admin/reviews` | Founder | Approve, request revision or flag support; assessment score |
| POST `/api/admin/projects/assign` | Founder | Allocate matching first-choice project |
| PUT `/api/admin/settings` | Founder | Validated editable settings |
| PUT `/api/admin/templates/:id` | Founder | Email sender, subject and content |
| POST `/api/admin/emails` | Founder | Queue or schedule service communications |
| POST `/api/admin/certificates` | Founder | Eligibility-gated issue, idempotent valid certificate |
| POST `/api/admin/certificates/:id/revoke` | Founder | Revoke with recorded reason |
| POST `/api/admin/attendance` | Founder | Manual session attendance |
| GET `/api/admin/exports/students.csv` | Founder, export enabled | Student export |
| GET `/api/admin/exports/finance.csv` | Founder, export enabled | Payment-ledger export |
| POST `/api/admin/refunds/:orderId` | Founder | Full refund with reason and post-start exception guard |

## State transitions

Payment: `created -> paid` only after captured amount/currency/order verification. Failed checkout may become `failed`; later valid capture is still accepted. A paid payment can enter `refund_pending -> refunded`. Duplicate fulfillment is ignored; a second order for an existing enrollment is flagged for reconciliation.

Check-in: `draft -> pending -> approved | revision | needs_support`. Pending/approved work cannot be silently overwritten by a student. A revision/resubmission retains previous content and feedback.

Assessment: `pending -> approved | revision | needs_support`; approval requires a score. Students can see all their submitted results, not just an aggregate percentage.

Project milestone: `not_started -> pending -> approved | revision | needs_support`. No testing target or client access is provisioned by the act of assigning a project.

Email: demo `preview`; live `queued -> accepted | failed | needs_review`. `accepted` means the provider accepted the request, not delivery to the student's inbox.

Certificate: eligibility gate -> `valid -> revoked`. Public verification follows current status. A PDF printed previously does not override a revoked online record.
