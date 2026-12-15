import { createHmac, timingSafeEqual, randomUUID } from 'node:crypto';
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export const assert = (condition, message, status = 400) => {
  if (!condition) throw new HttpError(status, message);
};
export const uid = prefix => `${prefix}_${randomUUID()}`;
export const nowISO = () => new Date().toISOString();
export function inclusiveTax(amount) {
  assert(Number.isSafeInteger(amount) && amount >= 0, 'Invalid amount.');
  const taxable = Math.round(amount * 100 / 118);
  return {
    total: amount,
    taxable,
    gst: amount - taxable,
    rate: 18
  };
}
export function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
function decodeBase32(value) {
  const encoded = String(value).replace(/=+$/, '').replace(/\s/g, '').toUpperCase();
  if (!encoded || !/^[A-Z2-7]+$/.test(encoded)) return null;
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0;
  let accumulator = 0;
  const bytes = [];
  for (const char of encoded) {
    accumulator = (accumulator << 5) | alphabet.indexOf(char);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((accumulator >> bits) & 255);
      accumulator &= (1 << bits) - 1;
    }
  }
  return Buffer.from(bytes);
}
export function totpCounter(secret, token, at = Date.now()) {
  const key = decodeBase32(secret);
  if (!key || !/^\d{6}$/.test(String(token))) return null;
  const counter = Math.floor(at / 30000);
  for (let offset = -1; offset <= 1; offset++) {
    const movingFactor = Buffer.alloc(8);
    movingFactor.writeBigUInt64BE(BigInt(counter + offset));
    const digest = createHmac('sha1', key).update(movingFactor).digest();
    const start = digest[digest.length - 1] & 0x0f;
    const binary = digest.readUInt32BE(start) & 0x7fffffff;
    const expected = String(binary % 1000000).padStart(6, '0');
    if (safeEqual(expected, String(token))) return counter + offset;
  }
  return null;
}
export const verifyTotp = (secret, token, at = Date.now()) => totpCounter(secret, token, at) !== null;
export const hmac = (value, secret) => createHmac('sha256', secret).update(value).digest('hex');
export const verifySignature = (value, signature, secret) => Boolean(secret) && safeEqual(hmac(value, secret), signature);
export function text(value, label, {
  min = 0,
  max = 4000
} = {}) {
  assert(typeof value === 'string', `${label} must be text.`);
  const clean = value.trim();
  assert(clean.length >= min && clean.length <= max, `${label} must be ${min}-${max} characters.`);
  return clean;
}
export function integer(value, label, min, max) {
  const n = Number(value);
  assert(Number.isInteger(n) && n >= min && n <= max, `${label} must be ${min}-${max}.`);
  return n;
}
export function link(value, label = 'Link') {
  if (!value) return '';
  const clean = text(value, label, {
    max: 2000
  });
  try {
    const u = new URL(clean);
    assert(['https:', 'http:'].includes(u.protocol) && !u.username && !u.password, `${label} must be a valid web URL.`);
  } catch {
    throw new HttpError(400, `${label} must be a valid http(s) URL.`);
  }
  return clean;
}
export function validDate(value, label = 'Date') {
  const parsed = new Date(value);
  assert(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value, `${label} is invalid.`);
  return value;
}
export const startTimestamp = date => new Date(`${date}T00:00:00+05:30`).getTime();
export function currentWeek(enrollment, at = Date.now()) {
  if (!enrollment?.startDate) return 0;
  const diff = at - startTimestamp(enrollment.startDate);
  return diff < 0 ? 0 : Math.floor(diff / 604800000) + 1;
}
// Enrollment weeks are seven-day windows from the assigned start. Check-in cutoff
// is the first Sunday in each window. Dates are computed in IST, never host timezone.
export function weekDeadline(startDate, week, hour = '23:59') {
  const base = new Date(startTimestamp(startDate) + (week - 1) * 604800000 + 19800000);
  const daysToSunday = (7 - base.getUTCDay()) % 7;
  base.setUTCDate(base.getUTCDate() + daysToSunday);
  return new Date(`${base.toISOString().slice(0, 10)}T${hour}:59.999+05:30`).toISOString();
}
export function certificateEligibility({
  enrollment,
  type,
  checkins,
  assessments,
  submissions,
  project,
  settings,
  at = Date.now()
}) {
  const reasons = [];
  const endWeek = type === 'training' ? 4 : 12;
  if (!enrollment || enrollment.status !== 'active') reasons.push('An active, paid enrollment is required.');
  if (type === 'project' && enrollment?.program !== 'project') reasons.push('The 12-week program is required.');
  if (!settings.criteriaConfirmed) reasons.push('The founder must confirm the completion criteria in Settings.');
  if (!enrollment?.startDate || at < startTimestamp(enrollment.startDate) + endWeek * 604800000) {
    // endWeek is weeks, not days: this timestamp enforces the actual program duration.
    reasons.push(`The ${endWeek}-week learning period is not complete.`);
  }
  if (settings.allCheckinsRequired) {
    const n = checkins.filter(c => c.week <= endWeek && c.status === 'approved').length;
    if (n < endWeek) reasons.push(`${endWeek - n} weekly check-in(s) still need approval.`);
  }
  const relevant = assessments.filter(a => a.required && (a.phase === 'foundation' || type === 'project') && (!a.specialization || a.specialization === enrollment?.specialization));
  if (!relevant.some(a => a.phase === 'foundation' && a.kind === 'exam')) reasons.push('A required foundation exam must be configured.');
  if (type === 'project' && !relevant.some(a => a.kind === 'defense')) reasons.push('A required project defense must be configured.');
  for (const a of relevant) {
    const s = submissions.find(x => x.assessmentId === a.id);
    if (!s || s.status !== 'approved' || typeof s.score !== 'number' || s.score < settings.passScore) reasons.push(`Pass ${a.title}.`);
  }
  if (type === 'project' && (!project || !project.milestones?.every(m => m.status === 'approved'))) reasons.push('All project milestones must be approved.');
  return {
    eligible: reasons.length === 0,
    reasons
  };
}
export const csvCell = value => '"' + String(value ?? '').replace(/^[=+@\-\t\r]/, "'$&").replace(/"/g, '""') + '"';
export const toCsv = rows => '\ufeff' + rows.map(row => row.map(csvCell).join(',')).join('\r\n');
