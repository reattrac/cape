# Launch and configuration checklist

## 1. Make the business rules real

Confirm your brand, legal entity and tax treatment. Publish approved privacy, terms and refund text in Settings. Define pre-start refunds, cancellations by the organization, duplicate payments, statutory exceptions, client confidentiality, student ownership, public certificate display and retention/deletion handling. Draft fields are deliberately not presented as approved legal policies.

Choose a foundation intake start date, create a cohort on that date, and publish it in General settings. Rolling application availability does not mean a learner joins an unfinished session sequence. Add actual live sessions, trainers and meeting links. Enable only specializations for which you can provide projects and supervision.

Populate resources, assignments, the required foundation exam and the project defense. Confirm pass score, required check-ins, deadline, attendance approach and certificate eligibility. Publish the separate upgrade price when decided. Review the protective restriction on self-service upgrades after foundation week four.

Define what placement assistance includes and deliver those services. Project templates are not automatically created lab environments, client agreements or placements.

## 2. Host a persistent application

Use Node 22.16+ with a persistent data directory and a single application process. Run `npm ci && npm run build`, then `npm start` under a process supervisor. Serve it behind an HTTPS reverse proxy and firewall the backend port. Configure process restarts, monitoring, disk limits, backups and restore tests.

Set the following server environment values:

```dotenv
DEMO_MODE=false
NODE_ENV=production
APP_URL=https://your-domain.example
PORT=3001
DATA_DIR=/persistent/cape-data
ADMIN_EMAIL=your-exact-verified-google-email@example.com
ADMIN_TOTP_SECRET=BASE32_SECRET_FROM_A_SECRET_MANAGER
CLAMAV_HOST=127.0.0.1
CLAMAV_PORT=3310
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-project-publishable-or-anon-key
RAZORPAY_KEY_ID=your-key-id
RAZORPAY_KEY_SECRET=your-server-secret
RAZORPAY_WEBHOOK_SECRET=your-separate-webhook-secret
RESEND_API_KEY=your-server-secret
EMAIL_ONBOARDING=onboarding@your-verified-domain.example
EMAIL_COMMUNICATIONS=communications@your-verified-domain.example
EMAIL_REPLY_TO=support@your-domain.example
LIVE_CHECKOUT_ENABLED=false
```

`DEMO_MODE=false` uses a separate empty `platform.sqlite`; it does not migrate fictional demo students into live data. Production startup refuses demo mode or a non-HTTPS APP_URL. Do not place server credentials in `VITE_` variables, client files or the admin form.

The process polls its email/reminder work once a minute while running. It is not a managed external scheduling service; missed reminder days during downtime are not backfilled automatically. Run one worker/process for this version. Do not mount an SQLite database on ephemeral serverless storage or assume multiple independent replicas share its state.

Generate a unique 160-bit Base32 TOTP secret (for example with a trusted offline generator), store it only in the deployment secret manager, and add the same secret to the founder's authenticator app using manual key entry. One Node.js generator is:

```sh
node --input-type=module -e 'import { randomBytes } from "node:crypto"; const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567", bytes = randomBytes(20); let bits = 0, acc = 0, output = ""; for (const byte of bytes) { acc = (acc << 8) | byte; bits += 8; while (bits >= 5) { bits -= 5; output += alphabet[(acc >> bits) & 31]; } acc &= (1 << bits) - 1; } if (bits) output += alphabet[(acc << (5 - bits)) & 31]; console.log(output);'
```

Never commit the secret, put it in frontend variables, or send it over email/chat. If it is lost, rotate it through a secured operator process; the app has no recovery codes or self-service enrollment.

Install and maintain ClamAV on the application host or another private trusted host. Keep its signature database current and expose its TCP daemon only to the application host; do not make port 3310 public. Live uploads are rejected until ClamAV returns a clean scan. Confirm that allowed clean files upload, scanner outages fail closed, and no uploaded file is saved after a timeout or detection.

## 3. Configure Google sign-in with Supabase

