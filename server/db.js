import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DEFAULT_SETTINGS, DEFAULT_TEMPLATES, SPECIALIZATIONS } from '../shared/catalog.js';
import { nowISO, uid } from './domain.js';
export function createStore(path) {
  if (path !== ':memory:') mkdirSync(dirname(path), {
    recursive: true
  });
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS records (collection TEXT NOT NULL, id TEXT NOT NULL, owner TEXT NOT NULL DEFAULT '', data TEXT NOT NULL CHECK(json_valid(data)), PRIMARY KEY(collection,id));
    CREATE INDEX IF NOT EXISTS record_owner ON records(collection,owner);
    CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires INTEGER NOT NULL, mfa_verified INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS oauth_states (state TEXT PRIMARY KEY, verifier TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS webhook_events (id TEXT PRIMARY KEY, created_at TEXT NOT NULL);`);
  if (!db.prepare('PRAGMA table_info(sessions)').all().some(column => column.name === 'mfa_verified')) {
    db.exec('ALTER TABLE sessions ADD COLUMN mfa_verified INTEGER NOT NULL DEFAULT 0');
  }
  const store = {
    db,
    get: (collection, id) => {
      const row = db.prepare('SELECT data FROM records WHERE collection=? AND id=?').get(collection, id);
      return row ? JSON.parse(row.data) : null;
    },
    list: (collection, owner) => db.prepare('SELECT data FROM records WHERE collection=?' + (owner !== undefined ? ' AND owner=?' : '') + ' ORDER BY rowid DESC').all(...(owner !== undefined ? [collection, owner] : [collection])).map(row => JSON.parse(row.data)),
    put: (collection, record, owner = record.userId || '') => {
      db.prepare('INSERT INTO records(collection,id,owner,data) VALUES(?,?,?,?) ON CONFLICT(collection,id) DO UPDATE SET data=excluded.data,owner=excluded.owner').run(collection, record.id, owner, JSON.stringify(record));
      return record;
    },
    remove: (collection, id) => db.prepare('DELETE FROM records WHERE collection=? AND id=?').run(collection, id),
    transaction: fn => {
      db.exec('BEGIN IMMEDIATE');
      try {
        const result = fn();
        db.exec('COMMIT');
        return result;
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },
    audit: (actor, action, target, detail = '') => store.put('audit', {
      id: uid('audit'),
      actor,
      action,
      target,
      detail,
      createdAt: nowISO()
    }),
    settings: () => store.get('settings', 'main'),
    close: () => db.close()
  };
  if (!store.settings()) {
    store.put('settings', {
      id: 'main',
      ...DEFAULT_SETTINGS
    });
    DEFAULT_TEMPLATES.forEach(t => store.put('templates', t));
  } else {
    const settings = store.settings();
    const updates = {};
    let policyTextUpdated = false;
    for (const key of ['privacyText', 'termsText', 'supportEmail', 'legalName', 'businessAddress']) {
      if (!settings[key]) {
        updates[key] = DEFAULT_SETTINGS[key];
        if (key === 'privacyText' || key === 'termsText') policyTextUpdated = true;
      }
    }
    if (settings.supportEmail === 'support@example.com') updates.supportEmail = DEFAULT_SETTINGS.supportEmail;
    if (settings.privacyText?.startsWith('CAPE STUDIO PRIVACY NOTICE\nDraft for legal and business review.')) {
      updates.privacyText = DEFAULT_SETTINGS.privacyText;
      policyTextUpdated = true;
    }
    if (settings.termsText?.startsWith('CAPE STUDIO TERMS OF ENROLLMENT\nDraft for legal and business review.')) {
      updates.termsText = DEFAULT_SETTINGS.termsText;
      policyTextUpdated = true;
    }
    if (settings.publicVerificationNotice === 'Certificate verification displays the holder name, program, issue date and current certificate status. It does not expose contact or financial information.') {
      updates.publicVerificationNotice = DEFAULT_SETTINGS.publicVerificationNotice;
    }
    if (policyTextUpdated) updates.policiesApproved = false;
    if (Object.keys(updates).length) store.put('settings', {
      ...settings,
      ...updates
    });
  }
  return store;
}
export function seedDemo(store) {
  if (store.get('meta', 'seeded')) return;
  const now = new Date();
  const monday = new Date(now.getTime() + 19800000);
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7 - 42);
  const startDate = monday.toISOString().slice(0, 10);
  const nextMonday = new Date(monday);
  nextMonday.setUTCDate(monday.getUTCDate() + 49);
  const projectTitles = {
    grc: 'Security readiness for a growing fintech',
    soc: 'From security alert to incident report',
    vapt: 'Authorized assessment of a training lab',
    cloud: 'Secure a cloud sandbox',
    appsec: 'Threat-model a demo web application',
    dfir: 'Investigate a simulated breach',
    risk: 'Build an enterprise cyber risk register',
    intel: 'Produce a threat intelligence brief'
  };
  store.transaction(() => {
    store.put('settings', {
      ...store.settings(),
      nextStartDate: nextMonday.toISOString().slice(0, 10),
      criteriaConfirmed: true,
      attendanceMode: 'manual',
      exportsEnabled: true,
      supportEmail: DEFAULT_SETTINGS.supportEmail,
      placementDescription: 'Portfolio feedback, resume review and interview preparation. Placement assistance does not guarantee a job. Demo service scope - confirm before launch.'
    });
    store.put('users', {
      id: 'admin-demo',
      name: 'Founder',
      email: 'founder@example.com',
      role: 'admin',
      createdAt: nowISO()
    });
    store.put('cohorts', {
      id: 'cohort-01',
      name: 'Foundations / 01',
      startDate,
      mentor: 'Founder + guest mentors',
      description: 'Shared foundation sessions; specialization projects from week 5.'
    });
    store.put('cohorts', {
      id: 'cohort-next',
      name: 'Next foundation intake',
      startDate: nextMonday.toISOString().slice(0, 10),
      mentor: 'To be assigned',
      description: 'Applications are open.'
    });
    const people = [['Arjun Mehta', 'grc', 'project'], ['Diya Nair', 'soc', 'project'], ['Rahul Sharma', 'vapt', 'project'], ['Sara Khan', 'cloud', 'project'], ['Vikram Rao', 'grc', 'project'], ['Ananya Das', 'appsec', 'project'], ['Kabir Singh', 'soc', 'foundation'], ['Meera Iyer', 'risk', 'project']];
    for (const [i, [name, specialization, program]] of people.entries()) {
      const id = i === 0 ? 'student-demo' : `student-${i}`;
      store.put('users', {
        id,
        name,
        email: `${name.split(' ')[0].toLowerCase()}@example.com`,
        role: 'student',
        createdAt: nowISO()
      });
      store.put('applications', {
        id,
        userId: id,
        name,
        email: `${name.split(' ')[0].toLowerCase()}@example.com`,
        college: ['National College of Engineering', 'Institute of Technology'][i % 2],
        degree: 'B.Tech - Computer Science',
        graduation: '2027',
        phone: '',
        city: 'India',
        state: '',
        experience: 'Beginner',
        goals: 'Build hands-on cybersecurity skills and a portfolio.',
        preference: specialization,
        secondPreference: 'soc',
        availability: 'Evenings and weekends',
        program,
        consent: true,
        createdAt: nowISO()
      });
      store.put('enrollments', {
        id,
        userId: id,
        program,
        specialization,
        baseOrderId: `order-demo-${i}`,
        cohortId: 'cohort-01',
        startDate,
        status: 'active',
        createdAt: nowISO()
      });
      store.put('orders', {
        id: `order-demo-${i}`,
        userId: id,
        program,
        amount: program === 'project' ? 800000 : 400000,
        currency: 'INR',
        status: 'paid',
        paymentId: `pay-demo-${i}`,
        demo: true,
        createdAt: nowISO(),
        paidAt: nowISO()
      });
      for (let w = 1; w <= Math.min(6, program === 'foundation' ? 4 : 6); w++) {
        store.put('checkins', {
          id: `${id}:${w}`,
          userId: id,
          week: w,
          completed: w <= 4 ? 'Completed the foundation session and practical exercises. Documented key concepts in my learning journal.' : 'Mapped the project scope, reviewed the evidence set and prepared the first draft of the control assessment.',
          learned: 'How to connect technical findings to clear, defensible security recommendations.',
          hours: 5 + w,
          progress: 'on_track',
          blockers: w === 6 && i % 3 === 0 ? 'I need help deciding what counts as sufficient evidence.' : '',
          nextGoals: 'Apply the feedback and complete the next milestone.',
          links: [],
          files: [],
          status: w === 6 ? 'pending' : 'approved',
          feedback: w < 6 ? 'Good progress. Keep linking your findings to supporting evidence.' : '',
          score: w < 6 ? 78 + w : null,
          createdAt: nowISO(),
          submittedAt: nowISO(),
          history: []
        });
      }
    }
    for (const spec of SPECIALIZATIONS) store.put('projectTemplates', {
      id: `project-${spec.id}`,
      specialization: spec.id,
      title: projectTitles[spec.id],
      type: 'simulated',
      format: spec.id === 'soc' ? 'team' : 'individual',
      brief: spec.project + ' Work only with the provided, authorized environment and evidence. No testing of public or third-party systems.',
      scope: 'Use the provided lab or simulated evidence. Record your methodology, findings and recommendations. Never publish client or sensitive data.',
      deliverables: 'Project plan; evidence log; findings and recommendations; final report; project defense.',
      mentor: 'Founder / assigned external mentor',
      milestones: ['Define scope and project plan', 'Gather and review evidence', 'Analyze findings and controls', 'Submit final report and defense']
    });
    store.put('studentProjects', {
      id: 'student-demo',
      userId: 'student-demo',
      templateId: 'project-grc',
      ...store.get('projectTemplates', 'project-grc'),
      id: 'student-demo',
      userId: 'student-demo',
      teamLabel: '',
      assignedAt: nowISO(),
      milestones: ['Define scope and project plan', 'Gather and review evidence', 'Analyze findings and controls', 'Submit final report and defense'].map((title, i) => ({
        id: `m-${i}`,
        title,
        status: i === 0 ? 'approved' : 'not_started',
        response: i === 0 ? 'The scope and initial plan have been documented.' : '',
        link: '',
        files: [],
        feedback: i === 0 ? 'Scope approved. Proceed with the evidence review.' : '',
        dueWeek: [6, 8, 10, 12][i]
      }))
    });
    const sessionDate = new Date();
    sessionDate.setUTCDate(sessionDate.getUTCDate() + 1);
    sessionDate.setUTCHours(13, 0, 0, 0);
    store.put('sessions', {
      id: 'session-1',
      title: 'Evidence, findings & a defensible report',
      cohortId: 'cohort-01',
      startsAt: sessionDate.toISOString(),
      minutes: 150,
      host: 'Founder + guest mentor',
      url: '',
      notes: 'A live project review. The meeting link will be added by your trainer.',
      phase: 'project'
    });
    store.put('resources', {
      id: 'resource-1',
      title: 'Your project documentation checklist',
      phase: 'project',
      week: 5,
      type: 'Guide',
      url: '',
      content: '1. State the problem and authorized scope.\n2. Describe your methodology.\n3. Keep an evidence log.\n4. Separate observations from assumptions.\n5. Prioritize findings and recommendations.\n6. Remove secrets and personal data from portfolio work.'
    });
    store.put('resources', {
      id: 'resource-2',
      title: 'Core foundations learning roadmap',
      phase: 'foundation',
      week: 1,
      type: 'Reading',
      url: '',
      content: 'Week 1: security principles and threats.\nWeek 2: networking, operating systems and access.\nWeek 3: vulnerabilities, cryptography and controls.\nWeek 4: risk, governance and professional documentation.'
    });
    [['assignment-1', 'Document a small network', 'assignment', 'foundation', 2], ['exam-1', 'Foundation knowledge assessment', 'exam', 'foundation', 4], ['defense-1', 'Present and defend your project', 'defense', 'project', 12]].forEach(([id, title, kind, phase, week]) => store.put('assessments', {
      id,
      title,
      kind,
      phase,
      week,
      required: true,
      specialization: '',
      instructions: 'Explain your approach, provide supporting evidence, and describe the security implications. Your work will be manually reviewed.',
      maxScore: 100
    }));
    for (const id of ['assignment-1', 'exam-1']) store.put('submissions', {
      id: `student-demo:${id}`,
      userId: 'student-demo',
      assessmentId: id,
      response: 'Completed the assessment with a documented methodology and evidence.',
      link: '',
      files: [],
      status: 'approved',
      score: id === 'exam-1' ? 86 : 92,
      feedback: 'Clear reasoning and good supporting evidence.',
      submittedAt: nowISO(),
      history: []
    });
    store.put('announcements', {
      id: 'notice-1',
      title: 'Your progress is more than a percentage.',
      body: 'Keep your Sunday check-ins specific. Share evidence, describe what changed, and flag blockers early. Your mentor will review every submission.',
      createdAt: nowISO()
    });
    store.put('meta', {
      id: 'seeded',
      at: nowISO()
    });
  });
}
