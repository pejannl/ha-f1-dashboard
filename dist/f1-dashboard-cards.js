/*
 * F1 dashboard cards v1.2.2 — own cards for the Formula 1 dashboard, one consistent theme.
 * Reads the F1 Sensor integration entities directly (no other F1 cards needed).
 * File: /config/www/f1-dashboard-cards.js  →  resource /local/f1-dashboard-cards.js (JavaScript module)
 *
 * Card types (all share one look):
 *   custom:f1-dash-banner          Safety car / VSC / red flag banner
 *   custom:f1-dash-session         Live session header (session, status, lap, time left, track status, weather)
 *   custom:f1-dash-timing          Lap times (race) or session results (practice)        mode: race | results
 *   custom:f1-dash-qualifying      Qualifying / Sprint Qualifying timing (Q1 / Q2 / Q3)   minisectors: true | false
 *   custom:f1-dash-practice        Free Practice timing (best lap, gap, interval, laps, sectors, tyre)
 *   custom:f1-dash-conditions      Track conditions
 *   custom:f1-dash-next-race       Upcoming Grand Prix with countdown and weekend schedule
 *   custom:f1-dash-calendar        Season calendar
 *   custom:f1-dash-grid            Qualifying / Sprint Qualifying results (starting grid)
 *   custom:f1-dash-results         Race or sprint results                                source: last_race | sprint
 *   custom:f1-dash-race-control    Race Control messages
 *   custom:f1-dash-investigations  Investigations & penalties
 *   custom:f1-dash-pitstops        Pit stops & tyres
 *   custom:f1-dash-tyre-stats      Tyre statistics
 *   custom:f1-dash-standings       Driver or constructor standings                       kind: drivers | constructors
 *   custom:f1-dash-calibration     Live delay / time calibration controls
 *   custom:f1-dash-replay          Replay controls
 *
 * Favorite driver: tap a driver's code in any card to make him the F1 Sensor favorite driver
 *   (select.f1_favorite_driver); tap him again to clear it. The favorite's code is shown in green,
 *   also inside Race Control messages.
 * Every card accepts `title` and the entity options listed in DEFAULTS; defaults match the F1 Sensor entity IDs.
 * Live data stays visible for 15 minutes after the sensors stop delivering it (end of session).
 * Load through f1-dashboard-loader.js so the browser fetches this file fresh on every page load.
 * Font: Barlow Condensed (SIL Open Font License 1.1), loaded from the fonts/ folder next to this file.
 */

const DEFAULTS = {
  session: 'sensor.f1_session_f1_current_session',
  status: 'sensor.f1_session_f1_session_status',
  lap_count: 'sensor.f1_session_f1_race_lap_count',
  track_status: 'sensor.f1_session_f1_track_status',
  weather: 'sensor.f1_session_f1_track_weather',
  formation_start: 'binary_sensor.f1_session_f1_formation_start',
  time_remaining: 'sensor.f1_session_f1_session_time_remaining',
  safety_car: 'binary_sensor.f1_session_f1_safety_car',
  overtake: 'binary_sensor.f1_session_f1_overtake_mode',
  positions: 'sensor.f1_drivers_f1_driver_positions',
  drivers: 'sensor.f1_drivers_f1_driver_list',
  tyres: 'sensor.f1_drivers_f1_current_tyres',
  pitstops: 'sensor.f1_drivers_f1_pitstops',
  tyre_stats: 'sensor.f1_drivers_f1_tyre_statistics',
  race_control: 'sensor.f1_officials_f1_race_control',
  investigations: 'sensor.f1_officials_f1_investigations',
  next_race: 'sensor.f1_race_f1_next_race',
  season: 'sensor.f1_race_f1_current_season',
  season_results: 'sensor.f1_race_f1_season_results',
  last_race: 'sensor.f1_race_f1_last_race_results',
  sprint_results: 'sensor.f1_race_f1_sprint_results',
  starting_grid: 'sensor.f1_session_f1_starting_grid',
  driver_standings: 'sensor.f1_championship_f1_driver_standings',
  constructor_standings: 'sensor.f1_championship_f1_constructor_standings',
  delay_calibration: 'switch.f1_system_f1_delay_calibration',
  delay_reference: 'select.f1_system_f1_live_delay_reference',
  live_delay: 'number.f1_system_f1_live_delay',
  calibration_match: 'button.f1_system_f1_delay_calibration_match',
  replay_refresh: 'button.f1_system_f1_replay_refresh',
  replay_session: 'select.f1_system_f1_replay_session',
  replay_year: 'select.f1_system_f1_replay_year',
  replay_load: 'button.f1_system_f1_replay_load',
  replay_start_reference: 'select.f1_system_f1_replay_start_reference',
  replay_play: 'button.f1_system_f1_replay_play',
  replay_pause: 'button.f1_system_f1_replay_pause',
  replay_back: 'button.f1_system_f1_replay_back_30',
  replay_forward: 'button.f1_system_f1_replay_forward_30',
  replay_stop: 'button.f1_system_f1_replay_stop',
  replay_status: 'sensor.f1_system_f1_replay_status',
  three_hour: 'sensor.f1_session_f1_race_time_to_three_hour_limit',
  team_radio: 'sensor.f1_drivers_f1_team_radio',
  favorite: 'select.f1_favorite_driver',
};

// ---------- theme (one place for the whole dashboard) ----------
// ---------- font: Barlow Condensed from ./fonts (next to this file) ----------
(function loadF1Font() {
  if (window.__f1dashFont || !window.FontFace || !document.fonts) return;
  window.__f1dashFont = true;
  [400, 500, 600, 700, 800].forEach(w => {
    const url = new URL(`fonts/barlow-condensed-latin-${w}-normal.woff2`, import.meta.url).href;
    const face = new FontFace('Barlow Condensed', `url("${url}")`, { weight: String(w), style: 'normal', display: 'swap' });
    document.fonts.add(face);
    face.load().catch(() => document.fonts.delete(face));   // missing file: fall back to the next font
  });
})();

const STYLE = `
:host { display:block; }
ha-card { display:block;
 
  --f1-bg:#15151e; --f1-surface:#1d1d28; --f1-raised:#262633; --f1-line:#33334a;
  --f1-text:#f3f3f6; --f1-muted:#9a9aab; --f1-faint:#6c6c80;
  --f1-red:#e10600; --f1-green:#00d26a; --f1-purple:#b14cff; --f1-yellow:#ffd400; --f1-blue:#2f8bff;
  background:var(--f1-surface); color:var(--f1-text); border:1px solid var(--f1-line); border-radius:14px;
  overflow:hidden; font-family:'Barlow Condensed','Formula1','Titillium Web',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;
  box-shadow:none;
}
.hd { display:flex; align-items:center; gap:10px; padding:12px 14px 10px; border-bottom:1px solid var(--f1-line); }
.hd .bar { width:4px; height:18px; border-radius:2px; background:var(--f1-red); flex:none; }
.hd .t { font-size:16px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; flex:1; min-width:0;
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.hd .x { font-size:12px; color:var(--f1-muted); font-variant-numeric:tabular-nums; white-space:nowrap; }
.bd { padding:8px 14px 12px; }
.empty { color:var(--f1-muted); font-size:13px; padding:10px 0; }
.num { font-variant-numeric:tabular-nums; }
.mut { color:var(--f1-muted); }
.faint { color:var(--f1-faint); }
table { width:100%; border-collapse:collapse; font-size:15px; }
th { text-align:left; font-size:10px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--f1-faint);
  padding:6px 6px; border-bottom:1px solid var(--f1-line); white-space:nowrap; }
td { padding:6px 6px; border-bottom:1px solid rgba(255,255,255,.04); white-space:nowrap; font-variant-numeric:tabular-nums; }
tr:last-child td { border-bottom:none; }
th.r, td.r { text-align:right; }
td.pos { width:22px; font-weight:700; color:var(--f1-muted); text-align:right; padding-right:10px; }
.drv { display:flex; align-items:center; gap:8px; min-width:0; }
.stripe { width:4px; height:18px; border-radius:2px; flex:none; background:var(--f1-faint); }
.tla { font-weight:700; letter-spacing:.04em; }
.tla.fav { color:var(--f1-green); }
[data-fav] { cursor:pointer; }
.nm { color:var(--f1-muted); font-size:12px; overflow:hidden; text-overflow:ellipsis; }
.chip { display:inline-flex; align-items:center; gap:5px; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700;
  letter-spacing:.06em; text-transform:uppercase; background:var(--f1-raised); color:var(--f1-text); white-space:nowrap; }
.chip.red { background:var(--f1-red); color:#fff; }
.chip.green { background:rgba(0,210,106,.16); color:var(--f1-green); }
.chip.yellow { background:var(--f1-yellow); color:#111; }
.chip.purple { background:rgba(177,76,255,.18); color:var(--f1-purple); }
.chip.blue { background:rgba(47,139,255,.18); color:var(--f1-blue); }
.chip .dot { width:7px; height:7px; border-radius:50%; background:currentColor; }
.live .dot { animation:f1pulse 1.4s ease-in-out infinite; }
.flash { animation:f1flash 1s steps(2, jump-none) infinite; }
@keyframes f1flash { 50% { opacity:.25; } }
@media (prefers-reduced-motion: reduce) { .flash { animation:none; } }
@keyframes f1pulse { 50% { opacity:.25; } }
.purple { color:var(--f1-purple); font-weight:700; }
.green { color:var(--f1-green); }
.yellow { color:var(--f1-yellow); }
.red { color:var(--f1-red); }
.tyre { display:inline-flex; align-items:center; justify-content:center; width:20px; height:20px; border-radius:50%;
  border:2.5px solid #888; font-size:10px; font-weight:800; color:var(--f1-text); box-sizing:border-box; flex:none; }
.tyrewrap { display:inline-flex; align-items:center; gap:6px; }
.out td { opacity:.45; }
.ko td { opacity:.5; }
.grid2 { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
.grid3 { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; }
.stat { background:var(--f1-raised); border-radius:10px; padding:8px 10px; min-width:0; }
.stat .l { font-size:10px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--f1-faint); }
.stat .v { font-size:16px; font-weight:700; margin-top:2px; font-variant-numeric:tabular-nums; white-space:nowrap;
  overflow:hidden; text-overflow:ellipsis; }
.stat .v small { font-size:11px; color:var(--f1-muted); font-weight:600; }
.sec { font-size:10px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--f1-faint); margin:12px 0 6px; }
.sec:first-child { margin-top:4px; }
.msg { display:flex; gap:10px; padding:7px 0; border-bottom:1px solid rgba(255,255,255,.05); font-size:13px; }
.msg:last-child { border-bottom:none; }
.msg .tm { color:var(--f1-faint); font-variant-numeric:tabular-nums; width:42px; flex:none; font-size:12px; padding-top:1px; }
.msg .flag { width:4px; border-radius:2px; flex:none; background:var(--f1-faint); }
.msg .txt { flex:1; min-width:0; white-space:normal; line-height:1.35; }
.bar-bg { height:4px; border-radius:2px; background:var(--f1-raised); margin-top:4px; overflow:hidden; }
.bar-fg { height:100%; border-radius:2px; }
.btns { display:flex; flex-wrap:wrap; gap:8px; }
button.b { font:inherit; font-size:13px; font-weight:700; letter-spacing:.04em; color:var(--f1-text); background:var(--f1-raised);
  border:1px solid var(--f1-line); border-radius:10px; padding:9px 12px; cursor:pointer; display:inline-flex; align-items:center; gap:6px; }
button.b:hover { border-color:var(--f1-muted); }
button.b.primary { background:var(--f1-red); border-color:var(--f1-red); color:#fff; }
button.b:disabled { opacity:.4; cursor:default; }
button.b ha-icon { --mdc-icon-size:18px; }
.row { display:flex; align-items:center; gap:10px; padding:9px 0; border-bottom:1px solid rgba(255,255,255,.05); }
.row:last-child { border-bottom:none; }
.row .lbl { flex:1; min-width:0; font-size:13px; }
.row .lbl small { display:block; color:var(--f1-muted); font-size:11px; margin-top:1px; white-space:normal; }
select.sel { font:inherit; font-size:13px; color:var(--f1-text); background:var(--f1-raised); border:1px solid var(--f1-line);
  border-radius:10px; padding:8px 10px; max-width:58%; }
.tog { width:44px; height:24px; border-radius:12px; background:var(--f1-raised); border:1px solid var(--f1-line); position:relative;
  cursor:pointer; flex:none; }
.tog::after { content:''; position:absolute; top:2px; left:2px; width:18px; height:18px; border-radius:50%; background:var(--f1-muted);
  transition:left .15s; }
.tog.on { background:var(--f1-red); border-color:var(--f1-red); }
.tog.on::after { left:22px; background:#fff; }
.stepper { display:flex; align-items:center; gap:6px; }
.stepper .val { min-width:56px; text-align:center; font-weight:700; font-variant-numeric:tabular-nums; }
.scroll { overflow-x:auto; }
img.flag { width:22px; height:15px; object-fit:cover; border-radius:2px; flex:none; }
`;
const STYLE_ALL = () => STYLE + RACE_STYLE;

// ---------- helpers ----------
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const okState = s => s && s.state !== 'unavailable' && s.state !== 'unknown';
const pad2 = n => String(n).padStart(2, '0');
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function toDate(v) { if (!v) return null; const d = new Date(v); return isNaN(d) ? null : d; }
function fmtDay(d) { return d ? `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}` : '–'; }
function fmtTime(d) { return d ? `${pad2(d.getHours())}:${pad2(d.getMinutes())}` : '–'; }
function fmtDayTime(d) { return d ? `${fmtDay(d)} ${fmtTime(d)}` : '–'; }
function fmtSecs(s) {
  if (s == null || isNaN(s)) return '–';
  const m = Math.floor(s / 60), r = s - m * 60;
  return m > 0 ? `${m}:${r.toFixed(3).padStart(6, '0')}` : r.toFixed(3);
}
function lapSecs(t) {
  if (t == null || t === '') return null;
  const p = String(t).split(':').map(Number);
  if (p.some(isNaN)) return null;
  return p.length === 2 ? p[0] * 60 + p[1] : p[0];
}
const FLAG_COLORS = { GREEN: 'var(--f1-green)', CLEAR: 'var(--f1-green)', YELLOW: 'var(--f1-yellow)', 'DOUBLE YELLOW': 'var(--f1-yellow)',
  RED: 'var(--f1-red)', BLUE: 'var(--f1-blue)', CHEQUERED: '#ffffff', 'BLACK AND WHITE': '#cccccc', SC: 'var(--f1-yellow)', VSC: 'var(--f1-yellow)' };
const TRACK_LABEL = { CLEAR: 'Track clear', YELLOW: 'Yellow flag', VSC: 'Virtual safety car', SC: 'Safety car', RED: 'Red flag' };
const TRACK_CHIP = { CLEAR: 'green', YELLOW: 'yellow flash', VSC: 'yellow flash', SC: 'yellow flash', RED: 'red flash' };
const COMPOUND_COLOR = { SOFT: '#ff3b30', MEDIUM: '#ffd400', HARD: '#f0f0f0', INTERMEDIATE: '#3bd16f', WET: '#2f8bff' };

function tyreHtml(compound, color, extra) {
  if (!compound) return '<span class="faint">–</span>';
  const c = String(compound).toUpperCase();
  const col = color || COMPOUND_COLOR[c] || '#888';
  const letter = c === 'INTERMEDIATE' ? 'I' : c.charAt(0);
  return `<span class="tyrewrap"><span class="tyre" style="border-color:${esc(col)}">${esc(letter)}</span>${extra ? `<span class="mut">${extra}</span>` : ''}</span>`;
}

