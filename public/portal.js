const TOKEN_KEY = 'ksa_auth_token';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function apiFetch(url, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function showAuth() {
  document.getElementById('authSection').style.display = 'block';
  document.getElementById('dashboardSection').style.display = 'none';
  document.getElementById('logoutBtn').style.display = 'none';
}

async function loadDashboard() {
  const me = await apiFetch('/api/auth/me');
  const user = me.user;

  document.getElementById('authSection').style.display = 'none';
  document.getElementById('dashboardSection').style.display = 'block';
  document.getElementById('logoutBtn').style.display = 'inline-flex';
  document.getElementById('userRoleBadge').textContent =
    user.role === 'admin' ? 'Founder / Admin Console' : 'Athlete Account';
  document.getElementById('welcomeHeading').textContent = `Welcome, ${user.name}`;

  if (user.role === 'admin') {
    document.getElementById('adminView').style.display = 'block';
    document.getElementById('athleteView').style.display = 'none';
    await refreshAdminData();
  } else {
    document.getElementById('adminView').style.display = 'none';
    document.getElementById('athleteView').style.display = 'block';
    await refreshAthleteData();
  }
}

async function refreshAthleteData() {
  const data = await apiFetch('/api/registrations');
  const regs = data.registrations || [];
  const box = document.getElementById('athleteRegistrations');
  if (!regs.length) {
    box.innerHTML =
      '<p style="color:var(--text-muted);">No trial applications found for your email yet. Apply on the home page to receive your tracking ID.</p>';
    return;
  }

  box.innerHTML = regs
    .map(
      (r) => `
      <div class="next-trial-box" style="margin-bottom:0.75rem;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong class="mono">${escapeHtml(r.trackingCode)}</strong>
          <span class="badge badge-gold">${escapeHtml(r.status)}</span>
        </div>
        <p style="margin-top:0.4rem;"><strong>${escapeHtml(r.sport)}</strong> — ${escapeHtml(r.positionOrEvent)}</p>
        <p style="font-size:0.84rem; color:var(--text-muted);">${escapeHtml(r.affiliation)} (${escapeHtml(r.subCounty)})</p>
      </div>
    `
    )
    .join('');
}

async function refreshAdminData() {
  const [regsRes, fixRes, inqRes] = await Promise.all([
    apiFetch('/api/registrations'),
    apiFetch('/api/fixtures'),
    apiFetch('/api/inquiries')
  ]);

  const regs = regsRes.registrations || [];
  const fixtures = fixRes.fixtures || [];
  const inquiries = inqRes.inquiries || [];

  document.getElementById('admTotalRegs').textContent = regs.length;
  document.getElementById('admPendingRegs').textContent = regs.filter((r) => r.status === 'Pending').length;
  document.getElementById('admAcceptedRegs').textContent = regs.filter((r) => r.status === 'Accepted').length;
  document.getElementById('admInquiries').textContent = inquiries.length;

  const statuses = ['Pending', 'Invited to Trials', 'Accepted', 'Waitlisted', 'Declined'];
  document.getElementById('adminRegsBody').innerHTML = regs
    .map(
      (r) => `
      <tr>
        <td class="mono">${escapeHtml(r.trackingCode)}</td>
        <td>
          <strong>${escapeHtml(r.fullName)}</strong><br />
          <span style="font-size:0.78rem; color:var(--text-muted);">${escapeHtml(r.email)} • ${escapeHtml(r.phone)}</span>
        </td>
        <td>${escapeHtml(r.sport)}<br /><span style="font-size:0.78rem; color:var(--text-muted);">${escapeHtml(r.positionOrEvent)}</span></td>
        <td>${escapeHtml(r.affiliation)}<br /><span style="font-size:0.78rem; color:var(--text-muted);">${escapeHtml(r.subCounty)}</span></td>
        <td><span class="badge badge-gold">${escapeHtml(r.status)}</span></td>
        <td>
          <select onchange="updateRegStatus('${escapeHtml(r.id)}', this.value)">
            ${statuses
              .map(
                (s) => `<option value="${escapeHtml(s)}" ${s === r.status ? 'selected' : ''}>${escapeHtml(s)}</option>`
              )
              .join('')}
          </select>
        </td>
      </tr>
    `
    )
    .join('');

  document.getElementById('adminFixturesList').innerHTML = fixtures
    .map(
      (f) => `
      <div class="next-trial-box" style="margin-top:0;">
        <div style="display:flex; justify-content:space-between; gap:0.5rem; align-items:center;">
          <strong>${escapeHtml(f.title)}</strong>
          <button class="btn btn-danger btn-sm" onclick="deleteFixture('${escapeHtml(f.id)}')">Delete</button>
        </div>
        <p style="font-size:0.84rem; color:var(--text-muted); margin-top:0.25rem;">
          ${escapeHtml(f.date)} • ${escapeHtml(f.sport)} • ${escapeHtml(f.status)} — ${escapeHtml(f.result)}
        </p>
      </div>
    `
    )
    .join('');

  document.getElementById('adminInquiriesList').innerHTML = inquiries.length
    ? inquiries
        .map(
          (i) => `
        <div class="next-trial-box" style="margin-top:0;">
          <strong>${escapeHtml(i.subject)}</strong>
          <p style="font-size:0.82rem; color:#6ee7b7;">${escapeHtml(i.name)} (${escapeHtml(i.email)})</p>
          <p style="font-size:0.86rem; color:var(--text-muted); margin-top:0.25rem;">${escapeHtml(i.message)}</p>
        </div>
      `
        )
        .join('')
    : '<p style="color:var(--text-muted);">No contact inquiries yet.</p>';
}

window.updateRegStatus = async function updateRegStatus(id, status) {
  await apiFetch(`/api/registrations/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  await refreshAdminData();
};

window.deleteFixture = async function deleteFixture(id) {
  await apiFetch(`/api/fixtures/${encodeURIComponent(id)}`, { method: 'DELETE' });
  await refreshAdminData();
};

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const feedback = document.getElementById('loginFeedback');
  const payload = Object.fromEntries(new FormData(e.target).entries());
  try {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    setToken(data.token);
    feedback.innerHTML = '';
    await loadDashboard();
  } catch (err) {
    feedback.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
  }
});

document.getElementById('signupForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const feedback = document.getElementById('signupFeedback');
  const payload = Object.fromEntries(new FormData(e.target).entries());
  try {
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    setToken(data.token);
    feedback.innerHTML = '';
    await loadDashboard();
  } catch (err) {
    feedback.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
  }
});

document.getElementById('addFixtureForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const feedback = document.getElementById('fixtureAdminFeedback');
  const payload = Object.fromEntries(new FormData(e.target).entries());
  try {
    await apiFetch('/api/fixtures', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    e.target.reset();
    feedback.innerHTML = '<div class="alert alert-success">Fixture published!</div>';
    await refreshAdminData();
  } catch (err) {
    feedback.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
  }
});

document.getElementById('addNewsForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const feedback = document.getElementById('newsAdminFeedback');
  const payload = Object.fromEntries(new FormData(e.target).entries());
  try {
    await apiFetch('/api/news', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    e.target.reset();
    feedback.innerHTML = '<div class="alert alert-success">News published to public site!</div>';
  } catch (err) {
    feedback.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
  }
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  setToken(null);
  showAuth();
});

(async function initPortal() {
  if (!getToken()) {
    showAuth();
    return;
  }
  try {
    await loadDashboard();
  } catch {
    setToken(null);
    showAuth();
  }
})();
