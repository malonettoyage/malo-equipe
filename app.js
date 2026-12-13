// App d'équipe Malo Nettoyage — écrans (design « variante épurée », v10)
// Règle : jamais de prix, de facture, de salaire ni d'IBAN. Seulement des heures.
(function () {
  const S = window.Store;
  const $app = document.getElementById('app');
  const pad = n => String(n).padStart(2, '0');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const JC = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];
  const JL = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const MC = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const now = () => (S.maintenant ? S.maintenant() : Date.now());
  const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const at = (date, t) => { const d = parseD(date); const [h, m] = t.split(':').map(Number); d.setHours(h, m, 0, 0); return d.getTime(); };
  const hhmm = t => String(t || '').slice(0, 5);
  const clock = ms => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const dur = ms => { const m = Math.max(0, Math.round(ms / 60000)); return `${Math.floor(m / 60)} h ${pad(m % 60)}`; };
  const durC = (a, b) => { const m = Math.round((at('2000-01-01', b) - at('2000-01-01', a)) / 60000); return m % 60 ? `${Math.floor(m / 60)} h ${pad(m % 60)}` : `${m / 60} h`; };
  const chrono = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; };
  const today = () => S.iso(new Date());
  const ddmm = s => { const d = typeof s === 'string' ? parseD(s) : new Date(s); return `${d.getDate()}.${pad(d.getMonth() + 1)}`; };
  const jourC = s => { const d = typeof s === 'string' ? parseD(s) : new Date(s); return `${JC[d.getDay()]} ${ddmm(s)}`; };
  const jourL = s => { const d = parseD(s); return `${cap(JOURS[d.getDay()])} ${d.getDate()} ${MOIS[d.getMonth()]}`; };
  const weekNo = d => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y) / 864e5 + 1) / 7); };
  const monday = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  const weekLab = m => { const e = S.addDays(m, 6); return m.getMonth() === e.getMonth() ? `${m.getDate()} – ${e.getDate()} ${MC[e.getMonth()]}` : `${m.getDate()} ${MC[m.getMonth()]} – ${e.getDate()} ${MC[e.getMonth()]}`; };
  const quand = ms => { const d = new Date(ms); const j = S.iso(d); return j === today() ? `aujourd'hui ${clock(ms)}` : j === S.iso(S.addDays(new Date(), -1)) ? `hier ${clock(ms)}` : `${jourC(j).toLowerCase()} ${clock(ms)}`; };

  const svg = (p, f) => `<svg viewBox="0 0 24 24" fill="${f ? 'currentColor' : 'none'}" stroke="${f ? 'none' : 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const I = {
    bell: svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
    cal: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
    clock: svg('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
    user: svg('<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
    users: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
    home: svg('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
    back: svg('<path d="M15 18l-6-6 6-6"/>'),
    chev: svg('<path d="M9 18l6-6-6-6"/>'),
    nav: svg('<path d="M3 11 22 2l-9 19-2-8z"/>'),
    tel: svg('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>'),
    cam: svg('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/>'),
    alert: svg('<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>'),
    wrench: svg('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'),
    msg: svg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    check: svg('<path d="M20 6 9 17l-5-5"/>'),
    ban: svg('<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>'),
    pen: svg('<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>'),
    share: svg('<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13"/>'),
    up: svg('<path d="M12 19V5M5 12l7-7 7 7"/>'),
    mic: svg('<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>'),
    dots: svg('<circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/>', true),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    x: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
    arrow: svg('<path d="M5 12h14M12 5l7 7-7 7"/>'),
    upd: svg('<path d="m18 15-6-6-6 6"/>'),
    down: svg('<path d="m6 9 6 6 6-6"/>'),
  };

  // ---------- petits morceaux ----------
  const patron = () => !!(S.estPatron && S.estPatron());
  const svc = c => S.service(typeof c === 'string' ? c : c.service);
  const dotC = col => `<span class="dot" style="background:${esc(col)}"></span>`;
  const dotS = c => dotC(svc(c).couleur);
  const urgent = c => !!(c && (c.extreme_urgent || svc(c).urgence));
  const ini = p => (String(p || '?').trim().slice(0, 2) || '?').toUpperCase();
  const AVC = ['#2D5A43', '#8A5210', '#3B5B8C', '#6B4E8C', '#5A5F5B', '#8D4466'];
  const avCol = id => { let h = 0; String(id).split('').forEach(ch => { h = (h * 31 + ch.charCodeAt(0)) >>> 0; }); return AVC[h % AVC.length]; };
  const av = (id, cls = '') => { const e = S.employe(id); return `<span class="av ${cls}" style="background:${e.statut === 'attente' ? '#6E726F' : avCol(id)}">${esc(ini(e.prenom))}</span>`; };
  const avec = c => { const o = (c.equipe || []).filter(id => id !== S.moi().id).map(id => S.employe(id).prenom); return o.length ? 'avec ' + o.join(', ') : 'seul'; };
  const noms = c => (c.equipe || []).map(id => S.employe(id).prenom).join(', ') || 'personne';
  const lenP = p => (p.fin || now()) - p.debut;
  const mesFinis = c => S.pointages(c.id).filter(p => p.fin);
  const svcLabel = c => `${dotS(c)}${esc(svc(c).nom)}`;
  const ville = c => esc(String(c.npa_ville || '').replace(/^\d+\s*/, ''));
  const piecesDe = cid => { const r = [...new Set(S.checklist(cid).map(k => k.piece).filter(p => p && p !== 'Partout'))]; ['Cuisine', 'Salle de bain', 'Salon', 'Entrée', 'Chambre', 'WC', 'Balcon'].forEach(p => { if (!r.includes(p)) r.push(p); }); return r; };
  const CAT = { materiel: ['Matériel', 'wrench'], casse: ['Casse', 'alert'], avant_apres: ['Avant / Après', 'cam'], autre: ['Autre', 'msg'] };
  const TYPE = { avant: 'Avant', apres: 'Après', probleme: 'Problème' };

  let timer = null;
  function toast(t, ok = true) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = (ok ? I.check : '') + esc(t); document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
  // retour fort : son court (et vibration si le téléphone sait le faire)
  let actx = null;
  function bip(hi) {
    try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) {}
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(); o.connect(g); g.connect(actx.destination);
      o.frequency.value = hi ? 880 : 660; g.gain.setValueAtTime(0.0001, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.25, actx.currentTime + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.22);
      o.start(); o.stop(actx.currentTime + 0.25);
    } catch (e) {}
  }

  // ---------- navigation : le bouton ‹ revient à l'écran d'avant ----------
  const pile = [location.hash || '#/'];
  function retour(def) { if (pile.length > 1) history.back(); else location.hash = def || '#/'; }
  const backBtn = (def) => `<button class="round" data-act="back" data-def="${def || '#/'}" aria-label="Retour">${I.back}</button>`;

  const tabs = on => {
    const t = patron() ? [['', 'home', "Aujourd'hui"], ['planning', 'cal', 'Planning'], ['heures', 'clock', 'Heures'], ['equipe', 'users', 'Équipe']]
      : [['', 'cal', 'Planning'], ['heures', 'clock', 'Heures'], ['moi', 'user', 'Moi']];
    return `<nav class="tabs">${t.map(([h, i, l]) => `<a href="#/${h}" class="${on === h ? 'on' : ''}">${I[i]}${l}</a>`).join('')}</nav>`;
  };
  const mini = () => {
    if (patron()) return ''; const o = S.pointageOuvert(); if (!o) return ''; const c = S.chantier(o.chantier_id); if (!c) return '';
    return `<button class="mini tap" data-go="#/c/${c.id}"><span class="dot"></span><span class="a">${esc(c.adresse)}</span><b data-chrono="${o.debut}">${chrono(now() - o.debut)}</b><span class="round">${I.chev}</span></button>`;
  };
  const bell = () => { const n = S.notifications().filter(x => !x.lu).length; return `<a class="round" href="#/notifs" aria-label="Notifications">${I.bell}${n ? '<span class="ndot"></span>' : ''}</a>`; };
  const offline = () => navigator.onLine ? '' : `<div class="offline">${I.alert}<span>Pas de réseau : tout est gardé sur le téléphone et partira à la prochaine ouverture avec réseau.</span></div>`;
  const majTxt = () => S.mode === 'demo' ? '' : S.synchro() ? `<div class="upd">Mis à jour à ${clock(S.synchro())}</div>` : '';

  // ---------- feuilles du bas ----------
  function openSheet(html, init) {
    closeSheet();
    const dim = document.createElement('div'); dim.className = 'dim'; dim.onclick = () => { if (!dim.dataset.lock) closeSheet(); };
    const sh = document.createElement('div'); sh.className = 'sheet'; sh.innerHTML = `<div class="grab"></div>${html}`;
    sh.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeSheet(); });
    document.body.append(dim, sh); init && init(sh, dim);
  }
  function closeSheet() { document.querySelectorAll('.dim,.sheet').forEach(x => x.remove()); }
  // question oui / non, toujours avec de gros boutons
  function ask(titre, texte, oui, opt = {}) {
    return new Promise(res => {
      openSheet(`<div class="h2" style="font-size:24px">${esc(titre)}</div>${texte ? `<div class="sub" style="font-size:16px;line-height:1.45;margin-top:8px">${texte}</div>` : ''}
        <button class="btn ${opt.danger ? 'redbg' : ''}" style="margin-top:22px" id="ok">${esc(oui)}</button><button class="btn light" style="margin-top:10px" id="no">${esc(opt.non || 'Annuler')}</button>`, (sh, dim) => {
        sh.querySelector('#ok').onclick = () => { closeSheet(); res(true); };
        sh.querySelector('#no').onclick = () => { closeSheet(); res(false); };
        dim.onclick = () => { closeSheet(); res(false); };
      });
    });
  }
  function sheetIti(c) {
    const a = encodeURIComponent(`${c.adresse}, ${c.npa_ville}`);
    openSheet(`<div class="sh"><div class="h2" style="font-size:24px">Ouvrir avec</div><button class="cancel" data-close>Annuler</button></div>
      <div class="sub">${esc(c.adresse)}, ${esc(c.npa_ville)}</div>
      <div style="margin-top:10px">${[['Plans', `https://maps.apple.com/?daddr=${a}`], ['Google Maps', `https://www.google.com/maps/dir/?api=1&destination=${a}`], ['Waze', `https://waze.com/ul?q=${a}&navigate=yes`]]
        .map(([n, u]) => `<a class="opt" href="${u}" target="_blank" rel="noopener" data-close>${I.nav}${n}</a>`).join('')}</div>`);
  }

  // ---------- PLANNING (employé et patron) ----------
  let pv = null; // 'jour' | 'avenir' | 'hist'
  function vPlanning() {
    const P = patron(); if (!pv || (P && pv === 'jour')) pv = P ? 'avenir' : 'jour';
    const segs = (P ? [['avenir', 'À venir'], ['hist', 'Historique']] : [['jour', "Aujourd'hui"], ['avenir', 'À venir'], ['hist', 'Historique']])
      .map(([k, t]) => `<button data-act="pv" data-v="${k}" class="${pv === k ? 'on' : ''}">${t}</button>`).join('');
    const right = P ? `<button class="round green" data-go="#/nouveau" aria-label="Nouveau chantier">${I.plus}</button>` : bell();
    let head, body;
    if (pv === 'jour') {
      const cs = S.chantiers().filter(c => c.date === today());
      head = `<div class="top"><div><div class="h1">Aujourd'hui</div><div class="sub">${jourL(today())} · ${cs.length ? `${cs.length} chantier${cs.length > 1 ? 's' : ''}` : 'aucun chantier'}</div></div>${right}</div>`;
      body = vJour(cs);
    } else if (pv === 'avenir') {
      const fin = S.iso(S.addDays(new Date(), 14));
      const cs = S.chantiers().filter(c => c.date > (P ? S.iso(S.addDays(new Date(), -1)) : today()) && c.date <= fin);
      head = `<div class="top"><div><div class="h1">À venir</div><div class="sub">${P ? "Aujourd'hui et les 14 prochains jours" : 'Les 14 prochains jours'}</div></div>${right}</div>`;
      const days = [...new Set(cs.map(c => c.date))];
      body = days.length ? days.map(d => `<div class="lab">${d === today() ? "Aujourd'hui" : jourL(d)}<span>${cs.filter(c => c.date === d).length}</span></div><div class="list">${cs.filter(c => c.date === d).map(c => row(c, P)).join('')}</div>`).join('')
        : `<div class="empty">${''}<div class="ill">${I.sun}</div><b>Rien de prévu</b><p>${P ? 'Touche + pour créer un chantier.' : 'Si un chantier est ajouté pour toi, il apparaît ici.'}</p></div>`;
    } else {
      head = `<div class="top"><div><div class="h1">Historique</div><div class="sub">${P ? 'Les chantiers passés' : 'Tes chantiers passés'}</div></div>${right}</div>`;
      body = vHist(P);
    }
    return `<div class="scr">${head}<div class="seg">${segs}</div>${body}${offline()}${majTxt()}</div>${mini()}${tabs(P ? 'planning' : '')}`;
  }
  const row = (c, P) => `<button class="it" data-go="#/c/${c.id}"><span class="tm">${hhmm(c.heure_debut)}</span><div class="mid"><div class="t">${esc(c.adresse)}</div><div class="d">${svcLabel(c)}&nbsp;· ${durC(c.heure_debut, c.heure_fin)}${P ? ' · ' + esc(noms(c)) : ''}${c.deplace_depuis && c.date >= today() ? '&nbsp;·&nbsp;<b class="orange">déplacé</b>' : ''}</div></div><span class="chev">${I.chev}</span></button>`;

  function vJour(cs) {
    const open = S.pointageOuvert();
    const restants = cs.filter(c => !mesFinis(c).length || (open && open.chantier_id === c.id));
    const cur = open ? S.chantier(open.chantier_id) : restants[0];
    const later = restants.filter(c => c !== cur);
    if (!cur) {
      const next = S.chantiers().filter(c => c.date > today()); const nd = next[0] && next[0].date;
      return `<div class="empty"><div class="ill">${cs.length ? I.check : I.sun}</div><b>${cs.length ? 'Journée terminée — Bravo' : 'Journée libre'}</b><p>${cs.length ? "Tout est fait pour aujourd'hui." : "Pas de chantier pour toi aujourd'hui."}</p></div>
        ${nd ? `<div class="lab">Prochain chantier · ${nd === S.iso(S.addDays(new Date(), 1)) ? 'demain' : jourL(nd).toLowerCase()}</div><div class="list">${next.filter(c => c.date === nd).map(c => row(c)).join('')}</div>` : ''}`;
    }
    const sub = `<div class="adr">${esc(cur.adresse)}</div><div class="meta">${esc(cur.npa_ville)}${cur.precision_adresse ? ' · ' + esc(cur.precision_adresse) : ''}</div>
      <div class="svc">${svcLabel(cur)}&nbsp;· ${esc(avec(cur))}</div>
      ${cur.a_ne_pas_faire && cur.a_ne_pas_faire.length ? `<div class="dont1">${I.ban}<span>${cur.a_ne_pas_faire.map(esc).join('<br>')}</span></div>` : ''}`;
    let card;
    if (open) {
      card = `<div class="st run"><span class="dot" style="background:var(--red)"></span>En cours depuis ${clock(open.debut)}</div>
        <div class="big" data-chrono="${open.debut}">${chrono(now() - open.debut)}</div>${sub}
        <div class="acts"><button class="btn tap" data-act="terminer" data-id="${cur.id}">Terminer</button><button class="round tap" data-act="iti" data-id="${cur.id}" aria-label="Itinéraire">${I.nav}</button></div>`;
    } else {
      const mins = Math.round((at(cur.date, cur.heure_debut) - now()) / 60000);
      const st = cur.date !== today() ? `Prévu ${jourC(cur.date).toLowerCase()}` : mins > 60 ? `Dans ${Math.floor(mins / 60)} h ${pad(mins % 60)}` : mins > 0 ? `Dans ${mins} min` : mins > -15 ? 'Maintenant' : `Prévu à ${hhmm(cur.heure_debut)}`;
      const sur = mins <= 30;
      card = `<div class="st"><span class="dot" style="background:var(--green)"></span>${st}</div>
        <div class="big">${hhmm(cur.heure_debut)} – ${hhmm(cur.heure_fin)}</div>${sub}
        <div class="acts">${sur ? `<button class="btn tap" data-act="commencer" data-id="${cur.id}">Commencer</button>` : `<button class="btn tap" data-act="iti" data-id="${cur.id}">${I.nav}Y aller</button>`}<button class="round tap" data-act="iti" data-id="${cur.id}" aria-label="Itinéraire">${I.nav}</button></div>`;
    }
    return `<div class="now" data-go="#/c/${cur.id}">${card}</div>
      ${later.length ? `<div class="lab">Plus tard</div><div class="list">${later.map(c => row(c)).join('')}</div>` : ''}`;
  }

  function vHist(P) {
    const T = today();
    const cs = (P ? S.tousChantiers() : S.chantiers()).filter(c => c.date < T).sort((a, b) => (b.date + b.heure_debut).localeCompare(a.date + a.heure_debut));
    if (!cs.length) return `<div class="empty"><div class="ill">${I.clock}</div><b>Rien pour l'instant</b><p>Les chantiers passés apparaissent ici, avec les heures pointées.</p></div>`;
    const m0 = monday(new Date()).getTime();
    const groups = [];
    cs.forEach(c => { const m = monday(parseD(c.date)); const k = m.getTime(); let g = groups.find(x => x.k === k); if (!g) groups.push(g = { k, m, cs: [] }); g.cs.push(c); });
    return groups.map(g => {
      const ps = c => P ? S.tousPointages(c.id) : S.pointages(c.id);
      const tot = g.cs.reduce((s, c) => s + ps(c).reduce((a, p) => a + lenP(p), 0), 0);
      return `<div class="lab">${g.k === m0 ? 'Cette semaine' : g.k === m0 - 7 * 864e5 ? 'Semaine passée' : weekLab(g.m)}<b>${dur(tot)}</b></div><div class="list">${g.cs.map(c => {
        const p = ps(c); const t = p.reduce((a, x) => a + lenP(x), 0); const ck = S.checklist(c.id); const ok = ck.filter(k => k.etat !== 'a_faire').length; const nph = S.photos(c.id).length;
        const corr = p.some(x => x.corrige); const urg = urgent(c);
        const first = p.length ? Math.min(...p.map(x => x.debut)) : null; const last = p.length && p.every(x => x.fin) ? Math.max(...p.map(x => x.fin)) : null;
        return `<button class="it" data-go="#/c/${c.id}"><div class="mid"><div class="t">${esc(c.adresse)}</div>
          <div class="d">${dotS(c)}${jourC(c.date)} ·&nbsp;${urg ? `<b style="color:#8D4466">${esc(svc(c).nom)}</b>` : esc(svc(c).nom)}${corr ? '&nbsp;· <b class="orange">corrigée</b>' : ''}</div>
          ${(ck.length && ok === ck.length) || nph ? `<div class="d2">${ck.length && ok === ck.length ? `<span class="green" style="font-weight:700">${I.check}${ok}/${ck.length}</span>` : ''}${nph ? `<span>${I.cam}${nph}</span>` : ''}</div>` : ''}</div>
          <div class="r">${p.length ? `<b>${dur(t)}</b><small>${clock(first)} – ${last ? clock(last) : 'en cours'}</small>` : '<small>pas pointé</small>'}</div></button>`;
      }).join('')}</div>`;
    }).join('');
  }

  // ---------- FICHE CHANTIER (employé) ----------
  let fSec = 'infos', fCid = null, menuPt = null, openRooms = {};
  function vFiche(id) {
    const c = S.chantier(id); if (!c) return vPlanning();
    if (fCid !== id) { fCid = id; fSec = 'infos'; openRooms = {}; }
    const ck = S.checklist(id); const done = ck.filter(k => k.etat !== 'a_faire').length;
    const phs = S.photos(id); const ns = S.notes(id);
    const secs = [['infos', 'Infos']].concat(ck.length ? [['checklist', `Checklist ${done}/${ck.length}`]] : []).concat([['photos', `Photos ${phs.length}`]]);
    if (!secs.some(s => s[0] === fSec)) fSec = 'infos';
    let body;
    if (fSec === 'checklist') body = vChecklist(c, ck, false);
    else if (fSec === 'photos') body = vPhotosSec(c, phs, ns);
    else body = vInfos(c);
    const head = fSec === 'infos'
      ? `<div class="topbar">${backBtn()}</div>
        <div class="fsvc">${svcLabel(c)}</div><div class="ftitle">${esc(c.adresse)}</div>
        <div class="fmeta">${esc(c.npa_ville)}${c.precision_adresse ? ' · ' + esc(c.precision_adresse) : ''}<br>${jourC(c.date)} · ${hhmm(c.heure_debut)} – ${hhmm(c.heure_fin)} · ${esc(avec(c))}</div>
        <div class="row2" style="margin-top:16px"><button class="btn light mid" data-act="iti" data-id="${id}">${I.nav}Itinéraire</button>${c.contact_tel ? `<a class="btn light mid" href="tel:${esc(c.contact_tel)}">${I.tel}Appeler</a>` : ''}</div>`
      : `<div class="topbar" style="justify-content:flex-start;gap:14px">${backBtn()}<div style="min-width:0"><div style="font-size:19px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.adresse)}</div><div class="small" style="font-size:15px">${esc(svc(c).nom)} · ${hhmm(c.heure_debut)} – ${hhmm(c.heure_fin)}</div></div></div>`;
    return `<div class="scr foot2">${head}
      <div class="tabsin">${secs.map(([k, t]) => `<button data-act="fsec" data-v="${k}" class="${fSec === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      ${body}</div>
      <div class="foot"><div class="row2"><a class="btn light" href="#/c/${id}/photo">${I.cam}Photo</a><button class="btn redtxt" data-act="signaler" data-id="${id}">${I.alert}Signaler</button></div>${badgeuse(c)}</div>`;
  }
  function vInfos(c) {
    const consP = S.membres().find(e => e.role === 'patron');
    return `${c.a_ne_pas_faire && c.a_ne_pas_faire.length ? `<div class="dont"><b>À ne pas faire</b>${c.a_ne_pas_faire.map(esc).join('<br>')}</div>` : ''}
      ${c.consignes ? `<div class="block"><div class="k">Consignes${consP ? ' de ' + esc(consP.prenom) : ''}${c.consignes_le ? ' · ' + quand(c.consignes_le) : ''}</div><div class="v">${esc(c.consignes)}</div></div>` : ''}
      ${c.code_porte ? `<div class="kv"><span>Code porte</span><b>${esc(c.code_porte)}</b></div>` : ''}
      ${c.acces ? `<div class="kv"><span>Accès</span><b>${esc(c.acces)}</b></div>` : ''}
      ${c.contact_nom ? `<div class="kv"><span>Sur place</span><b>${esc(c.contact_nom)}</b></div>` : ''}
      ${c.repetition ? `<div class="kv"><span>Répétition</span><b>${esc(c.repetition)}</b></div>` : ''}
      ${c.options && c.options.length ? `<div class="kv"><span>Options</span><b>${c.options.map(esc).join(', ')}</b></div>` : ''}
      ${!c.a_ne_pas_faire.length && !c.consignes && !c.code_porte && !c.acces && !c.contact_nom ? '<div class="free">Pas de consigne pour ce chantier.</div>' : ''}`;
  }
  function vChecklist(c, ck, lecture) {
    const done = ck.filter(k => k.etat !== 'a_faire').length;
    const par = {}; ck.forEach(k => { if (k.par && k.etat === 'fait') par[k.par] = (par[k.par] || 0) + 1; });
    const sigs = S.notes(c.id).filter(n => n.checklist_id);
    const rooms = [...new Set(ck.map(k => k.piece))];
    return `<div class="cknum"><b>${done} sur ${ck.length}</b><span class="small" style="font-size:15px">${Object.entries(par).map(([id, n]) => `${esc(S.employe(id).prenom)} ${n}`).join(' · ')}</span></div>
      <div class="prog" style="margin-bottom:14px"><i style="width:${ck.length ? Math.round(done / ck.length * 100) : 0}%"></i></div>
      ${rooms.map(r => {
        const pts = ck.filter(k => k.piece === r); const ok = pts.filter(k => k.etat !== 'a_faire').length; const all = ok === pts.length;
        const isOpen = lecture || (openRooms[r] != null ? openRooms[r] : !all);
        const head = `<div class="rh"><button data-act="room" data-r="${esc(r)}" style="display:flex;align-items:center;gap:14px;flex:1;min-height:60px"><span class="rnd ${all ? 'on' : ''}">${all ? I.check : ''}</span><span class="nm">${esc(r)} ${!all && isOpen ? `<span style="white-space:nowrap">${ok} sur ${pts.length}</span>` : ''}</span></button>
          ${all ? '<span class="green" style="font-weight:600">Tout est fait</span>' : isOpen && !lecture ? `<button class="chip" style="height:46px;background:var(--surf)" data-act="allroom" data-r="${esc(r)}">Tout cocher</button>` : `<span class="small" style="font-size:15px">${ok} sur ${pts.length}</span>`}</div>`;
        return `<div class="room">${head}${isOpen ? pts.map(k => {
          const e = k.etat; const who = k.par ? ini(S.employe(k.par).prenom) : '';
          const sg = sigs.find(n => n.checklist_id === k.id); const nph = sg ? S.photos(c.id).filter(p => p.note_id === sg.id).length : 0;
          const lab = e === 'souci' ? `<span>${esc(k.libelle)}</span><small>Souci${sg && sg.categorie ? ' · ' + ({ casse: 'casse', materiel: 'matériel', avant_apres: 'avant / après', autre: 'autre' })[sg.categorie] : ''}${nph ? ` · ${nph} photo${nph > 1 ? 's' : ''}` : ''}${!sg && k.par ? ' · ' + esc(S.employe(k.par).prenom) : ''}</small>`
            : `<span>${esc(k.libelle)}</span>${k.aide && e === 'a_faire' ? `<small class="muted" style="font-weight:500">${esc(k.aide)}</small>` : ''}${e === 'pas_concerne' ? '<small class="muted">Pas concerné</small>' : ''}`;
          return `<div class="pt ${e === 'fait' ? 'fait' : e === 'souci' ? 'souci' : e === 'pas_concerne' ? 'na' : ''}">
            <button class="ckb ${e === 'fait' ? 'on' : e === 'souci' ? 'pb' : e === 'pas_concerne' ? 'na' : ''}" ${lecture ? '' : `data-act="tick" data-k="${k.id}"`} aria-label="Cocher">${e === 'fait' ? I.check : e === 'souci' ? '!' : e === 'pas_concerne' ? '–' : ''}</button>
            <button class="lb" ${lecture ? '' : `data-act="tick" data-k="${k.id}"`}>${lab}</button>
            ${who && e !== 'souci' ? `<span class="who">${esc(who)}</span>` : ''}${lecture ? '' : `<button class="more" data-act="menu" data-k="${k.id}" aria-label="Plus">${I.dots}</button>`}</div>`;
        }).join('') : ''}</div>`;
      }).join('')}`;
  }
  function vPhotosSec(c, phs, ns) {
    loadImgs(phs);
    return `${phs.length ? `<div class="grid">${phs.map(gridItem).join('')}</div>` : '<div class="free">Pas encore de photo. Touche « Photo » en bas.</div>'}
      <div class="lab">Notes<button class="act" data-act="note" data-id="${c.id}">+ Note</button></div>
      ${ns.length ? ns.map(noteItem).join('') : '<div class="free">Pas encore de note.</div>'}`;
  }
  const gridItem = p => `<button class="${p.type === 'probleme' ? 'pb' : ''}" data-act="photo" data-p="${p.id}"><img id="g-${p.id}" alt=""><span>${{ avant: 'AV', apres: 'AP', probleme: '!' }[p.type]} · ${clock(p.prise_le)}${p.envoye === false ? ' ↑' : ''}</span></button>`;
  const noteItem = n => `<div class="note-it ${n.categorie ? 'sig' : ''}"><div class="m"><b>${n.employe_id === S.moi().id ? 'Toi' : esc(S.employe(n.employe_id).prenom)}${n.categorie ? ' · ' + esc(CAT[n.categorie][0]) + (n.piece ? ' · ' + esc(n.piece) : '') : ''}</b><span>${quand(n.ecrite_le)}</span></div>${esc(n.texte)}</div>`;
  function loadImgs(ps) { setTimeout(async () => { for (const p of ps) { const el = document.getElementById('g-' + p.id); if (el && !el.src) { try { const b = await S.photoBlob(p.id); if (b) el.src = URL.createObjectURL(b); } catch (e) {} } } }, 0); }

  function badgeuse(c) {
    const o = S.pointageOuvert();
    if (o && o.chantier_id === c.id) return `<div class="badge"><div class="l"><small><span class="dot"></span>En cours depuis ${clock(o.debut)}</small><b data-chrono="${o.debut}">${chrono(now() - o.debut)}</b></div><button class="go tap" data-act="terminer" data-id="${c.id}">Terminer</button></div>`;
    if (o) { const oc = S.chantier(o.chantier_id); return `<button class="badge off" data-go="#/c/${o.chantier_id}">En cours ailleurs${oc ? ' · ' + esc(oc.adresse) : ''} ›</button>`; }
    const ps = S.pointages(c.id).filter(p => p.fin).sort((a, b) => b.debut - a.debut);
    if (ps.length) { const t = ps.reduce((a, p) => a + lenP(p), 0); return `<div class="badge done"><div class="l"><small>${ps[0].verif === 'refusee' ? '<b class="red">Heure refusée · </b>' : ps[0].corrige ? 'Corrigée · ' : ''}Fait · ${clock(ps[ps.length - 1].debut)} – ${clock(ps[0].fin)}</small><b>${dur(t)}</b></div><button class="go" data-act="corr" data-p="${ps[0].id}">Corriger l'heure</button></div>`; }
    if (c.date > today()) return `<div class="badge off">Prévu ${jourC(c.date).toLowerCase()} à ${hhmm(c.heure_debut)}</div>`;
    if (c.date < today()) return `<div class="badge done"><div class="l"><small>Pas pointé</small><b>—</b></div><button class="go" data-act="ajout" data-id="${c.id}">Ajouter l'heure</button></div>`;
    return `<button class="badge idle tap" data-act="commencer" data-id="${c.id}">Commencer</button>`;
  }
  let lastPunch = 0;
  async function commencer(id) {
    if (Date.now() - lastPunch < 1000) return; lastPunch = Date.now();
    const o = S.pointageOuvert(); if (o) { const oc = S.chantier(o.chantier_id); return toast(`Termine d'abord ${oc ? oc.adresse : 'le chantier en cours'}`, false); }
    S.commencer(id); bip(true); render(); const el = document.querySelector('.badge,.now'); if (el) el.classList.add('flash');
    toast('C\'est parti · le temps démarre');
  }
  async function terminer(id) {
    if (Date.now() - lastPunch < 1000) return; lastPunch = Date.now();
    const reste = S.checklist(id).filter(k => k.etat === 'a_faire').length;
    if (reste && !(await ask('Terminer quand même ?', `Il reste ${reste} point${reste > 1 ? 's' : ''} dans la checklist.`, 'Oui, terminer', { non: 'Pas encore' }))) return;
    const o = S.pointageOuvert(); S.terminer(); bip(false); render();
    toast(o ? `Chantier terminé · ${dur(now() - o.debut)}` : 'Chantier terminé');
  }

  // ---------- PHOTO APRÈS PHOTO ----------
  let phType = 'avant', phPiece = null, lastShot = null;
  function vPhoto(id) {
    const c = S.chantier(id); if (!c) return vPlanning();
    const pieces = piecesDe(id); if (!phPiece || !pieces.includes(phPiece)) phPiece = pieces[0];
    const phs = S.photos(id); const cur = (lastShot && phs.find(p => p.id === lastShot)) || phs[0];
    loadImgs(phs.slice(0, 12));
    if (cur) setTimeout(async () => { const el = document.getElementById('big'); if (el) { const b = await S.photoBlob(cur.id); if (b) el.src = URL.createObjectURL(b); } }, 0);
    return `<div class="scr" style="padding-bottom:200px"><div class="topbar">${backBtn('#/c/' + id)}<button class="pillbtn dark" data-act="phdone" data-id="${id}">Terminé · ${phs.length}</button></div>
      <div class="h1">Photos</div><div class="sub">${esc(c.adresse)}</div>
      <div class="seg">${['avant', 'apres', 'probleme'].map(k => `<button data-act="ptype" data-v="${k}" class="${phType === k ? 'on' : ''} ${k === 'probleme' ? 'r' : ''}">${TYPE[k]}</button>`).join('')}</div>
      <div class="chips">${pieces.map(r => `<button class="chip g ${phPiece === r ? 'on' : ''}" data-act="ppiece" data-v="${esc(r)}">${esc(r)}</button>`).join('')}</div>
      <div class="prev">${cur ? `<img id="big" alt="">${cur.envoye === false ? `<span class="up">${I.up}pas encore envoyée</span>` : ''}<div class="cap"><b>${TYPE[cur.type]}${cur.piece ? ' · ' + esc(cur.piece) : ''}</b>${ddmm(cur.prise_le)}.${new Date(cur.prise_le).getFullYear()} ${clock(cur.prise_le)} · ${esc(c.adresse)}, ${ville(c)}</div>` : '<span style="padding:20px;text-align:center">Choisis avant, après ou problème,<br>puis la pièce, et touche le bouton.</span>'}</div>
      ${phs.length ? `<div class="thumbs">${phs.slice(0, 12).map(p => `<button class="${cur && p.id === cur.id ? 'on' : ''}" data-act="photo" data-p="${p.id}"><img id="g-${p.id}" alt=""></button>`).join('')}</div>` : ''}
      </div>
      <div class="foot"><div class="shoot"><button class="note" data-act="note" data-id="${id}">${I.msg}Note</button>
        <label>${'<i>' + I.cam + '</i>'}${phs.length ? 'Encore une' : 'Prendre une photo'}<input type="file" accept="image/*" capture="environment" hidden data-act="shoot" data-id="${id}"></label></div></div>`;
  }
  // la photo reçoit un bandeau : type · pièce, date · heure, adresse
  async function stamp(c, type, piece, file) {
    const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = URL.createObjectURL(file); });
    const max = 1600; const r = Math.min(1, max / Math.max(img.width, img.height));
    const w = Math.round(img.width * r), h = Math.round(img.height * r);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
    g.drawImage(img, 0, 0, w, h);
    const d = new Date(now());
    const l1 = `${TYPE[type].toUpperCase()}${piece ? ' · ' + piece.toUpperCase() : ''}`;
    const l2 = `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} · ${clock(d.getTime())}`;
    const l3 = `${c.adresse}, ${String(c.npa_ville || '').replace(/^\d+\s*/, '')}`;
    const fs = Math.max(14, Math.round(w / 40)); const p = Math.round(fs * .6);
    g.font = `600 ${fs}px -apple-system, sans-serif`;
    const tw = Math.max(g.measureText(l1).width, g.measureText(l2).width, g.measureText(l3).width);
    const bh = fs * 3 * 1.3 + p * 2;
    g.fillStyle = 'rgba(14,17,16,.75)'; g.fillRect(p, h - bh - p, tw + p * 2, bh);
    g.fillStyle = '#fff'; [l1, l2, l3].forEach((t, i) => g.fillText(t, p * 2, h - bh - p + p + fs * (i + 1) * 1.22));
    return new Promise(ok => cv.toBlob(ok, 'image/jpeg', .8));
  }
  async function shoot(id, file) {
    const c = S.chantier(id); const blob = await stamp(c, phType, phPiece, file);
    lastShot = await S.ajouterPhoto(id, phType, phPiece, blob);
    render(); toast(`Photo gardée · ${TYPE[phType].toLowerCase()}${phPiece ? ' · ' + phPiece.toLowerCase() : ''}`);
  }
  async function lightbox(pid) {
    let p = null, c = null; for (const ch of S.tousChantiers().concat(S.chantiers())) { p = S.photos(ch.id).find(x => x.id === pid); if (p) { c = ch; break; } }
    if (!p) return;
    const d = document.createElement('div'); d.className = 'lightbox';
    d.innerHTML = `<div class="bar"><button class="round" aria-label="Fermer">${I.back}</button><span>${p.envoye === false ? 'pas encore envoyée' : ''}</span></div><img alt=""><div class="info"><b>${TYPE[p.type]}${p.piece ? ' · ' + esc(p.piece) : ''}</b>${jourC(p.prise_le)} ${clock(p.prise_le)} · ${esc(S.employe(p.employe_id).prenom)} · ${esc(c.adresse)}</div>`;
    d.querySelector('button').onclick = () => d.remove(); document.body.appendChild(d);
    const b = await S.photoBlob(pid); if (b) d.querySelector('img').src = URL.createObjectURL(b);
    else d.querySelector('img').replaceWith(Object.assign(document.createElement('div'), { style: 'flex:1;display:grid;place-items:center;color:#9AA19C', textContent: navigator.onLine ? 'Photo pas disponible' : 'Photo visible avec du réseau' }));
  }

  // ---------- FEUILLES : note, signaler, corriger l'heure ----------
  function sheetNote(id) {
    openSheet(`<div class="sh"><div class="h2" style="font-size:26px">Ajouter une note</div><button class="cancel" data-close>Annuler</button></div>
      <div class="sub">${esc(S.chantier(id).adresse)}</div>
      <textarea class="in" id="nt" rows="4" placeholder="Ex. tache déjà là à l'arrivée, clés laissées à la régie…" style="margin-top:14px"></textarea>
      <div class="hint">${I.mic}Touche le micro du clavier pour dicter</div>
      <button class="btn" style="margin-top:18px" id="save">Enregistrer</button>`, sh => {
      const ta = sh.querySelector('#nt'); setTimeout(() => ta.focus(), 80);
      sh.querySelector('#save').onclick = () => { const t = ta.value.trim(); if (!t) return toast('Écris quelque chose', false); S.ajouterNote(id, t); closeSheet(); render(); toast(navigator.onLine ? 'Note gardée' : 'Gardé · sera envoyé'); };
    });
  }
  function sheetSignal(cid, kid) {
    const c = S.chantier(cid); const k = kid ? S.checklist(cid).find(x => x.id === kid) : null;
    let cat = k ? 'casse' : null; let piece = k ? k.piece : null; const blobs = [];
    const pieces = piecesDe(cid);
    const draw = sh => {
      sh.querySelector('#cats').innerHTML = Object.entries(CAT).map(([key, [t, ic]]) => `<button data-c="${key}" class="${cat === key ? 'on' : ''}">${I[ic]}${t}</button>`).join('');
      sh.querySelector('#pcs').innerHTML = pieces.map(p => `<button class="chip ${piece === p ? 'on' : ''}" data-p="${esc(p)}">${esc(p)}</button>`).join('');
      sh.querySelector('#phs').innerHTML = blobs.map(b => `<div class="ph"><img src="${b.url}" alt=""><i>${I.up}</i></div>`).join('') + `<label aria-label="Ajouter une photo">${I.plus}<input type="file" accept="image/*" capture="environment" hidden id="sgf"></label>`;
      sh.querySelector('#sgf').onchange = async e => { const f = e.target.files[0]; if (!f) return; const b = await stamp(c, 'probleme', piece, f); blobs.push({ b, url: URL.createObjectURL(b) }); draw(sh); };
    };
    openSheet(`<div class="sh"><div class="h2" style="font-size:28px">Signaler</div><button class="cancel" id="cx">Annuler</button></div>
      ${k ? `<div class="sub">${esc(k.piece)} · ${esc(k.libelle)}</div>` : ''}
      <div class="q">C'est quoi ?</div><div class="cat" id="cats"></div>
      <div class="q">Pièce, si tu veux</div><div class="chips" id="pcs" style="margin-top:0"></div>
      <div class="addph" id="phs"></div>
      <div class="q">Note</div><textarea class="in" id="sgt" rows="3" placeholder="Ex. grille cassée, déjà comme ça à l'arrivée.">${k ? esc(k.libelle) + ' : ' : ''}</textarea>
      <div class="hint">${I.mic}Touche le micro du clavier pour dicter</div>
      <button class="btn" style="margin-top:20px" id="send">Envoyer</button>
      <div class="small" style="text-align:center;margin-top:10px;font-size:14px">Pas de réseau ? C'est gardé sur le téléphone.</div>`, (sh, dim) => {
      draw(sh); dim.dataset.lock = '1';
      sh.querySelector('#cats').onclick = e => { const b = e.target.closest('button'); if (b) { cat = b.dataset.c; draw(sh); } };
      sh.querySelector('#pcs').onclick = e => { const b = e.target.closest('button'); if (b) { piece = piece === b.dataset.p ? null : b.dataset.p; draw(sh); } };
      // avec une photo prise : un 2e toucher sur Annuler confirme
      const cx = sh.querySelector('#cx');
      cx.onclick = () => { if (!blobs.length || cx.dataset.sur) return closeSheet(); cx.dataset.sur = '1'; cx.textContent = 'Effacer la photo ?'; cx.style.color = 'var(--red)'; };
      dim.onclick = () => { if (!blobs.length) closeSheet(); };
      sh.querySelector('#send').onclick = async () => {
        if (!cat) return toast('Choisis : matériel, casse, avant / après ou autre', false);
        const t = sh.querySelector('#sgt').value.trim() || CAT[cat][0];
        const nid = S.ajouterNote(cid, t, { categorie: cat, piece: piece || null, checklist_id: k ? k.id : null });
        for (const x of blobs) await S.ajouterPhoto(cid, cat === 'avant_apres' ? 'apres' : 'probleme', piece, x.b, nid);
        if (k) S.setPoint(k.id, 'souci');
        closeSheet(); render(); toast(navigator.onLine ? 'Envoyé' : 'Gardé · sera envoyé');
      };
    });
  }
  function sheetCorr(pid, cidNouveau) {
    const p = pid ? S.pointages().find(x => x.id === pid) : null; const c = S.chantier(p ? p.chantier_id : cidNouveau);
    const t = ms => ms ? clock(ms) : '';
    let raison = p ? (p.raison_correction || (p.fin ? 'Autre' : 'Oublié de terminer')) : 'Oublié de commencer';
    const base = p ? new Date(p.debut) : parseD(c.date);
    openSheet(`<div class="sh"><div class="h2" style="font-size:26px">${p ? "Corriger l'heure" : "Ajouter l'heure"}</div><button class="cancel" data-close>Annuler</button></div>
      <div class="sub">${jourC(S.iso(base))} · ${esc(c.adresse)}</div>
      <div class="f" style="margin-top:16px"><div class="two"><label><span class="fl" style="margin:0 0 8px">Commencé</span><input class="in" type="time" id="cd" value="${p ? t(p.debut) : hhmm(c.heure_debut)}"></label>
      <label><span class="fl" style="margin:0 0 8px">Terminé</span><input class="in" type="time" id="cf" value="${p ? t(p.fin) : hhmm(c.heure_fin)}"></label></div></div>
      <div class="q">Pourquoi ?</div>
      <div class="chips wrap" id="rs">${['Oublié de commencer', 'Oublié de terminer', 'Plus de réseau', 'Autre'].map(r => `<button class="chip ${r === raison ? 'on' : ''}" data-r="${r}">${r}</button>`).join('')}</div>
      <div class="warn" style="margin-top:16px">Le patron verra que cette heure a été corrigée, avec l'heure d'avant.</div>
      <button class="btn" style="margin-top:18px" id="save">Enregistrer</button>`, sh => {
      sh.querySelector('#rs').onclick = e => { const b = e.target.closest('button'); if (!b) return; raison = b.dataset.r; sh.querySelectorAll('#rs button').forEach(x => x.classList.toggle('on', x === b)); };
      sh.querySelector('#save').onclick = () => {
        const mk = v => { if (!v) return null; const [h, m] = v.split(':').map(Number); const d = new Date(base); d.setHours(h, m, 0, 0); return d.getTime(); };
        const d = mk(sh.querySelector('#cd').value), f = mk(sh.querySelector('#cf').value);
        if (!d || !f) return toast('Mets une heure de début et de fin', false);
        if (f <= d) return toast('La fin doit être après le début', false);
        if (p) S.corriger(pid, d, f, raison); else S.ajouterPointage(c.id, d, f, raison);
        closeSheet(); render(); toast(p ? 'Heure corrigée' : 'Heure ajoutée');
      };
    });
  }
  function sheetMenuPt(kid) {
    const cid = fCid; const k = S.checklist(cid).find(x => x.id === kid); if (!k) return;
    openSheet(`<div class="sh"><div class="h2" style="font-size:22px">${esc(k.libelle)}</div><button class="cancel" data-close>Fermer</button></div><div class="sub">${esc(k.piece)}</div>
      <div style="margin-top:8px">
      <button class="opt" id="na">${I.ban}Pas concerné</button>
      <button class="opt red" id="sg" style="color:var(--red)">${I.alert}Signaler un souci</button>
      ${k.etat !== 'a_faire' ? `<button class="opt" id="af">${I.x}Remettre à faire</button>` : ''}</div>`, sh => {
      sh.querySelector('#na').onclick = () => { S.setPoint(kid, 'pas_concerne'); closeSheet(); render(); };
      sh.querySelector('#sg').onclick = () => { closeSheet(); sheetSignal(cid, kid); };
      const af = sh.querySelector('#af'); if (af) af.onclick = () => { S.setPoint(kid, 'a_faire'); closeSheet(); render(); };
    });
  }

  // ---------- HEURES (employé) ----------
  let hOff = 0;
  function vHeures() {
    const m = S.addDays(monday(new Date()), hOff * 7); const days = [...Array(7)].map((_, i) => S.iso(S.addDays(m, i)));
    const all = S.pointages();
    const ps = all.filter(p => days.includes(S.iso(new Date(p.debut)))).sort((a, b) => b.debut - a.debut);
    const tot = ps.reduce((s, p) => s + lenP(p), 0);
    const jeu = S.addDays(m, 3); const mois = all.filter(p => { const d = new Date(p.debut); return d.getMonth() === jeu.getMonth() && d.getFullYear() === jeu.getFullYear(); }).reduce((s, p) => s + lenP(p), 0);
    const per = days.map(d => ps.filter(p => S.iso(new Date(p.debut)) === d));
    const tj = per.map(a => a.reduce((s, p) => s + lenP(p), 0)); const max = Math.max(...tj, 4 * 3600e3);
    return `<div class="scr" style="padding-bottom:${S.pointageOuvert() ? 200 : 120}px"><div class="top" style="align-items:center"><div class="h1">Heures</div>${weekNav(m, 'hwk')}</div>
      <div class="big">${dur(tot)}</div><div class="sub">${weekLab(m)} · ${MOIS[jeu.getMonth()]} ${dur(mois)}</div>
      <div class="chart">${days.map((d, i) => { const u = per[i].filter(p => urgent(S.chantier(p.chantier_id))).reduce((s, p) => s + lenP(p), 0); const hpx = Math.round(tj[i] / max * 120);
        return `<div class="${d === today() ? 'on' : ''}"><i class="${tj[i] ? (u ? 'u' : '') : 'z'}" style="${tj[i] ? `height:${Math.max(10, hpx)}px;${u ? `--p:${100 - Math.round(u / tj[i] * 100)}%` : ''}` : ''}"></i>${JL[parseD(d).getDay()]}</div>`; }).join('')}</div>
      <div style="border-top:1px solid var(--line);margin-top:18px"></div>
      ${ps.length ? `<div class="list">${ps.map(p => { const c = S.chantier(p.chantier_id) || { adresse: '?' };
        return `<button class="it" data-go="#/c/${p.chantier_id}"><div class="mid"><div class="t">${esc(c.adresse)}</div><div class="d">${jourC(S.iso(new Date(p.debut)))} · ${clock(p.debut)} –&nbsp;${p.fin ? clock(p.fin) : '<b class="red">en cours</b>'}${p.verif === 'refusee' ? '&nbsp;· <b class="red">refusée</b>' : p.corrige ? '&nbsp;· <b class="orange">corrigée</b>' : ''}</div></div><div class="r"><b>${dur(lenP(p))}</b></div></button>`; }).join('')}</div>`
        : '<div class="free" style="margin-top:8px">Pas encore d\'heures cette semaine. Elles apparaissent quand tu touches « Commencer ».</div>'}
      ${offline()}</div>${mini()}${tabs('heures')}`;
  }
  const weekNav = (m, act) => `<div class="weeknav"><button data-act="${act}" data-d="-1" aria-label="Semaine d'avant">${I.back}</button><span>Sem. ${weekNo(m)}</span><button data-act="${act}" data-d="1" aria-label="Semaine d'après">${I.chev}</button></div>`;

  // ---------- MOI ----------
  function envoiLi() {
    const n = S.attente ? S.attente() : 0;
    return n ? `<div class="li"><span class="orange" style="font-weight:600">${n} en attente d'envoi<br><span class="small">Envoyé à la prochaine ouverture avec réseau</span></span></div>`
      : `<div class="li"><span class="ok">${I.check}Tout est envoyé${S.synchro() ? ' · ' + clock(S.synchro()) : ''}</span></div>`;
  }
  function vMoi() {
    const me = S.moi(); const pr = S.prefs();
    const m = monday(new Date()); const days = [...Array(7)].map((_, i) => S.iso(S.addDays(m, i)));
    const cs = S.chantiers().filter(c => days.includes(c.date));
    const prev = cs.reduce((s, c) => s + (at(c.date, c.heure_fin) - at(c.date, c.heure_debut)), 0);
    const nph = cs.reduce((s, c) => s + S.photos(c.id).filter(p => p.employe_id === me.id).length, 0);
    const sw = (k, t) => `<button class="li" data-act="pref" data-k="${k}"><span>${t}</span><span class="sw ${pr[k] ? 'on' : ''}"></span></button>`;
    return `<div class="scr" style="padding-bottom:${S.pointageOuvert() ? 200 : 120}px"><div class="me">${av(me.id, 'xl')}<div><div class="h1">${esc(me.prenom)}</div><div class="sub">Malo Nettoyage · équipe</div></div></div>
      <div class="stats"><div><b>${cs.length}</b><span>chantiers</span></div><div><b>${Math.round(prev / 3600e3)} h</b><span>prévues</span></div><div><b>${nph}</b><span>photos</span></div></div>
      <div class="lab">Me prévenir quand</div>
      <div>${sw('nouveau', 'Nouveau chantier pour moi')}${sw('change', 'Date ou heure changée')}${sw('veille', 'Rappel la veille à 19:00')}${sw('note', "Note d'un collègue")}</div>
      <div class="lab">Téléphone</div>
      <div>${envoiLi()}<button class="li" data-go="#/installer"><span>Aide à l'installation</span><span class="chev muted">${I.chev}</span></button>
      ${S.mode === 'demo' ? '<button class="li" data-act="reset"><span>Recommencer la démo</span><span class="chev muted">' + I.chev + '</span></button>' : '<button class="li" data-act="logout"><span class="red" style="font-weight:600">Se déconnecter</span></button>'}</div>
      </div>${mini()}${tabs('moi')}`;
  }
  function vNotifs() {
    const ns = S.notifications().sort((a, b) => b.t - a.t);
    const r = n => { const c = n.c;
      const k = { deplace: ['var(--orange-soft)', 'var(--orange)', I.cal, 'Chantier déplacé', `${c.deplace_depuis ? jourC(c.deplace_depuis) + ' → ' : ''}${jourC(c.date)} · ${hhmm(c.heure_debut)}`],
        nouveau: ['var(--green-soft)', 'var(--green)', I.plus, 'Nouveau chantier pour toi', `${jourC(c.date)} · ${hhmm(c.heure_debut)}`],
        refusee: ['var(--red-soft)', 'var(--red)', I.clock, 'Heure refusée par le patron', `${n.p ? jourC(S.iso(new Date(n.p.debut))) : ''} · l'heure d'avant revient`] }[n.type];
      return `<button class="it" data-go="#/c/${c.id}"><span class="ic" style="background:${k[0]};color:${k[1]}">${k[2]}</span><div class="mid"><div class="t" style="${n.lu ? 'font-weight:500' : ''}">${k[3]}</div><div class="d">${esc(c.adresse)} · ${k[4]}</div></div><span class="chev">${I.chev}</span></button>`; };
    return `<div class="scr"><div class="topbar">${backBtn()}${ns.length ? '<button class="pillbtn" data-act="toutlu">Tout lu</button>' : ''}</div><div class="h1">Notifications</div>
      ${ns.length ? `<div class="list" style="margin-top:10px">${ns.map(r).join('')}</div>` : '<div class="free" style="margin-top:10px">Pas de notification.</div>'}
      </div>${tabs('')}`;
  }
  function vInstaller() {
    return `<div class="scr" style="padding-bottom:150px"><div class="topbar">${backBtn(patron() ? '#/equipe' : '#/moi')}</div><div class="h1">Installer l'app</div>
      <div class="sub">Une seule fois, 2 minutes. Sans ça, l'iPhone n'envoie pas les notifications.</div>
      <div class="lab">Sur iPhone</div>
      <div><div class="step"><span class="num">1</span><div>Touche <b>Partager</b> (le carré avec la flèche), dans la barre en bas ou dans le menu ⋯</div></div>
      <div class="step"><span class="num">2</span><div>Choisis <b>Sur l'écran d'accueil</b></div></div>
      <div class="step"><span class="num">3</span><div>Touche <b>Ajouter</b>, puis ouvre <b>Malo</b> depuis l'écran d'accueil</div></div>
      <div class="step"><span class="num">4</span><div>Dans l'app, touche <b>Activer les notifications</b> et réponds <b>Autoriser</b></div></div></div>
      <div class="lab">Sur Android</div><div class="step" style="border:0"><span class="num">1</span><div>Ouvre le menu ⋮ et choisis <b>Installer l'app</b> ou <b>Ajouter à l'écran d'accueil</b></div></div>
      <div class="small" style="margin-top:10px">Il faut iOS 16.4 ou plus récent.</div></div>
      <div class="foot"><button class="btn" data-act="notifs">${I.bell}Activer les notifications</button></div>`;
  }

  // ---------- ESPACE PATRON ----------
  const etat = c => { const ps = S.tousPointages(c.id); if (ps.some(p => !p.fin)) return ['run', 'En cours']; if (ps.length) return ['ok', 'Terminé']; return ['wait', 'Pas commencé']; };
  const aVerifier = p => p.corrige && (p.verif === 'a_verifier' || !p.verif);
  function alertes() {
    const out = []; const lim = Date.now() - 7 * 864e5;
    S.membres().filter(m => m.statut === 'attente').forEach(m => out.push({ ic: I.user, bg: 'var(--green-soft)', fg: 'var(--green)', t: `${esc(m.prenom)} attend ton accord`, d: 'Nouveau membre', go: '#/equipe', k: 1 }));
    const cs = S.tousChantiers(); const byId = id => cs.find(c => c.id === id);
    S.notes().filter(n => n.categorie && n.ecrite_le >= lim && byId(n.chantier_id)).forEach(n => { const c = byId(n.chantier_id); const k = n.checklist_id && S.checklist(c.id).find(x => x.id === n.checklist_id);
      out.push({ ic: I.alert, bg: 'var(--red-soft)', fg: 'var(--red)', t: esc(k ? `${k.libelle} · ${CAT[n.categorie][0].toLowerCase()}` : n.texte.length > 42 ? n.texte.slice(0, 40) + '…' : n.texte), d: `${esc(c.adresse)} · ${esc(S.employe(n.employe_id).prenom)} · ${clock(n.ecrite_le)}`, go: `#/c/${c.id}`, k: 2, t0: n.ecrite_le }); });
    cs.filter(c => parseD(c.date).getTime() >= lim - 864e5).forEach(c => { const sg = S.notes(c.id).filter(n => n.checklist_id).map(n => n.checklist_id);
      S.checklist(c.id).filter(k => k.etat === 'souci' && !sg.includes(k.id)).forEach(k => out.push({ ic: I.alert, bg: 'var(--red-soft)', fg: 'var(--red)', t: `Souci : ${esc(k.libelle)}`, d: `${esc(c.adresse)}${k.par ? ' · ' + esc(S.employe(k.par).prenom) : ''}`, go: `#/c/${c.id}`, k: 2 })); });
    S.tousPointages().filter(aVerifier).forEach(p => out.push({ ic: I.clock, bg: 'var(--orange-soft)', fg: 'var(--orange)', t: `${esc(S.employe(p.employe_id).prenom)} a corrigé une heure`, d: `${jourC(S.iso(new Date(p.debut)))} · ${esc((p.raison_correction || 'corrigée').toLowerCase())}`, act: `data-act="hgo" data-t="${p.debut}"`, k: 3 }));
    return out;
  }
  function vPJour() {
    const T = today(); const cs = S.tousChantiers().filter(c => c.date === T);
    const auTravail = new Set(S.tousPointages().filter(p => !p.fin).map(p => p.employe_id)).size;
    const al = alertes();
    const card = c => { const [k, t] = etat(c); const ck = S.checklist(c.id); const ok = ck.filter(x => x.etat !== 'a_faire').length; const nph = S.photos(c.id).length;
      return `<button class="sitec" data-go="#/c/${c.id}"><div class="h"><span class="s">${svcLabel(c)}</span><span class="state ${k}">${k === 'run' ? '<span class="dot" style="background:var(--green)"></span>' : ''}${t}</span></div>
        <div class="a">${esc(c.adresse)}</div><div class="d">${hhmm(c.heure_debut)} – ${hhmm(c.heure_fin)} · ${esc(noms(c))}</div>
        ${ck.length || nph ? `<div class="pr">${ck.length ? `<div class="prog"><i style="width:${Math.round(ok / ck.length * 100)}%"></i></div><span>${ok}/${ck.length}${nph ? ` · ${nph} photo${nph > 1 ? 's' : ''}` : ''}</span>` : `<span class="muted">${nph} photo${nph > 1 ? 's' : ''}</span>`}</div>` : ''}</button>`; };
    return `<div class="scr"><div class="top"><div><div class="h1">Bonjour ${esc(S.moi().prenom)}</div><div class="sub">${jourC(T)} · ${cs.length} chantier${cs.length > 1 ? 's' : ''} · ${auTravail} au travail</div></div><button class="round green" style="width:56px;height:56px" data-go="#/nouveau" aria-label="Nouveau chantier">${I.plus}</button></div>
      ${al.length ? `<div class="lab">À regarder · ${al.length}</div><div class="list">${al.map(a => `<button class="it" ${a.act || `data-go="${a.go}"`}><span class="ic" style="background:${a.bg};color:${a.fg}">${a.ic}</span><div class="mid"><div class="t">${a.t}</div><div class="d">${a.d}</div></div><span class="chev">${I.chev}</span></button>`).join('')}</div>` : ''}
      <div class="lab nb" style="${al.length ? '' : 'margin-top:26px'}">Chantiers du jour</div>
      ${cs.length ? cs.map(card).join('') : `<div class="empty" style="margin-top:6px"><div class="ill">${I.sun}</div><b>Pas de chantier aujourd'hui</b><p>Touche + pour en créer un.</p></div>`}
      ${offline()}${majTxt()}</div>${tabs('')}`;
  }
  let pFilt = 'tout';
  function vPChantier(id) {
    const c = S.chantier(id); if (!c) return vPJour();
    const [k, t] = etat(c);
    const ps = S.tousPointages(id); const eq = c.equipe || [];
    const gens = [...new Set(eq.concat(ps.map(p => p.employe_id)))];
    const ck = S.checklist(id); const ok = ck.filter(x => x.etat !== 'a_faire').length;
    const pb = ck.filter(x => x.etat === 'souci'), na = ck.filter(x => x.etat === 'pas_concerne');
    const phs = S.photos(id); const shown = pFilt === 'tout' ? phs : phs.filter(p => p.type === pFilt); loadImgs(shown);
    const ns = S.notes(id);
    return `<div class="scr" style="padding-bottom:130px"><div class="topbar">${backBtn()}<a class="pillbtn" href="#/c/${id}/modifier">${I.pen}Modifier</a></div>
      <div class="h" style="display:flex;justify-content:space-between;align-items:center"><span class="fsvc">${svcLabel(c)}</span><span class="state ${k}">${k === 'run' ? '<span class="dot" style="background:var(--green)"></span>' : ''}${t}</span></div>
      <div class="ftitle">${esc(c.adresse)}</div><div class="fmeta">${jourC(c.date)} · ${hhmm(c.heure_debut)} – ${hhmm(c.heure_fin)} · ${esc(c.npa_ville)}</div>
      <div class="lab">Qui y va · heures<button class="act" data-act="equipe" data-id="${id}">${eq.length ? 'Changer' : 'Choisir'}</button></div>
      ${gens.length ? `<div class="list">${gens.map(eid => { const mine = ps.filter(p => p.employe_id === eid).sort((a, b) => a.debut - b.debut); const o = mine.find(p => !p.fin); const tt = mine.reduce((s, p) => s + lenP(p), 0);
        const d = o ? `depuis ${clock(o.debut)}` : mine.length ? `${clock(mine[0].debut)} – ${clock(mine[mine.length - 1].fin)}${mine.some(p => p.corrige) ? ' · <b class="orange">corrigée</b>' : ''}` : 'pas encore commencé';
        return `<button class="it" data-go="#/membre/${eid}">${av(eid)}<div class="mid"><div class="t">${esc(S.employe(eid).prenom)}${eq.includes(eid) ? '' : ' <span class="small">(pas prévu)</span>'}</div><div class="d">${d}</div></div><div class="r"><b>${mine.length ? dur(tt) : ''}</b></div></button>`; }).join('')}</div>`
        : `<div class="free">Personne pour l'instant. Touche « Choisir ».</div>`}
      ${ck.length ? `<div class="lab">Checklist · ${ok} sur ${ck.length}<a class="act" href="#/c/${id}/checklist">Tout voir</a></div>
        <div style="margin-top:12px">${pb.concat(na).map(x => { const sg = S.notes(id).find(n => n.checklist_id === x.id);
          return `<div class="pt ${x.etat === 'souci' ? 'souci' : 'na'}"><span class="ckb ${x.etat === 'souci' ? 'pb' : 'na'}">${x.etat === 'souci' ? '!' : '–'}</span><div class="lb"><span>${esc(x.libelle)}${sg && sg.categorie === 'casse' ? ' cassée' : ''}</span><small>${esc(x.piece)}${x.par ? ' · ' + esc(S.employe(x.par).prenom) : ''}${x.etat === 'pas_concerne' ? ' · pas concerné' : ''}</small></div></div>`; }).join('') || '<div class="free" style="padding-top:0">Aucun souci pour l\'instant.</div>'}</div>` : ''}
      <div class="lab nb">Photos · ${phs.length}</div>
      <div class="tabsin" style="margin-top:6px">${[['tout', 'Tout'], ['avant', 'Avant'], ['apres', 'Après'], ['probleme', 'Problème']].map(([kk, tt]) => `<button data-act="pfilt" data-v="${kk}" class="${pFilt === kk ? 'on' : ''} ${kk === 'probleme' ? 'r' : ''}">${tt}</button>`).join('')}</div>
      ${shown.length ? `<div class="grid">${shown.map(gridItem).join('')}</div>` : '<div class="free">Pas de photo.</div>'}
      <div class="lab">Notes · ${ns.length}</div>${ns.length ? ns.map(noteItem).join('') : '<div class="free">Pas de note.</div>'}
      ${c.a_ne_pas_faire.length || c.consignes || c.code_porte || c.acces ? `<div class="lab">Ce que l'équipe voit</div>${vInfos(c)}` : ''}
      <button class="txtbtn red" style="margin-top:26px" data-act="suppr" data-id="${id}">Supprimer le chantier</button>
      </div>${tabs('')}`;
  }
  function vCkLecture(id) {
    const c = S.chantier(id); if (!c) return vPJour();
    return `<div class="scr"><div class="topbar" style="justify-content:flex-start;gap:14px">${backBtn('#/c/' + id)}<div><div style="font-size:19px;font-weight:700">${esc(c.adresse)}</div><div class="small" style="font-size:15px">Checklist · lecture</div></div></div>${vChecklist(c, S.checklist(id), true)}</div>${tabs('')}`;
  }

  // nouveau / modifier un chantier (jamais de prix)
  let draft = null;
  const equipeActive = () => S.membres().filter(m => m.actif && m.role !== 'patron' && m.statut !== 'attente');
  function readForm(id) {
    const g = k => (document.getElementById('f-' + k) || {}).value; const t = k => (g(k) || '').trim();
    const s = document.querySelector('#f-svc .on');
    return { id: id || undefined, service: s ? s.dataset.v : (draft && draft.service), adresse: t('adresse'), npa_ville: t('npa_ville'), precision_adresse: t('precision_adresse') || null,
      date: g('date'), heure_debut: g('heure_debut'), heure_fin: g('heure_fin'), equipe: [...document.querySelectorAll('#f-qui .on')].map(b => b.dataset.v),
      a_ne_pas_faire: t('anpf').split('\n').map(x => x.trim()).filter(Boolean), consignes: t('consignes') || null, code_porte: t('code_porte') || null, acces: t('acces') || null,
      contact_nom: t('contact_nom') || null, contact_tel: t('contact_tel') || null, ck: !!(document.getElementById('f-ck') || { classList: { contains: () => false } }).classList.contains('on') };
  }
  function vForm(id) {
    const c = id ? S.chantier(id) : null; if (id && !c) return vPJour();
    const svcs = S.services();
    const v = draft && (draft.id || null) === (id || null) ? draft : c ? Object.assign({}, c, { ck: true }) : { service: svcs[0] ? svcs[0].id : 'fin_de_bail', adresse: '', npa_ville: '1530 Payerne', precision_adresse: '', date: today(), heure_debut: '08:00', heure_fin: '12:00', a_ne_pas_faire: [], consignes: '', code_porte: '', acces: '', contact_nom: '', contact_tel: '', equipe: [], ck: true };
    const hasCk = c && S.checklist(c.id).length;
    const inp = (k, ph, type = 'text', extra = '') => `<input class="in" id="f-${k}" type="${type}" placeholder="${ph}" value="${esc(v[k] || '')}" ${extra}>`;
    const membres = equipeActive();
    const sv = svc(v.service);
    return `<div class="scr" style="padding-bottom:130px"><div class="topbar"><button class="txtbtn" style="margin:0;padding:0 4px" data-act="fcancel" data-id="${id || ''}">Annuler</button><span class="small">Aucun prix dans l'app</span></div>
      <div class="h2">${c ? 'Modifier le chantier' : 'Nouveau chantier'}</div>
      <span class="fl">Service</span>
      <div class="chips wrap" id="f-svc">${svcs.concat(svcs.some(s => s.id === v.service) ? [] : [sv]).map(s => `<button type="button" class="chip ${v.service === s.id ? 'on' : ''}" data-act="fsvc" data-v="${esc(s.id)}">${dotC(s.couleur)}${esc(s.nom)}</button>`).join('')}<button type="button" class="chip add" data-act="fservices" data-id="${id || ''}">${I.plus}Service</button></div>
      <div class="f">
      <span class="fl" style="margin-bottom:-2px">Adresse</span>${inp('adresse', 'Rue et numéro', 'text', 'autocomplete="off"')}
      <div class="two">${inp('npa_ville', 'NPA et ville')}${inp('precision_adresse', 'Étage, porte')}</div>
      <span class="fl" style="margin-bottom:-2px">Quand</span>
      <div class="two" style="display:grid;grid-template-columns:1.5fr 1fr 1fr">${inp('date', '', 'date')}${inp('heure_debut', '', 'time')}${inp('heure_fin', '', 'time')}</div>
      </div>
      <span class="fl">Qui y va</span>
      ${membres.length ? `<div class="chips wrap" id="f-qui">${membres.map(m => `<button type="button" class="chip g ${(v.equipe || []).includes(m.id) ? 'on' : ''}" data-act="fqui" data-v="${m.id}">${(v.equipe || []).includes(m.id) ? I.check : ''}${esc(m.prenom)}</button>`).join('')}</div>` : '<div class="warn">Accepte d\'abord les membres dans Équipe.</div>'}
      <span class="fl">À ne pas faire · une consigne par ligne</span>
      <textarea class="in" id="f-anpf" rows="3" placeholder="Ex. Pas d'eau de Javel sur le parquet">${esc((v.a_ne_pas_faire || []).join('\n'))}</textarea>
      <span class="fl">Consignes pour l'équipe</span>
      <textarea class="in" id="f-consignes" rows="3" placeholder="Ex. Les clés sont chez la concierge, au rez.">${esc(v.consignes || '')}</textarea>
      <span class="fl">Accès</span>
      <div class="f"><div class="two">${inp('code_porte', 'Code porte')}${inp('acces', 'Clés, accès')}</div></div>
      <span class="fl">Contact sur place</span>
      <div class="f"><div class="two">${inp('contact_nom', 'Nom')}${inp('contact_tel', 'Téléphone', 'tel')}</div></div>
      <div id="f-ckrow">${hasCk ? '' : ckRow(sv, v.ck)}</div>
      </div><div class="foot"><button class="btn" data-act="fsave" data-id="${id || ''}">${c ? 'Enregistrer' : 'Créer le chantier'}</button></div>`;
  }
  const ckRow = (s, on) => s.checklist && s.checklist.length ? `<span class="fl">Checklist</span><button type="button" class="li" data-act="ftg" style="border:0"><span>Checklist type ${esc(s.nom)}<br><span class="small">${s.checklist.length} points · ${[...new Set(s.checklist.map(k => k.piece))].slice(0, 3).map(p => p.toLowerCase()).join(', ')}</span></span><span class="sw ${on !== false ? 'on' : ''}" id="f-ck"></span></button>` : '';
  function saveForm(id) {
    const v = readForm(id); const s = svc(v.service);
    if (!v.adresse || !v.npa_ville) return toast("Il manque l'adresse", false);
    if (!v.date || !v.heure_debut || !v.heure_fin) return toast('Il manque la date ou les heures', false);
    if (v.heure_fin <= v.heure_debut) return toast('La fin doit être après le début', false);
    const old = id ? S.chantier(id) : null;
    const ch = Object.assign({}, v, { titre: old && old.titre ? old.titre : s.nom, extreme_urgent: !!s.urgence, repetition: old ? old.repetition || s.repetition || null : s.repetition || null });
    delete ch.equipe; delete ch.ck;
    const ck = v.ck && s.checklist && s.checklist.length ? s.checklist : null;
    const nid = S.enregistrerChantier(ch, v.equipe, ck); draft = null;
    location.replace('#/c/' + nid); pile.pop(); toast(id ? 'Chantier modifié' : `Chantier créé${v.equipe.length ? ' · visible chez ' + v.equipe.map(q => S.employe(q).prenom).join(', ') : ''}`);
  }
  function sheetEquipe(cid) {
    const c = S.chantier(cid); const sel = new Set(c.equipe || []); const ms = equipeActive();
    const deja = m => { const a = at(c.date, c.heure_debut), b = at(c.date, c.heure_fin);
      const x = S.tousChantiers().find(o => o.id !== c.id && o.date === c.date && (o.equipe || []).includes(m.id) && at(o.date, o.heure_debut) < b && at(o.date, o.heure_fin) > a);
      return x ? `<span class="orange" style="font-weight:600">déjà ${esc(x.adresse)} de ${hhmm(x.heure_debut)} à ${hhmm(x.heure_fin)}</span>` : 'libre'; };
    openSheet(`<div class="sh"><div class="h2" style="font-size:28px">Qui y va ?</div><button class="cancel" data-close>Annuler</button></div>
      <div class="sub">${esc(c.adresse)} · ${jourC(c.date).toLowerCase()} · ${hhmm(c.heure_debut)} – ${hhmm(c.heure_fin)}</div>
      ${ms.length ? `<div class="list" id="eqs" style="margin-top:8px;border-top:1px solid var(--line)">${ms.map(m => `<button class="it" data-v="${m.id}">${av(m.id)}<div class="mid"><div class="t">${esc(m.prenom)}</div><div class="d">${deja(m)}</div></div><span class="pt" style="background:none;padding:0;margin:0;min-height:0"><span class="ckb ${sel.has(m.id) ? 'on' : ''}">${sel.has(m.id) ? I.check : ''}</span></span></button>`).join('')}</div>`
        : '<div class="warn" style="margin-top:14px">Personne dans l\'équipe pour l\'instant. Accepte d\'abord les membres dans Équipe.</div>'}
      <button class="btn" style="margin-top:18px" id="save">Enregistrer</button>`, sh => {
      const lab = () => { sh.querySelector('#save').textContent = `Enregistrer · ${sel.size} personne${sel.size > 1 ? 's' : ''}`; }; lab();
      const box = sh.querySelector('#eqs'); if (box) box.onclick = e => { const b = e.target.closest('.it'); if (!b) return; const v = b.dataset.v; sel.has(v) ? sel.delete(v) : sel.add(v); const k = b.querySelector('.ckb'); k.classList.toggle('on', sel.has(v)); k.innerHTML = sel.has(v) ? I.check : ''; lab(); };
      sh.querySelector('#save').onclick = () => { S.setEquipe(cid, [...sel]); closeSheet(); render(); toast('C\'est enregistré'); };
    });
  }
  async function supprimer(cid) {
    const c = S.chantier(cid); const nh = S.tousPointages(cid).length;
    if (!(await ask('Supprimer ce chantier ?', `« ${esc(c.adresse)} » disparaît pour tout le monde, avec ses <b>photos, notes et heures</b>. On ne peut pas revenir en arrière.${nh ? `<br><br><span class="orange">${nh} pointage${nh > 1 ? 's' : ''} d'heures ${nh > 1 ? 'seront effacés' : 'sera effacé'}.</span>` : ''}`, 'Supprimer définitivement', { danger: true, non: 'Garder' }))) return;
    S.supprimerChantier(cid); location.hash = '#/'; toast('Chantier supprimé');
  }

  // mes services
  const COULEURS = ['#4E9F57', '#E9A13B', '#4AA3E0', '#8B5CF0', '#8D4466', '#9B4470', '#B5672E', '#34407A', '#5F656B', '#7A7A2E'];
  let nvCol = '#9B4470';
  const svcSub = s => [s.checklist && s.checklist.length ? `Checklist · ${s.checklist.length} points` : 'Pas de checklist', s.repetition, s.urgence ? 'Heures comptées à part' : null].filter(Boolean).join(' · ');
  function vServices() {
    const ss = S.services();
    return `<div class="scr"><div class="topbar">${backBtn('#/equipe')}</div><div class="h1">Mes services</div><div class="sub">Ils apparaissent quand tu crées un chantier.</div>
      <div class="list" style="margin-top:14px;border-top:1px solid var(--line)">${ss.map(s => `<button class="it" data-go="#/service/${esc(s.id)}">${dotC(s.couleur).replace('class="dot"', 'class="dot" style="width:16px;height:16px;background:' + esc(s.couleur) + '"')}<div class="mid"><div class="t">${esc(s.nom)}</div><div class="d">${esc(svcSub(s))}</div></div><span class="chev">${I.chev}</span></button>`).join('')}</div>
      <div class="box"><div style="font-size:18px;font-weight:700">Nouveau service</div>
        <input class="in" id="ns" placeholder="Ex. Bureaux" style="margin-top:14px">
        <div class="swatch" id="nsc">${COULEURS.slice(5).map(cc => `<button style="background:${cc}" class="${nvCol === cc ? 'on' : ''}" data-act="nvcol" data-v="${cc}" aria-label="Couleur"></button>`).join('')}</div>
        <button class="btn" style="margin-top:16px" data-act="nvsvc">Ajouter le service</button></div>
      </div>${tabs('equipe')}`;
  }
  let svEdit = null;
  function vService(id) {
    const s0 = S.service(id); if (!svEdit || svEdit.id !== id) svEdit = JSON.parse(JSON.stringify(s0));
    const s = svEdit;
    return `<div class="scr" style="padding-bottom:130px"><div class="topbar">${backBtn('#/services')}</div><div class="h2">${dotC(s.couleur)}${esc(s.nom)}</div>
      <span class="fl">Nom</span><input class="in" id="sv-nom" value="${esc(s.nom)}">
      <span class="fl">Couleur</span><div class="swatch">${COULEURS.map(cc => `<button style="background:${cc}" class="${s.couleur === cc ? 'on' : ''}" data-act="svcol" data-v="${cc}" aria-label="Couleur"></button>`).join('')}</div>
      <span class="fl">Répétition (facultatif)</span><input class="in" id="sv-rep" value="${esc(s.repetition || '')}" placeholder="Ex. chaque semaine">
      <button class="li" data-act="svurg" style="margin-top:8px"><span>Heures comptées à part<br><span class="small">Pour l'extrême urgence</span></span><span class="sw ${s.urgence ? 'on' : ''}"></span></button>
      <span class="fl">Checklist type · ${s.checklist.length} point${s.checklist.length > 1 ? 's' : ''}</span>
      ${s.checklist.length ? s.checklist.map((k, i) => `<div class="pt" style="padding-left:16px"><div class="lb"><span>${esc(k.libelle)}</span><small class="muted">${esc(k.piece)}</small></div>
        <button class="more" data-act="svmv" data-i="${i}" data-d="-1" aria-label="Monter">${I.upd}</button><button class="more" data-act="svmv" data-i="${i}" data-d="1" aria-label="Descendre">${I.down}</button><button class="more" data-act="svdel" data-i="${i}" aria-label="Enlever" style="color:var(--red)">${I.x}</button></div>`).join('') : '<div class="free" style="padding-top:0">Pas de checklist pour ce service.</div>'}
      <div class="box" style="margin-top:10px"><div class="f"><div class="two"><input class="in" id="sv-pc" placeholder="Pièce" value="${esc(s._pc || '')}"><input class="in" id="sv-lb" placeholder="Point à faire"></div></div>
        <button class="btn light mid" style="margin-top:12px;background:#fff" data-act="svadd">${I.plus}Ajouter le point</button></div>
      ${s.actif !== false ? '<button class="txtbtn red" style="margin-top:20px" data-act="svoff">Retirer ce service de la liste</button>' : ''}
      </div><div class="foot"><button class="btn" data-act="svsave">Enregistrer</button></div>`;
  }
  const svKeep = () => { if (!svEdit) return; const n = document.getElementById('sv-nom'); if (n) svEdit.nom = n.value.trim() || svEdit.nom; const r = document.getElementById('sv-rep'); if (r) svEdit.repetition = r.value.trim() || null; const pc = document.getElementById('sv-pc'); if (pc) svEdit._pc = pc.value.trim(); };

  // heures de l'équipe
  let phOff = 0;
  function vPHeures() {
    const m = S.addDays(monday(new Date()), phOff * 7); const fin = S.addDays(m, 7).getTime();
    const ps = S.tousPointages().filter(p => p.debut >= m.getTime() && p.debut < fin);
    const urg = p => urgent(S.chantier(p.chantier_id));
    const tot = ps.reduce((s, p) => s + lenP(p), 0); const U = ps.filter(urg).reduce((s, p) => s + lenP(p), 0);
    const gens = S.membres().filter(e => ps.some(p => p.employe_id === e.id));
    const av2 = ps.filter(aVerifier);
    return `<div class="scr"><div class="top" style="align-items:center"><div class="h1">Heures</div>${weekNav(m, 'phwk')}</div>
      <div class="big">${dur(tot)}</div><div class="sub">Toute l'équipe · ${weekLab(m)}${U ? ` · dont <b class="red">${dur(U)} en urgence</b>` : ''}</div>
      <div class="list" style="margin-top:16px;border-top:1px solid var(--line)">${gens.length ? gens.map(e => { const mine = ps.filter(p => p.employe_id === e.id); const t = mine.reduce((a, p) => a + lenP(p), 0); const u = mine.filter(urg).reduce((a, p) => a + lenP(p), 0); const nc = new Set(mine.map(p => p.chantier_id)).size; const k = mine.filter(p => p.corrige).length;
        return `<button class="it" data-go="#/membre/${e.id}">${av(e.id)}<div class="mid"><div class="t">${esc(e.prenom)}</div><div class="d">${k ? `<b class="orange" style="font-weight:600">${nc} chantier${nc > 1 ? 's' : ''} · ${k} corrigée${k > 1 ? 's' : ''}</b>` : `${nc} chantier${nc > 1 ? 's' : ''}`}</div></div><div class="r"><b>${dur(t)}</b>${u ? `<small class="red" style="font-weight:600">dont ${dur(u)} urgence</small>` : ''}</div></button>`; }).join('') : '<div class="free">Pas d\'heures cette semaine.</div>'}</div>
      ${av2.map(p => { const c = S.chantier(p.chantier_id); return `<div class="verif"><div class="k">Heure corrigée à vérifier</div><div class="t">${esc(S.employe(p.employe_id).prenom)} · ${jourC(S.iso(new Date(p.debut))).toLowerCase()} · ${c ? esc(c.adresse) : ''}</div>
        <div class="d">${p.debut_avant ? clock(p.debut_avant) : '?'} – ${p.fin_avant ? clock(p.fin_avant) : 'en cours'} → <b style="color:var(--ink)">${clock(p.debut)} – ${p.fin ? clock(p.fin) : 'en cours'}</b> · ${esc((p.raison_correction || '').toLowerCase())}</div>
        <div class="row2"><button class="btn white" data-act="verif" data-p="${p.id}" data-v="0">Refuser</button><button class="btn" data-act="verif" data-p="${p.id}" data-v="1">Accepter</button></div></div>`; }).join('')}
      <div class="small" style="text-align:center;margin-top:20px">Ici, seulement des heures. Le calcul en francs se fait à part.</div>
      </div>${tabs('heures')}`;
  }

  // équipe
  function vEquipe() {
    const ms = S.membres().filter(m => m.id !== S.moi().id);
    const att = ms.filter(m => m.statut === 'attente'), act = ms.filter(m => m.statut === 'actif' || (!m.statut && m.actif)), off = ms.filter(m => m.statut === 'desactive' || m.statut === 'refuse');
    const ss = S.services();
    return `<div class="scr"><div class="h1">Équipe</div>
      <button class="invite" data-act="share"><div><b>Inviter quelqu'un</b><span>Envoie le lien de l'app sur WhatsApp</span></div><span class="round">${I.share}</span></button>
      ${att.length ? `<div class="lab nb">Attend ton accord · ${att.length}</div>${att.map(m => `<div class="req"><div class="who">${av(m.id)}<div><b>${esc(m.prenom)}</b><span>${esc(m.email || '')}</span></div></div>
        <div class="row2"><button class="btn white" data-act="statut" data-id="${m.id}" data-v="refuse">Refuser</button><button class="btn" data-act="statut" data-id="${m.id}" data-v="actif">Accepter</button></div></div>`).join('')}` : ''}
      <div class="lab">Membres · ${act.length}</div>
      ${act.length ? `<div class="list">${act.map(m => `<div class="it" style="padding:6px 0">${av(m.id)}<button class="mid" data-go="#/membre/${m.id}" style="min-height:56px;text-align:left"><div class="t">${esc(m.prenom)}</div></button><button class="linkr" data-act="statut" data-id="${m.id}" data-v="desactive">Désactiver</button><button class="linkr" style="color:var(--red)" data-act="delmembre" data-id="${m.id}">Supprimer</button></div>`).join('')}</div>` : '<div class="free">Personne pour l\'instant. Touche « Inviter quelqu\'un ».</div>'}
      ${off.length ? `<div class="lab">Accès coupé · ${off.length}</div><div class="list">${off.map(m => `<div class="it" style="padding:6px 0">${av(m.id)}<div class="mid"><div class="t muted">${esc(m.prenom)}</div></div><button class="linkr" style="color:var(--green)" data-act="statut" data-id="${m.id}" data-v="actif">Réactiver</button><button class="linkr" style="color:var(--red)" data-act="delmembre" data-id="${m.id}">Supprimer</button></div>`).join('')}</div>` : ''}
      <div class="lab">Réglages</div>
      <div><button class="li" data-go="#/services"><span style="display:flex;align-items:center"><span class="dots3">${ss.slice(0, 3).map(s => `<i style="background:${esc(s.couleur)}"></i>`).join('')}</span>Mes services</span><span class="v">${ss.length} <span style="vertical-align:-4px">${I.chev.replace('<svg', '<svg width="18" height="18"')}</span></span></button>
      ${envoiLi()}<button class="li" data-go="#/installer"><span>Aide à l'installation</span><span class="v">${I.chev.replace('<svg', '<svg width="18" height="18"')}</span></button>
      ${S.mode === 'demo' ? '<button class="li" data-act="reset"><span>Recommencer la démo</span></button>' : '<button class="li" data-act="logout"><span class="red" style="font-weight:600">Se déconnecter</span></button>'}</div>
      </div>${tabs('equipe')}`;
  }

  // fiche d'un membre
  let mPer = 'mois', mOff = 0;
  function vMembre(id) {
    const e = S.employe(id); if (!e || e.prenom === '?') return vEquipe();
    let a, b, lab;
    if (mPer === 'mois') { const d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); d.setMonth(d.getMonth() + mOff); a = d.getTime(); const f = new Date(d); f.setMonth(f.getMonth() + 1); b = f.getTime(); lab = cap(MOIS[d.getMonth()]); }
    else { const m = S.addDays(monday(new Date()), mOff * 7); a = m.getTime(); b = S.addDays(m, 7).getTime(); lab = `Sem. ${weekNo(m)}`; }
    const ps = S.tousPointages().filter(p => p.employe_id === id && p.debut >= a && p.debut < b);
    const cids = [...new Set(ps.map(p => p.chantier_id))].map(S.chantier).filter(Boolean).sort((x, y) => (y.date + y.heure_debut).localeCompare(x.date + x.heure_debut));
    const ns = S.notes().filter(n => n.employe_id === id && n.ecrite_le >= a && n.ecrite_le < b);
    const tot = ps.reduce((s, p) => s + lenP(p), 0);
    const depuis = e.cree_le ? new Date(e.cree_le) : null;
    return `<div class="scr"><div class="topbar">${backBtn('#/equipe')}${e.telephone ? `<a class="pillbtn" href="tel:${esc(e.telephone)}">${I.tel}Appeler</a>` : ''}</div>
      <div class="me">${av(id, 'xl')}<div><div class="h1">${esc(e.prenom)}</div><div class="sub">${depuis && !isNaN(depuis) ? `Dans l'équipe depuis ${MC[depuis.getMonth()]} ${depuis.getFullYear()}` : esc(e.email || '')}</div></div></div>
      <div class="top" style="align-items:center;margin-top:18px"><div class="weeknav"><button data-act="mwk" data-d="-1" aria-label="Avant">${I.back}</button><span style="min-width:110px">${lab}</span><button data-act="mwk" data-d="1" aria-label="Après">${I.chev}</button></div>
        <div style="font-size:16px"><button data-act="mper" data-v="semaine" class="${mPer === 'semaine' ? '' : 'muted'}" style="min-height:44px;font-weight:${mPer === 'semaine' ? 700 : 500}">Semaine</button> · <button data-act="mper" data-v="mois" class="${mPer === 'mois' ? '' : 'muted'}" style="min-height:44px;font-weight:${mPer === 'mois' ? 700 : 500}">Mois</button></div></div>
      <div class="stats"><div><b>${dur(tot)}</b><span>heures</span></div><div><b>${cids.length}</b><span>chantiers</span></div><div><b>${ns.length}</b><span>notes</span></div></div>
      <div class="lab">Chantiers effectués</div>
      ${cids.length ? `<div class="list">${cids.map(c => { const mine = ps.filter(p => p.chantier_id === c.id).sort((x, y) => x.debut - y.debut); const t = mine.reduce((s, p) => s + lenP(p), 0); const o = mine.find(p => !p.fin);
        const cn = S.notes(c.id).filter(n => n.employe_id === id); const nph = S.photos(c.id).filter(p => p.employe_id === id).length; const sc = S.checklist(c.id).filter(k => k.etat === 'souci' && k.par === id).length + cn.filter(n => n.categorie && !n.checklist_id).length;
        const ck = S.checklist(c.id); const ok = ck.filter(k => k.etat !== 'a_faire').length;
        return `<button class="it" data-go="#/c/${c.id}" style="align-items:flex-start"><div class="mid"><div class="t">${esc(c.adresse)}</div>
          <div class="d">${dotS(c)}${jourC(c.date)} · ${clock(mine[0].debut)} –&nbsp;${o ? '<b class="green">en cours</b>' : clock(mine[mine.length - 1].fin)}${mine.some(p => p.corrige) ? '&nbsp;· <b class="orange">corrigée</b>' : ''}</div>
          ${cn.map(n => `<div class="quote">« ${esc(n.texte)} »</div>`).join('')}
          ${nph || sc || ck.length ? `<div class="d2">${nph ? `<span>${nph} photo${nph > 1 ? 's' : ''}</span>` : ''}${sc ? `<b class="red">${sc} souci${sc > 1 ? 's' : ''}</b>` : ''}${ck.length ? `<span>checklist ${ok}/${ck.length}</span>` : ''}</div>` : ''}</div>
          <div class="r"><b>${dur(t)}</b></div></button>`; }).join('')}</div>` : '<div class="free">Pas de chantier sur cette période.</div>'}
      ${e.role !== 'patron' && e.id !== S.moi().id ? `<button class="txtbtn red" style="margin-top:26px" data-act="delmembre" data-id="${id}">Supprimer ${esc(e.prenom)} de l'équipe</button>` : ''}
      </div>${tabs('equipe')}`;
  }

  // ---------- CONNEXION ----------
  function vLogin(err) {
    return `<div class="scr login"><div class="logo">M</div>
      <div class="h1" style="margin-top:22px">Malo · équipe</div><div class="sub" style="font-size:16px">Connecte-toi, ou crée ton compte si tu es nouveau.</div>
      ${window.MALO_SANS_STOCKAGE ? '<div class="warn" style="margin-top:14px">Ton téléphone bloque l\'enregistrement : l\'app marche, mais il faudra te reconnecter à chaque ouverture. Pour l\'éviter, autorise les cookies pour ce site dans les réglages.</div>' : ''}
      <form id="lg" class="f" style="margin-top:22px"><input class="in" type="email" id="le" autocomplete="username" placeholder="E-mail" required>
      <input class="in" type="password" id="lp" autocomplete="current-password" placeholder="Mot de passe" required>
      ${err ? `<div class="err">${esc(err)}</div>` : ''}
      <button class="btn" type="submit">Se connecter</button></form>
      <div class="sub" style="text-align:center;margin-top:26px">Nouveau dans l'équipe ?</div>
      <button class="btn light" style="margin-top:10px" data-act="go" data-to="#/inscription">Créer mon compte</button></div>`;
  }
  function vInscription(err) {
    return `<div class="scr login" style="padding-top:calc(22px + var(--safe-t))"><div class="topbar"><button class="round" data-act="go" data-to="#/" aria-label="Retour">${I.back}</button></div>
      <div class="h1">Créer mon compte</div><div class="sub" style="font-size:16px">Le patron reçoit ta demande et l'accepte. Ensuite tu vois tes chantiers.</div>
      <form id="ins" class="f" style="margin-top:22px"><input class="in" id="ip" autocomplete="given-name" placeholder="Prénom" required>
      <input class="in" type="email" id="ie" autocomplete="username" placeholder="E-mail" required>
      <input class="in" type="tel" id="it" autocomplete="tel" placeholder="Téléphone (facultatif)">
      <input class="in" type="password" id="iw" autocomplete="new-password" placeholder="Mot de passe (8 caractères minimum)" minlength="8" required>
      ${err ? `<div class="err">${esc(err)}</div>` : ''}
      <button class="btn" type="submit">Envoyer ma demande</button></form></div>`;
  }
  function vPasActive() {
    const st = S.statut && S.statut(); const coupe = st === 'desactive' || st === 'refuse';
    return `<div class="scr login"><div class="round" style="width:72px;height:72px;background:${coupe ? 'var(--red-soft)' : 'var(--green-soft)'};color:${coupe ? 'var(--red)' : 'var(--green)'}">${coupe ? I.x : I.clock}</div>
      <div class="h1" style="margin-top:20px">${coupe ? 'Accès coupé' : 'Demande envoyée'}</div><div class="sub" style="margin-top:8px;font-size:16px;line-height:1.5">${coupe ? 'Ton accès à l\'app d\'équipe a été coupé par le patron.' : `Le patron doit accepter ton compte (${esc(S.email())}). Reviens ici ensuite : tes chantiers apparaîtront.`}</div>
      <button class="btn" style="margin-top:26px" data-act="resync">Réessayer</button><button class="txtbtn red" style="margin-top:10px" data-act="logout">Se déconnecter</button></div>`;
  }

  // ---------- ROUTAGE ----------
  async function render() {
    clearInterval(timer);
    if (S.needsLogin && S.needsLogin()) { $app.innerHTML = location.hash === '#/inscription' ? vInscription() : vLogin(); return; }
    if (S.enregistre && S.synchro() && !S.enregistre()) { $app.innerHTML = vPasActive(); return; }
    const p = location.hash.replace(/^#\/?/, '').split('/');
    let html;
    if (patron()) {
      if (p[0] === 'nouveau') html = vForm(null);
      else if (p[0] === 'c' && p[2] === 'modifier') html = vForm(p[1]);
      else if (p[0] === 'c' && p[2] === 'checklist') html = vCkLecture(p[1]);
      else if (p[0] === 'c') html = vPChantier(p[1]);
      else if (p[0] === 'planning') html = vPlanning();
      else if (p[0] === 'heures') html = vPHeures();
      else if (p[0] === 'equipe') html = vEquipe();
      else if (p[0] === 'membre') html = vMembre(p[1]);
      else if (p[0] === 'services') html = vServices();
      else if (p[0] === 'service') html = vService(decodeURIComponent(p[1] || ''));
      else if (p[0] === 'installer') html = vInstaller();
      else html = vPJour();
    } else {
      if (p[0] === 'heures') html = vHeures();
      else if (p[0] === 'moi') html = vMoi();
      else if (p[0] === 'notifs') html = vNotifs();
      else if (p[0] === 'installer') html = vInstaller();
      else if (p[0] === 'c' && p[2] === 'photo') html = vPhoto(p[1]);
      else if (p[0] === 'c') html = vFiche(p[1]);
      else html = vPlanning();
    }
    $app.innerHTML = html;
    if (document.querySelector('[data-chrono]')) timer = setInterval(() => document.querySelectorAll('[data-chrono]').forEach(el => { el.textContent = chrono(now() - Number(el.dataset.chrono)); }), 1000);
  }
  window.addEventListener('hashchange', () => {
    const h = location.hash || '#/';
    if (pile.length > 1 && pile[pile.length - 2] === h) pile.pop(); else pile.push(h);
    const base = r => r.split('/').slice(0, 3).join('/');
    if (!/\/photo$/.test(h)) lastShot = null;
    if (!/^#\/service\//.test(h)) svEdit = null;
    if (!/^#\/(nouveau|services|service\/|c\/[^/]+\/modifier)/.test(h)) draft = null;
    void base; window.scrollTo(0, 0); closeSheet(); document.querySelectorAll('.lightbox').forEach(x => x.remove()); render();
  });
  window.addEventListener('store-change', () => { if (!document.querySelector('.sheet,.lightbox') && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) render(); });
  window.addEventListener('online', render); window.addEventListener('offline', render);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !document.querySelector('.sheet')) render(); });

  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-act]');
    if (!b) { const g = e.target.closest('[data-go]'); if (g) location.hash = g.dataset.go; return; }
    if (b.tagName === 'INPUT') return;
    const a = b.dataset.act; const id = b.dataset.id;
    if (a === 'back') retour(b.dataset.def);
    else if (a === 'go') location.hash = b.dataset.to;
    else if (a === 'pv') { pv = b.dataset.v; render(); }
    else if (a === 'iti') sheetIti(S.chantier(id));
    else if (a === 'commencer') commencer(id);
    else if (a === 'terminer') terminer(id);
    else if (a === 'fsec') { fSec = b.dataset.v; render(); }
    else if (a === 'signaler') sheetSignal(id);
    else if (a === 'note') sheetNote(id);
    else if (a === 'corr') sheetCorr(b.dataset.p);
    else if (a === 'ajout') sheetCorr(null, id);
    else if (a === 'room') { const r = b.dataset.r; const pts = S.checklist(fCid).filter(k => k.piece === r); const all = pts.every(k => k.etat !== 'a_faire'); const cur = openRooms[r] != null ? openRooms[r] : !all; openRooms[r] = !cur; render(); }
    else if (a === 'allroom') { S.checklist(fCid).filter(k => k.piece === b.dataset.r && k.etat === 'a_faire').forEach(k => S.setPoint(k.id, 'fait')); openRooms[b.dataset.r] = false; render(); }
    else if (a === 'tick') { const k = S.checklist(fCid).find(x => x.id === b.dataset.k); if (!k) return; if (k.etat === 'souci') return sheetMenuPt(k.id); S.setPoint(k.id, k.etat === 'a_faire' ? 'fait' : 'a_faire'); render(); }
    else if (a === 'menu') sheetMenuPt(b.dataset.k);
    else if (a === 'ptype') { phType = b.dataset.v; render(); }
    else if (a === 'ppiece') { phPiece = b.dataset.v; render(); }
    else if (a === 'phdone') { fSec = 'photos'; fCid = id; retour('#/c/' + id); }
    else if (a === 'photo') lightbox(b.dataset.p);
    else if (a === 'hwk') { hOff += Number(b.dataset.d); render(); }
    else if (a === 'pref') { const k = b.dataset.k; S.setPref(k, !S.prefs()[k]); render(); }
    else if (a === 'toutlu') { S.toutLu(); render(); }
    else if (a === 'notifs') toast(S.mode === 'demo' ? 'Les notifications marcheront avec le vrai compte.' : 'Bientôt : les notifications arrivent dans une prochaine version.', false);
    else if (a === 'logout') {
      const n = S.attente ? S.attente() : 0;
      if (await ask('Se déconnecter ?', n ? `<b class="orange">${n} chose${n > 1 ? 's' : ''} pas encore envoyée${n > 1 ? 's' : ''}</b> (photos, heures…) ${n > 1 ? 'seront perdues' : 'sera perdue'}. Attends d'avoir du réseau.` : 'Tu pourras te reconnecter avec ton e-mail et ton mot de passe.', 'Se déconnecter', { danger: !!n })) { S.logout(); location.hash = '#/'; render(); }
    }
    else if (a === 'resync') { await S.sync(); render(); }
    else if (a === 'reset') { if (await ask('Recommencer la démo ?', 'Les chantiers fictifs reviennent comme au début.', 'Recommencer')) { await S.reset(); openRooms = {}; lastShot = null; pv = null; location.hash = '#/'; render(); } }
    // patron
    else if (a === 'hgo') { const t = Number(b.dataset.t); phOff = Math.round((monday(new Date(t)) - monday(new Date())) / (7 * 864e5)); location.hash = '#/heures'; }
    else if (a === 'phwk') { phOff += Number(b.dataset.d); render(); }
    else if (a === 'verif') { const ok = b.dataset.v === '1'; if (!ok && !(await ask('Refuser cette correction ?', "L'heure d'avant revient et l'employé est prévenu.", 'Refuser', { danger: true }))) return; S.verifier(b.dataset.p, ok); render(); toast(ok ? 'Heure acceptée' : 'Heure refusée'); }
    else if (a === 'pfilt') { pFilt = b.dataset.v; render(); }
    else if (a === 'equipe') sheetEquipe(id);
    else if (a === 'suppr') supprimer(id);
    else if (a === 'fsvc') { document.querySelectorAll('#f-svc .chip:not(.add)').forEach(x => x.classList.toggle('on', x === b)); const r = document.getElementById('f-ckrow'); if (r && (r.innerHTML || !document.querySelector('[data-act="fsave"]').dataset.id)) r.innerHTML = ckRow(svc(b.dataset.v), true); }
    else if (a === 'fqui') { b.classList.toggle('on'); b.innerHTML = (b.classList.contains('on') ? I.check : '') + esc(S.employe(b.dataset.v).prenom); }
    else if (a === 'ftg') { const s = document.getElementById('f-ck'); if (s) s.classList.toggle('on'); }
    else if (a === 'fsave') saveForm(id);
    else if (a === 'fservices') { draft = readForm(id || null); draft.id = id || null; location.hash = '#/services'; }
    else if (a === 'fcancel') { const v = readForm(id); const c = id ? S.chantier(id) : null; const sale = c ? (v.adresse !== c.adresse || v.date !== c.date || v.heure_debut !== hhmm(c.heure_debut) || v.heure_fin !== hhmm(c.heure_fin)) : (v.adresse || v.a_ne_pas_faire.length || v.consignes || v.equipe.length);
      if (sale && !(await ask('Quitter sans enregistrer ?', 'Ce que tu as écrit sera perdu.', 'Quitter', { non: 'Continuer', danger: true }))) return; draft = null; retour(id ? '#/c/' + id : '#/'); }
    else if (a === 'delmembre') { const m = S.employe(id);
      if (!(await ask(`Supprimer ${m.prenom} ?`, `${esc(m.prenom)} disparaît de l'app pour de bon : son compte, <b>ses heures, ses photos et ses notes</b> sont effacés. On ne peut pas revenir en arrière.<br><br>Pour juste couper l'accès, utilise plutôt « Désactiver ».`, 'Supprimer définitivement', { danger: true, non: 'Garder' }))) return;
      try { await S.supprimerMembre(id); if (/^#\/membre\//.test(location.hash)) location.hash = '#/equipe'; else render(); toast(`${m.prenom} est supprimé`); }
      catch (er) { toast(/réseau/.test(er.message) ? er.message : /supprimer_membre|PGRST202|404/.test(er.message) ? 'Il manque le réglage SQL 6 dans Supabase.' : "La suppression n'a pas marché. Réessaie.", false); } }
    else if (a === 'statut') { const m = S.membres().find(x => x.id === id); const v = b.dataset.v;
      if (v === 'desactive' && !(await ask(`Couper l'accès de ${m.prenom} ?`, `${esc(m.prenom)} ne verra plus rien dans l'app. Tu pourras le réactiver plus tard.`, 'Désactiver', { danger: true }))) return;
      if (v === 'refuse' && !(await ask(`Refuser ${m.prenom} ?`, 'Sa demande est refusée : pas d\'accès à l\'app.', 'Refuser', { danger: true }))) return;
      S.setStatut(m.id, v); render(); toast(v === 'actif' ? `${m.prenom} fait partie de l'équipe` : 'C\'est fait'); }
    else if (a === 'share') { const url = location.origin + location.pathname; const txt = 'Voici l\'app de l\'équipe Malo Nettoyage : ouvre le lien et crée ton compte.';
      if (navigator.share) navigator.share({ title: 'Malo · équipe', text: txt, url }).catch(() => {}); else { try { await navigator.clipboard.writeText(url); toast('Lien copié'); } catch (er) { toast(url, false); } } }
    else if (a === 'nvcol') { nvCol = b.dataset.v; document.querySelectorAll('#nsc button').forEach(x => x.classList.toggle('on', x === b)); }
    else if (a === 'nvsvc') { const n = (document.getElementById('ns').value || '').trim(); if (!n) return toast('Écris le nom du service', false);
      const sid = n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 24) + '_' + Math.random().toString(36).slice(2, 6);
      S.enregistrerService({ id: sid, nom: n, couleur: nvCol, checklist: [], ordre: S.services().length + 1 }); toast('Service ajouté');
      if (draft) { draft.service = sid; retour(draft.id ? `#/c/${draft.id}/modifier` : '#/nouveau'); } else render(); }
    else if (a === 'svcol') { svKeep(); svEdit.couleur = b.dataset.v; render(); }
    else if (a === 'svurg') { svKeep(); svEdit.urgence = !svEdit.urgence; render(); }
    else if (a === 'svmv') { svKeep(); const i = Number(b.dataset.i), j = i + Number(b.dataset.d); const L = svEdit.checklist; if (j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; render(); }
    else if (a === 'svdel') { svKeep(); svEdit.checklist.splice(Number(b.dataset.i), 1); render(); }
    else if (a === 'svadd') { svKeep(); const pc = (document.getElementById('sv-pc').value || '').trim() || 'Partout'; const lb = (document.getElementById('sv-lb').value || '').trim(); if (!lb) return toast('Écris le point à faire', false); svEdit.checklist.push({ piece: pc, libelle: lb, aide: null }); svEdit._pc = pc; render(); setTimeout(() => { const x = document.getElementById('sv-lb'); if (x) x.focus(); }, 30); }
    else if (a === 'svsave') { svKeep(); const s = Object.assign({}, svEdit); delete s._pc; S.enregistrerService(s); svEdit = null; toast('Service enregistré'); retour('#/services'); }
    else if (a === 'svoff') { if (!(await ask('Retirer ce service ?', 'Il ne sera plus proposé pour les nouveaux chantiers. Les anciens chantiers le gardent.', 'Retirer', { danger: true }))) return; const s = Object.assign({}, svEdit, { actif: false }); delete s._pc; S.enregistrerService(s); svEdit = null; retour('#/services'); }
    else if (a === 'mwk') { mOff += Number(b.dataset.d); render(); }
    else if (a === 'mper') { mPer = b.dataset.v; mOff = 0; render(); }
  });
  document.addEventListener('submit', async e => {
    if (e.target.id === 'ins') {
      e.preventDefault(); const f = e.target; const b = f.querySelector('button'); b.disabled = true; b.textContent = 'Envoi…';
      try { await S.inscrire(f.querySelector('#ip').value.trim(), f.querySelector('#ie').value.trim(), f.querySelector('#iw').value, f.querySelector('#it').value.trim()); location.hash = '#/'; render(); }
      catch (err) { $app.innerHTML = vInscription(navigator.onLine ? err.message : 'Pas de réseau. Réessaie quand tu as du réseau.'); }
      return;
    }
    if (e.target.id !== 'lg') return; e.preventDefault();
    const b = e.target.querySelector('button'); b.disabled = true; b.textContent = 'Connexion…';
    try { await S.login(e.target.querySelector('#le').value.trim(), e.target.querySelector('#lp').value); location.hash = '#/'; render(); }
    catch (err) { $app.innerHTML = vLogin(/invalid/i.test(err.message) ? 'E-mail ou mot de passe incorrect.' : (navigator.onLine ? err.message : 'Pas de réseau. Réessaie quand tu as du réseau.')); }
  });
  document.addEventListener('change', e => { const i = e.target; if (i.dataset && i.dataset.act === 'shoot' && i.files[0]) shoot(i.dataset.id, i.files[0]).catch(() => toast('La photo n\'a pas pu être gardée', false)); });

  if (S.mode === 'demo') { const d = document.createElement('div'); d.className = 'demo'; d.textContent = 'DÉMO · CLIENTS FICTIFS'; document.body.appendChild(d); }
  try { if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
  render();
})();
