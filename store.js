// Stockage du téléphone. Certains navigateurs le bloquent (cookies bloqués, navigation privée) :
// dans ce cas l'app marche quand même, en gardant tout en mémoire tant que la page est ouverte.
window.MaloLS = (function () {
  try { const k = '__malo_test'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return localStorage; }
  catch (e) {
    window.MALO_SANS_STOCKAGE = true; const m = {};
    return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
  }
})();
// Photos (IndexedDB), avec la même roue de secours en mémoire.
window.MaloIDB = function (nom) {
  const mem = new Map(); let base = null;
  const open = () => base || (base = new Promise((ok, ko) => {
    try { const r = indexedDB.open(nom, 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }
    catch (e) { ko(e); }
  }).catch(() => null));
  const tx = (mode, fn) => open().then(d => d ? new Promise((ok, ko) => { const t = d.transaction('p', mode); const r = fn(t.objectStore('p')); t.oncomplete = () => ok(r && r.result); t.onerror = () => ko(t.error); }) : undefined);
  return {
    put: (k, v) => { mem.set(k, v); return tx('readwrite', s => s.put(v, k)).catch(() => {}); },
    get: k => mem.has(k) ? Promise.resolve(mem.get(k)) : tx('readonly', s => s.get(k)).catch(() => undefined),
    clear: () => { mem.clear(); return tx('readwrite', s => s.clear()).catch(() => {}); },
  };
};

// Services de départ (les mêmes que dans 5-nouveau-design.sql). Sans prix.
(function () {
  const ck = (rows) => rows.map(([piece, libelle, aide]) => ({ piece, libelle, aide: aide || null }));
  window.MALO_SERVICES_DEFAUT = [
    { id: 'fin_de_bail', nom: 'Fin de bail', couleur: '#4E9F57', ordre: 1, urgence: false, repetition: null, actif: true,
      checklist: ck([['Cuisine', 'Four intérieur et plaques'], ['Cuisine', 'Frigo et congélateur'], ['Cuisine', 'Hotte et filtre'],
        ['Salle de bain', 'Joints silicone', 'Souvent oublié'], ['Salle de bain', 'Calcaire robinets et paroi'], ['Salle de bain', 'Miroir et armoire de toilette'], ['Salle de bain', 'Grille de ventilation'],
        ['Salon', 'Fenêtres et cadres'], ['Salon', 'Stores'], ['Salon', 'Plinthes'], ['Salon', 'Prises et interrupteurs']]) },
    { id: 'fin_de_chantier', nom: 'Fin de chantier', couleur: '#E9A13B', ordre: 2, urgence: false, repetition: null, actif: true,
      checklist: ck([['Partout', 'Poussière de chantier aspirée'], ['Partout', 'Sols lavés'], ['Partout', 'Vitres et cadres'], ['Partout', 'Restes de peinture et de colle'],
        ['Cuisine', 'Meubles intérieur et extérieur'], ['Salle de bain', 'Sanitaires et carrelage'], ['Partout', 'Prises, interrupteurs, radiateurs'], ['Partout', 'Déchets sortis']]) },
    { id: 'vitres', nom: 'Vitres', couleur: '#4AA3E0', ordre: 3, urgence: false, repetition: null, actif: true, checklist: [] },
    { id: 'entretien', nom: 'Entretien (abonnement)', couleur: '#8B5CF0', ordre: 4, urgence: false, repetition: 'chaque semaine', actif: true,
      checklist: ck([['Partout', 'Poussière des surfaces'], ['Partout', 'Sols aspirés et lavés'], ['Cuisine', 'Cuisine et évier'], ['Salle de bain', 'Sanitaires'], ['Partout', 'Poubelles vidées'], ['Partout', 'Miroirs et vitres intérieures']]) },
    { id: 'urgence', nom: 'Extrême', couleur: '#8D4466', ordre: 5, urgence: true, repetition: null, actif: true, checklist: [] },
  ];
  // réglages de l'admin partagés avec l'équipe (SQL 7)
  // Cocher un point. Plusieurs personnes peuvent cocher le même (k.par, puis k.aussi) ; chacun n'enlève que son prénom.
  // La même règle est dans le SQL 14, sur le serveur.
  window.MALO_COCHER = (k, moi, veut) => {
    const sans = (k.aussi || []).filter(x => x !== moi);
    if (k.etat !== 'a_faire' && k.par && k.par !== moi) { if (k.etat === 'fait') k.aussi = veut === 'fait' ? sans.concat([moi]) : veut === 'a_faire' ? sans : k.aussi; return; }
    if (veut === 'a_faire' && sans.length) { k.etat = 'fait'; k.par = sans[0]; k.aussi = sans.slice(1); k.le = null; return; } // un collègue l'a coché aussi : le point reste fait
    k.etat = veut; k.par = veut === 'a_faire' ? null : moi; k.aussi = sans; k.le = Date.now();
  };
  window.MALO_REGLAGES_DEFAUT = { entreprise: 'Malo Nettoyage', pieces: ['Cuisine', 'Salle de bain', 'Salon', 'Chambre', 'Entrée', 'WC'], corrPeut: true, corrValide: true, corrDelai: 7, raisons: ['Oublié de commencer', 'Oublié de terminer', 'Plus de réseau', 'Autre'], rappel: '19:00', rappelOn: false };
  // anciens services encore possibles sur de vieux chantiers
  window.MALO_SERVICES_ANCIENS = { debarras: { id: 'debarras', nom: 'Débarras', couleur: '#8A6A3A', checklist: [], urgence: false, actif: false } };
})();

// Données de l'app. Ici : MODE DÉMO, clients fictifs gardés sur le téléphone.
// Aucune donnée de prix, facture, acompte, IBAN ou salaire n'existe ici.
(function () {
  const KEY = 'malo-equipe-demo-v2';
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const uid = () => Math.random().toString(36).slice(2, 10);
  const PATRON = /[?&]patron\b/.test(location.search);

  function seed() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const D = n => iso(addDays(today, n));
    const T = D(0);
    const at = (n, h, m) => { const d = addDays(today, n); d.setHours(h, m, 0, 0); return d.getTime(); };
    const hhmm = ms => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
    // Les chantiers du jour commencent un peu après l'heure d'ouverture de la démo (le matin)
    const now = new Date(); let s1 = '08:00', e1 = '12:00', s2 = '13:30', e2 = '15:30', s3 = '16:00', e3 = '17:30';
    if (now.getHours() < 11) {
      const b = Math.ceil((Date.now() + 20 * 60000) / 300000) * 300000;
      [s1, e1, s2, e2, s3, e3] = [0, 240, 330, 450, 480, 570].map(m => hhmm(b + m * 60000));
    }
    const employes = [
      { id: 'u-luca', prenom: 'Luca', role: 'equipe', statut: 'actif', actif: true, email: 'luca@exemple.ch', telephone: '+41000000001', cree_le: '2026-10-06' },
      { id: 'u-sara', prenom: 'Sara', role: 'equipe', statut: 'actif', actif: true, email: 'sara@exemple.ch', telephone: '+41000000002', cree_le: '2026-10-13' },
      { id: 'u-ana', prenom: 'Ana', role: 'equipe', statut: 'actif', actif: true, email: 'ana@exemple.ch', telephone: '+41000000003', cree_le: '2026-11-03' },
      { id: 'u-marco', prenom: 'Marco', role: 'equipe', statut: 'attente', actif: false, email: 'marco@exemple.ch', telephone: null, cree_le: D(0) },
      { id: 'u-patron', prenom: 'Reger', role: 'patron', statut: 'actif', actif: true, email: 'patron@exemple.ch', telephone: null, cree_le: '2026-09-01' },
    ];
    const c = (o) => Object.assign({ id: 'c-' + uid(), titre: '', a_ne_pas_faire: [], options: [], extreme_urgent: false, annule: false, equipe: ['u-luca'], npa_ville: '1530 Payerne', consignes: null, consignes_le: null, code_porte: null }, o);
    const c1 = c({ service: 'fin_de_bail', adresse: 'Rue de Lausanne 12', precision_adresse: '2e étage, porte gauche', date: T, heure_debut: s1, heure_fin: e1, equipe: ['u-luca', 'u-sara'],
      a_ne_pas_faire: ["Pas d'eau de Javel sur le parquet", 'Ne pas déplacer les meubles du salon'],
      consignes: 'Les clés sont chez la concierge, au rez.\nRends-les avant midi.', consignes_le: at(-1, 18, 20), code_porte: '4512 B', contact_nom: 'Mme Exemple', contact_tel: '+41000000000' });
    const c2 = c({ service: 'vitres', adresse: 'Grand-Rue 5', date: T, heure_debut: s2, heure_fin: e2, deplace_depuis: D(-1) });
    const c3 = c({ service: 'entretien', adresse: 'Av. Général-Guisan 30', date: T, heure_debut: s3, heure_fin: e3, repetition: 'chaque semaine' });
    const c4 = c({ service: 'vitres', adresse: 'Place de la Concorde 2', date: T, heure_debut: '09:00', heure_fin: '11:00', equipe: ['u-ana'] });
    const f1 = c({ service: 'fin_de_chantier', adresse: 'Zone Industrielle 5', date: D(1), heure_debut: '07:30', heure_fin: '15:00', equipe: ['u-luca', 'u-sara'] });
    const f2 = c({ service: 'entretien', adresse: 'Rue du Marché 8', date: D(3), heure_debut: '07:00', heure_fin: '09:00', repetition: 'chaque semaine' });
    const f3 = c({ service: 'urgence', extreme_urgent: true, adresse: 'Ch. des Vignes 4', npa_ville: '1564 Domdidier', date: D(5), heure_debut: '10:00', heure_fin: '14:00', equipe: ['u-luca', 'u-ana'] });
    const p1 = c({ service: 'fin_de_bail', adresse: 'Rue de la Gare 3', date: D(-1), heure_debut: '08:00', heure_fin: '11:30' });
    const p2 = c({ service: 'vitres', adresse: 'Place du Marché 8', date: D(-2), heure_debut: '13:30', heure_fin: '15:30', equipe: ['u-luca', 'u-sara'] });
    const p3 = c({ service: 'entretien', adresse: 'Av. Général-Guisan 30', date: D(-3), heure_debut: '16:00', heure_fin: '17:30', repetition: 'chaque semaine' });
    const p4 = c({ service: 'urgence', extreme_urgent: true, adresse: 'Chemin des Rosiers 4', date: D(-8), heure_debut: '08:00', heure_fin: '12:00', equipe: ['u-luca', 'u-sara'] });
    const chantiers = [c1, c2, c3, c4, f1, f2, f3, p1, p2, p3, p4];
    const services = JSON.parse(JSON.stringify(window.MALO_SERVICES_DEFAUT));
    const checklist = [];
    const addCk = (ch) => services.find(s => s.id === ch.service).checklist.forEach((k, i) => checklist.push({ id: 'k-' + uid(), chantier_id: ch.id, piece: k.piece, ordre: i + 1, libelle: k.libelle, aide: k.aide, etat: 'a_faire', par: null }));
    [c1, f1, f2, p1, p3].forEach(addCk);
    const ks = checklist.filter(k => k.chantier_id === c1.id);
    [0, 1, 2, 3, 7].forEach(i => { ks[i].etat = 'fait'; ks[i].par = 'u-luca'; });
    ks[4].etat = 'fait'; ks[4].par = 'u-sara';
    ks[6].etat = 'souci'; ks[6].par = 'u-sara';
    checklist.filter(k => k.chantier_id === p1.id || k.chantier_id === p3.id).forEach(k => { k.etat = 'fait'; k.par = 'u-luca'; });
    const pt = (ch, e, d, f, x) => Object.assign({ id: 'p-' + uid(), chantier_id: ch.id, employe_id: e, debut: d, fin: f, corrige: false, verif: null }, x || {});
    const pointages = [
      pt(p1, 'u-luca', at(-1, 7, 58), at(-1, 11, 43), { recu: false, recu_le: at(-1, 11, 44) }),
      pt(p2, 'u-luca', at(-2, 13, 30), at(-2, 15, 40), { corrige: true, raison_correction: 'Oublié de terminer', debut_avant: at(-2, 13, 30), fin_avant: null, verif: 'acceptee', paye_le: D(-1), paye_note_le: at(-1, 18, 0) }),
      pt(p2, 'u-sara', at(-2, 13, 35), at(-2, 15, 40), { corrige: true, raison_correction: 'Oublié de terminer', debut_avant: at(-2, 13, 35), fin_avant: null, verif: 'a_verifier' }),
      pt(p3, 'u-luca', at(-3, 16, 0), at(-3, 17, 30), { paye_le: D(-2), paye_note_le: at(-2, 9, 0), recu: true, recu_le: at(-2, 12, 0) }),
      pt(p4, 'u-luca', at(-8, 8, 0), at(-8, 12, 0), { paye_le: D(-6), paye_note_le: at(-6, 9, 0), recu: false, recu_le: at(-4, 18, 0) }),
      pt(p4, 'u-sara', at(-8, 8, 0), at(-8, 12, 10)),
      pt(c4, 'u-ana', Date.now() - 70 * 60000, null),
    ];
    const n1 = { id: 'n-' + uid(), chantier_id: c1.id, employe_id: 'u-sara', texte: "Grille de ventilation cassée, déjà comme ça à l'arrivée.", categorie: 'casse', piece: 'Salle de bain', checklist_id: ks[6].id, ecrite_le: Date.now() - 40 * 60000 };
    const notes = [n1, { id: 'n-' + uid(), chantier_id: p1.id, employe_id: 'u-luca', texte: 'Clés rendues à la concierge.', ecrite_le: at(-1, 11, 45) }];
    const photos = [];
    const ph = (ch, e, type, piece, t, note) => photos.push({ id: 'f-' + uid(), chantier_id: ch.id, employe_id: e, type, piece, prise_le: t, envoye: true, note_id: note || null });
    ph(c1, 'u-sara', 'probleme', 'Salle de bain', Date.now() - 41 * 60000, n1.id);
    for (let i = 0; i < 6; i++) ph(p1, 'u-luca', i < 3 ? 'avant' : 'apres', ['Cuisine', 'Salle de bain', 'Salon'][i % 3], at(-1, 8 + i, 5));
    ph(p2, 'u-luca', 'apres', 'Salon', at(-2, 15, 30));
    return { moi: PATRON ? 'u-patron' : 'u-luca', employes, services, chantiers, checklist, pointages, photos, notes,
      lu: [], prefs: { nouveau: true, change: true, veille: true, note: false }, cree: Date.now() };
  }

  let db = null;
  function load() {
    try { db = JSON.parse(MaloLS.getItem(KEY)); } catch (e) { db = null; }
    if (!db) { db = seed(); save(); }
    db.moi = PATRON ? 'u-patron' : 'u-luca';
  }
  function save() { MaloLS.setItem(KEY, JSON.stringify(db)); }

  const P = window.MaloIDB('malo-equipe-photos');
  const idbPut = P.put, idbGet = P.get, idbClear = P.clear;
  load();
  const tri = (a, b) => (a.date + a.heure_debut).localeCompare(b.date + b.heure_debut);

  window.Store = {
    mode: 'demo',
    iso, addDays,
    maintenant: () => Date.now(),
    moi() { return db.employes.find(e => e.id === db.moi); },
    estPatron() { return PATRON; },
    membres() { return db.employes; },
    services() { return db.services.filter(s => s.actif).sort((a, b) => a.ordre - b.ordre); },
    service(id) { return db.services.find(s => s.id === id) || window.MALO_SERVICES_ANCIENS[id] || { id, nom: id, couleur: '#5A5F5B', checklist: [], urgence: false }; },
    enregistrerService(s) {
      const old = db.services.find(x => x.id === s.id);
      if (old) Object.assign(old, s); else db.services.push(Object.assign({ ordre: db.services.length + 1, checklist: [], urgence: false, repetition: null, actif: true }, s));
      save();
    },
    tousChantiers() { return db.chantiers.filter(c => !c.annule).sort(tri); },
    tousPointages(cid) { return db.pointages.filter(p => !cid || p.chantier_id === cid); },
    setStatut(id, statut) { const m = db.employes.find(e => e.id === id); if (m) { m.statut = statut; m.actif = statut === 'actif'; save(); } },
    attente() { return 0; }, synchro() { return Date.now(); },
    employe(id) { return db.employes.find(e => e.id === id) || { id, prenom: '?' }; },
    chantiers() { return PATRON ? this.tousChantiers() : db.chantiers.filter(c => !c.annule && c.equipe.includes(db.moi)).sort(tri); },
    chantier(id) { return db.chantiers.find(c => c.id === id); },
    checklist(cid) { return db.checklist.filter(k => k.chantier_id === cid).sort((a, b) => a.ordre - b.ordre); },
    setPoint(id, etat) { const k = db.checklist.find(x => x.id === id); window.MALO_COCHER(k, db.moi, etat); save(); },
    pointages(cid) { return db.pointages.filter(p => p.employe_id === db.moi && (!cid || p.chantier_id === cid)); },
    pointageOuvert() { return db.pointages.find(p => p.employe_id === db.moi && !p.fin); },
    commencer(cid) { if (this.pointageOuvert()) return; db.pointages.push({ id: 'p-' + uid(), chantier_id: cid, employe_id: db.moi, debut: Date.now(), fin: null, corrige: false, verif: null }); save(); },
    terminer() { const p = this.pointageOuvert(); if (p) { p.fin = Date.now(); save(); } },
    setRecu(id, v) { const p = db.pointages.find(x => x.id === id); if (p) { p.recu = v; p.recu_le = Math.max(Date.now(), (p.paye_note_le || 0) + 1000); save(); } },
    corriger(id, debut, fin, raison) {
      const p = db.pointages.find(x => x.id === id);
      if (!p.corrige) { p.debut_avant = p.debut; p.fin_avant = p.fin; }
      p.debut = debut; p.fin = fin; p.corrige = true; p.raison_correction = raison; p.verif = this.reglages().corrValide ? 'a_verifier' : 'acceptee'; save();
    },
    ajouterPointage(cid, debut, fin, raison, emp) { db.pointages.push({ id: 'p-' + uid(), chantier_id: cid, employe_id: emp || db.moi, debut, fin, corrige: true, raison_correction: raison, debut_avant: null, fin_avant: null, verif: emp || !this.reglages().corrValide ? 'acceptee' : 'a_verifier' }); save(); },
    abonnements() { return db.abonnements || []; },
    enregistrerAbonnement(a) { db.abonnements = (db.abonnements || []).filter(x => x.id !== a.id).concat([a]); save(); },
    nouvelId() { return 'a-' + uid(); },
    async motDePasseOublie() {}, recuperation() { return null }, async nouveauMotDePasse() {},
    reglages() { return Object.assign({}, window.MALO_REGLAGES_DEFAUT, db.reglages || {}); },
    setReglage(k, v) { db.reglages = Object.assign({}, db.reglages || {}, { [k]: v }); save(); },
    verifier(id, ok) {
      const p = db.pointages.find(x => x.id === id); if (!p) return;
      if (ok) p.verif = 'acceptee';
      else { p.debut = p.debut_avant || p.debut; p.fin = p.fin_avant || p.fin; p.verif = 'refusee'; }
      save();
    },
    photos(cid) { return db.photos.filter(p => p.chantier_id === cid).sort((a, b) => b.prise_le - a.prise_le); },
    async ajouterPhoto(cid, type, piece, blob, noteId) {
      const id = 'f-' + uid();
      await idbPut(id, blob);
      db.photos.push({ id, chantier_id: cid, employe_id: db.moi, type, piece, prise_le: Date.now(), envoye: false, note_id: noteId || null }); save();
      return id;
    },
    photoBlob: idbGet,
    notes(cid) { return db.notes.filter(n => !cid || n.chantier_id === cid).sort((a, b) => b.ecrite_le - a.ecrite_le); },
    ajouterNote(cid, texte, extra) { const n = Object.assign({ id: 'n-' + uid(), chantier_id: cid, employe_id: db.moi, texte, ecrite_le: Date.now() }, extra || {}); db.notes.push(n); save(); return n.id; },
    enregistrerChantier(c, equipe, cklist) {
      const id = c.id || 'c-' + uid(); const old = db.chantiers.find(x => x.id === id);
      const data = Object.assign({}, c, { id, a_ne_pas_faire: c.a_ne_pas_faire || [] });
      if (old && (old.consignes || '') !== (c.consignes || '')) data.consignes_le = Date.now();
      if (!old && c.consignes) data.consignes_le = Date.now();
      if (old && old.date !== c.date && !old.deplace_depuis && old.date >= iso(new Date())) data.deplace_depuis = old.date;
      if (old) Object.assign(old, data); else db.chantiers.push(Object.assign({ options: [], annule: false, equipe: [] }, data));
      if (equipe) this.setEquipe(id, equipe);
      if (cklist && cklist.length && !this.checklist(id).length) cklist.forEach((k, i) => db.checklist.push({ id: 'k-' + uid(), chantier_id: id, piece: k.piece, ordre: i + 1, libelle: k.libelle, aide: k.aide || null, etat: 'a_faire', par: null }));
      save(); return id;
    },
    setEquipe(cid, ids) { const c = db.chantiers.find(x => x.id === cid); if (c) c.equipe = ids.slice(); save(); },
    majEmploye(id, data) { const m = db.employes.find(e => e.id === id); if (m) { Object.assign(m, data); save(); } },
    async supprimerMembre(id) {
      db.employes = db.employes.filter(e => e.id !== id);
      ['pointages', 'photos', 'notes'].forEach(t => { db[t] = db[t].filter(x => x.employe_id !== id); });
      db.chantiers.forEach(c => { if (c.equipe) c.equipe = c.equipe.filter(x => x !== id); });
      db.checklist.forEach(k => { if (k.par === id) k.par = null; }); save();
    },
    supprimerChantier(cid) {
      db.chantiers = db.chantiers.filter(x => x.id !== cid);
      ['checklist', 'pointages', 'photos', 'notes'].forEach(k => { db[k] = db[k].filter(x => x.chantier_id !== cid); }); save();
    },
    prefs() { return db.prefs; },
    setPref(k, v) { db.prefs[k] = v; save(); },
    notifications() {
      const cs = this.chantiers(); const out = [];
      const dep = cs.find(c => c.deplace_depuis && c.date >= iso(new Date()));
      if (dep) out.push({ id: 'n1', type: 'deplace', c: dep, t: db.cree + 1000 });
      const urg = cs.find(c => c.extreme_urgent && c.date >= iso(new Date()));
      if (urg) out.push({ id: 'n2', type: 'nouveau', c: urg, t: db.cree });
      this.pointages().filter(p => p.verif === 'refusee').forEach(p => { const c = this.chantier(p.chantier_id); if (c) out.push({ id: 'r-' + p.id, type: 'refusee', c, p, t: p.debut }); });
      return out.map(n => Object.assign(n, { lu: db.lu.includes(n.id) }));
    },
    toutLu() { db.lu = this.notifications().map(n => n.id); save(); },
    async reset() { MaloLS.removeItem(KEY); await idbClear(); load(); },
  };
})();
