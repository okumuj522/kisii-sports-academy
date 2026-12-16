const express = require('express');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const store = require('../db/store');
const { signToken, requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const ALLOWED_REGISTRATION_STATUSES = [
  'Pending',
  'Invited to Trials',
  'Accepted',
  'Waitlisted',
  'Declined'
];

const ALLOWED_FIXTURE_STATUSES = ['Tryouts', 'Upcoming', 'Live', 'Completed'];

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    sport: user.sport || null,
    registrationCode: user.registrationCode || null,
    createdAt: user.createdAt
  };
}

function requireFields(body, fields) {
  const missing = fields.filter((field) => {
    const val = body?.[field];
    return val === undefined || val === null || String(val).trim() === '';
  });
  return missing;
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function generateTrackingCode(existingRegistrations) {
  const prefix = 'KSA-2026-';
  let seq = 1001 + existingRegistrations.length;
  const taken = new Set(existingRegistrations.map((r) => r.trackingCode));
  while (taken.has(`${prefix}${seq}`)) {
    seq += 1;
  }
  return `${prefix}${seq}`;
}

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'kisii-sports-academy-api',
    timestamp: new Date().toISOString()
  });
});

router.get('/overview', (_req, res) => {
  const db = store.read();
  const totalEnrolled = db.programs.reduce((acc, p) => acc + Number(p.enrolled || 0), 0);
  const totalCapacity = db.programs.reduce((acc, p) => acc + Number(p.capacity || 0), 0);
  res.json({
    academy: db.academy,
    stats: {
      programsCount: db.programs.length,
      coachesCount: db.coaches.length,
      activeAthletes: totalEnrolled,
      totalCapacity,
      upcomingFixtures: db.fixtures.filter((f) => f.status !== 'Completed').length,
      registrationsCount: db.registrations.length
    }
  });
});

router.post('/auth/login', (req, res) => {
  const missing = requireFields(req.body, ['email', 'password']);
  if (missing.length) {
    return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
  }

  const email = String(req.body.email).trim().toLowerCase();
  const password = String(req.body.password);
  const db = store.read();
  const user = db.users.find((u) => u.email.toLowerCase() === email);

  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  return res.json({
    token: signToken(user),
    user: sanitizeUser(user)
  });
});

router.post('/auth/register', (req, res) => {
  const missing = requireFields(req.body, ['name', 'email', 'password']);
  if (missing.length) {
    return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
  }

  const email = String(req.body.email).trim().toLowerCase();
  const password = String(req.body.password);
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const db = store.read();
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const matchingReg = db.registrations.find((r) => r.email.toLowerCase() === email);
  const newUser = {
    id: `usr-${uuidv4().slice(0, 8)}`,
    name: String(req.body.name).trim(),
    email,
    passwordHash: bcrypt.hashSync(password, 10),
    role: 'athlete',
    sport: req.body.sport ? String(req.body.sport).trim() : matchingReg?.sport || 'General',
    registrationCode: matchingReg?.trackingCode || null,
    createdAt: new Date().toISOString()
  };

  store.update((state) => {
    state.users.push(newUser);
    return state;
  });

  return res.status(201).json({
    token: signToken(newUser),
    user: sanitizeUser(newUser)
  });
});

router.get('/auth/me', requireAuth, (req, res) => {
  const db = store.read();
  const user = db.users.find((u) => u.id === req.user.sub);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  return res.json({ user: sanitizeUser(user) });
});

router.get('/programs', (_req, res) => {
  const db = store.read();
  res.json({ programs: db.programs });
});

router.get('/programs/:slug', (req, res) => {
  const db = store.read();
  const program = db.programs.find(
    (p) => p.slug === req.params.slug || p.id === req.params.slug
  );
  if (!program) {
    return res.status(404).json({ error: 'Program not found' });
  }
  return res.json({ program });
});

router.post('/programs', requireAdmin, (req, res) => {
  const missing = requireFields(req.body, ['name', 'headCoach', 'venue', 'schedule']);
  if (missing.length) {
    return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
  }

  const name = String(req.body.name).trim();
  const program = {
    id: `prog-${uuidv4().slice(0, 8)}`,
    slug: slugify(name),
    name,
    category: String(req.body.category || 'Sports Program').trim(),
    ageGroups: String(req.body.ageGroups || 'U-18 & University').trim(),
    headCoach: String(req.body.headCoach).trim(),
    venue: String(req.body.venue).trim(),
    schedule: String(req.body.schedule).trim(),
    feePerTerm: String(req.body.feePerTerm || 'KES 2,000 / Semester').trim(),
    capacity: Number(req.body.capacity || 40),
    enrolled: Number(req.body.enrolled || 0),
    highlights: Array.isArray(req.body.highlights)
      ? req.body.highlights
      : ['Kisii University & Regional Pathway'],
    description: String(req.body.description || 'Competitive academy training program.').trim()
  };

  store.update((state) => {
    state.programs.push(program);
    return state;
  });

  return res.status(201).json({ program });
});

