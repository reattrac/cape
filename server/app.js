import { createHash, randomBytes } from 'node:crypto';
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { resolve, extname, join } from 'node:path';
import { PROGRAMS, SPECIALIZATIONS, CURRICULUM, programById } from '../shared/catalog.js';
import { assert, HttpError, text, integer, link, validDate, uid, nowISO, safeEqual, totpCounter, verifySignature, inclusiveTax, currentWeek, weekDeadline, certificateEligibility, toCsv, startTimestamp } from './domain.js';
import { requestJSON, razorpay, completePayment, checkoutReadiness, queueEmail, applyEnrollmentRefund } from './providers.js';
import { qrSvg } from './qr.js';
import { scanWithClamAV } from './uploads.js';
const sha = v => createHash('sha256').update(v).digest('hex');
const escapeHtml = v => String(v ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
})[c]);
const safeUser = user => user ? {
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role
} : null;
const publicSettings = s => Object.fromEntries(['brand', 'tagline', 'supportEmail', 'nextStartDate', 'admissionsOpen', 'checkinHour', 'upgradePrice', 'enabledSpecializations', 'passScore', 'allCheckinsRequired', 'criteriaConfirmed', 'attendanceMode', 'policiesApproved', 'placementDescription', 'privacyText', 'termsText', 'refundText', 'publicVerificationNotice', 'legalName', 'gstin', 'businessAddress'].map(k => [k, s[k]]));
async function rawBody(req, max = 1024 * 1024) {
  let n = 0;
  const chunks = [];
  for await (const chunk of req) {
    n += chunk.length;
    assert(n <= max, 'Request is too large.', 413);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}
async function jsonBody(req) {
  assert((req.headers['content-type'] || '').includes('application/json'), 'Use application/json.', 415);
  try {
    return JSON.parse((await rawBody(req)).toString() || '{}');
  } catch (e) {
    if (e.status) throw e;
    throw new HttpError(400, 'Invalid JSON.');
  }
}
const cookies = req => Object.fromEntries((req.headers.cookie || '').split(';').map(x => x.trim().split('=')));
export function createHandler(store, config) {
  const rate = new Map();
  const adminMfaChallenges = new Map();
  let lastAdminMfaCounter = -1;
  function send(res, status, body, type = 'application/json') {
    res.writeHead(status, {
      'Content-Type': type + '; charset=utf-8'
    });
    res.end(type === 'application/json' ? JSON.stringify(body) : body);
  }
  function sessionUser(req) {
    const token = cookies(req).cape_session;
    if (!token) return null;
    const row = store.db.prepare('SELECT user_id, mfa_verified FROM sessions WHERE token_hash=? AND expires>?').get(sha(token), Date.now());
    if (!row) return null;
    const user = store.get('users', row.user_id);
    if (user?.role === 'admin' && !config.demo && !row.mfa_verified) {
      store.db.prepare('DELETE FROM sessions WHERE token_hash=?').run(sha(token));
      return null;
    }
    return user;
  }
  function setSession(res, user, mfaVerified = false) {
    const token = randomBytes(32).toString('hex');
    store.db.prepare('INSERT INTO sessions(token_hash,user_id,expires,mfa_verified) VALUES(?,?,?,?)').run(sha(token), user.id, Date.now() + 8 * 3600000, (config.demo && user.role === 'admin') || mfaVerified ? 1 : 0);
    res.setHeader('Set-Cookie', `cape_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800${config.url.startsWith('https:') ? '; Secure' : ''}`);
  }
  function owned(collection, id, user) {
    const record = store.get(collection, id);
    assert(record, 'Record not found.', 404);
    assert(user.role === 'admin' || record.userId === user.id, 'Access denied.', 403);
    return record;
  }
  function active(user) {
    const e = store.get('enrollments', user.id);
    assert(e?.status === 'active', 'An active enrollment is required.', 403);
    return e;
  }
  function allowedFiles(files, user) {
    assert(Array.isArray(files) && files.length <= 5, 'Attach up to five files.');
    return files.map(id => {
      assert(typeof id === 'string', 'Invalid attachment.');
      const f = owned('files', id, user);
      return f.id;
    });
  }
  function publicCertificate(cert) {
    return {
      id: cert.id,
      name: cert.name,
      program: cert.program,
      type: cert.type,
      specialization: cert.specialization,
      issuedAt: cert.issuedAt,
      status: cert.status,
      brand: store.settings().brand,
      demo: cert.demo
    };
  }
  function eligibility(userId, type) {
    return certificateEligibility({
      enrollment: store.get('enrollments', userId),
      type,
      checkins: store.list('checkins', userId),
      assessments: store.list('assessments'),
      submissions: store.list('submissions', userId),
      project: store.get('studentProjects', userId),
      settings: store.settings()
    });
  }
  function missingCheckins(e) {
    if (!e.startDate || e.status !== 'active') return [];
    const all = store.list('checkins', e.userId);
    const weeks = programById(e.program).weeks;
    return Array.from({
      length: Math.min(weeks, Math.max(0, currentWeek(e)))
    }, (_, i) => i + 1).filter(w => new Date(weekDeadline(e.startDate, w, store.settings().checkinHour)).getTime() < Date.now() && !all.some(c => c.week === w && c.status !== 'draft'));
  }
  function getState(user) {
    const common = {
      user: safeUser(user),
      demo: config.demo,
      settings: publicSettings(store.settings()),
      programs: PROGRAMS,
      specializations: SPECIALIZATIONS,
      curriculum: CURRICULUM,
      serverTime: nowISO()
    };
    if (user.role === 'admin') {
      const names = ['applications', 'enrollments', 'orders', 'checkins', 'submissions', 'cohorts', 'sessions', 'resources', 'assessments', 'projectTemplates', 'studentProjects', 'certificates', 'outbox', 'templates', 'announcements', 'attendance', 'upgradeRequests', 'paymentExceptions', 'files', 'adminNotes', 'audit'];
      const data = Object.fromEntries(names.map(n => [n, store.list(n)]));
      return {
        ...common,
        ...data,
        users: store.list('users').map(safeUser),
        settings: store.settings(),
        readiness: checkoutReadiness(config, store.settings()),
        integrations: {
          google: Boolean(config.supabaseUrl && config.supabaseKey),
          razorpay: Boolean(config.razorpayId && config.razorpaySecret && config.webhookSecret),
          resend: Boolean(config.resendKey && config.onboardingEmail && config.communicationsEmail)
        },
        enrollments: data.enrollments.map(e => ({
          ...e,
          week: currentWeek(e),
          missedWeeks: missingCheckins(e)
        })),
        eligibility: store.list('enrollments').map(e => ({
          userId: e.userId,
          training: eligibility(e.userId, 'training'),
          project: eligibility(e.userId, 'project')
        }))
      };
    }
    const e = store.get('enrollments', user.id),
      week = currentWeek(e);
    const phaseVisible = r => r.phase === 'foundation' || e?.program === 'project';
    return {
      ...common,
      enrollment: e ? {
        ...e,
        week,
        missedWeeks: missingCheckins(e),
        deadline: e.startDate && week > 0 ? weekDeadline(e.startDate, Math.min(week, programById(e.program).weeks), store.settings().checkinHour) : null
      } : null,
      application: store.get('applications', user.id),
      cohort: e?.cohortId ? store.get('cohorts', e.cohortId) : null,
      checkins: store.list('checkins', user.id),
      submissions: store.list('submissions', user.id),
      orders: store.list('orders', user.id),
      files: store.list('files', user.id),
      sessions: e?.status === 'active' ? store.list('sessions').filter(s => (!s.cohortId || s.cohortId === e.cohortId) && phaseVisible(s)) : [],
      resources: e?.status === 'active' ? store.list('resources').filter(r => phaseVisible(r) && r.week <= week) : [],
      assessments: e?.status === 'active' ? store.list('assessments').filter(a => phaseVisible(a) && (!a.specialization || a.specialization === e.specialization)) : [],
      project: e?.program === 'project' && week >= 5 ? store.get('studentProjects', user.id) : null,
      attendance: store.list('attendance', user.id),
      announcements: e ? store.list('announcements') : [],
      certificates: store.list('certificates', user.id),
      eligibility: {
        training: eligibility(user.id, 'training'),
        project: eligibility(user.id, 'project')
      },
      upgradeRequest: store.get('upgradeRequests', user.id)
    };
  }
  function validateRecord(collection, b) {
    const id = b.id ? text(b.id, 'ID', {
      max: 100
    }) : uid(collection);
    const title = () => text(b.title, 'Title', {
      min: 3,
      max: 180
    });
    if (collection === 'cohorts') return {
      id,
      name: text(b.name, 'Cohort name', {
        min: 2,
        max: 120
      }),
      startDate: validDate(b.startDate),
      mentor: text(b.mentor || '', 'Mentor', {
        max: 180
      }),
      description: text(b.description || '', 'Description')
    };
    if (collection === 'sessions') {
      assert(!b.cohortId || store.get('cohorts', b.cohortId), 'Choose an existing cohort.');
      assert(!isNaN(Date.parse(b.startsAt)), 'Choose a session date.');
      return {
        id,
        title: title(),
        cohortId: b.cohortId || '',
        startsAt: new Date(b.startsAt).toISOString(),
        minutes: integer(b.minutes, 'Minutes', 30, 240),
        host: text(b.host || '', 'Host', {
          max: 180
        }),
        url: link(b.url),
        notes: text(b.notes || '', 'Notes'),
        phase: b.phase === 'project' ? 'project' : 'foundation'
      };
    }
    if (collection === 'resources') return {
      id,
      title: title(),
      phase: b.phase === 'project' ? 'project' : 'foundation',
      week: integer(b.week, 'Week', 1, 12),
      type: text(b.type || 'Guide', 'Type', {
        max: 40
      }),
      url: link(b.url),
      content: text(b.content || '', 'Content', {
        max: 20000
      })
    };
    if (collection === 'announcements') return {
      id,
      title: title(),
      body: text(b.body, 'Announcement', {
        min: 5,
        max: 8000
      }),
      createdAt: nowISO()
    };
    if (collection === 'assessments') {
      assert(['assignment', 'exam', 'defense'].includes(b.kind), 'Invalid assessment type.');
      assert(!b.specialization || SPECIALIZATIONS.some(s => s.id === b.specialization), 'Invalid specialization.');
      return {
        id,
        title: title(),
        kind: b.kind,
        phase: b.phase === 'project' ? 'project' : 'foundation',
        week: integer(b.week, 'Week', 1, 12),
        required: Boolean(b.required),
        specialization: b.specialization || '',
        instructions: text(b.instructions, 'Instructions', {
          min: 5,
          max: 15000
        }),
        maxScore: 100
      };
    }
    if (collection === 'projectTemplates') {
      assert(SPECIALIZATIONS.some(s => s.id === b.specialization), 'Invalid specialization.');
      assert(['simulated', 'internal', 'client'].includes(b.type), 'Invalid project type.');
      assert(['individual', 'team'].includes(b.format), 'Invalid format.');
      const milestones = Array.isArray(b.milestones) ? b.milestones : [];
      assert(milestones.length > 0 && milestones.length <= 8, 'Provide 1-8 milestones.');
      return {
        id,
        title: title(),
        specialization: b.specialization,
        type: b.type,
        format: b.format,
        brief: text(b.brief, 'Brief', {
          min: 10,
          max: 10000
        }),
        scope: text(b.scope, 'Authorized scope', {
          min: 10,
          max: 10000
        }),
        deliverables: text(b.deliverables, 'Deliverables', {
          min: 5,
          max: 5000
        }),
        mentor: text(b.mentor || '', 'Mentor', {
          max: 180
        }),
        milestones: milestones.map(x => text(x, 'Milestone', {
          min: 3,
          max: 200
        })),
        clientAuthorizationConfirmed: Boolean(b.clientAuthorizationConfirmed),
        portfolioRules: text(b.portfolioRules || '', 'Portfolio rules', {
          max: 5000
        })
      };
    }
    throw new HttpError(404, 'Unknown collection.');
  }
  return async function handler(req, res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (config.production) res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' https://checkout.razorpay.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://*.razorpay.com; connect-src 'self' https://*.razorpay.com; frame-src https://*.razorpay.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
    if (config.url.startsWith('https:')) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    const u = new URL(req.url, 'http://localhost'),
      p = u.pathname,
      method = req.method;
    try {
      if (!p.startsWith('/api/')) {
        assert(method === 'GET' || method === 'HEAD', 'Method not allowed.', 405);
        const file = p.includes('.') ? resolve('dist', '.' + decodeURIComponent(p)) : resolve('dist/index.html');
        assert(file.startsWith(resolve('dist') + '/'), 'Not found.', 404);
        try {
          const content = await readFile(file);
          const types = {
            '.html': 'text/html',
            '.js': 'text/javascript',
            '.css': 'text/css',
            '.svg': 'image/svg+xml',
            '.png': 'image/png',
            '.ico': 'image/x-icon',
            '.json': 'application/json'
          };
          res.writeHead(200, {
            'Content-Type': types[extname(file)] || 'application/octet-stream',
            'Cache-Control': p.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache'
          });
          res.end(method === 'HEAD' ? undefined : content);
          return;
        } catch {
          throw new HttpError(404, 'Build the frontend with npm run build, or use npm run dev.');
        }
      }
      res.setHeader('Cache-Control', 'no-store');
      const key = (req.socket.remoteAddress || 'unknown') + (p.startsWith('/api/auth') ? ':auth' : ':api');
      let limit = rate.get(key);
      if (!limit || limit.until < Date.now()) limit = {
        count: 0,
        until: Date.now() + 60000
      };
      limit.count++;
      rate.set(key, limit);
      assert(limit.count <= (p.startsWith('/api/auth') ? 30 : 400), 'Too many requests. Please try again in a minute.', 429);
      if (rate.size > 10000) for (const [k, v] of rate) if (v.until < Date.now()) rate.delete(k);
      if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && p !== '/api/webhooks/razorpay') {
        const origin = req.headers.origin;
        const allowed = [new URL(config.url).origin, ...(config.demo ? ['http://localhost:5173', 'http://127.0.0.1:5173', `http://127.0.0.1:${config.port}`, `http://localhost:${config.port}`] : [])];
        assert(origin && allowed.includes(origin), 'Request origin is not allowed.', 403);
      }
      if (p === '/api/health' && method === 'GET') return send(res, 200, {
        ok: true,
        demo: config.demo
      });
      if (p === '/api/config' && method === 'GET') return send(res, 200, {
        demo: config.demo,
        settings: publicSettings(store.settings()),
        programs: PROGRAMS,
        specializations: SPECIALIZATIONS,
        curriculum: CURRICULUM,
        googleConfigured: Boolean(config.supabaseUrl && config.supabaseKey),
        checkoutAvailable: checkoutReadiness(config, store.settings()).ready
      });
      if (p === '/api/me' && method === 'GET') return send(res, 200, {
        user: safeUser(sessionUser(req)),
        demo: config.demo
      });
      if (p === '/api/demo/login' && method === 'POST') {
        assert(config.demo, 'Not found.', 404);
        const b = await jsonBody(req);
        assert(['admin', 'student', 'applicant'].includes(b.role), 'Invalid demo role.');
        let id = b.role === 'admin' ? 'admin-demo' : b.role === 'student' ? 'student-demo' : 'applicant-demo';
        let user = store.get('users', id);
        if (!user) user = store.put('users', {
          id,
          name: 'Demo Applicant',
          email: 'applicant@example.com',
          role: 'student',
          createdAt: nowISO()
        });
        setSession(res, user);
        return send(res, 200, {
          user: safeUser(user)
        });
      }
      if (p === '/api/auth/google' && method === 'GET') {
        assert(!config.demo, 'Use the clearly labeled demo sign-in.', 400);
        assert(config.supabaseUrl && config.supabaseKey, 'Google sign-in is not configured.', 503);
        const state = randomBytes(24).toString('hex'),
          verifier = randomBytes(48).toString('base64url');
        store.db.prepare('INSERT INTO oauth_states VALUES(?,?,?)').run(state, verifier, Date.now() + 600000);
        res.setHeader('Set-Cookie', `cape_oauth=${state}; HttpOnly; SameSite=Lax; Path=/api/auth; Max-Age=600${config.url.startsWith('https:') ? '; Secure' : ''}`);
        const target = new URL(`${config.supabaseUrl}/auth/v1/authorize`);
        target.searchParams.set('provider', 'google');
        target.searchParams.set('redirect_to', `${config.url}/api/auth/callback?state=${state}`);
        target.searchParams.set('code_challenge', createHash('sha256').update(verifier).digest('base64url'));
        target.searchParams.set('code_challenge_method', 's256');
        res.writeHead(302, {
          Location: target.toString()
        });
        return res.end();
      }
      if (p === '/api/auth/callback' && method === 'GET') {
        const state = u.searchParams.get('state');
        assert(state && safeEqual(state, cookies(req).cape_oauth), 'Sign-in state is invalid. Please sign in again.', 400);
        const saved = store.db.prepare('SELECT verifier FROM oauth_states WHERE state=? AND expires>?').get(state, Date.now());
        assert(saved, 'Sign-in has expired. Please retry.', 400);
        store.db.prepare('DELETE FROM oauth_states WHERE state=?').run(state);
        const code = u.searchParams.get('code');
        assert(code, 'Google sign-in was cancelled or failed.', 400);
        const tokens = await requestJSON(`${config.supabaseUrl}/auth/v1/token?grant_type=pkce`, {
          method: 'POST',
          headers: {
            apikey: config.supabaseKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            auth_code: code,
            code_verifier: saved.verifier
          })
        });
        const verified = await requestJSON(`${config.supabaseUrl}/auth/v1/user`, {
          headers: {
            apikey: config.supabaseKey,
            Authorization: `Bearer ${tokens.access_token}`
          }
        });
        assert(verified.id && verified.email_confirmed_at && verified.identities?.some(x => x.provider === 'google'), 'A verified Google account is required.', 403);
        const old = store.get('users', verified.id),
          email = verified.email.toLowerCase();
        const user = store.put('users', {
          id: verified.id,
          name: verified.user_metadata?.full_name || email.split('@')[0],
          email,
          role: email === config.adminEmail ? 'admin' : 'student',
          createdAt: old?.createdAt || nowISO()
        });
        if (user.role === 'admin') {
          if (!/^[A-Z2-7]{16,}$/.test(config.adminTotpSecret || '')) {
            res.writeHead(302, {
              Location: '/login?mfa=setup-required'
            });
            return res.end();
          }
          const now = Date.now();
          for (const [challenge, pending] of adminMfaChallenges) if (pending.expires <= now) adminMfaChallenges.delete(challenge);
          assert(adminMfaChallenges.size < 100, 'Too many pending administrator sign-ins. Try again shortly.', 503);
          const challenge = randomBytes(32).toString('hex');
          adminMfaChallenges.set(challenge, {
            user,
            expires: now + 5 * 60 * 1000,
            attempts: 0
          });
          res.setHeader('Set-Cookie', [
            'cape_oauth=; HttpOnly; SameSite=Lax; Path=/api/auth; Max-Age=0',
            `cape_admin_mfa=${challenge}; HttpOnly; SameSite=Lax; Path=/api/auth; Max-Age=300${config.url.startsWith('https:') ? '; Secure' : ''}`
          ]);
          res.writeHead(302, {
            Location: '/login?mfa=required'
          });
          return res.end();
        }
        setSession(res, user);
        res.writeHead(302, {
          Location: user.role === 'admin' ? '/admin' : '/dashboard'
        });
        return res.end();
      }
      if (p === '/api/auth/admin-mfa' && method === 'POST') {
        const challenge = cookies(req).cape_admin_mfa;
        const pending = adminMfaChallenges.get(challenge);
        assert(pending && pending.expires > Date.now(), 'Administrator sign-in expired. Please sign in again.', 401);
        const body = await jsonBody(req);
        const counter = totpCounter(config.adminTotpSecret, body.code);
        if (counter === null || counter <= lastAdminMfaCounter) {
          pending.attempts++;
          if (pending.attempts >= 5) adminMfaChallenges.delete(challenge);
          assert(false, 'The verification code is invalid. Check your authenticator and try again.', 401);
        }
        lastAdminMfaCounter = counter;
        adminMfaChallenges.delete(challenge);
        setSession(res, pending.user, true);
        store.audit(pending.user.id, 'admin_mfa_login', 'session');
        const sessionCookie = res.getHeader('Set-Cookie');
        res.setHeader('Set-Cookie', [
          sessionCookie,
          'cape_admin_mfa=; HttpOnly; SameSite=Lax; Path=/api/auth; Max-Age=0'
        ]);
        return send(res, 200, {
          user: safeUser(pending.user)
        });
      }
      if (p === '/api/webhooks/razorpay' && method === 'POST') {
        assert(!config.demo && config.webhookSecret, 'Webhook not enabled.', 404);
        const raw = await rawBody(req);
        assert(verifySignature(raw, req.headers['x-razorpay-signature'], config.webhookSecret), 'Invalid webhook signature.', 401);
        let event;
        try {
          event = JSON.parse(raw.toString());
        } catch {
          throw new HttpError(400, 'Invalid webhook payload.');
        }
        const eventId = req.headers['x-razorpay-event-id'] || sha(raw);
        if (store.db.prepare('SELECT id FROM webhook_events WHERE id=?').get(eventId)) return send(res, 200, {
          received: true,
          duplicate: true
        });
        const pay = event.payload?.payment?.entity;
        const order = pay ? store.list('orders').find(x => x.providerOrderId === pay.order_id) : null;
        if ((event.event === 'payment.captured' || event.event === 'order.paid') && order && pay) completePayment(store, config, order, pay);
        if (event.event === 'payment.failed' && order && !['paid', 'refunded', 'refund_pending'].includes(order.status)) store.put('orders', {
          ...order,
          status: 'failed'
        });
        if (event.event === 'refund.processed') {
          const refund = event.payload?.refund?.entity;
          const original = store.list('orders').find(o => o.paymentId === refund?.payment_id);
          if (original && refund.amount === original.amount) {
            store.put('orders', {
              ...original,
              status: 'refunded',
              refundId: refund.id,
              refundedAt: nowISO()
            });
            applyEnrollmentRefund(store, original);
          }
        }
        store.db.prepare('INSERT OR IGNORE INTO webhook_events VALUES(?,?)').run(eventId, nowISO());
        return send(res, 200, {
          received: true
        });
      }
      let match = p.match(/^\/api\/verify\/([^/]+)(\/qr.svg)?$/);
      if (match && method === 'GET') {
        const cert = store.get('certificates', decodeURIComponent(match[1]));
        assert(cert, 'No certificate was found for this ID.', 404);
        if (match[2]) {
          res.setHeader('Content-Type', 'image/svg+xml');
          return res.end(qrSvg(`${config.url}/verify/${cert.id}`));
        }
        return send(res, 200, publicCertificate(cert));
      }
      const user = sessionUser(req);
      assert(user, 'Please sign in to continue.', 401);
      if (p === '/api/logout' && method === 'POST') {
        store.db.prepare('DELETE FROM sessions WHERE token_hash=?').run(sha(cookies(req).cape_session || ''));
        res.setHeader('Set-Cookie', 'cape_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
        return send(res, 200, {
          ok: true
        });
      }
      if (p === '/api/state' && method === 'GET') return send(res, 200, getState(user));
      if (p === '/api/files' && method === 'POST') {
        const name = text(u.searchParams.get('name') || '', 'Filename', {
          min: 1,
          max: 180
        }).replace(/[^a-zA-Z0-9_. -]/g, '_');
        const extension = extname(name).toLowerCase();
        assert(['.pdf', '.png', '.jpg', '.jpeg', '.txt', '.md', '.csv'].includes(extension), 'Allowed files: PDF, PNG, JPG, TXT, MD and CSV.');
        const all = store.list('files', user.id);
        assert(all.length < 100, 'Attachment limit reached. Contact the administrator.');
        const data = await rawBody(req, 8 * 1024 * 1024);
        assert(data.length > 0, 'The file is empty.');
        assert(all.reduce((n, f) => n + f.size, 0) + data.length <= 100 * 1024 * 1024, 'Your storage allowance is full.');
        if (extension === '.pdf') assert(data.subarray(0, 5).toString() === '%PDF-', 'Invalid PDF file.');
        if (extension === '.png') assert(data.subarray(0, 8).toString('hex') === '89504e470d0a1a0a', 'Invalid PNG file.');
        if (['.jpg', '.jpeg'].includes(extension)) assert(data[0] === 255 && data[1] === 216, 'Invalid JPEG file.');
        if (!config.demo) await scanWithClamAV(data, config);
        const id = uid('file');
        await mkdir(join(config.dataDir, 'uploads'), {
          recursive: true
        });
        await writeFile(join(config.dataDir, 'uploads', id), data, {
          mode: 0o600
        });
        const f = store.put('files', {
          id,
          userId: user.id,
          name,
          size: data.length,
          createdAt: nowISO()
        });
        return send(res, 201, f);
      }
      match = p.match(/^\/api\/files\/([^/]+)$/);
      if (match && method === 'GET') {
        const f = owned('files', match[1], user);
        const data = await readFile(join(config.dataDir, 'uploads', f.id));
        res.writeHead(200, {
          'Content-Type': 'application/octet-stream',
          'Content-Disposition': `attachment; filename="${f.name.replace(/["\r\n]/g, '_')}"`
        });
        return res.end(data);
      }
      if (p === '/api/applications' && method === 'POST') {
        assert(user.role === 'student', 'Use a student account to enroll.', 403);
        assert(!store.get('enrollments', user.id) || store.get('enrollments', user.id).status === 'refunded', 'You already have an enrollment. Use the upgrade option instead.', 409);
        const b = await jsonBody(req);
        assert(programById(b.program), 'Choose a program.');
        assert(store.settings().enabledSpecializations.includes(b.preference), 'Choose an available first preference.');
        assert(b.consent === true, 'Accept the terms and privacy notice.');
        const record = {
          id: user.id,
          userId: user.id,
          name: text(b.name, 'Full name', {
            min: 2,
            max: 120
          }),
          email: user.email,
          phone: text(b.phone || '', 'Phone', {
            max: 30
          }),
          city: text(b.city || '', 'City', {
            max: 100
          }),
          state: text(b.state || '', 'State', {
            min: 2,
            max: 100
          }),
          college: text(b.college || '', 'College', {
            max: 180
          }),
          degree: text(b.degree || '', 'Degree', {
            max: 180
          }),
          graduation: text(b.graduation || '', 'Graduation year', {
            max: 4
          }),
          experience: text(b.experience || 'Beginner', 'Experience', {
            max: 100
          }),
          goals: text(b.goals || '', 'Goals', {
            max: 3000
          }),
          availability: text(b.availability || '', 'Availability', {
            max: 300
          }),
          program: b.program,
          preference: b.preference,
          secondPreference: SPECIALIZATIONS.some(x => x.id === b.secondPreference) ? b.secondPreference : '',
          consent: true,
          policyAcceptedAt: nowISO(),
          createdAt: store.get('applications', user.id)?.createdAt || nowISO()
        };
        store.put('applications', record);
        store.put('users', {
          ...user,
          name: record.name
        });
        store.audit(user.id, 'application_saved', user.id);
        return send(res, 200, record);
      }
      if (p === '/api/orders' && method === 'POST') {
        const b = await jsonBody(req),
          settings = store.settings(),
          ready = checkoutReadiness(config, settings);
        assert(ready.ready, config.demo ? ready.blockers.join(' ') : 'Enrollment checkout is not open yet. Please contact the organization.', 409);
        const app = store.get('applications', user.id);
        assert(app, 'Complete your application first.');
        assert(settings.enabledSpecializations.includes(app.preference), 'Your preferred specialization is not currently available. Please contact support.', 409);
        const enrollment = store.get('enrollments', user.id);
        let program = b.program,
          amount;
        if (b.upgrade) {
          assert(enrollment?.status === 'active' && enrollment.program === 'foundation', 'You are not eligible for this upgrade.', 409);
          assert(currentWeek(enrollment) <= 4, 'Self-service upgrades close after foundation week four. Contact the founder to agree a new project schedule.', 409);
          assert(Number.isSafeInteger(settings.upgradePrice) && settings.upgradePrice > 0, 'Upgrade pricing has not been published yet.', 409);
          program = 'project';
          amount = settings.upgradePrice;
        } else {
          assert(!enrollment || enrollment.status === 'refunded', 'You already have an enrollment.', 409);
          assert(programById(program), 'Choose a valid program.');
          assert(app.program === program, 'Save the selected program in your application first.');
          amount = programById(program).price;
        }
        const prior = store.list('orders', user.id).find(o => o.status === 'created' && o.program === program && o.amount === amount && Boolean(o.upgrade) === Boolean(b.upgrade) && (b.upgrade || o.startDate === settings.nextStartDate));
        if (prior) return send(res, 200, {
          ...prior,
          keyId: config.razorpayId
        });
        const id = uid('order'),
          cohort = store.list('cohorts').find(c => c.startDate === settings.nextStartDate),
          order = {
            id,
            userId: user.id,
            program,
            amount,
            currency: 'INR',
            upgrade: Boolean(b.upgrade),
            status: 'created',
            demo: config.demo,
            startDate: settings.nextStartDate,
            cohortId: cohort?.id || '',
            createdAt: nowISO(),
            tax: inclusiveTax(amount)
          };
        assert(b.upgrade || cohort, 'Create a cohort matching the published intake date before accepting enrollment.', 409);
        if (!config.demo) {
          const provider = await razorpay(config, '/orders', 'POST', {
            amount,
            currency: 'INR',
            receipt: id.slice(0, 40),
            notes: {
              app_order_id: id,
              user_id: user.id
            }
          });
          order.providerOrderId = provider.id;
        }
        store.put('orders', order);
        return send(res, 201, {
          ...order,
          keyId: config.razorpayId
        });
      }
      if (p === '/api/demo/pay' && method === 'POST') {
        assert(config.demo, 'Not found.', 404);
        const b = await jsonBody(req),
          o = owned('orders', b.orderId, user);
        assert(o.demo, 'Not a demo order.');
        const paid = completePayment(store, config, o, {
          id: `demo_${o.id}`,
          order_id: o.id,
          amount: o.amount,
          currency: 'INR',
          status: 'captured'
        });
        return send(res, 200, paid);
      }
      if (p === '/api/payments/verify' && method === 'POST') {
        assert(!config.demo, 'Use the demo checkout.', 400);
        const b = await jsonBody(req),
          o = owned('orders', b.orderId, user);
        assert(b.razorpay_order_id === o.providerOrderId, 'Order mismatch.');
        assert(typeof b.razorpay_payment_id === 'string' && /^pay_[A-Za-z0-9]+$/.test(b.razorpay_payment_id), 'Invalid payment ID.');
        assert(verifySignature(`${o.providerOrderId}|${b.razorpay_payment_id}`, b.razorpay_signature, config.razorpaySecret), 'Invalid payment signature.', 400);
        const pay = await razorpay(config, `/payments/${encodeURIComponent(b.razorpay_payment_id)}`);
        assert(pay.order_id === o.providerOrderId && pay.amount === o.amount && pay.currency === 'INR', 'Payment details do not match.');
        if (pay.status !== 'captured') return send(res, 202, {
          status: 'pending',
          message: 'Payment is awaiting capture. Your enrollment will activate after verification.'
        });
        return send(res, 200, completePayment(store, config, o, pay));
      }
      match = p.match(/^\/api\/orders\/([^/]+)$/);
      if (match && method === 'GET') return send(res, 200, owned('orders', match[1], user));
      if (p === '/api/upgrade-requests' && method === 'POST') {
        const e = active(user);
        assert(e.program === 'foundation', 'Only foundation students can request an upgrade.');
        store.put('upgradeRequests', {
          id: user.id,
          userId: user.id,
          status: 'requested',
          createdAt: nowISO()
        });
        return send(res, 200, {
          ok: true
        });
      }
      if (p === '/api/preferences' && method === 'POST') {
        const e = active(user),
          b = await jsonBody(req);
        assert(currentWeek(e) < 5, 'Specialization changes close when the project phase begins.', 409);
        assert(store.settings().enabledSpecializations.includes(b.specialization), 'Choose an available specialization.');
        store.put('enrollments', {
          ...e,
          specialization: b.specialization
        });
        const a = store.get('applications', user.id);
        if (a) store.put('applications', {
          ...a,
          preference: b.specialization
        });
        store.audit(user.id, 'specialization_changed', user.id, b.specialization);
        return send(res, 200, {
          ok: true
        });
      }
      if (p === '/api/checkins' && method === 'POST') {
        const e = active(user),
          b = await jsonBody(req),
          week = integer(b.week, 'Week', 1, programById(e.program).weeks);
        assert(week <= currentWeek(e), 'This week has not opened yet.', 409);
        const id = `${user.id}:${week}`,
          old = store.get('checkins', id),
          draft = b.status === 'draft';
        assert(!old || ['draft', 'revision', 'needs_support'].includes(old.status), 'This check-in is already submitted. Ask your mentor to reopen it.', 409);
        const links = Array.isArray(b.links) ? b.links : [];
        assert(links.length <= 5, 'Use up to five evidence links.');
        const record = {
          id,
          userId: user.id,
          week,
          completed: text(b.completed || '', 'Completed work', {
            min: draft ? 0 : 10,
            max: 6000
          }),
          learned: text(b.learned || '', 'Learning', {
            min: draft ? 0 : 5,
            max: 4000
          }),
          hours: integer(b.hours ?? 0, 'Hours', 0, 100),
          progress: ['on_track', 'behind', 'blocked'].includes(b.progress) ? b.progress : 'on_track',
          blockers: text(b.blockers || '', 'Blockers'),
          nextGoals: text(b.nextGoals || '', 'Next goals', {
            min: draft ? 0 : 5,
            max: 4000
          }),
          links: links.filter(Boolean).map(x => link(x)),
          files: allowedFiles(b.files || [], user),
          status: draft ? 'draft' : 'pending',
          feedback: '',
          score: null,
          createdAt: old?.createdAt || nowISO(),
          submittedAt: draft ? null : nowISO(),
          late: new Date(weekDeadline(e.startDate, week, store.settings().checkinHour)).getTime() < Date.now(),
          history: [...(old?.history || []), ...(old && old.status !== 'draft' ? [{
            ...old,
            history: undefined
          }] : [])]
        };
        store.put('checkins', record);
        store.audit(user.id, draft ? 'checkin_drafted' : 'checkin_submitted', id);
        return send(res, 200, record);
      }
      if (p === '/api/submissions' && method === 'POST') {
        const e = active(user),
          b = await jsonBody(req),
          a = store.get('assessments', b.assessmentId);
        assert(a, 'Assessment not found.', 404);
        assert(a.week <= currentWeek(e) && (a.phase === 'foundation' || e.program === 'project') && (!a.specialization || a.specialization === e.specialization), 'This assessment is not available yet.', 403);
        const id = `${user.id}:${a.id}`,
          old = store.get('submissions', id);
        assert(!old || ['revision', 'needs_support'].includes(old.status), 'This assessment has already been submitted.', 409);
        const record = {
          id,
          userId: user.id,
          assessmentId: a.id,
          response: text(b.response, 'Response', {
            min: 10,
            max: 20000
          }),
          link: link(b.link),
          files: allowedFiles(b.files || [], user),
          status: 'pending',
          score: null,
          feedback: '',
          submittedAt: nowISO(),
          history: [...(old?.history || []), ...(old ? [{
            ...old,
            history: undefined
          }] : [])]
        };
        store.put('submissions', record);
        store.audit(user.id, 'assessment_submitted', id);
        return send(res, 200, record);
      }
      if (p === '/api/project/milestone' && method === 'POST') {
        const e = active(user),
          project = store.get('studentProjects', user.id),
          b = await jsonBody(req);
        assert(project && e.program === 'project' && currentWeek(e) >= 5, 'Your project is not available yet.', 409);
        const m = project.milestones.find(x => x.id === b.milestoneId);
        assert(m, 'Milestone not found.', 404);
        assert(['not_started', 'revision', 'needs_support'].includes(m.status), 'This milestone has already been submitted.', 409);
        const revised = {
          ...m,
          response: text(b.response, 'Milestone update', {
            min: 10,
            max: 10000
          }),
          link: link(b.link),
          files: allowedFiles(b.files || [], user),
          status: 'pending',
          submittedAt: nowISO(),
          feedback: '',
          history: [...(m.history || []), ...(m.response ? [{
            ...m,
            history: undefined
          }] : [])]
        };
        store.put('studentProjects', {
          ...project,
          milestones: project.milestones.map(x => x.id === m.id ? revised : x)
        });
        return send(res, 200, {
          ok: true
        });
      }
      match = p.match(/^\/api\/certificates\/([^/]+)\/print$/);
      if (match && method === 'GET') {
        const c = owned('certificates', decodeURIComponent(match[1]), user);
        const s = store.settings();
        const url = `${config.url}/verify/${c.id}`;
        return send(res, 200, `<!doctype html><html><head><meta charset="utf-8"><title>Completion certificate</title><style>body{font-family:Georgia,serif;color:#203c30;margin:0;padding:40px;background:#f5f5ef}.certificate{max-width:950px;margin:auto;border:2px solid;padding:64px;background:#fff;text-align:center}h1{font-size:42px}h2{font-size:38px;border-bottom:1px solid #ccc;padding-bottom:20px}.eyebrow{font-family:Arial,sans-serif;letter-spacing:5px;font-size:12px}.qr{width:125px;margin:30px auto}p{line-height:1.8}.small{font:12px Arial,sans-serif} @media print{body{padding:0;background:white}.certificate{border:1px solid;max-width:none;padding:40px}.print-note{display:none}}</style></head><body><p class="print-note small">Use your browser Print command to print or save as PDF. ${c.demo ? 'DEMONSTRATION CERTIFICATE - NOT A REAL CREDENTIAL.' : ''}</p><section class="certificate"><p class="eyebrow">${escapeHtml(s.brand)} / CYBERSECURITY</p><h1>Certificate of ${c.type === 'training' ? 'Training' : 'Project'} Completion</h1><p>This certifies that</p><h2>${escapeHtml(c.name)}</h2><p>successfully completed the requirements for</p><h3>${escapeHtml(c.program)}</h3><p>${c.type === 'project' ? escapeHtml(SPECIALIZATIONS.find(x => x.id === c.specialization)?.name || '') : 'Core cybersecurity foundation training'}</p><p>Issued ${escapeHtml(new Date(c.issuedAt).toLocaleDateString('en-IN', {
          dateStyle: 'long'
        }))}</p><div class="qr">${qrSvg(url)}</div><p class="small">${escapeHtml(c.id)} &middot; Status: ${escapeHtml(c.status)}</p><p class="small">${escapeHtml(url)}</p>${c.demo ? '<p>DEMO - NOT A REAL CREDENTIAL</p>' : ''}</section></body></html>`, 'text/html');
      }
      match = p.match(/^\/api\/receipts\/([^/]+)$/);
      if (match && method === 'GET') {
        const o = owned('orders', match[1], user);
        assert(['paid', 'refunded', 'refund_pending'].includes(o.status), 'No paid receipt is available.');
        const t = o.tax || inclusiveTax(o.amount),
          s = store.settings();
        const format = n => (n / 100).toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        });
        return send(res, 200, `<!doctype html><html><head><meta charset="utf-8"><title>Payment receipt</title><style>body{font-family:Arial,sans-serif;max-width:720px;margin:60px auto;padding:24px;color:#23382e}table{width:100%;border-collapse:collapse;margin:30px 0}td{padding:15px;border-bottom:1px solid #ddd}td:last-child{text-align:right}p{line-height:1.8}small{color:#666}</style></head><body><h1>${escapeHtml(s.brand)}</h1><h2>Payment receipt &amp; tax summary</h2>${o.demo ? '<p><strong>DEMO - NO MONEY COLLECTED</strong></p>' : ''}<p>${escapeHtml(s.legalName || 'Legal entity not configured')}<br>${escapeHtml(s.businessAddress || '')}<br>GSTIN: ${escapeHtml(s.gstin || 'Not configured')}</p><p>Receipt reference: ${escapeHtml(o.id)}<br>Payment: ${escapeHtml(o.paymentId)}<br>Student: ${escapeHtml(store.get('users', o.userId)?.name)}<br>Program: ${escapeHtml(programById(o.program)?.label)}<br>Status: ${escapeHtml(o.status)}</p><table><tr><td>Taxable value</td><td>INR ${format(t.taxable)}</td></tr><tr><td>GST included (18%)</td><td>INR ${format(t.gst)}</td></tr><tr><td><strong>Total paid</strong></td><td><strong>INR ${format(t.total)}</strong></td></tr></table><small>This payment acknowledgement is not a GST tax invoice. Issue the statutory invoice through your accounting system with the correct place-of-supply and CGST/SGST or IGST treatment. Use your browser Print command to save this receipt.</small></body></html>`, 'text/html');
      }
      assert(user.role === 'admin', 'Administrator access is required.', 403);
      if (p === '/api/admin/reviews' && method === 'POST') {
        const b = await jsonBody(req);
        assert(['approved', 'revision', 'needs_support'].includes(b.status), 'Choose a review outcome.');
        const feedback = text(b.feedback || '', 'Feedback', {
            min: b.status === 'approved' ? 0 : 5,
            max: 8000
          }),
          score = b.score === null || b.score === undefined || b.score === '' ? null : integer(b.score, 'Score', 0, 100);
        let studentId;
        if (b.type === 'milestone') {
          const project = store.get('studentProjects', b.id);
          assert(project, 'Project not found.', 404);
          const m = project.milestones.find(x => x.id === b.milestoneId);
          assert(m && m.status !== 'not_started', 'Submit the milestone before reviewing.');
          studentId = project.userId;
          store.put('studentProjects', {
            ...project,
            milestones: project.milestones.map(x => x.id === m.id ? {
              ...x,
              status: b.status,
              feedback,
              reviewedAt: nowISO(),
              reviewedBy: user.id
            } : x)
          });
        } else {
          const collection = b.type === 'checkin' ? 'checkins' : b.type === 'assessment' ? 'submissions' : null;
          assert(collection, 'Invalid review type.');
          const item = store.get(collection, b.id);
          assert(item && item.status !== 'draft', 'Submission not found.', 404);
          if (collection === 'submissions' && b.status === 'approved') assert(score !== null, 'A score is required for assessment approval.');
          studentId = item.userId;
          store.put(collection, {
            ...item,
            status: b.status,
            score,
            feedback,
            reviewedAt: nowISO(),
            reviewedBy: user.id,
            reviewHistory: [...(item.reviewHistory || []), {
              status: b.status,
              score,
              feedback,
              at: nowISO()
            }]
          });
        }
        store.audit(user.id, 'submission_reviewed', b.id, b.status);
        queueEmail(store, config, 'feedback', store.get('users', studentId), {}, uid('feedback'));
        return send(res, 200, {
          ok: true
        });
      }
      match = p.match(/^\/api\/admin\/records\/(cohorts|sessions|resources|assessments|projectTemplates|announcements)$/);
      if (match && method === 'PUT') {
        const b = await jsonBody(req),
          record = validateRecord(match[1], b);
        store.put(match[1], record);
        store.audit(user.id, `${match[1]}_saved`, record.id);
        return send(res, 200, record);
      }
      match = p.match(/^\/api\/admin\/students\/([^/]+)$/);
      if (match && method === 'PUT') {
        const b = await jsonBody(req),
          id = match[1],
          e = store.get('enrollments', id);
        assert(e, 'Enrollment not found.', 404);
        let updates = {};
        if (b.cohortId) {
          const cohort = store.get('cohorts', b.cohortId);
          assert(cohort, 'Cohort not found.');
          if (e.startDate !== cohort.startDate) assert(store.list('checkins', id).length === 0, 'Start dates cannot move after check-ins exist. Create a documented manual migration instead.', 409);
          updates = {
            cohortId: cohort.id,
            startDate: cohort.startDate
          };
        }
        if (b.status) {
          assert(['active', 'paused'].includes(b.status) && e.status !== 'refunded', 'Invalid enrollment status.');
          updates.status = b.status;
        }
        store.put('enrollments', {
          ...e,
          ...updates
        });
        if (b.note !== undefined) store.put('adminNotes', {
          id,
          userId: id,
          note: text(b.note, 'Private note'),
          updatedAt: nowISO()
        });
        store.audit(user.id, 'enrollment_updated', id);
        return send(res, 200, {
          ok: true
        });
      }
      if (p === '/api/admin/projects/assign' && method === 'POST') {
        const b = await jsonBody(req),
          e = store.get('enrollments', b.userId),
          t = store.get('projectTemplates', b.templateId);
        assert(e?.program === 'project' && e.status === 'active', 'Select an active 12-week student.');
        assert(currentWeek(e) >= 5, 'Project allocation opens after the four-week foundation phase.');
        assert(t && t.specialization === e.specialization, 'Projects must match the student\'s first preference.');
        assert(!store.get('studentProjects', b.userId), 'A project is already assigned. Review it instead.', 409);
        if (t.type === 'client') assert(t.clientAuthorizationConfirmed && t.portfolioRules, 'Client projects require recorded authorization and ownership/portfolio rules.');
        const id = b.userId;
        store.put('studentProjects', {
          ...t,
          id,
          userId: id,
          templateId: t.id,
          teamLabel: text(b.teamLabel || '', 'Team label', {
            max: 100
          }),
          assignedAt: nowISO(),
          milestones: t.milestones.map((title, i) => ({
            id: uid('m'),
            title,
            dueWeek: Math.min(12, 6 + i * 2),
            status: 'not_started',
            response: '',
            files: [],
            link: '',
            feedback: ''
          }))
        });
        queueEmail(store, config, 'project', store.get('users', id), {}, `project:${id}:${t.id}`);
        store.audit(user.id, 'project_assigned', id, t.id);
        return send(res, 201, {
          ok: true
        });
      }
      if (p === '/api/admin/settings' && method === 'PUT') {
        const b = await jsonBody(req),
          s = {
            ...store.settings()
          };
        const policyTextChanged = ['privacyText', 'termsText'].some(k => b[k] !== undefined && b[k] !== s[k]);
        const strings = {
          brand: 60,
          tagline: 160,
          supportEmail: 180,
          legalName: 200,
          gstin: 15,
          businessAddress: 1500,
          supplierState: 100,
          placementDescription: 5000,
          privacyText: 25000,
          termsText: 25000,
          refundText: 15000,
          publicVerificationNotice: 3000
        };
        for (const [k, max] of Object.entries(strings)) if (b[k] !== undefined) s[k] = text(b[k], k, {
          max
        });
        for (const k of ['admissionsOpen', 'exportsEnabled', 'policiesApproved', 'taxConfirmed', 'criteriaConfirmed', 'allCheckinsRequired']) if (b[k] !== undefined) {
          assert(typeof b[k] === 'boolean', `${k} must be a boolean.`);
          if (k === 'policiesApproved' && b[k]) {
            assert(s.privacyText && s.termsText, 'Complete both policy texts before approving them.');
            assert(!/\[[A-Z][A-Z /-]*\]/.test(`${s.privacyText}\n${s.termsText}`), 'Replace every bracketed policy placeholder before approving the policies.');
            assert(!/draft for legal review/i.test(`${s.privacyText}\n${s.termsText}`) && !/must be finalized before launch/i.test(s.refundText), 'Complete legal review and finalize the refund policy before approving the policies.');
          }
          s[k] = b[k];
        }
        if (policyTextChanged && b.policiesApproved !== true) s.policiesApproved = false;
        if (b.nextStartDate !== undefined) s.nextStartDate = b.nextStartDate ? validDate(b.nextStartDate) : '';
        if (b.checkinHour !== undefined) {
          assert(/^([01]\d|2[0-3]):[0-5]\d$/.test(b.checkinHour), 'Invalid cutoff time.');
          s.checkinHour = b.checkinHour;
        }
        if (b.upgradePrice !== undefined) s.upgradePrice = b.upgradePrice === null || b.upgradePrice === '' ? null : integer(b.upgradePrice, 'Upgrade price (paise)', 100, 10000000);
        if (b.passScore !== undefined) s.passScore = integer(b.passScore, 'Pass score', 1, 100);
        if (b.reminderDay !== undefined) s.reminderDay = integer(b.reminderDay, 'Reminder day', 0, 6);
        if (b.reminderHour !== undefined) s.reminderHour = integer(b.reminderHour, 'Reminder hour', 0, 23);
        if (b.attendanceMode !== undefined) {
          assert(['undecided', 'manual', 'not_tracked'].includes(b.attendanceMode), 'Invalid attendance option.');
          s.attendanceMode = b.attendanceMode;
        }
        if (b.enabledSpecializations !== undefined) {
          assert(Array.isArray(b.enabledSpecializations) && b.enabledSpecializations.every(id => SPECIALIZATIONS.some(x => x.id === id)), 'Invalid specializations.');
          s.enabledSpecializations = [...new Set(b.enabledSpecializations)];
        }
        store.put('settings', s);
        store.audit(user.id, 'settings_updated', 'main');
        return send(res, 200, {
          ok: true
        });
      }
      match = p.match(/^\/api\/admin\/templates\/([^/]+)$/);
      if (match && method === 'PUT') {
        const old = store.get('templates', match[1]);
        assert(old, 'Template not found.', 404);
        const b = await jsonBody(req);
        assert(['onboarding', 'communications'].includes(b.sender), 'Invalid sender.');
        store.put('templates', {
          ...old,
          sender: b.sender,
          subject: text(b.subject, 'Subject', {
            min: 3,
            max: 200
          }),
          body: text(b.body, 'Email body', {
            min: 10,
            max: 20000
          })
        });
        store.audit(user.id, 'email_template_updated', old.id);
        return send(res, 200, {
          ok: true
        });
      }
      if (p === '/api/admin/emails' && method === 'POST') {
        const b = await jsonBody(req);
        assert(store.get('templates', b.templateId), 'Select an email template.');
        let recipients;
        if (b.audience === 'individual') {
          const r = store.get('users', b.userId);
          assert(r?.role === 'student', 'Choose a student.');
          recipients = [r];
        } else {
          assert(['active', 'all'].includes(b.audience), 'Choose an audience.');
          recipients = store.list('users').filter(x => x.role === 'student' && (b.audience === 'all' || store.get('enrollments', x.id)?.status === 'active'));
        }
        let scheduledAt = nowISO();
        if (b.scheduledAt) {
          assert(!isNaN(Date.parse(b.scheduledAt)), 'Invalid scheduled time.');
          scheduledAt = new Date(b.scheduledAt).toISOString();
        }
        for (const r of recipients) queueEmail(store, config, b.templateId, r, {
          week: currentWeek(store.get('enrollments', r.id)),
          program: programById(store.get('enrollments', r.id)?.program)?.label || ''
        }, uid('manual'), scheduledAt);
        store.audit(user.id, 'emails_queued', b.templateId, `${recipients.length} recipients`);
        return send(res, 200, {
          count: recipients.length,
          demo: config.demo
        });
      }
      if (p === '/api/admin/certificates' && method === 'POST') {
        const b = await jsonBody(req);
        assert(['training', 'project'].includes(b.type), 'Invalid certificate type.');
        const eligible = eligibility(b.userId, b.type);
        assert(eligible.eligible, eligible.reasons.join(' '), 409);
        const prior = store.list('certificates', b.userId).find(c => c.type === b.type && c.status === 'valid');
        if (prior) return send(res, 200, prior);
        const student = store.get('users', b.userId),
          e = store.get('enrollments', b.userId);
        const c = {
          id: `CAPE-${b.type === 'training' ? 'TR' : 'PR'}-${randomBytes(8).toString('hex').toUpperCase()}`,
          userId: b.userId,
          name: student.name,
          program: b.type === 'training' ? 'Core cybersecurity foundations' : 'Cybersecurity specialization project',
          type: b.type,
          specialization: e.specialization,
          status: 'valid',
          issuedAt: nowISO(),
          demo: config.demo
        };
        store.put('certificates', c);
        queueEmail(store, config, 'certificate', student, {}, `certificate:${c.id}`);
        store.audit(user.id, 'certificate_issued', c.id);
        return send(res, 201, c);
      }
      match = p.match(/^\/api\/admin\/certificates\/([^/]+)\/revoke$/);
      if (match && method === 'POST') {
        const c = store.get('certificates', match[1]);
        assert(c, 'Certificate not found.', 404);
        const b = await jsonBody(req);
        store.put('certificates', {
          ...c,
          status: 'revoked',
          revokedAt: nowISO(),
          reason: text(b.reason, 'Reason', {
            min: 5,
            max: 1000
          })
        });
        store.audit(user.id, 'certificate_revoked', c.id);
        return send(res, 200, {
          ok: true
        });
      }
      if (p === '/api/admin/attendance' && method === 'POST') {
        assert(store.settings().attendanceMode === 'manual', 'Enable manual attendance in Settings.');
        const b = await jsonBody(req),
          session = store.get('sessions', b.sessionId),
          e = store.get('enrollments', b.userId);
        assert(session && e, 'Session or enrollment not found.');
        assert(!session.cohortId || e.cohortId === session.cohortId, 'Student is not in this cohort.');
        assert(['present', 'absent', 'excused'].includes(b.status), 'Invalid attendance status.');
        store.put('attendance', {
          id: `${b.userId}:${b.sessionId}`,
          userId: b.userId,
          sessionId: b.sessionId,
          status: b.status,
          updatedAt: nowISO()
        });
        return send(res, 200, {
          ok: true
        });
      }
      match = p.match(/^\/api\/admin\/exports\/(students|finance).csv$/);
      if (match && method === 'GET') {
        assert(store.settings().exportsEnabled, 'Exports are disabled. Enable them in Settings.', 403);
        const rows = match[1] === 'students' ? [['Name', 'Email', 'Program', 'Specialization', 'Start date', 'Status'], ...store.list('enrollments').map(e => {
          const u = store.get('users', e.userId);
          return [u?.name, u?.email, e.program, e.specialization, e.startDate, e.status];
        })] : [['Order', 'Email', 'Program', 'Gross INR', 'Taxable INR', 'GST INR', 'Status', 'Payment ID'], ...store.list('orders').map(o => {
          const t = o.tax || inclusiveTax(o.amount);
          return [o.id, store.get('users', o.userId)?.email, o.program, (t.total / 100).toFixed(2), (t.taxable / 100).toFixed(2), (t.gst / 100).toFixed(2), o.status, o.paymentId];
        })];
        store.audit(user.id, 'data_exported', match[1]);
        res.setHeader('Content-Disposition', `attachment; filename="${match[1]}.csv"`);
        return send(res, 200, toCsv(rows), 'text/csv');
      }
      match = p.match(/^\/api\/admin\/refunds\/([^/]+)$/);
      if (match && method === 'POST') {
        const o = store.get('orders', match[1]);
        assert(o?.status === 'paid', 'Only a captured, non-refunded payment can be refunded.');
        const b = await jsonBody(req),
          reason = text(b.reason, 'Refund reason', {
            min: 10,
            max: 1000
          }),
          e = store.get('enrollments', o.userId);
        assert(!e?.startDate || Date.now() < startTimestamp(e.startDate) || b.policyException === true, 'Training has begun. Confirm an approved policy/legal exception to proceed.', 409);
        let refund;
        if (!config.demo) refund = await razorpay(config, `/payments/${encodeURIComponent(o.paymentId)}/refund`, 'POST', {
          amount: o.amount,
          receipt: `refund_${o.id}`.slice(0, 40),
          notes: {
            reason
          }
        });
        store.put('orders', {
          ...o,
          status: config.demo ? 'refunded' : 'refund_pending',
          refundId: refund?.id || `demo_refund_${o.id}`,
          refundReason: reason
        });
        if (config.demo) applyEnrollmentRefund(store, o);
        store.audit(user.id, 'refund_requested', o.id, reason);
        return send(res, 200, {
          ok: true,
          status: config.demo ? 'refunded' : 'refund_pending'
        });
      }
      throw new HttpError(404, 'This endpoint does not exist.');
    } catch (error) {
      const status = error.status || 500;
      if (status === 500) console.error(error);
      if (!res.headersSent) send(res, status, {
        error: status === 500 ? 'Something went wrong. Please retry or contact support.' : error.message
      });else res.end();
    }
  };
}
