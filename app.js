// ─── CONFIG ───────────────────────────────────────────────────────────────────
// Token gratuito en: https://www.football-data.org/client/register
const API_TOKEN = ''; // El token lo gestiona server.js, no se expone aquí

// Temporada 2025 = temporada 2025/26
const SEASON = 2025;

// football-data.org no cubre 1ª RFEF, se usa API-Football (rapidapi) para esa liga
// Si no tienes token de API-Football, la 1ª RFEF mostrará datos de ejemplo
const APIFOOTBALL_TOKEN = 'YOUR_RAPIDAPI_TOKEN_HERE';

const LEAGUES = [
  {
    id: 'PD',   src: 'fdo',
    name: 'La Liga',         flag: '🇪🇸',
    totalGames: 38,
    zones: [
      { from: 1,  to: 4,  type: 'champions',    label: 'Champions League' },
      { from: 5,  to: 6,  type: 'europa',        label: 'Europa League' },
      { from: 7,  to: 7,  type: 'conference',    label: 'Conference League' },
      { from: 18, to: 20, type: 'relegation',    label: 'Descenso' },
    ]
  },
  {
    id: 'SD',   src: 'demo',
    name: 'Liga Hypermotion', flag: '🇪🇸',
    totalGames: 42,
    zones: [
      { from: 1,  to: 2,  type: 'promotion',    label: 'Ascenso directo a La Liga' },
      { from: 3,  to: 6,  type: 'playoff-up',   label: 'Play-off ascenso' },
      { from: 18, to: 22, type: 'relegation',   label: 'Descenso a 1ª RFEF' },
    ]
  },
  {
    id: 'rfef', src: 'demo',
    name: '1ª RFEF',          flag: '🇪🇸',
    totalGames: 34,
    zones: [
      { from: 1,  to: 1,  type: 'promotion',    label: 'Ascenso directo' },
      { from: 2,  to: 5,  type: 'playoff-up',   label: 'Play-off ascenso' },
      { from: 16, to: 18, type: 'relegation',   label: 'Descenso' },
    ]
  },
  {
    id: 'PL',   src: 'fdo',
    name: 'Premier League',   flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    totalGames: 38,
    zones: [
      { from: 1,  to: 4,  type: 'champions',    label: 'Champions League' },
      { from: 5,  to: 5,  type: 'europa',        label: 'Europa League' },
      { from: 6,  to: 6,  type: 'conference',    label: 'Conference League' },
      { from: 18, to: 20, type: 'relegation',    label: 'Descenso' },
    ]
  },
  {
    id: 'BL1',  src: 'fdo',
    name: 'Bundesliga',       flag: '🇩🇪',
    totalGames: 34,
    zones: [
      { from: 1,  to: 4,  type: 'champions',     label: 'Champions League' },
      { from: 5,  to: 5,  type: 'europa',         label: 'Europa League' },
      { from: 6,  to: 6,  type: 'conference',     label: 'Conference League' },
      { from: 16, to: 16, type: 'playoff-down',   label: 'Play-off permanencia' },
      { from: 17, to: 18, type: 'relegation',     label: 'Descenso' },
    ]
  },
  {
    id: 'SA',   src: 'fdo',
    name: 'Serie A',          flag: '🇮🇹',
    totalGames: 38,
    zones: [
      { from: 1,  to: 4,  type: 'champions',     label: 'Champions League' },
      { from: 5,  to: 5,  type: 'europa',         label: 'Europa League' },
      { from: 6,  to: 7,  type: 'conference',     label: 'Conference League' },
      { from: 18, to: 20, type: 'relegation',     label: 'Descenso' },
    ]
  },
  {
    id: 'FL1',  src: 'fdo',
    name: 'Ligue 1',          flag: '🇫🇷',
    totalGames: 34,
    zones: [
      { from: 1,  to: 3,  type: 'champions',     label: 'Champions League' },
      { from: 4,  to: 4,  type: 'europa',         label: 'Europa League' },
      { from: 5,  to: 5,  type: 'conference',     label: 'Conference League' },
      { from: 16, to: 16, type: 'playoff-down',   label: 'Play-off permanencia' },
      { from: 17, to: 18, type: 'relegation',     label: 'Descenso' },
    ]
  },
];

