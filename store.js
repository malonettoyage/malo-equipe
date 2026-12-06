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
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db) { db = seed(); save(); }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(db)); }

  // Photos : stockées dans IndexedDB (trop lourdes pour localStorage)
  function idb() {
    return new Promise((ok, ko) => {
      const r = indexedDB.open('malo-equipe-photos', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('p');
      r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
    });
  }
  async function idbPut(k, v) { const d = await idb(); return new Promise((ok, ko) => { const t = d.transaction('p', 'readwrite'); t.objectStore('p').put(v, k); t.oncomplete = ok; t.onerror = () => ko(t.error); }); }
  async function idbGet(k) { const d = await idb(); return new Promise((ok, ko) => { const r = d.transaction('p').objectStore('p').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }); }
  async function idbClear() { const d = await idb(); return new Promise(ok => { const t = d.transaction('p', 'readwrite'); t.objectStore('p').clear(); t.oncomplete = ok; }); }

  load();

  window.Store = {
    mode: 'demo',
    iso, addDays,
    moi() { return db.employes.find(e => e.id === db.moi); },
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
    async reset() { localStorage.removeItem(KEY); await idbClear(); load(); },
  };
})();
