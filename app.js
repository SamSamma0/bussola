'use strict';

/* Bussola — cruscotto local-first per lo studio.
   Nessun backend, nessun account: i dati vivono in localStorage. */

const STORAGE_KEY = 'bussola.v1';
const VERSION = 1;

const VIEW_TITLES = {
  dashboard: 'Oggi',
  portfolio: 'Portfolio',
  ideas: 'Idee',
  compliance: 'Scadenze',
  review: 'Rito',
  decisions: 'Decisioni',
  risks: 'Rischi',
  settings: 'Impostazioni',
  more: 'Altro'
};

const STAGES = ['idea', 'validation', 'build', 'launch', 'growth', 'maintain', 'kill'];
const STAGE_LABELS = {
  idea: 'Idea',
  validation: 'Validazione',
  build: 'Build',
  launch: 'Soft launch',
  growth: 'Growth',
  maintain: 'Maintain',
  kill: 'Kill'
};
const STAGE_BADGE = {
  idea: 'idea',
  validation: 'validation',
  build: 'build',
  launch: 'launch',
  growth: 'growth',
  maintain: 'maintain',
  kill: 'kill'
};

const COMPLIANCE_STATUS = {
  todo: 'Da fare',
  in_progress: 'In corso',
  done: 'Fatto'
};
const COMPLIANCE_CATEGORIES = ['Fisco', 'Legale', 'Store', 'Marchio', 'Backup', 'Prodotto', 'Altro'];
const RECURRENCE_LABELS = {
  none: 'Una tantum',
  weekly: 'Settimanale',
  monthly: 'Mensile',
  quarterly: 'Trimestrale',
  yearly: 'Annuale'
};

const DECISION_STATUS = {
  proposed: 'In attesa',
  confirmed: 'Decisa',
  archived: 'Archiviata'
};
const DECISION_BADGE = {
  proposed: 'todo',
  confirmed: 'launch',
  archived: 'na'
};

const IDEA_DECISIONS = {
  backlog: 'Backlog',
  validare: 'Da validare',
  promossa: 'Promossa',
  scartata: 'Scartata'
};
const IDEA_BADGE = {
  backlog: 'idea',
  validare: 'validation',
  promossa: 'launch',
  scartata: 'kill'
};

const RISK_STATUS = {
  open: 'Aperto',
  mitigated: 'Mitigato',
  accepted: 'Accettato'
};

const SCORE_DEFS = [
  { key: 'demand', label: 'Domanda esistente', short: 'Domanda', hint: 'Ricerche, community, competitor con recensioni.' },
  { key: 'differentiation', label: 'Differenziazione reale', short: 'Differenziazione', hint: 'Perché dovrebbero scegliere te.' },
  { key: 'mvp', label: 'Tempo di MVP', short: 'MVP', hint: '5 = costruibile in una settimana.' },
  { key: 'monetization', label: 'Potenziale di monetizzazione', short: 'Monetizzazione', hint: '5 = pagano volentieri.' },
  { key: 'legal', label: 'Rischio legale basso', short: 'Rischio legale', hint: '5 = nessun rischio, 1 = alto.' },
  { key: 'channel', label: 'Canale che controlli', short: 'Canale', hint: '5 = sai già dove trovare i primi 1.000.' }
];

const REVIEW_STEPS = [
  { title: 'Numeri', desc: 'Utenti, D7, D30, ricavi.' },
  { title: 'Portfolio', desc: 'Una decisione per app.' },
  { title: 'Scadenze', desc: 'Compliance e backup.' },
  { title: 'Rischi', desc: 'Cosa può fermarti.' },
  { title: 'Top 3', desc: 'La prossima settimana.' }
];

/* ------------------------------------------------------------------ icone */

const svg = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const ICONS = {
  grid: svg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  layers: svg('<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>'),
  bulb: svg('<path d="M9 18h6"/><path d="M10 22h4"/><path d="M8.5 14.5A6 6 0 1 1 15.5 14.5c-.7.6-1 1.3-1 2.5h-5c0-1.2-.3-1.9-1-2.5Z"/>'),
  shield: svg('<path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>'),
  refresh: svg('<path d="M20 11a8 8 0 0 0-14.7-3L3 11"/><path d="M3 5v6h6"/><path d="M4 13a8 8 0 0 0 14.7 3L21 13"/><path d="M21 19v-6h-6"/>'),
  branch: svg('<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="7" r="2"/><path d="M6 7v10"/><path d="M18 9c0 4-4 4-8 5"/>'),
  alert: svg('<path d="M10.3 3.9 2.2 18a2 2 0 0 0 1.7 3h16.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>'),
  sliders: svg('<path d="M4 6h7"/><path d="M15 6h5"/><circle cx="13" cy="6" r="2"/><path d="M4 12h3"/><path d="M11 12h9"/><circle cx="9" cy="12" r="2"/><path d="M4 18h9"/><path d="M17 18h3"/><circle cx="15" cy="18" r="2"/>'),
  more: svg('<circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"/>'),
  moon: svg('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m4.9 19.1 1.4-1.4"/><path d="m17.7 6.3 1.4-1.4"/>'),
  x: svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
  plus: svg('<path d="M12 5v14"/><path d="M5 12h14"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'),
  edit: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
  trash: svg('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v5"/><path d="M14 11v5"/>'),
  check: svg('<path d="m5 12 4 4L19 6"/>'),
  arrowRight: svg('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>'),
  download: svg('<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>'),
  upload: svg('<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M4 3h16"/>'),
  calendar: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M3 11h18"/>'),
  target: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/>'),
  inbox: svg('<path d="M4 4h16v12H4z"/><path d="m4 12 4 4h8l4-4"/><path d="M8 4v6"/><path d="M16 4v6"/>'),
  compass: svg('<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>'),
  sparkle: svg('<path d="M12 3v4"/><path d="M12 17v4"/><path d="M3 12h4"/><path d="M17 12h4"/><path d="m5.6 5.6 2.8 2.8"/><path d="m15.6 15.6 2.8 2.8"/><path d="m18.4 5.6-2.8 2.8"/><path d="m8.4 15.6-2.8 2.8"/>'),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  file: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/>'),
  link: svg('<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7L13 18"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  euro: svg('<path d="M18 7a7 7 0 1 0 0 10"/><path d="M4 10h9"/><path d="M4 14h8"/>'),
  chart: svg('<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>'),
  flag: svg('<path d="M5 22V3"/><path d="M5 4h11l-2 4 2 4H5"/>'),
  external: svg('<path d="M14 3h7v7"/><path d="m10 14 11-11"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>'),
  lock: svg('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
  archive: svg('<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v12h14V8"/><path d="M10 12h4"/>')
};

/* --------------------------------------------------------------- utility */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function asNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function asNullableNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function toISODate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function todayISO() {
  return toISODate(new Date());
}

function parseDate(iso) {
  if (!iso || typeof iso !== 'string') return null;
  const parts = iso.slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return Number.isNaN(d.getTime()) ? null : d;
}

function addDays(iso, days) {
  const d = parseDate(iso) || new Date();
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

function addMonths(iso, months) {
  const d = parseDate(iso) || new Date();
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, lastDay));
  return toISODate(d);
}

function diffDays(iso) {
  const target = parseDate(iso);
  const today = parseDate(todayISO());
  if (!target || !today) return null;
  return Math.round((target - today) / 86400000);
}

function fmtDate(iso, withYear = true) {
  const d = parseDate(iso);
  if (!d) return '—';
  return new Intl.DateTimeFormat('it-IT', {
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {})
  }).format(d);
}