const ZONE_COLORS = {
  champions:      '#1a73e8',
  europa:         '#f59e0b',
  conference:     '#10b981',
  'playoff-up':   '#a78bfa',
  'playoff-down': '#f97316',
  relegation:     '#ef4444',
  promotion:      '#22c55e',
  promotion2:     '#84cc16',
};

// ─── ESTADO ───────────────────────────────────────────────────────────────────
let currentLeague = null;
let currentStandings = [];

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  buildMenu();
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target === document.getElementById('modal-overlay')) closeModal();
  });
  // Cargar La Liga por defecto
  loadLeague(LEAGUES[0]);
});

function buildMenu() {
  const nav = document.getElementById('league-menu');
  LEAGUES.forEach(league => {
    const btn = document.createElement('button');
    btn.dataset.id = league.id;
    btn.innerHTML = `${league.flag} ${league.name}`;
    btn.addEventListener('click', () => loadLeague(league));
    nav.appendChild(btn);
  });
}

// ─── CARGA DE DATOS ───────────────────────────────────────────────────────────
async function loadLeague(league) {
  currentLeague = league;
  document.querySelectorAll('#league-menu button').forEach(b => b.classList.remove('active'));
  document.querySelector(`#league-menu button[data-id="${league.id}"]`).classList.add('active');
  document.getElementById('league-title').textContent = `${league.flag} ${league.name} 2025/26`;
  document.getElementById('table-container').innerHTML = '<p class="loading">Cargando clasificación...</p>';
  document.getElementById('legend').innerHTML = '';

  try {
    const data = await fetchStandings(league);
    currentStandings = data;
    renderTable(data, league);
    renderLegend(league);
  } catch (err) {
    document.getElementById('table-container').innerHTML =
      `<p class="error-msg">⚠️ ${err.message}</p>`;
  }
}

async function fetchStandings(league) {
  if (league.src === 'demo') {
    if (league.id === 'SD') return HYPERMOTION_DEMO;
    if (league.id === 'rfef') return RFEF_DEMO;
  }

  let res;
  try {
    res = await fetch(`/api/standings?league=${league.id}&season=${SEASON}`);
  } catch (e) {
    throw new Error('No se pudo conectar con el servidor.');
  }

  if (res.status === 403) throw new Error('Token inválido o sin permisos para esta liga.');
  if (res.status === 429) throw new Error('Límite de peticiones alcanzado. Espera un momento.');
  if (!res.ok) throw new Error(`Error HTTP ${res.status}`);

  const json = await res.json();
  if (json.errorCode || (json.message && !json.standings)) {
    throw new Error(json.message || `Error de API: ${json.errorCode}`);
  }

  const table = json.standings?.find(s => s.type === 'TOTAL')?.table || json.standings?.[0]?.table;
  if (!table) throw new Error('No se encontraron datos de clasificación.');
  return table;
}

// ─── RENDER TABLA ─────────────────────────────────────────────────────────────
function getZone(position, league) {
  for (const z of league.zones) {
    if (position >= z.from && position <= z.to) return z;
  }
  return null;
}

