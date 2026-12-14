import { assert, HttpError, nowISO, uid, inclusiveTax } from './domain.js';
import { PROGRAMS, programById } from '../shared/catalog.js';
export async function requestJSON(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(15000)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error('Provider request failed:', new URL(url).hostname, response.status, result?.error?.code || result?.name || '');
    throw new HttpError(502, 'The service provider could not complete the request. Please retry or contact support.');
  }
  return result;
}
export const razorpay = (config, path, method = 'GET', body) => requestJSON(`https://api.razorpay.com/v1${path}`, {
  method,
  headers: {
    Authorization: 'Basic ' + Buffer.from(`${config.razorpayId}:${config.razorpaySecret}`).toString('base64'),
    'Content-Type': 'application/json'
  },
  ...(body ? {
    body: JSON.stringify(body)
  } : {})
});
export function checkoutReadiness(config, settings) {
  const blockers = [];
  if (!settings.admissionsOpen) blockers.push('Admissions are currently closed.');
  if (!settings.nextStartDate) blockers.push('Publish the next training start date.');else if (settings.nextStartDate < new Date(Date.now() + 19800000).toISOString().slice(0, 10)) blockers.push('Publish a current or future intake date; the previous start date has passed.');
  if (!config.demo) {
    if (!config.liveCheckout) blockers.push('Live checkout has not been enabled.');
    if (!config.razorpayId || !config.razorpaySecret || !config.webhookSecret) blockers.push('Configure Razorpay and the webhook secret.');
    if (!config.resendKey || !config.onboardingEmail || !config.communicationsEmail) blockers.push('Configure both verified email senders.');
    if (!settings.policiesApproved || !settings.privacyText || !settings.termsText || !settings.refundText) blockers.push('Publish and approve the privacy, terms and refund policies.');
    if (!settings.taxConfirmed || !settings.legalName || !settings.gstin || !settings.businessAddress || !settings.supplierState) blockers.push('Confirm GST applicability and configure legal billing details.');
    if (!settings.criteriaConfirmed) blockers.push('Confirm certificate completion criteria.');
  }
  return {
    ready: blockers.length === 0,
    blockers
  };
}
export function queueEmail(store, config, templateId, user, context = {}, idempotencyKey, scheduledAt) {
  const template = store.get('templates', templateId);
  if (!template) return null;
  const id = idempotencyKey || uid('email');
  if (store.get('outbox', id)) return store.get('outbox', id);
  const values = {
    name: user.name,
    brand: store.settings().brand,
    program: '',
    dashboard: `${config.url}/dashboard`,
    deadline: store.settings().checkinHour,
    ...context
  };
  const render = s => s.replace(/\{\{(\w+)\}\}/g, (_, key) => String(values[key] ?? ''));
  return store.put('outbox', {
    id,
    userId: user.id,
    to: user.email,
    sender: template.sender,
    subject: render(template.subject),
    body: render(template.body),
    status: config.demo ? 'preview' : 'queued',
    attempts: 0,
    createdAt: nowISO(),
    scheduledAt: scheduledAt || nowISO(),
    providerId: null
  });
}
export function completePayment(store, config, order, payment) {
  assert(payment.status === 'captured', 'Payment capture is still pending.', 409);
  assert(payment.order_id === (order.providerOrderId || order.id), 'Order mismatch.', 400);
  assert(payment.amount === order.amount && payment.currency === 'INR', 'Payment amount or currency does not match.', 400);
  return store.transaction(() => {
    const current = store.get('orders', order.id);
    if (['paid', 'refund_pending'].includes(current.status)) return current;
    assert(current.status !== 'refunded', 'This payment has been refunded.', 409);
    const enrollment = store.get('enrollments', order.userId);
    if (order.upgrade) {
      assert(enrollment?.program === 'foundation' && enrollment.status === 'active', 'No eligible enrollment to upgrade.', 409);
      store.put('enrollments', {
        ...enrollment,
        program: 'project',
        upgradeOrderId: order.id,
        upgradedAt: nowISO()
      });
    } else if (!enrollment || enrollment.status === 'refunded') {
      const application = store.get('applications', order.userId);
      store.put('enrollments', {
        id: order.userId,
        userId: order.userId,
        program: order.program,
        specialization: application.preference,
        baseOrderId: order.id,
        cohortId: order.cohortId || '',
        startDate: order.startDate || '',
        status: 'active',
        createdAt: nowISO()
      });
    } else {
      // Never silently grant a second enrollment if two different orders were captured.
      store.put('paymentExceptions', {
        id: order.id,
        userId: order.userId,
        reason: 'Additional captured order for an existing enrollment; founder reconciliation required.',
        createdAt: nowISO()
      });
    }
    const paid = store.put('orders', {
      ...current,
      status: 'paid',
      paymentId: payment.id,
      paidAt: nowISO(),
      tax: inclusiveTax(order.amount)
    });
    queueEmail(store, config, 'welcome', store.get('users', order.userId), {
      program: programById(order.program)?.label
    }, `welcome:${order.id}`);
    store.audit('payment-service', 'payment_captured', order.id, 'Amount, currency, order and capture verified.');
    return paid;
  });
}
export async function flushOutbox(store, config) {
  if (config.demo || !config.resendKey) return;
  const jobs = store.list('outbox').filter(x => x.status === 'queued' && new Date(x.scheduledAt).getTime() <= Date.now()).slice(0, 10);
  for (const job of jobs) {
    // Do not automatically replay an uncertain send beyond Resend's idempotency window.
    if (job.attempts && Date.now() - new Date(job.firstAttemptAt).getTime() > 23 * 3600000) {
      store.put('outbox', {
        ...job,
        status: 'needs_review'
      });
      continue;
    }
    const attempt = {
      ...job,
      firstAttemptAt: job.firstAttemptAt || nowISO(),
      attempts: job.attempts + 1
    };
    store.put('outbox', attempt);
    try {
      const from = job.sender === 'onboarding' ? config.onboardingEmail : config.communicationsEmail;
      assert(from, 'Email sender is not configured.');
      const result = await requestJSON('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.resendKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': job.id
        },
        body: JSON.stringify({
          from,
          to: [job.to],
          subject: job.subject,
          text: job.body,
          ...(config.replyTo ? {
            reply_to: config.replyTo
          } : {})
        })
      });
      store.put('outbox', {
        ...attempt,
        status: 'accepted',
        providerId: result.id,
        acceptedAt: nowISO()
      });
    } catch {
      store.put('outbox', {
        ...attempt,
        status: attempt.attempts >= 6 ? 'failed' : 'queued',
        scheduledAt: new Date(Date.now() + 60000 * 2 ** attempt.attempts).toISOString(),
        lastError: 'Provider request failed; inspect provider logs before retrying.'
      });
    }
    await new Promise(resolve => setTimeout(resolve, 600));
  }
}
export function applyEnrollmentRefund(store, order) {
  const e = store.get('enrollments', order.userId);
  if (!e) return;
  if (order.upgrade && e.upgradeOrderId === order.id) store.put('enrollments', {
    ...e,
    program: 'foundation',
    upgradeOrderId: null
  });else if (!order.upgrade && e.baseOrderId === order.id) store.put('enrollments', {
    ...e,
    status: 'refunded'
  });
}
