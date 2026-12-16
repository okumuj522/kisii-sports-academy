const state = {
  programs: [],
  fixtures: [],
  fixtureStatus: 'All',
  selectedProgram: null
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function fetchJson(url, options) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function renderPrograms() {
  const grid = document.getElementById('programsGrid');
  if (!state.programs.length) {
    grid.innerHTML = '<div class="card">No programs available yet.</div>';
    return;
  }

  grid.innerHTML = state.programs
    .map((p) => {
      const pct = Math.min(100, Math.round(((p.enrolled || 0) / Math.max(1, p.capacity || 1)) * 100));
      return `
        <article class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
            <span class="badge badge-emerald">${escapeHtml(p.category)}</span>
            <span class="mono" style="font-size:0.78rem; color:var(--text-muted);">${p.enrolled}/${p.capacity} Athletes</span>
          </div>
          <h3 style="margin-top:0.75rem; font-size:1.3rem;">${escapeHtml(p.name)}</h3>
          <p style="color:var(--text-muted); font-size:0.9rem; margin-top:0.35rem;">${escapeHtml(p.description)}</p>
          <div class="program-meta">
            <span><strong>Head Coach:</strong> ${escapeHtml(p.headCoach)}</span>
            <span><strong>Venue:</strong> ${escapeHtml(p.venue)}</span>
            <span><strong>Schedule:</strong> ${escapeHtml(p.schedule)}</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div class="card-actions">
            <button class="btn btn-primary btn-sm" onclick="applyForSport('${escapeHtml(p.name)}')">Apply for Trials</button>
            <button class="btn btn-outline btn-sm" onclick="openProgramModal('${escapeHtml(p.id)}')">Details</button>
          </div>
        </article>
      `;
    })
    .join('');

  // Keep registration dropdown synced with programs
  const regSport = document.getElementById('regSport');
  if (regSport && state.programs.length) {
    const current = regSport.value;
    regSport.innerHTML = state.programs
      .map((p) => `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)}</option>`)
      .join('');
    if (state.programs.some((p) => p.name === current)) {
      regSport.value = current;
    }
  }
}

function renderFixtures() {
  const grid = document.getElementById('fixturesGrid');
  const filtered =
    state.fixtureStatus === 'All'
      ? state.fixtures
      : state.fixtures.filter((f) => f.status === state.fixtureStatus);

  if (!filtered.length) {
    grid.innerHTML = '<div class="card">No fixtures match the selected filter.</div>';
    return;
  }

  grid.innerHTML = filtered
    .map((f) => {
      const badgeClass =
        f.status === 'Tryouts'
          ? 'badge-gold'
          : f.status === 'Completed'
            ? 'badge-muted'
            : 'badge-emerald';
      return `
        <article class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
            <span class="badge ${badgeClass}">${escapeHtml(f.status)}</span>
            <span class="mono" style="font-size:0.78rem; color:var(--text-muted);">${escapeHtml(f.date)} • ${escapeHtml(f.time)}</span>
          </div>
          <h3 style="margin-top:0.75rem; font-size:1.15rem;">${escapeHtml(f.title)}</h3>
          <div class="program-meta">
            <span><strong>Sport:</strong> ${escapeHtml(f.sport)}</span>
            <span><strong>Opponent / Group:</strong> ${escapeHtml(f.opponent)}</span>
            <span><strong>Venue:</strong> ${escapeHtml(f.venue)}</span>
          </div>
          <div style="margin-top:0.5rem; font-size:0.88rem; color:#fcd34d; font-weight:700;">
            ${escapeHtml(f.result)}
          </div>
        </article>
      `;
    })
    .join('');
}

window.applyForSport = function applyForSport(sportName) {
  const select = document.getElementById('regSport');
  if (select) {
    select.value = sportName;
  }
  closeProgramModal();
  document.getElementById('register').scrollIntoView({ behavior: 'smooth' });
};

window.openProgramModal = function openProgramModal(id) {
  const prog = state.programs.find((p) => p.id === id);
  if (!prog) return;
  state.selectedProgram = prog;

  document.getElementById('modalCategory').textContent = prog.category;
  document.getElementById('modalTitle').textContent = prog.name;
  document.getElementById('modalDescription').textContent = prog.description;
  document.getElementById('modalDetails').innerHTML = `
    <span><strong>Age Groups:</strong> ${escapeHtml(prog.ageGroups)}</span>
    <span><strong>Head Coach:</strong> ${escapeHtml(prog.headCoach)}</span>
    <span><strong>Venue:</strong> ${escapeHtml(prog.venue)}</span>
    <span><strong>Training Schedule:</strong> ${escapeHtml(prog.schedule)}</span>
    <span><strong>Term Contribution:</strong> ${escapeHtml(prog.feePerTerm)}</span>
  `;
  document.getElementById('modalHighlights').innerHTML = (prog.highlights || [])
    .map((h) => `<li>${escapeHtml(h)}</li>`)
    .join('');
  document.getElementById('modalApplyBtn').onclick = () => window.applyForSport(prog.name);

  const modal = document.getElementById('programModal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
};

function closeProgramModal() {
  const modal = document.getElementById('programModal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

async function loadOverview() {
  const data = await fetchJson('/api/overview');
  const { academy, stats } = data;
  document.getElementById('statPrograms').textContent = stats.programsCount;
  document.getElementById('statAthletes').textContent = stats.activeAthletes;
  document.getElementById('statCoaches').textContent = stats.coachesCount;
  document.getElementById('statFixtures').textContent = stats.upcomingFixtures;

  document.getElementById('founderName').textContent = academy.founder.name;
  document.getElementById('founderTitle').textContent = academy.founder.title;
  document.getElementById('founderContact').textContent = `${academy.founder.email} • ${academy.founder.phone}`;
  document.getElementById('founderQuote').textContent = `“${academy.founder.quote}”`;
  document.getElementById('founderBio').textContent = academy.founder.bio;

  document.getElementById('regionCoverage').innerHTML = (academy.regionCoverage || [])
    .map((area) => `<span class="badge badge-muted">${escapeHtml(area)}</span>`)
    .join('');
}

async function loadPrograms() {
  const data = await fetchJson('/api/programs');
  state.programs = data.programs || [];
  renderPrograms();
}

async function loadFixtures() {
  const data = await fetchJson('/api/fixtures');
  state.fixtures = data.fixtures || [];
  renderFixtures();

  const nextTrial = state.fixtures.find((f) => f.status === 'Tryouts' || f.status === 'Upcoming');
  if (nextTrial) {
    document.getElementById('nextTrialTitle').textContent = nextTrial.title;
    document.getElementById('nextTrialMeta').textContent = `${nextTrial.date} • ${nextTrial.time} • ${nextTrial.venue}`;
  }
}

async function loadCoaches() {
  const data = await fetchJson('/api/coaches');
  const coaches = data.coaches || [];
  document.getElementById('coachesGrid').innerHTML = coaches
    .map(
      (c, idx) => `
      <article class="card">
        <span class="badge ${idx === 0 ? 'badge-gold' : 'badge-emerald'}">${escapeHtml(c.role)}</span>
        <h3 style="margin-top:0.7rem;">${escapeHtml(c.name)}</h3>
        <p style="font-size:0.86rem; color:#6ee7b7; margin-top:0.25rem;">${escapeHtml(c.specialty)}</p>
        <p style="font-size:0.88rem; color:var(--text-muted); margin-top:0.55rem;">${escapeHtml(c.bio)}</p>
        <p style="font-size:0.78rem; color:var(--text-muted); margin-top:0.75rem;">${escapeHtml(c.experience)}</p>
      </article>
    `
    )
    .join('');
}

async function loadNews() {
  const data = await fetchJson('/api/news');
  const news = data.news || [];
  document.getElementById('newsList').innerHTML = news
    .map(
      (n) => `
      <article class="card">
        <div style="display:flex; justify-content:space-between; gap:0.5rem; align-items:center;">
          <span class="badge badge-emerald">${escapeHtml(n.category)}</span>
          <span class="mono" style="font-size:0.78rem; color:var(--text-muted);">${escapeHtml(n.date)}</span>
        </div>
        <h3 style="margin-top:0.6rem; font-size:1.1rem;">${escapeHtml(n.title)}</h3>
        <p style="color:var(--text-muted); font-size:0.9rem; margin-top:0.35rem;">${escapeHtml(n.summary)}</p>
      </article>
    `
    )
    .join('');
}

function setupEventListeners() {
  document.getElementById('mobileToggle').addEventListener('click', () => {
    document.getElementById('navLinks').classList.toggle('open');
  });

  document.getElementById('closeModalBtn').addEventListener('click', closeProgramModal);
  document.getElementById('programModal').addEventListener('click', (e) => {
    if (e.target.id === 'programModal') closeProgramModal();
  });

  document.querySelectorAll('#fixtureStatusFilters .filter-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#fixtureStatusFilters .filter-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.fixtureStatus = btn.dataset.status;
      renderFixtures();
    });
  });

  document.getElementById('registrationForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const feedback = document.getElementById('registrationFeedback');
    const formData = new FormData(e.target);
    const payload = Object.fromEntries(formData.entries());

    try {
      const result = await fetchJson('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const reg = result.registration;
      feedback.innerHTML = `
        <div class="alert alert-success">
          <strong>Application Received!</strong><br />
          Tracking Code: <span class="mono" style="font-weight:700; color:#fcd34d;">${escapeHtml(reg.trackingCode)}</span><br />
          Status: <strong>${escapeHtml(reg.status)}</strong> for ${escapeHtml(reg.sport)}.
        </div>
      `;
      document.getElementById('trackCodeInput').value = reg.trackingCode;
      e.target.reset();
    } catch (err) {
      feedback.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  });

  document.getElementById('trackForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = document.getElementById('trackCodeInput').value.trim();
    const resultEl = document.getElementById('trackResult');
    if (!code) return;

    try {
      const data = await fetchJson(`/api/registrations/track/${encodeURIComponent(code)}`);
      const r = data.registration;
      resultEl.innerHTML = `
        <div class="alert alert-success">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
            <strong class="mono">${escapeHtml(r.trackingCode)}</strong>
            <span class="badge badge-gold">${escapeHtml(r.status)}</span>
          </div>
          <p style="margin-top:0.45rem;"><strong>${escapeHtml(r.fullName)}</strong> — ${escapeHtml(r.sport)}</p>
          <p style="font-size:0.84rem; opacity:0.9;">${escapeHtml(r.affiliation)} (${escapeHtml(r.subCounty)}) • ${escapeHtml(r.positionOrEvent)}</p>
        </div>
      `;
    } catch (err) {
      resultEl.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  });

  document.getElementById('inquiryForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const feedback = document.getElementById('inquiryFeedback');
    const payload = Object.fromEntries(new FormData(e.target).entries());

    try {
      const data = await fetchJson('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      feedback.innerHTML = `<div class="alert alert-success">${escapeHtml(data.message)}</div>`;
      e.target.reset();
    } catch (err) {
      feedback.innerHTML = `<div class="alert alert-error">${escapeHtml(err.message)}</div>`;
    }
  });
}

async function init() {
  setupEventListeners();
  await Promise.allSettled([
    loadOverview(),
    loadPrograms(),
    loadFixtures(),
    loadCoaches(),
    loadNews()
  ]);
}

init();