router.patch('/programs/:id', requireAdmin, (req, res) => {
  let updated = null;
  store.update((state) => {
    const idx = state.programs.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return state;
    updated = { ...state.programs[idx], ...req.body, id: state.programs[idx].id };
    state.programs[idx] = updated;
    return state;
  });
  if (!updated) {
    return res.status(404).json({ error: 'Program not found' });
  }
  return res.json({ program: updated });
});

router.delete('/programs/:id', requireAdmin, (req, res) => {
  let removed = false;
  store.update((state) => {
    const before = state.programs.length;
    state.programs = state.programs.filter((p) => p.id !== req.params.id);
    removed = state.programs.length < before;
    return state;
  });
  if (!removed) {
    return res.status(404).json({ error: 'Program not found' });
  }
  return res.json({ deleted: true });
});

router.get('/coaches', (_req, res) => {
  const db = store.read();
  res.json({ coaches: db.coaches });
});

router.post('/coaches', requireAdmin, (req, res) => {
  const missing = requireFields(req.body, ['name', 'role', 'specialty']);
  if (missing.length) {
    return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
  }

  const coach = {
    id: `coach-${uuidv4().slice(0, 8)}`,
    name: String(req.body.name).trim(),
    role: String(req.body.role).trim(),
    specialty: String(req.body.specialty).trim(),
    experience: String(req.body.experience || 'Certified Academy Coach').trim(),
    bio: String(req.body.bio || 'Serving athletes at Kisii University & Kisii County.').trim()
  };

  store.update((state) => {
    state.coaches.push(coach);
    return state;
  });

  return res.status(201).json({ coach });
});

router.delete('/coaches/:id', requireAdmin, (req, res) => {
  let removed = false;
  store.update((state) => {
    const before = state.coaches.length;
    state.coaches = state.coaches.filter((c) => c.id !== req.params.id);
    removed = state.coaches.length < before;
    return state;
  });
  if (!removed) {
    return res.status(404).json({ error: 'Coach not found' });
  }
  return res.json({ deleted: true });
});

router.get('/fixtures', (req, res) => {
  const db = store.read();
  let fixtures = [...db.fixtures];
  if (req.query.sport && req.query.sport !== 'All') {
    const q = String(req.query.sport).toLowerCase();
    fixtures = fixtures.filter((f) => f.sport.toLowerCase().includes(q));
  }
  if (req.query.status && req.query.status !== 'All') {
    fixtures = fixtures.filter((f) => f.status === req.query.status);
  }
  fixtures.sort((a, b) => String(a.date).localeCompare(String(b.date)));
  res.json({ fixtures });
});

