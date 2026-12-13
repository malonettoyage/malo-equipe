// Données de l'app : MODE SERVEUR (Supabase, Zurich).
// Même interface que le mode démo (store.js). Tout est d'abord gardé sur le téléphone,
// puis envoyé au serveur dès qu'il y a du réseau (file d'attente « outbox »).
// Aucune donnée de prix, facture, acompte, IBAN ou salaire n'est lue ni envoyée.
(function () {
  const CFG = window.MALO_CONFIG || {};
  if (!CFG.supabaseUrl || !CFG.supabaseKey || /[?&]demo\b/.test(location.search)) return; // reste en démo
  const URL0 = CFG.supabaseUrl.replace(/\/+$/, '');
  const KEY = CFG.supabaseKey;
  const LS_AUTH = 'malo-equipe-auth', LS_DATA = 'malo-equipe-cache', LS_OUT = 'malo-equipe-outbox';
  const demo = window.Store; // pour réutiliser iso / addDays
  const ms = v => v ? Date.parse(v) : null;
  const isoT = v => v ? new Date(v).toISOString() : null;
  const uuid = () => crypto.randomUUID();

  let auth = JSON.parse(MaloLS.getItem(LS_AUTH) || 'null');
  let db = JSON.parse(MaloLS.getItem(LS_DATA) || 'null') || { employes: [], services: [], chantiers: [], checklist: [], pointages: [], photos: [], notes: [], lu: [], prefs: { nouveau: true, change: true, veille: true, note: false }, synchro: null };
  let outbox = JSON.parse(MaloLS.getItem(LS_OUT) || '[]');
  if (!db.services) db.services = [];  // cache d'une ancienne version
  const saveAuth = () => MaloLS.setItem(LS_AUTH, JSON.stringify(auth));
  const saveData = () => MaloLS.setItem(LS_DATA, JSON.stringify(db));
  const saveOut = () => MaloLS.setItem(LS_OUT, JSON.stringify(outbox));
  const changed = () => window.dispatchEvent(new Event('store-change'));

  // Messages du serveur (en anglais) traduits en français
  function fr(m, defaut) {
    const t = [
      [/signups? not allowed|signup.*disabled/i, 'Les inscriptions sont fermées pour le moment. Demande au patron.'],
      [/already (registered|exists)/i, 'Cette adresse a déjà un compte. Connecte-toi.'],
      [/invalid login|invalid credentials|invalid grant/i, 'E-mail ou mot de passe incorrect.'],
      [/email not confirmed/i, 'Adresse e-mail pas encore confirmée.'],
      [/password.*(at least|short|characters)|weak password/i, 'Mot de passe trop court (8 caractères minimum).'],
      [/invalid.*email|email.*invalid|unable to validate email/i, 'Adresse e-mail pas valable.'],
      [/rate limit|too many|seconds/i, 'Trop d\'essais d\'un coup. Attends une minute et réessaie.'],
      [/refresh token/i, 'Ta connexion a expiré. Reconnecte-toi.'],
    ];
    for (const [re, txt] of t) if (re.test(m)) return txt;
    return defaut;
  }

  // ---------- connexion ----------
  async function authCall(grant, body) {
    const r = await fetch(`${URL0}/auth/v1/token?grant_type=${grant}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(fr(j.error_description || j.msg || j.message || '', 'Connexion impossible pour le moment. Réessaie plus tard.'));
    auth = { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in - 60) * 1000, user: j.user.id, email: j.user.email };
    saveAuth();
  }
  async function token() {
    if (!auth) throw Object.assign(new Error('déconnecté'), { logout: true });
    if (Date.now() > auth.exp) {
      try { await authCall('refresh_token', { refresh_token: auth.refresh }); }
      catch (e) { if (navigator.onLine) { logoutLocal(); throw Object.assign(e, { logout: true }); } throw e; }
    }
    return auth.access;
  }
  async function api(path, opt = {}) {
    const t = await token();
    const t0 = Date.now();
    const r = await fetch(`${URL0}${path}`, Object.assign({}, opt, { headers: Object.assign({ apikey: KEY, Authorization: `Bearer ${t}` }, opt.headers || {}) }));
    // écart d'horloge du téléphone avec le serveur (si le serveur donne son heure)
    const hd = Date.parse(r.headers.get('date') || ''); if (hd) { const off = hd - (t0 + Date.now()) / 2; ecart = Math.abs(off) > 120000 ? off : 0; }
    if (r.status === 401) { auth.exp = 0; saveAuth(); }
    if (!r.ok) { const txt = await r.text(); throw Object.assign(new Error(txt || r.status), { status: r.status }); }
    const ct = r.headers.get('content-type') || '';
    return ct.includes('json') ? r.json() : r;
  }
  let ecart = 0;
  const now = () => Date.now() + ecart;
  const rest = (path, opt) => api(`/rest/v1/${path}`, opt);
  function logoutLocal() {
    auth = null; MaloLS.removeItem(LS_AUTH); MaloLS.removeItem(LS_DATA); MaloLS.removeItem(LS_OUT);
    db = { employes: [], services: [], chantiers: [], checklist: [], pointages: [], photos: [], notes: [], lu: [], prefs: db.prefs, synchro: null }; outbox = [];
  }

  // ---------- lecture depuis le serveur ----------
  async function pull() {
    const depuis = demo.iso(demo.addDays(new Date(), -70));
    const emp = await rest('employes?select=*&order=prenom');
    const patron = emp.some(e => e.id === auth.user && e.role === 'patron' && e.actif);
    const [sv, ch, ck, pt, ph, nt] = await Promise.all([
      rest('services?select=*&order=ordre').catch(() => null),   // avant le SQL 5 : services de départ
      rest(`chantiers?select=*,affectations(employe_id)&date=gte.${depuis}&order=date,heure_debut`),
      rest('checklist?select=*&order=ordre'),
      rest(patron ? `pointages?select=*&debut=gte.${depuis}` : `pointages?select=*&employe_id=eq.${auth.user}`),
      rest('photos?select=*'),
      rest('notes?select=*'),
    ]);
    // les changements encore en attente gardent la priorité sur ce qui vient du serveur
    const pending = new Set(outbox.map(o => o.id));
    db.employes = emp;
    db.services = sv && sv.length ? sv : window.MALO_SERVICES_DEFAUT;
    db.chantiers = ch.map(c => Object.assign(c, { consignes_le: ms(c.consignes_le), heure_debut: c.heure_debut.slice(0, 5), heure_fin: c.heure_fin.slice(0, 5), equipe: c.affectations.map(a => a.employe_id) }));
    const keep = (local, server) => server.concat(local.filter(x => pending.has(x.id) && !server.some(s => s.id === x.id))).map(s => pending.has(s.id) ? (local.find(l => l.id === s.id) || s) : s);
    db.checklist = keep(db.checklist, ck.map(k => Object.assign(k, { le: ms(k.le) })));
    db.pointages = keep(db.pointages, pt.map(p => Object.assign(p, { debut: ms(p.debut), fin: ms(p.fin), debut_avant: ms(p.debut_avant), fin_avant: ms(p.fin_avant) })));
    db.photos = keep(db.photos, ph.map(p => Object.assign(p, { prise_le: ms(p.prise_le), envoye: true })));
    db.notes = keep(db.notes, nt.map(n => Object.assign(n, { ecrite_le: ms(n.ecrite_le) })));
    db.synchro = Date.now(); saveData();
  }

  // ---------- envoi au serveur ----------
  const JSONH = { 'Content-Type': 'application/json', Prefer: 'return=minimal' };
  async function pushOne(o) {
    if (o.kind === 'checklist') return rest(`checklist?id=eq.${o.id}`, { method: 'PATCH', headers: JSONH, body: JSON.stringify(o.data) });
    if (o.kind === 'pointage') return rest('pointages', { method: 'POST', headers: Object.assign({}, JSONH, { Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify(o.data) });
    if (o.kind === 'employe') return rest(`employes?id=eq.${o.id}`, { method: 'PATCH', headers: JSONH, body: JSON.stringify(o.data) });
    if (o.kind === 'chantier') return rest('chantiers', { method: 'POST', headers: Object.assign({}, JSONH, { Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify(o.data) });
    if (o.kind === 'equipe') {
      await rest(`affectations?chantier_id=eq.${o.id}`, { method: 'DELETE', headers: JSONH });
      if (o.data.length) await rest('affectations', { method: 'POST', headers: JSONH, body: JSON.stringify(o.data.map(e => ({ chantier_id: o.id, employe_id: e }))) });
      return;
    }
    if (o.kind === 'cklist') return rest('checklist', { method: 'POST', headers: Object.assign({}, JSONH, { Prefer: 'resolution=ignore-duplicates,return=minimal' }), body: JSON.stringify(o.data) });
    if (o.kind === 'suppr') {
      if (o.data.length) await api('/storage/v1/object/photos', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: o.data }) }).catch(e => console.warn('Photos non effacées :', e.message));
      return rest(`chantiers?id=eq.${o.id}`, { method: 'DELETE', headers: JSONH });
    }
    if (o.kind === 'service') return rest('services', { method: 'POST', headers: Object.assign({}, JSONH, { Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify(o.data) });
    if (o.kind === 'verif') return rest(`pointages?id=eq.${o.id}`, { method: 'PATCH', headers: JSONH, body: JSON.stringify(o.data) });
    if (o.kind === 'note') return rest('notes', { method: 'POST', headers: JSONH, body: JSON.stringify(o.data) });
    if (o.kind === 'photo') {
      const blob = await idbGet(o.id);
      if (blob) await api(`/storage/v1/object/photos/${o.data.chemin}`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg', 'x-upsert': 'true' }, body: blob });
      await rest('photos', { method: 'POST', headers: Object.assign({}, JSONH, { Prefer: 'resolution=ignore-duplicates,return=minimal' }), body: JSON.stringify(o.data) });
      const p = db.photos.find(x => x.id === o.id); if (p) { p.envoye = true; saveData(); }
    }
  }
  let flushing = false;
  async function flush() {
    if (flushing || !auth || !navigator.onLine) return;
    flushing = true;
    try {
      while (outbox.length) {
        try { await pushOne(outbox[0]); }
        catch (e) {
          if (e.logout) throw e;
          if (e.status && e.status >= 400 && e.status < 500 && e.status !== 401) { console.warn('Envoi refusé, ignoré :', e.message); }
          else throw e; // réseau : on réessaiera plus tard
        }
        outbox.shift(); saveOut();
      }
    } finally { flushing = false; }
  }
  function queue(kind, id, data) {
    // un seul envoi en attente par élément : le plus récent remplace l'ancien
    const i = outbox.findIndex(o => o.kind === kind && o.id === id && kind !== 'photo');
    const op = { kind, id, data };
    if (i >= 0) outbox[i] = op; else outbox.push(op);
    saveOut(); flush().catch(() => {});
  }

  async function sync() {
    if (!auth || !navigator.onLine) return;
    try { await flush(); await pull(); changed(); }
    catch (e) { if (e.logout) changed(); else console.warn('Synchro :', e.message); }
  }

  // ---------- photos sur le téléphone ----------
  const P = window.MaloIDB('malo-equipe-photos-serveur'); const idbPut = P.put, idbGet = P.get;

  window.Store = {
    mode: 'serveur',
    iso: demo.iso, addDays: demo.addDays,
    needsLogin() { return !auth; },
    async login(email, pw) { await authCall('password', { email, password: pw }); await pull(); },
    async inscrire(prenom, email, pw, telephone) {
      const r = await fetch(`${URL0}/auth/v1/signup`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw, data: { prenom, telephone: telephone || '' } }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(fr(j.msg || j.error_description || j.message || '', 'Inscription impossible pour le moment. Réessaie plus tard.'));
      if (!j.access_token) throw new Error('Compte créé. Ouvre le mail de confirmation, puis connecte-toi.');
      auth = { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in - 60) * 1000, user: j.user.id, email: j.user.email };
      saveAuth(); await pull();
    },
    estPatron() { const m = db.employes.find(e => e.id === auth.user); return !!(m && m.role === 'patron' && m.actif); },
    membres() { return db.employes; },
    maintenant: now,
    services() { return (db.services.length ? db.services : window.MALO_SERVICES_DEFAUT).filter(s => s.actif !== false).sort((a, b) => a.ordre - b.ordre); },
    service(id) { return (db.services.length ? db.services : window.MALO_SERVICES_DEFAUT).find(s => s.id === id) || window.MALO_SERVICES_ANCIENS[id] || { id, nom: id, couleur: '#5A5F5B', checklist: [], urgence: false }; },
    enregistrerService(s) {
      if (!db.services.length) db.services = JSON.parse(JSON.stringify(window.MALO_SERVICES_DEFAUT));
      const old = db.services.find(x => x.id === s.id);
      const row = Object.assign({ ordre: db.services.length + 1, checklist: [], urgence: false, repetition: null, actif: true }, old || {}, s);
      if (old) Object.assign(old, row); else db.services.push(row);
      saveData(); queue('service', row.id, { id: row.id, nom: row.nom, couleur: row.couleur, ordre: row.ordre, checklist: row.checklist, urgence: !!row.urgence, repetition: row.repetition || null, actif: row.actif !== false });
    },
    ajouterPointage(cid, debut, fin, raison) { const p = { id: uuid(), chantier_id: cid, employe_id: auth.user, debut, fin, corrige: true, raison_correction: raison, debut_avant: null, fin_avant: null, verif: 'a_verifier' }; db.pointages.push(p); saveData(); this._pushPointage(p); },
    verifier(id, ok) {
      const p = db.pointages.find(x => x.id === id); if (!p) return;
      if (ok) p.verif = 'acceptee'; else { p.debut = p.debut_avant || p.debut; p.fin = p.fin_avant || p.fin; p.verif = 'refusee'; }
      saveData(); queue('verif', id, ok ? { verif: 'acceptee' } : { verif: 'refusee', debut: isoT(p.debut), fin: isoT(p.fin) });
    },
    tousChantiers() { return db.chantiers.filter(c => !c.annule).sort((a, b) => (a.date + a.heure_debut).localeCompare(b.date + b.heure_debut)); },
    tousPointages(cid) { return db.pointages.filter(p => !cid || p.chantier_id === cid); },
    setStatut(id, statut) { const m = db.employes.find(e => e.id === id); if (!m) return; m.statut = statut; m.actif = statut === 'actif'; saveData(); queue('employe', id, { statut, actif: m.actif }); },
    logout() { logoutLocal(); },
    enregistre() { const m = db.employes.find(e => e.id === (auth && auth.user)); return !!(m && m.actif); },
    statut() { const m = db.employes.find(e => e.id === (auth && auth.user)); return m ? m.statut : null; },
    email() { return auth && auth.email; },
    synchro() { return db.synchro; },
    attente() { return outbox.length; },
    sync,
    moi() { return db.employes.find(e => e.id === auth.user) || { id: auth.user, prenom: '', initiales: '?', role: 'equipe' }; },
    employe(id) { return db.employes.find(e => e.id === id) || { id, prenom: '?' }; },
    chantiers() { if (this.estPatron()) return this.tousChantiers(); return db.chantiers.filter(c => !c.annule && c.equipe.includes(auth.user)).sort((a, b) => (a.date + a.heure_debut).localeCompare(b.date + b.heure_debut)); },
    chantier(id) { return db.chantiers.find(c => c.id === id); },
    checklist(cid) { return db.checklist.filter(k => k.chantier_id === cid).sort((a, b) => a.ordre - b.ordre); },
    setPoint(id, etat) {
      const k = db.checklist.find(x => x.id === id); k.etat = etat; k.par = etat === 'a_faire' ? null : auth.user; k.le = Date.now(); saveData();
      queue('checklist', id, { etat: k.etat, par: k.par, le: isoT(k.le) });
    },
    pointages(cid) { return db.pointages.filter(p => p.employe_id === auth.user && (!cid || p.chantier_id === cid)); },
    pointageOuvert() { return db.pointages.find(p => p.employe_id === auth.user && !p.fin); },
    _pushPointage(p) { queue('pointage', p.id, { id: p.id, chantier_id: p.chantier_id, employe_id: p.employe_id, debut: isoT(p.debut), fin: isoT(p.fin), corrige: !!p.corrige, raison_correction: p.raison_correction || null, debut_avant: isoT(p.debut_avant), fin_avant: isoT(p.fin_avant) }); },
    commencer(cid) { if (this.pointageOuvert()) return; const p = { id: uuid(), chantier_id: cid, employe_id: auth.user, debut: now(), fin: null, corrige: false }; db.pointages.push(p); saveData(); this._pushPointage(p); },
    terminer() { const p = this.pointageOuvert(); if (p) { p.fin = now(); saveData(); this._pushPointage(p); } },
    corriger(id, debut, fin, raison) {
      const p = db.pointages.find(x => x.id === id);
      if (!p.corrige) { p.debut_avant = p.debut; p.fin_avant = p.fin; }
      p.debut = debut; p.fin = fin; p.corrige = true; p.raison_correction = raison; p.verif = 'a_verifier'; saveData(); this._pushPointage(p);
    },
    photos(cid) { return db.photos.filter(p => p.chantier_id === cid).sort((a, b) => b.prise_le - a.prise_le); },
    async ajouterPhoto(cid, type, piece, blob, noteId) {
      const id = uuid(); const chemin = `${cid}/${id}.jpg`;
      await idbPut(id, blob);
      const p = { id, chantier_id: cid, employe_id: auth.user, type, piece, chemin, prise_le: now(), envoye: false, note_id: noteId || null };
      db.photos.push(p); saveData();
      const row = { id, chantier_id: cid, employe_id: auth.user, type, piece, chemin, prise_le: isoT(p.prise_le) }; if (noteId) row.note_id = noteId;
      queue('photo', id, row);
      return id;
    },
    async photoBlob(id) {
      const local = await idbGet(id); if (local) return local;
      const p = db.photos.find(x => x.id === id); if (!p || !navigator.onLine) return null;
      const r = await api(`/storage/v1/object/authenticated/photos/${p.chemin}`); const b = await r.blob(); idbPut(id, b).catch(() => {}); return b;
    },
    notes(cid) { return db.notes.filter(n => !cid || n.chantier_id === cid).sort((a, b) => b.ecrite_le - a.ecrite_le); },
    ajouterNote(cid, texte, extra) {
      const n = Object.assign({ id: uuid(), chantier_id: cid, employe_id: auth.user, texte, ecrite_le: now() }, extra || {}); db.notes.push(n); saveData();
      const row = { id: n.id, chantier_id: cid, employe_id: auth.user, texte, ecrite_le: isoT(n.ecrite_le) };
      ['categorie', 'piece', 'checklist_id'].forEach(k => { if (extra && extra[k]) row[k] = extra[k]; });
      queue('note', n.id, row); return n.id;
    },
    // ---- patron : créer, modifier, attribuer, supprimer (jamais de prix) ----
    enregistrerChantier(c, equipe, cklist) {
      const id = c.id || uuid(); const champs = ['service', 'titre', 'adresse', 'npa_ville', 'precision_adresse', 'date', 'heure_debut', 'heure_fin', 'extreme_urgent', 'a_ne_pas_faire', 'acces', 'contact_nom', 'contact_tel'];
      const data = { id }; champs.forEach(k => { data[k] = c[k] === undefined ? null : c[k]; });
      data.extreme_urgent = !!c.extreme_urgent; data.a_ne_pas_faire = c.a_ne_pas_faire || [];
      const old = db.chantiers.find(x => x.id === id);
      // champs du nouveau design (SQL 5) : envoyés seulement s'ils servent
      if (c.code_porte || (old && old.code_porte)) data.code_porte = c.code_porte || null;
      if (c.consignes || (old && old.consignes)) { data.consignes = c.consignes || null; data.consignes_le = old && (old.consignes || '') === (c.consignes || '') ? isoT(old.consignes_le) : isoT(now()); }
      if (old && old.date !== c.date && !old.deplace_depuis && old.date >= demo.iso(new Date())) data.deplace_depuis = old.date;
      const local = Object.assign({}, data, { consignes_le: ms(data.consignes_le) });
      if (old) Object.assign(old, local); else db.chantiers.push(Object.assign({ options: [], annule: false, equipe: [] }, local));
      queue('chantier', id, data);
      if (equipe) this.setEquipe(id, equipe);
      if (cklist && cklist.length && !this.checklist(id).length) {
        const rows = cklist.map((k, i) => ({ id: uuid(), chantier_id: id, piece: k.piece, ordre: i + 1, libelle: k.libelle, aide: k.aide || null, etat: 'a_faire' }));
        db.checklist.push(...rows.map(r => Object.assign({ par: null }, r))); queue('cklist', id, rows);
      }
      saveData(); return id;
    },
    setEquipe(cid, ids) { const c = db.chantiers.find(x => x.id === cid); if (c) c.equipe = ids.slice(); saveData(); queue('equipe', cid, ids.slice()); },
    async supprimerMembre(id) {
      if (!navigator.onLine) throw new Error('Il faut du réseau pour supprimer un membre.');
      const chemins = await rest('rpc/supprimer_membre', { method: 'POST', headers: JSONH, body: JSON.stringify({ uid: id }) });
      if (Array.isArray(chemins) && chemins.length) await api('/storage/v1/object/photos', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: chemins }) }).catch(() => {});
      db.employes = db.employes.filter(e => e.id !== id);
      ['pointages', 'photos', 'notes'].forEach(t => { db[t] = db[t].filter(x => x.employe_id !== id); });
      db.chantiers.forEach(c => { if (c.equipe) c.equipe = c.equipe.filter(x => x !== id); });
      db.checklist.forEach(k => { if (k.par === id) k.par = null; });
      saveData();
    },
    supprimerChantier(cid) {
      const chemins = db.photos.filter(p => p.chantier_id === cid).map(p => p.chemin);
      outbox = outbox.filter(o => !(o.id === cid || (o.data && o.data.chantier_id === cid) || (o.kind === 'cklist' && o.id === cid))); saveOut();
      ['chantiers'].forEach(t => { db[t] = db[t].filter(x => x.id !== cid); });
      ['checklist', 'pointages', 'photos', 'notes'].forEach(t => { db[t] = db[t].filter(x => x.chantier_id !== cid); });
      saveData();
      queue('suppr', cid, chemins);
    },
    prefs() { return db.prefs; },
    setPref(k, v) { db.prefs[k] = v; saveData(); },
    notifications() {
      const out = [];
      this.chantiers().filter(c => c.date >= demo.iso(new Date())).forEach(c => {
        if (c.deplace_depuis) out.push({ id: 'd-' + c.id, type: 'deplace', c, t: db.synchro || Date.now() });
      });
      this.pointages().filter(p => p.verif === 'refusee').forEach(p => { const c = this.chantier(p.chantier_id); if (c) out.push({ id: 'r-' + p.id, type: 'refusee', c, p, t: p.debut }); });
      return out.map(n => Object.assign(n, { lu: db.lu.includes(n.id) }));
    },
    toutLu() { db.lu = this.notifications().map(n => n.id); saveData(); },
  };

  window.addEventListener('online', () => sync());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
  setInterval(() => { if (!document.hidden) sync(); }, 60000);
  if (auth) setTimeout(sync, 0);
})();
