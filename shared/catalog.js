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
export const DEFAULT_SETTINGS = {
  brand: 'CAPE',
  tagline: 'Cybersecurity. Put into practice.',
  supportEmail: '',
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
  legalName: '',
  gstin: '',
  businessAddress: '',
  supplierState: '',
  placementDescription: 'Placement assistance is included. The specific support services will be published before enrollment. Employment is not guaranteed.',
  privacyText: '',
  termsText: '',
  refundText: 'No refunds after training begins, subject to applicable law. The pre-start refund window and process must be finalized before launch.',
  publicVerificationNotice: 'Certificate verification displays the holder name, program, issue date and current certificate status. It does not expose contact or financial information.'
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
