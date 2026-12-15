export const PROGRAMS = [{
  id: 'foundation',
  label: 'Core foundations',
  weeks: 4,
  price: 400000,
  description: 'Build the knowledge everything else depends on.',
  badge: 'START WITH THE ESSENTIALS',
  features: ['4 weeks of live foundation training', 'Practical assignments and assessments', 'Weekly check-ins and personal feedback', 'Training completion certificate']
}, {
  id: 'project',
  label: 'Foundations + project',
  weeks: 12,
  price: 800000,
  description: 'Learn the core. Apply it in your chosen field.',
  badge: 'FOUNDATION TO APPLICATION',
  features: ['Everything in Core foundations', '8-week specialization project', 'Founder and external mentor guidance', 'Project defense and portfolio deliverables', 'Training + project completion certificates', 'Placement assistance, not a job guarantee']
}];
export const SPECIALIZATIONS = [{
  id: 'grc',
  name: 'Governance, Risk & Compliance',
  short: 'GRC',
  icon: 'shield',
  description: 'Connect security controls, evidence and business decisions.',
  project: 'Build an ISO 27001 readiness assessment for a simulated company.'
}, {
  id: 'vapt',
  name: 'Vulnerability Assessment & Pentesting',
  short: 'VAPT',
  icon: 'terminal',
  description: 'Find, validate and report weaknesses in authorized environments.',
  project: 'Assess an isolated lab application and produce a remediation report.'
}, {
  id: 'soc',
  name: 'Security Operations',
  short: 'SOC',
  icon: 'activity',
  description: 'Follow the evidence from security alert to incident response.',
  project: 'Investigate sample alerts and write an incident investigation report.'
}, {
  id: 'cloud',
  name: 'Cloud Security',
  short: 'Cloud',
  icon: 'cloud',
  description: 'Understand identities, configurations and cloud exposure.',
  project: 'Review access and security configurations in a sandbox environment.'
}, {
  id: 'appsec',
  name: 'Application Security',
  short: 'AppSec',
  icon: 'code',
  description: 'Make security part of how applications are built.',
  project: 'Threat-model a demo application and document security improvements.'
}, {
  id: 'dfir',
  name: 'Digital Forensics & Incident Response',
  short: 'DFIR',
  icon: 'search',
  description: 'Turn digital artifacts into a clear investigation narrative.',
  project: 'Build an incident timeline from a prepared evidence dataset.'
}, {
  id: 'risk',
  name: 'Cyber Risk Management',
  short: 'Cyber risk',
  icon: 'chart',
  description: 'Translate technical exposure into prioritized business risks.',
  project: 'Create a risk register and an actionable risk treatment plan.'
}, {
  id: 'intel',
  name: 'Threat Intelligence',
  short: 'Threat intel',
  icon: 'globe',
  description: 'Research threats and produce useful, defensible intelligence.',
  project: 'Develop a sourced threat intelligence brief for a fictional organization.'
}];
export const CURRICULUM = [{
  week: 1,
  title: 'Think like a security professional.',
  short: 'Security fundamentals',
  topics: ['Security principles and the CIA triad', 'Threats, attack surfaces and ethical boundaries', 'An introduction to cybersecurity careers']
}, {
  week: 2,
  title: 'Understand the systems you protect.',
  short: 'Technical foundations',
  topics: ['Networking, TCP/IP, DNS and HTTP', 'Linux and Windows fundamentals', 'Identity, access and permissions']
}, {
  week: 3,
  title: 'Connect threats to controls.',
  short: 'Security practices',
  topics: ['Vulnerabilities and security controls', 'Cryptography and secure communication', 'Logging and incident response basics']
}, {
  week: 4,
  title: 'See security in a business context.',
  short: 'Enterprise security',
  topics: ['Cyber risk, governance and compliance', 'Security frameworks and operations', 'Professional documentation and assessment']
}];
export const DEFAULT_PRIVACY_TEXT = `CAPE STUDIO PRIVACY NOTICE
Draft for legal review. Confirm the operator's registrations, hosting providers, applicable rights and retention periods before approval.

1. WHO IS RESPONSIBLE
The service is operated by CAPE, doing business as CAPE Studio, in Bengaluru, Karnataka, India ("CAPE", "we", "us"). Privacy requests: hello@trycape.studio. The hosting and storage operator has not been identified in this website configuration; confirm the hosting details before publishing an approved notice.

2. INFORMATION WE HANDLE
Depending on your use of the service, we may handle:
- Account and identity details: name, email address, Google account identifier and profile name.
- Application and enrollment details: phone number, city/state, college, degree, graduation year, experience, goals, availability, selected program and specialization.
- Learning records: cohort and enrollment status, attendance where enabled, weekly check-ins, assessments, scores, project preferences, project work, milestone submissions, feedback and communications.
- Files and evidence you submit: attachments, links and the content of those materials. Do not upload passwords, access tokens, unnecessary personal data, confidential client information or material you are not authorized to share.
- Payment and transaction records: program/order amount, payment status, provider transaction identifiers, receipt details and refund status. Card and bank payment credentials are handled by the payment provider; this application does not intentionally collect full card numbers or security codes.
- Certificate records: certificate ID, holder name, program, type, specialization, issue date and status. A certificate lookup is public and returns these fields to anyone with the certificate ID or verification link.
- Security and service records: session and OAuth state, sign-in and administrative audit entries, transient network metadata used for in-memory rate limiting, and email delivery-job status.

3. WHY WE USE IT
We use information to create and secure accounts; assess applications; deliver teaching, check-ins, feedback and projects; process enrollment and payment status; issue and verify certificates; respond to requests; maintain service security; comply with legal obligations; and resolve disputes. We do not use student submissions as public marketing material through this platform. Separate permission is required before we publish identifiable student work.

4. SERVICE PROVIDERS AND DISCLOSURE
The configured service integrations include Google and Supabase for sign-in/authentication, Razorpay for payment processing, Resend for service email, Google Fonts for website fonts, and the hosting/storage provider chosen by the operator. These providers process information under their own terms and privacy notices. Their applicable locations, international transfer arrangements, subprocessors and retention settings depend on the organization's provider accounts and hosting configuration and must be confirmed before approval. We do not sell personal information. We may disclose information when required by law or to protect users and the service.

5. PUBLIC CERTIFICATE LOOKUP
Certificate verification intentionally exposes the holder name, program, certificate type, specialization, issue date, current status and certificate ID. Do not enroll or request a certificate if you are unwilling to have these verification details publicly accessible. The current service does not provide a certificate-publication opt-out or a private verification mode.

6. COOKIES AND SIMILAR TECHNOLOGY
The service uses a first-party HttpOnly session cookie for up to eight hours after sign-in, a short-lived OAuth state cookie (up to ten minutes), and, for founder sign-in, a short-lived MFA challenge cookie (up to five minutes). These support authentication and security. Google Fonts may make a request to Google when a page loads. No analytics or advertising tag is included in the application code at the time this draft was prepared; the organization must re-check the live deployment and hosting layers before approval.

7. RETENTION, DELETION AND BACKUPS
The application has no automated retention or deletion schedule, self-service account deletion, or data-portability workflow. Records and uploaded files may remain in the service until an authorized administrator removes them or a legal/operational requirement applies. Backups and provider records may persist according to the operator's separately configured backup and provider schedules, which are not set by this application. To request access, correction or deletion, contact hello@trycape.studio. Requests will be reviewed manually, subject to identity checks, legal obligations, active course needs and dispute/security requirements. The organization must adopt and publish definite retention periods before treating this draft as final.

8. SECURITY
The application uses role and record-ownership checks, short-lived HttpOnly sessions, origin checks for state-changing requests, and requires a founder authenticator code for live founder sign-in. If the TOTP secret is missing, founder sign-in is blocked. In live mode, file uploads are not accepted unless the configured ClamAV service returns a clean result. These controls reduce risk but cannot guarantee security. Hosting, TLS termination, database and backup encryption, provider access controls, monitoring and incident response depend on deployment configuration. Do not send sensitive secrets or confidential client evidence through the service.

9. YOUR REQUESTS AND CONTACT
For privacy questions or requests, contact hello@trycape.studio and identify your account and request. The organization must confirm applicable rights, response procedures and any jurisdiction-specific disclosures after legal review.

10. CHANGES
The operator may update this notice when the service or its data practices change. The current application records a consent flag and timestamp, but does not store the exact policy version accepted. Material changes should be communicated to affected users through an appropriate channel.`;