// ---------- keep live data after the session ----------
// Live entities can go unavailable when the session ends. Cards keep showing the last data
// they received for KEEP_MS (15 minutes), also after a page reload (stored in the browser).
const KEEP_MS = 15 * 60 * 1000;
const KEEP = new Set(['session', 'status', 'lap_count', 'track_status', 'weather', 'formation_start', 'time_remaining',
  'overtake', 'positions', 'tyres', 'pitstops', 'tyre_stats', 'race_control', 'investigations', 'three_hour', 'team_radio']);
const LAST = {};
function hasData(s) {
  if (!okState(s)) return false;
  const a = s.attributes || {};
  if ('drivers' in a && Array.isArray(a.drivers) && !a.drivers.length) return false;
  return true;
}
function keepLast(id, s) {
  const now = Date.now();
  if (hasData(s)) {
    // remember the latest good data and when it was last seen (written to the browser at most every 30 s)
    const prev = LAST[id] || {};
    const saved = prev.saved || 0;
    LAST[id] = { s, t: now, saved };
    if (now - saved > 30000) {
      try { localStorage.setItem('f1dash:' + id, JSON.stringify({ s, t: now })); LAST[id].saved = now; } catch (e) { /* storage full or blocked */ }
    }
    return s;
  }
  let k = LAST[id];
  if (!k) {
    try { const raw = localStorage.getItem('f1dash:' + id); if (raw) k = LAST[id] = JSON.parse(raw); } catch (e) { k = null; }
  }
  return k && k.s && now - k.t < KEEP_MS ? k.s : s;
}

// ---------- base card ----------
// Is the Kiosk Mode card (NemesisRE/kiosk-mode) loaded? Home Assistant loads dashboard resources as
// <script type="module"> elements; as a fallback an admin can read the resource list.
let F1_KIOSK_OK = null;
async function f1KioskInstalled(hass) {
  if (F1_KIOSK_OK) return true;
  if ([...document.querySelectorAll('script[src]')].some(s => /kiosk-mode/i.test(s.src))) return (F1_KIOSK_OK = true);
  try {
    const res = await hass.callWS({ type: 'lovelace/resources' });
    if ((res || []).some(r => /kiosk-mode/i.test(r.url || ''))) return (F1_KIOSK_OK = true);
  } catch (err) { /* not an admin: the resource list can't be read */ }
  return false;
}

class F1Base extends HTMLElement {
  setConfig(config) {
    this._config = Object.assign({}, config || {});
    this._key = null;
    if (this._hass) this._update();
  }
  set hass(h) { this._hass = h; this._update(); }
  ent(name) {
    if (this._config && this._config[name]) return this._config[name];
    const id = DEFAULTS[name];
    if (!id || !this._hass || this._hass.states[id]) return id;
    // F1 Sensor entity names differ between installs: sensor.f1_drivers_f1_driver_positions or sensor.f1_driver_positions
    const alt = id.replace(/^(\w+)\.f1_[a-z]+_f1_/, '$1.f1_');
    return this._hass.states[alt] ? alt : id;
  }
  st(name) {
    const id = this.ent(name);
    const s = this._hass && this._hass.states[id];
    if (!KEEP.has(name)) return s;
    return keepLast(id, s);
  }
  attr(name, a) { const s = this.st(name); return s && s.attributes ? s.attributes[a] : undefined; }
  watch() { return []; }   // option names whose entities trigger a re-render
  tick() { return 0; }     // >0: re-render every N ms (countdowns)
  getCardSize() { return 4; }
  connectedCallback() {
    const ms = this.tick();
    if (ms && !this._timer) this._timer = setInterval(() => { this._key = null; this._update(); }, ms);
  }
  disconnectedCallback() { if (this._timer) { clearInterval(this._timer); this._timer = null; } }
  _update() {
    if (!this._hass || !this._config) return;
    const key = JSON.stringify(this.watch().map(n => { const s = this.st(n); return s ? [s.state, s.last_updated] : null; }))
      + (this.tick() ? Math.floor(Date.now() / this.tick()) : '') + '|' + this.favTla();
    if (key === this._key) return;
    this._key = key;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.addEventListener('click', e => { if (!this._kioskClick(e) && !this._favClick(e)) this._onClick(e); });
      this.shadowRoot.addEventListener('change', e => this._onChange(e));
    }
    let body;
    try { body = this.render(); } catch (err) { body = `<div class="empty">Card error: ${esc(err.message)}</div>`; }
    // keep the scroll position of scrollable lists when the card re-draws
    const scrolls = [...this.shadowRoot.querySelectorAll('[data-scroll]')].map(e => [e.dataset.scroll, e.scrollTop]);
    this.shadowRoot.innerHTML = `<style>${STYLE_ALL()}</style><ha-card>${body}</ha-card>`;
    if (this._config.kiosk_toggle) this.shadowRoot.querySelectorAll('[data-kiosk]').forEach(e => { e.style.cursor = 'pointer'; });
    scrolls.forEach(([k, top]) => { const e = this.shadowRoot.querySelector(`[data-scroll="${k}"]`); if (e) e.scrollTop = top; });
    this.fitVisible();
  }
  // a list with data-visible="N" shows N items and scrolls for the rest
  fitVisible() {
    const box = this.shadowRoot && this.shadowRoot.querySelector('[data-visible]');
    if (!box) return;
    const n = Number(box.dataset.visible);
    const apply = () => {
      const items = [...box.children].filter(e => e.classList.contains('msg') || e.classList.contains('radio'));
      if (items.length <= n) { box.style.maxHeight = ''; return; }
      const padTop = parseFloat(getComputedStyle(box).paddingTop) || 0;
      const h = items[n - 1].getBoundingClientRect().bottom - box.getBoundingClientRect().top - padTop;
      if (!(h > 0)) return;   // not on screen yet
      box.style.paddingBottom = '0px'; box.style.marginBottom = '10px';
      box.style.maxHeight = `${Math.ceil(h)}px`; box.style.overflowY = 'auto';
    };
    apply();
    if (!box.style.maxHeight) requestAnimationFrame(apply);
  }
  head(title, extra) {
    return `<div class="hd"><div class="bar"></div><div class="t" data-kiosk>${esc(title)}</div>${extra ? `<div class="x">${extra}</div>` : ''}</div>`;
  }
  // driver lookup by racing number and by three-letter code (team colours, names)
  driverMaps() {
    const list = this.attr('drivers', 'drivers') || [];
    const byNum = {}, byTla = {}, byTeam = {};
    list.forEach(d => {
      byNum[String(d.racing_number)] = d;
      if (d.tla) byTla[d.tla] = d;
      if (d.team) byTeam[d.team.toLowerCase()] = d.team_color;
    });
    return { byNum, byTla, byTeam };
  }
  drvCell(tla, sub, color) {
    return `<div class="drv"><span class="stripe" style="background:${esc(color || 'var(--f1-faint)')}"></span>${this.tlaHtml(tla)}${sub ? `<span class="nm">${esc(sub)}</span>` : ''}</div>`;
  }
  // ---- favorite driver (F1 Sensor select.f1_favorite_driver, options are driver codes) ----
  favTla() {
    const s = this._hass && this._hass.states[this.ent('favorite')];
    const opts = (s && s.attributes && s.attributes.options) || [];
    return okState(s) && opts.includes(s.state) && s.state !== opts[0] ? s.state : '';
  }
  // driver code; tappable (sets the favorite) unless tap is false
  tlaHtml(tla, extraStyle, tap) {
    const t = tla || '–';
    const fav = tla && tla === this.favTla() ? ' fav' : '';
    const data = tla && tap !== false ? ` data-fav="${esc(tla)}"` : '';
    return `<span class="tla${fav}"${data}${extraStyle ? ` style="${extraStyle}"` : ''}>${esc(t)}</span>`;
  }
  _favClick(e) {
    const el = e.composedPath().find(x => x.dataset && x.dataset.fav);
    if (!el) return false;
    e.stopPropagation();
    const id = this.ent('favorite'), s = this._hass.states[id];
    const opts = (s && s.attributes && s.attributes.options) || [];
    if (!opts.length) { this._toast('Favorite driver is not available in F1 Sensor'); return true; }
    const tla = el.dataset.fav;
    if (tla !== this.favTla() && !opts.includes(tla)) { this._toast(`${tla} is not in the favorite driver list`); return true; }
    this.call('select', 'select_option', { entity_id: id, option: tla === this.favTla() ? opts[0] : tla });
    return true;
  }
  call(domain, service, data) { this._hass.callService(domain, service, data); }
  // option kiosk_toggle: <input_boolean>. Tapping the card's title switches that helper, which the dashboard's
  // kiosk_mode settings follow (top bar and sidebar hidden / shown). Needs the Kiosk Mode card (HACS / Marketplace).
  _toast(message) {
    this.dispatchEvent(new CustomEvent('hass-notification', { detail: { message }, bubbles: true, composed: true }));
  }
  _kioskClick(e) {
    const eid = this._config && this._config.kiosk_toggle;
    if (!eid || !e.target.closest('[data-kiosk]')) return false;
    if (!this._hass.states[eid]) { this._toast(`Kiosk toggle: ${eid} does not exist`); return true; }
    f1KioskInstalled(this._hass).then(ok => {
      if (ok) this._hass.callService('input_boolean', 'toggle', { entity_id: eid });
      else this._toast('Kiosk Mode is not installed: install "Kiosk Mode" from HACS / the Marketplace first');
    });
    return true;
  }
  _onClick() {}
  _onChange() {}
}

// ---------- Safety car / flag banner ----------
class F1Banner extends F1Base {
  watch() { return ['safety_car', 'track_status']; }
  getCardSize() { return 1; }
  render() {
    const ts = (this.st('track_status') || {}).state;
    const sc = this.attr('safety_car', 'track_status');
    const s = String(sc || ts || '').toUpperCase();
    const text = this._config.text || ({ SC: 'Safety car deployed', VSC: 'Virtual safety car', RED: 'Red flag', YELLOW: 'Yellow flag' }[s] || 'Safety car / VSC active');
    const bg = s === 'RED' ? 'var(--f1-red)' : 'var(--f1-yellow)';
    const fg = s === 'RED' ? '#fff' : '#111';
    return `<div style="background:${bg};color:${fg};padding:14px 16px;display:flex;align-items:center;justify-content:center;gap:10px;
      font-weight:800;letter-spacing:.14em;text-transform:uppercase;font-size:16px;animation:f1pulse 2s ease-in-out infinite">
      <ha-icon icon="mdi:car-emergency"></ha-icon>${esc(text)}</div>`;
  }
}

// ---------- Live session header ----------
class F1Session extends F1Base {
  watch() { return ['session', 'status', 'lap_count', 'track_status', 'weather', 'formation_start', 'time_remaining']; }
  render() {
    const ses = this.st('session'), sta = this.st('status'), lap = this.st('lap_count');
    const ts = this.st('track_status'), w = this.st('weather'), tr = this.st('time_remaining'), fs = this.st('formation_start');
    const meeting = (ses && ses.attributes.meeting_name) || (sta && sta.attributes.meeting_name) || 'Formula 1';
    const label = okState(ses) ? ses.state : ((ses && ses.attributes.last_label) || 'Session');
    const status = okState(sta) ? sta.state : null;
    const statusChip = status ? (status === 'live' ? `<span class="chip red live"><span class="dot"></span>Live</span>`
      : `<span class="chip">${esc(status)}</span>`) : '';
    const tsv = okState(ts) ? ts.state : null;
    const total = lap && lap.attributes.total_laps;
    const lapTxt = okState(lap) ? `${esc(lap.state)}${total ? `<small> / ${esc(total)}</small>` : ''}` : '–';
    const isRace = /race|sprint$/i.test(label) && !/qualifying/i.test(label);
    const air = w && w.attributes.air_temperature, trk = w && w.attributes.track_temperature;
    const fsTxt = fs && okState(fs) && fs.attributes.status ? fs.attributes.status : null;
    return `${this.head(meeting, statusChip)}
      <div class="bd">
        <div style="display:flex;align-items:baseline;gap:10px;margin:2px 0 10px">
          <div style="font-size:24px;font-weight:800;letter-spacing:.02em">${esc(label)}</div>
          ${tsv ? `<span class="chip ${TRACK_CHIP[tsv] || ''}"><span class="dot"></span>${esc(TRACK_LABEL[tsv] || tsv)}</span>` : ''}
        </div>
        <div class="grid3">
          ${isRace ? `<div class="stat"><div class="l">Lap</div><div class="v">${lapTxt}</div></div>`
            : `<div class="stat"><div class="l">Time left</div><div class="v">${okState(tr) ? esc(tr.state) : '–'}</div></div>`}
          <div class="stat"><div class="l">Air</div><div class="v">${air != null ? `${esc(air)}<small> °C</small>` : '–'}</div></div>
          <div class="stat"><div class="l">Track</div><div class="v">${trk != null ? `${esc(trk)}<small> °C</small>` : '–'}</div></div>
        </div>
        ${isRace && okState(tr) ? `<div class="mut" style="font-size:12px;margin-top:8px">Time left ${esc(tr.state)}</div>` : ''}
        ${isRace && fsTxt ? `<div class="mut" style="font-size:12px;margin-top:4px">Formation start: ${esc(fsTxt)}</div>` : ''}
      </div>`;
  }
}

// ---------- Lap times (race) / session results (practice) ----------
class F1Timing extends F1Base {
  watch() { return ['positions', 'drivers', 'tyres']; }
  getCardSize() { return 10; }
  render() {
    const mode = this._config.mode || 'race';
    const title = this._config.title || (mode === 'race' ? 'Lap times' : 'Results');
    const ps = this.st('positions');
    const list = (ps && ps.attributes && ps.attributes.drivers) || [];
    if (!list.length) return `${this.head(title)}<div class="bd"><div class="empty">No timing data available.</div></div>`;
    const rows = list.slice().sort((a, b) => (parseInt(a.current_position) || 99) - (parseInt(b.current_position) || 99));
    const tyres = {};
    ((this.attr('tyres', 'drivers')) || []).forEach(t => { tyres[String(t.racing_number)] = t; });
    const total = ps.attributes.total_laps;
    const extra = okState(ps) && mode === 'race' ? `Lap ${esc(ps.state)}${total ? ` / ${esc(total)}` : ''}` : '';
    if (mode === 'race') {
      const hist = Math.max(0, parseInt(this._config.history != null ? this._config.history : 2) || 0);
      const histHead = Array.from({ length: hist }, (_, i) => `<th class="r">L-${i + 1}</th>`).join('');
      const body = rows.map(d => {
        const out = d.retired || d.stopped;
        const cl = d.completed_laps || 0;
        const laps = d.laps || {};
        const last = laps[String(cl)];
        const prev = Array.from({ length: hist }, (_, i) => `<td class="r mut">${esc(laps[String(cl - 1 - i)] || '–')}</td>`).join('');
        const st = out ? `<span class="chip">Out</span>` : (d.in_pit ? `<span class="chip blue">Pit</span>` : (d.pit_out ? `<span class="chip blue">Pit out</span>` : ''));
        const t = tyres[String(d.racing_number)];
        const gap = d.current_position === '1' ? 'Leader' : (d.interval_to_position_ahead || d.gap_to_leader || '–');
        return `<tr class="${out ? 'out' : ''}">
          <td class="pos">${esc(d.current_position || '–')}</td>
          <td>${this.drvCell(d.tla, null, d.team_color)}</td>
          <td>${st}</td>
          <td class="r">${esc(gap)}</td>
          <td class="r">${t ? tyreHtml(t.compound, t.compound_color, t.stint_laps != null ? esc(t.stint_laps) : '') : ''}</td>
          <td class="r">${esc(last || '–')}</td>
          ${prev}
          <td class="r ${d.fastest_lap ? 'purple' : ''}">${esc(d.best_lap_time || '–')}</td>
        </tr>`;
      }).join('');
      return `${this.head(title, extra)}<div class="bd scroll"><table>
        <tr><th class="r">P</th><th>Driver</th><th></th><th class="r">Int</th><th class="r">Tyre</th><th class="r">Last</th>${histHead}<th class="r">Best</th></tr>
        ${body}</table></div>`;
    }
    // results mode (practice): best lap, gap to fastest, laps
    const fastest = Math.min(...rows.map(d => d.best_lap_time_secs || lapSecs(d.best_lap_time) || Infinity));
    const body = rows.map(d => {
      const b = d.best_lap_time_secs || lapSecs(d.best_lap_time);
      const gap = b == null ? '–' : (b === fastest ? '' : `+${(b - fastest).toFixed(3)}`);
      return `<tr class="${d.retired || d.stopped ? 'out' : ''}">
        <td class="pos">${esc(d.current_position || '–')}</td>
        <td>${this.drvCell(d.tla, d.team, d.team_color)}</td>
        <td class="r ${b === fastest ? 'purple' : ''}">${esc(d.best_lap_time || '–')}</td>
        <td class="r mut">${gap}</td>
        <td class="r mut">${esc(d.completed_laps != null ? d.completed_laps : '–')}</td>
      </tr>`;
    }).join('');
    return `${this.head(title)}<div class="bd scroll"><table>
      <tr><th class="r">P</th><th>Driver</th><th class="r">Best</th><th class="r">Gap</th><th class="r">Laps</th></tr>${body}</table></div>`;
  }
}

