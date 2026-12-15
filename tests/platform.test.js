import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createHash, createHmac } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStore, seedDemo } from '../server/db.js';
import { createHandler } from '../server/app.js';
import { hmac, nowISO, currentWeek } from '../server/domain.js';
import { completePayment, applyEnrollmentRefund, checkoutReadiness, queueEmail } from '../server/providers.js';
async function fixture(t, {
  demo = true,
  seed = true
} = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'cape-test-'));
  const store = createStore(':memory:');
  if (seed) seedDemo(store);
  const config = {
    demo,
    production: false,
    url: 'http://localhost:3001',
    port: 3001,
    dataDir: dir,
    supabaseUrl: '',
    supabaseKey: '',
    adminEmail: '',
    razorpayId: '',
    razorpaySecret: '',
    webhookSecret: 'test-webhook',
    resendKey: '',
    onboardingEmail: '',
    communicationsEmail: '',
    replyTo: '',
    liveCheckout: false
  };
  const server = createServer(createHandler(store, config));
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    server.closeAllConnections();
    await new Promise(r => server.close(r));
    store.close();
    await rm(dir, {
      recursive: true,
      force: true
    });
  });
  async function req(path, {
    method = 'GET',
    body,
    cookie,
    raw,
    headers = {},
    redirect = 'follow'
  } = {}) {
    const r = await fetch(base + path, {
      method,
      redirect,
      headers: {
        Origin: config.url,
        ...(body ? {
          'Content-Type': 'application/json'
        } : {}),
        ...(cookie ? {
          Cookie: cookie
        } : {}),
        ...headers
      },
      body: raw || (body ? JSON.stringify(body) : undefined)
    });
    const text = await r.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
    return {
      status: r.status,
      data,
      headers: r.headers
    };
  }
  async function login(role) {
    const r = await req('/api/demo/login', {
      method: 'POST',
      body: {
        role
      }
    });
    assert.equal(r.status, 200);
    return r.headers.get('set-cookie').split(';')[0];
  }
  return {
    store,
    config,
    req,
    login
  };
}
test('database migration updates only the previously generated policy draft and demo contact', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'cape-policy-migration-'));
  const file = join(dir, 'platform.sqlite');
  let store = createStore(file);
  t.after(async () => {
    if (store) store.close();
    await rm(dir, {
      recursive: true,
      force: true
    });
  });
  store.put('settings', {
    ...store.settings(),
    privacyText: 'CAPE STUDIO PRIVACY NOTICE\nDraft for legal and business review.\nOld generated draft.',
    termsText: 'CAPE STUDIO TERMS OF ENROLLMENT\nDraft for legal and business review.\nOld generated draft.',
    supportEmail: 'support@example.com',
    publicVerificationNotice: 'Certificate verification displays the holder name, program, issue date and current certificate status. It does not expose contact or financial information.',
    policiesApproved: true
  });
  store.close();
  store = null;
  store = createStore(file);
  assert.match(store.settings().privacyText, /hello@trycape\.studio/);
  assert.doesNotMatch(store.settings().privacyText, /\[FULL LEGAL BUSINESS NAME\]/);
  assert.match(store.settings().termsText, /Governing law: India/);
  assert.equal(store.settings().supportEmail, 'hello@trycape.studio');
  assert.equal(store.settings().policiesApproved, false);
  assert.match(store.settings().publicVerificationNotice, /certificate ID/i);
});
const checkin = {
  week: 7,
  completed: 'Completed the scope assessment and evidence review.',
  learned: 'How to map evidence to security controls.',
  hours: 8,
  progress: 'on_track',
  blockers: '',
  nextGoals: 'Finish the assessment report.',
  links: ['https://example.com/evidence'],
  files: [],
  status: 'pending'
};
const application = {
  name: 'Test Applicant',
  state: 'Tamil Nadu',
  program: 'foundation',
  preference: 'soc',
  consent: true,
  goals: 'Build cybersecurity skills.'
};
test('private state and founder routes require the appropriate authenticated role', async t => {
  const {
    req,
    login
  } = await fixture(t);
  assert.equal((await req('/api/state')).status, 401);
  const cookie = await login('student');
  assert.equal((await req('/api/admin/settings', {
    method: 'PUT',
    body: {
      brand: 'X'
    },
    cookie
  })).status, 403);
  const state = (await req('/api/state', {
    cookie
  })).data;
  assert.equal(state.user.id, 'student-demo');
  assert.equal(state.users, undefined);
  assert(state.checkins.every(c => c.userId === 'student-demo'));
  assert.equal(state.adminNotes, undefined);
  assert.equal((await req('/api/orders/order-demo-1', {
    cookie
  })).status, 403);
  assert.equal((await req('/api/logout', {
    method: 'POST',
    body: {},
    cookie,
    headers: {
      Origin: 'https://evil.example'
    }
  })).status, 403);
});
test('founder cannot approve policies while legal review and refund terms remain drafts', async t => {
  const {
    req,
    login
  } = await fixture(t);
  const admin = await login('admin');
  const response = await req('/api/admin/settings', {
    method: 'PUT',
    body: {
      policiesApproved: true
    },
    cookie: admin
  });
  assert.equal(response.status, 400);
  assert.match(response.data.error, /legal review/i);
});
test('founder MFA verification requires a live pending challenge', async t => {
  const {
    req
  } = await fixture(t);
  const response = await req('/api/auth/admin-mfa', {
    method: 'POST',
    body: {
      code: '123456'
    }
  });
  assert.equal(response.status, 401);
});
test('pre-MFA founder sessions are invalidated in live mode', async t => {
  const {
    req,
    config,
    store
  } = await fixture(t);
  const user = store.get('users', 'admin-demo');
  const token = 'pre-mfa-session-token';
  const hash = createHash('sha256').update(token).digest('hex');
  store.db.prepare('INSERT INTO sessions(token_hash,user_id,expires,mfa_verified) VALUES(?,?,?,0)').run(hash, user.id, Date.now() + 3600000);
  config.demo = false;
  assert.equal((await req('/api/state', {
    cookie: `cape_session=${token}`
  })).status, 401);
  assert.equal(store.db.prepare('SELECT token_hash FROM sessions WHERE token_hash=?').get(hash), undefined);
});
test('live founder sign-in completes an authenticator challenge before issuing a session', async t => {
  const {
    req,
    config
  } = await fixture(t, {
    seed: false
  });
  const supabase = createServer((request, response) => {
    response.setHeader('Content-Type', 'application/json');
    if (request.url.startsWith('/auth/v1/token?')) {
      response.end(JSON.stringify({
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token'
      }));
    } else if (request.url === '/auth/v1/user') {
      response.end(JSON.stringify({
        id: 'founder-user',
        email: 'founder@example.com',
        email_confirmed_at: '2026-01-01T00:00:00Z',
        identities: [{
          provider: 'google'
        }],
        user_metadata: {
          full_name: 'CAPE Founder'
        }
      }));
    } else {
      response.writeHead(404);
      response.end('{}');
    }
  });
  await new Promise(resolve => supabase.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => supabase.close(resolve)));
  config.demo = false;
  config.supabaseUrl = `http://127.0.0.1:${supabase.address().port}`;
  config.supabaseKey = 'test-publishable-key';
  config.adminEmail = 'founder@example.com';
  config.adminTotpSecret = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';

  const start = await req('/api/auth/google', {
    redirect: 'manual'
  });
  assert.equal(start.status, 302);
  const authUrl = new URL(start.headers.get('location'));
  const callbackUrl = new URL(authUrl.searchParams.get('redirect_to'));
  const state = callbackUrl.searchParams.get('state');
  const oauthCookie = start.headers.get('set-cookie').split(';')[0];
  const callback = await req(`/api/auth/callback?state=${encodeURIComponent(state)}&code=mock-code`, {
    cookie: oauthCookie,
    redirect: 'manual'
  });
  assert.equal(callback.status, 302);
  assert.equal(callback.headers.get('location'), '/login?mfa=required');
  const mfaCookie = callback.headers.get('set-cookie').match(/cape_admin_mfa=[^;,]+/)[0];
  assert.match(mfaCookie, /^cape_admin_mfa=[a-f0-9]{64}$/);

  const key = Buffer.from('12345678901234567890');
  const counter = Math.floor(Date.now() / 30000);
  const movingFactor = Buffer.alloc(8);
  movingFactor.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac('sha1', key).update(movingFactor).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const code = String((digest.readUInt32BE(offset) & 0x7fffffff) % 1000000).padStart(6, '0');
  const invalidCode = String((Number(code) + 1) % 1000000).padStart(6, '0');
  const invalid = await req('/api/auth/admin-mfa', {
    method: 'POST',
    body: {
      code: invalidCode
    },
    cookie: mfaCookie
  });
  assert.equal(invalid.status, 401);
  const verified = await req('/api/auth/admin-mfa', {
    method: 'POST',
    body: {
      code
    },
    cookie: mfaCookie
  });
  assert.equal(verified.status, 200);
  const sessionCookie = verified.headers.get('set-cookie').match(/cape_session=[^;,]+/)[0];
  const stateResponse = await req('/api/state', {
    cookie: sessionCookie
  });
  assert.equal(stateResponse.data.user.role, 'admin');
  assert(Array.isArray(stateResponse.data.adminNotes));
});
test('changing an approved policy automatically withdraws approval', async t => {
  const {
    req,
    login,
    store
  } = await fixture(t);
  const admin = await login('admin');
  store.put('settings', {
    ...store.settings(),
    privacyText: 'Completed privacy notice.',
    termsText: 'Completed enrollment terms.',
    policiesApproved: true
  });
  const response = await req('/api/admin/settings', {
    method: 'PUT',
    body: {
      privacyText: 'Updated privacy notice.'
    },
    cookie: admin
  });
  assert.equal(response.status, 200);
  assert.equal(store.settings().policiesApproved, false);
});
test('live file upload fails closed when ClamAV is unavailable', async t => {
  const {
    req,
    login,
    config,
    store
  } = await fixture(t);
  const student = await login('student');
  config.demo = false;
  config.clamavHost = '';
  config.clamavPort = 3310;
  const response = await req('/api/files?name=notes.txt', {
    method: 'POST',
    cookie: student,
    raw: Buffer.from('safe text'),
    headers: {
      'Content-Type': 'application/octet-stream'
    }
  });
  assert.equal(response.status, 503);
  assert.equal(store.list('files', 'student-demo').length, 0);
});
test('check-ins save, lock, get manual feedback and preserve resubmission history', async t => {
  const {
    req,
    login,
    store
  } = await fixture(t);
  const student = await login('student');
  const admin = await login('admin');
  assert.equal(currentWeek(store.get('enrollments', 'student-demo')), 7);
  assert.equal((await req('/api/checkins', {
    method: 'POST',
    cookie: student,
    body: {
      week: 7,
      status: 'draft'
    }
  })).status, 200);
  assert.equal((await req('/api/checkins', {
    method: 'POST',
    cookie: student,
    body: checkin
  })).status, 200);
  assert.equal((await req('/api/checkins', {
    method: 'POST',
    cookie: student,
    body: checkin
  })).status, 409);
  assert.equal((await req('/api/admin/reviews', {
    method: 'POST',
    cookie: admin,
    body: {
      type: 'checkin',
      id: 'student-demo:7',
      status: 'revision',
      feedback: 'Add a specific control mapping.'
    }
  })).status, 200);
  assert.equal((await req('/api/checkins', {
    method: 'POST',
    cookie: student,
    body: {
      ...checkin,
      completed: 'Added a complete mapping to the relevant controls.'
    }
  })).status, 200);
  const c = store.get('checkins', 'student-demo:7');
  assert.equal(c.history.length, 1);
  assert.equal(c.history[0].feedback, 'Add a specific control mapping.');
  assert.equal(c.status, 'pending');
  assert.equal((await req('/api/checkins', {
    method: 'POST',
    cookie: student,
    body: {
      ...checkin,
      week: 8
    }
  })).status, 409);
  assert.equal(store.list('outbox').length, 1);
});
test('project phase locks preferences; unopened assessments cannot be submitted', async t => {
  const {
    req,
    login
  } = await fixture(t);
  const cookie = await login('student');
  assert.equal((await req('/api/preferences', {
    method: 'POST',
    cookie,
    body: {
      specialization: 'soc'
    }
  })).status, 409);
  assert.equal((await req('/api/submissions', {
    method: 'POST',
    cookie,
    body: {
      assessmentId: 'defense-1',
      response: 'My complete project defense.'
    }
  })).status, 403);
});
test('project allocation follows first preference, and milestone reviews persist', async t => {
  const {
    req,
    login,
    store
  } = await fixture(t);
  const admin = await login('admin'),
    student = await login('student');
  assert.equal((await req('/api/admin/projects/assign', {
    method: 'POST',
    cookie: admin,
    body: {
      userId: 'student-1',
      templateId: 'project-grc'
    }
  })).status, 400);
  assert.equal((await req('/api/admin/projects/assign', {
    method: 'POST',
    cookie: admin,
    body: {
      userId: 'student-1',
      templateId: 'project-soc',
      teamLabel: 'SOC A'
    }
  })).status, 201);
  assert.equal((await req('/api/project/milestone', {
    method: 'POST',
    cookie: student,
    body: {
      milestoneId: 'm-1',
      response: 'I have collected and reviewed the complete evidence set.',
      link: 'https://example.com/report',
      files: []
    }
  })).status, 200);
  assert.equal((await req('/api/admin/reviews', {
    method: 'POST',
    cookie: admin,
    body: {
      type: 'milestone',
      id: 'student-demo',
      milestoneId: 'm-1',
      status: 'approved',
      feedback: 'Evidence accepted.'
    }
  })).status, 200);
  assert.equal(store.get('studentProjects', 'student-demo').milestones[1].status, 'approved');
});
test('evidence uploads are private, file-type checked, and rejected across owners', async t => {
  const {
    req,
    login
  } = await fixture(t);
  const student = await login('student'),
    applicant = await login('applicant');
  const upload = await req('/api/files?name=notes.txt', {
    method: 'POST',
    cookie: student,
    raw: 'Private notes'
  });
  assert.equal(upload.status, 201);
  assert.equal((await req(`/api/files/${upload.data.id}`, {
    cookie: applicant
  })).status, 403);
  assert.equal((await req(`/api/files/${upload.data.id}`, {
    cookie: student
  })).data, 'Private notes');
  assert.equal((await req('/api/files?name=fake.pdf', {
    method: 'POST',
    cookie: student,
    raw: 'Not a PDF'
  })).status, 400);
  assert.equal((await req('/api/files?name=malware.exe', {
    method: 'POST',
    cookie: student,
    raw: 'abc'
  })).status, 400);
});
test('enrollment charges the exact server price, waits for capture, and is idempotent', async t => {
  const {
    req,
    login,
    store
  } = await fixture(t);
  const cookie = await login('applicant');
  assert.equal((await req('/api/applications', {
    method: 'POST',
    cookie,
    body: application
  })).status, 200);
  const o = (await req('/api/orders', {
    method: 'POST',
    cookie,
    body: {
      program: 'foundation',
      amount: 1
    }
  })).data;
  assert.equal(o.amount, 400000);
  assert.equal(store.get('enrollments', 'applicant-demo'), null);
  const again = (await req('/api/orders', {
    method: 'POST',
    cookie,
    body: {
      program: 'foundation'
    }
  })).data;
  assert.equal(again.id, o.id);
  assert.equal((await req('/api/demo/pay', {
    method: 'POST',
    cookie,
    body: {
      orderId: o.id
    }
  })).status, 200);
  assert.equal((await req('/api/demo/pay', {
    method: 'POST',
    cookie,
    body: {
      orderId: o.id
    }
  })).status, 200);
  assert.equal(store.get('enrollments', 'applicant-demo').program, 'foundation');
  assert.equal(store.list('outbox', 'applicant-demo').length, 1);
  assert.equal((await req('/api/preferences', {
    method: 'POST',
    cookie,
    body: {
      specialization: 'grc'
    }
  })).status, 200);
  const receipt = await req(`/api/receipts/${o.id}`, {
    cookie
  });
  assert.equal(receipt.status, 200);
  assert(receipt.data.includes('4,000.00'));
  assert(receipt.data.includes('not a GST tax invoice'));
});
test('upgrade uses an independently published price and does not reset the training clock', async t => {
  const {
    req,
    login,
    store
  } = await fixture(t);
  const cookie = await login('applicant'),
    admin = await login('admin');
  await req('/api/applications', {
    method: 'POST',
    cookie,
    body: application
  });
  const o = (await req('/api/orders', {
    method: 'POST',
    cookie,
    body: {
      program: 'foundation'
    }
  })).data;
  await req('/api/demo/pay', {
    method: 'POST',
    cookie,
    body: {
      orderId: o.id
    }
  });
  assert.equal((await req('/api/orders', {
    method: 'POST',
    cookie,
    body: {
      upgrade: true
    }
  })).status, 409);
  await req('/api/admin/settings', {
    method: 'PUT',
    cookie: admin,
    body: {
      upgradePrice: 450000
    }
  });
  const old = store.get('enrollments', 'applicant-demo');
  const u = (await req('/api/orders', {
    method: 'POST',
    cookie,
    body: {
      upgrade: true,
      amount: 1
    }
  })).data;
  assert.equal(u.amount, 450000);
  await req('/api/demo/pay', {
    method: 'POST',
    cookie,
    body: {
      orderId: u.id
    }
  });
  const upgraded = store.get('enrollments', 'applicant-demo');
  assert.equal(upgraded.program, 'project');
  assert.equal(upgraded.startDate, old.startDate);
});
test('certificate issuance gates completion, exposes minimal public data and supports revocation', async t => {
  const {
    req,
    login
  } = await fixture(t);
  const admin = await login('admin'),
    student = await login('student');
  assert.equal((await req('/api/admin/certificates', {
    method: 'POST',
    cookie: admin,
    body: {
      userId: 'student-demo',
      type: 'project'
    }
  })).status, 409);
  const result = await req('/api/admin/certificates', {
    method: 'POST',
    cookie: admin,
    body: {
      userId: 'student-demo',
      type: 'training'
    }
  });
  assert.equal(result.status, 201);
  const c = result.data;
  const again = await req('/api/admin/certificates', {
    method: 'POST',
    cookie: admin,
    body: {
      userId: 'student-demo',
      type: 'training'
    }
  });
  assert.equal(again.data.id, c.id);
  const pub = (await req(`/api/verify/${c.id}`)).data;
  assert.equal(pub.name, 'Arjun Mehta');
  assert.equal(pub.email, undefined);
  assert.equal(pub.userId, undefined);
  assert.equal(pub.demo, true);
  assert.equal((await req(`/api/verify/${c.id}/qr.svg`)).status, 200);
  assert((await req(`/api/certificates/${c.id}/print`, {
    cookie: student
  })).data.includes('DEMO - NOT A REAL CREDENTIAL'));
  await req(`/api/admin/certificates/${c.id}/revoke`, {
    method: 'POST',
    cookie: admin,
    body: {
      reason: 'Issued for a test only.'
    }
  });
  assert.equal((await req(`/api/verify/${c.id}`)).data.status, 'revoked');
});
test('founder can configure records, email templates, private notes and export permissions', async t => {
  const {
    req,
    login,
    store
  } = await fixture(t);
  const cookie = await login('admin');
  assert.equal((await req('/api/admin/records/cohorts', {
    method: 'PUT',
    cookie,
    body: {
      name: 'Invalid',
      startDate: '2026-99-99'
    }
  })).status, 400);
  assert.equal((await req('/api/admin/records/resources', {
    method: 'PUT',
    cookie,
    body: {
      title: 'New resource',
      phase: 'foundation',
      week: 1,
      content: 'A useful learning resource.'
    }
  })).status, 200);
  await req('/api/admin/templates/welcome', {
    method: 'PUT',
    cookie,
    body: {
      sender: 'onboarding',
      subject: 'Welcome, {{name}}',
      body: 'Welcome to {{brand}}. Your dashboard: {{dashboard}}'
    }
  });
  const r = await req('/api/admin/emails', {
    method: 'POST',
    cookie,
    body: {
      templateId: 'welcome',
      audience: 'individual',
      userId: 'student-demo'
    }
  });
  assert.equal(r.data.count, 1);
  assert.equal(store.list('outbox')[0].status, 'preview');
  assert(store.list('outbox')[0].subject.includes('Arjun'));
  await req('/api/admin/students/student-demo', {
    method: 'PUT',
    cookie,
    body: {
      note: 'Founder-only note'
    }
  });
  const student = await login('student');
  assert.equal((await req('/api/state', {
    cookie: student
  })).data.adminNotes, undefined);
  assert.equal((await req('/api/admin/exports/finance.csv', {
    cookie
  })).status, 200);
  await req('/api/admin/settings', {
    method: 'PUT',
    cookie,
    body: {
      exportsEnabled: false
    }
  });
  assert.equal((await req('/api/admin/exports/finance.csv', {
    cookie
  })).status, 403);
});
test('post-start refunds require an explicit exception and revoke only the linked enrollment', async t => {
  const {
    req,
    login,
    store
  } = await fixture(t);
  const cookie = await login('admin');
  assert.equal((await req('/api/admin/refunds/order-demo-0', {
    method: 'POST',
    cookie,
    body: {
      reason: 'Requested a full refund.'
    }
  })).status, 409);
  assert.equal((await req('/api/admin/refunds/order-demo-0', {
    method: 'POST',
    cookie,
    body: {
      reason: 'Approved legal exception.',
      policyException: true
    }
  })).status, 200);
  assert.equal(store.get('enrollments', 'student-demo').status, 'refunded');
  const duplicate = {
    id: 'duplicate-paid',
    userId: 'student-1',
    amount: 800000,
    program: 'project',
    status: 'paid'
  };
  store.put('orders', duplicate);
  applyEnrollmentRefund(store, duplicate);
  assert.equal(store.get('enrollments', 'student-1').status, 'active');
});
test('signed webhooks activate once; tampering, mismatched amounts and stale failure events are safe', async t => {
  const {
    req,
    store,
    config
  } = await fixture(t, {
    demo: false
  });
  store.put('users', {
    id: 'web-user',
    role: 'student',
    name: 'Webhook Student',
    email: 'web@example.com'
  });
  store.put('applications', {
    id: 'web-user',
    userId: 'web-user',
    preference: 'grc'
  });
  const order = {
    id: 'local-order',
    userId: 'web-user',
    providerOrderId: 'order_test',
    program: 'project',
    amount: 800000,
    currency: 'INR',
    status: 'created',
    startDate: store.settings().nextStartDate,
    cohortId: 'cohort-next'
  };
  store.put('orders', order);
  const pay = {
    id: 'pay_test',
    order_id: 'order_test',
    amount: 800000,
    currency: 'INR',
    status: 'captured'
  };
  async function webhook(event, payment, id, signature) {
    const raw = JSON.stringify({
      event,
      payload: {
        payment: {
          entity: payment
        }
      }
    });
    return req('/api/webhooks/razorpay', {
      method: 'POST',
      raw,
      headers: {
        'x-razorpay-signature': signature || hmac(raw, config.webhookSecret),
        'x-razorpay-event-id': id
      }
    });
  }
  assert.equal((await webhook('payment.captured', pay, 'bad', 'bad')).status, 401);
  assert.equal((await webhook('payment.captured', {
    ...pay,
    amount: 1
  }, 'wrong-amount')).status, 400);
  assert.equal(store.get('enrollments', 'web-user'), null);
  assert.equal((await webhook('payment.captured', pay, 'event-1')).status, 200);
  assert.equal((await webhook('payment.captured', pay, 'event-1')).data.duplicate, true);
  await webhook('payment.failed', {
    ...pay,
    status: 'failed'
  }, 'event-2');
  assert.equal(store.get('orders', 'local-order').status, 'paid');
  assert.equal(store.list('outbox', 'web-user').length, 1);
  store.put('orders', {
    ...store.get('orders', 'local-order'),
    status: 'refund_pending'
  });
  completePayment(store, config, store.get('orders', 'local-order'), pay);
  assert.equal(store.get('orders', 'local-order').status, 'refund_pending');
});
test('live checkout remains blocked without explicit provider, policy and tax setup', async t => {
  const {
    config,
    store,
    req
  } = await fixture(t, {
    demo: false
  });
  assert.equal(checkoutReadiness(config, store.settings()).ready, false);
  assert.equal((await req('/api/demo/login', {
    method: 'POST',
    body: {
      role: 'admin'
    }
  })).status, 404);
  const expired = {
    ...store.settings(),
    nextStartDate: '2020-01-01'
  };
  assert.equal(checkoutReadiness({
    ...config,
    demo: true
  }, expired).ready, false);
});
test('email jobs are deduplicated by lifecycle event key', async t => {
  const {
    store,
    config
  } = await fixture(t);
  const user = store.get('users', 'student-demo');
  queueEmail(store, config, 'welcome', user, {}, 'event-one');
  queueEmail(store, config, 'welcome', user, {}, 'event-one');
  assert.equal(store.list('outbox').length, 1);
});