export const DEFAULT_TERMS_TEXT = `CAPE STUDIO TERMS OF ENROLLMENT
Draft for legal review. Publish an effective date and confirm these terms are appropriate for the operator's registrations and applicable Indian law before approval.

1. OPERATOR AND ACCEPTANCE
These terms are between you and CAPE, doing business as CAPE Studio, in Bengaluru, Karnataka, India ("CAPE", "we", "us"). Contact: hello@trycape.studio. By submitting an application or using an enrolled learner account, you agree to these terms and the Privacy Notice. These terms take effect on the date CAPE publishes them after approval.

2. PROGRAM AND ENROLLMENT
The available programs, duration, current price, included tax statement, start date, curriculum and specialization availability are shown on the website and enrollment screens and may be updated before an order is placed. Enrollment is confirmed only after the organization accepts the application and the payment provider confirms a captured payment, or the organization records an approved exception. Access is for the enrolled learner and may not be shared or transferred without written approval.

3. LEARNING, PROJECTS AND OUTCOMES
Training includes educational materials, scheduled learning activities, weekly check-ins and human review as described for the selected program. Project work may use simulated, prepared or explicitly authorized environments. A project brief is not permission to access any real system. You must not test, scan, access or disrupt a system unless its owner has given you written authorization covering the exact target, method and time. You are responsible for following law, project scope, confidentiality restrictions and mentor instructions. No job, placement, certification by an outside body, exam result or specific learning outcome is guaranteed. A CAPE completion certificate records completion of the stated program requirements; it is not a professional license, degree or employment credential.

4. LEARNER CONDUCT AND MATERIALS
Keep account credentials private and provide accurate account information. Do not upload malware, unlawful content, another person's personal information without authority, credentials, or confidential client data. Do not misuse the service, interfere with another learner, attempt unauthorized access, or publish restricted project evidence. You retain rights you own in your original submissions. You grant CAPE a limited, non-exclusive permission to store, review and use submissions only to deliver, assess, support and administer your enrollment, subject to confidentiality and applicable law. CAPE materials remain the property of their respective owners; do not copy, redistribute or commercially exploit them without permission. Identifiable work will not be published as a testimonial or portfolio example without separate permission.

5. FEES AND PAYMENT
Prices and currency are shown before checkout. The payment provider processes payment under its own terms. Do not submit card details to CAPE directly. Enrollment activation may be delayed while payment is pending or being verified. The website's payment acknowledgement is a receipt/tax summary, not a statutory GST tax invoice; any required tax invoice must be issued through the organization's accounting process with the correct tax treatment. Contact hello@trycape.studio promptly about duplicate or incorrect charges.

6. CANCELLATION AND REFUNDS
The separately published Refund & Cancellation Policy applies. That policy must be completed before live enrollment and is subject to applicable non-waivable consumer rights. The application does not promise automatic or partial refunds. Contact hello@trycape.studio with your order reference for a cancellation or refund request; the organization will review and process eligible requests manually. If CAPE cancels or materially changes a program, the organization will contact affected learners and explain available remedies under the applicable policy and law.

7. ACCESS, AVAILABILITY AND SUSPENSION
We will take reasonable steps to provide the service described, but maintenance, provider outages, network failures or events outside our control may interrupt access. We may suspend access to protect the service, investigate suspected misuse, comply with law, or address non-payment, after taking reasonable steps to notify you where appropriate. Contact hello@trycape.studio if you believe access was suspended in error.

8. PRIVACY AND PUBLIC CERTIFICATES
The Privacy Notice explains how information is handled. Public certificate verification displays the holder name, program, type, specialization, issue date, status and certificate ID to anyone with the verification reference. This is a feature of the service and currently has no private-verification or publication opt-out setting.

9. DISCLAIMERS AND LIABILITY
To the extent permitted by applicable law, the service and educational materials are provided for learning and are not legal, financial, employment or professional advice. Nothing in these terms limits a right or remedy that cannot lawfully be limited. Any limitation of liability, warranties and consumer remedies must be reviewed and completed by the organization’s legal adviser for the governing jurisdiction before approval.

10. GOVERNING LAW, DISPUTES AND CONTACT
Governing law: India. Courts or dispute-resolution forum: courts in Bengaluru, Karnataka, subject to non-waivable rights under applicable law. Questions, complaints, account or payment requests: hello@trycape.studio, Bengaluru, Karnataka, India, CAPE.

11. CHANGES
The operator may update these terms for future use. The application records that consent was given and when, but does not record the exact policy version accepted. The organization must communicate material changes and obtain renewed consent where required by law.`;