function fmtLongDate(iso) {
  const d = parseDate(iso);
  if (!d) return '—';
  return new Intl.DateTimeFormat('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(d);
}

function weekdayName() {
  const name = new Intl.DateTimeFormat('it-IT', { weekday: 'long' }).format(new Date());
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function fmtNum(value) {
  if (value === null || value === undefined || value === '') return '—';
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return new Intl.NumberFormat('it-IT').format(n);
}

function fmtEuro(value) {
  if (value === null || value === undefined || value === '') return '—';
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
}

function fmtPct(value) {
  if (value === null || value === undefined || value === '') return '—';
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return `${new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 }).format(n)}%`;
}

function initial(name) {
  const text = String(name || '?').trim();
  if (!text) return '?';
  const words = text.split(/\s+/).slice(0, 2);
  return words.map((w) => w.charAt(0)).join('').toUpperCase();
}

function dueLabel(iso) {
  const days = diffDays(iso);
  if (days === null) return 'Senza data';
  if (days < 0) return `Scaduta da ${Math.abs(days)} ${Math.abs(days) === 1 ? 'giorno' : 'giorni'}`;
  if (days === 0) return 'Scade oggi';
  if (days === 1) return 'Scade domani';
  if (days <= 30) return `Tra ${days} giorni`;
  return `Il ${fmtDate(iso)}`;
}

function dueTone(iso) {
  const days = diffDays(iso);
  if (days === null) return '';
  if (days < 0) return 'due-overdue';
  if (days <= 7) return 'due-soon';
  return '';
}

function icon(name, cls = 'nav-ico') {
  return `<span class="${cls}" data-icon="${name}"></span>`;
}

function hydrateIcons(root = document) {
  $$('[data-icon]', root).forEach((el) => {
    const name = el.getAttribute('data-icon');
    if (ICONS[name]) el.innerHTML = ICONS[name];
  });
}

function iconButton(action, id, iconName, label) {
  return `<button class="icon-btn" type="button" data-action="${action}" data-id="${esc(id)}" aria-label="${esc(label)}" title="${esc(label)}">${icon(iconName, '')}</button>`;
}

function badge(text, tone = '') {
  return `<span class="badge ${tone ? `badge-${tone}` : ''}">${esc(text)}</span>`;
}

function stageBadge(stage) {
  return badge(STAGE_LABELS[stage] || stage, STAGE_BADGE[stage] || 'na');
}

function options(values, selected, labels = {}) {
  return values.map((value) => {
    const label = labels[value] || value;
    return `<option value="${esc(value)}"${String(value) === String(selected) ? ' selected' : ''}>${esc(label)}</option>`;
  }).join('');
}

function appOptions(selectedId, emptyLabel = 'Nessuna app') {
  const items = [`<option value="">${esc(emptyLabel)}</option>`];
  state.apps.forEach((app) => {
    items.push(`<option value="${esc(app.id)}"${String(app.id) === String(selectedId) ? ' selected' : ''}>${esc(app.name)}</option>`);
  });
  return items.join('');
}

function emptyBlock(iconName, title, text) {
  return `<div class="empty"><div class="empty-icon">${icon(iconName, '')}</div><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`;
}

/* ------------------------------------------------------------------ stato */

function baseState() {
  return {
    version: VERSION,
    schema: 4,
    createdAt: new Date().toISOString(),
    settings: {
      ownerName: '',
      studioName: 'Il mio studio',
      north: 'Trovare una app con 1.000 utenti attivi e 100 paganti, senza rompere la compliance e senza esaurirmi.',
      focusAppId: null,
      hoursWeek: 8,
      budget90: 50,
      partitaIva: 'later',
      channel: 'pwa',
      theme: 'system',
      top3: [],
      seeded: false,
      introDismissed: false,
      reviewChecklist: { date: todayISO(), steps: [false, false, false, false, false] }
    },
    apps: [],
    ideas: [],
    compliance: [],
    decisions: [],
    risks: [],
    inbox: [],
    reviews: []
  };
}

function seedState() {
  const s = baseState();
  const t = todayISO();

  s.settings.ownerName = 'Marco';
  s.settings.studioName = 'Studio';
  s.settings.hoursWeek = 8;
  s.settings.budget90 = 50;
  s.settings.partitaIva = 'later';
  s.settings.channel = 'pwa';
  s.settings.seeded = true;
  s.settings.focusAppId = 'app_filo';
  s.settings.top3 = [
    { id: 'top_1', text: 'Lanciare Filo e raccogliere i primi 20 feedback reali.', done: false },
    { id: 'top_2', text: 'Fare 5 interviste da 20 minuti: ascolta, non vendere.', done: false },
    { id: 'top_3', text: 'Scrivere le 3 domande per il commercialista, da usare prima del primo incasso.', done: false }
  ];

  s.apps = [
    {
      id: 'app_filo',
      name: 'Filo',
      niche: 'Micro-journaling italiano',
      stage: 'launch',
      score: 28,
      startDate: addDays(t, -14),
      hours: 40,
      cost: 0,
      users: 0,
      d7: null,
      d30: null,
      conversion: null,
      revenue: 0,
      nextAction: 'Lancio pubblico + 20 interviste',
      nextReview: addDays(t, 14),
      killCriterion: 'D30 < 5% dopo 60 giorni',
      notes: 'Flagship del portfolio. PWA local-first, già online. Prima misurare retention e condivisioni, poi valutare Filo Pro.',
      lastMetricUpdate: t
    },
    {
      id: 'app_coppia',
      name: 'Diario di coppia',
      niche: 'Relazioni',
      stage: 'validation',
      score: 26,
      startDate: addDays(t, -7),
      hours: 6,
      cost: 0,
      users: 0,
      d7: null,
      d30: null,
      conversion: null,
      revenue: 0,
      nextAction: 'Landing page + 5 interviste',
      nextReview: addDays(t, 7),
      killCriterion: 'Meno di 20 iscritti in 30 giorni',
      notes: 'App adiacente: stesso pubblico di Filo, ma richiede condivisione a due. Validare prima di costruire.',
      lastMetricUpdate: t
    },
    {
      id: 'app_gratitudine',
      name: 'Micro-gratitudine',
      niche: 'Benessere',
      stage: 'idea',
      score: 24,
      startDate: '',
      hours: 0,
      cost: 0,
      users: 0,
      d7: null,
      d30: null,
      conversion: null,
      revenue: 0,
      nextAction: 'Compilare scorecard e decidere se validare',
      nextReview: addDays(t, 21),
      killCriterion: 'Scorecard < 24/30',
      notes: 'App adiacente: un pensiero al giorno, senza diario lungo. Rischio di confondersi con Filo.',
      lastMetricUpdate: ''
    },
    {
      id: 'app_lettura',
      name: 'Tracker lettura',
      niche: 'Lettura',
      stage: 'idea',
      score: 21,
      startDate: '',
      hours: 0,
      cost: 0,
      users: 0,
      d7: null,
      d30: null,
      conversion: null,
      revenue: 0,
      nextAction: 'Compilare scorecard',
      nextReview: addDays(t, 30),
      killCriterion: 'Scorecard < 24/30',
      notes: 'Esplorativa: una riga per libro letto e un poster annuale. Canale BookTok/Pinterest da verificare.',
      lastMetricUpdate: ''
    }
  ];

  s.ideas = [
    {
      id: 'idea_studenti',
      name: 'Diario studenti',
      niche: 'Studenti',
      problem: 'Chiudere la giornata di studio in una riga, senza un diario lungo.',
      channel: 'TikTok studygram + SEO',
      monetization: 'Pro annuale + template',
      decision: 'backlog',
      scores: { demand: 4, differentiation: 3, mvp: 5, monetization: 3, legal: 5, channel: 4 },
      notes: 'Stesso motore di Filo, pubblico diverso. Da testare con una landing page.',
      createdAt: new Date().toISOString()
    },
    {
      id: 'idea_abitudini',
      name: 'Promemoria abitudini',
      niche: 'Produttività',
      problem: 'Ricordare una micro-abitudine senza un’app di task management.',
      channel: 'Newsletter + Product Hunt',
      monetization: 'Pro annuale',
      decision: 'backlog',
      scores: { demand: 3, differentiation: 2, mvp: 5, monetization: 3, legal: 5, channel: 3 },
      notes: 'Mercato affollato. Serve un angolo molto preciso o non vale la pena.',
      createdAt: new Date().toISOString()
    },
    {
      id: 'idea_cv',
      name: 'Template CV',
      niche: 'Lavoro',
      problem: 'Creare un CV leggibile e aggiornato senza impazzire con Word.',
      channel: 'SEO + LinkedIn',
      monetization: 'Acquisto singolo + template',
      decision: 'backlog',
      scores: { demand: 4, differentiation: 2, mvp: 5, monetization: 3, legal: 5, channel: 4 },
      notes: 'Domanda alta ma concorrenza enorme. Possibile esperimento da 1 settimana.',
      createdAt: new Date().toISOString()
    },
    {
      id: 'idea_spese',
      name: 'Tracker spese minimal',
      niche: 'Finanza personale',
      problem: 'Capire dove vanno i soldi senza collegare il conto o compilare 40 categorie.',
      channel: 'SEO + community FIRE',
      monetization: 'Pro annuale',
      decision: 'backlog',
      scores: { demand: 3, differentiation: 3, mvp: 4, monetization: 4, legal: 4, channel: 2 },
      notes: 'Rischio legale medio se si parla di consulenza finanziaria. Restare su tracking puro.',
      createdAt: new Date().toISOString()
    }
  ];

  s.compliance = [
    {
      id: 'comp_commercialista',
      title: 'Consulenza commercialista prima del primo incasso',
      category: 'Fisco',
      appId: '',
      dueDate: addDays(t, 60),
      status: 'todo',
      recurrence: 'none',
      notes: 'Non serve aprire la P.IVA ora. Farsi simulare tre scenari (0 €, 5.000 €/anno, 30.000 €/anno). La consulenza si paga con i primi ricavi, non col budget dei test.',
      completedAt: ''
    },
    {
      id: 'comp_privacy',
      title: 'Privacy policy + termini per Filo',
      category: 'Legale',
      appId: 'app_filo',
      dueDate: addDays(t, 14),
      status: 'todo',
      recurrence: 'none',
      notes: 'Anche se local-first: servono URL privacy e supporto funzionanti.',
      completedAt: ''
    },
    {
      id: 'comp_url',
      title: 'URL supporto + URL privacy online',
      category: 'Store',
      appId: 'app_filo',
      dueDate: addDays(t, 14),
      status: 'todo',
      recurrence: 'none',
      notes: 'Richiesti dagli store e dalle directory. Devono rispondere davvero.',
      completedAt: ''
    },
    {
      id: 'comp_marchio',
      title: 'Verifica nome e marchio “Filo”',
      category: 'Marchio',
      appId: 'app_filo',
      dueDate: addDays(t, 28),
      status: 'todo',
      recurrence: 'none',
      notes: 'Prima verifica gratuita su EUIPO, domini, store e social. Il deposito si valuta solo dopo i ricavi.',
      completedAt: ''
    },
    {
      id: 'comp_backup',
      title: 'Backup dati e codice',
      category: 'Backup',
      appId: '',
      dueDate: addDays(t, 3),
      status: 'todo',
      recurrence: 'weekly',
      notes: 'Export JSON di Bussola + commit Git. Il backup non è una cosa che si fa “quando c’è tempo”.',
      completedAt: ''
    },
    {
      id: 'comp_tax',
      title: 'Compilare dati fiscali Apple/Google',
      category: 'Store',
      appId: '',
      dueDate: addDays(t, 45),
      status: 'todo',
      recurrence: 'none',
      notes: 'W-8BEN e dati fiscali. Da fare solo se si pubblica sugli store.',
      completedAt: ''
    },
    {
      id: 'comp_a11y',
      title: 'Revisione accessibilità di Filo',
      category: 'Prodotto',
      appId: 'app_filo',
      dueDate: addDays(t, 21),
      status: 'todo',
      recurrence: 'quarterly',
      notes: 'Mantenere Lighthouse 100 e testare tastiera, contrasto e focus.',
      completedAt: ''
    },
    {
      id: 'comp_deploy',
      title: 'Setup repository e deploy Filo',
      category: 'Prodotto',
      appId: 'app_filo',
      dueDate: addDays(t, -2),
      status: 'done',
      recurrence: 'none',
      notes: 'GitHub Pages attivo, service worker verificato.',
      completedAt: addDays(t, -2)
    }
  ];

  s.decisions = [
    {
      id: 'dec_piva',
      title: 'Apro partita IVA ora o dopo i primi ricavi?',
      date: t,
      status: 'confirmed',
      context: 'L’attività può diventare continuativa prima dei ricavi. La risposta cambia costi, fatturazione e rischio fiscale.',
      options: 'Ora / dopo la validazione / SRL',
      choice: 'Dopo i primi ricavi',
      rationale: 'Prima validare domanda e retention. La consulenza dal commercialista si fa appena arriva il primo incasso, non prima.',
      reviewDate: addDays(t, 90),
      notes: 'Soglia chiara: al primo pagamento incassato, fermarsi e parlare col commercialista.'
    },
    {
      id: 'dec_piattaforma',
      title: 'Punto su web/PWA o app store?',
      date: t,
      status: 'confirmed',
      context: 'La rete di esperimenti è più economica sul web. Gli store servono dopo che la retention è dimostrata.',
      options: 'PWA first / store first / entrambi',
      choice: 'PWA first',
      rationale: 'Costo zero, deploy immediato, nessuna commissione. Store solo dopo 100 utenti reali e retention dimostrata.',
      reviewDate: addDays(t, 90),
      notes: 'Rivedere solo se una delle app supera la soglia di retention.'
    },
    {
      id: 'dec_budget',
      title: 'Qual è il budget dei prossimi 90 giorni?',
      date: t,
      status: 'confirmed',
      context: 'Senza un budget scritto, ogni spesa sembra piccola e il totale sfugge.',
      options: '0 € / 50 € / 500 € / altro',
      choice: '50 € totali, tutto incluso',
      rationale: 'Vincolo esplicito: niente spese oltre i 50 € finché non arrivano ricavi. Hosting e deploy restano gratuiti.',
      reviewDate: addDays(t, 90),
      notes: 'Il tempo è il costo principale: 8 ore a settimana. Il cash copre solo dominio ed eventuali test.'
    },
    {
      id: 'dec_seconda',
      title: 'Quale seconda app valido?',
      date: t,
      status: 'proposed',
      context: 'Serve una app adiacente a Filo, non un nuovo mondo da imparare.',
      options: 'Diario di coppia / Micro-gratitudine / Diario studenti / altro',
      choice: '',
      rationale: '',
      reviewDate: addDays(t, 30),
      notes: 'Decidere con la scorecard, non con l’entusiasmo del momento.'
    }
  ];

  s.risks = [
    {
      id: 'risk_canale',
      title: 'Nessun canale di acquisizione organico funziona',
      probability: 4,
      impact: 5,
      status: 'open',
      appId: 'app_filo',
      mitigation: '20 interviste, 3 canali testati, contenuti per 30 giorni. Kill criteria scritti prima.',
      notes: 'È il rischio numero uno. Costruire non è il collo di bottiglia.'
    },
    {
      id: 'risk_store',
      title: 'Apple blocca l’account per spam o minimum functionality',
      probability: 2,
      impact: 5,
      status: 'open',
      appId: '',
      mitigation: 'PWA first. Massimo una app in build. Niente cloni o app duplicate.',
      notes: 'Un account bloccato può far sparire tutto il portfolio.'
    },
    {
      id: 'risk_fisco',
      title: 'Rischio fiscale per attività continuativa senza P.IVA',
      probability: 3,
      impact: 4,
      status: 'open',
      appId: '',
      mitigation: 'Consulenza commercialista prima di incassare. Conto dedicato e fatturazione chiara.',
      notes: 'Non usare la prestazione occasionale per un business continuativo.'
    },
    {
      id: 'risk_dati',
      title: 'Perdita dei dati locali di Bussola',
      probability: 3,
      impact: 3,
      status: 'open',
      appId: '',
      mitigation: 'Export JSON ogni venerdì + backup su cloud. Il localStorage non è un backup.',
      notes: 'Il backup è una scadenza ricorrente dentro Bussola.'
    },
    {
      id: 'risk_burnout',
      title: 'Troppe app in parallelo e burnout',
      probability: 3,
      impact: 4,
      status: 'open',
      appId: '',
      mitigation: '8 ore a settimana, WIP limit: 1 app in build, 2 in validazione. Una cosa ferma ogni mese.',
      notes: 'Con 8 ore a settimana il portfolio deve ridurre il carico mentale, non aumentarlo.'
    },
    {
      id: 'risk_privacy',
      title: 'Recensioni negative per privacy o tracking',
      probability: 1,
      impact: 3,
      status: 'open',
      appId: 'app_filo',
      mitigation: 'Niente ads, niente tracking di default, privacy policy chiara.',
      notes: 'Local-first è un vantaggio competitivo: dirlo chiaramente.'
    }
  ];

  return s;
}

function emptyState() {
  const s = baseState();
  s.settings.seeded = false;
  s.settings.introDismissed = true;
  s.settings.top3 = [];
  return s;
}

function normalizeApp(raw) {
  const app = raw && typeof raw === 'object' ? raw : {};
  return {
    id: String(app.id || uid('app')),
    name: String(app.name || 'Senza nome'),
    niche: String(app.niche || ''),
    stage: STAGES.includes(app.stage) ? app.stage : 'idea',
    score: asNullableNumber(app.score),
    startDate: app.startDate ? String(app.startDate).slice(0, 10) : '',
    hours: asNumber(app.hours, 0),
    cost: asNumber(app.cost, 0),
    users: asNumber(app.users, 0),
    d7: asNullableNumber(app.d7),
    d30: asNullableNumber(app.d30),
    conversion: asNullableNumber(app.conversion),
    revenue: asNumber(app.revenue, 0),
    nextAction: String(app.nextAction || ''),
    nextReview: app.nextReview ? String(app.nextReview).slice(0, 10) : '',
    killCriterion: String(app.killCriterion || ''),
    notes: String(app.notes || ''),
    lastMetricUpdate: app.lastMetricUpdate ? String(app.lastMetricUpdate).slice(0, 10) : ''
  };
}

function normalizeIdea(raw) {
  const idea = raw && typeof raw === 'object' ? raw : {};
  const scores = {};
  SCORE_DEFS.forEach((def) => {
    scores[def.key] = clamp(asNumber(idea.scores && idea.scores[def.key], 3), 1, 5);
  });
  return {
    id: String(idea.id || uid('idea')),
    name: String(idea.name || 'Senza nome'),
    niche: String(idea.niche || ''),
    problem: String(idea.problem || ''),
    channel: String(idea.channel || ''),
    monetization: String(idea.monetization || ''),
    decision: Object.prototype.hasOwnProperty.call(IDEA_DECISIONS, idea.decision) ? idea.decision : 'backlog',
    scores,
    notes: String(idea.notes || ''),
    createdAt: idea.createdAt || new Date().toISOString()
  };
}

function normalizeCompliance(raw) {
  const item = raw && typeof raw === 'object' ? raw : {};
  return {
    id: String(item.id || uid('comp')),
    title: String(item.title || 'Scadenza senza titolo'),
    category: COMPLIANCE_CATEGORIES.includes(item.category) ? item.category : 'Altro',
    appId: String(item.appId || ''),
    dueDate: item.dueDate ? String(item.dueDate).slice(0, 10) : '',
    status: Object.prototype.hasOwnProperty.call(COMPLIANCE_STATUS, item.status) ? item.status : 'todo',
    recurrence: Object.prototype.hasOwnProperty.call(RECURRENCE_LABELS, item.recurrence) ? item.recurrence : 'none',
    notes: String(item.notes || ''),
    completedAt: item.completedAt ? String(item.completedAt).slice(0, 10) : ''
  };
}

function normalizeDecision(raw) {
  const item = raw && typeof raw === 'object' ? raw : {};
  return {
    id: String(item.id || uid('dec')),
    title: String(item.title || 'Decisione senza titolo'),
    date: item.date ? String(item.date).slice(0, 10) : todayISO(),
    status: Object.prototype.hasOwnProperty.call(DECISION_STATUS, item.status) ? item.status : 'proposed',
    context: String(item.context || ''),
    options: String(item.options || ''),
    choice: String(item.choice || ''),
    rationale: String(item.rationale || ''),
    reviewDate: item.reviewDate ? String(item.reviewDate).slice(0, 10) : '',
    notes: String(item.notes || '')
  };
}

function normalizeRisk(raw) {
  const item = raw && typeof raw === 'object' ? raw : {};
  return {
    id: String(item.id || uid('risk')),
    title: String(item.title || 'Rischio senza titolo'),
    probability: clamp(Math.round(asNumber(item.probability, 3)), 1, 5),
    impact: clamp(Math.round(asNumber(item.impact, 3)), 1, 5),
    status: Object.prototype.hasOwnProperty.call(RISK_STATUS, item.status) ? item.status : 'open',
    appId: String(item.appId || ''),
    mitigation: String(item.mitigation || ''),
    notes: String(item.notes || '')
  };
}

function normalizeState(raw) {
  const base = baseState();
  const source = raw && typeof raw === 'object' ? raw : {};
  const settings = { ...base.settings, ...(source.settings && typeof source.settings === 'object' ? source.settings : {}) };

  settings.top3 = Array.isArray(settings.top3)
    ? settings.top3
        .filter((item) => item && String(item.text || '').trim())
        .slice(0, 3)
        .map((item) => ({
          id: String(item.id || uid('top')),
          text: String(item.text).trim(),
          done: Boolean(item.done)
        }))
    : [];

  if (!settings.reviewChecklist || settings.reviewChecklist.date !== todayISO() || !Array.isArray(settings.reviewChecklist.steps)) {
    settings.reviewChecklist = { date: todayISO(), steps: [false, false, false, false, false] };
  } else {
    settings.reviewChecklist.steps = REVIEW_STEPS.map((_, i) => Boolean(settings.reviewChecklist.steps[i]));
  }

  const stateOut = {
    ...base,
    ...source,
    version: VERSION,
    schema: 4,
    settings,
    apps: Array.isArray(source.apps) ? source.apps.map(normalizeApp) : [],
    ideas: Array.isArray(source.ideas) ? source.ideas.map(normalizeIdea) : [],
    compliance: Array.isArray(source.compliance) ? source.compliance.map(normalizeCompliance) : [],
    decisions: Array.isArray(source.decisions) ? source.decisions.map(normalizeDecision) : [],
    risks: Array.isArray(source.risks) ? source.risks.map(normalizeRisk) : [],
    inbox: Array.isArray(source.inbox)
      ? source.inbox.filter((item) => item && String(item.text || '').trim()).map((item) => ({
          id: String(item.id || uid('inbox')),
          text: String(item.text).trim(),
          createdAt: item.createdAt || new Date().toISOString()
        }))
      : [],
    reviews: Array.isArray(source.reviews) ? source.reviews.filter((r) => r && typeof r === 'object').slice(0, 104) : []
  };

  // Migrazione una tantum: risposte di setup (8h/settimana, 50 € totali, P.IVA dopo i ricavi).
  // Tocca solo i valori rimasti ai vecchi default, quindi non sovrascrive scelte già fatte.
  if (Number(source.schema || 1) < 2) {
    if (settings.hoursWeek === 20) settings.hoursWeek = 8;
    if (settings.budget90 === 1500) settings.budget90 = 50;

    const topMigration = {
      'Fare 10 interviste da 20 minuti: ascolta, non vendere.': 'Fare 5 interviste da 20 minuti: ascolta, non vendere.',
      'Prenotare la consulenza dal commercialista su P.IVA e store.': 'Scrivere le 3 domande per il commercialista, da usare prima del primo incasso.'
    };
    settings.top3 = settings.top3.map((item) => ({ ...item, text: topMigration[item.text] || item.text }));

    const decisionUpdates = {
      dec_piva: {
        choice: 'Dopo i primi ricavi',
        rationale: 'Prima validare domanda e retention. La consulenza dal commercialista si fa appena arriva il primo incasso, non prima.',
        notes: 'Soglia chiara: al primo pagamento incassato, fermarsi e parlare col commercialista.'
      },
      dec_piattaforma: {
        choice: 'PWA first',
        rationale: 'Costo zero, deploy immediato, nessuna commissione. Store solo dopo 100 utenti reali e retention dimostrata.',
        notes: 'Rivedere solo se una delle app supera la soglia di retention.'
      },
      dec_budget: {
        choice: '50 € totali, tutto incluso',
        rationale: 'Vincolo esplicito: niente spese oltre i 50 € finché non arrivano ricavi. Hosting e deploy restano gratuiti.',
        notes: 'Il tempo è il costo principale: 8 ore a settimana. Il cash copre solo dominio ed eventuali test.'
      }
    };

    stateOut.decisions.forEach((decision) => {
      const update = decisionUpdates[decision.id];
      if (!update || decision.status !== 'proposed' || decision.choice) return;
      Object.assign(decision, update, { status: 'confirmed', reviewDate: addDays(todayISO(), 90) });
    });

    const commercialista = stateOut.compliance.find((item) => item.id === 'comp_commercialista');
    if (commercialista && commercialista.status !== 'done' && commercialista.title.startsWith('Consulenza commercialista: P.IVA')) {
      commercialista.title = 'Consulenza commercialista prima del primo incasso';
      commercialista.dueDate = addDays(todayISO(), 60);
      commercialista.notes = 'Non serve aprire la P.IVA ora. Farsi simulare tre scenari (0 €, 5.000 €/anno, 30.000 €/anno). La consulenza si paga con i primi ricavi, non col budget dei test.';
    }
  }

  if (Number(source.schema || 1) < 3) {
    const commercialista = stateOut.compliance.find((item) => item.id === 'comp_commercialista');
    if (commercialista && commercialista.notes.includes('entro il budget di 50 €')) {
      commercialista.notes = 'Non serve aprire la P.IVA ora. Farsi simulare tre scenari (0 €, 5.000 €/anno, 30.000 €/anno). La consulenza si paga con i primi ricavi, non col budget dei test.';
    }
  }

  if (Number(source.schema || 1) < 4) {
    const choices = {
      dec_piva: 'Dopo i primi ricavi',
      dec_piattaforma: 'PWA first',
      dec_budget: '50 € totali, tutto incluso'
    };
    stateOut.decisions.forEach((decision) => {
      if (decision.status === 'proposed' && choices[decision.id] && decision.choice === choices[decision.id]) {
        decision.status = 'confirmed';
      }
    });
  }

  return stateOut;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return seedState();
    return normalizeState(parsed);
  } catch (error) {
    console.warn('Bussola: impossibile leggere i dati locali.', error);
    return seedState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('Bussola: salvataggio fallito.', error);
    toast('Spazio locale esaurito. Esporta un backup e libera spazio.');
  }
}

function storageInfo() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || '';
    const bytes = new Blob([raw]).size;
    return { bytes, kb: Math.max(1, Math.round(bytes / 1024)) };
  } catch {
    return { bytes: 0, kb: 0 };
  }
}