router.post('/fixtures', requireAdmin, (req, res) => {
  const missing = requireFields(req.body, ['title', 'sport', 'date', 'venue']);
  if (missing.length) {
    return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
  }

  const status = req.body.status || 'Upcoming';
  if (!ALLOWED_FIXTURE_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Allowed: ${ALLOWED_FIXTURE_STATUSES.join(', ')}` });
  }

  const fixture = {
    id: `fix-${uuidv4().slice(0, 8)}`,
    title: String(req.body.title).trim(),
    sport: String(req.body.sport).trim(),
    opponent: String(req.body.opponent || 'Regional Select').trim(),
    date: String(req.body.date).trim(),
    time: String(req.body.time || '15:00 EAT').trim(),
    venue: String(req.body.venue).trim(),
    status,
    result: String(req.body.result || 'Scheduled').trim()
  };

  store.update((state) => {
    state.fixtures.push(fixture);
    return state;
  });

  return res.status(201).json({ fixture });
});

router.patch('/fixtures/:id', requireAdmin, (req, res) => {
  if (req.body.status && !ALLOWED_FIXTURE_STATUSES.includes(req.body.status)) {
    return res.status(400).json({ error: `Invalid status. Allowed: ${ALLOWED_FIXTURE_STATUSES.join(', ')}` });
  }
  let updated = null;
  store.update((state) => {
    const idx = state.fixtures.findIndex((f) => f.id === req.params.id);
    if (idx === -1) return state;
    updated = { ...state.fixtures[idx], ...req.body, id: state.fixtures[idx].id };
    state.fixtures[idx] = updated;
    return state;
  });
  if (!updated) {
    return res.status(404).json({ error: 'Fixture not found' });
  }
  return res.json({ fixture: updated });
});

router.delete('/fixtures/:id', requireAdmin, (req, res) => {
  let removed = false;
  store.update((state) => {
    const before = state.fixtures.length;
    state.fixtures = state.fixtures.filter((f) => f.id !== req.params.id);
    removed = state.fixtures.length < before;
    return state;
  });
  if (!removed) {
    return res.status(404).json({ error: 'Fixture not found' });
  }
  return res.json({ deleted: true });
});

router.post('/registrations', (req, res) => {
  const missing = requireFields(req.body, [
    'fullName',
    'email',
    'phone',
    'affiliation',
    'subCounty',
    'sport'
  ]);
  if (missing.length) {
    return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
  }

  let created = null;
  store.update((state) => {
    const trackingCode = generateTrackingCode(state.registrations);
    created = {
      id: `reg-${uuidv4().slice(0, 8)}`,
      trackingCode,
      fullName: String(req.body.fullName).trim(),
      email: String(req.body.email).trim().toLowerCase(),
      phone: String(req.body.phone).trim(),
      affiliation: String(req.body.affiliation).trim(),
      subCounty: String(req.body.subCounty).trim(),
      sport: String(req.body.sport).trim(),
      positionOrEvent: String(req.body.positionOrEvent || 'General Athlete').trim(),
      experienceLevel: String(req.body.experienceLevel || 'Developing').trim(),
      age: req.body.age ? Number(req.body.age) : null,
      notes: String(req.body.notes || '').trim(),
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    state.registrations.unshift(created);
    return state;
  });

  return res.status(201).json({
    message: 'Application submitted successfully. Save your tracking code for status updates.',
    registration: created
  });
});

router.get('/registrations/track/:code', (req, res) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  const db = store.read();
  const found = db.registrations.find((r) => r.trackingCode.toUpperCase() === code);
  if (!found) {
    return res.status(404).json({ error: `No registration found for code ${code}` });
  }
  return res.json({
    registration: {
      trackingCode: found.trackingCode,
      fullName: found.fullName,
      sport: found.sport,
      affiliation: found.affiliation,
      subCounty: found.subCounty,
      positionOrEvent: found.positionOrEvent,
      status: found.status,
      createdAt: found.createdAt
    }
  });
});

router.get('/registrations', requireAuth, (req, res) => {
  const db = store.read();
  if (req.user.role === 'admin') {
    return res.json({ registrations: db.registrations });
  }
  const own = db.registrations.filter(
    (r) => r.email.toLowerCase() === String(req.user.email).toLowerCase()
  );
  return res.json({ registrations: own });
});

router.patch('/registrations/:id', requireAdmin, (req, res) => {
  if (req.body.status && !ALLOWED_REGISTRATION_STATUSES.includes(req.body.status)) {
    return res.status(400).json({
      error: `Invalid status. Allowed: ${ALLOWED_REGISTRATION_STATUSES.join(', ')}`
    });
  }

  let updated = null;
  store.update((state) => {
    const idx = state.registrations.findIndex((r) => r.id === req.params.id);
    if (idx === -1) return state;
    const prevStatus = state.registrations[idx].status;
    updated = {
      ...state.registrations[idx],
      status: req.body.status || prevStatus,
      notes: req.body.notes !== undefined ? String(req.body.notes) : state.registrations[idx].notes
    };
    state.registrations[idx] = updated;

    // Increment program enrolled count when moving into Accepted for the first time
    if (prevStatus !== 'Accepted' && updated.status === 'Accepted') {
      const prog = state.programs.find(
        (p) => p.name.toLowerCase() === updated.sport.toLowerCase()
      );
      if (prog && prog.enrolled < prog.capacity) {
        prog.enrolled += 1;
      }
    }
    return state;
  });

  if (!updated) {
    return res.status(404).json({ error: 'Registration not found' });
  }
  return res.json({ registration: updated });
});

router.get('/news', (_req, res) => {
  const db = store.read();
  res.json({ news: db.news });
});

router.post('/news', requireAdmin, (req, res) => {
  const missing = requireFields(req.body, ['title', 'summary']);
  if (missing.length) {
    return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
  }

  const item = {
    id: `news-${uuidv4().slice(0, 8)}`,
    title: String(req.body.title).trim(),
    category: String(req.body.category || 'Academy Update').trim(),
    date: String(req.body.date || new Date().toISOString().slice(0, 10)).trim(),
    summary: String(req.body.summary).trim()
  };

  store.update((state) => {
    state.news.unshift(item);
    return state;
  });

  return res.status(201).json({ item });
});

router.delete('/news/:id', requireAdmin, (req, res) => {
  let removed = false;
  store.update((state) => {
    const before = state.news.length;
    state.news = state.news.filter((n) => n.id !== req.params.id);
    removed = state.news.length < before;
    return state;
  });
  if (!removed) {
    return res.status(404).json({ error: 'News item not found' });
  }
  return res.json({ deleted: true });
});

router.post('/inquiries', (req, res) => {
  const missing = requireFields(req.body, ['name', 'email', 'message']);
  if (missing.length) {
    return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}` });
  }

  const inquiry = {
    id: `inq-${uuidv4().slice(0, 8)}`,
    name: String(req.body.name).trim(),
    email: String(req.body.email).trim().toLowerCase(),
    subject: String(req.body.subject || 'General Inquiry').trim(),
    message: String(req.body.message).trim(),
    createdAt: new Date().toISOString()
  };

  store.update((state) => {
    state.inquiries.unshift(inquiry);
    return state;
  });

  return res.status(201).json({
    message: 'Thank you! Founder Ocholla James and the academy office have received your message.',
    inquiry
  });
});

router.get('/inquiries', requireAdmin, (_req, res) => {
  const db = store.read();
  res.json({ inquiries: db.inquiries });
});

module.exports = router;