// ---------- Qualifying / Sprint Qualifying timing ----------
// Sector times per driver are kept until that driver sets a new S1 time (start of a new lap);
// a missing value from the sensor never clears them.
// A lap without an S1 time (out lap from the pit lane) shows no S2 / S3, and its lap time is not shown as last lap.
// When a new qualifying part starts, sectors and last lap of the previous part are no longer shown.
// Entering the pit lane removes the sector times. Only the current fastest time per sector is purple.
const SECTORS = {};
function heldSectors(key, d, part) {
  let h = SECTORS[key];
  if (!h) h = SECTORS[key] = { sec: [{}, {}, {}], lap: null, noS1Laps: new Set(), pending: false, maxLap: null, part, partStart: null };
  const laps = Object.keys(d.laps || {}).map(Number).filter(n => !isNaN(n));
  const maxLap = laps.length ? Math.max(...laps) : null;
  // new qualifying part (Q1 → Q2 → Q3): forget sectors and lap times of the previous part
  if (part && h.part && part !== h.part) {
    h.sec = [{}, {}, {}]; h.lap = null; h.pending = false;
    h.partStart = maxLap;   // laps up to here belong to the previous part
  }
  if (part) h.part = part;
  // a lap that ran without S1 has now been completed: remember its number
  if (h.pending && maxLap != null && maxLap !== h.maxLap) { h.noS1Laps.add(maxLap); h.pending = false; }
  h.maxLap = maxLap;
  const cur = [1, 2, 3].map(n => ({ v: d[`sector_${n}`], o: d[`sector_${n}_overall_fastest`], p: d[`sector_${n}_personal_fastest`], lap: d[`sector_${n}_lap`] }));
  const s1 = cur[0];
  const newS1 = s1.v != null && (s1.v !== h.sec[0].v || (s1.lap != null && s1.lap !== h.lap));
  if (newS1) { h.sec = [s1, {}, {}]; h.lap = s1.lap != null ? s1.lap : null; h.pending = false; }
  // driver goes into the pit lane: sector times are removed
  if (d.in_pit || d.status === 'pit_in') { h.sec = [{}, {}, {}]; h.lap = null; return h; }
  const outLap = d.pit_out || d.status === 'pit_out';
  [1, 2].forEach(i => {
    const c = cur[i];
    if (c.v == null) return;
    const otherLap = c.lap != null && h.lap != null && c.lap !== h.lap;
    if (h.sec[0].v == null || otherLap || (outLap && !newS1 && s1.v == null)) {
      // sector of a lap without S1: clear, show nothing, and mark that lap
      h.sec = [{}, {}, {}]; h.lap = null;
      if (c.lap != null) h.noS1Laps.add(c.lap); else h.pending = true;
      return;
    }
    h.sec[i] = c;
  });
  return h;
}

// Chequered flag: once the part's clock has run out, the next lap a driver completes is his final lap.
// He then gets a chequered flag and his sectors / last lap stay frozen on that final lap
// (nothing from the cool-down lap is shown). Kept in the browser so a reload does not lose it.
// key session|part → { t, at: {nr: completed laps at clock end}, fin: {nr: {lap, sec:[..], ll}} }
const CHEQUER_KEY = 'f1dash:chequer';
const CHEQUER = (() => {
  try {
    const o = JSON.parse(localStorage.getItem(CHEQUER_KEY) || '{}');
    Object.keys(o).forEach(k => { if (!o[k] || Date.now() - o[k].t > 4 * 3600 * 1000) delete o[k]; });
    return o;
  } catch (e) { return {}; }
})();
function saveChequer() { try { localStorage.setItem(CHEQUER_KEY, JSON.stringify(CHEQUER)); } catch (e) { /* no storage */ } }
function clockEnded(tr) {
  if (!okState(tr)) return false;
  const a = tr.attributes || {};
  if (a.clock_phase === 'finished') return true;
  if (a.value_seconds != null) return Number(a.value_seconds) <= 0;
  return /^0?0:00:00$/.test(tr.state);
}
function clockRunning(tr) {
  if (!okState(tr)) return false;
  const a = tr.attributes || {};
  if (a.value_seconds != null) return Number(a.value_seconds) > 0;
  return !/^0?0:00:00$/.test(tr.state);
}
const doneLaps = d => {
  const n = parseInt(d.completed_laps);
  if (!isNaN(n)) return n;
  const k = Object.keys(d.laps || {}).map(Number).filter(x => !isNaN(x));
  return k.length ? Math.max(...k) : 0;
};

// Deleted lap times: race control reports "CAR 10 (GAS) TIME 1:33.319 DELETED - TRACK LIMITS ..."
// (or REINSTATED). F1 Sensor keeps showing such a time as the Q time, so the card remembers the deletions
// and every Q time it has seen per driver, and falls back to the best time that was not deleted.
// Kept in the browser, per session, because race control only keeps the last few messages.
const QTIMES_KEY = 'f1dash:qtimes';
const QTIMES = (() => {
  try {
    const o = JSON.parse(localStorage.getItem(QTIMES_KEY) || '{}');
    Object.keys(o).forEach(k => { if (!o[k] || Date.now() - o[k].t > 4 * 3600 * 1000) delete o[k]; });
    return o;
  } catch (e) { return {}; }
})();
function saveQTimes() { try { localStorage.setItem(QTIMES_KEY, JSON.stringify(QTIMES)); } catch (e) { /* no storage */ } }
const DELETED_RE = /CAR\s+(\d+)\b.*?\bTIME\s+(\d+:\d{2}\.\d{3})\s+(DELETED|REINSTATED)/i;
function qtimeStore(sesKey, rc, list) {
  let q = QTIMES[sesKey], changed = false;
  if (!q) { q = QTIMES[sesKey] = { t: Date.now(), ev: {}, seen: {} }; changed = true; }
  // race control: newest action per car + time wins
  const a = (rc && rc.attributes) || {};
  const msgs = (Array.isArray(a.history) ? a.history : []).map(h => ({ m: h.message, utc: h.utc }));
  if (rc && rc.state) msgs.push({ m: rc.state, utc: a.utc });
  msgs.forEach(({ m, utc }) => {
    const r = DELETED_RE.exec(m || '');
    if (!r) return;
    const key = `${r[1]}|${r[2]}`, del = /DELETED/i.test(r[3]), when = utc || '';
    const old = q.ev[key];
    if (!old || when > old.utc) { q.ev[key] = { utc: when, del }; changed = true; }
  });
  // every Q time seen per driver and part
  list.forEach(d => [1, 2, 3].forEach(n => {
    const t = d[`q${n}_time`];
    if (!t) return;
    const k = `${d.racing_number}|${n}`, arr = q.seen[k] || (q.seen[k] = []);
    if (!arr.includes(t)) { arr.push(t); changed = true; }
  }));
  if (changed) { q.t = Date.now(); saveQTimes(); }
  const isDeleted = (rn, t) => !!t && !!(q.ev[`${rn}|${t}`] && q.ev[`${rn}|${t}`].del);
  // Q time to show: the reported one, or when that was deleted the best seen time that was not deleted
  const qTime = (d, n) => {
    const t = d[`q${n}_time`];
    if (!t || !isDeleted(d.racing_number, t)) return t || null;
    const ok = (q.seen[`${d.racing_number}|${n}`] || []).filter(x => !isDeleted(d.racing_number, x) && lapSecs(x) != null);
    ok.sort((x, y) => lapSecs(x) - lapSecs(y));
    return ok[0] || null;
  };
  return { isDeleted, qTime };
}

// Columns: Q1 / Q2 / Q3 best, sectors of the current / last lap, last lap, tyre.
// Sorted on the best time of the current part (between parts: the last part that has times).
// ---------- Minisectors (F1 Sensor live/replay segment status, pushed over the websocket) ----------
// F1 Sensor does not write segment statuses to entities; it streams them: f1_sensor/minisectors/subscribe.
// Status codes from the F1 timing feed: 2051 fastest overall, 2049 personal best, 2048 recorded,
// 0 / missing = not driven yet, 2064 = special (e.g. pit lane). Anything else is shown as unknown.
const MS_ACTIVE_REPLAY = ['selected', 'loading', 'ready', 'seeking', 'playing', 'paused'];
function msEntryId(card) {
  if (card._config.f1_entry_id) return card._config.f1_entry_id;
  const h = card._hass, ent = h.entities && h.entities[card.ent('session')];
  const dev = ent && ent.device_id && h.devices && h.devices[ent.device_id];
  return (dev && dev.config_entries && dev.config_entries[0]) || null;
}
function msContext(card) {
  const rep = card.st('replay_status');
  const replay = rep && MS_ACTIVE_REPLAY.includes(String(rep.state).toLowerCase());
  const source = replay ? 'replay' : 'live';
  const key = replay ? rep.attributes.selected_session_key : card.attr('session', 'session_key');
  const entryId = msEntryId(card);
  if (!entryId || key == null || !String(key).trim()) return null;
  return { entryId, source, sessionKey: String(key) };
}
function msBlock(raw) {
  const k = raw === 2051 ? 'o' : raw === 2049 ? 'p' : raw === 2048 ? 'r' : raw === 2064 ? 's' : (raw === 0 || raw == null) ? 'n' : 'u';
  return `<i class="ms-${k}"></i>`;
}
function msStrip(driver, sector) {
  const seg = driver && driver.sectors && driver.sectors[String(sector)] && driver.sectors[String(sector)].segments;
  if (!seg) return '';
  const idx = Object.keys(seg).map(Number).filter(n => Number.isInteger(n) && n >= 0 && n < 32);
  if (!idx.length) return '';
  const n = Math.max(...idx) + 1;
  return `<div class="ms">${Array.from({ length: n }, (_, i) => msBlock(seg[String(i)])).join('')}</div>`;
}
const MS_STYLE = `<style>
.ms { display:flex; justify-content:flex-end; gap:2px; margin-top:3px; line-height:0; }
.ms i { display:block; width:6px; height:6px; flex:none; background:#3a3a4a; }
.ms .ms-o { background:var(--f1-purple); transform:rotate(45deg) scale(.82); }
.ms .ms-p { background:var(--f1-green); border-radius:50%; }
.ms .ms-r { background:var(--f1-yellow); }
.ms .ms-s { background:var(--f1-blue); border-radius:50%; transform:scale(.6); }
.ms .ms-u { background:var(--f1-faint); }
td.sx { vertical-align:top; }
</style>`;

