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
    gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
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
  const nulle = p => p.verif === 'refusee' && !p.debut_avant; // heure ajoutée puis refusée : ne compte pas
  const lenP = p => nulle(p) ? 0 : (p.fin || now()) - p.debut;
  // paiement, sans montant : l'admin note « payé », l'employé répond « reçu ? »
  const dtC = v => ddmm(typeof v === 'string' && v.length === 10 ? parseD(v) : new Date(v));
  const sansPaie = id => (S.reglages().sansPaie || []).includes(id); // pas de question ni d'état de paiement pour cette personne
  const desaccord = p => !sansPaie(p.employe_id) && !!p.paye_le && p.recu === false && (!p.paye_note_le || p.recu_le > p.paye_note_le); // « pas encore » dit APRÈS que ce soit noté payé
  const paieDe = (p, moi) => { if (!p.fin || nulle(p) || sansPaie(p.employe_id)) return null;
    if (p.recu === true) return ['green', `Paiement reçu${p.recu_le ? ' · ' + dtC(p.recu_le) : ''}`];
    if (desaccord(p)) return ['red', `Noté payé le ${dtC(p.paye_le)} · pas reçu`];
    if (p.paye_le) return ['orange', `Noté payé le ${dtC(p.paye_le)}${moi ? ' · reçu ?' : ' · pas encore confirmé'}`];
    if (p.recu === false) return ['orange', 'Paiement pas encore reçu'];
    return moi ? ['muted', 'Paiement reçu ?'] : null; };
  const paieAdmin = ps => { const l = ps.map(p => paieDe(p)).filter(Boolean); const r = ['red', 'orange', 'green'].map(k => l.find(x => x[0] === k)).find(Boolean);
    return r ? `<div class="${r[0]}" style="font-weight:600;font-size:14px;margin-top:4px">${r[1]}</div>` : ''; };
  // chantier continué un autre jour : sa date avance, les heures des jours d'avant restent. Seules celles depuis sa date disent s'il est fini.
  const duJour = (c, p) => !p.fin || p.debut >= parseD(c.date).getTime();
  const suite = c => S.tousPointages(c.id).some(p => !nulle(p) && p.debut < parseD(c.date).getTime());
  const mesFinis = c => S.pointages(c.id).filter(p => p.fin && !nulle(p) && duJour(c, p));
  const svcLabel = c => `${dotS(c)}${esc(svc(c).nom)}`;
  const ville = c => esc(String(c.npa_ville || '').replace(/^\d+\s*/, ''));
  const PIECES_VITRES = ['Intérieur', 'Extérieur']; // vitres : on photographie dedans ou dehors, pas des pièces
  const estVitres = cid => { const c = S.chantier(cid); return !!c && c.service === 'vitres'; };
  const piecesDe = cid => { if (estVitres(cid)) return PIECES_VITRES.slice(); const r = [...new Set(S.checklist(cid).map(k => k.piece).filter(p => p && p !== 'Partout'))]; (S.reglages ? S.reglages().pieces : ['Cuisine', 'Salle de bain', 'Salon', 'Chambre', 'Entrée', 'WC']).forEach(p => { if (!r.includes(p)) r.push(p); }); return r; };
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
    return `<button class="mini tap" data-go="#/c/${c.id}"><span class="dot"></span><span class="a">En cours · ${ville(c) || esc(c.adresse)}</span><b data-chrono="${o.debut}">${chrono(now() - o.debut)}</b><span class="round">${I.chev}</span></button>`;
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
  // choisir plusieurs chantiers pour les supprimer d'un coup (admin)
  let selC = null; // null = pas en train de choisir
  const choisis = () => [...(selC || [])].map(id => S.chantier(id)).filter(Boolean);
  const rowAct = c => selC && patron() ? `data-act="selc" data-id="${c.id}" aria-pressed="${selC.has(c.id)}"` : `data-go="#/c/${c.id}"`;
  const coche = c => { if (!selC || !patron()) return ''; const on = selC.has(c.id);
    return `<span style="width:28px;height:28px;border-radius:50%;flex:none;display:grid;place-items:center;color:#fff;border:2px solid ${on ? 'var(--red)' : '#C9CCCA'};background:${on ? 'var(--red)' : '#fff'}">${on ? I.check.replace('<svg', '<svg style="width:16px;height:16px"') : ''}</span>`; };
  const selBar = () => { const n = choisis().length;
    return `<div class="tabs" style="padding-left:20px;padding-right:20px"><button class="btn redbg" data-act="selsuppr" ${n ? '' : 'disabled style="opacity:.45"'}>${n ? `Supprimer ${n} chantier${n > 1 ? 's' : ''}` : 'Coche les chantiers à supprimer'}</button></div>`; };
  async function supprimerChoisis() {
    const l = choisis(); if (!l.length) return; const n = l.length;
    const nh = l.reduce((t, c) => t + S.tousPointages(c.id).length, 0); const run = l.filter(c => S.tousPointages(c.id).some(p => !p.fin)).length;
    if (!(await ask(n > 1 ? `Supprimer ces ${n} chantiers ?` : 'Supprimer ce chantier ?', `<div style="max-height:34vh;overflow:auto;color:var(--ink);font-weight:600">${l.map(c => `<div style="padding:4px 0">${esc(c.adresse)} <span class="muted" style="font-weight:500">· ${jourC(c.date)}</span></div>`).join('')}</div><div style="margin-top:12px">Effacé pour tout le monde, avec les <b>photos, notes et heures</b>. On ne peut pas revenir en arrière.</div>${nh ? `<div class="orange" style="margin-top:10px">${nh} pointage${nh > 1 ? 's' : ''} d'heures ${nh > 1 ? 'seront effacés' : 'sera effacé'}${run ? `, dont ${run > 1 ? `${run} chantiers` : 'un chantier'} en cours` : ''}.</div>` : ''}`, 'Supprimer définitivement', { danger: true, non: 'Garder' }))) return;
    l.forEach(c => S.supprimerChantier(c.id)); selC = null; render(); toast(n > 1 ? `${n} chantiers supprimés` : 'Chantier supprimé');
  }
  function vPlanning() {
    const P = patron(); if (!pv || (P && pv === 'jour')) pv = P ? 'avenir' : 'jour';
    const segs = (P ? [['avenir', 'À venir'], ['hist', 'Historique']] : [['jour', "Aujourd'hui"], ['avenir', 'À venir'], ['hist', 'Historique']])
      .map(([k, t]) => `<button data-act="pv" data-v="${k}" class="${pv === k ? 'on' : ''}">${t}</button>`).join('');
    const right = P ? `<button class="round green" data-go="#/nouveau" aria-label="Nouveau chantier">${I.plus}</button>` : bell();
    let head, body;
    if (pv === 'jour') {
      const op = S.pointageOuvert(); const cs = S.chantiers().filter(c => c.date === today() || (op && op.chantier_id === c.id));
      head = `<div class="top"><div><div class="h1">Bonjour ${esc(S.moi().prenom)}</div><div class="sub">${jourL(today())} · ${cs.length ? `${cs.length} chantier${cs.length > 1 ? 's' : ''}` : 'aucun chantier'}</div></div>${right}</div>`;
      body = paieAccueil() + vJour(cs);
    } else if (pv === 'avenir') {
      const fin = S.iso(S.addDays(new Date(), 14));
      const cs = S.chantiers().filter(c => c.date > (P ? S.iso(S.addDays(new Date(), -1)) : today()) && (c.date <= fin || !c.abonnement_id)); // au-delà de 14 jours : tout, sauf les soirs d'abonnement
      head = `<div class="top"><div><div class="h1">À venir</div><div class="sub">${P ? "Aujourd'hui et tous les prochains chantiers" : 'Tes prochains chantiers'}</div></div>${right}</div>`;
      const days = [...new Set(cs.map(c => c.date))];
      body = days.length ? days.map(d => `<div class="lab">${d === today() ? "Aujourd'hui" : jourL(d)}<span>${cs.filter(c => c.date === d).length}</span></div><div class="list">${cs.filter(c => c.date === d).map(c => row(c, P)).join('')}</div>`).join('')
        : `<div class="empty">${''}<div class="ill">${I.sun}</div><b>Rien de prévu</b><p>${P ? 'Touche + pour créer un chantier.' : 'Si un chantier est ajouté pour toi, il apparaît ici.'}</p></div>`;
    } else {
      head = `<div class="top"><div><div class="h1">Historique</div><div class="sub">${P ? 'Les chantiers passés' : 'Tes chantiers passés'}</div></div>${right}</div>`;
      body = vHist(P);
    }
    return `<div class="scr">${head}<div class="seg">${segs}</div>${P && (selC || /class="it"/.test(body)) ? `<div style="display:flex;justify-content:flex-end;margin:8px 0 -14px"><button class="txtbtn" style="width:auto;min-height:44px;padding:0 4px;margin:0;color:var(--${selC ? 'ink' : 'green'});font-weight:700" data-act="selmode">${selC ? 'Annuler' : 'Sélectionner'}</button></div>` : ''}${body}${offline()}${majTxt()}</div>${mini()}${P && selC ? selBar() : tabs(P ? 'planning' : '')}`;
  }
  const row = (c, P) => `<button class="it" ${rowAct(c)}>${coche(c)}<span class="tm">${hhmm(c.heure_debut)}</span><div class="mid"><div class="t">${esc(c.adresse)}</div><div class="d">${svcLabel(c)}&nbsp;· ${durC(c.heure_debut, c.heure_fin)}${P ? ' · ' + esc(noms(c)) : ''}${suite(c) ? '&nbsp;·&nbsp;<b class="green">suite</b>' : c.deplace_depuis && c.date >= today() ? '&nbsp;·&nbsp;<b class="orange">déplacé</b>' : ''}</div></div><span class="chev">${I.chev}</span></button>`;

  // paiement noté par l'admin et pas encore de réponse depuis : la question vient toute seule sur l'accueil (jamais de montant)
  const paieAttend = () => { const moi = S.moi().id; if (sansPaie(moi)) return [];
    return S.pointages().filter(p => p.employe_id === moi && p.fin && !nulle(p) && p.paye_le && (p.recu == null || (p.recu === false && !desaccord(p)))).sort((a, b) => b.debut - a.debut); };
  const paieAccueil = () => paieAttend().map(p => { const c = S.chantier(p.chantier_id);
    return `<div class="now" style="background:var(--green-soft)"><div class="st">Paiement noté le ${dtC(p.paye_le)}${c ? ' · ' + esc(c.adresse) : ''}</div>
      <div style="font-size:24px;font-weight:800;letter-spacing:-.02em;margin-top:8px">L'as-tu reçu ?</div><div class="meta">Travail du ${jourC(S.iso(new Date(p.debut))).toLowerCase()} · ${clock(p.debut)} – ${clock(p.fin)}</div>
      <div class="row2" style="margin-top:16px"><button class="btn mid tap" data-act="recu" data-p="${p.id}" data-v="1">Oui, reçu</button><button class="btn white mid tap" data-act="recu" data-p="${p.id}" data-v="0">Pas encore</button></div></div>`; }).join('');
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
    const vus = groups.slice(0, hSem);
    return vus.map(g => {
      const ps = c => P ? S.tousPointages(c.id) : S.pointages(c.id);
      const tot = g.cs.reduce((s, c) => s + ps(c).reduce((a, p) => a + lenP(p), 0), 0);
      return `<div class="lab">${g.k === m0 ? 'Cette semaine' : g.k === m0 - 7 * 864e5 ? 'Semaine passée' : weekLab(g.m)}<b>${dur(tot)}</b></div><div class="list">${g.cs.map(c => {
        const p = ps(c); const t = p.reduce((a, x) => a + lenP(x), 0); const ck = S.checklist(c.id); const ok = ck.filter(k => k.etat !== 'a_faire').length; const nph = S.photos(c.id).length;
        const corr = p.some(x => x.corrige); const urg = urgent(c);
        const first = p.length ? Math.min(...p.map(x => x.debut)) : null; const last = p.length && p.every(x => x.fin) && !(P && etat(c)[0] === 'run') ? Math.max(...p.map(x => x.fin)) : null;
        return `<button class="it" ${rowAct(c)}>${coche(c)}<div class="mid"><div class="t">${esc(c.adresse)}</div>
          <div class="d">${dotS(c)}${jourC(c.date)} ·&nbsp;${urg ? `<b style="color:#8D4466">${esc(svc(c).nom)}</b>` : esc(svc(c).nom)}${corr ? '&nbsp;· <b class="orange">corrigée</b>' : ''}</div>
          ${(ck.length && ok === ck.length) || nph ? `<div class="d2">${ck.length && ok === ck.length ? `<span class="green" style="font-weight:700">${I.check}${ok}/${ck.length}</span>` : ''}${nph ? `<span>${I.cam}${nph}</span>` : ''}</div>` : ''}</div>
          <div class="r">${p.length ? `<b>${dur(t)}</b><small>${last && new Set(p.map(x => S.iso(new Date(x.debut)))).size > 1 ? `${new Set(p.map(x => S.iso(new Date(x.debut)))).size} jours` : `${clock(first)} – ${last ? clock(last) : 'en cours'}`}</small>` : '<small>pas pointé</small>'}</div></button>`;
      }).join('')}</div>`;
    }).join('') + (groups.length > hSem ? `<button class="btn light" style="margin-top:18px" data-act="hplus">Voir les semaines d'avant</button>` : '');
  }
  let hSem = 4;

  // ---------- FICHE CHANTIER (employé) ----------
  let fSec = 'infos', fCid = null, menuPt = null, openRooms = {};
  // chantier terminé : la même question que dans « Heures »
  const paieFiche = id => { const l = S.pointages(id).filter(p => paieDe(p, true)).sort((a, b) => a.debut - b.debut);
    return l.map(p => { const [k, t] = paieDe(p, true);
      return `<button data-act="paie" data-p="${p.id}" style="display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:56px;margin-top:12px;padding:10px 18px;border-radius:18px;background:var(--surf);text-align:left"><span>${l.length > 1 ? `<span class="small" style="display:block">${clock(p.debut)} – ${clock(p.fin)}</span>` : ''}<b class="${k === 'muted' ? '' : k}" style="font-weight:700;font-size:16px">${t}</b></span><span class="muted" style="font-weight:600;font-size:15px;flex:none">${p.recu == null ? 'Répondre' : 'Changer'}</span></button>`; }).join(''); };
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
        <div class="row2" style="margin-top:16px"><button class="btn light mid" data-act="iti" data-id="${id}">${I.nav}Itinéraire</button>${c.contact_tel ? `<a class="btn light mid" href="tel:${esc(c.contact_tel)}">${I.tel}Appeler</a>` : ''}</div>${paieFiche(id)}`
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
  // plusieurs personnes peuvent cocher le même point ; chacun n'enlève que son propre prénom
  const quiA = k => k.etat === 'a_faire' ? [] : [...new Set([k.par].concat(k.etat === 'fait' ? k.aussi || [] : []).filter(Boolean))];
  const aLui = k => k.etat === 'a_faire' || !k.par || k.par === S.moi().id;
  const jyEtais = k => quiA(k).includes(S.moi().id);
  const quand1 = t => (S.iso(new Date(t)) === today() ? '' : dtC(t) + ' à ') + clock(t);
  const parQui = k => { const l = quiA(k); return l.map(id => id === S.moi().id ? 'Toi' : esc(S.employe(id).prenom)).join(', ') + (l.length === 1 && k.par && k.le ? ' · ' + quand1(k.le) : ''); };
  const pasALui = k => toast(`Noté par ${S.employe(k.par).prenom}. Toi, tu ne peux pas le changer.`, false);
  function vChecklist(c, ck, lecture) {
    const done = ck.filter(k => k.etat !== 'a_faire').length;
    const par = {}; ck.filter(k => k.etat === 'fait').forEach(k => quiA(k).forEach(id => { par[id] = (par[id] || 0) + 1; }));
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
          const e = k.etat; const who = parQui(k);
          const sg = sigs.find(n => n.checklist_id === k.id); const nph = sg ? S.photos(c.id).filter(p => p.note_id === sg.id).length : 0;
          const lab = e === 'souci' ? `<span>${esc(k.libelle)}</span><small>Souci${sg && sg.categorie ? ' · ' + ({ casse: 'casse', materiel: 'matériel', avant_apres: 'avant / après', autre: 'autre' })[sg.categorie] : ''}${nph ? ` · ${nph} photo${nph > 1 ? 's' : ''}` : ''}${who ? ' · ' + who : ''}</small>`
            : `<span>${esc(k.libelle)}</span>${k.aide && e === 'a_faire' ? `<small class="muted" style="font-weight:500">${esc(k.aide)}</small>` : ''}${e === 'pas_concerne' ? `<small class="muted">Pas concerné${who ? ' · ' + who : ''}</small>` : ''}${e === 'fait' && who ? `<small class="green">${who}</small>` : ''}`;
          return `<div class="pt ${e === 'fait' ? 'fait' : e === 'souci' ? 'souci' : e === 'pas_concerne' ? 'na' : ''}">
            <button class="ckb ${e === 'fait' ? 'on' : e === 'souci' ? 'pb' : e === 'pas_concerne' ? 'na' : ''}" ${lecture ? '' : `data-act="tick" data-k="${k.id}"`} aria-label="Cocher">${e === 'fait' ? I.check : e === 'souci' ? '!' : e === 'pas_concerne' ? '–' : ''}</button>
            <button class="lb" ${lecture ? '' : `data-act="tick" data-k="${k.id}"`}>${lab}</button>
            ${lecture ? '' : `<button class="more" data-act="menu" data-k="${k.id}" aria-label="Plus">${I.dots}</button>`}</div>`;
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

  const peutCorr = c => { const r = S.reglages(); return r.corrPeut !== false && Date.now() - parseD(c.date).getTime() <= (Number(r.corrDelai) + 1) * 864e5; };
  function badgeuse(c) {
    const o = S.pointageOuvert();
    if (o && o.chantier_id === c.id) return `<div class="badge"><div class="l"><small><span class="dot"></span>En cours depuis ${clock(o.debut)}</small><b data-chrono="${o.debut}">${chrono(now() - o.debut)}</b></div><button class="go tap" data-act="terminer" data-id="${c.id}">Terminer</button></div>`;
    if (o) { const oc = S.chantier(o.chantier_id); return `<button class="badge off" data-go="#/c/${o.chantier_id}">En cours ailleurs${oc ? ' · ' + esc(oc.adresse) : ''} ›</button>`; }
    const ps = S.pointages(c.id).filter(p => p.fin && duJour(c, p)).sort((a, b) => b.debut - a.debut);
    if (ps.length) { const t = ps.reduce((a, p) => a + lenP(p), 0); return `<div class="badge done"><div class="l"><small>${ps[0].verif === 'refusee' ? '<b class="red">Heure refusée · </b>' : ps[0].corrige ? 'Corrigée · ' : ''}Fait · ${clock(ps[ps.length - 1].debut)} – ${clock(ps[0].fin)}</small><b>${dur(t)}</b></div>${peutCorr(c) ? `<button class="go" data-act="corr" data-p="${ps[0].id}">Corriger l'heure</button>` : ''}</div>`; }
    if (c.date > today()) return `<div class="badge off">${suite(c) ? 'On continue' : 'Prévu'} ${jourC(c.date).toLowerCase()} à ${hhmm(c.heure_debut)}</div>`;
    if (c.date < today()) return `<div class="badge done"><div class="l"><small>Pas pointé</small><b>—</b></div>${peutCorr(c) ? `<button class="go" data-act="ajout" data-id="${c.id}">Ajouter l'heure</button>` : ''}</div>`;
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
    if (o && !sansPaie(S.moi().id)) sheetPaie(o.id, true); else toast(o ? `Chantier terminé · ${dur(now() - o.debut)}` : 'Chantier terminé');
  }
  // l'heure est déjà enregistrée quand cette fenêtre s'ouvre : on peut la fermer sans répondre
  function sheetPaie(pid, fini) {
    const p = S.pointages().find(x => x.id === pid); if (!p || !p.fin) return; const c = chOf(p);
    openSheet(`${fini ? `<div class="green" style="font-weight:700;display:flex;align-items:center;gap:8px">${I.check.replace('<svg', '<svg style="width:20px;height:20px"')}Chantier terminé · ${dur(lenP(p))}</div>` : ''}
      <div class="sh" style="${fini ? 'margin-top:10px' : ''}"><div class="h2" style="font-size:26px">Paiement reçu ?</div><button class="cancel" data-close>${fini ? 'Plus tard' : 'Fermer'}</button></div>
      <div class="sub">${jourC(S.iso(new Date(p.debut)))}${c ? ' · ' + esc(c.adresse) : ''}${p.paye_le ? `<br>L'admin a noté payé le ${dtC(p.paye_le)}.` : ''}</div>
      <button class="btn" style="margin-top:20px" data-r="1">Oui, reçu</button><button class="btn light" style="margin-top:10px" data-r="0">Pas encore</button>
      <div class="small" style="margin-top:14px;text-align:center">Tu peux changer ta réponse quand tu veux dans « Heures ».</div>`, sh => {
      sh.addEventListener('click', ev => { const b = ev.target.closest('[data-r]'); if (!b) return; const oui = b.dataset.r === '1'; S.setRecu(pid, oui); closeSheet(); render(); toast(oui ? 'Noté : paiement reçu' : 'Noté : pas encore reçu'); });
    });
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
      <div class="prev">${cur ? `<img id="big" alt="">${cur.envoye === false ? `<span class="up">${I.up}pas encore envoyée</span>` : ''}<div class="cap"><b>${TYPE[cur.type]}${cur.piece ? ' · ' + esc(cur.piece) : ''}</b>${ddmm(cur.prise_le)}.${new Date(cur.prise_le).getFullYear()} ${clock(cur.prise_le)} · ${esc(c.adresse)}, ${ville(c)}</div>` : `<span style="padding:20px;text-align:center">Choisis avant, après ou problème,<br>puis ${estVitres(id) ? 'intérieur ou extérieur' : 'la pièce'}, et touche le bouton.</span>`}</div>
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
      <div class="q">${estVitres(cid) ? 'Intérieur ou extérieur' : 'Pièce'}, si tu veux</div><div class="chips" id="pcs" style="margin-top:0"></div>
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
        if (k) { const kk = S.checklist(cid).find(x => x.id === k.id); if (kk && aLui(kk)) S.setPoint(k.id, 'souci'); } // coché par un autre : le signalement part, la coche reste
        closeSheet(); render(); toast(navigator.onLine ? 'Envoyé' : 'Gardé · sera envoyé');
      };
    });
  }
  function sheetCorr(pid, cidNouveau) {
    const p = pid ? S.pointages().find(x => x.id === pid) : null; const c = S.chantier(p ? p.chantier_id : cidNouveau);
    const t = ms => ms ? clock(ms) : '';
    const RS = S.reglages().raisons; const pick = r => RS.includes(r) ? r : RS[RS.length - 1];
    let raison = p ? (p.raison_correction || pick(p.fin ? 'Autre' : 'Oublié de terminer')) : pick('Oublié de commencer');
    const base = p ? new Date(p.debut) : parseD(c.date);
    openSheet(`<div class="sh"><div class="h2" style="font-size:26px">${p ? "Corriger l'heure" : "Ajouter l'heure"}</div><button class="cancel" data-close>Annuler</button></div>
      <div class="sub">${jourC(S.iso(base))} · ${esc(c.adresse)}</div>
      <div class="f" style="margin-top:16px"><div class="two"><label><span class="fl" style="margin:0 0 8px">Commencé</span><input class="in" type="time" id="cd" value="${p ? t(p.debut) : hhmm(c.heure_debut)}"></label>
      <label><span class="fl" style="margin:0 0 8px">Terminé</span><input class="in" type="time" id="cf" value="${p ? t(p.fin) : hhmm(c.heure_fin)}"></label></div></div>
      <div class="q">Pourquoi ?</div>
      <div class="chips wrap" id="rs">${[...new Set(S.reglages().raisons.concat(p && p.raison_correction ? [p.raison_correction] : []))].map(r => `<button class="chip ${r === raison ? 'on' : ''}" data-r="${r}">${r}</button>`).join('')}</div>
      <div class="warn" style="margin-top:16px">${S.reglages().corrValide ? "L'admin verra que cette heure a été corrigée, avec l'heure d'avant, et la validera." : "L'admin verra que cette heure a été corrigée, avec l'heure d'avant."}</div>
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
    openSheet(`<div class="sh"><div class="h2" style="font-size:22px">${esc(k.libelle)}</div><button class="cancel" data-close>Fermer</button></div><div class="sub">${esc(k.piece)}${parQui(k) ? ' · ' + parQui(k) : ''}</div>
      <div style="margin-top:8px">
      ${k.etat === 'fait' && !jyEtais(k) ? `<button class="opt" id="moi">${I.check}Je l'ai fait aussi</button>` : ''}
      ${aLui(k) ? `<button class="opt" id="na">${I.ban}Pas concerné</button>` : ''}
      <button class="opt red" id="sg" style="color:var(--red)">${I.alert}Signaler un souci</button>
      ${k.etat !== 'a_faire' && (aLui(k) || jyEtais(k)) ? `<button class="opt" id="af">${I.x}${quiA(k).length > 1 ? 'Enlever mon prénom' : 'Remettre à faire'}</button>` : ''}</div>`, sh => {
      const mo = sh.querySelector('#moi'); if (mo) mo.onclick = () => { S.setPoint(kid, 'fait'); closeSheet(); render(); toast('Ton prénom est ajouté'); };
      const na = sh.querySelector('#na'); if (na) na.onclick = () => { S.setPoint(kid, 'pas_concerne'); closeSheet(); render(); };
      sh.querySelector('#sg').onclick = () => { closeSheet(); sheetSignal(cid, kid); };
      const af = sh.querySelector('#af'); if (af) af.onclick = () => { S.setPoint(kid, 'a_faire'); closeSheet(); render(); };
    });
  }

  // ---------- MES HEURES (employé) : le mois, groupé par semaine ----------
  let hMois = null;
  function vHeures() {
    const all = S.pointages(); const cur = cleMois(new Date());
    const mois = [...new Set([cur].concat(all.map(p => cleMois(new Date(p.debut)))))].sort().reverse();
    if (!hMois || !mois.includes(hMois)) hMois = cur;
    const [a, b] = bornes(hMois);
    const ps = all.filter(p => p.debut >= a && p.debut < b).sort((x, y) => y.debut - x.debut);
    const tot = somme(ps); const A = somme(ps.filter(p => abo(chOf(p))));
    const cw = monday(new Date()).getTime(); const groups = [];
    ps.forEach(p => { const m = monday(new Date(p.debut)); let g = groups.find(x => x.k === m.getTime()); if (!g) groups.push(g = { k: m.getTime(), m, ps: [] }); g.ps.push(p); });
    const r = S.reglages();
    return `<div class="scr" style="padding-bottom:${S.pointageOuvert() ? 200 : 120}px"><div class="h1">Mes heures</div>
      <div class="chips">${mois.map(k => `<button class="chip ${k === hMois ? 'on' : ''}" data-act="hmois" data-v="${k}">${nomMois(k)}</button>`).join('')}</div>
      <div class="big" style="${tot ? '' : 'color:#B7BBB8'}">${dur(tot)}</div>${dontAbo(A)}
      ${r.corrPeut !== false ? `<button class="txtlink" style="margin-top:14px" data-act="oubli">${I.plus}Ajouter une heure oubliée</button>` : ''}
      ${groups.length ? groups.map(g => `<div class="lab">Semaine ${weekNo(g.m)} · ${g.k === cw ? 'en cours' : weekLab(g.m)}<b>${dur(somme(g.ps))}</b></div><div class="list">${g.ps.map(p => { const c = chOf(p); const d = new Date(p.debut);
        const pa = paieDe(p, true);
        return `<div class="it ce" role="button" tabindex="0" data-go="#/c/${p.chantier_id}"><div class="mid"><div class="t"><b>${JC[d.getDay()]} ${d.getDate()}</b> · <span style="font-weight:500">${clock(p.debut)} – ${p.fin ? clock(p.fin) : 'en cours'}</span></div>
          <div class="jv" style="font-size:16px">${c ? dotS(c) + (ville(c) || esc(c.adresse)) : 'Chantier supprimé'}${!p.fin ? ' <small class="green" style="font-weight:600;margin-left:6px">· en cours</small>' : p.verif === 'refusee' ? ' <small class="red" style="font-weight:600;margin-left:6px">· refusée</small>' : p.corrige ? ' <small class="orange" style="font-weight:600;margin-left:6px">· corrigée</small>' : c && abo(c) ? ' <small class="muted" style="font-weight:500;margin-left:6px">· abonnement</small>' : ''}</div>
          ${pa ? `<button class="${pa[0]}" data-act="paie" data-p="${p.id}" style="display:inline-flex;align-items:center;min-height:36px;margin-top:8px;padding:6px 14px;border-radius:99px;background:var(--surf);font-weight:600;font-size:14px;text-align:left">${pa[1]}</button>` : ''}</div>
          <div class="r"><b style="font-size:18px">${dur(lenP(p))}</b></div><span class="chev">${I.chev}</span></div>`; }).join('')}</div>`).join('')
        : `<div class="free" style="margin-top:14px">Pas encore d'heures en ${nomMois(hMois).toLowerCase()}. Elles apparaissent quand tu touches « Commencer ».</div>`}
      ${offline()}</div>${mini()}${tabs('heures')}`;
  }
  // heure oubliée (employé) : choisir le chantier, début, fin, raison
  function sheetOubli() {
    const r = S.reglages(); const lim = S.iso(S.addDays(new Date(), -Number(r.corrDelai || 7)));
    const cs = S.chantiers().filter(c => c.date <= today() && c.date >= lim).reverse();
    if (!cs.length) return ask('Pas de chantier', `Tu n'as pas eu de chantier ces ${r.corrDelai} derniers jours.`, 'OK', { non: 'Fermer' });
    openSheet(`<div class="sh"><div class="h2" style="font-size:26px">Heure oubliée</div><button class="cancel" data-close>Annuler</button></div>
      <div class="q">Quel chantier ?</div><div id="oc">${cs.slice(0, 8).map(c => `<button class="opt" data-c="${c.id}" style="justify-content:space-between"><span><b>${jourC(c.date)}</b> · ${esc(c.adresse)}</span><span class="small">${hhmm(c.heure_debut)}–${hhmm(c.heure_fin)}</span></button>`).join('')}</div>`, sh => {
      sh.querySelector('#oc').onclick = ev => { const b = ev.target.closest('[data-c]'); if (b) { closeSheet(); sheetCorr(null, b.dataset.c); } };
    });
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
      const k = { deplace: ['var(--orange-soft)', 'var(--orange)', I.cal, suite(c) ? 'Chantier à continuer' : 'Chantier déplacé', `${c.deplace_depuis ? jourC(c.deplace_depuis) + ' → ' : ''}${jourC(c.date)} · ${hhmm(c.heure_debut)}`],
        nouveau: ['var(--green-soft)', 'var(--green)', I.plus, 'Nouveau chantier pour toi', `${jourC(c.date)} · ${hhmm(c.heure_debut)}`],
        refusee: ['var(--red-soft)', 'var(--red)', I.clock, "Heure refusée par l'admin", `${n.p ? jourC(S.iso(new Date(n.p.debut))) : ''} · l'heure d'avant revient`] }[n.type];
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

  // ---------- ESPACE ADMIN ----------
  // terminé seulement quand TOUTE l'équipe prévue a touché « Terminer » ; sinon le chantier reste en cours
  const psJour = c => S.tousPointages(c.id).filter(p => duJour(c, p));
  const attendus = c => (c.equipe || []).filter(id => { const e = S.employe(id); return psJour(c).some(p => p.employe_id === id) || (e.actif && e.role !== 'patron'); });
  const manquants = c => { const ps = psJour(c); return [...new Set(attendus(c).concat(ps.map(p => p.employe_id)))].filter(id => { const m = ps.filter(p => p.employe_id === id); return !m.length || m.some(p => !p.fin); }); };
  const etat = c => { if (!psJour(c).some(p => !nulle(p))) return ['wait', suite(c) ? 'À continuer' : 'Pas commencé']; return manquants(c).length ? ['run', 'En cours'] : ['ok', 'Terminé']; };
  // « 1 sur 3 a terminé · il manque Jia, Reger » : seulement si quelqu'un a déjà fini
  const avance = c => { if (etat(c)[0] !== 'run') return ''; const m = manquants(c); const tous = new Set(attendus(c).concat(psJour(c).map(p => p.employe_id))).size; const n = tous - m.length;
    return n ? `<div class="d" style="color:var(--orange);font-weight:600;font-size:15px;margin-top:6px">${n} sur ${tous} ${n > 1 ? 'ont' : 'a'} terminé · il manque ${m.map(id => esc(S.employe(id).prenom)).join(', ')}</div>` : ''; };
  const aVerifier = p => p.corrige && (p.verif === 'a_verifier' || !p.verif);
  function alertes() {
    const out = []; const lim = Date.now() - 7 * 864e5;
    S.membres().filter(m => m.statut === 'attente').forEach(m => out.push({ ic: I.user, bg: 'var(--green-soft)', fg: 'var(--green)', t: `${esc(m.prenom)} attend ton accord`, d: 'Nouveau membre', go: '#/equipe', k: 1 }));
    const cs = S.tousChantiers(); const byId = id => cs.find(c => c.id === id);
    S.notes().filter(n => n.categorie && n.ecrite_le >= lim && byId(n.chantier_id)).forEach(n => { const c = byId(n.chantier_id); const k = n.checklist_id && S.checklist(c.id).find(x => x.id === n.checklist_id);
      out.push({ ic: I.alert, bg: 'var(--red-soft)', fg: 'var(--red)', t: esc(k ? `${k.libelle} · ${CAT[n.categorie][0].toLowerCase()}` : n.texte.length > 42 ? n.texte.slice(0, 40) + '…' : n.texte), d: `${esc(c.adresse)} · ${esc(S.employe(n.employe_id).prenom)} · ${clock(n.ecrite_le)}`, go: `#/c/${c.id}`, k: 2, t0: n.ecrite_le }); });
    cs.filter(c => parseD(c.date).getTime() >= lim - 864e5).forEach(c => { const sg = S.notes(c.id).filter(n => n.checklist_id).map(n => n.checklist_id);
      S.checklist(c.id).filter(k => k.etat === 'souci' && !sg.includes(k.id)).forEach(k => out.push({ ic: I.alert, bg: 'var(--red-soft)', fg: 'var(--red)', t: `Souci : ${esc(k.libelle)}`, d: `${esc(c.adresse)}${k.par ? ' · ' + esc(S.employe(k.par).prenom) : ''}`, go: `#/c/${c.id}`, k: 2 })); });
    S.tousPointages().filter(p => p.fin && !nulle(p) && desaccord(p)).forEach(p => { const c = byId(p.chantier_id); out.push({ ic: I.alert, bg: 'var(--red-soft)', fg: 'var(--red)', t: `${esc(S.employe(p.employe_id).prenom)} dit : paiement pas reçu`, d: `Noté payé le ${dtC(p.paye_le)}${c ? ' · ' + esc(c.adresse) : ''}`, go: c ? `#/c/${c.id}` : `#/membre/${p.employe_id}`, k: 2 }); });
    S.tousPointages().filter(aVerifier).forEach(p => out.push({ ic: I.clock, bg: 'var(--orange-soft)', fg: 'var(--orange)', t: `${esc(S.employe(p.employe_id).prenom)} a corrigé une heure`, d: `${jourC(S.iso(new Date(p.debut)))} · ${esc((p.raison_correction || 'corrigée').toLowerCase())}`, act: `data-act="hgo" data-t="${p.debut}"`, k: 3 }));
    return out;
  }
  function vPJour() {
    const T = today(); const run = c => etat(c)[0] === 'run';
    const cs = S.tousChantiers().filter(c => c.date === T || run(c)).sort((a, b) => run(b) - run(a)); // un chantier commencé hier et pas terminé reste ici
    const aCont = S.tousChantiers().filter(c => c.date !== T && suite(c) && etat(c)[0] === 'wait').sort((a, b) => (a.date + a.heure_debut).localeCompare(b.date + b.heure_debut)); // prolongés : visibles ici sans passer par Planning
    const auTravail = new Set(S.tousPointages().filter(p => !p.fin).map(p => p.employe_id)).size;
    const al = alertes();
    const card = c => { const [k, t] = etat(c); const ck = S.checklist(c.id); const ok = ck.filter(x => x.etat !== 'a_faire').length; const nph = S.photos(c.id).length;
      return `<button class="sitec" data-go="#/c/${c.id}"><div class="h"><span class="s">${svcLabel(c)}</span><span class="state ${k}">${k === 'run' ? '<span class="dot" style="background:var(--green)"></span>' : ''}${t}</span></div>
        <div class="a">${esc(c.adresse)}</div><div class="d">${c.date !== T ? jourC(c.date) + ' · ' : ''}${hhmm(c.heure_debut)} – ${hhmm(c.heure_fin)} · ${esc(noms(c))}</div>${avance(c)}
        ${ck.length || nph ? `<div class="pr">${ck.length ? `<div class="prog"><i style="width:${Math.round(ok / ck.length * 100)}%"></i></div><span>${ok}/${ck.length}${nph ? ` · ${nph} photo${nph > 1 ? 's' : ''}` : ''}</span>` : `<span class="muted">${nph} photo${nph > 1 ? 's' : ''}</span>`}</div>` : ''}</button>`; };
    return `<div class="scr"><div class="top"><div><div class="h1">Bonjour ${esc(S.moi().prenom)}</div><div class="sub">${jourC(T)} · ${cs.length} chantier${cs.length > 1 ? 's' : ''} · ${auTravail} au travail</div></div><button class="round green" style="width:56px;height:56px" data-go="#/nouveau" aria-label="Nouveau chantier">${I.plus}</button></div>
      ${al.length ? `<div class="lab">À regarder · ${al.length}</div><div class="list">${al.map(a => `<button class="it" ${a.act || `data-go="${a.go}"`}><span class="ic" style="background:${a.bg};color:${a.fg}">${a.ic}</span><div class="mid"><div class="t">${a.t}</div><div class="d">${a.d}</div></div><span class="chev">${I.chev}</span></button>`).join('')}</div>` : ''}
      <div class="lab nb" style="${al.length ? '' : 'margin-top:26px'}">Chantiers du jour</div>
      ${cs.length ? cs.map(card).join('') : `<div class="empty" style="margin-top:6px"><div class="ill">${I.sun}</div><b>Pas de chantier aujourd'hui</b><p>Touche + pour en créer un.</p></div>`}
      ${aCont.length ? `<div class="lab nb">À continuer · ${aCont.length}</div>${aCont.map(card).join('')}` : ''}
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
    const ns = S.notes(id); const aboC = c.abonnement_id && S.abonnements ? S.abonnements().find(x => x.id === c.abonnement_id) : null;
    return `<div class="scr" style="padding-bottom:130px"><div class="topbar">${backBtn()}<div style="display:flex;gap:10px"><a class="pillbtn" href="#/c/${id}/modifier">${I.pen}Modifier</a>${ps.length && !c.abonnement_id ? `<button class="round" data-act="cplus" data-id="${id}" aria-label="Plus">${I.dots}</button>` : ''}</div></div>
      <div class="h" style="display:flex;justify-content:space-between;align-items:center"><span class="fsvc">${svcLabel(c)}</span><span class="state ${k}">${k === 'run' ? '<span class="dot" style="background:var(--green)"></span>' : ''}${t}</span></div>
      <div class="ftitle">${esc(c.adresse)}</div><div class="fmeta">${jourC(c.date)} · ${hhmm(c.heure_debut)} – ${hhmm(c.heure_fin)} · ${esc(c.npa_ville)}</div>${avance(c)}
      ${aboC ? `<div class="abo" style="margin-top:10px">${dotC('#8B5CF0')}Abonnement · ${joursTxt(aboC.jours)}${aboC.au ? ` · jusqu'au ${ddmm(aboC.au)}` : ' · sans fin'}</div>` : ''}
      <div class="lab">Qui y va · heures<button class="act" data-act="equipe" data-id="${id}">${eq.length ? 'Changer' : 'Choisir'}</button></div>
      ${gens.length ? `<div class="list">${gens.map(eid => { const mine = ps.filter(p => p.employe_id === eid).sort((a, b) => a.debut - b.debut); const o = mine.find(p => !p.fin); const tt = mine.reduce((s, p) => s + lenP(p), 0);
        const jours = [...new Set(mine.map(p => S.iso(new Date(p.debut))))]; const multi = jours.length > 1 || (mine.length && jours[0] < c.date);
        const plage = l => { const f = l[l.length - 1].fin; return `${clock(l[0].debut)} – ${f ? clock(f) : 'en cours'}`; };
        const d = o && !multi ? `depuis ${clock(o.debut)}` : mine.length ? `${multi ? jours.map(j => `${ddmm(j)} · ${plage(mine.filter(p => S.iso(new Date(p.debut)) === j))}`).join('<br>') : plage(mine)}${mine.some(nulle) ? ' · <b class="red">refusée</b>' : mine.some(p => p.corrige) ? ' · <b class="orange">corrigée</b>' : ''}` : 'pas encore commencé';
        return `<button class="it" data-go="#/membre/${eid}">${av(eid)}<div class="mid"><div class="t">${esc(S.employe(eid).prenom)}${eq.includes(eid) ? '' : ' <span class="small">(pas prévu)</span>'}</div><div class="d">${d}</div>${paieAdmin(mine)}</div><div class="r"><b>${mine.length ? dur(tt) : ''}</b></div></button>`; }).join('')}</div>`
        : `<div class="free">Personne pour l'instant. Touche « Choisir ».</div>`}
      ${ck.length ? `<div class="lab">Checklist · ${ok} sur ${ck.length}<a class="act" href="#/c/${id}/checklist">Tout voir</a></div>
        <div style="margin-top:12px">${pb.concat(na).map(x => { const sg = S.notes(id).find(n => n.checklist_id === x.id);
          return `<div class="pt ${x.etat === 'souci' ? 'souci' : 'na'}"><span class="ckb ${x.etat === 'souci' ? 'pb' : 'na'}">${x.etat === 'souci' ? '!' : '–'}</span><div class="lb"><span>${esc(x.libelle)}${sg && sg.categorie === 'casse' ? ' cassée' : ''}</span><small>${esc(x.piece)}${x.par ? ' · ' + esc(S.employe(x.par).prenom) : ''}${x.etat === 'pas_concerne' ? ' · pas concerné' : ''}</small></div></div>`; }).join('') || '<div class="free" style="padding-top:0">Aucun souci pour l\'instant.</div>'}</div>` : ''}
      <div class="lab nb">Photos · ${phs.length}</div>
      <div class="tabsin" style="margin-top:6px">${[['tout', 'Tout'], ['avant', 'Avant'], ['apres', 'Après'], ['probleme', 'Problème']].map(([kk, tt]) => `<button data-act="pfilt" data-v="${kk}" class="${pFilt === kk ? 'on' : ''} ${kk === 'probleme' ? 'r' : ''}">${tt}</button>`).join('')}</div>
      ${shown.length ? `<div class="grid">${shown.map(gridItem).join('')}</div>` : '<div class="free">Pas de photo.</div>'}
      <div class="lab">Notes · ${ns.length}</div>${ns.length ? ns.map(noteItem).join('') : '<div class="free">Pas de note.</div>'}
      ${c.a_ne_pas_faire.length || c.consignes || c.code_porte || c.acces ? `<div class="lab">Ce que l'équipe voit</div>${vInfos(c)}` : ''}
      ${aboC && (!aboC.au || aboC.au >= c.date) ? `<button class="txtbtn" style="margin-top:26px" data-act="aboarret" data-id="${id}">Arrêter l'abonnement</button>` : ''}
      <button class="txtbtn red" style="margin-top:${aboC ? 4 : 26}px" data-act="suppr" data-id="${id}">Supprimer ${aboC ? 'ce soir' : 'le chantier'}</button>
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
      contact_nom: t('contact_nom') || null, contact_tel: t('contact_tel') || null, ck: !!(document.getElementById('f-ck') || { classList: { contains: () => false } }).classList.contains('on'),
      jours: document.getElementById('f-jours') ? [...document.querySelectorAll('#f-jours .on')].map(b => Number(b.dataset.v)) : undefined, du: g('du'), au: document.getElementById('f-sansfin') && document.getElementById('f-sansfin').classList.contains('on') ? '' : g('au') };
  }
  function vForm(id) {
    const c = id ? S.chantier(id) : null; if (id && !c) return vPJour();
    const svcs = S.services();
    const v = draft && (draft.id || null) === (id || null) ? draft : c ? Object.assign({}, c, { ck: true }) : { service: svcs[0] ? svcs[0].id : 'fin_de_bail', adresse: '', npa_ville: S.prefs().ville || '1530 Payerne', precision_adresse: '', date: today(), heure_debut: S.prefs().hd || '08:00', heure_fin: S.prefs().hf || '12:00', a_ne_pas_faire: [], consignes: '', code_porte: '', acces: '', contact_nom: '', contact_tel: '', equipe: [], ck: true };
    const hasCk = c && S.checklist(c.id).length;
    const inp = (k, ph, type = 'text', extra = '') => `<input class="in" id="f-${k}" type="${type}" placeholder="${ph}" value="${esc(v[k] || '')}" ${extra}>`;
    const membres = equipeActive();
    const sv = svc(v.service); const rep = !c && abo({ service: v.service });
    if (rep) { if (!v.jours) v.jours = [0, 1, 2, 3, 4]; if (!v.du) v.du = today(); if (v.au == null) v.au = ''; { v.heure_debut = v.heure_debut === (S.prefs().hd || '08:00') ? '18:30' : v.heure_debut; v.heure_fin = v.heure_fin === (S.prefs().hf || '12:00') ? '20:00' : v.heure_fin; } }
    const quand = rep ? `<div class="repbox"><div class="k">${dotC('#8B5CF0')}Répéter (abonnement)</div>
        <span class="fl">Quels jours</span><div class="j7" id="f-jours">${JL7.map((j, i) => `<button type="button" class="${v.jours.includes(i) ? 'on' : ''}" data-act="fjour" data-v="${i}">${j}</button>`).join('')}</div>
        <span class="fl">Heure</span><div class="two">${inp('heure_debut', '', 'time')}${inp('heure_fin', '', 'time')}</div>
        <span class="fl">Du … au …</span><div class="two"><input class="in" id="f-du" type="date" value="${esc(v.du)}"><div class="au"><input class="in" id="f-au" type="date" value="${esc(v.au || '')}" style="${v.au ? '' : 'display:none'}"><button type="button" class="in sf ${v.au ? '' : 'on'}" id="f-sansfin" data-act="fsansfin" style="${v.au ? 'display:none' : ''}">Sans fin</button></div></div></div>`
      : `<span class="fl" style="margin-bottom:-2px">Quand</span>
      <div class="two" style="display:grid;grid-template-columns:1.5fr 1fr 1fr">${inp('date', '', 'date')}${inp('heure_debut', '', 'time')}${inp('heure_fin', '', 'time')}</div>`;
    return `<div class="scr" style="padding-bottom:130px"><div class="topbar"><button class="txtbtn" style="margin:0;padding:0 4px" data-act="fcancel" data-id="${id || ''}">Annuler</button><span class="small">Aucun prix dans l'app</span></div>
      <div class="h2">${c ? 'Modifier le chantier' : 'Nouveau chantier'}</div>
      <span class="fl">Service</span>
      <div class="chips wrap" id="f-svc">${svcs.concat(svcs.some(s => s.id === v.service) ? [] : [sv]).map(s => `<button type="button" class="chip ${v.service === s.id ? 'on' : ''}" data-act="fsvc" data-v="${esc(s.id)}">${dotC(s.couleur)}${esc(s.nom)}</button>`).join('')}<button type="button" class="chip add" data-act="fservices" data-id="${id || ''}">${I.plus}Service</button></div>
      <div class="f">
      <span class="fl" style="margin-bottom:-2px">Adresse</span>${inp('adresse', 'Rue et numéro', 'text', 'autocomplete="off"')}
      <div class="two">${inp('npa_ville', 'NPA et ville')}${inp('precision_adresse', 'Étage, porte')}</div>
      ${quand}
      </div>
      <span class="fl">${rep ? 'Équipe fixe (2 à 3 personnes)' : 'Qui y va'}</span>
      ${membres.length ? `<div class="chips wrap" id="f-qui">${membres.map(m => `<button type="button" class="chip g ${(v.equipe || []).includes(m.id) ? 'on' : ''}" data-act="fqui" data-v="${m.id}">${(v.equipe || []).includes(m.id) ? I.check : ''}${esc(m.prenom)}</button>`).join('')}</div>` : '<div class="warn">Accepte d\'abord les membres dans Équipe.</div>'}
      ${rep ? `<div class="small" style="margin-top:8px">Un soir où quelqu'un manque, tu changes juste ce soir-là.</div><div class="resume" id="f-resume">${resumeAbo(v)}</div>` : ''}
      <span class="fl">À ne pas faire · une consigne par ligne</span>
      <textarea class="in" id="f-anpf" rows="3" placeholder="Ex. Pas d'eau de Javel sur le parquet">${esc((v.a_ne_pas_faire || []).join('\n'))}</textarea>
      <span class="fl">Consignes pour l'équipe</span>
      <textarea class="in" id="f-consignes" rows="3" placeholder="Ex. Les clés sont chez la concierge, au rez.">${esc(v.consignes || '')}</textarea>
      <span class="fl">Accès</span>
      <div class="f"><div class="two">${inp('code_porte', 'Code porte')}${inp('acces', 'Clés, accès')}</div></div>
      <span class="fl">Contact sur place</span>
      <div class="f"><div class="two">${inp('contact_nom', 'Nom')}${inp('contact_tel', 'Téléphone', 'tel')}</div></div>
      <div id="f-ckrow">${hasCk ? '' : ckRow(sv, v.ck)}</div>
      </div><div class="foot"><button class="btn" data-act="fsave" data-id="${id || ''}">${c ? 'Enregistrer' : rep ? "Créer l'abonnement" : 'Créer le chantier'}</button></div>`;
  }
  // dates des soirs d'une série entre a et b (inclus)
  const datesAbo = (jours, a, b) => { const out = []; let d = parseD(a); while (S.iso(d) <= b) { if (jours.includes((d.getDay() + 6) % 7)) out.push(S.iso(d)); d = S.addDays(d, 1); } return out; };
  function resumeAbo(v) {
    if (!v.du || !v.jours || !v.jours.length) return 'Choisis au moins un jour.';
    const d = parseD(v.du); let fin = S.iso(new Date(d.getFullYear(), d.getMonth() + 1, 0)); if (v.au && v.au < fin) fin = v.au;
    const n = datesAbo(v.jours, v.du, fin).length; const qui = (v.equipe || []).map(q => S.employe(q).prenom);
    return `Crée automatiquement <b>${n} soir${n > 1 ? 's' : ''} en ${MOIS[d.getMonth()]}</b>${v.au && v.au <= fin ? '' : ', puis chaque mois'}. Ils apparaissent dans le planning${qui.length ? ' de ' + qui.join(' et ').replace(/ et (?=.* et )/g, ', ') : ''}.`;
  }
  const ckRow = (s, on) => s.checklist && s.checklist.length ? `<span class="fl">Checklist</span><button type="button" class="li" data-act="ftg" style="border:0"><span>Checklist type ${esc(s.nom)}<br><span class="small">${s.checklist.length} points · ${[...new Set(s.checklist.map(k => k.piece))].slice(0, 3).map(p => p.toLowerCase()).join(', ')}</span></span><span class="sw ${on !== false ? 'on' : ''}" id="f-ck"></span></button>` : '';
  function saveForm(id) {
    const v = readForm(id); const s = svc(v.service);
    if (!id && v.jours) return saveAbo(v);
    if (!v.adresse || !v.npa_ville) return toast("Il manque l'adresse", false);
    if (!v.date || !v.heure_debut || !v.heure_fin) return toast('Il manque la date ou les heures', false);
    if (v.heure_fin <= v.heure_debut) return toast('La fin doit être après le début', false);
    const old = id ? S.chantier(id) : null;
    const ch = Object.assign({}, v, { titre: old && old.titre ? old.titre : s.nom, extreme_urgent: !!s.urgence, repetition: old ? old.repetition || s.repetition || null : s.repetition || null });
    delete ch.equipe; delete ch.ck;
    const ck = v.ck && s.checklist && s.checklist.length ? s.checklist : null;
    if (old && old.abonnement_id) { const F = diffSoir(old, Object.assign({}, ch, { equipe: v.equipe })); if (Object.keys(F).length) return sheetSoir(old, F, () => { S.enregistrerChantier(ch, v.equipe, ck); draft = null; location.replace('#/c/' + id); pile.pop(); }); }
    const nid = S.enregistrerChantier(ch, v.equipe, ck); draft = null;
    location.replace('#/c/' + nid); pile.pop(); toast(id ? 'Chantier modifié' : `Chantier créé${v.equipe.length ? ' · visible chez ' + v.equipe.map(q => S.employe(q).prenom).join(', ') : ''}`);
  }
  // ⋯ d'un chantier commencé : le finir un autre jour. Même chantier : équipe, coches, photos et heures restent.
  function sheetSuite(cid) {
    const c = S.chantier(cid); const T = today(); const j = n => S.iso(S.addDays(new Date(), n));
    const ouverts = [...new Set(S.tousPointages(cid).filter(p => !p.fin).map(p => S.employe(p.employe_id).prenom))];
    const choix = [[T, "Aujourd'hui"], [j(1), 'Demain'], [j(2), jourC(j(2))]].filter(x => x[0] > c.date); let d = choix.length ? choix[0][0] : S.iso(S.addDays(parseD(c.date), 1));
    openSheet(`<div class="sh"><div class="h2" style="font-size:21px">Continuer un autre jour</div><button class="cancel" data-close>Annuler</button></div>
      <div class="sub">${esc(c.adresse)} · ${esc(noms(c))}</div>
      ${ouverts.length ? `<div class="warn" style="margin-top:14px">${ouverts.map(esc).join(', ')} : « Terminer » pas encore touché. À faire ce soir, sinon le temps continue de compter.</div>` : ''}
      <div class="q">Quel jour ?</div><div class="chips wrap" id="sj"></div>
      <div class="f" style="margin-top:12px"><input class="in" type="date" id="sd" min="${S.iso(S.addDays(parseD(c.date), 1))}" value="${d}"></div>
      <div class="f" style="margin-top:14px"><div class="two"><label><span class="fl" style="margin:0 0 8px">Début</span><input class="in" type="time" id="s1" value="${hhmm(c.heure_debut)}"></label><label><span class="fl" style="margin:0 0 8px">Fin</span><input class="in" type="time" id="s2" value="${hhmm(c.heure_fin)}"></label></div></div>
      <div class="small" style="margin-top:14px;font-size:15px">Les heures déjà faites, les coches et les photos restent. L'équipe pourra toucher « Commencer » ce jour-là.</div>
      <button class="btn" style="margin-top:18px" id="sok">Continuer ce jour-là</button>`, sh => {
      const sd = sh.querySelector('#sd'); const draw = () => { sh.querySelector('#sj').innerHTML = choix.map(([v, t]) => `<button class="chip g ${v === d ? 'on' : ''}" data-v="${v}">${t}</button>`).join(''); };
      draw(); sh.querySelector('#sj').onclick = e => { const b = e.target.closest('button'); if (b) { d = b.dataset.v; sd.value = d; draw(); } }; sd.onchange = () => { d = sd.value; draw(); };
      sh.querySelector('#sok').onclick = () => { const a = sh.querySelector('#s1').value, b = sh.querySelector('#s2').value;
        if (!d || d <= c.date) return toast('Choisis un jour après le ' + ddmm(c.date), false);
        if (!a || !b || b <= a) return toast('La fin doit être après le début', false);
        S.enregistrerChantier(Object.assign({}, c, { date: d, heure_debut: a, heure_fin: b }), null, null); closeSheet(); render(); toast(`Continue ${jourC(d).toLowerCase()} à ${a}`); };
    });
  }
  function sheetCPlus(cid) {
    openSheet(`<div class="sh"><div class="h2" style="font-size:22px">${esc(S.chantier(cid).adresse)}</div><button class="cancel" data-close>Fermer</button></div>
      <div style="margin-top:8px"><button class="opt" id="cs">${I.cal}Continuer un autre jour</button></div>`, sh => { sh.querySelector('#cs').onclick = () => { closeSheet(); sheetSuite(cid); }; });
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
      sh.querySelector('#save').onclick = () => { closeSheet(); const F = c.abonnement_id ? diffSoir(c, Object.assign({}, c, { equipe: [...sel] })) : {};
        if (Object.keys(F).length) return sheetSoir(c, F, () => { S.setEquipe(cid, [...sel]); render(); });
        S.setEquipe(cid, [...sel]); render(); toast('C\'est enregistré'); };
    });
  }
  // ---------- ABONNEMENTS : une série de soirs, créés mois après mois ----------
  const CH_ABO = ['adresse', 'npa_ville', 'precision_adresse', 'heure_debut', 'heure_fin', 'a_ne_pas_faire', 'consignes', 'code_porte', 'acces', 'contact_nom', 'contact_tel', 'equipe'];
  function saveAbo(v) {
    if (!v.adresse || !v.npa_ville) return toast("Il manque l'adresse", false);
    if (!v.jours.length) return toast('Choisis au moins un jour', false);
    if (!v.du || !v.heure_debut || !v.heure_fin) return toast('Il manque la date ou les heures', false);
    if (v.heure_fin <= v.heure_debut) return toast('La fin doit être après le début', false);
    if (v.au && v.au < v.du) return toast('La fin doit être après le début', false);
    const a = { id: S.nouvelId(), service: v.service, jours: v.jours.sort(), du: v.du, au: v.au || null, jusqu_a: null, ck: v.ck !== false };
    CH_ABO.forEach(k => { a[k] = v[k] == null ? null : v[k]; }); a.equipe = v.equipe || []; a.a_ne_pas_faire = v.a_ne_pas_faire || [];
    S.enregistrerAbonnement(a); const n = genererAbos(a.id); draft = null;
    const d0 = parseD(a.du); const n1 = S.tousChantiers().filter(c => c.abonnement_id === a.id && parseD(c.date).getMonth() === d0.getMonth()).length; void n;
    location.replace('#/planning'); pile.pop(); toast(`Abonnement créé · ${n1} soir${n1 > 1 ? 's' : ''} en ${MOIS[d0.getMonth()]}`);
  }
  // crée les soirs qui manquent (jusqu'à 45 jours devant, et au moins le premier mois)
  function genererAbos(seul) {
    if (!patron() || !S.abonnements) return 0; let n = 0;
    S.abonnements().filter(a => !seul || a.id === seul).forEach(a => {
      if (!a.jours || !a.jours.length || !a.du) return;
      const d0 = parseD(a.du); let fin = S.iso(S.addDays(new Date(), 45)); const f1 = S.iso(new Date(d0.getFullYear(), d0.getMonth() + 1, 0)); if (f1 > fin) fin = f1; if (a.au && a.au < fin) fin = a.au;
      const depuis = a.jusqu_a ? S.iso(S.addDays(parseD(a.jusqu_a), 1)) : a.du; if (depuis > fin) return;
      const sv = svc(a.service); const ck = a.ck !== false && sv.checklist && sv.checklist.length ? sv.checklist : null;
      datesAbo(a.jours, depuis, fin).forEach(j => { const ch = { service: a.service, titre: sv.nom, date: j, extreme_urgent: false, abonnement_id: a.id, repetition: 'abonnement' };
        CH_ABO.forEach(k => { if (k !== 'equipe') ch[k] = a[k] == null ? null : a[k]; }); ch.a_ne_pas_faire = a.a_ne_pas_faire || [];
        S.enregistrerChantier(ch, a.equipe || [], ck); n++; });
      S.enregistrerAbonnement(Object.assign({}, a, { jusqu_a: fin }));
    });
    return n;
  }
  let genT = 0;
  function genAuto() { if (!patron() || !S.abonnements || !S.abonnements().length || Date.now() - genT < 6e5) return; genT = Date.now(); if (genererAbos()) render(); }
  const memeVal = (x, y) => JSON.stringify(x == null || x === '' ? null : x) === JSON.stringify(y == null || y === '' ? null : y);
  function diffSoir(old, nv) { const F = {}; CH_ABO.forEach(k => { const a = k === 'equipe' ? (old.equipe || []).slice().sort() : k.startsWith('heure') ? hhmm(old[k]) : old[k]; const b = k === 'equipe' ? (nv.equipe || []).slice().sort() : k.startsWith('heure') ? hhmm(nv[k]) : nv[k]; if (!memeVal(a, b)) F[k] = nv[k]; }); return F; }
  const NOMS_CH = { adresse: 'adresse', npa_ville: 'ville', precision_adresse: 'précision', a_ne_pas_faire: 'à ne pas faire', consignes: 'consignes', code_porte: 'code porte', acces: 'accès', contact_nom: 'contact', contact_tel: 'téléphone du contact' };
  function texteChange(old, F) {
    const out = [];
    if (F.equipe) { const av0 = (old.equipe || []).filter(x => !F.equipe.includes(x)).map(x => S.employe(x).prenom), ap = F.equipe.filter(x => !(old.equipe || []).includes(x)).map(x => S.employe(x).prenom);
      out.push(av0.length && ap.length ? `${av0.join(', ')} → ${ap.join(', ')}` : ap.length ? `+ ${ap.join(', ')}` : `sans ${av0.join(', ')}`); }
    if (F.heure_debut || F.heure_fin) out.push(`${hhmm(old.heure_debut)}–${hhmm(old.heure_fin)} → ${hhmm(F.heure_debut || old.heure_debut)}–${hhmm(F.heure_fin || old.heure_fin)}`);
    Object.keys(F).filter(k => NOMS_CH[k]).forEach(k => out.push(NOMS_CH[k]));
    return out.join(' · ');
  }
  // feuille « Modifier quoi ? » d'un soir d'abonnement
  function sheetSoir(c, F, ceSoir) {
    const a = S.abonnements ? S.abonnements().find(x => x.id === c.abonnement_id) : null;
    const pd = parseD(c.date);
    openSheet(`<div class="small" style="font-size:14.5px;font-weight:600">${dotC('#8B5CF0')}Abonnement · ${ville(c)}</div><div class="h2" style="font-size:26px;margin-top:4px">Modifier quoi ?</div>
      <div class="sub">Tu as changé : ${esc(texteChange(c, F))}</div>
      <button class="choix" data-m="1"><b>Seulement ce soir</b><small>${cap(JOURS[pd.getDay()])} ${pd.getDate()} ${MOIS[pd.getMonth()]}, ${hhmm(c.heure_debut)} – ${hhmm(c.heure_fin)}</small></button>
      ${a ? `<button class="choix" data-m="2"><b>Ce soir et les suivants</b><small>À partir du ${pd.getDate()} ${MOIS[pd.getMonth()]}, les soirs déjà faits ne changent pas</small></button>
      <button class="choix r" data-m="3"><b>Arrêter l'abonnement</b><small>Fin du contrat : plus de soirs après une date</small></button>` : ''}
      <button class="txtbtn" data-close style="margin-top:8px">Annuler</button>`, sh => {
      sh.addEventListener('click', ev => { const b = ev.target.closest('[data-m]'); if (!b) return; const m = b.dataset.m; closeSheet();
        if (m === '1') { ceSoir(); toast('Ce soir est modifié'); }
        else if (m === '2') { ceSoir(); const n = suivants(a, c, F); toast(`Modifié · ce soir et ${n} soir${n > 1 ? 's' : ''} suivant${n > 1 ? 's' : ''}`); }
        else sheetArret(a, c.date); });
    });
  }
  function suivants(a, c, F) {
    let n = 0; const G = Object.assign({}, F); const eq = G.equipe; delete G.equipe;
    S.tousChantiers().filter(o => o.abonnement_id === a.id && o.date > c.date && !S.tousPointages(o.id).length).forEach(o => {
      if (Object.keys(G).length) S.enregistrerChantier(Object.assign({}, o, G)); if (eq) S.setEquipe(o.id, eq); n++; });
    S.enregistrerAbonnement(Object.assign({}, a, F)); render(); return n;
  }
  function sheetArret(a, d0) {
    if (!a) return;
    openSheet(`<div class="sh"><div class="h2" style="font-size:26px">Arrêter l'abonnement</div><button class="cancel" data-close>Annuler</button></div>
      <div class="sub" style="font-size:16px;line-height:1.45">Plus de soirs après cette date. Les soirs déjà faits, leurs heures et leurs photos restent.</div>
      <span class="fl">Dernier soir</span><input class="in" type="date" id="ad" value="${esc(d0)}">
      <button class="btn redbg" style="margin-top:18px" id="ok">Arrêter l'abonnement</button>`, sh => {
      sh.querySelector('#ok').onclick = () => { const d = sh.querySelector('#ad').value; if (!d) return toast('Choisis une date', false);
        const del = S.tousChantiers().filter(o => o.abonnement_id === a.id && o.date > d && !S.tousPointages(o.id).length);
        del.forEach(o => S.supprimerChantier(o.id)); S.enregistrerAbonnement(Object.assign({}, a, { au: d }));
        closeSheet(); if (/^#\/c\//.test(location.hash) && !S.chantier(location.hash.split('/')[2])) location.hash = '#/planning'; else render();
        toast(`Abonnement arrêté${del.length ? ` · ${del.length} soir${del.length > 1 ? 's' : ''} retiré${del.length > 1 ? 's' : ''}` : ''}`); };
    });
  }
  const joursTxt = js => { const t = js.slice().sort().map(i => JL7[i]); return js.length === 5 && [0, 1, 2, 3, 4].every(i => js.includes(i)) ? 'du lundi au vendredi' : t.join(' '); };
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
      <button class="li" data-act="svurg" style="margin-top:8px"><span>Heures comptées à part<br><span class="small">Pour les chantiers extrêmes</span></span><span class="sw ${s.urgence ? 'on' : ''}"></span></button>
      <span class="fl">Checklist type · ${s.checklist.length} point${s.checklist.length > 1 ? 's' : ''}</span>
      ${s.checklist.length ? s.checklist.map((k, i) => `<div class="pt" style="padding-left:16px"><div class="lb"><span>${esc(k.libelle)}</span><small class="muted">${esc(k.piece)}</small></div>
        <button class="more" data-act="svmv" data-i="${i}" data-d="-1" aria-label="Monter">${I.upd}</button><button class="more" data-act="svmv" data-i="${i}" data-d="1" aria-label="Descendre">${I.down}</button><button class="more" data-act="svdel" data-i="${i}" aria-label="Enlever" style="color:var(--red)">${I.x}</button></div>`).join('') : '<div class="free" style="padding-top:0">Pas de checklist pour ce service.</div>'}
      <div class="box" style="margin-top:10px"><div class="f"><div class="two"><input class="in" id="sv-pc" placeholder="Pièce" value="${esc(s._pc || '')}"><input class="in" id="sv-lb" placeholder="Point à faire"></div></div>
        <button class="btn light mid" style="margin-top:12px;background:#fff" data-act="svadd">${I.plus}Ajouter le point</button></div>
      ${s.actif !== false ? '<button class="txtbtn red" style="margin-top:20px" data-act="svoff">Retirer ce service de la liste</button>' : ''}
      </div><div class="foot"><button class="btn" data-act="svsave">Enregistrer</button></div>`;
  }
  const svKeep = () => { if (!svEdit) return; const n = document.getElementById('sv-nom'); if (n) svEdit.nom = n.value.trim() || svEdit.nom; const r = document.getElementById('sv-rep'); if (r) svEdit.repetition = r.value.trim() || null; const pc = document.getElementById('sv-pc'); if (pc) svEdit._pc = pc.value.trim(); };

  // ---------- HEURES DE L'ÉQUIPE : mois, puis jour par jour ----------
  let phMois = null, phSem = null;
  const cleMois = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  const nomMois = k => { const [y, m] = k.split('-').map(Number); return cap(MOIS[m - 1]) + (y !== new Date().getFullYear() ? ' ' + y : ''); };
  const bornes = k => { const [y, m] = k.split('-').map(Number); return [new Date(y, m - 1, 1).getTime(), new Date(y, m, 1).getTime()]; };
  const somme = ps => ps.reduce((s, p) => s + lenP(p), 0);
  const jourDe = p => S.iso(new Date(p.debut));
  const chOf = p => S.chantier(p.chantier_id);
  const abo = c => !!c && (svc(c).id === 'entretien' || /abonnement/i.test(svc(c).nom));
  const hm = ms => { const m = Math.round(ms / 60000); return `${Math.floor(m / 60)}h${pad(m % 60)}`; };
  const JL7 = ['L', 'M', 'Me', 'J', 'V', 'S', 'D'];
  const actifM = m => m.statut === 'actif' || (!m.statut && m.actif);
  const dontAbo = A => A ? `<div class="abo"><span class="dot" style="background:#8B5CF0"></span>dont ${dur(A)} d'abonnement</div>` : '';
  // semaines (lundi) qui touchent le mois [a, b[, jusqu'à aujourd'hui
  const semainesDu = (a, b) => { const out = []; let m = monday(new Date(a)); while (m.getTime() < b && m.getTime() <= Date.now()) { out.push(m); m = S.addDays(m, 7); } return out; };
  // pastille d'un jour : lettre (ou numéro), heures, ronds des services ; toucher = détail du jour
  function pastille(eid, d, ps, num) {
    const q = ps.filter(p => jourDe(p) === d); const t = somme(q);
    const cols = [...new Set(q.map(chOf).filter(Boolean).map(c => svc(c).couleur))];
    const lab = num ? parseD(d).getDate() : JL7[(parseD(d).getDay() + 6) % 7];
    const cls = ['pj', t ? 'on' : '', q.some(p => p.corrige) ? 'corr' : '', d === today() ? 'auj' : '', d > today() ? 'fut' : ''].join(' ');
    return `<button class="${cls}" ${q.length ? `data-act="jour" data-e="${eid}" data-d="${d}"` : 'tabindex="-1"'}><b>${lab}</b><small>${q.length ? hm(t) : num ? '' : '–'}</small><span class="pd">${cols.map(c => `<i style="background:${esc(c)}"></i>`).join('')}</span></button>`;
  }
  function vPHeures() {
    const all = S.tousPointages(); const cur = cleMois(new Date());
    const mois = [...new Set([cur].concat(all.map(p => cleMois(new Date(p.debut)))))].sort().reverse();
    if (!phMois || !mois.includes(phMois)) phMois = cur;
    const [a, b] = bornes(phMois);
    const ps = all.filter(p => p.debut >= a && p.debut < b);
    const tot = somme(ps); const A = somme(ps.filter(p => abo(chOf(p))));
    const tt = id => somme(ps.filter(p => p.employe_id === id));
    const gens = S.membres().filter(e => ps.some(p => p.employe_id === e.id) || (e.role !== 'patron' && actifM(e))).sort((x, z) => tt(z.id) - tt(x.id) || String(x.prenom).localeCompare(z.prenom));
    const wks = semainesDu(a, b); const cw = monday(new Date()).getTime();
    if (!phSem || !wks.some(m => m.getTime() === phSem)) phSem = (wks.find(m => m.getTime() === cw) || wks[wks.length - 1] || monday(new Date(a))).getTime();
    const days = [...Array(7)].map((_, i) => S.iso(S.addDays(new Date(phSem), i)));
    const av2 = all.filter(aVerifier);
    const wlab = m => { const e = S.addDays(m, 6); return m.getTime() === cw ? 'en cours' : m.getMonth() === e.getMonth() ? `${m.getDate()}–${e.getDate()}` : `${ddmm(m)}–${ddmm(e)}`; };
    const presents = [...new Set(ps.map(chOf).filter(Boolean).map(c => svc(c).id))].map(id => S.service(id));
    const verifs = av2.length ? `<div class="verif"><div class="k"><span class="dot" style="background:var(--orange)"></span>${av2.length} heure${av2.length > 1 ? 's' : ''} à vérifier</div>${av2.map(p => { const c = chOf(p);
      return `<div class="vi"><div class="t">${esc(S.employe(p.employe_id).prenom)} · ${jourC(jourDe(p)).toLowerCase()}${c ? ' · ' + ville(c) : ''}</div>
        <div class="d">${p.debut_avant ? clock(p.debut_avant) : '?'} – ${p.fin_avant ? clock(p.fin_avant) : 'en cours'} → <b style="color:var(--ink)">${clock(p.debut)} – ${p.fin ? clock(p.fin) : 'en cours'}</b>${p.raison_correction ? ' · ' + esc(p.raison_correction.toLowerCase()) : ''}</div>
        <div class="row2"><button class="btn white" data-act="verif" data-p="${p.id}" data-v="0">Refuser</button><button class="btn" data-act="verif" data-p="${p.id}" data-v="1">Accepter</button></div></div>`; }).join('')}</div>` : '';
    const head = `<div class="h1">Heures</div><div class="chips">${mois.map(k => `<button class="chip ${k === phMois ? 'on' : ''}" data-act="phmois" data-v="${k}">${nomMois(k)}</button>`).join('')}</div>${verifs}`;
    if (!ps.length) {
      const prev = mois[mois.indexOf(phMois) + 1];
      return `<div class="scr">${head}<div class="big" style="color:#B7BBB8">0 h 00</div><div class="sub">Pas encore d'heures en ${nomMois(phMois).toLowerCase()}.</div>
        ${prev ? `<button class="btn light" style="margin-top:22px" data-act="phmois" data-v="${prev}">Voir ${nomMois(prev).toLowerCase()}</button>` : ''}${offline()}</div>${tabs('heures')}`;
    }
    const ligne = e => { const mine = all.filter(p => p.employe_id === e.id); const o = mine.find(p => !p.fin); const nv = mine.filter(aVerifier).length;
      return `<div class="pers"><button class="ph" data-go="#/membre/${e.id}">${av(e.id, 'sm2')}<span class="n">${esc(e.prenom)}${o ? ' <small class="green">· au travail</small>' : nv ? ` <small class="orange">· ${nv} à vérifier</small>` : ''}</span><b>${dur(tt(e.id))}</b></button>
        <div class="wk7">${days.map(d => pastille(e.id, d, mine)).join('')}</div></div>`; };
    return `<div class="scr">${head}
      <div class="top" style="align-items:flex-end;margin-top:18px"><div class="big" style="margin:0">${dur(tot)}</div><span class="sub" style="margin-bottom:6px">toute l'équipe</span></div>${dontAbo(A)}
      <div class="lab nb" style="margin-top:24px">Jour par jour</div>
      <div class="chips wks">${wks.map(m => `<button class="chip ${m.getTime() === phSem ? 'on' : ''}" data-act="phsem" data-v="${m.getTime()}"><b>S${weekNo(m)}</b><small>${wlab(m)}</small></button>`).join('')}</div>
      <div class="legend">${presents.map(s => `<span>${dotC(s.couleur)}${esc(s.nom.replace(/ \(abonnement\)/i, '') === 'Entretien' ? 'Abonnement' : s.nom)}</span>`).join('')}<span><i class="sq"></i>corrigée</span></div>
      <div class="lab">Par personne<span>total du mois</span></div>
      ${gens.map(ligne).join('')}
      <div class="small" style="text-align:center;margin-top:18px">Touche un jour pour voir son détail : notes, photos, checklist.<br>Ici, seulement des heures. Le calcul en francs se fait à part.</div>
      ${offline()}</div>${tabs('heures')}`;
  }
  // feuille « Détail du jour » d'une personne ; ‹ › passe au jour d'avant / d'après
  function sheetJour(eid, d0) {
    let d = d0; const e = S.employe(eid);
    const draw = sh => {
      const q = S.tousPointages().filter(p => p.employe_id === eid && jourDe(p) === d).sort((x, y) => x.debut - y.debut);
      const cids = [...new Set(q.map(p => p.chantier_id))]; const imgs = [];
      const blocs = cids.map(cid => { const c = S.chantier(cid); const mine = q.filter(p => p.chantier_id === cid); const t = somme(mine); const o = mine.find(p => !p.fin);
        const h = `<div class="jh"><b>${clock(mine[0].debut)} – ${o ? '<span class="green">en cours</span>' : clock(Math.max(...mine.map(p => p.fin)))}</b><b>${dur(t)}</b></div>`;
        if (!c) return `<div class="jb">${h}<div class="small">Chantier supprimé</div></div>`;
        const ns = S.notes(cid).filter(n => n.employe_id === eid && S.iso(new Date(n.ecrite_le)) === d);
        const phs = S.photos(cid).filter(p => p.employe_id === eid && S.iso(new Date(p.prise_le)) === d); imgs.push(...phs.slice(0, 4));
        const ck = S.checklist(cid); const ok = ck.filter(k => k.etat !== 'a_faire').length; const sc = ck.filter(k => k.etat === 'souci').length + ns.filter(n => n.categorie && !n.checklist_id).length;
        return `<div class="jb">${h}<div class="jv">${dotS(c)}${ville(c) || esc(c.adresse)}</div><div class="small" style="margin-left:22px">${esc(svc(c).nom)} · ${esc(c.adresse)}</div>
          ${mine.some(nulle) ? '<div class="red" style="font-weight:700;margin-top:6px">heure refusée, pas comptée</div>' : mine.some(p => p.corrige) ? '<div class="orange" style="font-weight:700;margin-top:6px">heure corrigée</div>' : ''}
          ${paieAdmin(mine)}
          ${ns.map(n => `<div class="quote">« ${esc(n.texte)} »</div>`).join('')}
          ${phs.length ? `<div class="jph">${phs.slice(0, 4).map(p => `<button class="${p.type === 'probleme' ? 'pb' : ''}" data-act="photo" data-p="${p.id}"><img id="g-${p.id}" alt=""><span>${{ avant: 'AV', apres: 'AP', probleme: '!' }[p.type]}</span></button>`).join('')}${phs.length > 4 ? `<span class="plus">+${phs.length - 4}</span>` : ''}</div>` : ''}
          <div class="d2">${ck.length ? `<span class="green" style="font-weight:700">${I.check}checklist ${ok}/${ck.length}</span>` : ''}${sc ? `<b class="red">${sc} souci${sc > 1 ? 's' : ''}</b>` : ''}${ns.length ? '' : '<span>pas de note</span>'}<span>${phs.length ? `${phs.length} photo${phs.length > 1 ? 's' : ''}` : 'pas de photo'}</span></div>
          <a class="txtlink" href="#/c/${cid}">Ouvrir le chantier${I.chev}</a></div>`; });
      const pd = parseD(d);
      sh.querySelector('#jcore').innerHTML = `<div class="jnav"><button class="round" data-j="-1" aria-label="Jour d'avant">${I.back}</button><div><div class="h2" style="font-size:24px">${cap(JOURS[pd.getDay()])} ${pd.getDate()} ${MOIS[pd.getMonth()]}</div><div class="sub">${cids.length ? `${cids.length} chantier${cids.length > 1 ? 's' : ''} · ${dur(somme(q))}` : 'aucune heure'}</div></div><button class="round" data-j="1" aria-label="Jour d'après">${I.chev}</button></div>
        ${blocs.join('') || '<div class="free">Pas d\'heures ce jour-là.</div>'}`;
      loadImgs(imgs);
    };
    openSheet(`<div class="sh"><b class="muted" style="font-size:16px">${esc(e.prenom)}</b><button class="cancel" data-close>Fermer</button></div><div id="jcore"></div>`, sh => {
      draw(sh); sh.addEventListener('click', ev => { const j = ev.target.closest('[data-j]'); if (j) { d = S.iso(S.addDays(parseD(d), Number(j.dataset.j))); draw(sh); } });
    });
  }

  // ---------- ÉQUIPE ----------
  const m1 = () => { const d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const prochainDe = id => S.tousChantiers().filter(c => (c.equipe || []).includes(id) && at(c.date, c.heure_fin) > now()).sort((x, y) => (x.date + x.heure_debut).localeCompare(y.date + y.heure_debut));
  const quandC = c => `${c.date === today() ? "aujourd'hui" : c.date === S.iso(S.addDays(new Date(), 1)) ? 'demain' : jourC(c.date).toLowerCase() + ' ·'} ${hhmm(c.heure_debut)}`;
  function vEquipe() {
    const ms = S.membres().filter(m => m.id !== S.moi().id);
    const att = ms.filter(m => m.statut === 'attente'), act = ms.filter(actifM), off = ms.filter(m => m.statut === 'desactive' || m.statut === 'refuse');
    const P = S.tousPointages(); const t1 = m1(); const lim = now() - 7 * 864e5;
    const enCours = id => P.find(p => p.employe_id === id && !p.fin);
    act.sort((x, y) => (enCours(y.id) ? 1 : 0) - (enCours(x.id) ? 1 : 0) || String(x.prenom).localeCompare(y.prenom));
    const ligne = m => { const o = enCours(m.id); const nx = !o && prochainDe(m.id)[0];
      const nv = P.filter(p => p.employe_id === m.id && aVerifier(p)).length;
      const sc = S.notes().filter(n => n.employe_id === m.id && n.categorie && n.ecrite_le >= lim).length;
      return `<button class="it" data-go="#/membre/${m.id}">${av(m.id)}<div class="mid"><div class="t">${esc(m.prenom)}</div>
        <div class="d">${o ? `<b class="green"><span class="dot" style="background:var(--green)"></span>au travail depuis ${clock(o.debut)}</b>` : nx ? `prochain : ${quandC(nx)}` : 'pas de chantier prévu'}</div>
        ${nv || sc ? `<div class="tags">${nv ? `<span class="tag o">${nv} heure${nv > 1 ? 's' : ''} à vérifier</span>` : ''}${sc ? `<span class="tag r">${sc} souci${sc > 1 ? 's' : ''} signalé${sc > 1 ? 's' : ''}</span>` : ''}</div>` : ''}</div>
        <div class="r"><b>${dur(somme(P.filter(p => p.employe_id === m.id && p.debut >= t1)))}</b></div><span class="chev">${I.chev}</span></button>`; };
    return `<div class="scr"><div class="top" style="align-items:center"><div class="h1">Équipe</div><div style="display:flex;gap:10px"><button class="pillbtn" data-act="share">${I.share}Inviter</button><button class="round" data-go="#/reglages" aria-label="Réglages">${I.gear}</button></div></div>
      ${att.length ? `<div class="reqbox"><div class="k">Attend ton accord · ${att.length}</div>${att.map(m => `<div class="req"><div class="who">${av(m.id)}<div><b>${esc(m.prenom)}</b><span>${esc(m.email || '')}${m.cree_le ? ' · ' + quand(Date.parse(m.cree_le) || m.cree_le) : ''}</span></div></div>
        <div class="row2"><button class="btn white" data-act="statut" data-id="${m.id}" data-v="refuse">Refuser</button><button class="btn" data-act="statut" data-id="${m.id}" data-v="actif">Accepter</button></div></div>`).join('')}</div>` : ''}
      <div class="lab">Membres · ${act.length}<span>heures ce mois</span></div>
      ${act.length ? `<div class="list">${act.map(ligne).join('')}</div>` : '<div class="free">Personne pour l\'instant. Touche « Inviter ».</div>'}
      ${off.length ? `<button class="li" data-go="#/acces" style="border-top:1px solid var(--line)"><span class="muted" style="font-weight:600">Accès coupé · ${off.length}</span><span class="chev muted">${I.chev}</span></button>` : ''}
      ${offline()}</div>${tabs('equipe')}`;
  }
  function vAcces() {
    const off = S.membres().filter(m => m.statut === 'desactive' || m.statut === 'refuse');
    return `<div class="scr"><div class="topbar">${backBtn('#/equipe')}</div><div class="h1">Accès coupé</div><div class="sub">Ils ne peuvent plus se connecter. Leurs heures, photos et notes restent.</div>
      ${off.length ? `<div class="list" style="margin-top:12px">${off.map(m => `<div class="it">${av(m.id)}<button class="mid" data-go="#/membre/${m.id}"><div class="t">${esc(m.prenom)}</div><div class="d">${m.statut === 'refuse' ? 'demande refusée' : 'accès coupé'}</div></button><button class="pillbtn" data-act="statut" data-id="${m.id}" data-v="actif">Réactiver</button></div>`).join('')}</div>` : '<div class="free">Personne.</div>'}
      </div>${tabs('equipe')}`;
  }

  // ---------- FICHE D'UN MEMBRE : tout ici, mois par mois ----------
  let mMois = null, mVoir = false, mFor = null;
  function vMembre(id) {
    const e = S.employe(id); if (!e || e.prenom === '?') return vEquipe();
    if (mFor !== id) { mFor = id; mMois = null; mVoir = false; }
    const mine = S.tousPointages().filter(p => p.employe_id === id); const cur = cleMois(new Date());
    const mois = [...new Set([cur].concat(mine.map(p => cleMois(new Date(p.debut)))))].sort().reverse();
    if (!mMois || !mois.includes(mMois)) mMois = cur;
    const [a, b] = bornes(mMois); const ps = mine.filter(p => p.debut >= a && p.debut < b);
    const tot = somme(ps); const A = somme(ps.filter(p => abo(chOf(p))));
    const cs = [...new Set(ps.map(p => p.chantier_id))].map(S.chantier).filter(Boolean).sort((x, y) => (y.date + y.heure_debut).localeCompare(x.date + x.heure_debut));
    const nAbo = cs.filter(abo).length, nU = cs.length - nAbo;
    const depuis = e.cree_le ? new Date(e.cree_le) : null;
    const o = mine.find(p => !p.fin); const oc = o && chOf(o);
    const st = e.statut === 'attente' ? 'En attente' : e.statut === 'desactive' ? '<span class="red">Accès coupé</span>' : e.statut === 'refuse' ? '<span class="red">Refusé</span>' : 'Actif';
    const lui = e.role !== 'patron' && e.id !== S.moi().id;
    // calendrier du mois
    const d1 = new Date(a); const lead = (d1.getDay() + 6) % 7; const nd = new Date(d1.getFullYear(), d1.getMonth() + 1, 0).getDate();
    const cal = [...Array(lead)].map(() => '<span></span>').concat([...Array(nd)].map((_, i) => pastille(id, S.iso(new Date(d1.getFullYear(), d1.getMonth(), i + 1)), mine, true))).join('');
    // services effectués
    const parSvc = {}; ps.forEach(p => { const c = chOf(p); if (!c) return; const s = svc(c); const g = parSvc[s.id] || (parSvc[s.id] = { s, cs: new Set(), t: 0 }); g.cs.add(c.id); g.t += lenP(p); });
    const svcs = Object.values(parSvc).sort((x, y) => y.t - x.t);
    const prochains = prochainDe(id).slice(0, 3);
    const nph = S.tousChantiers().reduce((s, c) => s + S.photos(c.id).filter(p => p.employe_id === id).length, 0);
    const ligneC = (c, extra, droite) => `<button class="it ce" data-go="#/c/${c.id}"><div class="mid"><div class="t"><b>${c.date === today() ? "Aujourd'hui" : jourC(c.date)}</b> · <span style="font-weight:500">${extra}</span></div>
      <div class="jv">${dotS(c)}${ville(c) || esc(c.adresse)}</div><div class="small" style="margin-left:22px">${esc(c.adresse)}${abo(c) ? ' · abonnement' : ''}</div>${droite ? droite.bas : ''}</div>${droite ? `<div class="r"><b>${droite.t}</b></div>` : `<span class="chev">${I.chev}</span>`}</button>`;
    const faits = cs.map(c => { const q = ps.filter(p => p.chantier_id === c.id).sort((x, y) => x.debut - y.debut); const oo = q.find(p => !p.fin);
      const cn = S.notes(c.id).filter(n => n.employe_id === id); const np = S.photos(c.id).filter(p => p.employe_id === id).length;
      const sc = S.checklist(c.id).filter(k => k.etat === 'souci' && k.par === id).length + cn.filter(n => n.categorie && !n.checklist_id).length;
      const ck = S.checklist(c.id); const ok = ck.filter(k => k.etat !== 'a_faire').length;
      const bas = `${q.some(p => p.corrige) ? '<div class="orange" style="font-weight:700;font-size:14px;margin-top:4px">corrigée</div>' : ''}${cn.map(n => `<div class="quote">« ${esc(n.texte)} »</div>`).join('')}
        ${np || sc || ck.length ? `<div class="d2">${np ? `<span>${np} photo${np > 1 ? 's' : ''}</span>` : ''}${sc ? `<b class="red">${sc} souci${sc > 1 ? 's' : ''}</b>` : ''}${ck.length ? `<span>checklist ${ok}/${ck.length}</span>` : ''}</div>` : ''}`;
      return ligneC(c, `${clock(q[0].debut)} – ${oo ? 'en cours' : clock(q[q.length - 1].fin)}`, { t: dur(somme(q)), bas }); });
    return `<div class="scr"><div class="topbar">${backBtn('#/equipe')}${lui ? `<button class="round" data-act="mmenu" data-id="${id}" aria-label="Plus">${I.dots}</button>` : ''}</div>
      <div class="me">${av(id, 'xl')}<div><div class="h1">${esc(e.prenom)}</div><div class="sub">${st}${depuis && !isNaN(depuis) ? ` · dans l'équipe depuis ${MC[depuis.getMonth()]} ${depuis.getFullYear()}` : ''}</div></div></div>
      ${o ? `<button class="badge" style="margin-top:16px" data-go="#/c/${o.chantier_id}"><div class="l"><small><span class="dot"></span>Au travail depuis ${clock(o.debut)}</small><b style="font-size:19px">${oc ? ville(oc) || esc(oc.adresse) : ''}</b></div><b class="chr" data-chrono="${o.debut}">${chrono(now() - o.debut)}</b></button>` : ''}
      ${e.statut === 'attente' ? `<div class="row2" style="margin-top:16px"><button class="btn white" data-act="statut" data-id="${id}" data-v="refuse">Refuser</button><button class="btn" data-act="statut" data-id="${id}" data-v="actif">Accepter</button></div>` : ''}
      ${lui && (e.statut === 'desactive' || e.statut === 'refuse') ? `<button class="btn light" style="margin-top:16px" data-act="statut" data-id="${id}" data-v="actif">Réactiver l'accès</button>` : ''}
      <div class="chips">${mois.map(k => `<button class="chip ${k === mMois ? 'on' : ''}" data-act="mmois" data-v="${k}">${nomMois(k)}</button>`).join('')}</div>
      <div class="top" style="align-items:flex-end;margin-top:18px"><div class="big" style="margin:0">${dur(tot)}</div><span class="sub" style="margin-bottom:6px">${nU} chantier${nU > 1 ? 's' : ''}${nAbo ? ` · ${nAbo} soir${nAbo > 1 ? 's' : ''}` : ''}</span></div>${dontAbo(A)}
      <div class="cal7">${JL7.map(j => `<span class="jl">${j}</span>`).join('')}${cal}</div>
      <div class="small" style="margin-top:8px">Touche un jour pour son détail : notes, photos, checklist. Cadre orange : heure corrigée.</div>
      ${svcs.length ? `<div class="lab">Services effectués</div>${svcs.map(g => { const n = g.cs.size; const ab = abo({ service: g.s.id });
        return `<div class="li sv"><span><i class="sq2" style="background:${esc(g.s.couleur)}"></i><b>${esc(g.s.nom)}</b> <span class="muted">· ${n} ${ab ? 'soir' : 'chantier'}${n > 1 ? 's' : ''}</span></span><b>${dur(g.t)}</b></div>`; }).join('')}` : ''}
      ${prochains.length ? `<div class="lab">Prochains chantiers</div><div class="list">${prochains.map(c => ligneC(c, `${hhmm(c.heure_debut)} – ${hhmm(c.heure_fin)}`)).join('')}</div>` : ''}
      <div class="lab">Chantiers effectués</div>
      ${faits.length ? `<div class="list">${(mVoir ? faits : faits.slice(0, 3)).join('')}</div>${!mVoir && faits.length > 3 ? `<button class="txtbtn" style="color:var(--green)" data-act="mvoir">Voir les ${faits.length - 3} autres</button>` : ''}` : `<div class="free">Pas de chantier en ${nomMois(mMois).toLowerCase()}.</div>`}
      <button class="li" data-go="#/membre/${id}/photos" style="border-top:1px solid var(--line);margin-top:8px"><span style="display:flex;align-items:center;gap:12px">${I.cam.replace('<svg', '<svg width="22" height="22"')}<b style="font-weight:600">Toutes ses photos</b></span><span class="v">${nph} ${I.chev.replace('<svg', '<svg width="18" height="18" style="vertical-align:-4px"')}</span></button>
      </div>${tabs('equipe')}`;
  }
  let mpFilt = 'tout';
  function vMPhotos(id) {
    const e = S.employe(id);
    const cs = S.tousChantiers().slice().reverse().map(c => ({ c, ps: S.photos(c.id).filter(p => p.employe_id === id && (mpFilt === 'tout' || p.type === mpFilt)) })).filter(g => g.ps.length);
    loadImgs(cs.reduce((t, g) => t.concat(g.ps), []).slice(0, 60));
    return `<div class="scr"><div class="topbar">${backBtn('#/membre/' + id)}</div><div class="h1">Photos de ${esc(e.prenom)}</div>
      <div class="chips">${[['tout', 'Tout'], ['avant', 'Avant'], ['apres', 'Après'], ['probleme', 'Problème']].map(([k, t]) => `<button class="chip ${mpFilt === k ? 'on' : ''}" data-act="mpfilt" data-v="${k}">${t}</button>`).join('')}</div>
      ${cs.length ? cs.map(g => `<div class="lab">${esc(g.c.adresse)}<span>${jourC(g.c.date)}</span></div><div class="grid">${g.ps.map(gridItem).join('')}</div>`).join('') : '<div class="free" style="margin-top:14px">Pas de photo.</div>'}
      </div>${tabs('equipe')}`;
  }
  // menu ⋯ de la fiche
  function sheetMMenu(id) {
    const e = S.employe(id); const on = actifM(e);
    const opt = (k, ic, t, d, cls) => `<button class="mopt ${cls || ''}" data-m="${k}"><span class="mic">${ic}</span><span class="mt"><b>${t}</b><small>${d}</small></span>${k === 'mo' || k === 'mh' ? `<span class="chev">${I.chev}</span>` : ''}</button>`;
    openSheet(`<div class="sh"><div class="h2" style="font-size:26px">${esc(e.prenom)}</div><button class="cancel" data-close>Fermer</button></div><div style="margin-top:6px">
      ${opt('mo', I.pen, 'Modifier', 'Changer le prénom')}
      ${opt('mh', I.clock, 'Ajouter une heure oubliée', "Pour un chantier où il n'a pas pointé")}
      ${opt('mp', sansPaie(id) ? I.x : I.check, `Question « Paiement reçu ? » : ${sansPaie(id) ? 'non' : 'oui'}`, sansPaie(id) ? "Rien sur le paiement dans son app. Touche pour changer." : "Posée après chaque chantier. Touche pour changer.", '')}
      ${on ? opt('md', I.ban, "Désactiver l'accès", 'Il ne peut plus se connecter. Ses heures restent.', 'o') : opt('mr', I.check, "Réactiver l'accès", 'Il peut de nouveau se connecter.', 'g')}
      ${opt('ms', I.alert, `Supprimer ${esc(e.prenom)}`, 'Efface tout : heures, photos, notes. Impossible à annuler.', 'r')}</div>`, sh => {
      sh.addEventListener('click', ev => { const b = ev.target.closest('[data-m]'); if (!b) return; const k = b.dataset.m; closeSheet();
        if (k === 'mp') { const l = S.reglages().sansPaie || []; const oui = !l.includes(id); S.setReglage('sansPaie', oui ? l.concat([id]) : l.filter(x => x !== id)); render(); toast(oui ? `Question enlevée pour ${e.prenom}` : `Question remise pour ${e.prenom}`); }
        else if (k === 'mo') sheetMembre(id); else if (k === 'mh') sheetHeureAdmin(id); else if (k === 'md') changerStatut(id, 'desactive'); else if (k === 'mr') changerStatut(id, 'actif'); else if (k === 'ms') sheetSuppr(id); });
    });
  }
  function sheetMembre(id) {
    const e = S.employe(id);
    openSheet(`<div class="sh"><div class="h2" style="font-size:26px">Modifier</div><button class="cancel" data-close>Annuler</button></div>
      <span class="fl">Prénom</span><input class="in" id="mp" value="${esc(e.prenom)}" placeholder="Prénom">
      <button class="btn" style="margin-top:18px" id="save">Enregistrer</button>`, sh => {
      sh.querySelector('#save').onclick = () => { const p = sh.querySelector('#mp').value.trim(); if (!p) return toast('Écris le prénom', false);
        S.majEmploye(id, { prenom: p, initiales: ini(p) }); closeSheet(); render(); toast('C\'est enregistré'); };
    });
  }
  function sheetHeureAdmin(id) {
    const e = S.employe(id); const lim = S.iso(S.addDays(new Date(), -31));
    const cs = S.tousChantiers().filter(c => (c.equipe || []).includes(id) && c.date <= today() && c.date >= lim).reverse();
    if (!cs.length) return ask('Pas de chantier', `${esc(e.prenom)} n'a pas de chantier ces 30 derniers jours. Ajoute-le d'abord dans « Qui y va » du chantier.`, 'OK', { non: 'Fermer' });
    let cid = cs[0].id;
    openSheet(`<div class="sh"><div class="h2" style="font-size:24px">Heure oubliée · ${esc(e.prenom)}</div><button class="cancel" data-close>Annuler</button></div>
      <div class="q">Quel chantier ?</div><div id="hc">${cs.slice(0, 8).map(c => `<button class="opt ${c.id === cid ? 'on' : ''}" data-c="${c.id}" style="justify-content:space-between"><span><b>${jourC(c.date)}</b> · ${esc(c.adresse)}</span><span class="small">${hhmm(c.heure_debut)}–${hhmm(c.heure_fin)}</span></button>`).join('')}</div>
      <div class="f" style="margin-top:14px"><div class="two"><label><span class="fl" style="margin:0 0 8px">Commencé</span><input class="in" type="time" id="hd" value="${hhmm(cs[0].heure_debut)}"></label>
      <label><span class="fl" style="margin:0 0 8px">Terminé</span><input class="in" type="time" id="hf" value="${hhmm(cs[0].heure_fin)}"></label></div></div>
      <div class="small" style="margin-top:12px">Marquée « ajoutée par l'admin ». Elle compte tout de suite.</div>
      <button class="btn" style="margin-top:16px" id="save">Ajouter l'heure</button>`, sh => {
      sh.querySelector('#hc').onclick = ev => { const b = ev.target.closest('[data-c]'); if (!b) return; cid = b.dataset.c; const c = S.chantier(cid);
        sh.querySelectorAll('#hc .opt').forEach(x => x.classList.toggle('on', x === b)); sh.querySelector('#hd').value = hhmm(c.heure_debut); sh.querySelector('#hf').value = hhmm(c.heure_fin); };
      sh.querySelector('#save').onclick = () => { const c = S.chantier(cid);
        const mk = v => v ? at(c.date, v) : null; const d = mk(sh.querySelector('#hd').value), f = mk(sh.querySelector('#hf').value);
        if (!d || !f) return toast('Mets une heure de début et de fin', false); if (f <= d) return toast('La fin doit être après le début', false);
        if (f > now()) return toast("Cette heure n'est pas encore passée", false);
        S.ajouterPointage(cid, d, f, "Ajoutée par l'admin", id); closeSheet(); render(); toast(`Heure ajoutée pour ${e.prenom}`); };
    });
  }
  async function changerStatut(id, v) {
    const m = S.membres().find(x => x.id === id); if (!m) return;
    if (v === 'desactive' && !(await ask(`Couper l'accès de ${m.prenom} ?`, `${esc(m.prenom)} ne pourra plus se connecter. Ses heures, photos et notes restent, et tu pourras le réactiver.`, 'Désactiver', { danger: true }))) return;
    if (v === 'refuse' && !(await ask(`Refuser ${m.prenom} ?`, 'Sa demande est refusée : pas d\'accès à l\'app.', 'Refuser', { danger: true }))) return;
    S.setStatut(m.id, v); render(); toast(v === 'actif' ? `${m.prenom} fait partie de l'équipe` : 'C\'est fait');
  }
  function sheetSuppr(id) {
    const e = S.employe(id); const mot = String(e.prenom).toUpperCase();
    const h = somme(S.tousPointages().filter(p => p.employe_id === id && p.debut >= m1()));
    const np = S.tousChantiers().reduce((s, c) => s + S.photos(c.id).filter(p => p.employe_id === id).length, 0);
    const norm = s => String(s).trim().toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    openSheet(`<div class="h2" style="font-size:24px">Supprimer ${esc(e.prenom)} ?</div>
      <div class="sub" style="font-size:16px;line-height:1.45;margin-top:8px">${esc(e.prenom)} et tout son historique sont effacés pour de bon : ${dur(h)} en ${MOIS[new Date().getMonth()]}, ${np} photo${np > 1 ? 's' : ''}, ses notes. Pour confirmer, écris <b>${esc(mot)}</b>.</div>
      <input class="in" id="sx" autocomplete="off" autocapitalize="characters" placeholder="${esc(mot)}" style="margin-top:16px">
      <div class="row2" style="margin-top:16px"><button class="btn light" data-close>Garder</button><button class="btn redbg" id="ok" disabled style="opacity:.45">Supprimer</button></div>`, sh => {
      const ok = sh.querySelector('#ok'); const inp = sh.querySelector('#sx');
      inp.oninput = () => { const v = norm(inp.value) === norm(mot); ok.disabled = !v; ok.style.opacity = v ? 1 : .45; };
      ok.onclick = async () => { ok.disabled = true; ok.textContent = 'Suppression…';
        try { await S.supprimerMembre(id); closeSheet(); if (/^#\/membre\//.test(location.hash)) location.hash = '#/equipe'; else render(); toast(`${e.prenom} est supprimé`); }
        catch (er) { closeSheet(); toast(/réseau/.test(er.message) ? er.message : /supprimer_membre|PGRST202|404/.test(er.message) ? 'Il manque le réglage SQL 6 dans Supabase.' : "La suppression n'a pas marché. Réessaie.", false); } };
    });
  }

  // ---------- RÉGLAGES : une page + sous-pages, tout s'enregistre tout de suite ----------
  const TXT_INVITE = 'Voici l\'app de l\'équipe Malo Nettoyage : ouvre le lien et crée ton compte.';
  const NOTIFS = [['membre', 'Nouveau membre', "Quelqu'un attend ton accord", true], ['souci', 'Souci signalé', 'Un employé signale une casse ou un problème', true], ['heure', 'Heure corrigée', 'Une heure attend ta validation', true],
    ['retard', "Personne n'a commencé", "15 min après l'heure prévue", true], ['fini', 'Chantier terminé', "Chaque fois qu'un chantier est fini", false], ['soir', 'Résumé du soir', 'À 19:00 : heures du jour, soucis, photos', false]];
  const notifOn = (pr, k, def) => pr['a_' + k] == null ? def : !!pr['a_' + k];
  const chevV = v => `<span class="v">${v ? esc(v) + ' ' : ''}${I.chev.replace('<svg', '<svg width="18" height="18" style="vertical-align:-4px"')}</span>`;
  const lnR = (go, t, v) => `<button class="li" data-go="${go}"><span>${t}</span>${chevV(v)}</button>`;
  const swR = (act, k, t, d, on) => `<button class="li" data-act="${act}" data-k="${k}"><span>${t}${d ? `<br><span class="small" style="font-size:14px">${d}</span>` : ''}</span><span class="sw ${on ? 'on' : ''}"></span></button>`;
  const listeR = (l, items) => `${items.map((x, i) => `<div class="lrow"><span class="lt">${esc(x)}</span>
      <button class="more" data-act="lmv" data-l="${l}" data-i="${i}" data-d="-1" aria-label="Monter">${I.upd}</button><button class="more" data-act="lmv" data-l="${l}" data-i="${i}" data-d="1" aria-label="Descendre">${I.down}</button><button class="more" data-act="ldel" data-l="${l}" data-i="${i}" aria-label="Retirer">${I.x}</button></div>`).join('')}
    <div class="box" style="margin-top:12px;display:flex;gap:10px"><input class="in" id="ladd-${l}" placeholder="${l === 'pieces' ? 'Ex. Cave' : 'Ex. Batterie vide'}"><button class="round green" style="width:60px;height:60px" data-act="ladd" data-l="${l}" aria-label="Ajouter">${I.plus}</button></div>`;
  function vReglages(sub) {
    const me = S.moi(); const pr = S.prefs(); const rg = S.reglages();
    const page = (titre, soustitre, corps) => `<div class="scr"><div class="topbar">${backBtn('#/reglages')}</div><div class="h1">${titre}</div>${soustitre ? `<div class="sub">${soustitre}</div>` : ''}${corps}
      <div class="small" style="text-align:center;margin-top:24px">Chaque changement est enregistré tout de suite.</div></div>`;
    if (sub === 'profil') return page('Entreprise et profil', '', `<span class="fl">Nom de l'entreprise</span><input class="in" data-set="reg:entreprise" value="${esc(rg.entreprise)}">
      <span class="fl">Ton prénom</span><input class="in" data-set="moi:prenom" value="${esc(me.prenom)}"><span class="fl">Ton téléphone</span><input class="in" type="tel" data-set="moi:telephone" value="${esc(me.telephone || '')}" placeholder="Facultatif">`);
    if (sub === 'defaut') return page('Valeurs par défaut', 'Déjà remplies quand tu crées un chantier.', `<span class="fl">NPA et ville</span><input class="in" data-set="pref:ville" value="${esc(pr.ville || '1530 Payerne')}">
      <div class="f"><div class="two"><label><span class="fl">Début</span><input class="in" type="time" data-set="pref:hd" value="${esc(pr.hd || '08:00')}"></label><label><span class="fl">Fin</span><input class="in" type="time" data-set="pref:hf" value="${esc(pr.hf || '12:00')}"></label></div></div>`);
    if (sub === 'pieces') return page('Pièces pour les photos', 'Proposées à l\'équipe quand elle prend une photo.', `<div style="margin-top:14px">${listeR('pieces', rg.pieces)}</div>`);
    if (sub === 'corrections') return page("Corrections d'heures", 'Quand un employé a oublié de pointer.', `<div style="margin-top:14px">${swR('rtog', 'corrPeut', 'Les employés peuvent corriger', 'Depuis la fiche du chantier', rg.corrPeut)}${swR('rtog', 'corrValide', 'Je valide chaque correction', 'Sinon elle compte tout de suite', rg.corrValide)}</div>
      <div class="lab nb">Jusqu'à combien de jours après</div><div class="chips wrap eq">${[1, 3, 7, 30].map(n => `<button class="chip ${rg.corrDelai === n ? 'on' : ''}" data-act="rdelai" data-v="${n}">${n} jour${n > 1 ? 's' : ''}</button>`).join('')}</div>
      <div class="lab">Raisons proposées</div>${listeR('raisons', rg.raisons)}`);
    if (sub === 'invitation') return page("Message d'invitation", 'Envoyé avec le lien de l\'app quand tu touches « Inviter ».', `<textarea class="in" rows="4" style="margin-top:16px" data-set="pref:invite">${esc(pr.invite || TXT_INVITE)}</textarea>`);
    if (sub === 'rappel') return page('Rappel aux employés', 'La veille de chaque chantier.', `<div style="margin-top:14px">${swR('rtog', 'rappelOn', 'Envoyer un rappel la veille', '', rg.rappelOn)}</div>
      <span class="fl">À quelle heure</span><input class="in" type="time" data-set="reg:rappel" value="${esc(rg.rappel)}">
      <div class="warn" style="margin-top:16px">Les rappels partiront quand les notifications seront en place, dans une prochaine version. Ton choix est déjà gardé.</div>`);
    if (sub === 'notifs') return page('Mes notifications', 'Ce qui fait sonner ton téléphone.', `<div style="margin-top:14px">${NOTIFS.map(([k, t, d, def]) => swR('anotif', k, t, d, notifOn(pr, k, def))).join('')}</div>
      <div class="small" style="margin-top:14px;font-size:14px">Les notifications arrivent dans une prochaine version : tes choix sont déjà gardés. Sur iPhone, elles marcheront si l'app est ajoutée à l'écran d'accueil.</div>`);
    const nOn = NOTIFS.filter(([k, , , def]) => notifOn(pr, k, def)).length;
    return `<div class="scr"><div class="topbar">${backBtn('#/equipe')}</div><div class="h1">Réglages</div>
      <button class="ent" data-go="#/reglages/profil"><span class="lg">${esc((rg.entreprise || 'M').charAt(0).toUpperCase())}</span><span class="mt"><b>${esc(rg.entreprise)}</b><small>${esc(me.prenom)} · admin · nom, profil</small></span><span class="chev">${I.chev}</span></button>
      <div class="lab">Chantiers</div><div>${lnR('#/services', 'Services et checklists', `${S.services().length} services`)}${lnR('#/reglages/defaut', 'Valeurs par défaut', `${String(pr.ville || '1530 Payerne').replace(/^\d+\s*/, '')} · ${pr.hd || '08:00'}`)}${lnR('#/reglages/pieces', 'Pièces pour les photos', `${rg.pieces.length} pièces`)}</div>
      <div class="lab">Heures</div><div>${lnR('#/reglages/corrections', "Corrections d'heures", !rg.corrPeut ? 'fermées' : `${rg.corrValide ? 'je valide' : 'sans validation'} · ${rg.corrDelai} jour${rg.corrDelai > 1 ? 's' : ''}`)}<button class="li" data-act="export"><span>Exporter le mois</span>${chevV('sans montant')}</button></div>
      <div class="lab">Équipe</div><div>${lnR('#/reglages/invitation', "Message d'invitation")}${lnR('#/reglages/rappel', 'Rappel aux employés', rg.rappelOn ? `la veille à ${rg.rappel}` : 'éteint')}</div>
      <div class="lab">Notifications</div><div>${lnR('#/reglages/notifs', 'Mes notifications', `${nOn} sur ${NOTIFS.length}`)}</div>
      <div class="lab">L'app</div><div>${envoiLi()}<button class="li" data-act="langue"><span>Langue de l'app</span>${chevV('Français')}</button>${lnR('#/installer', "Aide à l'installation")}
      ${S.mode === 'demo' ? '<button class="li" data-act="reset"><span>Recommencer la démo</span></button>' : '<button class="li" data-act="logout"><span class="red" style="font-weight:600">Se déconnecter</span></button>'}</div>
      <div class="small" style="text-align:center;margin-top:24px">Chaque changement est enregistré tout de suite.</div></div>`;
  }
  // export du mois : un tableau d'heures, jamais de montant
  function sheetExport() {
    const all = S.tousPointages(); const mois = [...new Set([cleMois(new Date())].concat(all.map(p => cleMois(new Date(p.debut)))))].sort().reverse();
    let k = mois[0];
    openSheet(`<div class="sh"><div class="h2" style="font-size:26px">Exporter le mois</div><button class="cancel" data-close>Annuler</button></div>
      <div class="sub">Un tableau des heures par personne et par chantier, sans aucun montant. S'ouvre dans Excel ou Numbers.</div>
      <div class="chips wrap" id="xm">${mois.map(m => `<button class="chip ${m === k ? 'on' : ''}" data-v="${m}">${nomMois(m)}</button>`).join('')}</div>
      <button class="btn" style="margin-top:20px" id="go">${I.share}Télécharger</button>`, sh => {
      sh.querySelector('#xm').onclick = ev => { const b = ev.target.closest('[data-v]'); if (!b) return; k = b.dataset.v; sh.querySelectorAll('#xm .chip').forEach(x => x.classList.toggle('on', x === b)); };
      sh.querySelector('#go').onclick = () => {
        const [a, b] = bornes(k); const q = all.filter(p => p.debut >= a && p.debut < b && p.fin && !nulle(p)).sort((x, y) => String(S.employe(x.employe_id).prenom).localeCompare(S.employe(y.employe_id).prenom) || x.debut - y.debut);
        const cel = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
        const lignes = [['Prénom', 'Date', 'Chantier', 'Ville', 'Service', 'Début', 'Fin', 'Durée', 'Corrigée']].concat(q.map(p => { const c = chOf(p) || {}; const m = Math.round(lenP(p) / 60000);
          return [S.employe(p.employe_id).prenom, ddmm(p.debut) + '.' + new Date(p.debut).getFullYear(), c.adresse || '', String(c.npa_ville || '').replace(/^\d+\s*/, ''), c.service ? svc(c).nom : '', clock(p.debut), clock(p.fin), `${Math.floor(m / 60)}:${pad(m % 60)}`, p.corrige ? 'oui' : '']; }));
        const blob = new Blob(['﻿' + lignes.map(l => l.map(cel).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
        const u = URL.createObjectURL(blob); const x = document.createElement('a'); x.href = u; x.download = `heures-${nomMois(k).toLowerCase().replace(/\s+/g, '-')}${/\d{4}/.test(nomMois(k)) ? '' : '-' + k.slice(0, 4)}.csv`;
        document.body.appendChild(x); x.click(); x.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); closeSheet(); toast(q.length ? 'Tableau téléchargé' : 'Tableau téléchargé (vide)');
      };
    });
  }

  // ---------- CONNEXION ----------
  const oeil = svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>');
  const mdpIn = (id, ac, ph) => `<div class="pw"><input class="in" type="password" id="${id}" autocomplete="${ac}" placeholder="${ph || ''}" required><button type="button" class="eye" data-act="oeil" data-for="${id}" aria-label="Afficher le mot de passe">${oeil}</button></div>`;
  let mailOublie = '';
  function vLogin(err) {
    return `<div class="scr login"><img class="logo" src="logo-malo.png" alt="Malo Nettoyage">
      <div class="h1" style="margin-top:22px">Malo · équipe</div><div class="sub" style="font-size:16px">Connecte-toi, ou crée ton compte si tu es nouveau.</div>
      ${window.MALO_SANS_STOCKAGE ? '<div class="warn" style="margin-top:14px">Ton téléphone bloque l\'enregistrement : l\'app marche, mais il faudra te reconnecter à chaque ouverture. Pour l\'éviter, autorise les cookies pour ce site dans les réglages.</div>' : ''}
      <form id="lg" class="loginf"><span class="fl">E-mail</span><input class="in" type="email" id="le" autocomplete="username" value="${esc(mailOublie)}" required>
      <span class="fl">Mot de passe</span>${mdpIn('lp', 'current-password')}
      <div style="text-align:right"><button type="button" class="lien" data-act="go" data-to="#/oublie">Mot de passe oublié ?</button></div>
      ${err ? `<div class="err">${esc(err)}</div>` : ''}
      <div class="bas"><button class="btn" type="submit">Se connecter</button>
      <button type="button" class="txtbtn" style="color:var(--green)" data-act="go" data-to="#/inscription">Créer mon compte</button></div></form></div>`;
  }
  function vOublie(err) {
    return `<div class="scr login"><div class="topbar"><button class="round" data-act="go" data-to="#/" aria-label="Retour">${I.back}</button></div>
      <div class="h1">Mot de passe oublié</div><div class="sub" style="font-size:16px;line-height:1.45">Écris ton e-mail. Tu reçois un lien pour choisir un nouveau mot de passe.</div>
      <form id="oub" class="loginf"><span class="fl">E-mail</span><input class="in" type="email" id="oe" autocomplete="username" value="${esc(mailOublie)}" required>
      ${err ? `<div class="err">${esc(err)}</div>` : ''}<div class="bas"><button class="btn" type="submit">Recevoir le lien</button></div></form></div>`;
  }
  let renvoiA = 0;
  function vEnvoye() {
    const att = Math.max(0, Math.ceil((renvoiA - Date.now()) / 1000));
    if (att) setTimeout(() => { if (location.hash === '#/envoye') render(); }, 1000);
    return `<div class="scr login"><div class="round" style="width:72px;height:72px;background:var(--green-soft);color:var(--green)">${I.check}</div>
      <div class="h1" style="margin-top:20px">E-mail envoyé</div>
      <div class="sub" style="font-size:16px;line-height:1.5;margin-top:8px">Si un compte existe pour <b>${esc(mailOublie)}</b>, tu reçois un e-mail avec un lien. Il marche pendant 1 heure. Regarde aussi dans les indésirables.</div>
      <div class="bas"><button class="btn light" data-act="renvoi" ${att ? 'disabled style="opacity:.5"' : ''}>${att ? `Renvoyer dans ${att} s` : "Renvoyer l'e-mail"}</button>
      <button class="txtbtn" style="color:var(--green)" data-act="go" data-to="#/">Retour à la connexion</button></div></div>`;
  }
  function vNouveauMdp(err) {
    const r = S.recuperation();
    if (r.err) return `<div class="scr login"><img class="logo" src="logo-malo.png" alt="Malo Nettoyage"><div class="h1" style="margin-top:22px">Lien expiré</div>
      <div class="sub" style="font-size:16px;line-height:1.5;margin-top:8px">Ce lien ne marche plus : il est valable 1 heure et une seule fois. Demande un nouveau lien.</div>
      <div class="bas"><button class="btn" data-act="nvlien">Recevoir un nouveau lien</button></div></div>`;
    return `<div class="scr login"><img class="logo" src="logo-malo.png" alt="Malo Nettoyage"><div class="h1" style="margin-top:22px">Nouveau mot de passe</div>${r.email ? `<div class="sub" style="font-size:16px">Pour ${esc(r.email)}</div>` : ''}
      <form id="nmdp" class="loginf"><span class="fl">Nouveau mot de passe</span>${mdpIn('n1', 'new-password')}
      <div class="regle" id="r1">${I.check}8 caractères ou plus</div>
      <span class="fl">Encore une fois</span>${mdpIn('n2', 'new-password')}<div class="regle" id="r2">${I.check}Les deux sont identiques</div>
      ${err ? `<div class="err">${esc(err)}</div>` : ''}<div class="bas"><button class="btn" type="submit">Enregistrer et me connecter</button></div></form></div>`;
  }
  function vInscription(err) {
    return `<div class="scr login" style="padding-top:calc(22px + var(--safe-t))"><div class="topbar"><button class="round" data-act="go" data-to="#/" aria-label="Retour">${I.back}</button></div>
      <div class="h1">Créer mon compte</div><div class="sub" style="font-size:16px">L'admin reçoit ta demande et l'accepte. Ensuite tu vois tes chantiers.</div>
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
      <div class="h1" style="margin-top:20px">${coupe ? 'Accès coupé' : 'Demande envoyée'}</div><div class="sub" style="margin-top:8px;font-size:16px;line-height:1.5">${coupe ? 'Ton accès à l\'app d\'équipe a été coupé par l\'admin.' : `L'admin doit accepter ton compte (${esc(S.email())}). Reviens ici ensuite : tes chantiers apparaîtront.`}</div>
      <button class="btn" style="margin-top:26px" data-act="resync">Réessayer</button><button class="txtbtn red" style="margin-top:10px" data-act="logout">Se déconnecter</button></div>`;
  }

  // ---------- ROUTAGE ----------
  async function render() {
    clearInterval(timer);
    if (S.recuperation && S.recuperation()) { $app.innerHTML = vNouveauMdp(); return; }
    if (S.needsLogin && S.needsLogin()) { const h = location.hash; $app.innerHTML = h === '#/inscription' ? vInscription() : h === '#/oublie' ? vOublie() : h === '#/envoye' && mailOublie ? vEnvoye() : vLogin(); return; }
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
      else if (p[0] === 'membre' && p[2] === 'photos') html = vMPhotos(p[1]);
      else if (p[0] === 'membre') html = vMembre(p[1]);
      else if (p[0] === 'acces') html = vAcces();
      else if (p[0] === 'services') html = vServices();
      else if (p[0] === 'service') html = vService(decodeURIComponent(p[1] || ''));
      else if (p[0] === 'installer') html = vInstaller();
      else if (p[0] === 'reglages') html = vReglages(p[1]);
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
    selC = null;
    if (!/^#\/service\//.test(h)) svEdit = null;
    if (!/^#\/(nouveau|services|service\/|c\/[^/]+\/modifier)/.test(h)) draft = null;
    void base; window.scrollTo(0, 0); closeSheet(); document.querySelectorAll('.lightbox').forEach(x => x.remove()); render();
  });
  window.addEventListener('store-change', () => { genAuto(); });
  window.addEventListener('store-change', () => { if (!document.querySelector('.sheet,.lightbox') && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) render(); });
  window.addEventListener('online', render); window.addEventListener('offline', render);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !document.querySelector('.sheet')) render(); });

  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-act]');
    if (!b) { const g = e.target.closest('[data-go]'); if (g) location.hash = g.dataset.go; return; }
    if (b.tagName === 'INPUT') return;
    const a = b.dataset.act; const id = b.dataset.id;
    if (a === 'back') retour(b.dataset.def);
    else if (a === 'go') { const f = document.getElementById('le') || document.getElementById('oe'); if (f && f.value) mailOublie = f.value.trim(); location.hash = b.dataset.to; if (S.needsLogin && S.needsLogin()) render(); }
    else if (a === 'oeil') { const i = document.getElementById(b.dataset.for); i.type = i.type === 'password' ? 'text' : 'password'; b.classList.toggle('on', i.type === 'text'); }
    else if (a === 'renvoi') { if (Date.now() < renvoiA) return; try { await S.motDePasseOublie(mailOublie); renvoiA = Date.now() + 60000; toast('E-mail renvoyé'); render(); } catch (er) { toast(er.message, false); } }
    else if (a === 'nvlien') { location.replace(location.pathname + location.search + '#/oublie'); location.reload(); }
    else if (a === 'pv') { pv = b.dataset.v; hSem = 4; render(); }
    else if (a === 'hplus') { hSem += 4; render(); }
    else if (a === 'iti') sheetIti(S.chantier(id));
    else if (a === 'commencer') commencer(id);
    else if (a === 'terminer') terminer(id);
    else if (a === 'fsec') { fSec = b.dataset.v; render(); }
    else if (a === 'signaler') sheetSignal(id);
    else if (a === 'note') sheetNote(id);
    else if (a === 'corr') sheetCorr(b.dataset.p);
    else if (a === 'paie') sheetPaie(b.dataset.p);
    else if (a === 'cplus') sheetCPlus(id);
    else if (a === 'recu') { const oui = b.dataset.v === '1'; S.setRecu(b.dataset.p, oui); render(); toast(oui ? 'Noté : paiement reçu' : 'Noté : pas encore reçu'); }
    else if (a === 'ajout') sheetCorr(null, id);
    else if (a === 'room') { const r = b.dataset.r; const pts = S.checklist(fCid).filter(k => k.piece === r); const all = pts.every(k => k.etat !== 'a_faire'); const cur = openRooms[r] != null ? openRooms[r] : !all; openRooms[r] = !cur; render(); }
    else if (a === 'allroom') { S.checklist(fCid).filter(k => k.piece === b.dataset.r && k.etat === 'a_faire').forEach(k => S.setPoint(k.id, 'fait')); openRooms[b.dataset.r] = false; render(); }
    else if (a === 'tick') { const k = S.checklist(fCid).find(x => x.id === b.dataset.k); if (!k) return; if (k.etat !== 'fait' && !aLui(k)) return pasALui(k); if (k.etat === 'souci') return sheetMenuPt(k.id); const plus = k.etat === 'fait' && !jyEtais(k); S.setPoint(k.id, k.etat === 'a_faire' || plus ? 'fait' : 'a_faire'); render(); if (plus) toast('Ton prénom est ajouté'); }
    else if (a === 'menu') sheetMenuPt(b.dataset.k);
    else if (a === 'ptype') { phType = b.dataset.v; render(); }
    else if (a === 'ppiece') { phPiece = b.dataset.v; render(); }
    else if (a === 'phdone') { fSec = 'photos'; fCid = id; retour('#/c/' + id); }
    else if (a === 'photo') lightbox(b.dataset.p);
    else if (a === 'hmois') { hMois = b.dataset.v; render(); }
    else if (a === 'oubli') sheetOubli();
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
    else if (a === 'hgo') { const t = Number(b.dataset.t); phMois = cleMois(new Date(t)); phSem = monday(new Date(t)).getTime(); location.hash = '#/heures'; }
    else if (a === 'phsem') { phSem = Number(b.dataset.v); render(); }
    else if (a === 'jour') sheetJour(b.dataset.e, b.dataset.d);
    else if (a === 'mmenu') sheetMMenu(id);
    else if (a === 'mmois') { mMois = b.dataset.v; mVoir = false; render(); }
    else if (a === 'mvoir') { mVoir = true; render(); }
    else if (a === 'mpfilt') { mpFilt = b.dataset.v; render(); }
    else if (a === 'rtog') { const k = b.dataset.k; S.setReglage(k, !S.reglages()[k]); render(); }
    else if (a === 'rdelai') { S.setReglage('corrDelai', Number(b.dataset.v)); render(); }
    else if (a === 'anotif') { const k = b.dataset.k; const d = NOTIFS.find(n => n[0] === k); S.setPref('a_' + k, !notifOn(S.prefs(), k, d[3])); render(); }
    else if (a === 'lmv') { const l = b.dataset.l; const L = S.reglages()[l].slice(); const i = Number(b.dataset.i), j = i + Number(b.dataset.d); if (j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; S.setReglage(l, L); render(); }
    else if (a === 'ldel') { const l = b.dataset.l; const L = S.reglages()[l].slice(); if (L.length <= 1) return toast('Garde au moins une ligne', false); L.splice(Number(b.dataset.i), 1); S.setReglage(l, L); render(); }
    else if (a === 'ladd') { const l = b.dataset.l; const inp = document.getElementById('ladd-' + l); const v = (inp.value || '').trim(); if (!v) return toast('Écris d\'abord le nom', false); const L = S.reglages()[l].slice(); if (L.some(x => x.toLowerCase() === v.toLowerCase())) return toast('Déjà dans la liste', false); L.push(v); S.setReglage(l, L); render(); toast('Ajouté'); }
    else if (a === 'export') sheetExport();
    else if (a === 'langue') toast('Seulement en français pour l\'instant', false);
    else if (a === 'verif') { const ok = b.dataset.v === '1'; if (!ok && !(await ask('Refuser cette correction ?', "L'heure d'avant revient et l'employé est prévenu.", 'Refuser', { danger: true }))) return; S.verifier(b.dataset.p, ok); render(); toast(ok ? 'Heure acceptée' : 'Heure refusée'); }
    else if (a === 'pfilt') { pFilt = b.dataset.v; render(); }
    else if (a === 'equipe') sheetEquipe(id);
    else if (a === 'suppr') supprimer(id);
    else if (a === 'selmode') { selC = selC ? null : new Set(); render(); }
    else if (a === 'selc') { if (selC) { selC.has(id) ? selC.delete(id) : selC.add(id); render(); } }
    else if (a === 'selsuppr') supprimerChoisis();
    else if (a === 'fjour') { b.classList.toggle('on'); const r = document.getElementById('f-resume'); if (r) r.innerHTML = resumeAbo(readForm(null)); }
    else if (a === 'fsansfin') { const au = document.getElementById('f-au'); b.classList.remove('on'); b.style.display = 'none'; au.style.display = ''; au.value = au.value || S.iso(S.addDays(new Date(), 90)); }
    else if (a === 'aboarret') { const c = S.chantier(id); sheetArret(S.abonnements().find(x => x.id === c.abonnement_id), c.date); }
    else if (a === 'fsvc' && !document.querySelector('[data-act="fsave"]').dataset.id && (abo({ service: b.dataset.v }) || document.getElementById('f-jours'))) { draft = Object.assign(readForm(null), { id: null, service: b.dataset.v }); if (!abo({ service: b.dataset.v })) delete draft.jours; render(); }
    else if (a === 'fsvc') { document.querySelectorAll('#f-svc .chip:not(.add)').forEach(x => x.classList.toggle('on', x === b)); const r = document.getElementById('f-ckrow'); if (r && (r.innerHTML || !document.querySelector('[data-act="fsave"]').dataset.id)) r.innerHTML = ckRow(svc(b.dataset.v), true); }
    else if (a === 'fqui') { b.classList.toggle('on'); b.innerHTML = (b.classList.contains('on') ? I.check : '') + esc(S.employe(b.dataset.v).prenom); const r = document.getElementById('f-resume'); if (r) r.innerHTML = resumeAbo(readForm(null)); }
    else if (a === 'ftg') { const s = document.getElementById('f-ck'); if (s) s.classList.toggle('on'); }
    else if (a === 'fsave') saveForm(id);
    else if (a === 'fservices') { draft = readForm(id || null); draft.id = id || null; location.hash = '#/services'; }
    else if (a === 'fcancel') { const v = readForm(id); const c = id ? S.chantier(id) : null; const sale = c ? (v.adresse !== c.adresse || v.date !== c.date || v.heure_debut !== hhmm(c.heure_debut) || v.heure_fin !== hhmm(c.heure_fin)) : (v.adresse || v.a_ne_pas_faire.length || v.consignes || v.equipe.length);
      if (sale && !(await ask('Quitter sans enregistrer ?', 'Ce que tu as écrit sera perdu.', 'Quitter', { non: 'Continuer', danger: true }))) return; draft = null; retour(id ? '#/c/' + id : '#/'); }
    else if (a === 'statut') changerStatut(id, b.dataset.v);
    else if (a === 'share') { const url = location.origin + location.pathname; const txt = S.prefs().invite || TXT_INVITE;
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
    else if (a === 'phmois') { phMois = b.dataset.v; render(); }
  });
  document.addEventListener('submit', async e => {
    if (e.target.id === 'ins') {
      e.preventDefault(); const f = e.target; const b = f.querySelector('button'); b.disabled = true; b.textContent = 'Envoi…';
      try { await S.inscrire(f.querySelector('#ip').value.trim(), f.querySelector('#ie').value.trim(), f.querySelector('#iw').value, f.querySelector('#it').value.trim()); location.hash = '#/'; render(); }
      catch (err) { $app.innerHTML = vInscription(navigator.onLine ? err.message : 'Pas de réseau. Réessaie quand tu as du réseau.'); }
      return;
    }
    if (e.target.id === 'oub') {
      e.preventDefault(); const b = e.target.querySelector('button[type=submit]'); mailOublie = e.target.querySelector('#oe').value.trim(); b.disabled = true; b.textContent = 'Envoi…';
      try { await S.motDePasseOublie(mailOublie); renvoiA = Date.now() + 60000; location.hash = '#/envoye'; render(); }
      catch (err) { $app.innerHTML = vOublie(navigator.onLine ? err.message : 'Pas de réseau. Réessaie quand tu as du réseau.'); }
      return;
    }
    if (e.target.id === 'nmdp') {
      e.preventDefault(); const a1 = e.target.querySelector('#n1').value, a2 = e.target.querySelector('#n2').value;
      if (a1.length < 8) return toast('8 caractères minimum', false); if (a1 !== a2) return toast('Les deux mots de passe ne sont pas identiques', false);
      const b = e.target.querySelector('button[type=submit]'); b.disabled = true; b.textContent = 'Enregistrement…';
      try { await S.nouveauMotDePasse(a1); location.hash = '#/'; render(); toast('Mot de passe changé'); }
      catch (err) { $app.innerHTML = S.recuperation() && S.recuperation().err ? vNouveauMdp() : vNouveauMdp(navigator.onLine ? err.message : 'Pas de réseau. Réessaie quand tu as du réseau.'); }
      return;
    }
    if (e.target.id !== 'lg') return; e.preventDefault();
    const b = e.target.querySelector('button[type=submit]'); b.disabled = true; b.textContent = 'Connexion…';
    try { await S.login(e.target.querySelector('#le').value.trim(), e.target.querySelector('#lp').value); location.hash = '#/'; render(); }
    catch (err) { $app.innerHTML = vLogin(/invalid/i.test(err.message) ? 'E-mail ou mot de passe incorrect.' : (navigator.onLine ? err.message : 'Pas de réseau. Réessaie quand tu as du réseau.')); }
  });
  document.addEventListener('input', e => { if (!document.getElementById('nmdp')) return; const a1 = document.getElementById('n1').value, a2 = document.getElementById('n2').value;
    document.getElementById('r1').classList.toggle('ok', a1.length >= 8); document.getElementById('r2').classList.toggle('ok', a1.length >= 8 && a1 === a2); });
  document.addEventListener('change', e => { const i = e.target;
    if (/^f-(du|au)$/.test(i.id)) { const r = document.getElementById('f-resume'); if (r) r.innerHTML = resumeAbo(readForm(null)); }
    if (i.dataset && i.dataset.set) { const [k, f] = i.dataset.set.split(':'); const v = i.value.trim();
      if (k === 'pref') S.setPref(f, v || null);
      else if (k === 'reg') { if (!v) return toast('Ce champ ne peut pas être vide', false); S.setReglage(f, v); }
      else if (k === 'moi') { if (f === 'prenom' && !v) return toast('Écris ton prénom', false); S.majEmploye(S.moi().id, f === 'prenom' ? { prenom: v, initiales: ini(v) } : { [f]: v || null }); }
      toast('Enregistré'); return; } if (i.dataset && i.dataset.act === 'shoot' && i.files[0]) shoot(i.dataset.id, i.files[0]).catch(() => toast('La photo n\'a pas pu être gardée', false)); });

  if (S.mode === 'demo') { const d = document.createElement('div'); d.className = 'demo'; d.textContent = 'DÉMO · CLIENTS FICTIFS'; document.body.appendChild(d); }
  // mise à jour toute seule : dès qu'une nouvelle version est en ligne, l'app se recharge
  try {
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      const had = !!navigator.serviceWorker.controller; let fait = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !fait && !document.querySelector('.sheet')) { fait = true; location.reload(); } });
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => { document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); }); }).catch(() => {});
    }
  } catch (e) {}
  render(); setTimeout(genAuto, 1500);
})();
