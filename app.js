// App d'équipe Malo Nettoyage — écrans (design v11)
(function () {
  const S = window.Store;
  const $app = document.getElementById('app');
  const pad = n => String(n).padStart(2, '0');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const JC = ['DI', 'LU', 'MA', 'ME', 'JE', 'VE', 'SA'];
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const SERVICE = { fin_de_bail: 'Fin de bail', fin_de_chantier: 'Fin de chantier', vitres: 'Vitres', entretien: 'Entretien', debarras: 'Débarras' };
  const col = s => `var(--s-${s})`;
  const hm = t => t.replace(/^0/, '');                       // "08:00" -> "8:00"
  const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const at = (date, t) => { const d = parseD(date); const [h, m] = t.split(':').map(Number); d.setHours(h, m, 0, 0); return d.getTime(); };
  const clock = ms => { const d = new Date(ms); return `${d.getHours()}:${pad(d.getMinutes())}`; };
  const dur = ms => { const m = Math.max(0, Math.round(ms / 60000)); return `${Math.floor(m / 60)} h ${pad(m % 60)}`; };
  const durShort = (a, b) => { const m = Math.round((at('2000-01-01', b) - at('2000-01-01', a)) / 60000); return m % 60 ? `${Math.floor(m / 60)} h ${pad(m % 60)}` : `${m / 60} h`; };
  const today = () => S.iso(new Date());
  const ddmm = s => { const d = parseD(s); return `${d.getDate()}.${d.getMonth() + 1}`; };
  const weekNo = d => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const n = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - n); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y) / 864e5 + 1) / 7); };
  const monday = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };

  const I = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    clk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    me: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/></svg>',
    go: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l18-8-8 18-2-8z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5l12 7-12 7z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    team: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.8"/><path d="M16 14.2a5.5 5.5 0 0 1 6 5.8"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l5 5 9-10"/></svg>',
  };

  const patron = () => !!(S.estPatron && S.estPatron());
  const tabs = on => `<nav class="tabs">${[['', 'sun', "Aujourd'hui"], ['semaine', 'cal', 'Semaine'], ['heures', 'clk', 'Heures'], patron() ? ['equipe', 'team', 'Équipe'] : ['moi', 'me', 'Moi']]
    .map(([h, i, t]) => `<a href="#/${h}" class="${on === h ? 'on' : ''}">${I[i]}${t}</a>`).join('')}</nav>`;
  const bell = () => { const n = S.notifications().filter(x => !x.lu).length; return `<a class="bell" href="#/notifs" aria-label="Notifications">${I.bell}${n ? `<span class="badge">${n}</span>` : ''}</a>`; };
  const svcTag = c => `<span class="tag t-gr" style="background:color-mix(in srgb,${col(c.service)} 14%,#fff);color:${col(c.service)}">${SERVICE[c.service]}${c.titre ? ' · ' + esc(c.titre) : ''}</span>`;
  const urgTag = c => c.extreme_urgent ? `<span class="tag t-rd">Extrême urgent</span>` : '';
  const avatars = c => c.equipe.map((id, i) => { const e = S.employe(id); return `<span class="av ${i ? 'b' : ''}">${esc(e.initiales)}</span>`; }).join('');
  const equipeTxt = c => c.equipe.length > 1 ? 'Toi et ' + c.equipe.filter(id => id !== S.moi().id).map(id => S.employe(id).prenom).join(', ') : 'Toi';
  const maps = c => `https://maps.apple.com/?daddr=${encodeURIComponent(c.adresse + ', ' + c.npa_ville)}`;
  const jobRow = c => `<button class="job" data-go="#/c/${c.id}"><span class="bar" style="background:${col(c.service)}"></span><div><div class="tm">${hm(c.heure_debut)} – ${hm(c.heure_fin)} <small>· ${durShort(c.heure_debut, c.heure_fin)}</small></div><div class="d">${SERVICE[c.service]} · ${esc(c.adresse)}${c.repetition ? ' · ' + esc(c.repetition) : ''}</div>${c.deplace_depuis ? `<span class="tag t-or">Déplacé · était le ${JC[parseD(c.deplace_depuis).getDay()].toLowerCase()}. ${ddmm(c.deplace_depuis)}</span> ` : ''}${urgTag(c)}</div><span class="chev">›</span></button>`;
  const fini = c => S.pointages(c.id).some(p => p.fin);

  let timer = null;
  function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); }

  // ---------- AUJOURD'HUI ----------
  function vAujourdhui() {
    const now = new Date(); const T = today();
    const cs = S.chantiers().filter(c => c.date === T);
    const open = S.pointageOuvert();
    const restants = cs.filter(c => !fini(c) || (open && open.chantier_id === c.id));
    const cur = open ? S.chantier(open.chantier_id) : restants[0];
    const later = restants.filter(c => c !== cur);
    const head = `<span class="mono">${JC[now.getDay()].toLowerCase()}. ${now.getDate()}.${now.getMonth() + 1}</span>
      <div class="title">Bonjour ${esc(S.moi().prenom)}</div>
      <div class="sub">${cs.length ? `${cs.length} chantier${cs.length > 1 ? 's' : ''} aujourd'hui` : "Pas de chantier aujourd'hui"}</div>${bell()}`;
    if (!cur) {
      const next = S.chantiers().filter(c => c.date > T);
      const nd = next[0] && next[0].date;
      const nextDay = next.filter(c => c.date === nd);
      const label = nd ? (nd === S.iso(S.addDays(new Date(), 1)) ? 'demain' : `${JOURS[parseD(nd).getDay()]} ${ddmm(nd)}`) : '';
      return `<div class="scr">${head}
        <div class="card empty" style="margin-top:16px"><div class="ill">${cs.length ? I.check : I.sun}</div><b>${cs.length ? 'Journée terminée' : 'Journée libre'}</b><p>${cs.length ? 'Bravo, tout est fait pour aujourd\'hui.' : 'Si un chantier est ajouté, tu reçois une notification.'}</p></div>
        ${nd ? `<span class="mono sec">Prochain chantier · ${label}</span><div class="card">${nextDay.map(jobRow).join('')}</div>` : ''}
        ${offline()}</div>${tabs('')}`;
    }
    const start = at(cur.date, cur.heure_debut);
    let action, badge;
    if (open) {
      badge = `<span class="live"><i></i>EN COURS · ${clock(open.debut)}</span>`;
      action = `<div class="big" id="chrono">${dur(Date.now() - open.debut)}</div>
        <div class="sub">Prévu ${hm(cur.heure_debut)} – ${hm(cur.heure_fin)}</div>
        <div style="margin-top:10px">${esc(cur.adresse)}, ${esc(cur.npa_ville.replace(/^\d+ /, ''))}</div>
        <div class="avs">${avatars(cur)}<span style="margin-left:8px">${equipeTxt(cur)}</span></div>
        <button class="btn pri" data-act="terminer">${I.stop}Terminer</button>
        <a class="link" style="justify-content:center;padding-bottom:0" href="#/c/${cur.id}">Fiche, checklist et photos ›</a>`;
    } else {
      const mins = Math.round((start - now) / 60000);
      badge = `<span class="soon">${mins > 0 ? (mins < 60 ? `dans ${mins} min` : `dans ${Math.floor(mins / 60)} h ${pad(mins % 60)}`) : (mins > -15 ? 'maintenant' : `prévu à ${hm(cur.heure_debut)}`)}</span>`;
      const surPlace = mins <= 30;
      action = `<div class="big">${hm(cur.heure_debut)} – ${hm(cur.heure_fin)}</div>
        <div>${esc(cur.adresse)}, ${esc(cur.npa_ville.replace(/^\d+ /, ''))}</div>
        ${cur.precision_adresse ? `<div class="sub">${esc(cur.precision_adresse)}</div>` : ''}
        <div class="avs">${avatars(cur)}<span style="margin-left:8px">${equipeTxt(cur)}</span></div>
        ${cur.a_ne_pas_faire.length ? `<div class="dont"><span class="mono">À ne pas faire</span>${cur.a_ne_pas_faire.map(esc).join('<br>')}</div>` : ''}
        <a class="link" href="#/c/${cur.id}"><span>Accès, contact et checklist</span><span>›</span></a>
        ${surPlace ? `<button class="btn pri" data-act="commencer" data-id="${cur.id}">${I.play}Commencer</button>
          <a class="link" style="justify-content:center;padding-bottom:0" href="${maps(cur)}" target="_blank" rel="noopener">Itinéraire ›</a>`
          : `<a class="btn pri" href="${maps(cur)}" target="_blank" rel="noopener" style="text-decoration:none">${I.go}Y aller</a>`}`;
    }
    return `<div class="scr">${head}
      <span class="mono sec">Maintenant</span>
      <div class="now"><div class="head">${svcTag(cur)}${badge}</div>${urgTag(cur) ? `<div style="margin-top:6px">${urgTag(cur)}</div>` : ''}${action}</div>
      ${later.length ? `<span class="mono sec">Plus tard</span><div class="card">${later.map(jobRow).join('')}</div>` : ''}
      ${offline()}</div>${tabs('')}`;
  }
  const offline = () => navigator.onLine ? '' : `<div class="offline"><i></i>Hors réseau : tout est gardé sur le téléphone et partira au retour du réseau.</div>`;

  // ---------- SEMAINE ----------
  let wkOffset = 0, wkSel = null;
  function vSemaine() {
    const m = S.addDays(monday(new Date()), wkOffset * 7);
    const days = [...Array(7)].map((_, i) => S.iso(S.addDays(m, i)));
    const cs = S.chantiers();
    const by = d => cs.filter(c => c.date === d);
    const sel = wkSel && days.includes(wkSel) ? wkSel : (days.includes(today()) ? today() : days[0]);
    const end = S.addDays(m, 6);
    const list = days.filter(d => d >= sel).map(d => {
      const dd = parseD(d); const items = by(d);
      const we = dd.getDay() === 0 || dd.getDay() === 6;
      if (!items.length && we) return '';
      return `<span class="mono sec">${JOURS[dd.getDay()]} ${dd.getDate()}${d === today() ? " · aujourd'hui" : ''}</span>
        ${items.length ? `<div class="card">${items.map(jobRow).join('')}</div>` : `<div class="free">Pas de chantier</div>`}`;
    }).join('');
    return `<div class="scr">
      <span class="mono">${m.getDate()} – ${end.getDate()} ${MOIS[end.getMonth()]}</span>
      <div class="wtop"><div class="title">Semaine ${weekNo(m)}</div><div class="arrows">${patron() ? '<button class="addbtn" data-go="#/nouveau" aria-label="Nouveau chantier" style="margin-right:4px">+</button>' : ''}<button data-act="wk" data-d="-1" aria-label="Semaine d'avant">‹</button><button data-act="wk" data-d="1" aria-label="Semaine d'après">›</button></div></div>
      <div class="days">${days.map(d => { const dd = parseD(d); const n = by(d).length; const we = dd.getDay() === 0 || dd.getDay() === 6;
        return `<button data-act="day" data-d="${d}" class="${d === sel ? 'on' : ''} ${we ? 'we' : ''}"><span class="l">${JC[dd.getDay()]}</span><span class="n">${dd.getDate()}</span><span class="c">${we && !n ? '' : (n || '–')}</span></button>`; }).join('')}</div>
      ${list}</div>${tabs('semaine')}`;
  }

  // ---------- FICHE ----------
  function vFiche(id) {
    const c = S.chantier(id); if (!c) return vAujourdhui();
    const ck = S.checklist(id); const done = ck.filter(k => k.etat !== 'a_faire').length;
    const ph = S.photos(id).length, nn = S.notes(id).length;
    return `<div class="scr"><div class="map"><a class="back" href="#/">‹ Aujourd'hui</a><span class="pin"></span></div>
      <div style="margin-top:14px">${svcTag(c)} ${urgTag(c)}</div>
      <div class="title" style="margin-top:6px">${esc(c.adresse)}</div>
      <div class="sub">${esc(c.npa_ville)}${c.precision_adresse ? ' · ' + esc(c.precision_adresse) : ''}</div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin:8px 0 12px"><b style="font-size:20px;letter-spacing:-.02em">${hm(c.heure_debut)} – ${hm(c.heure_fin)}</b><span class="sub">${JOURS[parseD(c.date).getDay()]} ${ddmm(c.date)} · ${equipeTxt(c)}</span></div>
      <div class="row2"><a class="btn sec2" href="${maps(c)}" target="_blank" rel="noopener" style="text-decoration:none">${I.go}Itinéraire</a><button class="btn sec2" data-act="note" data-id="${id}">${I.pen}Ajouter une note</button></div>
      ${c.a_ne_pas_faire.length ? `<div class="dont" style="margin-top:12px"><span class="mono">À ne pas faire · ${c.a_ne_pas_faire.length}</span>${c.a_ne_pas_faire.map(esc).join('<br>')}</div>` : ''}
      <div class="card" style="margin-top:12px">
        ${c.acces ? `<div class="info"><div><span class="mono">Accès</span>${esc(c.acces)}</div></div>` : ''}
        ${c.contact_nom ? `<div class="info"><div><span class="mono">Sur place</span>${esc(c.contact_nom)}</div>${c.contact_tel ? `<a class="pill" href="tel:${esc(c.contact_tel)}" style="text-decoration:none">Appeler</a>` : ''}</div>` : ''}
        ${c.options.length ? `<div class="info"><div><span class="mono">Options</span>${c.options.map(esc).join(' · ')}</div></div>` : ''}
        ${ck.length ? `<button class="info" data-go="#/c/${id}/checklist"><div style="flex:1"><span class="mono">Checklist régie</span>${done} sur ${ck.length} points<div class="prog"><i style="width:${Math.round(done / ck.length * 100)}%"></i></div></div><span class="chev">›</span></button>` : ''}
        <button class="info" data-go="#/c/${id}/galerie"><div><span class="mono">Photos et notes</span>${ph} photo${ph > 1 ? 's' : ''} · ${nn} note${nn > 1 ? 's' : ''}</div><span class="chev">›</span></button>
      </div></div>
      <div class="foot"><a class="btn pri" href="#/c/${id}/photos" style="text-decoration:none">${I.cam}Prendre une photo</a></div>`;
  }

  // ---------- CHECKLIST ----------
  let openRooms = {}, menuPt = null;
  function vChecklist(id) {
    const c = S.chantier(id); const ck = S.checklist(id);
    const done = ck.filter(k => k.etat !== 'a_faire').length;
    const rooms = [...new Set(ck.map(k => k.piece))];
    const par = {}; ck.forEach(k => { if (k.par && k.etat === 'fait') par[k.par] = (par[k.par] || 0) + 1; });
    const reste = ck.length - done;
    const html = rooms.map(r => {
      const pts = ck.filter(k => k.piece === r); const ok = pts.filter(k => k.etat !== 'a_faire').length;
      const all = ok === pts.length;
      const isOpen = (openRooms[r] != null ? openRooms[r] : !all);
      if (!isOpen) return `<div class="card room"><button class="rh" data-act="room" data-r="${esc(r)}"><span class="ck round ${all ? 'on' : ''}">${all ? I.check : ''}</span><b style="font-weight:600">${esc(r)}</b><span class="mono" style="margin-left:auto;${all ? 'color:var(--green-ink)' : ''}">${all ? `Tout est fait · ${pts.length}` : `${ok} sur ${pts.length}`} ›</span></button></div>`;
      return `<div class="card room"><div class="rh"><button data-act="room" data-r="${esc(r)}" style="text-align:left"><b style="font-weight:600">${esc(r)}</b><div class="mono">${ok} sur ${pts.length}</div></button><button class="pill" style="background:#fff;border:1px solid var(--line)" data-act="allroom" data-r="${esc(r)}">Tout cocher</button></div>
        ${pts.map(k => {
          const e = k.etat; const who = k.par && e === 'fait' ? S.employe(k.par) : null;
          return `<div class="pt" style="${e === 'pas_concerne' ? 'color:var(--muted)' : ''}"><button class="ck ${e === 'fait' ? 'on' : e === 'pas_concerne' ? 'na' : e === 'souci' ? 'pb' : ''}" data-act="tick" data-k="${k.id}" aria-label="Cocher">${e === 'fait' ? I.check : e === 'souci' ? '!' : ''}</button>
            <div class="lb">${esc(k.libelle)}${k.aide ? `<small>${esc(k.aide)}</small>` : ''}${/calcaire/i.test(k.libelle) && c.a_ne_pas_faire.some(x => /acide/i.test(x)) ? '<small class="rd">Sans acide (consigne du chantier)</small>' : ''}${e === 'souci' ? '<small class="rd">Souci signalé</small>' : ''}</div>
            ${e === 'pas_concerne' ? '<span class="tag" style="background:var(--fill);color:var(--muted)">Pas concerné</span>' : who ? `<span class="who">${esc(who.initiales)}</span>` : `<button class="more" data-act="menu" data-k="${k.id}" aria-label="Plus">⋯</button>`}</div>
            ${menuPt === k.id ? `<div class="acts"><button data-act="set" data-k="${k.id}" data-e="pas_concerne">Pas concerné</button><button class="r" data-act="set" data-k="${k.id}" data-e="souci">Signaler un souci</button></div>` : ''}`;
        }).join('')}</div>`;
    }).join('');
    return `<div class="scr"><a class="back" href="#/c/${id}">‹ ${esc(c.adresse)}</a>
      <div class="title">Checklist régie</div><div class="sub">Ce que la régie contrôle à l'état des lieux</div>
      <div class="card" style="padding:12px 14px;margin:14px 0 10px"><div style="display:flex;justify-content:space-between"><b style="font-weight:600">${done} sur ${ck.length} points</b><span class="mono">${Object.entries(par).map(([u, n]) => `${S.employe(u).prenom} ${n}`).join(' · ')}</span></div><div class="prog"><i style="width:${Math.round(done / ck.length * 100)}%"></i></div></div>
      ${html}</div>
      <div class="foot">${reste ? `<div class="btn done">Chantier terminé · encore ${reste} point${reste > 1 ? 's' : ''}</div><div class="sub" style="text-align:center;margin-top:7px;font-size:12px">Un point ne s'applique pas ici ? Touchez ⋯</div>` : `<button class="btn pri" data-act="go" data-to="#/c/${id}">${I.check}Checklist terminée</button>`}</div>`;
  }

  // ---------- PHOTOS (prise) ----------
  let phType = null, phPiece = null, lastThumb = null;
  function vPhotos(id) {
    const c = S.chantier(id); const ck = S.checklist(id);
    const rooms = [...new Set(ck.map(k => k.piece))].concat(ck.length ? [] : ['Cuisine', 'Salle de bain', 'Salon', 'Autre']);
    const started = ck.some(k => k.etat !== 'a_faire');
    if (!phType) phType = started ? 'apres' : 'avant';
    if (!phPiece) phPiece = rooms[0];
    const n = S.photos(id).length;
    return `<div class="scr" style="padding-bottom:130px"><div style="display:flex;justify-content:space-between;align-items:center"><a class="back" href="#/c/${id}">‹ ${esc(c.adresse)}</a><a class="pill" style="background:#fff;border:1px solid var(--line);text-decoration:none" href="#/c/${id}/galerie">Terminé · ${n}</a></div>
      <span class="mono sec">Ces photos sont</span>
      <div class="segm">${[['avant', 'Avant'], ['apres', 'Après'], ['probleme', 'Problème']].map(([k, t]) => `<button data-act="ptype" data-v="${k}" class="${phType === k ? 'on' : ''}">${t}</button>`).join('')}</div>
      ${started && phType === 'apres' ? '<div class="sub" style="font-size:12px;margin-top:6px">Proposé tout seul : la checklist a commencé.</div>' : ''}
      <div class="viewer" id="viewer">${lastThumb ? `<img src="${lastThumb}" alt="Dernière photo">` : `<div style="text-align:center;color:#fff;font-weight:600">${I.cam.replace('<svg', '<svg width="40" height="40"')}<div style="margin-top:6px">Touche le rond vert</div></div>`}</div>
      <span class="mono sec">Pièce (donne le titre de la photo)</span>
      <div class="chips">${rooms.map(r => `<button data-act="ppiece" data-v="${esc(r)}" class="${phPiece === r ? 'on' : ''}">${esc(r)}</button>`).join('')}</div></div>
      <div class="foot"><div class="shutter"><div class="thumb">${lastThumb ? `<img src="${lastThumb}" alt="">` : '<span class="ph"></span>'}${n} prise${n > 1 ? 's' : ''}</div>
        <label class="sh" aria-label="Prendre une photo"><i></i><input type="file" accept="image/*" capture="environment" hidden data-act="shoot" data-id="${id}"></label>
        <button class="pill" style="background:#fff;border:1px solid var(--line);min-width:90px" data-act="note" data-id="${id}">Note</button></div></div>`;
  }

  async function shoot(id, file) {
    const c = S.chantier(id);
    const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = URL.createObjectURL(file); });
    const max = 1600; const r = Math.min(1, max / Math.max(img.width, img.height));
    const w = Math.round(img.width * r), h = Math.round(img.height * r);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
    g.drawImage(img, 0, 0, w, h);
    const d = new Date();
    const l1 = `${JC[d.getDay()].charAt(0)}${JC[d.getDay()].charAt(1).toLowerCase()} ${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} · ${d.getHours()}:${pad(d.getMinutes())}`;
    const l2 = `${c.adresse}, ${c.npa_ville.replace(/^\d+ /, '')}`;
    const l3 = `${{ avant: 'AVANT', apres: 'APRÈS', probleme: 'PROBLÈME' }[phType]} · ${phPiece.toUpperCase()}`;
    const fs = Math.max(14, Math.round(w / 40)); const p = Math.round(fs * .6);
    g.font = `600 ${fs}px -apple-system, sans-serif`;
    const tw = Math.max(g.measureText(l1).width, g.measureText(l2).width, g.measureText(l3).width);
    const bh = fs * 3 * 1.3 + p * 2;
    g.fillStyle = 'rgba(20,24,22,.72)'; g.fillRect(p, h - bh - p, tw + p * 2, bh);
    g.fillStyle = '#fff'; [l1, l2, l3].forEach((t, i) => g.fillText(t, p * 2, h - bh - p + p + fs * (i + 1) * 1.22));
    const blob = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', .8));
    await S.ajouterPhoto(id, phType, phPiece, blob);
    if (lastThumb) URL.revokeObjectURL(lastThumb);
    lastThumb = URL.createObjectURL(blob);
    render(); toast(`Photo gardée · ${l3.toLowerCase()}`);
  }

  // ---------- GALERIE + NOTES ----------
  async function vGalerie(id) {
    const c = S.chantier(id); const ps = S.photos(id); const ns = S.notes(id);
    setTimeout(async () => { for (const p of ps) { const el = document.getElementById('g-' + p.id); if (el) { const b = await S.photoBlob(p.id); if (b) el.src = URL.createObjectURL(b); } } }, 0);
    return `<div class="scr"><a class="back" href="#/c/${id}">‹ ${esc(c.adresse)}</a><div class="title">Photos et notes</div>
      <span class="mono sec">${ps.length} photo${ps.length > 1 ? 's' : ''}</span>
      ${ps.length ? `<div class="grid">${ps.map(p => `<div><img id="g-${p.id}" alt=""><span>${{ avant: 'AV', apres: 'AP', probleme: '!' }[p.type]} · ${clock(p.prise_le)}${p.envoye === false ? ' · ↑' : ''}</span></div>`).join('')}</div>` : '<div class="free">Pas encore de photo.</div>'}
      <span class="mono sec">Notes</span>
      ${ns.length ? ns.map(n => `<div class="note"><div class="m"><b style="color:var(--ink)">${n.employe_id === S.moi().id ? 'Toi' : esc(S.employe(n.employe_id).prenom)}</b><span>${ddmm(S.iso(new Date(n.ecrite_le)))} · ${clock(n.ecrite_le)}</span></div>${esc(n.texte)}</div>`).join('') : '<div class="free">Pas encore de note.</div>'}
      </div><div class="foot"><a class="btn pri" href="#/c/${id}/photos" style="text-decoration:none">${I.cam}Prendre une photo</a></div>`;
  }

  // ---------- HEURES ----------
  function vHeures() {
    const m = monday(new Date());
    const days = [...Array(7)].map((_, i) => S.iso(S.addDays(m, i)));
    const ps = S.pointages().filter(p => days.includes(S.iso(new Date(p.debut))));
    const len = p => (p.fin || Date.now()) - p.debut;
    const perDay = days.map(d => ps.filter(p => S.iso(new Date(p.debut)) === d));
    const tot = perDay.map(a => a.reduce((s, p) => s + len(p), 0));
    const maxT = Math.max(...tot, 8 * 3600e3);
    let norm = 0, urg = 0; ps.forEach(p => { (S.chantier(p.chantier_id).extreme_urgent ? (urg += len(p)) : (norm += len(p))); });
    const list = days.map((d, i) => i).reverse().filter(i => perDay[i].length).map(i => {
      const dd = parseD(days[i]);
      return `<span class="mono sec">${JOURS[dd.getDay()]} ${dd.getDate()}${days[i] === today() ? " · aujourd'hui" : ''} · ${dur(tot[i])}</span>
      <div class="card">${perDay[i].sort((a, b) => a.debut - b.debut).map(p => { const c = S.chantier(p.chantier_id);
        return `<button class="ent" data-act="corr" data-p="${p.id}"><span class="bar" style="background:${col(c.service)}"></span><div><div class="tm">${clock(p.debut)} – ${p.fin ? clock(p.fin) : 'en cours'}</div><div class="d">${SERVICE[c.service]} · ${esc(c.adresse)}</div>${urgTag(c)}${p.corrige ? `<span class="tag t-or">Corrigée · ${esc(p.raison_correction || '')}</span>` : ''}</div><span class="h">${dur(len(p))}</span></button>`; }).join('')}</div>`;
    }).join('');
    return `<div class="scr"><span class="mono">Semaine ${weekNo(m)} · ${m.getDate()} – ${S.addDays(m, 6).getDate()} ${['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'][S.addDays(m, 6).getMonth()]}</span><div class="title">Mes heures</div>
      <div class="card" style="margin-top:12px"><div class="wk">${days.map((d, i) => { const dd = parseD(d); const ur = perDay[i].filter(p => S.chantier(p.chantier_id).extreme_urgent).reduce((s, p) => s + len(p), 0); const hpx = Math.round(tot[i] / maxT * 56);
        return `<div><span class="${tot[i] ? '' : 'z'}" style="height:${Math.max(4, hpx)}px;${ur ? `background:linear-gradient(to top,var(--green) ${100 - Math.round(ur / tot[i] * 100)}%,#c9473d 0)` : ''}"></span>${JC[dd.getDay()]}</div>`; }).join('')}</div>
        <div class="tot"><div><span class="mono">Normales</span><b>${dur(norm)}</b></div><div><span class="mono" style="color:var(--red)">Extrême urgent</span><b>${dur(urg)}</b></div></div></div>
      ${list || '<div class="free" style="margin-top:12px">Pas encore d\'heures cette semaine. Elles apparaissent quand tu touches « Commencer ».</div>'}
      ${list ? '<div class="sub" style="font-size:12px;margin:10px 4px 0">Touche une ligne pour corriger une heure oubliée.</div>' : ''}</div>${tabs('heures')}`;
  }

  function sheetCorr(pid) {
    const p = S.pointages().find(x => x.id === pid); const c = S.chantier(p.chantier_id);
    const t = ms => ms ? `${pad(new Date(ms).getHours())}:${pad(new Date(ms).getMinutes())}` : '';
    let raison = p.raison_correction || (p.fin ? 'Autre' : 'Oublié de terminer');
    openSheet(`<div style="display:flex;justify-content:space-between;align-items:center"><button class="back" data-act="close" style="font-weight:500">Annuler</button><span class="mono">${JOURS[new Date(p.debut).getDay()]} ${ddmm(S.iso(new Date(p.debut)))}</span></div>
      <div class="title" style="font-size:22px;margin-top:8px">Corriger l'heure</div><div class="sub">${SERVICE[c.service]} · ${esc(c.adresse)}</div>
      <div class="card" style="margin-top:14px"><label class="field">Commencé<input type="time" id="cd" value="${t(p.debut)}"></label><label class="field">Terminé<input type="time" id="cf" value="${t(p.fin)}"></label></div>
      <span class="mono sec">Pourquoi ?</span>
      <div class="chips" id="rs">${['Oublié de commencer', 'Oublié de terminer', 'Plus de réseau', 'Autre'].map(r => `<button data-r="${r}" class="${r === raison ? 'on' : ''}">${r}</button>`).join('')}</div>
      <div class="hint">Le patron verra que cette heure a été corrigée, avec l'heure d'avant.</div>
      <button class="btn pri" style="margin-top:14px" id="save">Enregistrer</button>`, sh => {
      sh.querySelector('#rs').onclick = e => { const b = e.target.closest('button'); if (!b) return; raison = b.dataset.r; sh.querySelectorAll('#rs button').forEach(x => x.classList.toggle('on', x === b)); };
      sh.querySelector('#save').onclick = () => {
        const base = new Date(p.debut); const mk = v => { if (!v) return null; const [h, m] = v.split(':').map(Number); const d = new Date(base); d.setHours(h, m, 0, 0); return d.getTime(); };
        const d = mk(sh.querySelector('#cd').value), f = mk(sh.querySelector('#cf').value);
        if (!d || !f) return toast('Mets une heure de début et de fin');
        if (f <= d) return toast('La fin doit être après le début');
        S.corriger(pid, d, f, raison); closeSheet(); render(); toast('Heure corrigée');
      };
    });
  }

  // ---------- MOI ----------
  function vMoi() {
    const me = S.moi(); const pr = S.prefs();
    const m = monday(new Date()); const days = [...Array(7)].map((_, i) => S.iso(S.addDays(m, i)));
    const cs = S.chantiers().filter(c => days.includes(c.date));
    const prev = cs.reduce((s, c) => s + (at(c.date, c.heure_fin) - at(c.date, c.heure_debut)), 0);
    const nph = cs.reduce((s, c) => s + S.photos(c.id).length, 0);
    const sw = (k, t) => `<button class="li" data-act="pref" data-k="${k}">${t}<span class="sw ${pr[k] ? 'on' : ''}"></span></button>`;
    return `<div class="scr"><div class="title">Moi</div>
      <div class="card" style="margin-top:10px"><div class="me"><span class="av">${esc(me.initiales)}</span><div><div style="font-weight:700;font-size:16px">${esc(me.prenom)}</div><div class="sub">Malo Nettoyage · équipe</div></div></div>
      <div class="stats"><div><span class="mono">Semaine</span><b>${cs.length}</b><span class="sub">chantiers</span></div><div><span class="mono">Heures</span><b>${Math.round(prev / 3600e3)} h</b><span class="sub">prévues</span></div><div><span class="mono">Photos</span><b>${nph}</b><span class="sub">prises</span></div></div></div>
      <span class="mono sec">Me prévenir quand</span>
      <div class="card">${sw('nouveau', 'Nouveau chantier pour moi')}${sw('change', 'Date ou heure changée')}${sw('veille', 'Rappel la veille à 19:00')}${sw('note', "Note d'un collègue")}</div>
      <span class="mono sec">Téléphone</span>
      <div class="card">${S.mode !== 'demo' ? `<div class="li">Envoyé au serveur<span class="v">${S.attente() ? `${S.attente()} en attente` : (S.synchro() ? 'à jour · ' + clock(S.synchro()) : '…')}</span></div>` : ''}<button class="li" data-go="#/installer">Aide à l'installation<span class="v">›</span></button>
      ${S.mode === 'demo' ? '<button class="li" data-act="reset">Recommencer la démo<span class="v">›</span></button>' : '<button class="li" data-act="logout" style="color:var(--red);justify-content:center;font-weight:600">Se déconnecter</button>'}</div>
      </div>${tabs('moi')}`;
  }

  function vNotifs() {
    const ns = S.notifications();
    const row = n => { const c = n.c; const d = new Date(n.t);
      const k = { deplace: ['var(--orange-soft)', 'var(--orange)', I.cal, 'Chantier déplacé', `<span class="tag t-or">${JC[parseD(c.deplace_depuis).getDay()]} ${ddmm(c.deplace_depuis)} → ${JC[parseD(c.date).getDay()]} ${ddmm(c.date)}</span>`],
                  nouveau: ['var(--green-soft)', 'var(--green-ink)', '+', 'Nouveau chantier pour toi', `<span class="tag t-gr">${JC[parseD(c.date).getDay()]} ${ddmm(c.date)} · ${hm(c.heure_debut)}</span>`] }[n.type];
      return `<button class="nt ${n.lu ? '' : 'unread'}" data-go="#/c/${c.id}"><span class="ic" style="background:${k[0]};color:${k[1]}">${k[2].startsWith('<svg') ? k[2].replace('<svg', '<svg width="15" height="15"') : k[2]}</span><div><div class="t">${k[3]}</div><div class="d">${SERVICE[c.service]} · ${esc(c.adresse)}</div><div style="margin-top:5px">${k[4]}</div></div><span class="h">${clock(d)}</span></button>`; };
    return `<div class="scr"><a class="back" href="#/">‹ Aujourd'hui</a>
      <div style="display:flex;justify-content:space-between;align-items:flex-end"><div class="title">Notifications</div><button class="back" data-act="toutlu" style="font-weight:500">Tout lu</button></div>
      ${ns.length ? `<div class="card" style="margin-top:14px">${ns.map(row).join('')}</div>` : '<div class="free" style="margin-top:14px">Pas de notification.</div>'}
      </div>${tabs('')}`;
  }

  function vInstaller() {
    const ios = /iphone|ipad/i.test(navigator.userAgent);
    return `<div class="scr" style="padding-bottom:150px"><a class="back" href="#/moi">‹ Moi</a><div class="title">Installer l'app</div>
      <div class="sub">Une seule fois, 2 minutes. Sans ça, l'iPhone n'envoie pas les notifications.</div>
      <span class="mono sec">${ios ? 'Sur iPhone' : 'Sur iPhone'}</span>
      <div class="card"><div class="step"><span class="num">1</span><div>Touche <b>Partager</b> (le carré avec la flèche), dans la barre du navigateur ou dans son menu</div></div>
      <div class="step"><span class="num">2</span><div>Choisis <b>Sur l'écran d'accueil</b></div></div>
      <div class="step"><span class="num">3</span><div>Touche <b>Ajouter</b>, puis ouvre <b>Malo</b> depuis l'écran d'accueil</div></div>
      <div class="step"><span class="num">4</span><div>Dans l'app, touche <b>Activer les notifications</b> et réponds <b>Autoriser</b></div></div></div>
      <div class="hint">Il faut iOS 16.4 ou plus récent. Sur Android, le navigateur propose « Installer l'app » dans son menu.</div></div>
      <div class="foot"><button class="btn pri" data-act="notifs">${I.bell}Activer les notifications</button></div>`;
  }

  // ---------- FEUILLES ----------
  function openSheet(html, init) {
    closeSheet();
    const dim = document.createElement('div'); dim.className = 'dim'; dim.onclick = closeSheet;
    const sh = document.createElement('div'); sh.className = 'sheet'; sh.innerHTML = `<div class="grab"></div>${html}`;
    sh.addEventListener('click', e => { if (e.target.closest('[data-act="close"]')) closeSheet(); });
    document.body.append(dim, sh); init && init(sh);
  }
  function closeSheet() { document.querySelectorAll('.dim,.sheet').forEach(x => x.remove()); }
  function sheetNote(id) {
    openSheet(`<div style="display:flex;justify-content:space-between"><button class="back" data-act="close" style="font-weight:500">Annuler</button><span class="mono">${esc(S.chantier(id).adresse)}</span></div>
      <div class="title" style="font-size:22px;margin-top:8px">Ajouter une note</div>
      <textarea id="nt" rows="4" placeholder="Ex. tache déjà là à l'arrivée, clés laissées à la régie…" style="width:100%;margin-top:12px;border:1px solid var(--line);border-radius:12px;padding:12px;font-size:16px;resize:none"></textarea>
      <button class="btn pri" style="margin-top:12px" id="save">Enregistrer</button>`, sh => {
      const ta = sh.querySelector('#nt'); setTimeout(() => ta.focus(), 50);
      sh.querySelector('#save').onclick = () => { const t = ta.value.trim(); if (!t) return toast('Écris quelque chose'); S.ajouterNote(id, t); closeSheet(); render(); toast('Note gardée'); };
    });
  }

  // ---------- ESPACE PATRON ----------
  const lenP = p => (p.fin || Date.now()) - p.debut;
  const avOf = (id, i) => { const e = S.employe(id); return `<span class="av ${['', 'b', 'c'][i % 3]}">${esc(e.initiales)}</span>`; };
  function alertes() {
    const out = [];
    S.membres().filter(m => m.statut === 'attente').forEach(m => out.push({ ic: '+', bg: 'var(--green-soft)', fg: 'var(--green-ink)', t: `Nouveau membre : ${esc(m.prenom)}`, d: "attend ton accord", go: '#/equipe' }));
    const cs = S.tousChantiers(); const byId = id => cs.find(c => c.id === id);
    cs.forEach(c => S.checklist(c.id).filter(k => k.etat === 'souci').forEach(k => out.push({ ic: '!', bg: 'var(--red-soft)', fg: 'var(--red)', t: 'Souci signalé', d: `${esc(k.libelle)} · ${esc(c.adresse)}${k.par ? ' · ' + esc(S.employe(k.par).prenom) : ''}`, go: `#/c/${c.id}` })));
    const m = monday(new Date()).getTime();
    S.tousPointages().filter(p => p.corrige && p.debut >= m).forEach(p => { const c = byId(p.chantier_id); out.push({ ic: '⏱', bg: 'var(--orange-soft)', fg: 'var(--orange)', t: 'Heure corrigée', d: `${esc(S.employe(p.employe_id).prenom)} · ${JC[new Date(p.debut).getDay()].toLowerCase()}. ${new Date(p.debut).getDate()} · ${esc((p.raison_correction || '').toLowerCase())}`, go: c ? `#/c/${c.id}` : '#/heures' }); });
    return out;
  }
  function vPJour() {
    const now = new Date(); const T = today();
    const cs = S.tousChantiers().filter(c => c.date === T);
    const auTravail = new Set(S.tousPointages().filter(p => !p.fin).map(p => p.employe_id)).size;
    const al = alertes();
    const site = c => {
      const ps = S.tousPointages(c.id); const open = ps.filter(p => !p.fin);
      const st = open.length ? `<span class="st run">${dur(Math.max(...open.map(lenP))).toUpperCase()}</span>` : ps.length ? '<span class="st ok">TERMINÉ</span>' : '<span class="st wait">À VENIR</span>';
      const ck = S.checklist(c.id); const ok = ck.filter(k => k.etat !== 'a_faire').length;
      return `<button class="site" data-go="#/c/${c.id}"><div class="top"><span class="bar" style="background:${col(c.service)}"></span><div><div class="a">${esc(c.adresse)}</div><div class="d">${SERVICE[c.service]} · ${hm(c.heure_debut)} – ${hm(c.heure_fin)}${c.extreme_urgent ? ' · <span style="color:var(--red);font-weight:600">urgent</span>' : ''}</div></div>${st}</div>
        <div class="meta"><span>${c.equipe.map(avOf).join('')}</span>${ck.length ? `<span>Checklist <b>${ok}/${ck.length}</b></span>` : ''}<span>Photos <b>${S.photos(c.id).length}</b></span><span>Notes <b>${S.notes(c.id).length}</b></span></div></button>`;
    };
    return `<div class="scr"><div style="display:flex;justify-content:space-between;align-items:center"><span class="mono">${JC[now.getDay()].toLowerCase()}. ${now.getDate()}.${now.getMonth() + 1}</span><span class="pa">PATRON</span></div>
      <div class="wtop" style="align-items:center"><div class="title">Bonjour ${esc(S.moi().prenom)}</div><button class="addbtn" data-go="#/nouveau" aria-label="Nouveau chantier">+</button></div><div class="sub">${cs.length} chantier${cs.length > 1 ? 's' : ''} · ${auTravail} personne${auTravail > 1 ? 's' : ''} au travail</div>
      ${al.length ? `<span class="mono sec">À regarder · ${al.length}</span><div class="card">${al.map(a => `<button class="alert" data-go="${a.go}"><span class="ic" style="background:${a.bg};color:${a.fg}">${a.ic}</span><div><b style="font-weight:600">${a.t}</b><div class="sub" style="font-size:12px">${a.d}</div></div><span class="btn2">Voir ›</span></button>`).join('')}</div>` : ''}
      <span class="mono sec">Chantiers du jour</span>
      ${cs.length ? `<div class="card">${cs.map(site).join('')}</div>` : '<div class="free">Pas de chantier aujourd\'hui.</div>'}
      ${offline()}</div>${tabs('')}`;
  }
  let pFilt = 'tout';
  function vPChantier(id) {
    const c = S.chantier(id); if (!c) return vPJour();
    const ps = S.tousPointages(id).sort((a, b) => a.debut - b.debut);
    const ck = S.checklist(id); const ok = ck.filter(k => k.etat !== 'a_faire').length;
    const na = ck.filter(k => k.etat === 'pas_concerne'), pb = ck.filter(k => k.etat === 'souci');
    const phs = S.photos(id); const shown = pFilt === 'tout' ? phs : phs.filter(p => p.type === pFilt);
    const ns = S.notes(id);
    setTimeout(async () => { for (const p of shown) { const el = document.getElementById('g-' + p.id); if (el && !el.src) { try { const b = await S.photoBlob(p.id); if (b) el.src = URL.createObjectURL(b); } catch (e) {} } } }, 0);
    const eq = c.equipe || [];
    return `<div class="scr" style="padding-bottom:40px"><div style="display:flex;justify-content:space-between;align-items:center"><a class="back" href="#/">‹ Aujourd'hui</a><a class="back" href="#/c/${id}/modifier">Modifier</a></div>
      <div style="margin-top:6px">${svcTag(c)} ${urgTag(c)}</div>
      <div class="title" style="font-size:24px">${esc(c.adresse)}</div><div class="sub">${JOURS[parseD(c.date).getDay()]} ${ddmm(c.date)} · prévu ${hm(c.heure_debut)} – ${hm(c.heure_fin)}</div>
      <span class="mono sec">Qui y va</span>
      <div class="card">${eq.map((eid, i) => `<div class="mem"><span class="av ${['', 'b', 'c'][i % 3]}">${esc(S.employe(eid).initiales)}</span><div class="n">${esc(S.employe(eid).prenom)}</div></div>`).join('')}<button class="link" data-act="equipe" data-id="${id}" style="width:100%;color:var(--green-ink);font-weight:600"><span>${eq.length ? 'Changer les personnes' : 'Choisir qui y va'}</span><span>›</span></button></div>
      <span class="mono sec">Heures pointées</span>
      ${ps.length ? `<div class="card">${ps.map((p, i) => { const e = S.employe(p.employe_id); return `<div class="hr"><span class="av ${['', 'b', 'c'][i % 3]}" style="width:28px;height:28px;margin:0;border:0">${esc(e.initiales)}</span><div><div class="n">${esc(e.prenom)}</div><div class="d">${clock(p.debut)} – ${p.fin ? clock(p.fin) : 'en cours'}${p.corrige ? ` · <span style="color:var(--orange)">corrigée (avant ${p.debut_avant ? clock(p.debut_avant) : '?'} – ${p.fin_avant ? clock(p.fin_avant) : 'en cours'})</span>` : ''}</div></div><span class="v">${dur(lenP(p))}</span></div>`; }).join('')}</div>` : '<div class="free">Personne n\'a encore commencé.</div>'}
      ${ck.length ? `<span class="mono sec">Checklist · ${ok} sur ${ck.length}${na.length ? ` · ${na.length} pas concerné` : ''}</span>
      <div class="card">${pb.concat(na).map(k => `<div class="link"><span>${esc(k.libelle)} <span class="tag ${k.etat === 'souci' ? 't-rd' : ''}" style="${k.etat === 'souci' ? '' : 'background:var(--fill);color:var(--muted)'}">${k.etat === 'souci' ? 'SOUCI' : 'PAS CONCERNÉ'}</span></span><span class="sub">${k.par ? esc(S.employe(k.par).prenom) : ''}</span></div>`).join('')}<button class="link" data-go="#/c/${id}/checklist" style="width:100%"><span>Voir toute la checklist</span><span class="sub">›</span></button></div>` : ''}
      <div class="segm" style="margin-top:16px">${[['tout', 'Tout · ' + phs.length], ['avant', 'Avant'], ['apres', 'Après'], ['probleme', 'Problème']].map(([k, t]) => `<button data-act="pfilt" data-v="${k}" class="${pFilt === k ? 'on' : ''}" style="font-size:13px">${t}</button>`).join('')}</div>
      ${shown.length ? `<div class="grid" style="grid-template-columns:repeat(4,1fr);margin-top:8px">${shown.map(p => `<div><img id="g-${p.id}" alt=""><span>${{ avant: 'AV', apres: 'AP', probleme: '!' }[p.type]} ${clock(p.prise_le)}</span></div>`).join('')}</div>` : '<div class="free" style="margin-top:8px">Pas de photo.</div>'}
      <span class="mono sec">Notes</span>
      ${ns.length ? ns.map(n => `<div class="note"><div class="m"><b style="color:var(--ink)">${esc(S.employe(n.employe_id).prenom)}</b><span>${ddmm(S.iso(new Date(n.ecrite_le)))} · ${clock(n.ecrite_le)}</span></div>${esc(n.texte)}</div>`).join('') : '<div class="free">Pas de note.</div>'}
      <button data-act="suppr" data-id="${id}" style="display:block;margin:26px auto 0;color:var(--red);font-weight:600;font-size:14.5px;padding:10px">Supprimer le chantier</button>
      </div>`;
  }
  // ---------- PATRON : NOUVEAU / MODIFIER UN CHANTIER (jamais de prix) ----------
  const CK_FIN_DE_BAIL = [['Cuisine', 'Four intérieur et plaques'], ['Cuisine', 'Frigo et congélateur'], ['Cuisine', 'Hotte et filtre'],
    ['Salle de bain', 'Joints silicone', 'Souvent oublié'], ['Salle de bain', 'Calcaire robinets et paroi'], ['Salle de bain', 'Miroir et armoire de toilette'], ['Salle de bain', 'Grille de ventilation'],
    ['Salon', 'Fenêtres et cadres'], ['Salon', 'Stores'], ['Salon', 'Plinthes'], ['Salon', 'Prises et interrupteurs']].map(([piece, libelle, aide]) => ({ piece, libelle, aide }));
  const equipeActive = () => S.membres().filter(m => m.actif && m.role !== 'patron');
  function vForm(id) {
    const c = id ? S.chantier(id) : null; if (id && !c) return vPJour();
    const v = c || { service: 'fin_de_bail', titre: '', adresse: '', npa_ville: '1530 Payerne', precision_adresse: '', date: today(), heure_debut: '08:00', heure_fin: '12:00', extreme_urgent: false, a_ne_pas_faire: [], acces: '', contact_nom: '', contact_tel: '', equipe: [] };
    const hasCk = c && S.checklist(c.id).length;
    const inp = (k, ph, type = 'text', extra = '') => `<input class="in" id="f-${k}" type="${type}" placeholder="${ph}" value="${esc(v[k] || '')}" ${extra}>`;
    const membres = equipeActive();
    return `<div class="scr form" style="padding-bottom:120px"><div style="display:flex;justify-content:space-between;align-items:center"><a class="back" href="${c ? '#/c/' + c.id : '#/'}" style="font-weight:500">Annuler</a><span class="mono">${c ? 'Modifier' : 'Nouveau'}</span></div>
      <div class="title" style="font-size:24px">${c ? 'Modifier le chantier' : 'Nouveau chantier'}</div>
      <span class="fl">Service</span>
      <div class="chips" id="f-svc">${Object.entries(SERVICE).map(([k, t]) => `<button type="button" data-act="fsvc" data-v="${k}" class="${v.service === k ? 'on' : ''}"><i style="background:${col(k)}"></i>${t}</button>`).join('')}</div>
      <span class="fl">Titre</span>${inp('titre', 'Ex. TEST – Fin de bail Mme Démo')}
      <span class="fl">Adresse</span>${inp('adresse', 'Rue et numéro')}
      <div class="two">${inp('npa_ville', 'NPA et ville')}${inp('precision_adresse', 'Étage, porte…')}</div>
      <span class="fl">Quand</span>
      <div class="two">${inp('date', '', 'date')}</div>
      <div class="two">${inp('heure_debut', '', 'time')}${inp('heure_fin', '', 'time')}</div>
      <div class="card" style="margin-top:4px"><button type="button" class="li" data-act="ftg" data-k="urg" style="width:100%">Extrême urgent<span class="sw ${v.extreme_urgent ? 'on' : ''}" id="f-urg"></span></button></div>
      <span class="fl">Qui y va</span>
      ${membres.length ? `<div class="chips" id="f-qui">${membres.map(m => `<button type="button" data-act="fqui" data-v="${m.id}" class="${(v.equipe || []).includes(m.id) ? 'on' : ''}">${esc(m.prenom)}</button>`).join('')}</div>` : '<div class="free">Personne dans l\'équipe pour l\'instant. Accepte d\'abord les membres dans Équipe.</div>'}
      <span class="fl">À ne pas faire <span style="text-transform:none;letter-spacing:0;font-family:inherit;font-weight:500">· une chose par ligne</span></span>
      <textarea class="in" id="f-anpf" rows="3" placeholder="Ex. Ne pas toucher au parquet">${esc((v.a_ne_pas_faire || []).join('\n'))}</textarea>
      <span class="fl">Accès</span>${inp('acces', 'Ex. clé chez la concierge')}
      <span class="fl">Contact sur place</span>
      <div class="two">${inp('contact_nom', 'Nom')}${inp('contact_tel', 'Téléphone', 'tel')}</div>
      ${hasCk ? '' : `<div id="f-ckrow" style="${v.service === 'fin_de_bail' ? '' : 'display:none'}"><span class="fl">Checklist</span><div class="card"><button type="button" class="li" data-act="ftg" data-k="ck" style="width:100%;text-align:left"><span>Checklist type Fin de bail<br><span class="sub" style="font-size:12px">11 points · cuisine, salle de bain, salon</span></span><span class="sw on" id="f-ck"></span></button></div></div>`}
      <div class="hint">Aucun prix ici : l'app ne connaît ni les montants, ni les factures.</div>
      </div><div class="foot"><button class="btn pri" data-act="fsave" data-id="${c ? c.id : ''}">${c ? 'Enregistrer' : 'Créer le chantier'}</button></div>`;
  }
  function saveForm(id) {
    const g = k => (document.getElementById('f-' + k) || {}).value; const t = k => (g(k) || '').trim();
    const svc = document.querySelector('#f-svc .on'); const qui = [...document.querySelectorAll('#f-qui .on')].map(b => b.dataset.v);
    const c = { id: id || undefined, service: svc ? svc.dataset.v : 'fin_de_bail', titre: t('titre'), adresse: t('adresse'), npa_ville: t('npa_ville'), precision_adresse: t('precision_adresse') || null,
      date: g('date'), heure_debut: g('heure_debut'), heure_fin: g('heure_fin'), extreme_urgent: document.getElementById('f-urg').classList.contains('on'),
      a_ne_pas_faire: t('anpf').split('\n').map(x => x.trim()).filter(Boolean), acces: t('acces') || null, contact_nom: t('contact_nom') || null, contact_tel: t('contact_tel') || null };
    if (!c.titre || !c.adresse || !c.npa_ville) return toast('Il manque le titre ou l\'adresse');
    if (!c.date || !c.heure_debut || !c.heure_fin) return toast('Il manque la date ou les heures');
    if (c.heure_fin <= c.heure_debut) return toast('La fin doit être après le début');
    const ckOn = document.getElementById('f-ck'); const ck = ckOn && ckOn.classList.contains('on') && c.service === 'fin_de_bail' ? CK_FIN_DE_BAIL : null;
    const nid = S.enregistrerChantier(c, qui, ck);
    location.hash = '#/c/' + nid; toast(id ? 'Chantier modifié' : `Chantier créé${qui.length ? ' · visible chez ' + qui.map(q => S.employe(q).prenom).join(', ') : ''}`);
  }
  function sheetEquipe(cid) {
    const c = S.chantier(cid); const sel = new Set(c.equipe || []); const ms = equipeActive();
    openSheet(`<div class="title" style="font-size:22px">Qui y va ?</div><div class="sub">Le chantier apparaît sur leur téléphone dès que tu enregistres.</div>
      ${ms.length ? `<div class="card" style="margin-top:12px" id="eqs">${ms.map((m, i) => `<button class="chk" data-v="${m.id}" style="width:100%"><span class="av ${['', 'b', 'c'][i % 3]}" style="width:30px;height:30px;margin:0;border:0">${esc(m.initiales)}</span><b style="font-weight:600">${esc(m.prenom)}</b><span class="box ${sel.has(m.id) ? 'on' : ''}">✓</span></button>`).join('')}</div>` : '<div class="free" style="margin-top:12px">Personne dans l\'équipe pour l\'instant. Accepte d\'abord les membres dans Équipe.</div>'}
      <button class="btn pri" style="margin-top:14px" id="save">Enregistrer</button><button class="btn sec2" style="margin-top:8px" data-act="close">Annuler</button>`, sh => {
      const lab = () => { sh.querySelector('#save').textContent = `Enregistrer · ${sel.size} personne${sel.size > 1 ? 's' : ''}`; }; lab();
      const box = sh.querySelector('#eqs'); if (box) box.onclick = e => { const b = e.target.closest('.chk'); if (!b) return; const v = b.dataset.v; sel.has(v) ? sel.delete(v) : sel.add(v); b.querySelector('.box').classList.toggle('on', sel.has(v)); lab(); };
      sh.querySelector('#save').onclick = () => { S.setEquipe(cid, [...sel]); closeSheet(); render(); toast('C\'est enregistré'); };
    });
  }
  function sheetSuppr(cid) {
    const c = S.chantier(cid); const nh = S.tousPointages(cid).length;
    openSheet(`<div class="title" style="font-size:22px">Supprimer ce chantier ?</div>
      <div class="sub" style="font-size:14px;margin-top:6px;line-height:1.45">« ${esc(c.titre)} » disparaît pour tout le monde, avec ses <b style="color:var(--ink)">heures, photos, notes et checklist</b>. On ne peut pas revenir en arrière.</div>
      ${nh ? `<div class="hint" style="background:var(--orange-soft);color:var(--orange)">Attention : ${nh} pointage${nh > 1 ? 's' : ''} d'heures sur ce chantier ${nh > 1 ? 'seront effacés' : 'sera effacé'}.</div>` : ''}
      <button class="btn red" style="margin-top:14px" id="del">Supprimer définitivement</button><button class="btn sec2" style="margin-top:8px" data-act="close">Garder</button>`, sh => {
      sh.querySelector('#del').onclick = () => { S.supprimerChantier(cid); closeSheet(); location.hash = '#/'; toast('Chantier supprimé'); };
    });
  }

  let hOff = 0;
  function vPHeures() {
    const m = S.addDays(monday(new Date()), hOff * 7); const fin = S.addDays(m, 7).getTime();
    const ps = S.tousPointages().filter(p => p.debut >= m.getTime() && p.debut < fin);
    const urgent = p => { const c = S.chantier(p.chantier_id); return c && c.extreme_urgent; };
    let N = 0, U = 0; ps.forEach(p => urgent(p) ? (U += lenP(p)) : (N += lenP(p)));
    const gens = S.membres().filter(e => ps.some(p => p.employe_id === e.id));
    const corr = ps.filter(p => p.corrige);
    return `<div class="scr"><span class="mono">Semaine ${weekNo(m)} · ${m.getDate()} – ${S.addDays(m, 6).getDate()} ${['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'][S.addDays(m, 6).getMonth()]}</span>
      <div class="wtop"><div class="title">Heures de l'équipe</div><div class="arrows"><button data-act="hwk" data-d="-1">‹</button><button data-act="hwk" data-d="1">›</button></div></div>
      <div class="card" style="margin-top:12px"><div class="tot" style="margin-top:0;border-top:0"><div><span class="mono">Normales</span><b>${dur(N)}</b></div><div><span class="mono" style="color:var(--red)">Extrême urgent</span><b>${dur(U)}</b></div></div></div>
      <span class="mono sec">Par personne</span>
      ${gens.length ? `<div class="card">${gens.map((e, i) => { const mine = ps.filter(p => p.employe_id === e.id); const n = mine.filter(p => !urgent(p)).reduce((a, p) => a + lenP(p), 0); const u = mine.filter(urgent).reduce((a, p) => a + lenP(p), 0); const nc = new Set(mine.map(p => p.chantier_id)).size; const k = mine.filter(p => p.corrige).length;
        return `<div class="hr"><span class="av ${['', 'b', 'c'][i % 3]}" style="width:30px;height:30px;margin:0;border:0">${esc(e.initiales)}</span><div><div class="n">${esc(e.prenom)}</div><div class="d">${nc} chantier${nc > 1 ? 's' : ''}${k ? ` · <span style="color:var(--orange)">${k} heure${k > 1 ? 's' : ''} corrigée${k > 1 ? 's' : ''}</span>` : ''}</div></div><span class="v">${dur(n)}${u ? `<small>+ ${dur(u)} URGENT</small>` : ''}</span></div>`; }).join('')}</div>` : '<div class="free">Pas d\'heures cette semaine.</div>'}
      ${corr.length ? `<span class="mono sec">Heures corrigées · ${corr.length}</span><div class="card">${corr.map(p => { const c = S.chantier(p.chantier_id); return `<button class="hr" data-go="#/c/${p.chantier_id}" style="width:100%;text-align:left"><div><div class="n">${esc(S.employe(p.employe_id).prenom)} · ${JC[new Date(p.debut).getDay()].toLowerCase()}. ${new Date(p.debut).getDate()}</div><div class="d">${c ? esc(c.adresse) : ''} · ${esc(p.raison_correction || '')}<br>avant ${p.debut_avant ? clock(p.debut_avant) : '?'} – ${p.fin_avant ? clock(p.fin_avant) : 'en cours'} → ${clock(p.debut)} – ${p.fin ? clock(p.fin) : 'en cours'}</div></div><span class="v">${dur(lenP(p))}</span></button>`; }).join('')}</div>` : ''}
      <div class="hint">Ici, seulement des heures. Le calcul en francs se fait à part.</div>
      </div>${tabs('heures')}`;
  }
  function vEquipe() {
    const ms = S.membres().filter(m => m.id !== S.moi().id);
    const by = st => ms.filter(m => m.statut === st);
    const row = (m, i, acts) => `<div class="mem"><span class="av ${['', 'b', 'c'][i % 3]}">${esc(m.initiales)}</span><div style="min-width:0"><div class="n">${esc(m.prenom)}</div><div class="d" style="overflow:hidden;text-overflow:ellipsis">${esc(m.email || '')}</div></div><div class="acc">${acts}</div></div>`;
    const att = by('attente'), act = by('actif'), off = ms.filter(m => m.statut === 'desactive' || m.statut === 'refuse');
    return `<div class="scr"><div class="title">Équipe</div><div class="sub">Envoie le lien de l'app : chacun crée son compte, tu acceptes.</div>
      <div class="card" style="margin-top:12px"><button class="link" data-act="share" style="width:100%"><span>Lien de l'app</span><span style="color:var(--green-ink);font-weight:600">Partager</span></button></div>
      ${att.length ? `<span class="mono sec">En attente · ${att.length}</span><div class="card">${att.map((m, i) => row(m, i, `<button class="n2" data-act="statut" data-id="${m.id}" data-v="refuse">Refuser</button><button class="y" data-act="statut" data-id="${m.id}" data-v="actif">Accepter</button>`)).join('')}</div>` : ''}
      <span class="mono sec">Actifs · ${act.length}</span>
      ${act.length ? `<div class="card">${act.map((m, i) => row(m, i, `<button class="n2" data-act="statut" data-id="${m.id}" data-v="desactive">Désactiver</button>`)).join('')}</div>` : '<div class="free">Personne pour l\'instant.</div>'}
      ${off.length ? `<span class="mono sec">Accès coupé · ${off.length}</span><div class="card">${off.map((m, i) => row(m, i, `<button class="n2" data-act="statut" data-id="${m.id}" data-v="actif">Réactiver</button>`)).join('')}</div>` : ''}
      <span class="mono sec">Mon compte</span>
      <div class="card"><div class="li">Envoyé au serveur<span class="v">${S.attente() ? `${S.attente()} en attente` : (S.synchro() ? 'à jour · ' + clock(S.synchro()) : '…')}</span></div><button class="li" data-go="#/installer">Aide à l'installation<span class="v">›</span></button><button class="li" data-act="logout" style="color:var(--red);justify-content:center;font-weight:600">Se déconnecter</button></div>
      </div>${tabs('equipe')}`;
  }

  // ---------- CONNEXION ----------
  function vLogin(err) {
    return `<div class="scr login"><div class="ill" style="width:64px;height:64px;border-radius:16px;background:var(--green);color:#fff;font-weight:800;font-size:30px;display:grid;place-items:center">M</div>
      <div class="title" style="margin-top:18px">Malo · équipe</div><div class="sub">Connecte-toi, ou crée ton compte si tu es nouveau.</div>${window.MALO_SANS_STOCKAGE ? '<div class="hint" style="margin-top:12px">Ton navigateur bloque l\'enregistrement sur le téléphone : l\'app marche, mais il faudra te reconnecter à chaque ouverture. Pour l\'éviter, autorise les cookies pour ce site dans les réglages du navigateur.</div>' : ''}
      <form id="lg" style="margin-top:18px"><input type="email" id="le" autocomplete="username" placeholder="E-mail" required>
      <input type="password" id="lp" autocomplete="current-password" placeholder="Mot de passe" required>
      ${err ? `<div class="dont" style="margin-top:10px">${esc(err)}</div>` : ''}
      <button class="btn pri" style="margin-top:14px" type="submit">Se connecter</button></form>
      <div class="sub" style="text-align:center;margin-top:18px">Nouveau dans l'équipe ?</div>
      <button class="btn sec2" style="margin-top:8px" data-act="go" data-to="#/inscription">Créer mon compte</button></div>`;
  }
  function vInscription(err) {
    return `<div class="scr login"><a class="back" href="#/">‹ Se connecter</a>
      <div class="title" style="margin-top:10px">Créer mon compte</div><div class="sub">Le patron reçoit ta demande et l'accepte. Ensuite tu vois tes chantiers.</div>
      <form id="ins" style="margin-top:18px"><input id="ip" autocomplete="given-name" placeholder="Prénom" required>
      <input type="email" id="ie" autocomplete="username" placeholder="E-mail" required>
      <input type="password" id="iw" autocomplete="new-password" placeholder="Mot de passe (8 caractères minimum)" minlength="8" required>
      ${err ? `<div class="dont" style="margin-top:10px">${esc(err)}</div>` : ''}
      <button class="btn pri" style="margin-top:14px" type="submit">Envoyer ma demande</button></form></div>`;
  }
  function vPasActive() {
    const st = S.statut && S.statut();
    const coupe = st === 'desactive' || st === 'refuse';
    return `<div class="scr login"><div class="ill" style="width:56px;height:56px;border-radius:50%;background:${coupe ? 'var(--red-soft)' : 'var(--green-soft)'};color:${coupe ? 'var(--red)' : 'var(--green-ink)'};display:grid;place-items:center;font-size:24px">${coupe ? '×' : '⏳'}</div>
      <div class="title" style="margin-top:14px">${coupe ? 'Accès coupé' : 'Demande envoyée'}</div><div class="sub" style="margin-top:6px">${coupe ? 'Ton accès à l\'app d\'équipe a été coupé par le patron.' : `Le patron doit accepter ton compte (${esc(S.email())}). Reviens ici ensuite : tes chantiers apparaîtront.`}</div>
      <button class="btn sec2" style="margin-top:18px" data-act="resync">Réessayer</button><button class="btn sec2" style="margin-top:8px;color:var(--red)" data-act="logout">Se déconnecter</button></div>`;
  }

  // ---------- ROUTAGE ----------
  async function render() {
    clearInterval(timer);
    if (S.needsLogin && S.needsLogin()) { $app.innerHTML = location.hash === '#/inscription' ? vInscription() : vLogin(); return; }
    if (S.enregistre && S.synchro() && !S.enregistre()) { $app.innerHTML = vPasActive(); return; }
    const h = location.hash.replace(/^#\/?/, '');
    const p = h.split('/');
    let html;
    if (patron() && (p[0] === 'nouveau' || (p[0] === 'c' && p[2] === 'modifier'))) { $app.innerHTML = vForm(p[0] === 'nouveau' ? null : p[1]); return; }
    if (patron() && !(p[0] === 'c' && p[2]) && ['', 'heures', 'equipe', 'c', 'moi', 'notifs'].includes(p[0])) {
      $app.innerHTML = p[0] === 'heures' ? vPHeures() : p[0] === 'equipe' ? vEquipe() : p[0] === 'c' ? vPChantier(p[1]) : vPJour();
      return;
    }
    if (p[0] === 'semaine') html = vSemaine();
    else if (p[0] === 'heures') html = vHeures();
    else if (p[0] === 'moi') html = vMoi();
    else if (p[0] === 'notifs') html = vNotifs();
    else if (p[0] === 'installer') html = vInstaller();
    else if (p[0] === 'c' && p[2] === 'checklist') html = vChecklist(p[1]);
    else if (p[0] === 'c' && p[2] === 'photos') html = vPhotos(p[1]);
    else if (p[0] === 'c' && p[2] === 'galerie') html = await vGalerie(p[1]);
    else if (p[0] === 'c') html = vFiche(p[1]);
    else html = vAujourdhui();
    $app.innerHTML = html;
    const ch = document.getElementById('chrono');
    if (ch) timer = setInterval(() => { const o = S.pointageOuvert(); if (o) ch.textContent = dur(Date.now() - o.debut); }, 20000);
  }
  let lastRoute = location.hash;
  window.addEventListener('hashchange', () => {
    const base = r => r.split('/').slice(0, 3).join('/');
    if (base(location.hash) !== base(lastRoute)) { phType = null; phPiece = null; menuPt = null; if (!/\/photos$/.test(location.hash)) lastThumb = null; }
    lastRoute = location.hash; window.scrollTo(0, 0); render();
  });
  window.addEventListener('store-change', () => { if (!document.querySelector('.sheet') && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) render(); });
  window.addEventListener('online', render); window.addEventListener('offline', render);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });

  document.addEventListener('click', async e => {
    const g = e.target.closest('[data-go]'); if (g) { location.hash = g.dataset.go; return; }
    const b = e.target.closest('[data-act]'); if (!b || b.tagName === 'INPUT') return;
    const a = b.dataset.act;
    if (a === 'commencer') { S.commencer(b.dataset.id); render(); toast('Bon travail ! Le temps démarre.'); }
    else if (a === 'terminer') { if (confirm('Terminer ce chantier ?')) { S.terminer(); render(); toast('Chantier terminé'); } }
    else if (a === 'wk') { wkOffset += Number(b.dataset.d); wkSel = null; render(); }
    else if (a === 'day') { wkSel = b.dataset.d; render(); }
    else if (a === 'room') { const r = b.dataset.r; const cur = document.querySelector(`[data-act="allroom"][data-r="${CSS.escape(r)}"]`); openRooms[r] = !cur; render(); }
    else if (a === 'allroom') { const id = location.hash.split('/')[2]; S.checklist(id).filter(k => k.piece === b.dataset.r && k.etat === 'a_faire').forEach(k => S.setPoint(k.id, 'fait')); openRooms[b.dataset.r] = false; render(); }
    else if (a === 'tick') { const id = location.hash.split('/')[2]; const k = S.checklist(id).find(x => x.id === b.dataset.k); S.setPoint(k.id, k.etat === 'a_faire' ? 'fait' : 'a_faire'); menuPt = null; render(); }
    else if (a === 'menu') { menuPt = menuPt === b.dataset.k ? null : b.dataset.k; render(); }
    else if (a === 'set') { S.setPoint(b.dataset.k, b.dataset.e); menuPt = null; render(); if (b.dataset.e === 'souci') toast('Souci signalé · ajoute une photo « Problème »'); }
    else if (a === 'ptype') { phType = b.dataset.v; render(); }
    else if (a === 'ppiece') { phPiece = b.dataset.v; render(); }
    else if (a === 'note') sheetNote(b.dataset.id);
    else if (a === 'corr') sheetCorr(b.dataset.p);
    else if (a === 'pref') { const k = b.dataset.k; S.setPref(k, !S.prefs()[k]); render(); }
    else if (a === 'toutlu') { S.toutLu(); render(); }
    else if (a === 'go') location.hash = b.dataset.to;
    else if (a === 'notifs') toast(S.mode === 'demo' ? 'Les notifications marcheront une fois l\'app branchée au serveur.' : 'Demande envoyée');
    else if (a === 'logout') { if (confirm('Se déconnecter ? Les photos et heures pas encore envoyées seront perdues.' + (S.attente && S.attente() ? ` (${S.attente()} en attente)` : ''))) { S.logout(); location.hash = '#/'; render(); } }
    else if (a === 'resync') { await S.sync(); render(); }
    else if (a === 'fsvc') { document.querySelectorAll('#f-svc button').forEach(x => x.classList.toggle('on', x === b)); const r = document.getElementById('f-ckrow'); if (r) r.style.display = b.dataset.v === 'fin_de_bail' ? '' : 'none'; }
    else if (a === 'fqui') b.classList.toggle('on');
    else if (a === 'ftg') document.getElementById('f-' + b.dataset.k).classList.toggle('on');
    else if (a === 'fsave') saveForm(b.dataset.id);
    else if (a === 'equipe') sheetEquipe(b.dataset.id);
    else if (a === 'suppr') sheetSuppr(b.dataset.id);
    else if (a === 'pfilt') { pFilt = b.dataset.v; render(); }
    else if (a === 'hwk') { hOff += Number(b.dataset.d); render(); }
    else if (a === 'statut') { const m = S.membres().find(x => x.id === b.dataset.id); const v = b.dataset.v;
      const q = { actif: `Accepter ${m.prenom} dans l'équipe ?`, refuse: `Refuser la demande de ${m.prenom} ?`, desactive: `Couper l'accès de ${m.prenom} ? Il ne verra plus rien.` }[v];
      if (v === 'actif' && m.statut === 'attente' ? true : confirm(q)) { S.setStatut(m.id, v); render(); toast(v === 'actif' ? `${m.prenom} fait partie de l'équipe` : 'C\'est fait'); } }
    else if (a === 'share') { const url = location.origin + location.pathname; if (navigator.share) navigator.share({ title: 'Malo · équipe', text: 'Voici l\'app de l\'équipe Malo Nettoyage : ouvre le lien et crée ton compte.', url }).catch(() => {}); else { navigator.clipboard.writeText(url); toast('Lien copié'); } }
    else if (a === 'reset') { if (confirm('Effacer la démo et recommencer avec les chantiers fictifs ?')) { await S.reset(); openRooms = {}; lastThumb = null; location.hash = '#/'; render(); } }
  });
  document.addEventListener('submit', async e => {
    if (e.target.id === 'ins') {
      e.preventDefault(); const f = e.target; const b = f.querySelector('button'); b.disabled = true; b.textContent = 'Envoi…';
      try { await S.inscrire(f.querySelector('#ip').value.trim(), f.querySelector('#ie').value.trim(), f.querySelector('#iw').value); location.hash = '#/'; render(); }
      catch (err) { $app.innerHTML = vInscription(navigator.onLine ? err.message : 'Pas de réseau. Réessaie quand tu as du réseau.'); }
      return;
    }
    if (e.target.id !== 'lg') return; e.preventDefault();
    const b = e.target.querySelector('button'); b.disabled = true; b.textContent = 'Connexion…';
    try { await S.login(e.target.querySelector('#le').value.trim(), e.target.querySelector('#lp').value); location.hash = '#/'; render(); }
    catch (err) { $app.innerHTML = vLogin(/invalid/i.test(err.message) ? 'E-mail ou mot de passe incorrect.' : (navigator.onLine ? err.message : 'Pas de réseau. Réessaie quand tu as du réseau.')); }
  });
  document.addEventListener('change', e => { const i = e.target; if (i.dataset && i.dataset.act === 'shoot' && i.files[0]) shoot(i.dataset.id, i.files[0]).catch(() => toast('La photo n\'a pas pu être gardée')); });

  if (S.mode === 'demo') { const d = document.createElement('div'); d.className = 'demo'; d.textContent = 'DÉMO · CLIENTS FICTIFS'; document.body.appendChild(d); }
  try { if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
  render();
})();
