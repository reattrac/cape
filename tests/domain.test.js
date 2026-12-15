import test from 'node:test';
import assert from 'node:assert/strict';
import { inclusiveTax, currentWeek, weekDeadline, validDate, link, hmac, totpCounter, verifyTotp, verifySignature, csvCell, certificateEligibility, startTimestamp } from '../server/domain.js';
import { qrMatrix, qrSvg } from '../server/qr.js';
import { PROGRAMS, DEFAULT_SETTINGS } from '../shared/catalog.js';
test('published totals are exactly INR 4,000 and INR 8,000, tax included', () => {
  assert.deepEqual(PROGRAMS.map(p => p.price), [400000, 800000]);
  assert.deepEqual(inclusiveTax(400000), {
    total: 400000,
    taxable: 338983,
    gst: 61017,
    rate: 18
  });
  assert.deepEqual(inclusiveTax(800000), {
    total: 800000,
    taxable: 677966,
    gst: 122034,
    rate: 18
  });
  assert.throws(() => inclusiveTax(-1));
  assert.throws(() => inclusiveTax(5.5));
});
test('weeks begin at IST midnight and do not depend on server timezone', () => {
  const e = {
    startDate: '2026-12-14'
  };
  assert.equal(currentWeek(e, Date.parse('2026-12-13T18:29:59Z')), 0);
  assert.equal(currentWeek(e, Date.parse('2026-12-13T18:30:00Z')), 1);
  assert.equal(currentWeek(e, Date.parse('2026-12-20T18:30:00Z')), 2);
});
test('check-in deadline is Sunday, inclusive through the configured minute in IST', () => {
  assert.equal(weekDeadline('2026-12-14', 1), '2026-12-20T18:29:59.999Z');
  assert.equal(weekDeadline('2026-12-14', 2, '20:00'), '2026-12-27T14:30:59.999Z');
  assert.equal(weekDeadline('2026-12-20', 1), '2026-12-20T18:29:59.999Z');
});
test('dates and web links reject invalid or executable input', () => {
  for (const d of ['2026-99-99', '2026-02-30', 'nope', '2026-1-1']) assert.throws(() => validDate(d), {
    status: 400
  });
  assert.equal(validDate('2028-02-29'), '2028-02-29');
  for (const u of ['javascript:alert(1)', 'data:text/html,test', 'https://a:b@example.com']) assert.throws(() => link(u));
  assert.equal(link('https://example.com/evidence'), 'https://example.com/evidence');
});
test('signatures use the exact payload and reject tampering or absent secrets', () => {
  const signature = hmac('order|payment', 'secret');
  assert.equal(verifySignature('order|payment', signature, 'secret'), true);
  assert.equal(verifySignature('order|other', signature, 'secret'), false);
  assert.equal(verifySignature('order|payment', signature, ''), false);
});
test('founder TOTP verification follows RFC 6238 and rejects malformed codes', () => {
  const secret = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';
  assert.equal(verifyTotp(secret, '287082', 59000), true);
  assert.equal(totpCounter(secret, '287082', 59000), 1);
  assert.equal(verifyTotp(secret, '287083', 59000), false);
  assert.equal(verifyTotp(secret, '287082x', 59000), false);
  assert.equal(verifyTotp('not-base32!', '287082', 59000), false);
});
test('new policy defaults are informative but remain unapproved drafts', () => {
  assert.match(DEFAULT_SETTINGS.privacyText, /COOKIES AND SIMILAR TECHNOLOGY/);
  assert.match(DEFAULT_SETTINGS.termsText, /CANCELLATION AND REFUNDS/);
  assert.equal(DEFAULT_SETTINGS.policiesApproved, false);
});
test('spreadsheet formula injection is neutralized in CSV exports', () => {
  assert.equal(csvCell('=1+1'), '"\'=1+1"');
  assert.equal(csvCell('a"b'), '"a""b"');
});
test('certificate eligibility enforces duration, check-ins, exam, score and program type', () => {
  const data = {
    enrollment: {
      status: 'active',
      program: 'foundation',
      startDate: '2026-01-05'
    },
    type: 'training',
    checkins: [1, 2, 3, 4].map(week => ({
      week,
      status: 'approved'
    })),
    assessments: [{
      id: 'exam',
      phase: 'foundation',
      kind: 'exam',
      title: 'Core exam',
      required: true
    }],
    submissions: [{
      assessmentId: 'exam',
      status: 'approved',
      score: 80
    }],
    project: null,
    settings: {
      ...DEFAULT_SETTINGS,
      criteriaConfirmed: true
    },
    at: startTimestamp('2026-02-02')
  };
  assert.equal(certificateEligibility(data).eligible, true);
  assert.equal(certificateEligibility({
    ...data,
    at: startTimestamp('2026-02-01')
  }).eligible, false);
  assert.equal(certificateEligibility({
    ...data,
    checkins: data.checkins.slice(0, 3)
  }).eligible, false);
  assert.equal(certificateEligibility({
    ...data,
    submissions: [{
      assessmentId: 'exam',
      status: 'approved',
      score: 30
    }]
  }).eligible, false);
  assert.equal(certificateEligibility({
    ...data,
    type: 'project'
  }).eligible, false);
});
test('QR output has correct fixed dimensions and rejects oversized payloads', () => {
  const m = qrMatrix('https://example.com/verify/CAPE-TR-1234');
  assert.equal(m.length, 41);
  assert(m.every(r => r.length === 41));
  assert(qrSvg('https://example.com/verify/123').includes('<svg'));
  assert.throws(() => qrMatrix('x'.repeat(135)));
});