class F1Qualifying extends F1Base {
  // ---- minisector subscription (option minisectors: false switches it off) ----
  _update() { this._msEnsure(); super._update(); }
  disconnectedCallback() { super.disconnectedCallback(); this._msStop(); }
  _msOn() { return this._config && this._config.minisectors !== false; }
  _msEnsure() {
    if (!this._hass || !this._config) return;
    const ctx = this._msOn() && this.isConnected ? msContext(this) : null;
    const key = ctx ? JSON.stringify(ctx) : null;
    if (key === this._msKey) return;
    this._msStop();
    this._msKey = key;
    if (!ctx || !this._hass.connection || !this._hass.connection.subscribeMessage) return;
    const myKey = key;
    this._msSeq = null; this._msGen = null;
    this._hass.connection.subscribeMessage(m => this._msMessage(m, myKey), {
      type: 'f1_sensor/minisectors/subscribe', protocol_version: 1,
      entry_id: ctx.entryId, source: ctx.source, session_key: ctx.sessionKey,
    }).then(unsub => { if (this._msKey === myKey) this._msUnsub = unsub; else unsub(); })
      .catch(() => { if (this._msKey === myKey) { this._msDrivers = null; } });
  }
  _msStop() {
    if (this._msUnsub) { try { this._msUnsub(); } catch (e) { /* already gone */ } }
    this._msUnsub = null; this._msKey = null; this._msDrivers = null;
    if (this._msTimer) { clearTimeout(this._msTimer); this._msTimer = null; }
  }
  _msMessage(m, myKey) {
    if (!m || this._msKey !== myKey) return;
    if (m.type === 'unavailable') { this._msDrivers = null; this._msGen = m.generation; this._msSeq = m.sequence; }
    else if (m.type === 'snapshot') { this._msDrivers = m.drivers || {}; this._msGen = m.generation; this._msSeq = m.sequence; }
    else if (m.generation !== this._msGen || m.sequence !== this._msSeq + 1) {
      // missed a message: start over with a fresh snapshot
      this._msStop(); this._key = null; this._update(); return;
    } else {
      const cur = this._msDrivers || {};
      if (m.type === 'delta') {
        Object.entries(m.drivers || {}).forEach(([nr, d]) => {
          const t = cur[nr] = cur[nr] || { sectors: {} };
          Object.entries((d && d.sectors) || {}).forEach(([sn, sv]) => {
            const ts = t.sectors[sn] = t.sectors[sn] || { segments: {} };
            Object.assign(ts.segments, (sv && sv.segments) || {});
          });
        });
      } else if (m.type === 'reset' && m.scope && Array.isArray(m.scope.drivers)) {
        m.scope.drivers.forEach(nr => { const k = String(nr); if (m.drivers && m.drivers[k]) cur[k] = m.drivers[k]; else delete cur[k]; });
      }
      this._msDrivers = cur; this._msSeq = m.sequence;
    }
    // redraw at most twice a second
    if (!this._msTimer) this._msTimer = setTimeout(() => { this._msTimer = null; this._key = null; super._update(); }, 500);
  }
  watch() { return ['positions', 'tyres', 'session', 'time_remaining', 'race_control']; }
  getCardSize() { return 10; }
  render() {
    const ps = this.st('positions');
    const ses = this.st('session'), tr = this.st('time_remaining');
    const title = this._config.title || (okState(ses) ? ses.state : 'Qualifying');
    const list = (ps && ps.attributes && ps.attributes.drivers) || [];
    let part = ps && ps.attributes.current_qualifying_part;
    if (!part) part = [3, 2, 1].find(q => list.some(d => lapSecs(d[`q${q}_time`]) != null)) || null;
    const sprint = okState(ses) && /sprint/i.test(ses.state);   // SQ1/SQ2/SQ3 in Sprint Qualifying
    const qn = q => `${sprint ? 'SQ' : 'Q'}${q}`;
    const extra = `${part ? `${qn(part)} · ` : ''}${okState(tr) ? `${esc(tr.state)} left` : ''}`;
    if (!list.length) return `${this.head(title, extra)}<div class="bd"><div class="empty">No timing data available.</div></div>`;
    const tyres = {};
    ((this.attr('tyres', 'drivers')) || []).forEach(t => { tyres[String(t.racing_number)] = t; });
    const pos = d => parseInt(d.current_position) || 99;
    const qs = qtimeStore(okState(ses) ? ses.state : '', this.st('race_control'), list);
    const partTime = d => part ? lapSecs(qs.qTime(d, part)) : null;
    const ckey = `${okState(ses) ? ses.state : ''}|${part || ''}`;
    if (clockRunning(tr) && CHEQUER[ckey]) { delete CHEQUER[ckey]; saveChequer(); }   // clock runs (again): no flags
    if (clockEnded(tr) && !CHEQUER[ckey]) {
      CHEQUER[ckey] = { t: Date.now(), at: {}, fin: {} };
      list.forEach(d => { if (!(d.in_pit || d.retired || d.stopped)) CHEQUER[ckey].at[d.racing_number] = doneLaps(d); });
      saveChequer();
    }
    const cq = CHEQUER[ckey];
    const rows = list.slice().sort((x, y) => {
      const a = partTime(x), b = partTime(y);
      if (a != null && b != null) return a - b;
      if (a != null) return -1;
      if (b != null) return 1;
      return pos(x) - pos(y);
    });
    const best = {};
    [1, 2, 3].forEach(q => { best[q] = Math.min(...rows.map(d => lapSecs(qs.qTime(d, q)) || Infinity)); });
    const qCell = (d, q) => {
      const t = qs.qTime(d, q), v = lapSecs(t);
      const cls = v != null && v === best[q] ? 'purple' : (q === part ? '' : 'mut');
      return `<td class="r ${cls}">${esc(t || '–')}</td>`;
    };
    const lastLap = (d, h) => {
      const laps = d.laps || {};
      const keys = Object.keys(laps).map(Number).filter(n => !isNaN(n));
      if (!keys.length) return null;
      const last = Math.max(...keys);
      if (h.noS1Laps.has(last)) return null;   // lap without S1 (out lap)
      if (h.partStart != null && last <= h.partStart) return null;   // lap from the previous qualifying part
      if (h.sec[0].v == null && (h.pending || d.pit_out || d.status === 'pit_out')) return null;
      return laps[String(last)];
    };
    // held sectors for every driver first, so only the current fastest of each sector stays purple
    const heldBy = {};
    rows.forEach(d => { heldBy[d.racing_number] = heldSectors(`${okState(ses) ? ses.state : ''}|${d.racing_number}`, d, ps.attributes.current_qualifying_part); });
    // chequered flag: crossing the line after the clock ran out = final lap; freeze sectors and lap time on it
    let cqChanged = false;
    if (cq) rows.forEach(d => {
      const rn = d.racing_number, at = cq.at[rn];
      if (at == null) return;   // was in the pit when the clock ran out
      let f = cq.fin[rn];
      if (!f) {
        const s1lap = parseInt(d.sector_1_lap);
        if (!(doneLaps(d) > at || (!isNaN(s1lap) && s1lap > at + 1))) return;
        const lap = at + 1;
        const keep = c => (c && c.v != null && (c.lap == null || Number(c.lap) === lap)) ? { v: c.v, o: c.o, p: c.p, lap: c.lap } : {};
        f = cq.fin[rn] = { lap, sec: heldBy[rn].sec.map(keep), ll: null };
        cqChanged = true;
      }
      // sectors of the final lap that arrive late still count; anything from a later lap is ignored
      [1, 2, 3].forEach(n => {
        const v = d[`sector_${n}`], lap = parseInt(d[`sector_${n}_lap`]);
        if (v != null && lap === f.lap && f.sec[n - 1].v !== v) {
          f.sec[n - 1] = { v, o: d[`sector_${n}_overall_fastest`], p: d[`sector_${n}_personal_fastest`], lap };
          cqChanged = true;
        }
      });
      const ls = d.last_lap_status || {};
      const ll = (parseInt(ls.lap) === f.lap && ls.time) || (d.laps || {})[String(f.lap)] || null;
      if (ll && f.ll !== ll) { f.ll = ll; cqChanged = true; }
      heldBy[rn] = { sec: f.sec, noS1Laps: new Set(), fin: f };
    });
    if (cqChanged) saveChequer();
    const fastestSec = [0, 1, 2].map(i => Math.min(...rows.map(d => { const c = heldBy[d.racing_number].sec[i] || {}; return c.o && c.v != null ? Number(c.v) : Infinity; })));
    const body = rows.map((d, i) => {
      const ko = (d.q1_knocked_out && part > 1) || (d.q2_knocked_out && part > 2);
      const held = heldBy[d.racing_number];
      const fin = held.fin;
      const msd = this._msDrivers && this._msDrivers[String(d.racing_number)];
      const sec = n => {
        const c = held.sec[n - 1] || {};
        const strip = msd ? msStrip(msd, n - 1) : '';
        if (c.v == null) return `<td class="r faint sx">–${strip}</td>`;
        // purple only for the current fastest; an older fastest sector (beaten since) turns green
        const cls = c.o && Number(c.v) === fastestSec[n - 1] ? 'purple' : (c.o || c.p ? 'green' : 'yellow');
        return `<td class="r ${cls} sx">${Number(c.v).toFixed(3)}${strip}</td>`;
      };
      const t = tyres[String(d.racing_number)];
      const st = (fin ? ' <span title="Chequered flag" style="font-size:14px">🏁</span>' : '')
        + (d.in_pit ? ' <span class="chip blue">Pit</span>' : (d.retired || d.stopped ? ' <span class="chip">Out</span>' : ''));
      const ll = fin ? fin.ll : lastLap(d, held);
      return `<tr class="${ko ? 'ko' : ''}">
        <td class="pos">${i + 1}</td>
        <td><div class="drv"><span class="stripe" style="background:${esc(d.team_color || 'var(--f1-faint)')}"></span>${this.tlaHtml(d.tla)}${st}</div></td>
        ${qCell(d, 1)}${qCell(d, 2)}${qCell(d, 3)}
        ${sec(1)}${sec(2)}${sec(3)}
        <td class="r">${ll && qs.isDeleted(d.racing_number, ll) ? `<s class="red" title="Time deleted">${esc(ll)}</s>` : esc(ll || '–')}</td>
        <td class="r">${t ? `<span class="tyr">${tyreHtml(t.compound, t.compound_color, '')}<span class="age">${t.stint_laps != null ? esc(t.stint_laps) : ''}</span></span>` : ''}</td>
      </tr>`;
    }).join('');
    return `${this._msOn() ? MS_STYLE : ''}${this.head(title, extra)}<div class="bd scroll"><table>
      <tr><th class="r">P</th><th>Driver</th><th class="r">${qn(1)}</th><th class="r">${qn(2)}</th><th class="r">${qn(3)}</th>
        <th class="r">S1</th><th class="r">S2</th><th class="r">S3</th><th class="r">Last lap</th><th class="r">Tyre</th></tr>${body}</table></div>`;
  }
}

// ---------- Track conditions ----------
class F1Conditions extends F1Base {
  watch() { return ['weather', 'track_status', 'status', 'safety_car', 'overtake']; }
  render() {
    const w = this.st('weather'), sta = this.st('status');
    const a = (w && w.attributes) || {};
    const loc = sta && sta.attributes.meeting_location;
    const ts = this.st('track_status');
    const tsv = okState(ts) ? ts.state : null;
    const grip = sta && sta.attributes.track_grip;
    const sc = this.st('safety_car'), ov = this.st('overtake');
    const v = (x, u) => x == null ? '–' : `${esc(x)}<small> ${u}</small>`;
    return `${this.head(this._config.title || 'Track conditions', loc ? esc(loc) : '')}
      <div class="bd">
        <div class="grid3">
          <div class="stat"><div class="l">Air</div><div class="v">${v(a.air_temperature, '°C')}</div></div>
          <div class="stat"><div class="l">Track</div><div class="v">${v(a.track_temperature, '°C')}</div></div>
          <div class="stat"><div class="l">Humidity</div><div class="v">${v(a.humidity, '%')}</div></div>
          <div class="stat"><div class="l">Wind</div><div class="v">${v(a.wind_speed, 'm/s')}</div></div>
          <div class="stat"><div class="l">Rain</div><div class="v">${v(a.rainfall, 'mm')}</div></div>
          <div class="stat"><div class="l">Grip</div><div class="v">${grip ? esc(grip) : '–'}</div></div>
        </div>
        <div class="btns" style="margin-top:10px">
          ${tsv ? `<span class="chip ${TRACK_CHIP[tsv] || ''}"><span class="dot"></span>${esc(TRACK_LABEL[tsv] || tsv)}</span>` : ''}
          ${sc && sc.state === 'on' && tsv !== 'SC' && tsv !== 'VSC' ? `<span class="chip yellow">Safety car</span>` : ''}
          ${ov && okState(ov) ? `<span class="chip ${ov.state === 'on' ? 'green' : ''}">Overtake mode ${ov.state === 'on' ? 'on' : 'off'}</span>` : ''}
        </div>
      </div>`;
  }
}

// ---------- Upcoming Grand Prix ----------
class F1NextRace extends F1Base {
  watch() { return ['next_race']; }
  tick() { return 1000; }
  getCardSize() { return 6; }
  render() {
    const nr = this.st('next_race');
    const title = this._config.title || 'Upcoming Grand Prix';
    if (!nr || !nr.attributes || !nr.attributes.race_name) return `${this.head(title)}<div class="bd"><div class="empty">No upcoming race.</div></div>`;
    const a = nr.attributes;
    const start = toDate(a.race_start || nr.state);
    let cd = '';
    if (start) {
      let s = Math.max(0, Math.floor((start - Date.now()) / 1000));
      const d = Math.floor(s / 86400); s -= d * 86400;
      const h = Math.floor(s / 3600); s -= h * 3600;
      const m = Math.floor(s / 60); s -= m * 60;
      cd = start > Date.now()
        ? `<div class="grid3" style="grid-template-columns:repeat(4,minmax(0,1fr))">
            ${[['Days', d], ['Hrs', h], ['Min', m], ['Sec', s]].map(([l, x]) => `<div class="stat" style="text-align:center"><div class="v" style="font-size:22px">${pad2(x)}</div><div class="l">${l}</div></div>`).join('')}
          </div>`
        : `<div class="chip red live"><span class="dot"></span>Race weekend underway</div>`;
    }
    const sessions = [
      ['Practice 1', a.first_practice_start], ['Practice 2', a.second_practice_start], ['Practice 3', a.third_practice_start],
      ['Sprint Qualifying', a.sprint_qualifying_start], ['Sprint', a.sprint_start], ['Qualifying', a.qualifying_start], ['Race', a.race_start],
    ].map(([n, t]) => [n, toDate(t)]).filter(x => x[1]).sort((x, y) => x[1] - y[1]);
    const now = Date.now();
    const sched = sessions.map(([n, d]) => `<tr class="${d.getTime() + 2 * 3600e3 < now ? 'out' : ''}">
        <td>${esc(n)}</td><td class="r mut">${fmtDay(d)}</td><td class="r">${fmtTime(d)}</td></tr>`).join('');
    const dw = a.defending_winner;
    const podium = (a.last_year_podium && a.last_year_podium.podium) || [];
    return `${this.head(title, a.round ? `Round ${esc(a.round)}` : '')}
      <div class="bd">
        <div style="display:flex;gap:12px;align-items:center;margin:4px 0 12px">
          <div style="flex:1;min-width:0">
            <div style="display:flex;align-items:center;gap:8px">${a.country_flag_url ? `<img class="flag" src="${esc(a.country_flag_url)}" alt="" onerror="this.remove()">` : ''}
              <div style="font-size:20px;font-weight:800;line-height:1.15">${esc(a.race_name)}</div></div>
            <div class="mut" style="font-size:13px;margin-top:4px">${esc(a.circuit_name || '')}${a.circuit_locality ? ` · ${esc(a.circuit_locality)}` : ''}</div>
            <div style="font-size:13px;margin-top:6px"><span class="red" style="font-weight:700">${fmtDayTime(start)}</span>${a.scheduled_laps ? `<span class="mut"> · ${esc(a.scheduled_laps)} laps</span>` : ''}</div>
          </div>
          ${a.circuit_outline_url ? `<img src="${esc(a.circuit_outline_url)}" alt="" onerror="this.remove()" style="width:110px;height:76px;object-fit:contain;opacity:.9;flex:none">` : ''}
        </div>
        ${cd}
        <div class="sec">Weekend schedule</div>
        <table>${sched}</table>
        ${dw || podium.length ? `<div class="sec">Last year</div>
          <table>${(podium.length ? podium : [dw]).map(p => `<tr><td class="pos">${esc(p.position || 1)}</td><td>${esc(p.driver_name)}</td><td class="r mut">${esc(p.constructor_name || '')}</td></tr>`).join('')}</table>` : ''}
      </div>`;
  }
}

// ---------- Season calendar ----------
class F1Calendar extends F1Base {
  watch() { return ['season', 'next_race', 'season_results']; }
  getCardSize() { return 12; }
  render() {
    const s = this.st('season');
    const races = (s && s.attributes && s.attributes.races) || [];
    const season = (s && s.attributes && s.attributes.season) || '';
    const title = this._config.title || `${season} Season calendar`;
    if (!races.length) return `${this.head(title)}<div class="bd"><div class="empty">No calendar available.</div></div>`;
    const nextRound = String(this.attr('next_race', 'round') || '');
    const winners = {};
    ((this.attr('season_results', 'races')) || []).forEach(r => {
      const w = (r.results || r.Results || []).find(x => String(x.position) === '1');
      if (w) winners[String(r.round)] = (w.driver && (w.driver.code || w.driver.familyName)) || (w.Driver && (w.Driver.code || w.Driver.familyName)) || '';
    });
    const now = Date.now();
    const body = races.map(r => {
      const d = toDate(r.date && `${r.date}T${r.time || '00:00:00Z'}`);
      const done = d && d.getTime() + 3 * 3600e3 < now;
      const isNext = String(r.round) === nextRound;
      const loc = r.Circuit && r.Circuit.Location ? r.Circuit.Location.locality : '';
      const sprint = r.Sprint ? '<span class="chip purple" style="margin-left:6px">Sprint</span>' : '';
      return `<tr class="${done ? 'out' : ''}" style="${isNext ? 'background:rgba(225,6,0,.10)' : ''}">
        <td class="pos">${esc(r.round)}</td>
        <td><div class="drv">${r.country_flag_url ? `<img class="flag" src="${esc(r.country_flag_url)}" alt="" onerror="this.remove()">` : ''}<span style="font-weight:${isNext ? 800 : 600}">${esc((r.raceName || '').replace(' Grand Prix', ''))}</span>${sprint}</div>
          <div class="nm" style="margin-left:30px">${esc(loc)}</div></td>
        <td class="r">${d ? fmtDay(d) : '–'}<div class="nm">${d ? fmtTime(d) : ''}</div></td>
        <td class="r">${winners[String(r.round)] ? `<span class="tla">${esc(winners[String(r.round)])}</span>` : (isNext ? '<span class="chip red">Next</span>' : '')}</td>
      </tr>`;
    }).join('');
    return `${this.head(title, `${races.length} races`)}<div class="bd scroll"><table>${body}</table></div>`;
  }
}

