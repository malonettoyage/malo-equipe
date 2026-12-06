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

// Données de l'app. Ici : MODE DÉMO, clients fictifs gardés sur le téléphone.
// Plus tard, la même interface sera branchée sur Supabase (Zurich).
// Aucune donnée de prix, facture, acompte, IBAN ou salaire n'existe ici.
(function () {
  const KEY = 'malo-equipe-demo-v1';
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const uid = () => Math.random().toString(36).slice(2, 10);

  function seed() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const D = n => iso(addDays(today, n)); // démo : chantiers placés à partir d'aujourd'hui
    const T = iso(today);
    const tomorrow = iso(addDays(today, 1));
    const employes = [
      { id: 'u-luca', prenom: 'Luca', initiales: 'L', role: 'equipe' },
      { id: 'u-marco', prenom: 'Marco', initiales: 'M', role: 'equipe' },
    ];
    const c = (o) => Object.assign({ id: 'c-' + uid(), a_ne_pas_faire: [], options: [], extreme_urgent: false, annule: false, equipe: ['u-luca'] }, o);
    const chantiers = [
      c({ service: 'fin_de_bail', titre: '3,5 pièces', adresse: 'Rue de la Gare 12', npa_ville: '1530 Payerne', precision_adresse: '2e étage, porte gauche',
          date: T, heure_debut: '08:00', heure_fin: '16:00', equipe: ['u-luca', 'u-marco'],
          a_ne_pas_faire: ['Ne pas toucher au parquet du salon', "Pas d'acide dans la salle de bain"],
          acces: 'Clé chez la concierge, rez-de-chaussée', contact_nom: 'Mme Exemple', contact_tel: '+41000000000',
          options: ['Cuisine avec four et frigo', 'Vitres et stores', 'Balcon'] }),
      c({ service: 'vitres', titre: '14 fenêtres', adresse: 'Av. Général-Guisan 3', npa_ville: '1530 Payerne',
          date: T, heure_debut: '16:30', heure_fin: '18:00', extreme_urgent: true, contact_nom: 'M. Démo', contact_tel: '+41000000000' }),
      c({ service: 'fin_de_chantier', titre: 'Bâtiment neuf', adresse: 'Zone Ind. 5', npa_ville: '1530 Payerne',
          date: tomorrow, heure_debut: '07:30', heure_fin: '15:00', equipe: ['u-luca', 'u-marco'] }),
      c({ service: 'entretien', titre: 'Bureaux', adresse: 'Rue du Marché 8', npa_ville: '1530 Payerne', repetition: 'chaque semaine',
          date: D(4), heure_debut: '07:00', heure_fin: '09:00' }),
      c({ service: 'fin_de_bail', titre: '4,5 pièces', adresse: 'Ch. des Vignes 4', npa_ville: '1564 Domdidier',
          date: D(4), heure_debut: '10:00', heure_fin: '17:00', deplace_depuis: D(3), equipe: ['u-luca', 'u-marco'],
          a_ne_pas_faire: ['Ne pas nettoyer la cave (faite par le client)'] }),
      c({ service: 'debarras', titre: 'Grenier', adresse: 'Route de Corcelles 20', npa_ville: '1530 Payerne',
          date: D(5), heure_debut: '13:00', heure_fin: '17:00' }),
    ];
    const pieces = {
      'Cuisine': ['Four intérieur et plaques', 'Frigo et congélateur', 'Hotte et filtre'],
      'Salle de bain': [['Joints silicone', 'Souvent oublié'], 'Calcaire robinets et paroi', 'Miroir et armoire de toilette', 'Grille de ventilation'],
      'Salon': ['Fenêtres et cadres', 'Stores', 'Plinthes', 'Prises et interrupteurs'],
    };
    const checklist = [];
    let ordre = 0;
    for (const [piece, pts] of Object.entries(pieces)) {
      for (const p of pts) {
        const [libelle, aide] = Array.isArray(p) ? p : [p, null];
        checklist.push({ id: 'k-' + uid(), chantier_id: chantiers[0].id, piece, ordre: ordre++, libelle, aide, etat: 'a_faire', par: null });
      }
    }
    return { moi: 'u-luca', employes, chantiers, checklist, pointages: [], photos: [], notes: [],
             lu: [], prefs: { nouveau: true, change: true, veille: true, note: false }, cree: Date.now() };
  }

  let db = null;
  function load() {
    try { db = JSON.parse(MaloLS.getItem(KEY)); } catch (e) { db = null; }
    if (!db) { db = seed(); save(); }
  }
  function save() { MaloLS.setItem(KEY, JSON.stringify(db)); }

  // Photos : stockées dans IndexedDB (trop lourdes pour localStorage)
  const P = window.MaloIDB('malo-equipe-photos');
  const idbPut = P.put, idbGet = P.get, idbClear = P.clear;

  load();

  // Démo de l'espace patron : ouvrir l'app avec ?demo&patron
  const PATRON = /[?&]patron\b/.test(location.search);
  if (PATRON && !db.patronDemo) {
    const T = iso(new Date()); const h = (H, M) => { const d = new Date(); d.setHours(H, M, 0, 0); return d.getTime(); };
    db.employes.forEach(e => { e.statut = 'actif'; e.actif = true; e.email = e.id.slice(2) + '@exemple.ch'; });
    db.employes.push({ id: 'u-patron', prenom: 'Reger', initiales: 'R', role: 'patron', statut: 'actif', actif: true, email: 'patron@exemple.ch' },
                     { id: 'u-nina', prenom: 'Nina', initiales: 'N', role: 'equipe', statut: 'attente', actif: false, email: 'nina@exemple.ch' });
    const c0 = db.chantiers.find(c => c.date === T);
    if (c0) {
      db.pointages.push({ id: 'p-' + uid(), chantier_id: c0.id, employe_id: 'u-luca', debut: h(8, 2), fin: null, corrige: false },
                        { id: 'p-' + uid(), chantier_id: c0.id, employe_id: 'u-marco', debut: h(7, 45), fin: null, corrige: true, raison_correction: "Oublié d'appuyer", debut_avant: h(9, 10), fin_avant: null });
      const ks = db.checklist.filter(k => k.chantier_id === c0.id);
      ks.slice(0, 5).forEach(k => { k.etat = 'fait'; k.par = 'u-luca'; });
      if (ks[5]) { ks[5].etat = 'souci'; ks[5].par = 'u-marco'; }
      if (ks[6]) { ks[6].etat = 'pas_concerne'; ks[6].par = 'u-luca'; }
      db.notes.push({ id: 'n-' + uid(), chantier_id: c0.id, employe_id: 'u-marco', texte: 'Tache sur la moquette de la chambre, ne part pas.', ecrite_le: h(9, 30) });
    }
    db.patronDemo = true; save();
  }

  window.Store = {
    mode: 'demo',
    iso, addDays,
    moi() { return db.employes.find(e => e.id === (PATRON ? 'u-patron' : db.moi)); },
    estPatron() { return PATRON; },
    membres() { return db.employes; },
    tousChantiers() { return db.chantiers.filter(c => !c.annule).sort((a, b) => (a.date + a.heure_debut).localeCompare(b.date + b.heure_debut)); },
    tousPointages(cid) { return db.pointages.filter(p => !cid || p.chantier_id === cid); },
    setStatut(id, statut) { const m = db.employes.find(e => e.id === id); if (m) { m.statut = statut; m.actif = statut === 'actif'; save(); } },
    attente() { return 0; }, synchro() { return Date.now(); },
    employe(id) { return db.employes.find(e => e.id === id); },
    chantiers() { return db.chantiers.filter(c => !c.annule && c.equipe.includes(db.moi)).sort((a, b) => (a.date + a.heure_debut).localeCompare(b.date + b.heure_debut)); },
    chantier(id) { return db.chantiers.find(c => c.id === id); },
    checklist(cid) { return db.checklist.filter(k => k.chantier_id === cid).sort((a, b) => a.ordre - b.ordre); },
    setPoint(id, etat) { const k = db.checklist.find(x => x.id === id); k.etat = etat; k.par = etat === 'a_faire' ? null : db.moi; k.le = Date.now(); save(); },
    pointages(cid) { return db.pointages.filter(p => p.employe_id === db.moi && (!cid || p.chantier_id === cid)); },
    pointageOuvert() { return db.pointages.find(p => p.employe_id === db.moi && !p.fin); },
    commencer(cid) { if (this.pointageOuvert()) return; db.pointages.push({ id: 'p-' + uid(), chantier_id: cid, employe_id: db.moi, debut: Date.now(), fin: null, corrige: false }); save(); },
    terminer() { const p = this.pointageOuvert(); if (p) { p.fin = Date.now(); save(); } },
    corriger(id, debut, fin, raison) {
      const p = db.pointages.find(x => x.id === id);
      if (!p.corrige) { p.debut_avant = p.debut; p.fin_avant = p.fin; }
      p.debut = debut; p.fin = fin; p.corrige = true; p.raison_correction = raison; save();
    },
    photos(cid) { return db.photos.filter(p => p.chantier_id === cid).sort((a, b) => b.prise_le - a.prise_le); },
    async ajouterPhoto(cid, type, piece, blob) {
      const id = 'f-' + uid();
      await idbPut(id, blob);
      db.photos.push({ id, chantier_id: cid, employe_id: db.moi, type, piece, prise_le: Date.now(), envoye: false }); save();
      return id;
    },
    photoBlob: idbGet,
    notes(cid) { return db.notes.filter(n => n.chantier_id === cid).sort((a, b) => b.ecrite_le - a.ecrite_le); },
    ajouterNote(cid, texte) { db.notes.push({ id: 'n-' + uid(), chantier_id: cid, employe_id: db.moi, texte, ecrite_le: Date.now() }); save(); },
    enregistrerChantier(c, equipe, cklist) {
      const id = c.id || 'c-' + uid(); const old = db.chantiers.find(x => x.id === id);
      const data = Object.assign({}, c, { id, extreme_urgent: !!c.extreme_urgent, a_ne_pas_faire: c.a_ne_pas_faire || [] });
      if (old) Object.assign(old, data); else db.chantiers.push(Object.assign({ options: [], annule: false, equipe: [] }, data));
      if (equipe) this.setEquipe(id, equipe);
      if (cklist && cklist.length && !this.checklist(id).length) cklist.forEach((k, i) => db.checklist.push({ id: 'k-' + uid(), chantier_id: id, piece: k.piece, ordre: i + 1, libelle: k.libelle, aide: k.aide || null, etat: 'a_faire', par: null }));
      save(); return id;
    },
    setEquipe(cid, ids) { const c = db.chantiers.find(x => x.id === cid); if (c) c.equipe = ids.slice(); save(); },
    supprimerChantier(cid) {
      db.chantiers = db.chantiers.filter(x => x.id !== cid);
      ['checklist', 'pointages', 'photos', 'notes'].forEach(k => { db[k] = db[k].filter(x => x.chantier_id !== cid); }); save();
    },
    prefs() { return db.prefs; },
    setPref(k, v) { db.prefs[k] = v; save(); },
    notifications() {
      const cs = this.chantiers(); const out = [];
      const dep = cs.find(c => c.deplace_depuis);
      if (dep) out.push({ id: 'n1', type: 'deplace', c: dep, t: db.cree + 1000 });
      const urg = cs.find(c => c.extreme_urgent);
      if (urg) out.push({ id: 'n2', type: 'nouveau', c: urg, t: db.cree });
      return out.map(n => Object.assign(n, { lu: db.lu.includes(n.id) }));
    },
    toutLu() { db.lu = this.notifications().map(n => n.id); save(); },
    async reset() { MaloLS.removeItem(KEY); await idbClear(); load(); },
  };
})();