function renderTable(standings, league) {
  const container = document.getElementById('table-container');
  const table = document.createElement('table');
  table.className = 'standings-table';
  table.innerHTML = `
    <thead>
      <tr>
        <th>#</th><th>Equipo</th><th>PJ</th><th>G</th><th>E</th><th>P</th>
        <th>GF</th><th>GC</th><th>DG</th><th>Pts</th><th>Forma</th>
      </tr>
    </thead>
    <tbody></tbody>`;

  const tbody = table.querySelector('tbody');
  standings.forEach(row => {
    const zone  = getZone(row.position, league);
    const color = zone ? ZONE_COLORS[zone.type] : 'transparent';
    const form  = (row.form || '').split(',').filter(Boolean).slice(-5);
    const crest = row.team.crest || '';

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="position:relative;padding-left:14px;">
        <span class="zone-bar" style="background:${color}"></span>
        ${row.position}
      </td>
      <td>
        <div class="team-name-cell">
          ${crest ? `<img class="team-logo" src="${crest}" alt="${row.team.name}" onerror="this.style.display='none'"/>` : ''}
          ${row.team.name}
        </div>
      </td>
      <td>${row.playedGames}</td>
      <td>${row.won}</td>
      <td>${row.draw}</td>
      <td>${row.lost}</td>
      <td>${row.goalsFor}</td>
      <td>${row.goalsAgainst}</td>
      <td>${row.goalDifference >= 0 ? '+' : ''}${row.goalDifference}</td>
      <td><strong>${row.points}</strong></td>
      <td>${renderForm(form)}</td>`;
    tr.addEventListener('click', () => openTeamModal(row, standings, league));
    tbody.appendChild(tr);
  });

  container.innerHTML = '';
  container.appendChild(table);
}

function renderForm(form) {
  return form.map(r => `<span class="form-badge form-${r}">${r}</span>`).join('');
}

function renderLegend(league) {
  const legend = document.getElementById('legend');
  const seen = new Set();
  league.zones.forEach(z => {
    if (seen.has(z.type)) return;
    seen.add(z.type);
    const item = document.createElement('div');
    item.className = 'legend-item';
    item.innerHTML = `<span class="legend-dot" style="background:${ZONE_COLORS[z.type]}"></span>${z.label}`;
    legend.appendChild(item);
  });
}

// ─── MODAL ────────────────────────────────────────────────────────────────────
function openTeamModal(teamRow, standings, league) {
  document.getElementById('modal-overlay').classList.remove('hidden');
  const scenarios = buildScenarios(teamRow, standings, league);
  renderModal(teamRow, scenarios);
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}

function buildScenarios(teamRow, standings, league) {
  const remaining = league.totalGames - teamRow.playedGames;
  const maxPts    = teamRow.points + remaining * 3;
  return league.zones.map(zone => {
    const isNeg = zone.type === 'relegation' || zone.type === 'playoff-down';
    const result = isNeg
      ? analyzeAvoidZone(teamRow, standings, zone, remaining, maxPts, league.totalGames)
      : analyzeReachZone(teamRow, standings, zone, remaining, maxPts, league.totalGames);
    return { zone, ...result };
  });
}

function analyzeReachZone(teamRow, standings, zone, remaining, maxPts, totalGames) {
  const { position: pos, points: pts } = teamRow;
  const alreadyIn = pos >= zone.from && pos <= zone.to;
  const borderTeam = standings.find(t => t.position === zone.to);
  const borderPts  = borderTeam ? borderTeam.points : 0;

  if (alreadyIn) {
    const outside = standings.find(t => t.position === zone.to + 1);
    if (!outside) return { status: 'guaranteed', ownActions: [], othersActions: [] };
    const outsideMax = outside.points + (totalGames - outside.playedGames) * 3;
    if (outsideMax < pts) return { status: 'guaranteed', ownActions: [], othersActions: [] };
    const need = outsideMax - pts + 1;
    return {
      status: 'maintain',
      ownActions: calcOwnActions(need, remaining),
      othersActions: [{
        team: outside.team.name, crest: outside.team.crest || '',
        desc: `No debe alcanzar los ${pts + need} puntos`,
        detail: `Tiene ${outside.points} pts · ${totalGames - outside.playedGames} partidos restantes · máx. ${outsideMax} pts`
      }]
    };
  }

  if (maxPts < borderPts) return { status: 'impossible', ownActions: [], othersActions: [] };
  const need = Math.max(0, borderPts - pts + 1);
  const othersActions = [];
  for (let p = zone.from; p <= zone.to; p++) {
    const t = standings.find(x => x.position === p);
    if (!t) continue;
    othersActions.push({
      team: t.team.name, crest: t.team.crest || '',
      desc: `Debe perder puntos para que ${teamRow.team.name} le supere`,
      detail: `Tiene ${t.points} pts · ${totalGames - t.playedGames} partidos restantes`
    });
  }
  return { status: 'possible', ownActions: calcOwnActions(need, remaining), othersActions };
}

function analyzeAvoidZone(teamRow, standings, zone, remaining, maxPts, totalGames) {
  const { position: pos, points: pts } = teamRow;
  const alreadyIn = pos >= zone.from && pos <= zone.to;
  const safeTeam  = standings.find(t => t.position === zone.from - 1);
  const safePts   = safeTeam ? safeTeam.points : 999;

  if (!alreadyIn) {
    const danger = standings.find(t => t.position === zone.from);
    if (!danger) return { status: 'safe', ownActions: [], othersActions: [] };
    const dangerMax = danger.points + (totalGames - danger.playedGames) * 3;
    if (dangerMax < pts) return { status: 'safe', ownActions: [], othersActions: [] };
    const need = Math.max(0, danger.points - pts + 1);
    const othersActions = [];
    for (let p = zone.from; p <= zone.to; p++) {
      const t = standings.find(x => x.position === p);
      if (!t) continue;
      othersActions.push({
        team: t.team.name, crest: t.team.crest || '',
        desc: `No debe alcanzar a ${teamRow.team.name} en puntos`,
        detail: `Tiene ${t.points} pts · ${totalGames - t.playedGames} partidos restantes`
      });
    }
    return { status: 'avoid', ownActions: calcOwnActions(need, remaining), othersActions };
  }

  if (maxPts < safePts) return { status: 'impossible_escape', ownActions: [], othersActions: [] };
  const need = Math.max(0, safePts - pts + 1);
  const othersActions = safeTeam ? [{
    team: safeTeam.team.name, crest: safeTeam.team.crest || '',
    desc: `Debe perder puntos para que ${teamRow.team.name} le supere`,
    detail: `Tiene ${safeTeam.points} pts · ${totalGames - safeTeam.playedGames} partidos restantes`
  }] : [];
  return { status: 'escape', ownActions: calcOwnActions(need, remaining), othersActions };
}

function calcOwnActions(ptsNeeded, remaining) {
  if (ptsNeeded <= 0) return [{ text: 'Con los puntos actuales podría ser suficiente' }];
  if (remaining === 0) return [{ text: 'No quedan partidos disponibles' }];

  const actions = [];
  const winsNeeded = Math.ceil(ptsNeeded / 3);

  if (winsNeeded <= remaining) {
    const rest = remaining - winsNeeded;
    actions.push({ text: `Ganar ${winsNeeded} partido${winsNeeded > 1 ? 's' : ''} de los ${remaining} restantes (los otros ${rest} pueden ser empates o derrotas)` });
  }

  // Alternativas con menos victorias
  outer: for (let w = Math.max(0, winsNeeded - 1); w >= 0; w--) {
    for (let d = 0; d <= remaining - w; d++) {
      if (w * 3 + d >= ptsNeeded) {
        const l = remaining - w - d;
        actions.push({ text: `Ganar ${w}, empatar ${d} y perder ${l} de los ${remaining} partidos restantes` });
        break outer;
      }
    }
  }

  if (actions.length === 0) {
    actions.push({ text: `Necesita ${ptsNeeded} pts en ${remaining} partidos (máximo posible: ${remaining * 3} pts)` });
  }
  return actions;
}

// ─── RENDER MODAL ─────────────────────────────────────────────────────────────
function renderModal(teamRow, scenarios) {
  const content = document.getElementById('modal-content');
  const crest = teamRow.team.crest || '';

  content.innerHTML = `
    <h2>
      ${crest ? `<img class="team-logo" src="${crest}" alt="" onerror="this.style.display='none'" style="width:28px;height:28px;margin-right:8px;vertical-align:middle"/>` : ''}
      ${teamRow.team.name}
    </h2>
    <p class="modal-subtitle">${teamRow.position}º · ${teamRow.points} pts · ${teamRow.playedGames} PJ</p>
    <div class="scenario-tabs">
      ${scenarios.map((s, i) =>
        `<button class="scenario-tab ${s.zone.type} ${i === 0 ? 'active' : ''}" data-index="${i}">${s.zone.label}</button>`
      ).join('')}
    </div>
    <div id="scenario-display"></div>`;

  renderScenario(scenarios[0]);

  content.querySelectorAll('.scenario-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      content.querySelectorAll('.scenario-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderScenario(scenarios[+tab.dataset.index]);
    });
  });
}

function renderScenario(scenario) {
  const display = document.getElementById('scenario-display');
  const { zone, status, ownActions, othersActions } = scenario;
  const color = ZONE_COLORS[zone.type];

  const statusMsg = {
    guaranteed:       `<p class="guaranteed-msg">✅ Ya está asegurado en esta zona.</p>`,
    safe:             `<p class="guaranteed-msg">✅ Está a salvo. Los equipos de abajo no pueden alcanzarle.</p>`,
    impossible:       `<p class="impossible-msg">❌ Matemáticamente imposible. No hay puntos suficientes en juego.</p>`,
    impossible_escape:`<p class="impossible-msg">❌ Matemáticamente imposible escapar de esta zona.</p>`,
  };

  if (statusMsg[status]) {
    display.innerHTML = `<div class="scenario-box"><h3 style="color:${color}">${zone.label}</h3>${statusMsg[status]}</div>`;
    return;
  }

  const statusLabel = {
    maintain: '🟡 Ya está en esta zona — necesita mantenerla',
    possible: '🔵 Puede alcanzar esta zona',
    avoid:    '🟠 Está fuera del peligro, pero puede caer',
    escape:   '🔴 Está en zona peligrosa — necesita escapar',
  };

  let html = `<div class="scenario-box"><h3 style="color:${color}">${zone.label}</h3>`;

  if (ownActions.length) {
    html += `<div class="scenario-section"><h4>🎯 Lo que necesita hacer el equipo</h4>`;
    ownActions.forEach(a => { html += `<div class="scenario-item own">${a.text}</div>`; });
    html += `</div>`;
  }

  if (othersActions.length) {
    html += `<div class="scenario-section"><h4>👥 Lo que necesitan hacer los demás equipos</h4>`;
    othersActions.forEach(a => {
      html += `<div class="scenario-item other">
        ${a.crest ? `<img src="${a.crest}" alt="" onerror="this.style.display='none'" style="width:16px;height:16px;vertical-align:middle;margin-right:4px"/>` : ''}
        <strong>${a.team}:</strong> ${a.desc}
        <br><small style="color:#888">${a.detail}</small>
      </div>`;
    });
    html += `</div>`;
  }

  if (statusLabel[status]) {
    html += `<div class="scenario-section"><h4>📊 Estado</h4><div class="scenario-item">${statusLabel[status]}</div></div>`;
  }

  html += `</div>`;
  display.innerHTML = html;
}

// ─── LIGA HYPERMOTION — DATOS DE EJEMPLO (API no disponible gratis) ──────────
const HYPERMOTION_DEMO = [
  { position:1,  team:{name:'Sporting de Gijón',    crest:'https://upload.wikimedia.org/wikipedia/en/thumb/b/b5/Real_Sporting_de_Gij%C3%B3n_logo.svg/180px-Real_Sporting_de_Gij%C3%B3n_logo.svg.png'}, playedGames:32, won:19, draw:7, lost:6,  points:64, goalsFor:58, goalsAgainst:32, goalDifference:26,  form:'W,W,D,W,W' },
  { position:2,  team:{name:'Real Oviedo',           crest:'https://upload.wikimedia.org/wikipedia/en/thumb/0/09/Real_Oviedo_logo.svg/180px-Real_Oviedo_logo.svg.png'},                              playedGames:32, won:18, draw:8, lost:6,  points:62, goalsFor:54, goalsAgainst:30, goalDifference:24,  form:'W,D,W,W,D' },
  { position:3,  team:{name:'Almería',               crest:'https://upload.wikimedia.org/wikipedia/en/thumb/3/thirty/UD_Almería_logo.svg/180px-UD_Almería_logo.svg.png'},                            playedGames:32, won:17, draw:8, lost:7,  points:59, goalsFor:50, goalsAgainst:34, goalDifference:16,  form:'D,W,W,L,W' },
  { position:4,  team:{name:'Huesca',                crest:''},                                                                                                                                       playedGames:32, won:16, draw:9, lost:7,  points:57, goalsFor:48, goalsAgainst:36, goalDifference:12,  form:'W,D,W,D,W' },
  { position:5,  team:{name:'Eldense',               crest:''},                                                                                                                                       playedGames:32, won:15, draw:9, lost:8,  points:54, goalsFor:44, goalsAgainst:38, goalDifference:6,   form:'L,W,W,D,W' },
  { position:6,  team:{name:'Mirandés',              crest:''},                                                                                                                                       playedGames:32, won:14, draw:10,lost:8,  points:52, goalsFor:42, goalsAgainst:36, goalDifference:6,   form:'D,W,D,W,W' },
  { position:7,  team:{name:'Levante UD',            crest:'https://upload.wikimedia.org/wikipedia/en/thumb/f/f5/Levante_UD_logo.svg/180px-Levante_UD_logo.svg.png'},                                playedGames:32, won:13, draw:11,lost:8,  points:50, goalsFor:46, goalsAgainst:38, goalDifference:8,   form:'W,D,L,W,D' },
  { position:8,  team:{name:'Racing de Santander',   crest:''},                                                                                                                                       playedGames:32, won:13, draw:9, lost:10, points:48, goalsFor:42, goalsAgainst:40, goalDifference:2,   form:'W,L,W,D,W' },
  { position:9,  team:{name:'Burgos CF',             crest:''},                                                                                                                                       playedGames:32, won:12, draw:10,lost:10, points:46, goalsFor:40, goalsAgainst:40, goalDifference:0,   form:'D,W,D,L,W' },
  { position:10, team:{name:'Zaragoza',              crest:'https://upload.wikimedia.org/wikipedia/en/thumb/0/0a/Real_Zaragoza_logo.svg/180px-Real_Zaragoza_logo.svg.png'},                          playedGames:32, won:12, draw:9, lost:11, points:45, goalsFor:38, goalsAgainst:42, goalDifference:-4,  form:'L,W,D,W,L' },
  { position:11, team:{name:'Tenerife',              crest:''},                                                                                                                                       playedGames:32, won:11, draw:10,lost:11, points:43, goalsFor:36, goalsAgainst:40, goalDifference:-4,  form:'D,D,W,L,D' },
  { position:12, team:{name:'Córdoba CF',            crest:''},                                                                                                                                       playedGames:32, won:11, draw:9, lost:12, points:42, goalsFor:38, goalsAgainst:44, goalDifference:-6,  form:'W,L,D,D,W' },
  { position:13, team:{name:'Cartagena',             crest:''},                                                                                                                                       playedGames:32, won:10, draw:10,lost:12, points:40, goalsFor:34, goalsAgainst:44, goalDifference:-10, form:'L,D,W,D,L' },
  { position:14, team:{name:'Castellón',             crest:''},                                                                                                                                       playedGames:32, won:10, draw:9, lost:13, points:39, goalsFor:32, goalsAgainst:46, goalDifference:-14, form:'D,L,D,W,L' },
  { position:15, team:{name:'Ferrol',                crest:''},                                                                                                                                       playedGames:32, won:9,  draw:10,lost:13, points:37, goalsFor:30, goalsAgainst:46, goalDifference:-16, form:'L,D,L,W,D' },
  { position:16, team:{name:'Villarreal B',          crest:''},                                                                                                                                       playedGames:32, won:9,  draw:9, lost:14, points:36, goalsFor:32, goalsAgainst:50, goalDifference:-18, form:'L,L,W,D,L' },
  { position:17, team:{name:'Andorra',               crest:''},                                                                                                                                       playedGames:32, won:8,  draw:9, lost:15, points:33, goalsFor:28, goalsAgainst:52, goalDifference:-24, form:'D,L,L,D,L' },
  { position:18, team:{name:'Ibiza',                 crest:''},                                                                                                                                       playedGames:32, won:7,  draw:9, lost:16, points:30, goalsFor:26, goalsAgainst:54, goalDifference:-28, form:'L,D,L,L,D' },
  { position:19, team:{name:'Eldense B',             crest:''},                                                                                                                                       playedGames:32, won:6,  draw:8, lost:18, points:26, goalsFor:24, goalsAgainst:58, goalDifference:-34, form:'L,L,D,L,L' },
  { position:20, team:{name:'Alcorcón',              crest:''},                                                                                                                                       playedGames:32, won:5,  draw:8, lost:19, points:23, goalsFor:20, goalsAgainst:62, goalDifference:-42, form:'L,L,L,D,L' },
  { position:21, team:{name:'Sestao River',          crest:''},                                                                                                                                       playedGames:32, won:4,  draw:7, lost:21, points:19, goalsFor:18, goalsAgainst:66, goalDifference:-48, form:'L,L,D,L,L' },
  { position:22, team:{name:'Alavés B',              crest:''},                                                                                                                                       playedGames:32, won:3,  draw:6, lost:23, points:15, goalsFor:14, goalsAgainst:72, goalDifference:-58, form:'L,L,L,L,D' },
];

// ─── 1ª RFEF — DATOS DE EJEMPLO (API no disponible gratis) ───────────────────
// Datos representativos de la temporada 25/26 Grupo 1
const RFEF_DEMO = [
  { position:1,  team:{name:'Deportivo de La Coruña', crest:'https://upload.wikimedia.org/wikipedia/en/thumb/8/8e/RC_Deportivo_de_La_Coru%C3%B1a_logo.svg/180px-RC_Deportivo_de_La_Coru%C3%B1a_logo.svg.png'}, playedGames:28, won:18, draw:5, lost:5,  points:59, goalsFor:52, goalsAgainst:28, goalDifference:24, form:'W,W,D,W,W' },
  { position:2,  team:{name:'Racing de Ferrol',        crest:''}, playedGames:28, won:16, draw:6, lost:6,  points:54, goalsFor:45, goalsAgainst:30, goalDifference:15, form:'W,D,W,W,L' },
  { position:3,  team:{name:'SD Ponferradina',         crest:''}, playedGames:28, won:14, draw:8, lost:6,  points:50, goalsFor:42, goalsAgainst:32, goalDifference:10, form:'D,W,W,D,W' },
  { position:4,  team:{name:'Arenteiro',               crest:''}, playedGames:28, won:13, draw:7, lost:8,  points:46, goalsFor:38, goalsAgainst:34, goalDifference:4,  form:'W,L,D,W,D' },
  { position:5,  team:{name:'Celta Fortuna',           crest:''}, playedGames:28, won:12, draw:8, lost:8,  points:44, goalsFor:36, goalsAgainst:35, goalDifference:1,  form:'D,W,L,W,D' },
  { position:6,  team:{name:'Compostela',              crest:''}, playedGames:28, won:11, draw:9, lost:8,  points:42, goalsFor:34, goalsAgainst:33, goalDifference:1,  form:'W,D,D,L,W' },
  { position:7,  team:{name:'Ourense CF',              crest:''}, playedGames:28, won:11, draw:7, lost:10, points:40, goalsFor:33, goalsAgainst:36, goalDifference:-3, form:'L,W,D,W,L' },
  { position:8,  team:{name:'Bergantiños',             crest:''}, playedGames:28, won:10, draw:9, lost:9,  points:39, goalsFor:30, goalsAgainst:34, goalDifference:-4, form:'D,D,W,L,D' },
  { position:9,  team:{name:'Lugo',                   crest:''}, playedGames:28, won:10, draw:8, lost:10, points:38, goalsFor:32, goalsAgainst:36, goalDifference:-4, form:'W,L,D,D,W' },
  { position:10, team:{name:'Noia Portus Apostoli',   crest:''}, playedGames:28, won:9,  draw:9, lost:10, points:36, goalsFor:28, goalsAgainst:35, goalDifference:-7, form:'D,W,L,D,L' },
  { position:11, team:{name:'Rápido de Bouzas',       crest:''}, playedGames:28, won:9,  draw:7, lost:12, points:34, goalsFor:30, goalsAgainst:40, goalDifference:-10,form:'L,D,W,L,D' },
  { position:12, team:{name:'Langreo',                crest:''}, playedGames:28, won:8,  draw:8, lost:12, points:32, goalsFor:28, goalsAgainst:40, goalDifference:-12,form:'D,L,D,W,L' },
  { position:13, team:{name:'Covadonga',              crest:''}, playedGames:28, won:7,  draw:9, lost:12, points:30, goalsFor:26, goalsAgainst:42, goalDifference:-16,form:'L,D,L,D,W' },
  { position:14, team:{name:'Valladolid Promesas',    crest:''}, playedGames:28, won:7,  draw:7, lost:14, points:28, goalsFor:24, goalsAgainst:44, goalDifference:-20,form:'L,L,D,W,L' },
  { position:15, team:{name:'Guijuelo',               crest:''}, playedGames:28, won:6,  draw:8, lost:14, points:26, goalsFor:22, goalsAgainst:46, goalDifference:-24,form:'D,L,L,D,L' },
  { position:16, team:{name:'Zamora CF',              crest:''}, playedGames:28, won:5,  draw:8, lost:15, points:23, goalsFor:20, goalsAgainst:48, goalDifference:-28,form:'L,D,L,L,D' },
  { position:17, team:{name:'Palencia Cristo',        crest:''}, playedGames:28, won:4,  draw:8, lost:16, points:20, goalsFor:18, goalsAgainst:52, goalDifference:-34,form:'L,L,D,L,L' },
  { position:18, team:{name:'Atlético Astorga',       crest:''}, playedGames:28, won:3,  draw:6, lost:19, points:15, goalsFor:16, goalsAgainst:58, goalDifference:-42,form:'L,L,L,D,L' },
];