/* --------------------------------------------------------------- selettori */

function getApp(id) {
  return state.apps.find((app) => app.id === id) || null;
}

function getIdea(id) {
  return state.ideas.find((idea) => idea.id === id) || null;
}

function getCompliance(id) {
  return state.compliance.find((item) => item.id === id) || null;
}

function getDecision(id) {
  return state.decisions.find((item) => item.id === id) || null;
}

function getRisk(id) {
  return state.risks.find((item) => item.id === id) || null;
}

function activeApps() {
  return state.apps.filter((app) => app.stage !== 'kill');
}

function getFocusApp() {
  const byId = state.apps.find((app) => app.id === state.settings.focusAppId);
  if (byId) return byId;
  return activeApps().find((app) => ['build', 'launch', 'growth', 'validation', 'maintain'].includes(app.stage)) || state.apps[0] || null;
}

function openComplianceItems() {
  return state.compliance.filter((item) => item.status !== 'done');
}

function overdueComplianceItems() {
  return openComplianceItems().filter((item) => {
    const days = diffDays(item.dueDate);
    return days !== null && days < 0;
  });
}

function scoreTotal(idea) {
  return SCORE_DEFS.reduce((sum, def) => sum + clamp(asNumber(idea.scores && idea.scores[def.key], 0), 1, 5), 0);
}

function riskScore(risk) {
  return clamp(asNumber(risk.probability, 1), 1, 5) * clamp(asNumber(risk.impact, 1), 1, 5);
}

function riskTone(risk) {
  const score = riskScore(risk);
  if (score >= 15) return 'high';
  if (score >= 8) return 'mid';
  return 'low';
}

function nextReviewISO() {
  const last = state.reviews[0];
  if (last && last.date) {
    const next = addDays(last.date, 7);
    if ((diffDays(next) ?? 0) >= 0) return next;
  }
  const now = new Date();
  const day = now.getDay();
  const add = (5 - day + 7) % 7;
  return addDays(todayISO(), add);
}

/* ---------------------------------------------------------------- runtime */

let state = loadState();
let activeView = 'dashboard';
let portfolioFilter = 'all';
let ideaFilter = 'all';
let complianceFilter = 'all';
let decisionFilter = 'all';
let riskFilter = 'all';
let searchPortfolio = '';
let searchIdeas = '';
let deferredPrompt = null;
let modalSubmit = null;
let confirmResolve = null;
let toastTimer = null;

function init() {
  applyTheme();
  bindEvents();
  updateChrome();
  const hash = location.hash.replace('#', '');
  navigate(VIEWS_INCLUDES(hash) ? hash : 'dashboard', { push: false });
  registerServiceWorker();

  window.addEventListener('popstate', () => {
    const view = location.hash.replace('#', '');
    navigate(VIEWS_INCLUDES(view) ? view : 'dashboard', { push: false });
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    state = loadState();
    applyTheme();
    render();
    toast('Dati aggiornati da un’altra scheda.');
  });

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    toast('Bussola installata.');
  });

  const media = window.matchMedia('(prefers-color-scheme: dark)');
  if (media.addEventListener) {
    media.addEventListener('change', () => {
      if (state.settings.theme === 'system') applyTheme();
    });
  }

  // Persiste lo stato normalizzato (primo avvio e migrazioni), senza riscrivere se è già identico.
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const current = JSON.stringify(state);
    if (stored !== current) localStorage.setItem(STORAGE_KEY, current);
  } catch (error) {
    console.warn('Bussola: impossibile salvare lo stato iniziale.', error);
  }
}

function VIEWS_INCLUDES(view) {
  return Object.prototype.hasOwnProperty.call(VIEW_TITLES, view);
}

function bindEvents() {
  document.addEventListener('click', handleClick);
  document.addEventListener('change', handleChange);
  document.addEventListener('input', handleInput);
  document.addEventListener('submit', handleSubmit);

  const modal = $('#modal');
  modal.addEventListener('close', () => {
    modalSubmit = null;
    $('#modal-form').reset();
    $('#modal-body').innerHTML = '';
  });

  $('#confirm-yes').addEventListener('click', () => {
    const resolve = confirmResolve;
    confirmResolve = null;
    $('#confirm').close();
    if (resolve) resolve(true);
  });

  $('#confirm-no').addEventListener('click', () => {
    const resolve = confirmResolve;
    confirmResolve = null;
    $('#confirm').close();
    if (resolve) resolve(false);
  });

  $('#confirm').addEventListener('close', () => {
    if (confirmResolve) {
      const resolve = confirmResolve;
      confirmResolve = null;
      resolve(false);
    }
  });
}