// ---------- Qualifying results (starting grid) ----------
class F1Grid extends F1Base {
  watch() { return ['starting_grid']; }
  getCardSize() { return 10; }
  render() {
    const g = this.st('starting_grid');
    const title = this._config.title || 'Qualifying results';
    const grid = (g && g.attributes && g.attributes.grid) || [];
    if (!grid.length) return `${this.head(title)}<div class="bd"><div class="empty">No qualifying data available.</div></div>`;
    const rows = grid.slice().sort((a, b) => (a.qualifying_position || 99) - (b.qualifying_position || 99));
    const pole = rows[0] && rows[0].qualifying_time_secs;
    const body = rows.map(d => {
      const last = (d.driver_name || '').split(' ').slice(1).join(' ');
      const gap = d.qualifying_time_secs && pole && d.qualifying_position !== 1 && d.qualifying_segment === 'Q3' ? `+${(d.qualifying_time_secs - pole).toFixed(3)}` : '';
      return `<tr>
        <td class="pos">${esc(d.qualifying_position || '–')}</td>
        <td>${this.drvCell(d.tla, last, d.team_color)}</td>
        <td class="mut">${esc(d.team_name || '')}</td>
        <td class="r ${d.qualifying_position === 1 ? 'purple' : ''}">${esc(d.qualifying_time || '–')}</td>
        <td class="r faint">${esc(d.qualifying_segment || '')}</td>
        <td class="r mut">${gap}</td>
      </tr>`;
    }).join('');
    const ctx = g.attributes.meeting_name ? esc(g.attributes.meeting_name) : '';
    return `${this.head(title, ctx)}<div class="bd scroll"><table>
      <tr><th class="r">P</th><th>Driver</th><th>Team</th><th class="r">Time</th><th class="r"></th><th class="r">Gap</th></tr>${body}</table></div>`;
  }
}

// ---------- Race / sprint results ----------
class F1Results extends F1Base {
  watch() { return [this._config.source === 'sprint' ? 'sprint_results' : 'last_race', 'drivers']; }
  getCardSize() { return 10; }
  render() {
    const sprint = this._config.source === 'sprint';
    const title = this._config.title || (sprint ? 'Sprint results' : 'Last race results');
    let name = '', results = [];
    if (sprint) {
      const races = this.attr('sprint_results', 'races') || [];
      const last = races[races.length - 1];
      if (last) { name = last.race_name || last.raceName || ''; results = last.results || []; }
    } else {
      const s = this.st('last_race');
      if (s && s.attributes) { name = s.attributes.race_name || ''; results = s.attributes.results || []; }
    }
    if (!results.length) return `${this.head(title)}<div class="bd"><div class="empty">No results available.</div></div>`;
    const { byTla } = this.driverMaps();
    const body = results.map(r => {
      const code = r.driver && r.driver.code;
      const dl = byTla[code];
      const finished = r.status === 'Finished' || /lap/i.test(r.status || '');
      const timeTxt = r.time || (finished ? r.status : r.status);
      return `<tr class="${finished || r.time ? '' : 'out'}">
        <td class="pos">${esc(r.position)}</td>
        <td>${this.drvCell(code, r.driver ? r.driver.familyName : '', dl && dl.team_color)}</td>
        <td class="mut">${esc(r.constructor ? r.constructor.name : '')}</td>
        <td class="r">${esc(timeTxt || '–')}</td>
        <td class="r" style="font-weight:700">${r.points && r.points !== '0' ? esc(r.points) : '<span class="faint">0</span>'}</td>
      </tr>`;
    }).join('');
    return `${this.head(title, esc(name))}<div class="bd scroll"><table>
      <tr><th class="r">P</th><th>Driver</th><th>Team</th><th class="r">Time</th><th class="r">Pts</th></tr>${body}</table></div>`;
  }
}

// ---------- Race Control ----------
class F1RaceControl extends F1Base {
  watch() { return ['race_control', 'session']; }
  getCardSize() { return 5; }
  render() {
    const s = this.st('race_control');
    const title = this._config.title || 'Race control';
    if (!okState(s)) return `${this.head(title)}<div class="bd"><div class="empty">No messages.</div></div>`;
    const a = s.attributes || {};
    let hist = Array.isArray(a.history) ? a.history.slice() : [];
    if (!hist.length || (a.event_id && !hist.some(h => h.event_id === a.event_id))) hist.unshift({ utc: a.utc, category: a.category, flag: a.flag, message: a.message || s.state });
    // collect messages in the browser per session, the sensor only keeps the last few
    const ses = this.st('session');
    const store = sessionStore(`rc:${(ses && ses.attributes && ses.attributes.session_key) || (okState(ses) ? ses.state : '')}`);
    const kept = store.data.m || (store.data.m = []);
    const id = m => m.event_id || `${m.utc}|${m.message}`;
    let added = false;
    hist.forEach(m => { if (m.message && !kept.some(k => id(k) === id(m))) { kept.push({ event_id: m.event_id, utc: m.utc, category: m.category, flag: m.flag, message: m.message }); added = true; } });
    kept.sort((x, y) => (toDate(y.utc) || 0) - (toDate(x.utc) || 0));
    if (kept.length > 30) kept.length = 30;
    if (added) store.save(store.data);
    hist = kept.slice(0, Number(this._config.max || 10));
    const fav = this.favTla();
    const favRe = fav && /^[A-Z]{3}$/.test(fav) ? new RegExp(`\\b${fav}\\b`, 'g') : null;
    const msgHtml = t => { const h = esc(t); return favRe ? h.replace(favRe, `<span class="tla fav">${fav}</span>`) : h; };
    const body = hist.map(m => {
      const f = String(m.flag || (m.category === 'SafetyCar' ? 'SC' : '')).toUpperCase();
      return `<div class="msg"><div class="flag" style="background:${FLAG_COLORS[f] || 'var(--f1-faint)'}"></div>
        <div class="tm">${fmtTime(toDate(m.utc))}</div><div class="txt">${msgHtml(m.message)}</div></div>`;
    }).join('');
    const vis = this._config.visible ? ` data-visible="${Number(this._config.visible)}"` : '';
    return `${this.head(title)}<div class="bd" data-scroll="rc"${vis}>${body}</div>`;
  }
}

// ---------- Investigations & penalties ----------
class F1Investigations extends F1Base {
  watch() { return ['investigations', 'drivers']; }
  getCardSize() { return 4; }
  render() {
    const s = this.st('investigations');
    const title = this._config.title || 'Investigations & penalties';
    const a = (s && s.attributes) || {};
    const { byTla } = this.driverMaps();
    const drv = list => (list || []).map(t => `<span class="drv" style="display:inline-flex;margin-right:8px"><span class="stripe" style="height:14px;background:${esc((byTla[t] || {}).team_color || 'var(--f1-faint)')}"></span>${this.tlaHtml(t)}</span>`).join('');
    const item = (x, chip) => `<div class="msg" style="align-items:flex-start"><div class="tm">${x.lap != null ? `L${esc(x.lap)}` : fmtTime(toDate(x.utc))}</div>
      <div class="txt">${drv(x.drivers || (x.driver ? [x.driver] : []))}${chip}
        <div class="mut" style="font-size:12px;margin-top:2px">${esc(x.penalty ? `${x.penalty}${x.reason ? ' – ' + x.reason : ''}` : [x.location, x.reason].filter(Boolean).join(' · '))}</div></div></div>`;
    const kinds = [
      [a.penalties, x => `<span class="chip red" style="margin-left:4px">${esc(x.penalty || 'Penalty')}</span>`],
      [a.under_investigation, () => '<span class="chip yellow" style="margin-left:4px">Investigation</span>'],
      [a.noted, () => '<span class="chip" style="margin-left:4px">Noted</span>'],
      [a.no_further_action, () => '<span class="chip green" style="margin-left:4px">No further action</span>'],
    ];
    const all = [];
    kinds.forEach(([list, chip]) => (list || []).forEach(x => all.push({ x, chip: chip(x) })));
    if (!all.length) return `${this.head(title)}<div class="bd"><div class="empty">No incidents.</div></div>`;
    // one list in the order things happened, newest on top
    const key = e => (toDate(e.x.utc) || 0) || (e.x.lap || 0);
    all.sort((p, q) => key(q) - key(p));
    const mh = this._config.max_height ? `max-height:${Number(this._config.max_height)}px;overflow-y:auto` : '';
    return `${this.head(title, okState(s) ? `${esc(s.state)}` : '')}<div class="bd" style="${mh}">
      ${all.map(e => `<div class="msg" style="align-items:flex-start"><div class="tm">${e.x.lap != null ? `L${esc(e.x.lap)}` : fmtTime(toDate(e.x.utc))}</div>
        <div class="txt">${drv(e.x.drivers || (e.x.driver ? [e.x.driver] : []))}${e.chip}
          ${[e.x.location, e.x.reason].filter(Boolean).length ? `<div class="mut" style="font-size:12px;margin-top:2px">${esc([e.x.location, e.x.reason].filter(Boolean).join(' · '))}</div>` : ''}</div></div>`).join('')}</div>`;
  }
}

// ---------- Tyres (practice / qualifying) ----------
// Current tyre per driver, and the tyre each driver used for his best lap: one column per qualifying part
// (Q1-Q3 / SQ1-SQ3), or one "Best lap" column in practice. F1 Sensor doesn't report that last part,
// so the card notes the tyre a driver is on when his best time improves (kept in the browser per session).
class F1Tyres extends F1Base {
  watch() { return ['tyres', 'positions', 'session']; }
  getCardSize() { return 10; }
  render() {
    const title = this._config.title || 'Tyres';
    const ses = this.st('session'), ps = this.st('positions');
    const list = (ps && ps.attributes && ps.attributes.drivers) || [];
    const tyres = {}; ((this.attr('tyres', 'drivers')) || []).forEach(t => { tyres[String(t.racing_number)] = t; });
    if (!list.length && !Object.keys(tyres).length) return `${this.head(title)}<div class="bd"><div class="empty">No tyre data yet.</div></div>`;
    const label = okState(ses) ? ses.state : '';
    const quali = /qualifying/i.test(label);
    const sprint = /sprint/i.test(label);
    const parts = quali ? [1, 2, 3] : ['best'];
    const timeOf = (d, p) => p === 'best' ? d.best_lap_time : d[`q${p}_time`];
    const store = sessionStore(`tyrebest:${label}:${(ses && ses.attributes && ses.attributes.session_key) || ''}`);
    const b = store.data.b || (store.data.b = {});
    // times that already existed when this browser first saw the session: the tyre can't be known for sure
    const firstLook = !store.data.started;
    if (firstLook) store.data.started = Date.now();
    let changed = firstLook;
    list.forEach(d => {
      const rn = String(d.racing_number), t = tyres[rn];
      if (!t || !t.compound) return;
      const rec = b[rn] || (b[rn] = {});
      parts.forEach(p => {
        const tm = timeOf(d, p);
        if (!tm) return;
        const old = rec[p];
        if (!old || old.t !== tm) { rec[p] = { t: tm, c: String(t.compound).toUpperCase(), u: firstLook }; changed = true; }
      });
    });
    if (changed) store.save(store.data);
    const rows = list.slice().sort((x, y) => (parseInt(x.current_position) || 99) - (parseInt(y.current_position) || 99));
    const cell = r => !r ? '<span class="faint">–</span>'
      : (r.u ? `<span style="opacity:.4" title="Lap set before this dashboard was opened: tyre not certain">${tyreHtml(r.c, null, '')}</span>` : tyreHtml(r.c, null, ''));
    const body = rows.map(d => {
      const rn = String(d.racing_number), t = tyres[rn], rec = b[rn] || {};
      const now = t && t.compound ? tyreHtml(t.compound, t.compound_color,
        `${t.stint_laps != null ? esc(t.stint_laps) : ''}${t.new === true ? ' · new' : (t.new === false ? ' · used' : '')}`) : '<span class="faint">–</span>';
      return `<tr class="${d.retired || d.stopped ? 'out' : ''}">
        <td class="pos">${esc(d.current_position || '–')}</td>
        <td>${this.drvCell(d.tla, null, d.team_color)}</td>
        <td>${now}</td>
        ${parts.map(p => `<td class="r">${cell(rec[p])}</td>`).join('')}
      </tr>`;
    }).join('');
    const heads = parts.map(p => `<th class="r">${p === 'best' ? 'Best lap' : `${sprint ? 'SQ' : 'Q'}${p}`}</th>`).join('');
    return `${this.head(title)}<div class="bd scroll"><table>
      <tr><th class="r">P</th><th>Driver</th><th>Now</th>${heads}</tr>${body}</table></div>`;
  }
}

// ---------- Pit stops & tyres ----------
class F1Pitstops extends F1Base {
  watch() { return ['pitstops', 'tyres', 'positions']; }
  getCardSize() { return 10; }
  render() {
    const title = this._config.title || 'Pit stops & tyres';
    const tyres = this.attr('tyres', 'drivers') || [];
    const cars = this.attr('pitstops', 'cars') || {};
    const pos = {};
    ((this.attr('positions', 'drivers')) || []).forEach(d => { pos[String(d.racing_number)] = d; });
    const nums = new Set([...tyres.map(t => String(t.racing_number)), ...Object.keys(cars)]);
    if (!nums.size) return `${this.head(title)}<div class="bd"><div class="empty">No pit stop or tyre data.</div></div>`;
    const tBy = {}; tyres.forEach(t => { tBy[String(t.racing_number)] = t; });
    const rows = [...nums].map(n => {
      const t = tBy[n] || {}, c = cars[n] || {}, p = pos[n] || {};
      const stops = c.stops || [];
      const last = stops[stops.length - 1] || {};
      return { n, position: parseInt(t.position || p.current_position) || 99, tla: t.tla || c.tla || p.tla, color: t.team_color || p.team_color,
        t, count: c.count || 0, last };
    }).sort((a, b) => a.position - b.position);
    const total = this.st('pitstops');
    const body = rows.map(r => `<tr>
        <td class="pos">${r.position < 99 ? r.position : '–'}</td>
        <td>${this.drvCell(r.tla, null, r.color)}</td>
        <td>${tyreHtml(r.t.compound, r.t.compound_color, r.t.stint_laps != null ? `${esc(r.t.stint_laps)} laps${r.t.new ? '' : ' · used'}` : '')}</td>
        <td class="r">${r.count || '<span class="faint">0</span>'}</td>
        <td class="r mut">${r.last.lap != null ? `L${esc(r.last.lap)}` : '–'}</td>
        <td class="r">${r.last.pit_stop_time != null ? `${Number(r.last.pit_stop_time).toFixed(1)}s` : '–'}</td>
        <td class="r mut">${r.last.pit_lane_time != null ? `${Number(r.last.pit_lane_time).toFixed(1)}s` : '–'}</td>
      </tr>`).join('');
    return `${this.head(title, okState(total) ? `${esc(total.state)} stops` : '')}<div class="bd scroll"><table>
      <tr><th class="r">P</th><th>Driver</th><th>Tyre</th><th class="r">Stops</th><th class="r">Last</th><th class="r">Stop</th><th class="r">Lane</th></tr>${body}</table></div>`;
  }
}

// ---------- Tyre statistics ----------
class F1TyreStats extends F1Base {
  watch() { return ['tyre_stats', 'drivers']; }
  getCardSize() { return 6; }
  render() {
    const s = this.st('tyre_stats');
    const title = this._config.title || 'Tyre statistics';
    const a = (s && s.attributes) || {};
    const comps = a.compounds || {};
    const names = Object.keys(comps);
    if (!names.length) return `${this.head(title)}<div class="bd"><div class="empty">No tyre statistics yet.</div></div>`;
    const { byTla } = this.driverMaps();
    const order = ['SOFT', 'MEDIUM', 'HARD', 'INTERMEDIATE', 'WET'];
    names.sort((x, y) => order.indexOf(x) - order.indexOf(y));
    const deltas = a.deltas || {};
    const body = names.map(n => {
      const c = comps[n] || {};
      const best = (c.best_times || []).map((b, i) => `<div class="drv" style="justify-content:flex-end">
          <span class="stripe" style="height:12px;background:${esc((byTla[b.tla] || {}).team_color || 'var(--f1-faint)')}"></span>
          ${this.tlaHtml(b.tla)}<span class="${i === 0 && n === s.state ? 'purple' : ''}" style="min-width:66px;text-align:right">${esc(b.time)}</span></div>`).join('');
      return `<tr>
        <td>${tyreHtml(n, c.compound_color, `<span style="color:var(--f1-text);font-weight:700">${esc(n.charAt(0) + n.slice(1).toLowerCase())}</span>`)}
          <div class="nm" style="margin-top:4px">${esc(c.total_laps != null ? c.total_laps : 0)} laps · ${esc(c.sets_used != null ? c.sets_used : 0)} new sets</div></td>
        <td class="r ${n === s.state ? 'purple' : 'mut'}">${n === s.state ? 'Fastest' : esc(deltas[n] || '')}</td>
        <td class="r">${best || '–'}</td>
      </tr>`;
    }).join('');
    return `${this.head(title, a.fastest_time ? `Fastest ${esc(a.fastest_time)}` : '')}<div class="bd scroll"><table>${body}</table></div>`;
  }
}

