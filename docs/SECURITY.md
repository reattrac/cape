# Security implementation and limits

## Included controls

Server-side role and record-ownership checks protect application state, submissions, files, orders, receipts and certificate print views. Admin controls are not secured merely by hiding buttons. Student state excludes other learners and founder notes.

Session tokens are random, stored as hashes in SQLite, HttpOnly and SameSite=Lax, with an eight-hour expiry. HTTPS enables the Secure cookie flag. Google sign-in uses PKCE plus server-stored state and verified Google identity; only the exact configured admin email receives the founder role. A live founder sign-in also requires a six-digit authenticator TOTP. The MFA challenge is short-lived, limited to five attempts, prevents reuse of an accepted time step in the running process, and issues no application session before successful verification. Founder access is blocked if the TOTP secret is not configured.

All mutating app routes require a matching Origin. The Razorpay webhook is the exception and uses exact raw-body HMAC validation instead. Payment amounts are server-defined, compared with captured provider payment records and stored in integer paise. Fulfillment and outbox creation are transactional and lifecycle events are deduplicated. Full refunds affect the enrollment associated with the refunded order, not an unrelated valid enrollment following an extra captured charge.

SQL uses parameter binding. User-provided React content is rendered as text, not arbitrary HTML. Printable HTML escapes input. Links reject executable schemes and embedded credentials. CSV export cells are protected against common spreadsheet formula prefixes. JSON payloads and file sizes are bounded. Rate limiting is in-memory and per socket IP; a reverse proxy may collapse users to one IP unless configured/reviewed carefully.

Uploads live outside public static files. File routes require owner/admin access and download with `nosniff`, attachment disposition and an octet-stream type. Allowed types are PDF, PNG, JPEG, TXT, MD and CSV. PDF/image headers are checked. In live mode, upload bytes remain in request memory until ClamAV returns a clean result; scanner errors, timeouts, missing configuration or malware detections reject the upload, and no file is persisted. Upload limits are 8 MB/file, five attachments/submission, 100 stored files and 100 MB total/user.

HTTPS production adds a Content Security Policy and HSTS, and the app uses framing restrictions and other browser headers. Secrets remain on the server. Demo startup binds to loopback, uses a separate database and refuses NODE_ENV=production.

## Important limits before public use

- This is not a penetration-tested or certified production service. Third-party dependency versions were inherited from the upload; perform a current dependency/security audit before launch.
- Founder MFA is TOTP based and requires `ADMIN_TOTP_SECRET` to be installed in the server's secret manager and entered into an authenticator app. There is no self-service enrollment or recovery-code workflow. Securely rotate the secret and have an account-recovery procedure before launch; loss of the secret requires an operator-led rotation.
- Live uploads require a reachable ClamAV daemon at the configured trusted host/port (default loopback:3310). Keep ClamAV signatures current, bind the daemon only to a trusted interface, and monitor it. Uploads fail closed while it is unavailable. This is signature scanning, not a guarantee that every harmful file will be detected. Removing an attachment from a draft does not delete its stored file.
- Database encryption at rest is the host/storage provider's responsibility. TLS is provided by the deployment reverse proxy. This repository does not configure either service for you.
- Audits are stored in the same database, not an independently immutable audit system. Admin authentication, settings, reviews, payments and relevant operations are recorded, but this is not exhaustive security telemetry.
- SQLite and the in-process job worker assume one persistent instance. Avoid replica races, ephemeral volumes and uncoordinated horizontal scaling. State responses are not paginated.
- Browser tests used a local in-memory test harness because browser navigation was restricted in the build environment. Real deployment paths, OAuth redirects, gateway popups, provider CSP interactions and mobile-browser behavior require end-to-end staging verification.
- There is no automatic retention/deletion process, account merge/recovery workflow, student data portability request workflow, consent-policy version migration, delivery/bounce webhook processor or operational incident-alert system.
- QR payloads are limited to 134 UTF-8 bytes. Keep APP_URL and certificate verification links short enough; the included encoder uses fixed QR version 6-L. Public certificate IDs are nonsequential and verification exposes only limited credential information, but verification is intentionally public.
- The platform does not turn an unapproved target into an authorized cybersecurity lab. Client and lab authorization must be obtained separately. Never upload live credentials, unnecessary personal information or confidential client material to portfolio evidence.

## Backup and recovery

Back up both the SQLite database and `uploads/` on durable storage. Stop writes and use a consistent SQLite backup method; do not copy only the main `.sqlite` file while ignoring a live write-ahead log. Store backups separately with access controls, encryption and retention appropriate to the data. Test restoration before taking payments.

No backups, hosting infrastructure, legal policies, provider accounts, DNS records or external security services were provisioned as part of this rebuild.
