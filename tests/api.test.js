const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');

const tempDataFile = path.join(os.tmpdir(), `ksa-test-${Date.now()}.json`);
process.env.DATA_FILE = tempDataFile;
process.env.JWT_SECRET = 'test-secret-ksa';
process.env.ADMIN_EMAIL = 'ocholla@kisiisportsacademy.ke';
process.env.ADMIN_PASSWORD = 'TestPassword2026!';

const { createApp } = require('../src/app');

let server;
let baseUrl;

test.before(async () => {
  const app = createApp();
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  if (fs.existsSync(tempDataFile)) {
    fs.unlinkSync(tempDataFile);
  }
});

async function request(pathname, options = {}) {
  const res = await fetch(`${baseUrl}${pathname}`, options);
  const body = await res.json();
  return { status: res.status, body };
}

test('GET /api/health returns ok and overview names Ocholla James as founder', async () => {
  const health = await request('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.ok, true);

  const overview = await request('/api/overview');
  assert.equal(overview.status, 200);
  assert.equal(overview.body.academy.founder.name, 'Ocholla James');
  assert.equal(overview.body.stats.programsCount, 5);
});

test('Public athlete registration generates tracking code and allows status lookup', async () => {
  const created = await request('/api/registrations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Dennis Ombati',
      email: 'dennis.ombati@kisiiuniversity.ac.ke',
      phone: '+254 711 222 333',
      affiliation: 'Kisii University Student',
      subCounty: 'Kitutu Chache South',
      sport: 'Athletics (Track & Field)',
      positionOrEvent: '800m'
    })
  });

  assert.equal(created.status, 201);
  const code = created.body.registration.trackingCode;
  assert.match(code, /^KSA-2026-\d+$/);

  const tracked = await request(`/api/registrations/track/${code}`);
  assert.equal(tracked.status, 200);
  assert.equal(tracked.body.registration.fullName, 'Dennis Ombati');
  assert.equal(tracked.body.registration.status, 'Pending');
});

test('Founder admin login allows updating registration status and creating fixtures', async () => {
  const unauth = await request('/api/registrations');
  assert.equal(unauth.status, 401);

  const login = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD
    })
  });
  assert.equal(login.status, 200);
  assert.equal(login.body.user.role, 'admin');
  const token = login.body.token;

  const list = await request('/api/registrations', {
    headers: { Authorization: `Bearer ${token}` }
  });
  assert.equal(list.status, 200);
  const dennis = list.body.registrations.find((r) => r.fullName === 'Dennis Ombati');
  assert.ok(dennis);

  const updated = await request(`/api/registrations/${dennis.id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ status: 'Invited to Trials' })
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.registration.status, 'Invited to Trials');

  const fix = await request('/api/fixtures', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      title: 'Kisii Campus 5x5 Showcase',
      sport: 'Basketball (5x5 & 3x3)',
      date: '2027-02-01',
      venue: 'Kisii University Floodlit Courts',
      status: 'Upcoming'
    })
  });
  assert.equal(fix.status, 201);
  assert.equal(fix.body.fixture.title, 'Kisii Campus 5x5 Showcase');
});