Create/configure a Supabase project and enable the Google provider. Configure Google's OAuth consent screen and OAuth client using the values shown in your Supabase dashboard. The Google provider callback is Supabase's callback; the application callback is separate.

Allow the application's redirect callback in Supabase:

```text
https://your-domain.example/api/auth/callback?state=...
```

Use an appropriately constrained Supabase redirect allow-list pattern that includes the application's generated state query string, rather than permitting arbitrary sites. Set the site URL to your application origin. Keep OAuth secrets in the provider's configuration.

The application uses server-stored PKCE verifier/state, verifies the Google-backed user against Supabase Auth, then creates its own HttpOnly session. The single founder role is assigned only to the verified email matching `ADMIN_EMAIL`; everyone else is a student. Test a founder account, a student account, cancelled sign-in, expired state and a disallowed redirect. The live handshake remains untested in this delivered build.

Official reference: https://supabase.com/docs/guides/auth/social-sign-in/auth-google

PKCE reference: https://supabase.com/docs/guides/auth/sessions/pkce-flow

## 4. Configure and test Razorpay

Use provider test credentials first. Configure capture appropriately for your account; enrollment is activated only after captured payment, not from a frontend success callback alone.

Register a webhook at:

```text
https://your-domain.example/api/webhooks/razorpay
```

Set a distinct webhook signing secret. Subscribe to `payment.captured`, `order.paid`, `payment.failed` and `refund.processed`. Ensure your reverse proxy forwards the raw request body and signature/event-ID headers unchanged.

Test both exact inclusive prices (400000 and 800000 paise), signature rejection, delayed capture, duplicate events, a second captured order, failed checkout, cancelled checkout and full refunds. Reconcile provider transactions against the local ledger. Partial refunds are not implemented. A late capture for a refunded order is rejected rather than reactivating it.

Checkout also requires approved policies, tax/legal details, certificate criteria, Resend configuration, admissions enabled and a current intake. Enable `LIVE_CHECKOUT_ENABLED=true` only when ready for the intended provider test/live environment. This switch does not itself know whether your provider credentials are test keys or live keys.

Official reference: https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/

Webhook reference: https://razorpay.com/docs/webhooks/validate-test/

## 5. Configure the two Resend identities

Verify your sending domain with the DNS records supplied by Resend. Establish your domain's email-authentication policy and an actual monitored reply destination. This app does not provision mailbox hosting or receive inbound messages.

Set `EMAIL_ONBOARDING`, `EMAIL_COMMUNICATIONS`, `EMAIL_REPLY_TO` and `RESEND_API_KEY`. Edit template content and reminder timing in the founder portal. Test both senders and verify acceptance and receipt using your provider/mailbox tools.

The app records queued, accepted, failed or needs-review status. **Accepted is not a guarantee of delivery.** Delivery/bounce webhook ingestion and unsubscribe/marketing features are not implemented; these messages are intended for enrolled-student service communications. Don't turn the audience sender into unsolicited marketing.

Official reference: https://resend.com/docs/api-reference/emails/send-email

## 6. Finish operational hardening

Review `SECURITY.md`. Protect the founder's Google account with strong MFA and account recovery, and configure the app's separate TOTP secret. Confirm the trusted ClamAV service is reachable and monitored. Add operational alerts and retention/deletion procedures. Exercise backups and restores, including uploads.

Supply real training materials and lab authorization. Test accessibility with keyboard/screen reader, test representative student devices and browsers, and load-test the expected cohort size. Current screens retrieve whole record sets; pagination and scaling work is needed for large cohorts.

Issue statutory GST invoices through your accounting system. The app produces only payment receipts/tax summaries; it does not implement place-of-supply decisions, sequential statutory invoice numbering, e-invoicing, tax returns or payment-gateway fee reconciliation.

Review the metadata and `public/robots.txt` before launch. Private application routes remain excluded from crawlers, but robots rules are not access controls. Rebuild after changing frontend files.