function navigate(view, { push = true } = {}) {
  if (!VIEWS_INCLUDES(view)) view = 'dashboard';
  activeView = view;
  if (push) history.pushState(null, '', `#${view}`);
  render();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function render() {
  $$('.view').forEach((section) => {
    section.hidden = section.dataset.view !== activeView;
  });

  const renderers = {
    dashboard: renderDashboard,
    portfolio: renderPortfolio,
    ideas: renderIdeas,
    compliance: renderCompliance,
    review: renderReview,
    decisions: renderDecisions,
    risks: renderRisks,
    settings: renderSettings,
    more: renderMore
  };

  (renderers[activeView] || renderDashboard)();
  updateChrome();
  hydrateIcons(document);
}

function updateChrome() {
  document.title = `${VIEW_TITLES[activeView]} — Bussola`;
  const title = $('#topbar-view');
  if (title) title.textContent = VIEW_TITLES[activeView];
  const date = $('#topbar-date');
  if (date) date.textContent = fmtDate(todayISO());

  const mobileActive = ['decisions', 'risks', 'settings'].includes(activeView) ? 'more' : activeView;

  $$('.nav-item[data-nav]').forEach((el) => {
    if (el.dataset.nav === activeView) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
  $$('.bottom-nav [data-nav]').forEach((el) => {
    if (el.dataset.nav === mobileActive) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });

  const appsCount = activeApps().length;
  const ideasCount = state.ideas.filter((idea) => idea.decision === 'backlog' || idea.decision === 'validare').length;
  const openItems = openComplianceItems();
  const overdueItems = overdueComplianceItems();

  const navApps = $('#nav-apps');
  if (navApps) navApps.textContent = String(appsCount);
  const navIdeas = $('#nav-ideas');
  if (navIdeas) navIdeas.textContent = String(ideasCount);
  const navCompliance = $('#nav-compliance');
  if (navCompliance) {
    navCompliance.textContent = String(openItems.length);
    navCompliance.className = `nav-count${overdueItems.length ? ' nav-alert' : ''}`;
  }

  const focus = getFocusApp();
  const sideFocus = $('#side-focus');
  if (sideFocus) sideFocus.textContent = focus ? focus.name : '—';
}

function applyTheme() {
  const preference = state && state.settings ? state.settings.theme : 'system';
  const dark = preference === 'dark' || (preference === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const themeIcon = document.querySelector('[data-action="toggle-theme"] [data-icon]');
  if (themeIcon) themeIcon.setAttribute('data-icon', dark ? 'sun' : 'moon');
  hydrateIcons(document);
}

function toast(message) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
  window.addEventListener('load', async () => {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let refreshing = false;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      // Ricarica solo se c'era già una versione attiva e non c'è un dialog aperto.
      if (!hadController || refreshing || document.querySelector('dialog[open]')) return;
      refreshing = true;
      window.location.reload();
    });

    try {
      const registration = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
      registration.update().catch(() => {});
    } catch (error) {
      console.warn('Bussola: service worker non registrato.', error);
    }
  });
}

/* ---------------------------------------------------------------- dashboard */

function renderDashboard() {
  const view = $('#view-dashboard');
  if (!view) return;

  const focus = getFocusApp();
  const active = activeApps();
  const openItems = openComplianceItems();
  const overdue = overdueComplianceItems();
  const backlogIdeas = state.ideas.filter((idea) => idea.decision === 'backlog');
  const goodIdeas = state.ideas.filter((idea) => scoreTotal(idea) >= 24);
  const top3 = state.settings.top3 || [];
  const top3Done = top3.filter((item) => item.done).length;

  const deadlines = [...openItems]
    .sort((a, b) => String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999')))
    .slice(0, 5);

  const inbox = state.inbox.slice(0, 5);
  const portfolio = active.slice(0, 6);
  const pendingDecisions = state.decisions
    .filter((decision) => decision.status === 'proposed')
    .sort((a, b) => String(a.reviewDate || '9999').localeCompare(String(b.reviewDate || '9999')))
    .slice(0, 3);
  const topRisks = state.risks
    .filter((risk) => risk.status === 'open')
    .sort((a, b) => riskScore(b) - riskScore(a))
    .slice(0, 3);

  const greetingName = state.settings.ownerName ? `, ${esc(state.settings.ownerName)}` : '';
  const lastReview = state.reviews[0];
  const reviewText = lastReview ? `Ultima revisione: ${fmtDate(lastReview.date)}` : 'Nessuna revisione ancora';

  view.innerHTML = `
    <div class="hello">
      <div>
        <p class="eyebrow">${esc(weekdayName())} · Studio OS</p>
        <h1>Ciao${greetingName}.</h1>
        <p class="date-line">${esc(fmtLongDate(todayISO()))} · ${esc(reviewText)}</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-soft" type="button" data-action="focus-inbox">${icon('inbox')}Cattura</button>
        <button class="btn btn-primary" type="button" data-nav="review">${icon('refresh')}Rito settimanale</button>
      </div>
    </div>

    ${state.settings.seeded && !state.settings.introDismissed ? introBanner() : ''}

    <div class="stack">
      <div class="card north-card">
        <span class="card-label">Nord a 12 mesi</span>
        <p class="north-text">${esc(state.settings.north)}</p>
        <div class="north-meta">
          ${badge(`${active.length} app attive`, 'accent')}
          ${badge(`${backlogIdeas.length} idee in backlog`)}
          ${badge(`${openItems.length} scadenze aperte`)}
        </div>
      </div>

      <div class="stats">
        ${statCard(active.length, 'App attive', `${state.apps.filter((a) => a.stage === 'build').length} in build · ${state.apps.filter((a) => a.stage === 'validation').length} in validazione`)}
        ${statCard(openItems.length, 'Scadenze aperte', overdue.length ? `${overdue.length} scadute` : 'Nessuna scaduta', overdue.length > 0)}
        ${statCard(backlogIdeas.length, 'Idee da valutare', `${goodIdeas.length} sopra 24/30`)}
        ${statCard(`${state.settings.hoursWeek}h`, 'Ore / settimana', `Budget: ${fmtEuro(state.settings.budget90)}`)}
      </div>

      <div class="grid grid-2">
        <div class="card focus-card">
          <div class="card-head">
            <div>
              <span class="card-label">Focus attuale</span>
              <h2 class="card-title">Una sola cosa</h2>
            </div>
            <button class="btn btn-ghost btn-small" type="button" data-nav="portfolio">Apri portfolio</button>
          </div>
          ${focus ? `
            <div class="focus-app">
              <div class="focus-mark">${esc(initial(focus.name))}</div>
              <div style="min-width:0">
                <div class="focus-name">${esc(focus.name)}</div>
                <div class="focus-next">${esc(focus.nextAction || 'Nessuna prossima azione. Decidi ora.')}</div>
                <div class="row" style="margin-top:9px">
                  ${stageBadge(focus.stage)}
                  ${badge(`${fmtNum(focus.users)} utenti`)}
                  ${focus.nextReview ? badge(`Review ${fmtDate(focus.nextReview)}`) : ''}
                </div>
              </div>
            </div>
            <div class="kill-note"><b>Kill criteria:</b> ${esc(focus.killCriterion || 'Non definito')}</div>
          ` : emptyBlock('target', 'Nessun focus', 'Crea la prima app e scegli una sola cosa su cui lavorare.')}
        </div>

        <div class="card card-pad">
          <div class="card-head">
            <div>
              <span class="card-label">Questa settimana</span>
              <h2 class="card-title">Top 3</h2>
            </div>
            ${badge(`${top3Done}/${top3.length || 3} fatte`, top3Done === 3 ? 'launch' : '')}
          </div>
          <div class="top3">
            ${top3.length ? top3.map((item) => top3Row(item)).join('') : `<p class="muted small">Scegli tre cose. Non di più. Se sono tutte uguali, non hai scelto.</p>`}
          </div>
          ${top3.length < 3 ? `
            <form class="inline-form" data-form="add-top3">
              <input class="input" type="text" name="text" placeholder="Aggiungi una priorità..." maxlength="140" required>
              <button class="btn btn-soft btn-small" type="submit">${icon('plus')}Aggiungi</button>
            </form>
          ` : `<p class="tiny muted" style="margin-top:11px">Hai già 3 priorità. Completa o rimuovi una per aggiungerne un’altra.</p>`}
        </div>
      </div>

      <div class="grid grid-2">
        <div class="card card-pad">
          <div class="card-head">
            <div>
              <span class="card-label">Compliance</span>
              <h2 class="card-title">Prossime scadenze</h2>
            </div>
            <button class="btn btn-ghost btn-small" type="button" data-nav="compliance">Tutte</button>
          </div>
          ${deadlines.length ? `<div class="deadline-list">${deadlines.map((item) => deadlineRow(item)).join('')}</div>` : `<p class="muted small">Nessuna scadenza aperta. Buon segno, ma controlla che non manchi qualcosa.</p>`}
        </div>

        <div class="card card-pad">
          <div class="card-head">
            <div>
              <span class="card-label">Cattura rapida</span>
              <h2 class="card-title">Inbox</h2>
            </div>
            ${badge(`${state.inbox.length}`, state.inbox.length ? 'accent' : '')}
          </div>
          <form class="inbox-box" data-form="add-inbox">
            <input class="input" type="text" name="text" placeholder="Scrivi qui e libera la testa..." maxlength="200" required>
            <button class="btn btn-primary btn-small" type="submit" aria-label="Aggiungi all’inbox">${icon('plus')}</button>
          </form>
          ${inbox.length ? `
            <div class="inbox-list">
              ${inbox.map((item) => `
                <div class="inbox-item">
                  <span>${esc(item.text)}</span>
                  ${iconButton('inbox-to-idea', item.id, 'bulb', 'Trasforma in idea')}
                  ${iconButton('delete-inbox', item.id, 'x', 'Elimina')}
                </div>
              `).join('')}
            </div>
            ${state.inbox.length > 5 ? `<p class="tiny muted" style="margin-top:8px">+${state.inbox.length - 5} altre. Verranno smistate nel rito.</p>` : ''}
          ` : `<p class="tiny muted" style="margin-top:10px">Tutto ciò che ti passa in testa va qui. Lo smisti venerdì.</p>`}
        </div>
      </div>

      <div class="card card-pad">
        <div class="card-head">
          <div>
            <span class="card-label">Portfolio</span>
            <h2 class="card-title">Stato delle app</h2>
          </div>
          <button class="btn btn-ghost btn-small" type="button" data-nav="portfolio">Apri portfolio</button>
        </div>
        ${portfolio.length ? `
          <div class="table-scroll">
            <table class="mini-table">
              <thead><tr><th>App</th><th>Fase</th><th class="num">Utenti</th><th class="num">D30</th><th>Prossima azione</th></tr></thead>
              <tbody>
                ${portfolio.map((app) => `
                  <tr>
                    <td><strong>${esc(app.name)}</strong><div class="tiny muted">${esc(app.niche || 'Nicchia da definire')}</div></td>
                    <td>${stageBadge(app.stage)}</td>
                    <td class="num">${fmtNum(app.users)}</td>
                    <td class="num">${fmtPct(app.d30)}</td>
                    <td>${esc(app.nextAction || '—')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : emptyBlock('layers', 'Portfolio vuoto', 'Aggiungi la prima app e scrivi la prossima azione.')}
      </div>

      <div class="grid grid-2">
        <div class="card card-pad">
          <div class="card-head">
            <div><span class="card-label">Decisioni</span><h2 class="card-title">In attesa di te</h2></div>
            <button class="btn btn-ghost btn-small" type="button" data-nav="decisions">Tutte</button>
          </div>
          ${pendingDecisions.length ? `
            <div class="stack-sm">
              ${pendingDecisions.map((decision) => `
                <div class="deadline-row">
                  <span class="deadline-dot"></span>
                  <div class="deadline-main">
                    <div class="deadline-title">${esc(decision.title)}</div>
                    <div class="deadline-meta">${decision.reviewDate ? `Rivedi ${fmtDate(decision.reviewDate)}` : 'Senza data di revisione'}</div>
                  </div>
                  <button class="btn btn-ghost btn-small" type="button" data-action="edit-decision" data-id="${esc(decision.id)}">Apri</button>
                </div>
              `).join('')}
            </div>
          ` : `<p class="muted small">Nessuna decisione in attesa. Se è vero, hai il controllo.</p>`}
        </div>

        <div class="card card-pad">
          <div class="card-head">
            <div><span class="card-label">Rischi</span><h2 class="card-title">I più alti</h2></div>
            <button class="btn btn-ghost btn-small" type="button" data-nav="risks">Tutti</button>
          </div>
          ${topRisks.length ? `
            <div class="stack-sm">
              ${topRisks.map((risk) => `
                <div class="deadline-row">
                  <span class="deadline-dot ${riskScore(risk) >= 15 ? 'overdue' : ''}"></span>
                  <div class="deadline-main">
                    <div class="deadline-title">${esc(risk.title)}</div>
                    <div class="deadline-meta">P ${risk.probability} × I ${risk.impact} = ${riskScore(risk)} · ${esc(RISK_STATUS[risk.status])}</div>
                  </div>
                  <button class="btn btn-ghost btn-small" type="button" data-action="edit-risk" data-id="${esc(risk.id)}">Apri</button>
                </div>
              `).join('')}
            </div>
          ` : `<p class="muted small">Nessun rischio aperto. Aggiorna il registro se qualcosa è cambiato.</p>`}
        </div>
      </div>
    </div>
  `;
}

function statCard(value, label, note, alert = false) {
  return `<div class="stat"><div class="stat-value${alert ? ' is-alert' : ''}">${esc(value)}</div><div class="stat-label">${esc(label)}</div><div class="stat-note">${esc(note)}</div></div>`;
}

function introBanner() {
  return `
    <div class="intro-banner">
      <div>
        <span class="card-label">Dati di esempio</span>
        <p>Bussola parte con Filo, alcune scadenze e rischi realistici. Modifica tutto dalle Impostazioni o azzera per iniziare da zero.</p>
      </div>
      <button class="btn btn-soft btn-small" type="button" data-action="dismiss-intro">Ho capito</button>
    </div>
  `;
}

function top3Row(item) {
  return `
    <div class="top3-row ${item.done ? 'done' : ''}">
      <input type="checkbox" data-action="toggle-top3" data-id="${esc(item.id)}" ${item.done ? 'checked' : ''} aria-label="Segna come fatta: ${esc(item.text)}">
      <span>${esc(item.text)}</span>
      <button class="icon-btn" type="button" data-action="delete-top3" data-id="${esc(item.id)}" aria-label="Rimuovi priorità" title="Rimuovi">${icon('x', '')}</button>
    </div>
  `;
}

function deadlineRow(item) {
  const overdue = (diffDays(item.dueDate) ?? 0) < 0;
  return `
    <div class="deadline-row">
      <span class="deadline-dot ${overdue ? 'overdue' : ''}"></span>
      <div class="deadline-main">
        <div class="deadline-title">${esc(item.title)}</div>
        <div class="deadline-meta">${esc(item.category)} · <span class="${dueTone(item.dueDate)}">${esc(dueLabel(item.dueDate))}</span></div>
      </div>
      ${iconButton('edit-compliance', item.id, 'edit', 'Modifica scadenza')}
    </div>
  `;
}

/* ----------------------------------------------------------------- portfolio */

function renderPortfolio() {
  const view = $('#view-portfolio');
  if (!view) return;

  const counts = { all: state.apps.length };
  STAGES.forEach((stage) => {
    counts[stage] = state.apps.filter((app) => app.stage === stage).length;
  });

  view.innerHTML = `
    <div class="page-head">
      <div>
        <p class="eyebrow">Modello 3 + 1</p>
        <h1 class="page-title">Portfolio</h1>
        <p class="page-sub">Una flagship, due adiacenti, una esplorativa. Massimo una app in build e due in validazione. Ogni app ha una prossima azione e un criterio di kill.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" type="button" data-action="add-app">${icon('plus')}Nuova app</button>
      </div>
    </div>

    <div class="toolbar">
      <div class="chips">
        <button class="chip ${portfolioFilter === 'all' ? 'active' : ''}" type="button" data-action="set-filter" data-group="portfolio" data-value="all">Tutte <span class="tiny">${counts.all}</span></button>
        ${STAGES.map((stage) => `<button class="chip ${portfolioFilter === stage ? 'active' : ''}" type="button" data-action="set-filter" data-group="portfolio" data-value="${stage}">${esc(STAGE_LABELS[stage])} <span class="tiny">${counts[stage]}</span></button>`).join('')}
      </div>
      <div class="spacer"></div>
      <div class="search-box">
        ${icon('search', '')}
        <input class="input" type="search" data-search="portfolio" value="${esc(searchPortfolio)}" placeholder="Cerca app, nicchia, azione..." aria-label="Cerca nel portfolio">
      </div>
    </div>

    <div id="portfolio-list">${portfolioListHtml()}</div>
  `;
}

function portfolioListHtml() {
  let apps = state.apps.slice();
  if (portfolioFilter !== 'all') apps = apps.filter((app) => app.stage === portfolioFilter);

  const query = searchPortfolio.trim().toLowerCase();
  if (query) {
    apps = apps.filter((app) =>
      [app.name, app.niche, app.nextAction, app.killCriterion, app.notes].join(' ').toLowerCase().includes(query)
    );
  }

  if (!apps.length) {
    return emptyBlock('layers', 'Nessuna app qui', query ? 'Prova a cambiare ricerca o filtro.' : 'Aggiungi la prima app e scrivi la prossima azione.');
  }

  return `<div class="app-grid">${apps.map(appCard).join('')}</div>`;
}

function appCard(app) {
  const isIdea = app.stage === 'idea';
  const scoreBadge = app.score ? badge(`Score ${app.score}/30`, app.score >= 24 ? 'launch' : 'na') : '';
  return `
    <article class="app-card">
      <div class="app-card-head">
        <div class="app-avatar">${esc(initial(app.name))}</div>
        <div style="flex:1;min-width:0">
          <h3>${esc(app.name)}</h3>
          <p class="app-niche">${esc(app.niche || 'Nicchia da definire')}</p>
        </div>
        <div class="row" style="gap:2px;flex-wrap:nowrap">
          ${iconButton('edit-app', app.id, 'edit', 'Modifica app')}
          ${iconButton('delete-app', app.id, 'trash', 'Elimina app')}
        </div>
      </div>

      <div class="row" style="margin-top:11px">
        ${stageBadge(app.stage)}
        ${scoreBadge}
        ${app.nextReview ? badge(`Review ${fmtDate(app.nextReview)}`) : ''}
      </div>

      <div class="app-metrics">
        <div class="app-metric"><div class="v">${fmtNum(app.users)}</div><div class="l">Utenti</div></div>
        <div class="app-metric"><div class="v">${fmtPct(app.d7)}</div><div class="l">D7</div></div>
        <div class="app-metric"><div class="v">${fmtPct(app.d30)}</div><div class="l">D30</div></div>
        <div class="app-metric"><div class="v">${fmtEuro(app.revenue)}</div><div class="l">Ricavi</div></div>
      </div>

      <div class="app-next">
        <b>Prossima azione</b>
        ${esc(app.nextAction || 'Nessuna. Decidi ora, prima di aggiungere altro.')}
      </div>

      <div class="kill-note"><b>Kill criteria:</b> ${esc(app.killCriterion || 'Non definito')}</div>

      <div class="app-foot">
        <span class="tiny muted">${app.startDate ? `Dal ${fmtDate(app.startDate)}` : 'Non ancora iniziata'}</span>
        ${app.hours ? `<span class="tiny muted">· ${fmtNum(app.hours)}h</span>` : ''}
        <button class="btn btn-ghost btn-small" type="button" data-action="edit-app" data-id="${esc(app.id)}">Modifica</button>
      </div>
      ${isIdea ? `<p class="tiny muted" style="margin-top:7px">Questa è ancora un’idea: prima di costruire, compila la scorecard.</p>` : ''}
    </article>
  `;
}

/* --------------------------------------------------------------------- idee */

function renderIdeas() {
  const view = $('#view-ideas');
  if (!view) return;

  const counts = {
    all: state.ideas.length,
    backlog: state.ideas.filter((idea) => idea.decision === 'backlog').length,
    validare: state.ideas.filter((idea) => idea.decision === 'validare').length,
    promosse: state.ideas.filter((idea) => idea.decision === 'promossa').length,
    scartate: state.ideas.filter((idea) => idea.decision === 'scartata').length,
    high: state.ideas.filter((idea) => scoreTotal(idea) >= 24).length
  };

  view.innerHTML = `
    <div class="page-head">
      <div>
        <p class="eyebrow">Scorecard 1–5</p>
        <h1 class="page-title">Idee</h1>
        <p class="page-sub">Costruisci solo sopra 24/30. Se non sai rispondere a “dove trovo i primi 1.000 utenti?”, non costruire. La scorecard serve a dire no, non a giustificare un sì.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" type="button" data-action="add-idea">${icon('plus')}Nuova idea</button>
      </div>
    </div>

    <div class="toolbar">
      <div class="chips">
        <button class="chip ${ideaFilter === 'all' ? 'active' : ''}" type="button" data-action="set-filter" data-group="ideas" data-value="all">Tutte <span class="tiny">${counts.all}</span></button>
        <button class="chip ${ideaFilter === 'backlog' ? 'active' : ''}" type="button" data-action="set-filter" data-group="ideas" data-value="backlog">Backlog <span class="tiny">${counts.backlog}</span></button>
        <button class="chip ${ideaFilter === 'validare' ? 'active' : ''}" type="button" data-action="set-filter" data-group="ideas" data-value="validare">Da validare <span class="tiny">${counts.validare}</span></button>
        <button class="chip ${ideaFilter === 'promosse' ? 'active' : ''}" type="button" data-action="set-filter" data-group="ideas" data-value="promosse">Promosse <span class="tiny">${counts.promosse}</span></button>
        <button class="chip ${ideaFilter === 'scartate' ? 'active' : ''}" type="button" data-action="set-filter" data-group="ideas" data-value="scartate">Scartate <span class="tiny">${counts.scartate}</span></button>
        <button class="chip ${ideaFilter === 'high' ? 'active' : ''}" type="button" data-action="set-filter" data-group="ideas" data-value="high">Sopra soglia <span class="tiny">${counts.high}</span></button>
      </div>
      <div class="spacer"></div>
      <div class="search-box">
        ${icon('search', '')}
        <input class="input" type="search" data-search="ideas" value="${esc(searchIdeas)}" placeholder="Cerca idea, problema, canale..." aria-label="Cerca idee">
      </div>
    </div>

    <div id="ideas-list">${ideasListHtml()}</div>
  `;
}

function ideasListHtml() {
  let ideas = state.ideas.slice();
  if (ideaFilter === 'high') ideas = ideas.filter((idea) => scoreTotal(idea) >= 24);
  else if (ideaFilter !== 'all') ideas = ideas.filter((idea) => idea.decision === ideaFilter);

  const query = searchIdeas.trim().toLowerCase();
  if (query) {
    ideas = ideas.filter((idea) =>
      [idea.name, idea.niche, idea.problem, idea.channel, idea.monetization, idea.notes].join(' ').toLowerCase().includes(query)
    );
  }

  ideas.sort((a, b) => scoreTotal(b) - scoreTotal(a));

  if (!ideas.length) {
    return emptyBlock('bulb', 'Nessuna idea qui', query ? 'Prova a cambiare ricerca o filtro.' : 'Aggiungi un’idea e dalle un voto onesto. Le idee vaghe costano mesi.');
  }

  return `<div class="idea-grid">${ideas.map(ideaCard).join('')}</div>`;
}

function ideaCard(idea) {
  const total = scoreTotal(idea);
  const above = total >= 24;
  return `
    <article class="idea-card">
      <div class="app-card-head">
        <div class="app-avatar" style="background:var(--gold-soft);color:var(--gold)">${esc(initial(idea.name))}</div>
        <div style="flex:1;min-width:0">
          <h3>${esc(idea.name)}</h3>
          <p class="app-niche">${esc(idea.niche || 'Nicchia da definire')}</p>
        </div>
        <div class="row" style="gap:2px;flex-wrap:nowrap">
          ${iconButton('edit-idea', idea.id, 'edit', 'Modifica idea')}
          ${iconButton('delete-idea', idea.id, 'trash', 'Elimina idea')}
        </div>
      </div>

      <p class="idea-problem">${esc(idea.problem || 'Problema non ancora descritto. Se non riesci a scriverlo in una frase, non è un’idea: è un desiderio.')}</p>

      <div class="idea-tags">
        ${badge(IDEA_DECISIONS[idea.decision], IDEA_BADGE[idea.decision])}
        ${idea.channel ? badge(idea.channel) : ''}
        ${idea.monetization ? badge(idea.monetization) : ''}
      </div>

      <div class="score-bars">
        ${SCORE_DEFS.map((def) => {
          const value = clamp(asNumber(idea.scores[def.key], 1), 1, 5);
          return `<div class="score-row"><span>${esc(def.short)}</span><div class="score-track"><div class="score-fill" style="width:${(value / 5) * 100}%"></div></div><span class="s">${value}</span></div>`;
        }).join('')}
      </div>

      <div class="score-total">
        <span class="n">${total}</span><span class="d">/30</span>
        ${above ? badge('Sopra soglia', 'launch') : badge('Sotto soglia', 'na')}
      </div>

      <div class="app-foot">
        ${idea.decision !== 'promossa' ? `<button class="btn btn-soft btn-small" type="button" data-action="promote-idea" data-id="${esc(idea.id)}">${icon('arrowRight')}Promuovi ad app</button>` : ''}
        <button class="btn btn-ghost btn-small" type="button" data-action="edit-idea" data-id="${esc(idea.id)}">Modifica</button>
      </div>
    </article>
  `;
}

/* --------------------------------------------------------------- compliance */

function renderCompliance() {
  const view = $('#view-compliance');
  if (!view) return;

  const total = state.compliance.length;
  const done = state.compliance.filter((item) => item.status === 'done').length;
  const open = openComplianceItems();
  const overdue = overdueComplianceItems();
  const soon = open.filter((item) => {
    const days = diffDays(item.dueDate);
    return days !== null && days >= 0 && days <= 7;
  });
  const pct = total ? Math.round((done / total) * 100) : 0;

  const counts = {
    all: total,
    todo: state.compliance.filter((item) => item.status === 'todo').length,
    in_progress: state.compliance.filter((item) => item.status === 'in_progress').length,
    done,
    overdue: overdue.length
  };

  let items = state.compliance.slice();
  if (complianceFilter === 'overdue') items = items.filter((item) => item.status !== 'done' && (diffDays(item.dueDate) ?? 0) < 0);
  else if (complianceFilter !== 'all') items = items.filter((item) => item.status === complianceFilter);

  items.sort((a, b) => {
    if (a.status === 'done' && b.status !== 'done') return 1;
    if (a.status !== 'done' && b.status === 'done') return -1;
    return String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999'));
  });

  view.innerHTML = `
    <div class="page-head">
      <div>
        <p class="eyebrow">Fisco, privacy, store, backup</p>
        <h1 class="page-title">Scadenze</h1>
        <p class="page-sub">Compliance prima della monetizzazione. Ogni scadenza ha una data, un responsabile implicito (tu) e un posto dove non può sparire.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" type="button" data-action="add-compliance">${icon('plus')}Nuova scadenza</button>
      </div>
    </div>

    <div class="stack">
      <div class="card progress-card">
        <div class="progress-top">
          <div>
            <span class="card-label">Compliance</span>
            <div class="progress-big">${done}<span class="muted" style="font-size:18px">/${total}</span></div>
            <div class="progress-label">scadenze completate</div>
          </div>
          <div class="row">
            ${overdue.length ? badge(`${overdue.length} scadute`, 'kill') : badge('Nessuna scaduta', 'launch')}
            ${soon.length ? badge(`${soon.length} entro 7 giorni`, 'todo') : ''}
            ${badge(`${open.length} aperte`)}
          </div>
        </div>
        <div class="progress"><span style="width:${pct}%"></span></div>
      </div>

      <div class="toolbar" style="margin-bottom:0">
        <div class="chips">
          <button class="chip ${complianceFilter === 'all' ? 'active' : ''}" type="button" data-action="set-filter" data-group="compliance" data-value="all">Tutte <span class="tiny">${counts.all}</span></button>
          <button class="chip ${complianceFilter === 'todo' ? 'active' : ''}" type="button" data-action="set-filter" data-group="compliance" data-value="todo">Da fare <span class="tiny">${counts.todo}</span></button>
          <button class="chip ${complianceFilter === 'in_progress' ? 'active' : ''}" type="button" data-action="set-filter" data-group="compliance" data-value="in_progress">In corso <span class="tiny">${counts.in_progress}</span></button>
          <button class="chip ${complianceFilter === 'done' ? 'active' : ''}" type="button" data-action="set-filter" data-group="compliance" data-value="done">Fatte <span class="tiny">${counts.done}</span></button>
          <button class="chip ${complianceFilter === 'overdue' ? 'active' : ''}" type="button" data-action="set-filter" data-group="compliance" data-value="overdue">Scadute <span class="tiny">${counts.overdue}</span></button>
        </div>
      </div>

      ${items.length ? `<div class="compliance-list">${items.map(complianceRow).join('')}</div>` : emptyBlock('shield', 'Nessuna scadenza qui', 'Cambia filtro o aggiungi una nuova scadenza.')}
    </div>
  `;
}

function complianceRow(item) {
  const done = item.status === 'done';
  const app = item.appId ? getApp(item.appId) : null;
  const due = done && item.completedAt ? `Fatta il ${fmtDate(item.completedAt)}` : dueLabel(item.dueDate);
  const tone = done ? '' : dueTone(item.dueDate);

  return `
    <div class="compliance-row ${done ? 'done' : ''}">
      <button class="status-check ${done ? 'checked' : ''}" type="button" data-action="toggle-compliance" data-id="${esc(item.id)}" aria-label="${done ? 'Segna da fare' : 'Segna come fatta'}" title="${done ? 'Segna da fare' : 'Segna come fatta'}">
        ${done ? icon('check', '') : ''}
      </button>
      <div class="compliance-main">
        <div class="compliance-title">${esc(item.title)}</div>
        <div class="compliance-meta">
          ${badge(item.category)}
          ${item.status === 'in_progress' ? badge('In corso', 'progress') : ''}
          <span class="${tone}">${esc(due)}</span>
          ${item.recurrence !== 'none' ? `<span>· ${esc(RECURRENCE_LABELS[item.recurrence])}</span>` : ''}
          ${app ? `<span>· ${esc(app.name)}</span>` : ''}
        </div>
        ${item.notes ? `<div class="tiny muted" style="margin-top:5px">${esc(item.notes)}</div>` : ''}
      </div>
      <div class="compliance-actions">
        ${iconButton('edit-compliance', item.id, 'edit', 'Modifica scadenza')}
        ${iconButton('delete-compliance', item.id, 'trash', 'Elimina scadenza')}
      </div>
    </div>
  `;
}

/* ---------------------------------------------------------------- decisioni */

function renderDecisions() {
  const view = $('#view-decisions');
  if (!view) return;

  const counts = {
    all: state.decisions.length,
    proposed: state.decisions.filter((item) => item.status === 'proposed').length,
    confirmed: state.decisions.filter((item) => item.status === 'confirmed').length,
    archived: state.decisions.filter((item) => item.status === 'archived').length
  };

  let items = state.decisions.slice();
  if (decisionFilter !== 'all') items = items.filter((item) => item.status === decisionFilter);
  items.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

  view.innerHTML = `
    <div class="page-head">
      <div>
        <p class="eyebrow">Registro delle scelte</p>
        <h1 class="page-title">Decisioni</h1>
        <p class="page-sub">Scrivi la decisione, le alternative e il motivo. Tra sei mesi non ricorderai perché hai scelto, ma il registro sì.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" type="button" data-action="add-decision">${icon('plus')}Nuova decisione</button>
      </div>
    </div>

    <div class="toolbar">
      <div class="chips">
        <button class="chip ${decisionFilter === 'all' ? 'active' : ''}" type="button" data-action="set-filter" data-group="decisions" data-value="all">Tutte <span class="tiny">${counts.all}</span></button>
        <button class="chip ${decisionFilter === 'proposed' ? 'active' : ''}" type="button" data-action="set-filter" data-group="decisions" data-value="proposed">In attesa <span class="tiny">${counts.proposed}</span></button>
        <button class="chip ${decisionFilter === 'confirmed' ? 'active' : ''}" type="button" data-action="set-filter" data-group="decisions" data-value="confirmed">Decise <span class="tiny">${counts.confirmed}</span></button>
        <button class="chip ${decisionFilter === 'archived' ? 'active' : ''}" type="button" data-action="set-filter" data-group="decisions" data-value="archived">Archiviate <span class="tiny">${counts.archived}</span></button>
      </div>
    </div>

    ${items.length ? `<div class="timeline">${items.map(decisionItem).join('')}</div>` : emptyBlock('branch', 'Nessuna decisione qui', 'Le decisioni non scritte tornano come dubbi. Aggiungine una.')}
  `;
}

function decisionItem(item) {
  return `
    <article class="timeline-item ${esc(item.status)}">
      <div class="decision-date">${esc(fmtDate(item.date))} · ${badge(DECISION_STATUS[item.status], DECISION_BADGE[item.status])}</div>
      <h3 class="decision-title">${esc(item.title)}</h3>
      ${item.context ? `<p class="decision-body">${esc(item.context)}</p>` : ''}
      ${item.choice ? `<p class="decision-body"><strong>Scelta:</strong> ${esc(item.choice)}</p>` : ''}
      ${item.options ? `<div class="decision-alt"><strong>Opzioni:</strong> ${esc(item.options)}</div>` : ''}
      ${item.rationale ? `<div class="decision-alt"><strong>Perché:</strong> ${esc(item.rationale)}</div>` : ''}
      ${item.notes ? `<div class="decision-alt">${esc(item.notes)}</div>` : ''}
      <div class="decision-foot">
        ${item.reviewDate ? badge(`Rivedi ${fmtDate(item.reviewDate)}`) : ''}
        ${item.status === 'proposed' ? `<button class="btn btn-soft btn-small" type="button" data-action="confirm-decision" data-id="${esc(item.id)}">${icon('check')}Segna decisa</button>` : ''}
        ${iconButton('edit-decision', item.id, 'edit', 'Modifica decisione')}
        ${iconButton('delete-decision', item.id, 'trash', 'Elimina decisione')}
      </div>
    </article>
  `;
}

/* ------------------------------------------------------------------- rischi */

function renderRisks() {
  const view = $('#view-risks');
  if (!view) return;

  const open = state.risks.filter((risk) => risk.status === 'open');
  const high = open.filter((risk) => riskScore(risk) >= 15);
  const mitigated = state.risks.filter((risk) => risk.status === 'mitigated');
  const counts = {
    all: state.risks.length,
    open: open.length,
    mitigated: mitigated.length,
    accepted: state.risks.filter((risk) => risk.status === 'accepted').length
  };

  let items = state.risks.slice();
  if (riskFilter !== 'all') items = items.filter((risk) => risk.status === riskFilter);
  items.sort((a, b) => riskScore(b) - riskScore(a));

  view.innerHTML = `
    <div class="page-head">
      <div>
        <p class="eyebrow">Probabilità × impatto</p>
        <h1 class="page-title">Rischi</h1>
        <p class="page-sub">Non tutti i rischi si eliminano. Quelli alti si mitigano, si accettano per iscritto o diventano il motivo per fermare un progetto.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" type="button" data-action="add-risk">${icon('plus')}Nuovo rischio</button>
      </div>
    </div>

    <div class="stack">
      <div class="risk-summary">
        <div class="stat"><div class="stat-value">${open.length}</div><div class="stat-label">Rischi aperti</div><div class="stat-note">${high.length} ad alto impatto</div></div>
        <div class="stat"><div class="stat-value${high.length ? ' is-alert' : ''}">${high.length}</div><div class="stat-label">Punteggio ≥ 15</div><div class="stat-note">Da mitigare o accettare</div></div>
        <div class="stat"><div class="stat-value">${mitigated.length}</div><div class="stat-label">Mitigati</div><div class="stat-note">Con una contromisura scritta</div></div>
      </div>

      <div class="card card-pad">
        <div class="card-head">
          <div><span class="card-label">Matrice</span><h2 class="card-title">Probabilità × impatto</h2></div>
          ${badge(`${open.length} rischi aperti`)}
        </div>
        ${riskMatrix(open)}
        <div class="row" style="margin-top:10px;gap:14px">
          <span class="tiny muted">${icon('alert', '')} Punti = rischi aperti</span>
          <span class="tiny muted">Asse X: probabilità 1–5 · Asse Y: impatto 1–5</span>
        </div>
      </div>

      <div class="toolbar" style="margin-bottom:0">
        <div class="chips">
          <button class="chip ${riskFilter === 'all' ? 'active' : ''}" type="button" data-action="set-filter" data-group="risks" data-value="all">Tutti <span class="tiny">${counts.all}</span></button>
          <button class="chip ${riskFilter === 'open' ? 'active' : ''}" type="button" data-action="set-filter" data-group="risks" data-value="open">Aperti <span class="tiny">${counts.open}</span></button>
          <button class="chip ${riskFilter === 'mitigated' ? 'active' : ''}" type="button" data-action="set-filter" data-group="risks" data-value="mitigated">Mitigati <span class="tiny">${counts.mitigated}</span></button>
          <button class="chip ${riskFilter === 'accepted' ? 'active' : ''}" type="button" data-action="set-filter" data-group="risks" data-value="accepted">Accettati <span class="tiny">${counts.accepted}</span></button>
        </div>
      </div>

      ${items.length ? `<div class="risk-grid">${items.map(riskCard).join('')}</div>` : emptyBlock('alert', 'Nessun rischio qui', 'Cambia filtro o aggiungi un rischio. Un rischio non scritto non è gestito.')}
    </div>
  `;
}

function riskMatrix(risks) {
  const cells = [];
  for (let impact = 5; impact >= 1; impact -= 1) {
    for (let probability = 1; probability <= 5; probability += 1) {
      const level = clamp(Math.ceil((probability * impact) / 5), 1, 5);
      const inCell = risks.filter((risk) => risk.probability === probability && risk.impact === impact);
      const dots = inCell.map((risk, index) => {
        const left = 35 + (index % 3) * 15;
        const top = 35 + Math.floor(index / 3) * 15;
        return `<span class="matrix-dot" style="left:${left}%;top:${top}%" title="${esc(risk.title)}"></span>`;
      }).join('');
      cells.push(`<div class="matrix-cell" data-level="${level}" title="Probabilità ${probability} · Impatto ${impact}">${dots}</div>`);
    }
  }

  return `
    <div class="matrix-wrap">
      <div class="matrix-y"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span></div>
      <div class="matrix">${cells.join('')}</div>
      <div></div>
      <div class="matrix-x"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span></div>
    </div>
  `;
}

function riskCard(risk) {
  const score = riskScore(risk);
  const tone = riskTone(risk);
  const app = risk.appId ? getApp(risk.appId) : null;
  return `
    <article class="risk-card">
      <div class="row-between" style="align-items:flex-start">
        <h3>${esc(risk.title)}</h3>
        <span class="risk-score ${tone}">${score}</span>
      </div>
      <div class="risk-meta">
        ${badge(RISK_STATUS[risk.status], risk.status === 'open' ? 'todo' : risk.status === 'mitigated' ? 'launch' : 'na')}
        ${badge(`P ${risk.probability} × I ${risk.impact}`)}
        ${app ? badge(app.name) : ''}
      </div>
      <div class="risk-mitigation"><b>Mitigazione:</b> ${esc(risk.mitigation || 'Nessuna contromisura scritta.')}</div>
      ${risk.notes ? `<div class="risk-mitigation">${esc(risk.notes)}</div>` : ''}
      <div class="decision-foot">
        ${risk.status === 'open' ? `<button class="btn btn-soft btn-small" type="button" data-action="mitigate-risk" data-id="${esc(risk.id)}">${icon('shield')}Segna mitigato</button>` : ''}
        ${iconButton('edit-risk', risk.id, 'edit', 'Modifica rischio')}
        ${iconButton('delete-risk', risk.id, 'trash', 'Elimina rischio')}
      </div>
    </article>
  `;
}

/* --------------------------------------------------------------------- rito */

function renderReview() {
  const view = $('#view-review');
  if (!view) return;

  const apps = activeApps();
  const focus = getFocusApp();
  const top3 = state.settings.top3.slice(0, 3);
  const last = state.reviews[0];
  const next = nextReviewISO();
  const steps = state.settings.reviewChecklist?.steps || [false, false, false, false, false];

  view.innerHTML = `
    <div class="page-head">
      <div>
        <p class="eyebrow">Venerdì · 30 minuti</p>
        <h1 class="page-title">Rito settimanale</h1>
        <p class="page-sub">Un’ora per decidere cosa continua, cosa si ferma e cosa fai la settimana prossima. Se salti il rito, il portfolio decide per te.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" type="submit" form="review-form">${icon('check')}Salva revisione</button>
      </div>
    </div>

    <div class="card review-hero">
      <div class="progress-top">
        <div>
          <span class="card-label">Prossima revisione</span>
          <div class="progress-big" style="font-size:32px">${esc(fmtDate(next))}</div>
          <div class="progress-label">${last ? `Ultima: ${fmtDate(last.date)}` : 'Prima revisione'}</div>
        </div>
        <div class="row">
          ${badge(`${state.reviews.length} revisioni`, state.reviews.length ? 'accent' : '')}
          ${badge(`${steps.filter(Boolean).length}/5 passi`, steps.every(Boolean) ? 'launch' : '')}
        </div>
      </div>
      <div class="review-steps">
        ${REVIEW_STEPS.map((step, index) => `
          <button type="button" class="review-step ${steps[index] ? 'done' : ''}" data-action="toggle-review-step" data-step="${index}">
            <b>${index + 1}. ${esc(step.title)}</b>${esc(step.desc)}
          </button>
        `).join('')}
      </div>
    </div>

    <form id="review-form" data-form="review" class="stack" style="margin-top:14px">
      <section class="card review-section">
        <div class="card-head">
          <div><span class="card-label">1 · Riflessione</span><h2 class="card-title">Come è andata</h2></div>
        </div>
        <div class="form-grid">
          <label class="field">
            <span>Cosa ha funzionato</span>
            <textarea class="textarea" name="wins" placeholder="Una cosa concreta, non un’impressione."></textarea>
          </label>
          <label class="field">
            <span>Cosa ti ha bloccato</span>
            <textarea class="textarea" name="blockers" placeholder="Il collo di bottiglia vero, non la lista dei sintomi."></textarea>
          </label>
          <label class="field">
            <span>Energia</span>
            <select class="select" name="energy">
              ${options(['1', '2', '3', '4', '5'], '3', { '1': '1 · esaurito', '2': '2 · basso', '3': '3 · nella norma', '4': '4 · buono', '5': '5 · carico' })}
            </select>
          </label>
          <label class="field">
            <span>Focus della prossima settimana</span>
            <select class="select" name="focusAppId">${appOptions(focus ? focus.id : '', 'Nessuna app')}</select>
          </label>
        </div>
      </section>

      <section class="card review-section">
        <div class="card-head">
          <div><span class="card-label">2 · Numeri</span><h2 class="card-title">Metriche</h2></div>
          ${badge('Aggiorna solo ciò che sai', 'na')}
        </div>
        ${apps.length ? apps.map((app) => `
          <div class="review-app">
            <div class="review-app-head">
              <strong>${esc(app.name)}</strong>
              ${stageBadge(app.stage)}
              ${app.lastMetricUpdate ? `<span class="tiny muted">agg. ${fmtDate(app.lastMetricUpdate)}</span>` : ''}
            </div>
            <div class="metric-grid">
              <label class="field"><span>Utenti</span><input class="input" type="number" name="metric-${esc(app.id)}-users" min="0" step="1" value="${esc(app.users ?? 0)}" inputmode="numeric"></label>
              <label class="field"><span>D7 %</span><input class="input" type="number" name="metric-${esc(app.id)}-d7" min="0" max="100" step="0.1" value="${app.d7 ?? ''}" inputmode="decimal"></label>
              <label class="field"><span>D30 %</span><input class="input" type="number" name="metric-${esc(app.id)}-d30" min="0" max="100" step="0.1" value="${app.d30 ?? ''}" inputmode="decimal"></label>
              <label class="field"><span>Ricavi €</span><input class="input" type="number" name="metric-${esc(app.id)}-revenue" min="0" step="0.01" value="${esc(app.revenue ?? 0)}" inputmode="decimal"></label>
            </div>
          </div>
        `).join('') : `<p class="muted small">Nessuna app attiva. Aggiungi una app prima di misurare.</p>`}
      </section>

      <section class="card review-section">
        <div class="card-head">
          <div><span class="card-label">3 · Priorità</span><h2 class="card-title">Top 3 della prossima settimana</h2></div>
        </div>
        <div class="top3">
          ${[0, 1, 2].map((index) => {
            const item = top3[index];
            return `
              <div class="top3-row ${item && item.done ? 'done' : ''}">
                <input type="checkbox" name="top3-${index}-done" ${item && item.done ? 'checked' : ''} aria-label="Priorità ${index + 1} fatta">
                <input type="hidden" name="top3-${index}-id" value="${esc(item ? item.id : '')}">
                <input class="input top3-input" type="text" name="top3-${index}" value="${esc(item ? item.text : '')}" placeholder="Priorità ${index + 1}" maxlength="140">
              </div>
            `;
          }).join('')}
        </div>
        <p class="tiny muted" style="margin-top:9px">Se una priorità non viene fatta, le altre due non contano. Scegli cose che sbloccano le altre.</p>
      </section>

      <section class="card review-section">
        <div class="card-head">
          <div><span class="card-label">4 · Note</span><h2 class="card-title">Cosa devi ricordare</h2></div>
        </div>
        <label class="field">
          <span>Note libere</span>
          <textarea class="textarea" name="notes" placeholder="Una decisione, un dubbio, una cosa da non dimenticare."></textarea>
        </label>
        <div class="row" style="justify-content:flex-end;margin-top:14px">
          <button class="btn btn-primary" type="submit">${icon('check')}Salva revisione</button>
        </div>
      </section>
    </form>

    <section class="card review-section" style="margin-top:14px">
      <div class="card-head">
        <div><span class="card-label">Storico</span><h2 class="card-title">Revisioni passate</h2></div>
        ${badge(`${state.reviews.length}`)}
      </div>
      ${state.reviews.length ? `
        <div class="review-history">
          ${state.reviews.slice(0, 12).map((review) => {
            const focusName = review.focusName || (review.focusAppId && getApp(review.focusAppId)?.name) || 'Focus non impostato';
            const done = Array.isArray(review.top3) ? review.top3.filter((item) => item.done).length : 0;
            const total = Array.isArray(review.top3) ? review.top3.length : 0;
            return `<div class="review-history-row"><time>${esc(fmtDate(review.date))}</time><span>${esc(focusName)}</span><span class="muted">${done}/${total} priorità · energia ${esc(review.energy || '—')}/5</span></div>`;
          }).join('')}
        </div>
      ` : `<p class="muted small">Nessuna revisione salvata. La prima è quella che conta di più.</p>`}
    </section>
  `;
}

/* --------------------------------------------------------------- impostazioni */

function renderSettings() {
  const view = $('#view-settings');
  if (!view) return;

  const settings = state.settings;
  const storage = storageInfo();
  const focus = getFocusApp();

  view.innerHTML = `
    <div class="page-head">
      <div>
        <p class="eyebrow">Profilo, dati, regole</p>
        <h1 class="page-title">Impostazioni</h1>
        <p class="page-sub">Bussola non ha account e non manda dati da nessuna parte. Se cambi browser o dispositivo, esporta un backup e importalo lì.</p>
      </div>
    </div>

    <div class="grid grid-2">
      <form class="card card-pad stack" data-form="settings">
        <div class="card-head">
          <div><span class="card-label">Profilo</span><h2 class="card-title">Il tuo studio</h2></div>
        </div>

        <div class="form-grid">
          <label class="field"><span>Il tuo nome</span><input class="input" type="text" name="ownerName" value="${esc(settings.ownerName)}" maxlength="60" placeholder="Es. Marco"></label>
          <label class="field"><span>Nome studio</span><input class="input" type="text" name="studioName" value="${esc(settings.studioName)}" maxlength="80" placeholder="Es. Studio"></label>
          <label class="field field-full"><span>Nord a 12 mesi</span><textarea class="textarea" name="north" maxlength="400">${esc(settings.north)}</textarea></label>
          <label class="field"><span>Focus attuale</span><select class="select" name="focusAppId">${appOptions(focus ? focus.id : '', 'Nessuna app')}</select></label>
          <label class="field"><span>Ore a settimana</span><input class="input" type="number" name="hoursWeek" min="1" max="168" step="1" value="${esc(settings.hoursWeek)}"></label>
          <label class="field"><span>Budget totale (€)</span><input class="input" type="number" name="budget90" min="0" step="10" value="${esc(settings.budget90)}"></label>
          <label class="field"><span>Partita IVA</span><select class="select" name="partitaIva">${options(['now', 'later', 'not_needed'], settings.partitaIva, { now: 'Apro ora', later: 'Dopo la validazione', not_needed: 'Non serve ancora' })}</select></label>
          <label class="field"><span>Canale principale</span><select class="select" name="channel">${options(['pwa', 'store', 'both'], settings.channel, { pwa: 'Web / PWA', store: 'App store', both: 'Entrambi' })}</select></label>
          <label class="field"><span>Tema</span><select class="select" name="theme">${options(['system', 'light', 'dark'], settings.theme, { system: 'Sistema', light: 'Chiaro', dark: 'Scuro' })}</select></label>
        </div>

        <div class="row" style="justify-content:flex-end">
          <button class="btn btn-primary" type="submit">${icon('check')}Salva impostazioni</button>
        </div>
      </form>

      <div class="stack">
        <div class="card card-pad">
          <div class="card-head">
            <div><span class="card-label">Dati</span><h2 class="card-title">Backup e ripristino</h2></div>
            ${badge(`${storage.kb} KB`)}
          </div>
          <p class="small muted">I dati sono in questo browser. Un export JSON è l’unico backup vero. Fallo ogni venerdì, prima del rito.</p>
          <div class="stack-sm" style="margin-top:12px">
            <button class="btn btn-soft btn-block" type="button" data-action="export-json">${icon('download')}Esporta backup JSON</button>
            <button class="btn btn-soft btn-block" type="button" data-action="export-md">${icon('file')}Esporta riepilogo Markdown</button>
            <button class="btn btn-soft btn-block" type="button" data-action="import-json">${icon('upload')}Importa backup JSON</button>
            <input id="import-file" type="file" accept="application/json,.json" hidden>
          </div>
          <div class="nav-sep"></div>
          <div class="stack-sm">
            <button class="btn btn-ghost btn-block" type="button" data-action="reset-demo">Ripristina dati di esempio</button>
            <button class="btn btn-danger btn-block" type="button" data-action="wipe-data">Svuota tutto</button>
          </div>
          <p class="tiny muted" style="margin-top:10px">“Svuota tutto” cancella anche le impostazioni. Esporta prima.</p>
        </div>

        <div class="card card-pad">
          <div class="card-head">
            <div><span class="card-label">PWA</span><h2 class="card-title">Installa Bussola</h2></div>
            ${badge('Offline', 'launch')}
          </div>
          <p class="small muted">Bussola funziona anche senza connessione. Installala per aprirla come app, senza passare dal browser.</p>
          <button class="btn btn-soft btn-block" type="button" data-action="install-app" style="margin-top:12px">${icon('download')}Installa sul dispositivo</button>
          <p class="tiny muted" style="margin-top:8px">Su iPhone: Safari → Condividi → Aggiungi a Home. Su desktop: icona di installazione nella barra degli indirizzi.</p>
        </div>

        <div class="card card-pad">
          <div class="card-head">
            <div><span class="card-label">Regole</span><h2 class="card-title">Igiene minima</h2></div>
          </div>
          <ul class="rule-list">
            <li>Massimo <strong>1 app in build</strong> e <strong>2 in validazione</strong>.</li>
            <li>Ogni app ha una <strong>prossima azione</strong> scritta.</li>
            <li>Ogni app ha un <strong>kill criteria</strong> deciso prima.</li>
            <li>Nessun paywall senza compliance aggiornata.</li>
            <li>Nessuna nuova feature se l’app non ha 100 utenti reali.</li>
            <li>Il backup è una scadenza, non un’intenzione.</li>
          </ul>
        </div>

        <div class="card card-pad">
          <div class="card-head">
            <div><span class="card-label">Informazioni</span><h2 class="card-title">Bussola v${VERSION}</h2></div>
          </div>
          <p class="small muted">Local-first, senza account, senza analytics. Font self-hosted. Dati in <code>localStorage</code>. Codice pubblico, dati tuoi.</p>
          <p class="tiny muted" style="margin-top:8px">Non è un consulente fiscale o legale. Le scadenze sono un promemoria operativo, non una consulenza professionale.</p>
        </div>
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------- altro */

function renderMore() {
  const view = $('#view-more');
  if (!view) return;

  const cards = [
    { view: 'review', icon: 'refresh', title: 'Rito settimanale', desc: 'Numeri, portfolio, scadenze e top 3.' },
    { view: 'decisions', icon: 'branch', title: 'Decisioni', desc: `${state.decisions.filter((d) => d.status === 'proposed').length} in attesa di te.` },
    { view: 'risks', icon: 'alert', title: 'Rischi', desc: `${state.risks.filter((r) => r.status === 'open').length} aperti, ${state.risks.filter((r) => riskScore(r) >= 15 && r.status === 'open').length} alti.` },
    { view: 'settings', icon: 'sliders', title: 'Impostazioni', desc: 'Profilo, backup, tema e installazione.' }
  ];

  view.innerHTML = `
    <div class="page-head">
      <div>
        <p class="eyebrow">Tutto il resto</p>
        <h1 class="page-title">Altro</h1>
        <p class="page-sub">Le sezioni che non stanno nella barra in basso. Il rito resta la cosa più importante.</p>
      </div>
    </div>
    <div class="more-grid">
      ${cards.map((card) => `
        <button class="more-card" type="button" data-nav="${card.view}">
          ${icon(card.icon, '')}
          <span><strong>${esc(card.title)}</strong><span>${esc(card.desc)}</span></span>
        </button>
      `).join('')}
    </div>
    <div class="card card-pad" style="margin-top:14px">
      <div class="card-head"><div><span class="card-label">Scorciatoie</span><h2 class="card-title">Le regole in una riga</h2></div></div>
      <p class="small muted">Rete per esplorare, arpione per vincere. Tanti esperimenti a costo controllato, ma appena uno mostra trazione si smette di pescare e si investe su quello.</p>
    </div>
  `;
}

/* ------------------------------------------------------------------- modali */

function openModal({ title, body, submitLabel = 'Salva', onSubmit, afterOpen, small = false }) {
  const dialog = $('#modal');
  $('#modal-title').textContent = title;
  $('#modal-body').innerHTML = body;
  $('#modal-submit').textContent = submitLabel;
  dialog.classList.toggle('modal-small', small);
  modalSubmit = onSubmit;
  hydrateIcons(dialog);
  dialog.showModal();
  if (afterOpen) afterOpen(dialog);
  setTimeout(() => {
    const first = dialog.querySelector('input:not([type="hidden"]), select, textarea, button');
    if (first) first.focus();
  }, 40);
}

function askConfirm({ title = 'Sei sicuro?', body = 'Questa azione non si può annullare.', confirmLabel = 'Elimina' }) {
  return new Promise((resolve) => {
    $('#confirm-title').textContent = title;
    $('#confirm-body').textContent = body;
    $('#confirm-yes').textContent = confirmLabel;
    confirmResolve = resolve;
    $('#confirm').showModal();
  });
}

function formValue(formData, name) {
  const value = formData.get(name);
  return value === null ? '' : String(value).trim();
}

function openAppModal(id = null) {
  const app = id ? getApp(id) : null;
  openModal({
    title: app ? 'Modifica app' : 'Nuova app',
    submitLabel: app ? 'Salva app' : 'Crea app',
    body: `
      <div class="form-grid">
        <label class="field field-full"><span>Nome *</span><input class="input" type="text" name="name" required maxlength="80" value="${esc(app ? app.name : '')}" placeholder="Es. Filo"></label>
        <label class="field"><span>Nicchia</span><input class="input" type="text" name="niche" maxlength="100" value="${esc(app ? app.niche : '')}" placeholder="Es. Micro-journaling italiano"></label>
        <label class="field"><span>Fase</span><select class="select" name="stage">${options(STAGES, app ? app.stage : 'idea', STAGE_LABELS)}</select></label>
        <label class="field"><span>Score /30</span><input class="input" type="number" name="score" min="0" max="30" step="1" value="${app && app.score !== null ? esc(app.score) : ''}" placeholder="0–30"></label>
        <label class="field"><span>Data inizio</span><input class="input" type="date" name="startDate" value="${esc(app ? app.startDate : '')}"></label>
        <label class="field"><span>Ore investite</span><input class="input" type="number" name="hours" min="0" step="0.5" value="${esc(app ? app.hours : 0)}"></label>
        <label class="field"><span>Costo sostenuto (€)</span><input class="input" type="number" name="cost" min="0" step="0.01" value="${esc(app ? app.cost : 0)}"></label>
        <label class="field"><span>Utenti</span><input class="input" type="number" name="users" min="0" step="1" value="${esc(app ? app.users : 0)}"></label>
        <label class="field"><span>D7 %</span><input class="input" type="number" name="d7" min="0" max="100" step="0.1" value="${app && app.d7 !== null ? esc(app.d7) : ''}" placeholder="—"></label>
        <label class="field"><span>D30 %</span><input class="input" type="number" name="d30" min="0" max="100" step="0.1" value="${app && app.d30 !== null ? esc(app.d30) : ''}" placeholder="—"></label>
        <label class="field"><span>Conversione %</span><input class="input" type="number" name="conversion" min="0" max="100" step="0.1" value="${app && app.conversion !== null ? esc(app.conversion) : ''}" placeholder="—"></label>
        <label class="field"><span>Ricavi €</span><input class="input" type="number" name="revenue" min="0" step="0.01" value="${esc(app ? app.revenue : 0)}"></label>
        <label class="field"><span>Prossima revisione</span><input class="input" type="date" name="nextReview" value="${esc(app ? app.nextReview : '')}"></label>
        <label class="field field-full"><span>Prossima azione *</span><input class="input" type="text" name="nextAction" required maxlength="180" value="${esc(app ? app.nextAction : '')}" placeholder="Una sola cosa concreta"></label>
        <label class="field field-full"><span>Kill criteria *</span><input class="input" type="text" name="killCriterion" required maxlength="180" value="${esc(app ? app.killCriterion : '')}" placeholder="Es. D30 < 5% dopo 60 giorni"></label>
        <label class="field field-full"><span>Note</span><textarea class="textarea" name="notes" maxlength="1000">${esc(app ? app.notes : '')}</textarea></label>
      </div>
    `,
    onSubmit: (formData) => {
      const name = formValue(formData, 'name');
      if (!name) return false;
      const payload = {
        name,
        niche: formValue(formData, 'niche'),
        stage: formValue(formData, 'stage') || 'idea',
        score: asNullableNumber(formValue(formData, 'score')),
        startDate: formValue(formData, 'startDate'),
        hours: asNumber(formValue(formData, 'hours'), 0),
        cost: asNumber(formValue(formData, 'cost'), 0),
        users: asNumber(formValue(formData, 'users'), 0),
        d7: asNullableNumber(formValue(formData, 'd7')),
        d30: asNullableNumber(formValue(formData, 'd30')),
        conversion: asNullableNumber(formValue(formData, 'conversion')),
        revenue: asNumber(formValue(formData, 'revenue'), 0),
        nextAction: formValue(formData, 'nextAction'),
        nextReview: formValue(formData, 'nextReview'),
        killCriterion: formValue(formData, 'killCriterion'),
        notes: formValue(formData, 'notes'),
        lastMetricUpdate: todayISO()
      };

      if (app) {
        Object.assign(app, payload);
        toast('App aggiornata.');
      } else {
        const newApp = { id: uid('app'), ...payload };
        state.apps.unshift(newApp);
        if (!state.settings.focusAppId) state.settings.focusAppId = newApp.id;
        toast('App creata. Ora ha una prossima azione.');
      }
      saveState();
      render();
      return true;
    }
  });
}

function openIdeaModal(id = null, prefill = null) {
  const idea = id ? getIdea(id) : null;
  const source = idea || {
    name: prefill && prefill.name ? prefill.name : '',
    niche: '',
    problem: prefill && prefill.problem ? prefill.problem : '',
    channel: '',
    monetization: '',
    decision: 'backlog',
    scores: { demand: 3, differentiation: 3, mvp: 3, monetization: 3, legal: 3, channel: 3 },
    notes: ''
  };

  openModal({
    title: idea ? 'Modifica idea' : 'Nuova idea',
    submitLabel: idea ? 'Salva idea' : 'Crea idea',
    body: `
      <div class="form-grid">
        <label class="field field-full"><span>Nome idea *</span><input class="input" type="text" name="name" required maxlength="90" value="${esc(source.name)}" placeholder="Es. Diario studenti"></label>
        <label class="field"><span>Nicchia</span><input class="input" type="text" name="niche" maxlength="90" value="${esc(source.niche)}" placeholder="Es. Studenti"></label>
        <label class="field"><span>Stato</span><select class="select" name="decision">${options(Object.keys(IDEA_DECISIONS), source.decision, IDEA_DECISIONS)}</select></label>
        <label class="field field-full"><span>Problema</span><textarea class="textarea" name="problem" maxlength="500" placeholder="Una frase. Se non riesci, non è un’idea.">${esc(source.problem)}</textarea></label>
        <label class="field"><span>Canale</span><input class="input" type="text" name="channel" maxlength="120" value="${esc(source.channel)}" placeholder="Es. TikTok + SEO"></label>
        <label class="field"><span>Monetizzazione</span><input class="input" type="text" name="monetization" maxlength="120" value="${esc(source.monetization)}" placeholder="Es. Pro annuale"></label>
        <label class="field field-full"><span>Note</span><textarea class="textarea" name="notes" maxlength="1000">${esc(source.notes)}</textarea></label>
      </div>

      <div class="score-editor">
        <div class="row-between">
          <div><span class="card-label">Scorecard</span><div class="tiny muted">1 = pessimo · 5 = ottimo. Per il rischio legale, 5 = rischio basso.</div></div>
          <span class="badge badge-accent" id="idea-score-total">0/30</span>
        </div>
        <div class="stack-sm" style="margin-top:12px">
          ${SCORE_DEFS.map((def) => {
            const value = clamp(asNumber(source.scores[def.key], 3), 1, 5);
            return `
              <div class="score-edit-row">
                <div><strong>${esc(def.label)}</strong><div class="tiny muted">${esc(def.hint)}</div></div>
                <div class="range-wrap">
                  <input type="range" min="1" max="5" step="1" name="score-${def.key}" value="${value}" data-score-input>
                  <output>${value}</output>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `,
    afterOpen: (dialog) => {
      const update = () => {
        let total = 0;
        dialog.querySelectorAll('[data-score-input]').forEach((input) => {
          total += asNumber(input.value, 1);
          const output = input.parentElement.querySelector('output');
          if (output) output.textContent = input.value;
        });
        const totalEl = dialog.querySelector('#idea-score-total');
        if (totalEl) totalEl.textContent = `${total}/30`;
      };
      dialog.querySelectorAll('[data-score-input]').forEach((input) => input.addEventListener('input', update));
      update();
    },
    onSubmit: (formData) => {
      const name = formValue(formData, 'name');
      if (!name) return false;
      const scores = {};
      SCORE_DEFS.forEach((def) => {
        scores[def.key] = clamp(asNumber(formValue(formData, `score-${def.key}`), 3), 1, 5);
      });
      const payload = {
        name,
        niche: formValue(formData, 'niche'),
        problem: formValue(formData, 'problem'),
        channel: formValue(formData, 'channel'),
        monetization: formValue(formData, 'monetization'),
        decision: formValue(formData, 'decision') || 'backlog',
        scores,
        notes: formValue(formData, 'notes')
      };

      if (idea) {
        Object.assign(idea, payload);
        toast('Idea aggiornata.');
      } else {
        state.ideas.unshift({ id: uid('idea'), ...payload, createdAt: new Date().toISOString() });
        if (prefill && prefill.fromInboxId) {
          state.inbox = state.inbox.filter((item) => item.id !== prefill.fromInboxId);
        }
        toast('Idea creata. Ora ha una scorecard.');
      }
      saveState();
      render();
      return true;
    }
  });
}

function openComplianceModal(id = null) {
  const item = id ? getCompliance(id) : null;
  openModal({
    title: item ? 'Modifica scadenza' : 'Nuova scadenza',
    submitLabel: item ? 'Salva scadenza' : 'Crea scadenza',
    body: `
      <div class="form-grid">
        <label class="field field-full"><span>Cosa *</span><input class="input" type="text" name="title" required maxlength="160" value="${esc(item ? item.title : '')}" placeholder="Es. Privacy policy + termini"></label>
        <label class="field"><span>Categoria</span><select class="select" name="category">${options(COMPLIANCE_CATEGORIES, item ? item.category : 'Fisco')}</select></label>
        <label class="field"><span>App collegata</span><select class="select" name="appId">${appOptions(item ? item.appId : '')}</select></label>
        <label class="field"><span>Scadenza *</span><input class="input" type="date" name="dueDate" required value="${esc(item ? item.dueDate : addDays(todayISO(), 14))}"></label>
        <label class="field"><span>Stato</span><select class="select" name="status">${options(Object.keys(COMPLIANCE_STATUS), item ? item.status : 'todo', COMPLIANCE_STATUS)}</select></label>
        <label class="field"><span>Ricorrenza</span><select class="select" name="recurrence">${options(Object.keys(RECURRENCE_LABELS), item ? item.recurrence : 'none', RECURRENCE_LABELS)}</select></label>
        <label class="field field-full"><span>Note</span><textarea class="textarea" name="notes" maxlength="1000" placeholder="Cosa serve, chi lo fa, cosa non dimenticare.">${esc(item ? item.notes : '')}</textarea></label>
      </div>
      <p class="tiny muted" style="margin-top:10px">Quando spunti una scadenza ricorrente, Bussola crea automaticamente la prossima occorrenza.</p>
    `,
    onSubmit: (formData) => {
      const title = formValue(formData, 'title');
      const dueDate = formValue(formData, 'dueDate');
      if (!title || !dueDate) return false;

      const previousStatus = item ? item.status : 'todo';
      const status = formValue(formData, 'status') || 'todo';
      const payload = {
        title,
        category: formValue(formData, 'category') || 'Altro',
        appId: formValue(formData, 'appId'),
        dueDate,
        status,
        recurrence: formValue(formData, 'recurrence') || 'none',
        notes: formValue(formData, 'notes'),
        completedAt: status === 'done' ? (item && item.completedAt ? item.completedAt : todayISO()) : ''
      };

      let savedItem;
      if (item) {
        Object.assign(item, payload);
        savedItem = item;
        toast('Scadenza aggiornata.');
      } else {
        savedItem = { id: uid('comp'), ...payload };
        state.compliance.unshift(savedItem);
        toast('Scadenza creata.');
      }

      if (status === 'done' && previousStatus !== 'done' && savedItem.recurrence !== 'none') {
        createNextRecurrence(savedItem);
      }

      saveState();
      render();
      return true;
    }
  });
}

function createNextRecurrence(item) {
  const nextDate = nextRecurrenceDate(item.dueDate, item.recurrence);
  if (!nextDate) return null;
  const next = {
    ...item,
    id: uid('comp'),
    dueDate: nextDate,
    status: 'todo',
    completedAt: ''
  };
  state.compliance.push(next);
  return next;
}

function nextRecurrenceDate(iso, recurrence) {
  if (!iso) return '';
  if (recurrence === 'weekly') return addDays(iso, 7);
  if (recurrence === 'monthly') return addMonths(iso, 1);
  if (recurrence === 'quarterly') return addMonths(iso, 3);
  if (recurrence === 'yearly') return addMonths(iso, 12);
  return '';
}

function openDecisionModal(id = null) {
  const item = id ? getDecision(id) : null;
  openModal({
    title: item ? 'Modifica decisione' : 'Nuova decisione',
    submitLabel: item ? 'Salva decisione' : 'Crea decisione',
    body: `
      <div class="form-grid">
        <label class="field field-full"><span>Decisione *</span><input class="input" type="text" name="title" required maxlength="160" value="${esc(item ? item.title : '')}" placeholder="Es. Apro partita IVA ora o dopo?"></label>
        <label class="field"><span>Data</span><input class="input" type="date" name="date" value="${esc(item ? item.date : todayISO())}"></label>
        <label class="field"><span>Stato</span><select class="select" name="status">${options(Object.keys(DECISION_STATUS), item ? item.status : 'proposed', DECISION_STATUS)}</select></label>
        <label class="field field-full"><span>Contesto</span><textarea class="textarea" name="context" maxlength="800" placeholder="Perché questa decisione esiste.">${esc(item ? item.context : '')}</textarea></label>
        <label class="field field-full"><span>Opzioni</span><input class="input" type="text" name="options" maxlength="300" value="${esc(item ? item.options : '')}" placeholder="Es. Ora / dopo la validazione / SRL"></label>
        <label class="field field-full"><span>Scelta</span><input class="input" type="text" name="choice" maxlength="300" value="${esc(item ? item.choice : '')}" placeholder="Cosa hai deciso"></label>
        <label class="field field-full"><span>Perché</span><textarea class="textarea" name="rationale" maxlength="800" placeholder="Il motivo. Tra sei mesi non te lo ricorderai.">${esc(item ? item.rationale : '')}</textarea></label>
        <label class="field"><span>Rivedi il</span><input class="input" type="date" name="reviewDate" value="${esc(item ? item.reviewDate : addDays(todayISO(), 14))}"></label>
        <label class="field field-full"><span>Note</span><textarea class="textarea" name="notes" maxlength="800">${esc(item ? item.notes : '')}</textarea></label>
      </div>
    `,
    onSubmit: (formData) => {
      const title = formValue(formData, 'title');
      if (!title) return false;
      const payload = {
        title,
        date: formValue(formData, 'date') || todayISO(),
        status: formValue(formData, 'status') || 'proposed',
        context: formValue(formData, 'context'),
        options: formValue(formData, 'options'),
        choice: formValue(formData, 'choice'),
        rationale: formValue(formData, 'rationale'),
        reviewDate: formValue(formData, 'reviewDate'),
        notes: formValue(formData, 'notes')
      };
      if (item) {
        Object.assign(item, payload);
        toast('Decisione aggiornata.');
      } else {
        state.decisions.unshift({ id: uid('dec'), ...payload });
        toast('Decisione registrata.');
      }
      saveState();
      render();
      return true;
    }
  });
}

function openRiskModal(id = null) {
  const item = id ? getRisk(id) : null;
  openModal({
    title: item ? 'Modifica rischio' : 'Nuovo rischio',
    submitLabel: item ? 'Salva rischio' : 'Crea rischio',
    body: `
      <div class="form-grid">
        <label class="field field-full"><span>Rischio *</span><input class="input" type="text" name="title" required maxlength="160" value="${esc(item ? item.title : '')}" placeholder="Es. Nessun canale organico funziona"></label>
        <label class="field"><span>Probabilità (1–5)</span><input class="input" type="number" name="probability" min="1" max="5" step="1" value="${esc(item ? item.probability : 3)}" data-risk-input></label>
        <label class="field"><span>Impatto (1–5)</span><input class="input" type="number" name="impact" min="1" max="5" step="1" value="${esc(item ? item.impact : 3)}" data-risk-input></label>
        <label class="field"><span>Stato</span><select class="select" name="status">${options(Object.keys(RISK_STATUS), item ? item.status : 'open', RISK_STATUS)}</select></label>
        <label class="field"><span>App collegata</span><select class="select" name="appId">${appOptions(item ? item.appId : '')}</select></label>
        <label class="field field-full"><span>Mitigazione</span><textarea class="textarea" name="mitigation" maxlength="800" placeholder="La contromisura concreta. Non “stare attenti”.">${esc(item ? item.mitigation : '')}</textarea></label>
        <label class="field field-full"><span>Note</span><textarea class="textarea" name="notes" maxlength="800">${esc(item ? item.notes : '')}</textarea></label>
      </div>
      <div class="risk-preview" id="risk-preview"></div>
    `,
    afterOpen: (dialog) => {
      const update = () => {
        const probability = clamp(asNumber(dialog.querySelector('[name="probability"]').value, 1), 1, 5);
        const impact = clamp(asNumber(dialog.querySelector('[name="impact"]').value, 1), 1, 5);
        const score = probability * impact;
        const tone = score >= 15 ? 'high' : score >= 8 ? 'mid' : 'low';
        const preview = dialog.querySelector('#risk-preview');
        if (preview) preview.innerHTML = `<span class="risk-score ${tone}">${score}</span><span class="tiny muted">Probabilità ${probability} × impatto ${impact}</span>`;
      };
      dialog.querySelectorAll('[data-risk-input]').forEach((input) => input.addEventListener('input', update));
      update();
    },
    onSubmit: (formData) => {
      const title = formValue(formData, 'title');
      if (!title) return false;
      const payload = {
        title,
        probability: clamp(Math.round(asNumber(formValue(formData, 'probability'), 3)), 1, 5),
        impact: clamp(Math.round(asNumber(formValue(formData, 'impact'), 3)), 1, 5),
        status: formValue(formData, 'status') || 'open',
        appId: formValue(formData, 'appId'),
        mitigation: formValue(formData, 'mitigation'),
        notes: formValue(formData, 'notes')
      };
      if (item) {
        Object.assign(item, payload);
        toast('Rischio aggiornato.');
      } else {
        state.risks.unshift({ id: uid('risk'), ...payload });
        toast('Rischio registrato.');
      }
      saveState();
      render();
      return true;
    }
  });
}

/* --------------------------------------------------------------- azioni CRUD */

async function deleteApp(id) {
  const app = getApp(id);
  if (!app) return;
  const ok = await askConfirm({
    title: 'Eliminare questa app?',
    body: `“${app.name}” verrà rimossa dal portfolio. Le scadenze e i rischi collegati resteranno, ma senza app.`,
    confirmLabel: 'Elimina app'
  });
  if (!ok) return;
  state.apps = state.apps.filter((item) => item.id !== id);
  state.compliance.forEach((item) => { if (item.appId === id) item.appId = ''; });
  state.risks.forEach((item) => { if (item.appId === id) item.appId = ''; });
  if (state.settings.focusAppId === id) state.settings.focusAppId = state.apps[0]?.id || null;
  saveState();
  render();
  toast('App eliminata.');
}

async function deleteIdea(id) {
  const idea = getIdea(id);
  if (!idea) return;
  const ok = await askConfirm({
    title: 'Eliminare questa idea?',
    body: `“${idea.name}” e la sua scorecard verranno eliminate.`,
    confirmLabel: 'Elimina idea'
  });
  if (!ok) return;
  state.ideas = state.ideas.filter((item) => item.id !== id);
  saveState();
  render();
  toast('Idea eliminata.');
}

async function deleteCompliance(id) {
  const item = getCompliance(id);
  if (!item) return;
  const ok = await askConfirm({
    title: 'Eliminare questa scadenza?',
    body: `“${item.title}” verrà rimossa. Se è ricorrente, le occorrenze future già create restano.`,
    confirmLabel: 'Elimina scadenza'
  });
  if (!ok) return;
  state.compliance = state.compliance.filter((entry) => entry.id !== id);
  saveState();
  render();
  toast('Scadenza eliminata.');
}

async function deleteDecision(id) {
  const item = getDecision(id);
  if (!item) return;
  const ok = await askConfirm({
    title: 'Eliminare questa decisione?',
    body: `“${item.title}” verrà rimossa dal registro.`,
    confirmLabel: 'Elimina decisione'
  });
  if (!ok) return;
  state.decisions = state.decisions.filter((entry) => entry.id !== id);
  saveState();
  render();
  toast('Decisione eliminata.');
}

async function deleteRisk(id) {
  const item = getRisk(id);
  if (!item) return;
  const ok = await askConfirm({
    title: 'Eliminare questo rischio?',
    body: `“${item.title}” verrà rimosso dal registro.`,
    confirmLabel: 'Elimina rischio'
  });
  if (!ok) return;
  state.risks = state.risks.filter((entry) => entry.id !== id);
  saveState();
  render();
  toast('Rischio eliminato.');
}

function promoteIdea(id) {
  const idea = getIdea(id);
  if (!idea) return;
  const total = scoreTotal(idea);
  const proceed = total >= 24 || window.confirm(`Questa idea ha ${total}/30, sotto la soglia di 24. Promuoverla comunque?`);
  if (!proceed) return;

  const newApp = {
    id: uid('app'),
    name: idea.name,
    niche: idea.niche,
    stage: 'validation',
    score: total,
    startDate: todayISO(),
    hours: 0,
    cost: 0,
    users: 0,
    d7: null,
    d30: null,
    conversion: null,
    revenue: 0,
    nextAction: 'Landing page + 5 interviste',
    nextReview: addDays(todayISO(), 7),
    killCriterion: 'Meno di 20 iscritti in 30 giorni',
    notes: idea.problem,
    lastMetricUpdate: todayISO()
  };
  state.apps.unshift(newApp);
  idea.decision = 'promossa';
  if (!state.settings.focusAppId) state.settings.focusAppId = newApp.id;
  saveState();
  navigate('portfolio');
  toast('Idea promossa ad app. Ora ha una prossima azione.');
}

function toggleCompliance(id) {
  const item = getCompliance(id);
  if (!item) return;
  if (item.status === 'done') {
    item.status = 'todo';
    item.completedAt = '';
    toast('Scadenza riaperta.');
  } else {
    item.status = 'done';
    item.completedAt = todayISO();
    if (item.recurrence !== 'none') {
      const next = createNextRecurrence(item);
      if (next) toast(`Fatto. Prossima occorrenza: ${fmtDate(next.dueDate)}.`);
      else toast('Fatto.');
    } else {
      toast('Scadenza completata.');
    }
  }
  saveState();
  render();
}

function confirmDecision(id) {
  const item = getDecision(id);
  if (!item) return;
  item.status = 'confirmed';
  if (!item.choice) item.choice = 'Decisa';
  saveState();
  render();
  toast('Decisione segnata come decisa.');
}

function mitigateRisk(id) {
  const item = getRisk(id);
  if (!item) return;
  item.status = 'mitigated';
  saveState();
  render();
  toast('Rischio segnato come mitigato.');
}

function inboxToIdea(id) {
  const item = state.inbox.find((entry) => entry.id === id);
  if (!item) return;
  openIdeaModal(null, { name: item.text, problem: '', fromInboxId: item.id });
}

/* ------------------------------------------------------------ aggiornamenti */

function renderPortfolioList() {
  const el = $('#portfolio-list');
  if (!el) return;
  el.innerHTML = portfolioListHtml();
  hydrateIcons(el);
}

function renderIdeasList() {
  const el = $('#ideas-list');
  if (!el) return;
  el.innerHTML = ideasListHtml();
  hydrateIcons(el);
}

function focusInbox() {
  if (activeView !== 'dashboard') navigate('dashboard');
  setTimeout(() => {
    const input = document.querySelector('[data-form="add-inbox"] input');
    if (input) input.focus();
  }, 60);
}

/* ---------------------------------------------------------------- eventi */

async function handleClick(event) {
  const nav = event.target.closest('[data-nav]');
  if (nav) {
    event.preventDefault();
    navigate(nav.dataset.nav);
    return;
  }

  const target = event.target.closest('[data-action]');
  if (!target) return;

  const action = target.dataset.action;
  const id = target.dataset.id || '';

  if (target.matches('input[type="checkbox"]') && action === 'toggle-top3') return;

  switch (action) {
    case 'toggle-theme': {
      const dark = document.documentElement.dataset.theme === 'dark';
      state.settings.theme = dark ? 'light' : 'dark';
      saveState();
      applyTheme();
      if (activeView === 'settings') render();
      break;
    }
    case 'close-modal': {
      const dialog = target.closest('dialog');
      if (dialog) dialog.close();
      break;
    }
    case 'dismiss-intro':
      state.settings.introDismissed = true;
      saveState();
      render();
      break;
    case 'focus-inbox':
      focusInbox();
      break;
    case 'add-app':
      openAppModal();
      break;
    case 'edit-app':
      openAppModal(id);
      break;
    case 'delete-app':
      await deleteApp(id);
      break;
    case 'add-idea':
      openIdeaModal();
      break;
    case 'edit-idea':
      openIdeaModal(id);
      break;
    case 'delete-idea':
      await deleteIdea(id);
      break;
    case 'promote-idea':
      promoteIdea(id);
      break;
    case 'add-compliance':
      openComplianceModal();
      break;
    case 'edit-compliance':
      openComplianceModal(id);
      break;
    case 'delete-compliance':
      await deleteCompliance(id);
      break;
    case 'toggle-compliance':
      toggleCompliance(id);
      break;
    case 'add-decision':
      openDecisionModal();
      break;
    case 'edit-decision':
      openDecisionModal(id);
      break;
    case 'delete-decision':
      await deleteDecision(id);
      break;
    case 'confirm-decision':
      confirmDecision(id);
      break;
    case 'add-risk':
      openRiskModal();
      break;
    case 'edit-risk':
      openRiskModal(id);
      break;
    case 'delete-risk':
      await deleteRisk(id);
      break;
    case 'mitigate-risk':
      mitigateRisk(id);
      break;
    case 'delete-top3':
      state.settings.top3 = state.settings.top3.filter((item) => item.id !== id);
      saveState();
      render();
      break;
    case 'delete-inbox':
      state.inbox = state.inbox.filter((item) => item.id !== id);
      saveState();
      render();
      break;
    case 'inbox-to-idea':
      inboxToIdea(id);
      break;
    case 'set-filter': {
      const group = target.dataset.group;
      const value = target.dataset.value || 'all';
      if (group === 'portfolio') portfolioFilter = value;
      if (group === 'ideas') ideaFilter = value;
      if (group === 'compliance') complianceFilter = value;
      if (group === 'decisions') decisionFilter = value;
      if (group === 'risks') riskFilter = value;
      render();
      break;
    }
    case 'toggle-review-step': {
      const index = asNumber(target.dataset.step, -1);
      const steps = state.settings.reviewChecklist.steps;
      if (index >= 0 && index < steps.length) {
        steps[index] = !steps[index];
        saveState();
        render();
      }
      break;
    }
    case 'export-json':
      exportJSON();
      break;
    case 'export-md':
      exportMarkdown();
      break;
    case 'import-json': {
      const input = $('#import-file');
      if (input) input.click();
      break;
    }
    case 'reset-demo':
      await resetDemo();
      break;
    case 'wipe-data':
      await wipeData();
      break;
    case 'install-app':
      await installApp();
      break;
    default:
      break;
  }
}

function handleChange(event) {
  const target = event.target;

  if (target.matches('[data-action="toggle-top3"]')) {
    const item = state.settings.top3.find((entry) => entry.id === target.dataset.id);
    if (item) {
      item.done = target.checked;
      saveState();
      render();
    }
    return;
  }

  if (target.id === 'import-file') {
    const file = target.files && target.files[0];
    target.value = '';
    if (file) importBackup(file);
  }
}

function handleInput(event) {
  const target = event.target;

  if (target.matches('[data-search="portfolio"]')) {
    searchPortfolio = target.value;
    renderPortfolioList();
  }

  if (target.matches('[data-search="ideas"]')) {
    searchIdeas = target.value;
    renderIdeasList();
  }
}

async function handleSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;

  if (form.id === 'modal-form') {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (!modalSubmit) return;
    try {
      const result = await modalSubmit(new FormData(form), form);
      if (result !== false) form.closest('dialog').close();
    } catch (error) {
      console.error(error);
      toast('Qualcosa è andato storto. Riprova.');
    }
    return;
  }

  const kind = form.dataset.form;
  if (!kind) return;
  event.preventDefault();
  if (!form.reportValidity()) return;

  if (kind === 'add-top3') {
    const text = String(new FormData(form).get('text') || '').trim();
    if (!text) return;
    if (state.settings.top3.length >= 3) {
      toast('Hai già 3 priorità. Completa o rimuovi una.');
      return;
    }
    state.settings.top3.push({ id: uid('top'), text, done: false });
    saveState();
    render();
    toast('Priorità aggiunta.');
    return;
  }

  if (kind === 'add-inbox') {
    const text = String(new FormData(form).get('text') || '').trim();
    if (!text) return;
    state.inbox.unshift({ id: uid('inbox'), text, createdAt: new Date().toISOString() });
    saveState();
    render();
    toast('Catturato. Lo smisterai venerdì.');
    return;
  }

  if (kind === 'settings') {
    const formData = new FormData(form);
    state.settings.ownerName = formValue(formData, 'ownerName');
    state.settings.studioName = formValue(formData, 'studioName') || 'Il mio studio';
    state.settings.north = formValue(formData, 'north');
    state.settings.focusAppId = formValue(formData, 'focusAppId') || null;
    state.settings.hoursWeek = clamp(asNumber(formValue(formData, 'hoursWeek'), 8), 1, 168);
    state.settings.budget90 = Math.max(0, asNumber(formValue(formData, 'budget90'), 0));
    state.settings.partitaIva = formValue(formData, 'partitaIva') || 'later';
    state.settings.channel = formValue(formData, 'channel') || 'pwa';
    state.settings.theme = formValue(formData, 'theme') || 'system';
    saveState();
    applyTheme();
    render();
    toast('Impostazioni salvate.');
    return;
  }

  if (kind === 'review') {
    saveReview(new FormData(form));
  }
}

/* ------------------------------------------------------------- rito: salva */

function mondayISO(iso) {
  const d = parseDate(iso) || new Date();
  const day = d.getDay();
  const diff = (day + 6) % 7;
  d.setDate(d.getDate() - diff);
  return toISODate(d);
}

function saveReview(formData) {
  const apps = activeApps();

  apps.forEach((app) => {
    app.users = Math.max(0, asNumber(formValue(formData, `metric-${app.id}-users`), app.users));
    app.d7 = asNullableNumber(formValue(formData, `metric-${app.id}-d7`));
    app.d30 = asNullableNumber(formValue(formData, `metric-${app.id}-d30`));
    app.revenue = Math.max(0, asNumber(formValue(formData, `metric-${app.id}-revenue`), app.revenue));
    app.lastMetricUpdate = todayISO();
  });

  const top3 = [];
  for (let index = 0; index < 3; index += 1) {
    const text = formValue(formData, `top3-${index}`);
    if (!text) continue;
    top3.push({
      id: formValue(formData, `top3-${index}-id`) || uid('top'),
      text,
      done: formData.get(`top3-${index}-done`) === 'on'
    });
  }

  const focusId = formValue(formData, 'focusAppId') || '';
  const focusApp = focusId ? getApp(focusId) : getFocusApp();
  const energy = clamp(asNumber(formValue(formData, 'energy'), 3), 1, 5);

  const review = {
    id: uid('review'),
    date: todayISO(),
    createdAt: new Date().toISOString(),
    weekStart: mondayISO(todayISO()),
    wins: formValue(formData, 'wins'),
    blockers: formValue(formData, 'blockers'),
    notes: formValue(formData, 'notes'),
    energy,
    focusAppId: focusApp ? focusApp.id : '',
    focusName: focusApp ? focusApp.name : '',
    top3,
    apps: state.apps.map((app) => ({
      id: app.id,
      name: app.name,
      stage: app.stage,
      users: app.users,
      d7: app.d7,
      d30: app.d30,
      revenue: app.revenue
    })),
    openCompliance: openComplianceItems().length,
    overdueCompliance: overdueComplianceItems().length,
    openRisks: state.risks.filter((risk) => risk.status === 'open').length,
    highRisks: state.risks.filter((risk) => risk.status === 'open' && riskScore(risk) >= 15).length
  };

  state.reviews.unshift(review);
  state.reviews = state.reviews.slice(0, 104);
  state.settings.focusAppId = focusApp ? focusApp.id : null;
  state.settings.top3 = top3;
  state.settings.reviewChecklist = { date: todayISO(), steps: [true, true, true, true, true] };

  saveState();
  render();
  toast('Revisione salvata. La settimana riparte da qui.');
}

/* ------------------------------------------------------------ export / import */

function downloadFile(filename, content, type = 'application/json') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

function exportJSON() {
  const payload = {
    app: 'bussola',
    version: VERSION,
    exportedAt: new Date().toISOString(),
    data: state
  };
  downloadFile(`bussola-backup-${todayISO()}.json`, JSON.stringify(payload, null, 2), 'application/json');
  toast('Backup JSON esportato.');
}

function markdownCell(value) {
  return String(value ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

function generateMarkdown() {
  const lines = [];
  const focus = getFocusApp();
  const openItems = openComplianceItems();
  const overdue = overdueComplianceItems();
  const active = activeApps();

  lines.push(`# ${state.settings.studioName} — Bussola`);
  lines.push('');
  lines.push(`_Esportato il ${fmtLongDate(todayISO())}_`);
  lines.push('');
  lines.push('## Nord a 12 mesi');
  lines.push('');
  lines.push(state.settings.north || '—');
  lines.push('');
  lines.push('## Focus attuale');
  lines.push('');
  if (focus) {
    lines.push(`**${focus.name}** — ${focus.nextAction || 'nessuna prossima azione'}`);
    lines.push('');
    lines.push(`- Fase: ${STAGE_LABELS[focus.stage] || focus.stage}`);
    lines.push(`- Kill criteria: ${focus.killCriterion || 'non definito'}`);
  } else {
    lines.push('—');
  }
  lines.push('');
  lines.push('## Top 3');
  lines.push('');
  if (state.settings.top3.length) {
    state.settings.top3.forEach((item) => lines.push(`- [${item.done ? 'x' : ' '}] ${item.text}`));
  } else {
    lines.push('—');
  }
  lines.push('');
  lines.push('## Portfolio');
  lines.push('');
  lines.push('| App | Fase | Utenti | D7 | D30 | Ricavi | Prossima azione | Kill criteria |');
  lines.push('|---|---|---:|---:|---:|---:|---|---|');
  state.apps.forEach((app) => {
    lines.push(`| ${markdownCell(app.name)} | ${markdownCell(STAGE_LABELS[app.stage] || app.stage)} | ${fmtNum(app.users)} | ${fmtPct(app.d7)} | ${fmtPct(app.d30)} | ${fmtEuro(app.revenue)} | ${markdownCell(app.nextAction)} | ${markdownCell(app.killCriterion)} |`);
  });
  lines.push('');
  lines.push(`App attive: ${active.length}. Scadenze aperte: ${openItems.length}, di cui scadute: ${overdue.length}.`);
  lines.push('');
  lines.push('## Idee');
  lines.push('');
  lines.push('| Idea | Nicchia | Score | Stato | Canale |');
  lines.push('|---|---|---:|---|---|');
  state.ideas.forEach((idea) => {
    lines.push(`| ${markdownCell(idea.name)} | ${markdownCell(idea.niche)} | ${scoreTotal(idea)}/30 | ${markdownCell(IDEA_DECISIONS[idea.decision])} | ${markdownCell(idea.channel)} |`);
  });
  lines.push('');
  lines.push('## Scadenze');
  lines.push('');
  lines.push('| Cosa | Categoria | Scadenza | Stato | Ricorrenza |');
  lines.push('|---|---|---|---|---|');
  state.compliance.forEach((item) => {
    lines.push(`| ${markdownCell(item.title)} | ${markdownCell(item.category)} | ${fmtDate(item.dueDate)} | ${markdownCell(COMPLIANCE_STATUS[item.status])} | ${markdownCell(RECURRENCE_LABELS[item.recurrence])} |`);
  });
  lines.push('');
  lines.push('## Decisioni');
  lines.push('');
  state.decisions.forEach((item) => {
    lines.push(`### ${item.title}`);
    lines.push('');
    lines.push(`- Data: ${fmtDate(item.date)}`);
    lines.push(`- Stato: ${DECISION_STATUS[item.status]}`);
    if (item.options) lines.push(`- Opzioni: ${item.options}`);
    if (item.choice) lines.push(`- Scelta: ${item.choice}`);
    if (item.rationale) lines.push(`- Perché: ${item.rationale}`);
    if (item.reviewDate) lines.push(`- Rivedi il: ${fmtDate(item.reviewDate)}`);
    lines.push('');
  });
  lines.push('## Rischi');
  lines.push('');
  lines.push('| Rischio | P | I | Punteggio | Stato | Mitigazione |');
  lines.push('|---|---:|---:|---:|---|---|');
  state.risks.forEach((risk) => {
    lines.push(`| ${markdownCell(risk.title)} | ${risk.probability} | ${risk.impact} | ${riskScore(risk)} | ${markdownCell(RISK_STATUS[risk.status])} | ${markdownCell(risk.mitigation)} |`);
  });
  lines.push('');
  lines.push('## Revisioni');
  lines.push('');
  if (state.reviews.length) {
    state.reviews.slice(0, 12).forEach((review) => {
      const done = Array.isArray(review.top3) ? review.top3.filter((item) => item.done).length : 0;
      const total = Array.isArray(review.top3) ? review.top3.length : 0;
      lines.push(`- **${fmtDate(review.date)}** — focus: ${review.focusName || '—'} · energia ${review.energy}/5 · priorità ${done}/${total}`);
      if (review.wins) lines.push(`  - Ha funzionato: ${review.wins}`);
      if (review.blockers) lines.push(`  - Ha bloccato: ${review.blockers}`);
    });
  } else {
    lines.push('—');
  }
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('Generato da Bussola. I dati restano nel browser; questo file è un backup leggibile.');
  lines.push('');
  return lines.join('\n');
}

function exportMarkdown() {
  downloadFile(`bussola-riepilogo-${todayISO()}.md`, generateMarkdown(), 'text/markdown');
  toast('Riepilogo Markdown esportato.');
}

async function importBackup(file) {
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const raw = parsed && parsed.data ? parsed.data : parsed;
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.apps)) {
      throw new Error('Formato non riconosciuto');
    }

    const ok = await askConfirm({
      title: 'Importare il backup?',
      body: 'I dati attuali di Bussola verranno sostituiti con quelli del file. Esporta prima un backup se non sei sicuro.',
      confirmLabel: 'Importa'
    });
    if (!ok) return;

    state = normalizeState(raw);
    saveState();
    applyTheme();
    render();
    toast('Backup importato.');
  } catch (error) {
    console.warn('Bussola: import fallito.', error);
    toast('File non valido. Serve un backup JSON di Bussola.');
  }
}

async function resetDemo() {
  const theme = state.settings.theme;
  const ok = await askConfirm({
    title: 'Ripristinare i dati di esempio?',
    body: 'Tutti i dati attuali verranno sostituiti con il set iniziale di Bussola. Esporta prima un backup se ti serve.',
    confirmLabel: 'Ripristina'
  });
  if (!ok) return;
  state = seedState();
  state.settings.theme = theme;
  saveState();
  applyTheme();
  render();
  toast('Dati di esempio ripristinati.');
}

async function wipeData() {
  const theme = state.settings.theme;
  const ok = await askConfirm({
    title: 'Svuotare tutto?',
    body: 'Portfolio, idee, scadenze, decisioni, rischi e revisioni verranno cancellati da questo browser. L’operazione non si può annullare.',
    confirmLabel: 'Svuota tutto'
  });
  if (!ok) return;
  state = emptyState();
  state.settings.theme = theme;
  saveState();
  applyTheme();
  navigate('dashboard');
  toast('Dati cancellati. Bussola riparte da zero.');
}

async function installApp() {
  if (!deferredPrompt) {
    toast('Per installare: menu del browser → Installa app / Aggiungi a Home.');
    return;
  }
  const promptEvent = deferredPrompt;
  deferredPrompt = null;
  promptEvent.prompt();
  try {
    const choice = await promptEvent.userChoice;
    if (choice && choice.outcome === 'accepted') toast('Bussola installata.');
    else toast('Installazione annullata.');
  } catch {
    toast('Installazione non disponibile. Usa il menu del browser.');
  }
}

/* -------------------------------------------------------------------- avvio */

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}