// ---------- Standings ----------
class F1Standings extends F1Base {
  watch() { return [this._config.kind === 'constructors' ? 'constructor_standings' : 'driver_standings', 'drivers', 'driver_standings']; }
  getCardSize() { return 10; }
  render() {
    const cons = this._config.kind === 'constructors';
    const title = this._config.title || (cons ? 'Constructor standings' : 'Driver standings');
    const s = this.st(cons ? 'constructor_standings' : 'driver_standings');
    const list = (s && s.attributes && s.attributes[cons ? 'constructor_standings' : 'driver_standings']) || [];
    if (!list.length) return `${this.head(title)}<div class="bd"><div class="empty">No standings available.</div></div>`;
    const { byTla } = this.driverMaps();
    // constructor colours: via any driver of that constructor (driver standings → driver list)
    const consColor = {};
    ((this.attr('driver_standings', 'driver_standings')) || []).forEach(d => {
      const cid = d.Constructors && d.Constructors[0] && d.Constructors[0].constructorId;
      const col = d.Driver && byTla[d.Driver.code] && byTla[d.Driver.code].team_color;
      if (cid && col && !consColor[cid]) consColor[cid] = col;
    });
    const lead = parseFloat(list[0].points) || 1;
    const round = s.attributes.round;
    const body = list.map(r => {
      const pts = parseFloat(r.points) || 0;
      let color, name, sub;
      if (cons) {
        color = consColor[r.Constructor && r.Constructor.constructorId];
        name = r.Constructor ? r.Constructor.name : '–'; sub = '';
      } else {
        const dl = byTla[r.Driver && r.Driver.code];
        color = dl && dl.team_color;
        name = r.Driver ? `${r.Driver.givenName} ${r.Driver.familyName}` : '–';
        sub = r.Constructors && r.Constructors[0] ? r.Constructors[0].name : '';
      }
      return `<tr>
        <td class="pos">${esc(r.positionText || r.position)}</td>
        <td style="width:100%"><div class="drv"><span class="stripe" style="background:${esc(color || 'var(--f1-faint)')}"></span>
          <span style="font-weight:700">${esc(name)}</span>${sub ? `<span class="nm">${esc(sub)}</span>` : ''}</div>
          <div class="bar-bg" style="margin-left:12px"><div class="bar-fg" style="width:${Math.max(1, pts / lead * 100).toFixed(1)}%;background:${esc(color || 'var(--f1-faint)')}"></div></div></td>
        <td class="r mut">${r.wins && r.wins !== '0' ? `${esc(r.wins)} W` : ''}</td>
        <td class="r" style="font-weight:800;font-size:14px">${esc(r.points)}</td>
      </tr>`;
    }).join('');
    return `${this.head(title, round ? `After round ${esc(round)}` : '')}<div class="bd scroll"><table>${body}</table></div>`;
  }
}