export const DEFAULT_SETTINGS = {
  brand: 'CAPE',
  tagline: 'Cybersecurity. Put into practice.',
  supportEmail: 'hello@trycape.studio',
  timezone: 'Asia/Kolkata',
  admissionsOpen: true,
  nextStartDate: '',
  checkinHour: '23:59',
  upgradePrice: null,
  enabledSpecializations: SPECIALIZATIONS.map(s => s.id),
  attendanceMode: 'undecided',
  exportsEnabled: false,
  passScore: 60,
  allCheckinsRequired: true,
  reminderDay: 0,
  reminderHour: 10,
  policiesApproved: false,
  taxConfirmed: false,
  criteriaConfirmed: false,
  legalName: 'CAPE',
  gstin: '',
  businessAddress: 'Bengaluru, Karnataka, India',
  supplierState: '',
  placementDescription: 'Placement assistance is included. The specific support services will be published before enrollment. Employment is not guaranteed.',
  privacyText: DEFAULT_PRIVACY_TEXT,
  termsText: DEFAULT_TERMS_TEXT,
  refundText: 'No refunds after training begins, subject to applicable law. The pre-start refund window and process must be finalized before launch.',
  publicVerificationNotice: 'Public certificate verification displays the holder name, program, certificate type, specialization, issue date, status and certificate ID. Contact and payment details are not part of the verification record.'
};
export const DEFAULT_TEMPLATES = [{
  id: 'welcome',
  name: 'Enrollment confirmation',
  sender: 'onboarding',
  subject: 'Welcome to {{brand}} - your enrollment is confirmed',
  body: 'Hi {{name}},\n\nYour enrollment in {{program}} is confirmed. Your payment receipt and start-date status are available in your dashboard.\n\nOpen your dashboard: {{dashboard}}\n\n{{brand}}'
}, {
  id: 'reminder',
  name: 'Weekly check-in reminder',
  sender: 'communications',
  subject: 'Your week {{week}} check-in is due on Sunday',
  body: 'Hi {{name}},\n\nTell us what you completed, what you learned, and where you need support. Your check-in is due on Sunday at {{deadline}} IST.\n\nSubmit here: {{dashboard}}/checkins'
}, {
  id: 'feedback',
  name: 'Submission feedback',
  sender: 'communications',
  subject: 'Your submission has been reviewed',
  body: 'Hi {{name}},\n\nYour submission has new feedback. Sign in to view your scores, comments and any revision request.\n\n{{dashboard}}'
}, {
  id: 'project',
  name: 'Project allocation',
  sender: 'communications',
  subject: 'Your specialization project is ready',
  body: 'Hi {{name}},\n\nYour project brief, milestones and mentor details are now in your dashboard. Read the scope and authorization boundaries before starting.\n\n{{dashboard}}/project'
}, {
  id: 'certificate',
  name: 'Certificate issued',
  sender: 'communications',
  subject: 'Your completion certificate is ready',
  body: 'Hi {{name}},\n\nCongratulations on completing the requirements. Your verifiable certificate is available in your dashboard.\n\n{{dashboard}}/certificates'
}];
export const money = (paise, decimals = 0) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: decimals,
  maximumFractionDigits: decimals
}).format((paise || 0) / 100);
export const programById = id => PROGRAMS.find(p => p.id === id);
export const specializationById = id => SPECIALIZATIONS.find(s => s.id === id);