// ---------- Live delay / time calibration ----------
class F1Calibration extends F1Base {
  watch() { return ['delay_calibration', 'delay_reference', 'live_delay', 'calibration_match']; }
  render() {
    const sw = this.st('delay_calibration'), ref = this.st('delay_reference'), num = this.st('live_delay');
    const on = sw && sw.state === 'on';
    const msg = sw && sw.attributes && (sw.attributes.message || sw.attributes.last_result);
    const opts = (ref && ref.attributes.options) || [];
    const step = (num && num.attributes.step) || 1;
    return `${this.head(this._config.title || 'Time calibration')}<div class="bd">
      <div class="row"><div class="lbl">Delay calibration<small>${esc(msg || (on ? 'Calibrating…' : 'Off'))}</small></div>
        <div class="tog ${on ? 'on' : ''}" data-act="toggle" data-ent="${esc(this.ent('delay_calibration'))}"></div></div>
      <div class="row"><div class="lbl">Live delay reference</div>
        <select class="sel" data-ent="${esc(this.ent('delay_reference'))}">${opts.map(o => `<option ${ref && o === ref.state ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>
      <div class="row"><div class="lbl">Live delay<small>Seconds the live data is held back to match your stream</small></div>
        <div class="stepper"><button class="b" data-act="step" data-d="${-step}">−</button>
          <div class="val">${num ? esc(num.state) : '–'} s</div>
          <button class="b" data-act="step" data-d="${step}">+</button></div></div>
      <div class="row"><div class="lbl">Match calibration<small>Press at the moment the reference happens on your stream</small></div>
        <button class="b primary" data-act="press" data-ent="${esc(this.ent('calibration_match'))}"><ha-icon icon="mdi:timer-check-outline"></ha-icon>Match</button></div>
    </div>`;
  }
  _onClick(e) {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'toggle') this.call('switch', 'toggle', { entity_id: b.dataset.ent });
    else if (act === 'press') this.call('button', 'press', { entity_id: b.dataset.ent });
    else if (act === 'step') {
      const n = this.st('live_delay');
      if (!n) return;
      const a = n.attributes || {};
      let v = (parseFloat(n.state) || 0) + parseFloat(b.dataset.d);
      if (a.min != null) v = Math.max(a.min, v);
      if (a.max != null) v = Math.min(a.max, v);
      this.call('number', 'set_value', { entity_id: this.ent('live_delay'), value: v });
    }
  }
  _onChange(e) {
    const s = e.target.closest('select[data-ent]');
    if (s) this.call('select', 'select_option', { entity_id: s.dataset.ent, option: s.value });
  }
}

// ---------- Replay controls ----------
class F1Replay extends F1Base {
  watch() { return ['replay_session', 'replay_year', 'replay_start_reference', 'replay_status']; }
  statusHtml() {
    const s = this.st('replay_status');
    if (!s) return '';
    const a = s.attributes || {};
    const state = s.state;
    const labels = { idle: ['Idle', ''], loading: ['Downloading', 'yellow'], ready: ['Ready to play', 'green'], playing: ['Playing', 'red live'],
      paused: ['Paused', 'blue'], selected: ['Selected – press Load', ''], seeking: ['Seeking', 'yellow'] };
    const [label, cls] = labels[state] || [state.charAt(0).toUpperCase() + state.slice(1), ''];
    const prog = state === 'loading' && a.download_progress != null ? Number(a.download_progress) : null;
    const pos = a.playback_total_s ? `${esc(a.playback_position_formatted || '00:00:00')} / ${esc(a.playback_total_formatted)}` : '';
    const pct = a.playback_total_s ? Math.min(100, (a.playback_position_s || 0) / a.playback_total_s * 100) : null;
    const err = a.download_error || a.index_error;
    return `<div class="stat" style="margin:4px 0 6px">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="chip ${cls}">${cls.includes('live') ? '<span class="dot"></span>' : ''}${esc(label)}${prog != null ? ` ${prog.toFixed(0)}%` : ''}</span>
          <span style="font-size:13px;font-weight:700;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(a.selected_session || 'No session loaded')}</span>
          ${pos ? `<span class="num mut" style="font-size:13px">${pos}</span>` : ''}
        </div>
        ${prog != null ? `<div class="bar-bg" style="margin-top:8px"><div class="bar-fg" style="width:${prog}%;background:var(--f1-yellow)"></div></div>` : ''}
        ${pct != null ? `<div class="bar-bg" style="margin-top:8px"><div class="bar-fg" style="width:${pct.toFixed(1)}%;background:var(--f1-red)"></div></div>` : ''}
        ${err ? `<div class="red" style="font-size:12px;margin-top:6px">${esc(err)}</div>` : ''}
      </div>`;
  }
  render() {
    const sel = (name, label) => {
      const s = this.st(name);
      const opts = (s && s.attributes.options) || [];
      return `<div class="row"><div class="lbl">${label}</div>
        <select class="sel" data-ent="${esc(this.ent(name))}">${opts.map(o => `<option ${s && o === s.state ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`;
    };
    const btn = (name, icon, label, primary) => `<button class="b ${primary ? 'primary' : ''}" data-ent="${esc(this.ent(name))}"><ha-icon icon="${icon}"></ha-icon>${label}</button>`;
    return `${this.head(this._config.title || 'Replay')}<div class="bd">
      ${this.statusHtml()}
      ${sel('replay_year', 'Year')}
      <div class="row"><div class="lbl">Sessions<small>Load the list of sessions for the selected year</small></div>${btn('replay_refresh', 'mdi:refresh', 'Refresh')}</div>
      ${sel('replay_session', 'Session')}
      ${sel('replay_start_reference', 'Start reference')}
      <div class="row"><div class="lbl">Load selected session</div>${btn('replay_load', 'mdi:download', 'Load', true)}</div>
      <div class="sec">Playback</div>
      <div class="btns">
        ${btn('replay_back', 'mdi:rewind-30', '30 s')}
        ${btn('replay_play', 'mdi:play', 'Play', true)}
        ${btn('replay_pause', 'mdi:pause', 'Pause')}
        ${btn('replay_forward', 'mdi:fast-forward-30', '30 s')}
        ${btn('replay_stop', 'mdi:stop', 'Stop')}
      </div>
    </div>`;
  }
  _onClick(e) {
    const b = e.target.closest('button[data-ent]');
    if (b) this.call('button', 'press', { entity_id: b.dataset.ent });
  }
  _onChange(e) {
    const s = e.target.closest('select[data-ent]');
    if (s) this.call('select', 'select_option', { entity_id: s.dataset.ent, option: s.value });
  }
}

// ======================================================================
// ---------- Race / Sprint ----------
// ======================================================================
const isRaceSession = label => /^(race|sprint)$/i.test(String(label || '').trim());
const gapSecs = v => {
  if (v == null || v === '') return null;
  const s = String(v).trim();
  if (/lap/i.test(s)) return null;
  const n = parseFloat(s.replace('+', ''));
  return isNaN(n) ? null : n;
};
// per session store in the browser (stints, interval history); cleared after 6 hours
function sessionStore(key) {
  const k = 'f1dash:' + key;
  let o = null;
  try { o = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { o = null; }
  if (o && Date.now() - (o.t || 0) > 6 * 3600 * 1000) o = null;
  return { data: o || { t: Date.now() }, save(d) { d.t = Date.now(); try { localStorage.setItem(k, JSON.stringify(d)); } catch (e) { /* no storage */ } } };
}
const RACE_STYLE = `
.hero { display:flex; gap:14px; align-items:center; margin:4px 0 12px; }
.hero .big { font-size:44px; font-weight:800; line-height:1; font-variant-numeric:tabular-nums; letter-spacing:-.01em; }
.hero .big small { font-size:20px; color:var(--f1-muted); font-weight:700; }
.lapbar { height:8px; border-radius:4px; background:var(--f1-raised); overflow:hidden; margin:2px 0 12px; position:relative; }
.lapbar > div { height:100%; border-radius:4px; transition:width .6s; }
.wx { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:6px; margin-top:12px; padding-top:10px; border-top:1px solid var(--f1-line); text-align:center; }
.wx .l { font-size:10px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:var(--f1-faint); }
.wx .v { font-size:15px; font-weight:700; margin-top:2px; font-variant-numeric:tabular-nums; white-space:nowrap; }
.wx .v small { font-size:11px; color:var(--f1-muted); font-weight:600; }
@media (max-width:520px) { .wx { grid-template-columns:repeat(3,minmax(0,1fr)); row-gap:10px; } }
.rt td, .rt th { padding:6px 4px; }
.rt td.pos { padding-right:6px; }
.rt .sub { display:block; font-size:11px; color:var(--f1-faint); }
.tyr { display:inline-flex; align-items:center; gap:5px; }
.tyr .age { display:inline-block; min-width:18px; text-align:right; color:var(--f1-muted); }
.pen { display:inline-block; font-size:10px; font-weight:800; padding:1px 5px; border-radius:4px; background:var(--f1-red); color:#fff; }
.grid4 { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; }
@media (max-width:520px) { .grid4 { grid-template-columns:repeat(2,minmax(0,1fr)); } .hero .big { font-size:34px; } }
.chg { font-size:11px; font-weight:800; width:30px; text-align:left; padding-left:0; }
.chg.up { color:var(--f1-green); } .chg.dn { color:var(--f1-red); }
.mini { font-size:10px; padding:1px 6px; }
.stint { display:flex; height:14px; border-radius:3px; overflow:hidden; background:rgba(255,255,255,.04); flex:1; min-width:0; }
.stint > div { height:100%; box-sizing:border-box; border-right:2px solid var(--f1-surface); font-size:9px; font-weight:800; color:#111;
  display:flex; align-items:center; padding-left:3px; overflow:hidden; white-space:nowrap; }
.stint > div.unk { background:repeating-linear-gradient(45deg,#444 0 4px,#3a3a3a 4px 8px); color:var(--f1-muted); }
.btl { display:flex; align-items:center; gap:10px; padding:8px 0; border-bottom:1px solid rgba(255,255,255,.05); }
.btl:last-child { border-bottom:none; }
.btl .g { font-size:18px; font-weight:800; font-variant-numeric:tabular-nums; min-width:62px; text-align:center; }
.btl .tr { font-size:11px; font-weight:700; min-width:58px; text-align:right; }
.radio { display:flex; align-items:center; gap:8px; padding:7px 4px; border-bottom:1px solid rgba(255,255,255,.05); cursor:pointer; position:relative; border-radius:6px; }
.radio:last-child { border-bottom:none; }
select.mini-sel { font-size:12px; padding:4px 8px; border-radius:8px; max-width:110px; }
.radio:hover { background:rgba(255,255,255,.04); }
.radio ha-icon { --mdc-icon-size:20px; color:var(--f1-muted); flex:none; }
.radio.on ha-icon { color:var(--f1-red); }
.radio .prog { position:absolute; left:0; right:0; bottom:0; height:2px; background:rgba(255,255,255,.06); }
.radio .prog > div { height:100%; width:0; background:var(--f1-red); }
`;

// ---------- Race header ----------
// Compact: Grand Prix + session, lap counter, one status line (track status + overtake mode), weather row.
const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
class F1RaceHeader extends F1Base {
  progressHtml(cur, total) {
    return `Lap <b>${cur != null ? esc(cur) : '–'}</b>${total ? `<span class="mut"> / ${esc(total)}</span>` : ''}`;
  }
  watch() { return ['session', 'status', 'lap_count', 'track_status', 'weather', 'positions', 'overtake', 'safety_car', 'next_race']; }
  getCardSize() { return 3; }
  render() {
    const ses = this.st('session'), sta = this.st('status'), lap = this.st('lap_count'), ts = this.st('track_status');
    const w = this.st('weather'), ov = this.st('overtake'), sc = this.st('safety_car'), nr = this.st('next_race'), ps = this.st('positions');
    const label = okState(ses) ? ses.state : ((ses && ses.attributes && ses.attributes.last_label) || 'Race');
    const meeting = String((ses && ses.attributes && ses.attributes.meeting_name) || (sta && sta.attributes && sta.attributes.meeting_name) || 'Formula 1');
    const na = (nr && nr.attributes) || {};
    const core = x => String(x || '').toLowerCase().replace(' grand prix', '').trim();
    const flag = na.race_name && core(na.race_name) === core(meeting) ? na.country_flag_url : null;
    const name = meeting.replace(/ Grand Prix$/i, ' GP');
    const sameGp = !!(na.race_name && core(na.race_name) === core(meeting));
    // total laps: from the live data, otherwise the scheduled laps of this Grand Prix
    const total = parseInt((lap && lap.attributes && lap.attributes.total_laps) || (ps && ps.attributes && ps.attributes.total_laps)
      || (sameGp ? (/sprint/i.test(label) ? na.sprint_scheduled_laps : na.scheduled_laps) : null)) || null;
    const cur = okState(lap) ? lap.state : (okState(ps) ? ps.state : null);
    const tsv = okState(ts) ? ts.state : null;
    const status = [];
    if (tsv) status.push(TRACK_LABEL[tsv] || tsv);
    if (sc && sc.state === 'on' && tsv !== 'SC' && tsv !== 'VSC') status.push('Safety car');
    if (ov && okState(ov)) status.push(`Overtake ${ov.state === 'on' ? 'on' : 'off'}`);
    const chipCls = TRACK_CHIP[tsv] || '';
    const a = (w && w.attributes) || {};
    const num = (x, u) => x == null || x === '' ? '–' : `${esc(x)}${u ? `<small> ${u}</small>` : ''}`;
    let wind = '–';
    if (a.wind_speed != null) {
      const deg = Number(a.wind_from_direction_degrees);
      const dir = isNaN(deg) ? '' : ` ${COMPASS[Math.round(((deg % 360) + 360) % 360 / 45) % 8]}<span style="display:inline-block;transform:rotate(${deg + 180}deg)">↑</span>`;
      wind = `${esc(a.wind_speed)}<small> m/s</small>${dir}`;
    }
    const rain = a.rainfall == null ? '–' : (Number(a.rainfall) > 0 ? (Number(a.rainfall) === 1 ? 'Yes' : `${esc(a.rainfall)}<small> mm</small>`) : 'No');
    const cells = [['Wind', wind], ['Track', num(a.track_temperature, '°C')], ['Air', num(a.air_temperature, '°C')],
      ['Humidity', num(a.humidity, '%')], ['Pressure', num(a.pressure, 'hPa')], ['Rain', rain]];
    return `<div class="bd" style="padding:14px 16px 12px">
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
          ${flag ? `<img src="${esc(flag)}" alt="" onerror="this.remove()" style="width:40px;height:27px;object-fit:cover;border-radius:3px;flex:none">` : ''}
          <div style="flex:1;min-width:140px">
            <div data-kiosk style="font-size:24px;font-weight:800;line-height:1.1">${esc(name)}</div>
            <div class="mut" style="font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;margin-top:2px">${esc(label)}</div>
          </div>
          <div style="font-size:18px;font-variant-numeric:tabular-nums;white-space:nowrap">${this.progressHtml(cur, total)}</div>
          ${status.length ? `<span class="chip ${chipCls}" style="font-size:12px;padding:6px 12px"><span class="dot"></span>${status.map(esc).join(' · ')}</span>` : ''}
        </div>
        <div class="wx">${cells.map(([l, v]) => `<div><div class="l">${l}</div><div class="v">${v}</div></div>`).join('')}</div>
      </div>`;
  }
}

// ---------- Qualifying header ----------
// Same layout as the race header; shows the qualifying part and the time left instead of the lap counter.
// Also used for Free Practice (time left only).
class F1QualiHeader extends F1RaceHeader {
  watch() { return super.watch().concat(['time_remaining']); }
  progressHtml() {
    const ses = this.st('session'), ps = this.st('positions'), tr = this.st('time_remaining');
    const label = okState(ses) ? ses.state : '';
    // practice uses the same header: no qualifying part there, only the time left
    let part = /qualifying/i.test(label) ? (ps && ps.attributes && ps.attributes.current_qualifying_part) : null;
    if (!part && /qualifying/i.test(label)) {
      const list = (ps && ps.attributes && ps.attributes.drivers) || [];
      part = [3, 2, 1].find(q => list.some(d => d[`q${q}_time`])) || null;
    }
    const fp = /practice\s*(\d)/i.exec(label);
    const pl = part ? `${/sprint/i.test(label) ? 'SQ' : 'Q'}${part}` : (fp ? `FP${fp[1]}` : '');
    const left = okState(tr) ? esc(tr.state) : '–';
    return `${pl ? `<b>${pl}</b><span class="mut"> · </span>` : ''}<b>${left}</b><span class="mut"> left</span>`;
  }
}

// ---------- Race standings ----------
// Sectors show the driver's current lap. While a driver is in the pit lane the sector cells show PIT with the
// stop time; that stays until he sets a sector time again after the stop.
const PITHOLD = {};
const SECHELD = {};
const penShort = p => { const m = /(\d+)\s*s(ec(ond)?s?)?\b/i.exec(String(p)); return m ? `+${m[1]}s` : (/drive/i.test(p) ? 'DT' : (/stop.?go/i.test(p) ? 'SG' : 'Pen')); };
class F1RaceTower extends F1Base {
  watch() { return ['positions', 'tyres', 'pitstops', 'investigations', 'session']; }
  getCardSize() { return 12; }
  render() {
    const ps = this.st('positions');
    const title = this._config.title || 'Race standings';
    const list = (ps && ps.attributes && ps.attributes.drivers) || [];
    if (!list.length) return `${this.head(title)}<div class="bd"><div class="empty">No timing data available.</div></div>`;
    const tyres = {}; ((this.attr('tyres', 'drivers')) || []).forEach(t => { tyres[String(t.racing_number)] = t; });
    const cars = this.attr('pitstops', 'cars') || {};
    const pens = {};
    ((this.attr('investigations', 'penalties')) || []).forEach(p => {
      (p.drivers || (p.driver ? [p.driver] : [])).forEach(t => { (pens[t] = pens[t] || []).push(p.penalty || 'Penalty'); });
    });
    const rows = list.slice().sort((a, b) => (parseInt(a.current_position) || 99) - (parseInt(b.current_position) || 99));
    const fastest = Math.min(...rows.map(d => d.best_lap_time_secs || lapSecs(d.best_lap_time) || Infinity));
    const flagged = rows.some(d => d.fastest_lap);
    const ses = this.st('session');
    const sesKey = `${okState(ses) ? ses.state : ''}|${(ses && ses.attributes && ses.attributes.session_key) || ''}`;
    // current fastest of each sector among the flagged ones (only that one stays purple)
    const fastSec = [1, 2, 3].map(n => Math.min(...rows.map(x => x[`sector_${n}_overall_fastest`] && x[`sector_${n}`] != null ? Number(x[`sector_${n}`]) : Infinity)));
    const body = rows.map(d => {
      const rn = String(d.racing_number);
      const out = d.retired || d.stopped || d.status === 'out';
      const grid = parseInt(d.grid_position), pos = parseInt(d.current_position);
      const ch = !isNaN(grid) && grid > 0 && !isNaN(pos) ? grid - pos : null;
      const chg = ch == null ? '<td class="chg faint"></td>' : (ch > 0 ? `<td class="chg up">▲${ch}</td>` : (ch < 0 ? `<td class="chg dn">▼${-ch}</td>` : '<td class="chg faint">–</td>'));
      // sectors: F1 Sensor clears S2/S3 when a new S1 arrives, so the card keeps the last value of each sector.
      // The cell of the sector the driver is in now is empty (after S3 → S1 empty, after S1 → S2 empty, after S2 → S3 empty).
      const hk = `${sesKey}|${rn}`;
      const held = SECHELD[hk] || (SECHELD[hk] = [{}, {}, {}]);
      const cur = [1, 2, 3].map(n => ({ v: d[`sector_${n}`], lap: d[`sector_${n}_lap`], o: d[`sector_${n}_overall_fastest`], p: d[`sector_${n}_personal_fastest`] }));
      const snap = JSON.stringify(cur.map(x => [x.v, x.lap]));
      // pit lane: PIT replaces the sectors until he sets a sector time again after the stop
      const inPitNow = d.in_pit || d.status === 'pit_in' || d.pit_out || d.status === 'pit_out';
      if ((d.in_pit || d.status === 'pit_in') && !PITHOLD[hk]) PITHOLD[hk] = { snap, lap: d.completed_laps || 0 };
      if (PITHOLD[hk]) {
        if (inPitNow) PITHOLD[hk].snap = snap;
        else if (snap !== PITHOLD[hk].snap) delete PITHOLD[hk];
      }
      const pitShown = inPitNow || !!PITHOLD[hk];
      if (pitShown) SECHELD[hk] = [{}, {}, {}];
      else cur.forEach((x, i) => { if (x.v != null) held[i] = x; });
      const h = SECHELD[hk];
      // sector the driver is in now: the one after the last completed sector
      let lastN = d.last_completed_sector && d.last_completed_sector.number;
      if (!lastN) {
        let best = -1;
        h.forEach((x, i) => { if (x.v != null) { const k = (Number(x.lap) || 0) * 3 + i; if (k > best) { best = k; lastN = i + 1; } } });
      }
      const nowIn = lastN ? (lastN % 3) + 1 : null;
      let secCells;
      if (out) secCells = '<td class="faint" colspan="3" style="text-align:center">Out</td>';
      else if (pitShown) {
        const stops = (cars[rn] || {}).stops || [];
        const last = stops[stops.length - 1];
        const fresh = last && (last.lap == null || Number(last.lap) >= (PITHOLD[hk] ? PITHOLD[hk].lap : (d.completed_laps || 0)) - 1);
        const t = fresh && last.pit_stop_time != null ? `${Number(last.pit_stop_time).toFixed(1)}s` : '';
        const lane = fresh && last.pit_lane_time != null ? `<span class="faint"> · lane ${Number(last.pit_lane_time).toFixed(1)}s</span>` : '';
        secCells = `<td colspan="3" style="text-align:center"><span class="chip blue mini">Pit</span> ${t ? `<b>${t}</b>` : ''}${lane}</td>`;
      } else {
        secCells = h.map((x, i) => {
          if (x.v == null || i + 1 === nowIn) return '<td class="r faint"></td>';
          const cls = x.o && Number(x.v) === fastSec[i] ? 'purple' : (x.o || x.p ? 'green' : 'yellow');
          return `<td class="r ${cls}">${Number(x.v).toFixed(3)}</td>`;
        }).join('');
      }
      const ls = d.last_lap_status || {};
      const cl = d.completed_laps || 0;
      const last = ls.time || (d.laps || {})[String(cl)] || null;
      const lastCls = ls.overall_fastest ? 'purple' : (ls.personal_fastest ? 'green' : '');
      const best = d.best_lap_time_secs || lapSecs(d.best_lap_time);
      const isFl = flagged ? d.fastest_lap : (best != null && best === fastest);
      const marks = (pens[d.tla] || []).map(p => `<span class="pen" title="${esc(p)}">${esc(penShort(p))}</span>`).join(' ');
      const t = tyres[rn];
      const car = cars[rn] || {};
      const stops = car.count || 0;
      const lastStop = (car.stops || []).filter(x => x.lap != null).slice(-1)[0];
      const leader = pos === 1;
      const intS = gapSecs(d.interval_to_position_ahead);
      const intGap = leader ? '<span class="mut">Leader</span>'
        : `<span class="${intS != null && intS < 1 ? 'green' : ''}">${esc(d.interval_to_position_ahead || '–')}</span><span class="sub">${esc(d.gap_to_leader || '')}</span>`;
      return `<tr class="${out ? 'out' : ''}">
        <td class="pos">${esc(d.current_position || '–')}</td>${chg}
        <td><div class="drv"><span class="stripe" style="background:${esc(d.team_color || 'var(--f1-faint)')}"></span>${this.tlaHtml(d.tla)}${marks ? ` ${marks}` : ''}</div></td>
        <td class="r">${intGap}</td>
        ${secCells}
        <td class="r ${lastCls}">${esc(last || '–')}</td>
        <td class="r ${isFl ? 'purple' : 'mut'}">${esc(d.best_lap_time || '–')}</td>
        <td class="r">${t ? `<span class="tyr">${tyreHtml(t.compound, t.compound_color, '')}<span class="age">${t.stint_laps != null ? esc(t.stint_laps) : ''}</span></span>` : ''}</td>
        <td class="r ${stops ? '' : 'faint'}">${stops}${lastStop ? `<span class="sub">L${esc(lastStop.lap)}</span>` : ''}</td>
      </tr>`;
    }).join('');
    const total = ps.attributes.total_laps || this.attr('lap_count', 'total_laps');
    return `${this.head(title, okState(ps) ? `Lap ${esc(ps.state)}${total ? ` / ${esc(total)}` : ''}` : '')}<div class="bd scroll"><table class="rt">
      <tr><th class="r">P</th><th></th><th>Driver</th><th class="r">Int<span class="sub">Gap</span></th><th class="r">S1</th><th class="r">S2</th><th class="r">S3</th><th class="r">Last</th><th class="r">Best</th><th class="r">Tyre</th><th class="r">Pits<span class="sub">Lap</span></th></tr>
      ${body}</table></div>`;
  }
}

// ---------- Tyre strategy: stints per driver ----------
// F1 Sensor only reports the current tyre, so the card builds the stint history itself (kept in the browser).
// Stints from before the dashboard was opened come from the start compounds and pit stop laps; if the compound
// of such a stint is not known it is shown hatched.
class F1Strategy extends F1Base {
  watch() { return ['tyres', 'positions', 'pitstops', 'tyre_stats', 'session', 'lap_count']; }
  getCardSize() { return 10; }
  render() {
    const title = this._config.title || 'Tyre strategy';
    const ses = this.st('session'), ps = this.st('positions');
    const list = (ps && ps.attributes && ps.attributes.drivers) || [];
    const tyres = {}; ((this.attr('tyres', 'drivers')) || []).forEach(t => { tyres[String(t.racing_number)] = t; });
    if (!list.length || !Object.keys(tyres).length) return `${this.head(title)}<div class="bd"><div class="empty">No tyre data yet.</div></div>`;
    const cars = this.attr('pitstops', 'cars') || {};
    const startC = {}; ((this.attr('tyre_stats', 'start_compounds')) || []).forEach(s => { if (s && typeof s === 'object' && s.racing_number != null) startC[String(s.racing_number)] = s.compound; });
    const lapNow = Math.max(0, ...list.map(d => d.completed_laps || 0));
    const total = parseInt(ps.attributes.total_laps) || parseInt(this.attr('lap_count', 'total_laps')) || Math.max(lapNow, 1);
    const store = sessionStore(`stints:${okState(ses) ? ses.state : ''}:${(ses && ses.attributes && ses.attributes.session_key) || ''}`);
    const all = store.data.s || (store.data.s = {});
    let changed = false;
    list.forEach(d => {
      const rn = String(d.racing_number), t = tyres[rn];
      if (!t || !t.compound) return;
      const c = String(t.compound).toUpperCase();
      const from = Math.max(0, (d.completed_laps || 0) - (t.stint_laps || 0));
      let st = all[rn];
      if (!st) {
        // first time seen: rebuild what came before from start compound + pit stop laps
        st = [];
        const stopLaps = ((cars[rn] || {}).stops || []).map(s => s.lap).filter(x => x != null && x < from).sort((x, y) => x - y);
        if (from > 0) {
          st.push({ c: startC[rn] ? String(startC[rn]).toUpperCase() : null, from: 0 });
          stopLaps.forEach(l => { if (l > 0) st.push({ c: null, from: l }); });
        }
        st.push({ c, from });
        all[rn] = st; changed = true;
        return;
      }
      const lastS = st[st.length - 1];
      if (lastS.c !== c || Math.abs(lastS.from - from) > 1) {
        if (lastS.c == null && Math.abs(lastS.from - from) <= 1) lastS.c = c; else st.push({ c, from });
        changed = true;
      }
    });
    if (changed) store.save(store.data);
    const rows = list.slice().sort((a, b) => (parseInt(a.current_position) || 99) - (parseInt(b.current_position) || 99));
    const body = rows.map(d => {
      const rn = String(d.racing_number), st = all[rn] || [];
      const end = d.completed_laps || lapNow;
      const segs = st.map((s, i) => {
        const to = i + 1 < st.length ? st[i + 1].from : end;
        const w = Math.max(0, (to - s.from) / total * 100);
        if (w <= 0) return '';
        const col = s.c ? (COMPOUND_COLOR[s.c] || '#888') : null;
        const letter = s.c ? (s.c === 'INTERMEDIATE' ? 'I' : s.c.charAt(0)) : '?';
        return `<div class="${col ? '' : 'unk'}" style="width:${w}%;${col ? `background:${col}` : ''}" title="${esc(s.c || 'Unknown')} · laps ${s.from + 1}–${to}">${w > 7 ? `${letter}${to - s.from}` : (w > 2.5 ? letter : '')}</div>`;
      }).join('');
      return `<div style="display:flex;align-items:center;gap:8px;padding:4px 0;${d.retired || d.stopped ? 'opacity:.45' : ''}">
        <span class="pos" style="width:18px;text-align:right;color:var(--f1-faint);font-weight:700;font-size:12px">${esc(d.current_position || '')}</span>
        <span class="stripe" style="height:14px;background:${esc(d.team_color || 'var(--f1-faint)')}"></span>
        ${this.tlaHtml(d.tla, 'width:34px;font-size:12px')}
        <div class="stint">${segs}</div></div>`;
    }).join('');
    return `${this.head(title, `Lap ${lapNow} / ${total}`)}<div class="bd">${body}</div>`;
  }
}

// ---------- Team radio ----------
// One line per message; click a line to play it, click again to stop.
// Filter next to the title: All, a team, or a driver of that team.
// Team abbreviation made from the team name itself, so it follows any name change:
// one word → first three letters (Mercedes → MER), several words → initials (Red Bull Racing → RBR).
// Filler words (F1, Team, Formula, One) are skipped. If two teams end up the same, letters are added.
function teamShorts(names) {
  const base = n => {
    const w = String(n || '').split(/\s+/).filter(x => x && !/^(f1|team|formula|one|scuderia)$/i.test(x));
    if (!w.length) return String(n || '').slice(0, 3).toUpperCase();
    return (w.length === 1 ? w[0].slice(0, 3) : w.map(x => x[0]).join('')).toUpperCase();
  };
  const out = {}, used = {};
  names.forEach(n => {
    let ab = base(n);
    const flat = String(n).replace(/[^A-Za-z]/g, '').toUpperCase();
    for (let i = ab.length; used[ab] && i < flat.length; i++) ab = ab + flat[i];
    used[ab] = true; out[n] = ab;
  });
  return out;
}
class F1TeamRadio extends F1Base {
  watch() { return ['team_radio', 'drivers', 'session']; }
  getCardSize() { return 5; }
  get filter() {
    if (this._filter == null) { try { this._filter = localStorage.getItem('f1dash:radiofilter') || 'all'; } catch (e) { this._filter = 'all'; } }
    return this._filter;
  }
  render() {
    const title = this._config.title || 'Team radio';
    const s = this.st('team_radio');
    const a = (s && s.attributes) || {};
    // teams and their drivers, for the filter
    const teams = {};
    ((this.attr('drivers', 'drivers')) || []).forEach(d => { if (d.team) (teams[d.team] = teams[d.team] || []).push(d.tla); });
    const opts = [['all', 'All']];
    const short = teamShorts(Object.keys(teams).sort());
    Object.keys(teams).sort().forEach(t => {
      opts.push([`t:${t}`, short[t]]);
      teams[t].sort().forEach(tla => opts.push([`d:${tla}`, `  ${tla}`]));
    });
    const f = this.filter;
    const sel = `<select class="sel mini-sel" data-filter="1">${opts.map(([v, l]) => `<option value="${esc(v)}" ${v === f ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    let hist = Array.isArray(a.history) ? a.history.slice() : [];
    if (a.clip_url && !hist.some(h => h.clip_url === a.clip_url)) hist.unshift(a);
    // collect messages in the browser per session (the sensor keeps only the last few); newest link wins
    const ses = this.st('session');
    const store = sessionStore(`radio:${(ses && ses.attributes && ses.attributes.session_key) || (okState(ses) ? ses.state : '')}`);
    const kept = store.data.r || (store.data.r = []);
    let added = false;
    hist.forEach(m => {
      if (!m.clip_url) return;
      const k = m.path || m.clip_url;
      const old = kept.find(x => (x.path || x.clip_url) === k);
      const rec = { utc: m.utc, path: m.path, clip_url: m.clip_url, driver_tla: m.driver_tla, racing_number: m.racing_number, team_name: m.team_name, team_color: m.team_color };
      if (!old) { kept.push(rec); added = true; } else if (old.clip_url !== m.clip_url) { Object.assign(old, rec); added = true; }
    });
    kept.sort((x, y) => (toDate(y.utc) || 0) - (toDate(x.utc) || 0));
    if (kept.length > 40) kept.length = 40;
    if (added) store.save(store.data);
    hist = kept.slice();
    if (f.startsWith('t:')) hist = hist.filter(m => m.team_name === f.slice(2));
    else if (f.startsWith('d:')) hist = hist.filter(m => m.driver_tla === f.slice(2));
    hist = hist.slice(0, Number(this._config.max || 10));
    const head = this.head(title, sel);
    if (!hist.length) return `${head}<div class="bd"><div class="empty">${f === 'all' ? 'No team radio yet.' : 'No team radio for this selection.'}</div></div>`;
    const body = hist.map(m => {
      const on = this._playing && this._playing === m.clip_url;
      const txt = m.clip_url === a.clip_url && a.transcription_status === 'completed' && a.transcription_text ? a.transcription_text : '';
      return `<div class="radio${on ? ' on' : ''}" data-clip="${esc(m.clip_url || '')}" title="${esc(txt || (m.clip_url ? 'Click to play' : 'No audio'))}">
        <ha-icon icon="${on ? 'mdi:stop-circle' : 'mdi:play-circle'}"></ha-icon>
        <span class="stripe" style="height:14px;background:${esc(m.team_color || 'var(--f1-faint)')}"></span>
        ${m.driver_tla ? this.tlaHtml(m.driver_tla, '', false) : `<span class="tla">${esc(m.racing_number || '–')}</span>`}
        <span class="nm" style="flex:1;min-width:0;white-space:nowrap">${esc(txt ? `“${txt}”` : (m.team_name || ''))}</span>
        <span class="faint" style="font-size:12px;font-variant-numeric:tabular-nums">${fmtTime(toDate(m.utc))}</span>
        ${on ? '<div class="prog"><div></div></div>' : ''}</div>`;
    }).join('');
    const vis = Number(this._config.visible || 4);
    return `${head}<div class="bd" data-scroll="radio" data-visible="${vis}">${body}</div>`;
  }
  _onChange(e) {
    const t = e.composedPath()[0];
    if (!t || !t.dataset || !t.dataset.filter) return;
    this._filter = t.value;
    try { localStorage.setItem('f1dash:radiofilter', t.value); } catch (err) { /* no storage */ }
    this._key = null; this._update();
  }
  _onClick(e) {
    if (e.composedPath().some(el => el.tagName === 'SELECT')) return;
    const row = e.composedPath().find(el => el.dataset && el.dataset.clip !== undefined);
    if (!row || !row.dataset.clip) return;
    const url = row.dataset.clip;
    const stop = () => { if (this._audio) { this._audio.pause(); this._audio = null; } this._playing = null; this._key = null; this._update(); };
    if (this._playing === url) { stop(); return; }
    if (this._audio) this._audio.pause();
    this._playing = url;
    const au = this._audio = new Audio(url);
    au.addEventListener('timeupdate', () => {
      const bar = this.shadowRoot && this.shadowRoot.querySelector('.radio.on .prog > div');
      if (bar && au.duration) bar.style.width = `${Math.min(100, au.currentTime / au.duration * 100)}%`;
    });
    au.addEventListener('ended', stop);
    au.play().catch(stop);
    this._key = null; this._update();
  }
  disconnectedCallback() { super.disconnectedCallback(); if (this._audio) { this._audio.pause(); this._audio = null; this._playing = null; } }
}


// ---------- Free Practice timing ----------
// Sorted on best lap. Gap = to the fastest lap, Int = to the car ahead (both from best laps).
// Sectors show the driver's current lap like the race standings: each sector keeps its last value,
// the sector he is driving now is empty. In the pit lane the sector cells show PIT.
const PRSEC = {};
class F1Practice extends F1Base {
  watch() { return ['positions', 'tyres', 'session', 'time_remaining']; }
  getCardSize() { return 12; }
  render() {
    const ps = this.st('positions'), ses = this.st('session'), tr = this.st('time_remaining');
    const title = this._config.title || (okState(ses) ? ses.state : 'Practice');
    const extra = okState(tr) ? `${esc(tr.state)} left` : '';
    const list = (ps && ps.attributes && ps.attributes.drivers) || [];
    if (!list.length) return `${this.head(title, extra)}<div class="bd"><div class="empty">No timing data available.</div></div>`;
    const tyres = {}; ((this.attr('tyres', 'drivers')) || []).forEach(t => { tyres[String(t.racing_number)] = t; });
    const sesKey = `${okState(ses) ? ses.state : ''}|${(ses && ses.attributes && ses.attributes.session_key) || ''}`;
    const best = d => d.best_lap_time_secs || lapSecs(d.best_lap_time);
    const pos = d => parseInt(d.current_position) || 99;
    const rows = list.slice().sort((x, y) => {
      const a = best(x), b = best(y);
      if (a != null && b != null) return a - b;
      if (a != null) return -1;
      if (b != null) return 1;
      return pos(x) - pos(y);
    });
    const fastest = best(rows[0]);
    const fastSec = [1, 2, 3].map(n => Math.min(...rows.map(x => x[`sector_${n}_overall_fastest`] && x[`sector_${n}`] != null ? Number(x[`sector_${n}`]) : Infinity)));
    let prev = null;
    const body = rows.map((d, i) => {
      const rn = String(d.racing_number);
      const out = d.retired || d.stopped || d.status === 'out';
      const b = best(d);
      const gap = b == null ? '–' : (i === 0 ? '' : `+${(b - fastest).toFixed(3)}`);
      const intv = b == null || prev == null || i === 0 ? '' : `+${(b - prev).toFixed(3)}`;
      if (b != null) prev = b;
      // sectors of the current lap, held per driver
      const hk = `${sesKey}|${rn}`;
      const held = PRSEC[hk] || (PRSEC[hk] = [{}, {}, {}]);
      const inPit = d.in_pit || d.status === 'pit_in' || d.pit_out || d.status === 'pit_out';
      if (inPit) PRSEC[hk] = [{}, {}, {}];
      else [1, 2, 3].forEach((n, k) => { const v = d[`sector_${n}`]; if (v != null) held[k] = { v, lap: d[`sector_${n}_lap`], o: d[`sector_${n}_overall_fastest`], p: d[`sector_${n}_personal_fastest`] }; });
      const h = PRSEC[hk];
      let lastN = d.last_completed_sector && d.last_completed_sector.number;
      if (!lastN) {
        let top = -1;
        h.forEach((x, k) => { if (x.v != null) { const key = (Number(x.lap) || 0) * 3 + k; if (key > top) { top = key; lastN = k + 1; } } });
      }
      const nowIn = lastN ? (lastN % 3) + 1 : null;
      let secCells;
      if (out) secCells = '<td class="faint" colspan="3" style="text-align:center">Out</td>';
      else if (inPit) secCells = `<td colspan="3" style="text-align:center"><span class="chip blue mini">${d.pit_out || d.status === 'pit_out' ? 'Pit out' : 'Pit'}</span></td>`;
      else secCells = h.map((x, k) => {
        if (x.v == null || k + 1 === nowIn) return '<td class="r faint"></td>';
        const cls = x.o && Number(x.v) === fastSec[k] ? 'purple' : (x.o || x.p ? 'green' : 'yellow');
        return `<td class="r ${cls}">${Number(x.v).toFixed(3)}</td>`;
      }).join('');
      const ls = d.last_lap_status || {};
      const last = ls.time || (d.laps || {})[String(d.completed_laps || 0)] || null;
      const lastCls = ls.overall_fastest ? 'purple' : (ls.personal_fastest ? 'green' : '');
      const t = tyres[rn];
      const tyre = t && t.compound ? `<span class="tyr">${tyreHtml(t.compound, t.compound_color, '')}<span class="age">${t.stint_laps != null ? esc(t.stint_laps) : ''}</span></span>` : '';
      return `<tr class="${out ? 'out' : ''}">
        <td class="pos">${i + 1}</td>
        <td>${this.drvCell(d.tla, null, d.team_color)}</td>
        <td class="r ${i === 0 && b != null ? 'purple' : ''}">${esc(d.best_lap_time || '–')}</td>
        <td class="r mut">${gap}</td>
        <td class="r">${intv}</td>
        <td class="r mut">${esc(d.completed_laps != null ? d.completed_laps : '–')}</td>
        ${secCells}
        <td class="r ${lastCls}">${esc(last || '–')}</td>
        <td class="r">${tyre}</td>
      </tr>`;
    }).join('');
    return `${this.head(title, extra)}<div class="bd scroll"><table class="rt">
      <tr><th class="r">P</th><th>Driver</th><th class="r">Best</th><th class="r">Gap</th><th class="r">Int</th><th class="r">Laps</th>
        <th class="r">S1</th><th class="r">S2</th><th class="r">S3</th><th class="r">Last</th><th class="r">Tyre</th></tr>${body}</table></div>`;
  }
}

// ---------- register ----------
const CARDS = [
  ['f1-dash-banner', F1Banner, 'F1 flag banner'],
  ['f1-dash-session', F1Session, 'F1 live session'],
  ['f1-dash-timing', F1Timing, 'F1 lap times / results'],
  ['f1-dash-qualifying', F1Qualifying, 'F1 qualifying timing'],
  ['f1-dash-conditions', F1Conditions, 'F1 track conditions'],
  ['f1-dash-next-race', F1NextRace, 'F1 upcoming Grand Prix'],
  ['f1-dash-calendar', F1Calendar, 'F1 season calendar'],
  ['f1-dash-grid', F1Grid, 'F1 qualifying results'],
  ['f1-dash-results', F1Results, 'F1 race / sprint results'],
  ['f1-dash-race-control', F1RaceControl, 'F1 race control'],
  ['f1-dash-investigations', F1Investigations, 'F1 investigations & penalties'],
  ['f1-dash-pitstops', F1Pitstops, 'F1 pit stops & tyres'],
  ['f1-dash-tyres', F1Tyres, 'F1 tyres'],
  ['f1-dash-tyre-stats', F1TyreStats, 'F1 tyre statistics'],
  ['f1-dash-standings', F1Standings, 'F1 standings'],
  ['f1-dash-calibration', F1Calibration, 'F1 time calibration'],
  ['f1-dash-replay', F1Replay, 'F1 replay controls'],
  ['f1-dash-race-header', F1RaceHeader, 'F1 race header'],
  ['f1-dash-quali-header', F1QualiHeader, 'F1 qualifying header'],
  ['f1-dash-race-tower', F1RaceTower, 'F1 race standings'],
  ['f1-dash-strategy', F1Strategy, 'F1 tyre strategy'],
  ['f1-dash-team-radio', F1TeamRadio, 'F1 team radio'],
  ['f1-dash-practice', F1Practice, 'F1 practice timing'],
];
window.customCards = window.customCards || [];
CARDS.forEach(([tag, cls, name]) => {
  if (!customElements.get(tag)) customElements.define(tag, cls);
  window.customCards.push({ type: tag, name, description: 'F1 dashboard card' });
});
