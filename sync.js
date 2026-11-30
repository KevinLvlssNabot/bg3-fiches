// Synchronisation des routes avec un repo GitHub privé.
// Le jeton reste dans le navigateur de l'appareil (clé séparée). Il ne part jamais dans « Exporter ».
(function () {
  const OWNER = 'KevinLvlssNabot', REPO = 'bg3-fiches-saves', FILE = 'routes.json';
  const API = 'https://api.github.com/repos/' + OWNER + '/' + REPO + '/contents/' + FILE;
  const TK = 'bg3-fiches-token', META = 'bg3-fiches-sync';
  const app = window.BG3_APP;
  if (!app) return;

  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* ignore */ } };
  const token = () => get(TK) || '';
  const hash = (str) => { let x = 5381; for (let i = 0; i < str.length; i++) x = ((x << 5) + x + str.charCodeAt(i)) | 0; return str.length + ':' + x; };
  const snap = () => hash(JSON.stringify(app.data()));
  const enc = (str) => btoa(unescape(encodeURIComponent(str)));
  const dec = (b64) => decodeURIComponent(escape(atob(b64.replace(/\s/g, ''))));
  const hhmm = () => new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

  // savedAt = date de la dernière modification locale ; syncedAt = savedAt de la version en ligne connue ;
  // dirty = des modifications locales ne sont pas encore envoyées (aucune comparaison d'horloges entre appareils).
  let meta = { savedAt: 0, syncedAt: 0, dirty: false, snap: snap() };
  try { const m = JSON.parse(get(META)); if (m && typeof m.savedAt === 'number') meta = m; } catch (e) { /* ignore */ }
  const saveMeta = () => set(META, JSON.stringify(meta));
  let sha = null, timer = null, busy = false, loading = false, paused = false;

  // ---------- interface ----------
  const btn = document.createElement('button'); btn.id = 'syncBtn';
  const top = document.querySelector('header.top'); top.append(btn);
  const status = (text, bad) => { btn.textContent = '⟳ ' + text; btn.style.borderColor = bad ? 'var(--con)' : ''; btn.title = 'Synchronisation avec le repo privé ' + REPO; };
  const dlg = document.createElement('dialog'); dlg.id = 'syncDlg';
  dlg.innerHTML = '<form method="dialog"><h3>Synchronisation</h3>'
    + '<p class="muted">Les routes, les choix, les notes et les liens sont enregistrés dans le repo privé <b>' + REPO + '</b>. '
    + 'Collez ici un jeton GitHub qui a le droit « Contents : lecture et écriture » sur ce repo seulement. Le jeton reste dans ce navigateur.</p>'
    + '<input type="password" id="syncTok" placeholder="Jeton GitHub" autocomplete="off" style="width:100%">'
    + '<p class="muted" id="syncInfo"></p>'
    + '<div class="row"><button value="save" class="on">Enregistrer le jeton</button><button value="now">Synchroniser maintenant</button><button value="clear">Retirer le jeton</button><button value="close">Fermer</button></div></form>';
  document.body.append(dlg);
  btn.onclick = () => { dlg.querySelector('#syncTok').value = ''; dlg.querySelector('#syncInfo').textContent = token() ? 'Un jeton est enregistré sur cet appareil.' : 'Aucun jeton sur cet appareil.'; dlg.showModal(); };
  dlg.onclose = () => {
    const v = dlg.returnValue, t = dlg.querySelector('#syncTok').value.trim();
    if (v === 'save' && t) { set(TK, t); paused = false; start(); }
    else if (v === 'now') { paused = false; start(); }
    else if (v === 'clear') { set(TK, null); sha = null; status('Non synchronisé'); }
  };

  // ---------- échanges ----------
  const call = (method, body) => fetch(API, { method, cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token() }, body: body ? JSON.stringify(body) : undefined });
  const fail = (e) => { const c = String(e && e.message); status(c === '401' || c === '403' ? 'Jeton refusé' : c === '404' ? 'Repo non trouvé' : 'Hors ligne', true); };
  const dirty = () => !!meta.dirty;
  const hasContent = () => { const d = app.data(); return d.links.length > 0 || d.routes.some((r) => r.steps.length || r.notes); };

  async function pull() {
    const r = await call('GET');
    if (r.status === 404) { sha = null; return null; } // pas encore de sauvegarde (ou jeton sans accès au repo)
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json(); sha = j.sha;
    return JSON.parse(dec(j.content));
  }

  async function push() {
    if (!token() || busy || paused) return;
    busy = true; status('Envoi…');
    try {
      const sent = meta.savedAt || Date.now(), sentSnap = meta.snap;
      const body = { message: 'Sauvegarde des routes', content: enc(JSON.stringify(Object.assign({ savedAt: sent }, app.data()), null, 1)) };
      if (sha) body.sha = sha;
      const r = await call('PUT', body);
      if (r.status === 409 || r.status === 422) { busy = false; return start(); } // la version en ligne a changé
      if (!r.ok) throw new Error(String(r.status));
      sha = (await r.json()).content.sha;
      meta.savedAt = Math.max(meta.savedAt, sent); meta.syncedAt = sent; if (meta.snap === sentSnap) meta.dirty = false; saveMeta();
      status('Synchronisé ' + hhmm());
    } catch (e) { fail(e); }
    busy = false;
    if (dirty() && !paused && btn.textContent.indexOf('Synchronisé') > 0) schedule();
  }

  function adopt(remote) {
    loading = true; app.load(remote); loading = false;
    clearTimeout(timer); timer = null;
    meta = { savedAt: remote.savedAt || 0, syncedAt: remote.savedAt || 0, dirty: false, snap: snap() }; saveMeta();
    status('Synchronisé ' + hhmm());
  }

  async function start() {
    if (!token()) { status('Non synchronisé'); return; }
    if (busy) return;
    busy = true; status('Lecture…');
    let remote;
    try { remote = await pull(); } catch (e) { busy = false; fail(e); return; }
    busy = false;
    if (!remote) { if (!meta.savedAt) meta.savedAt = Date.now(); meta.dirty = true; saveMeta(); return push(); }
    const remoteNew = (remote.savedAt || 0) !== meta.syncedAt;
    if (!remoteNew) { if (dirty()) return push(); status('Synchronisé ' + hhmm()); return; }
    const localAtRisk = dirty() || (meta.syncedAt === 0 && hasContent());
    if (!localAtRisk) return adopt(remote);
    const when = remote.savedAt ? new Date(remote.savedAt).toLocaleString('fr-FR') : 'date inconnue';
    if (confirm('La sauvegarde en ligne (' + when + ') est différente des routes de cet appareil.\n\nOK : charger la sauvegarde en ligne. Les routes de cet appareil sont remplacées.\nAnnuler : garder les routes de cet appareil.')) return adopt(remote);
    if (confirm('Remplacer la sauvegarde en ligne par les routes de cet appareil ?\n\nOK : remplacer la sauvegarde en ligne.\nAnnuler : ne rien envoyer. La synchronisation est en pause.')) { meta.savedAt = Math.max(Date.now(), (remote.savedAt || 0) + 1); meta.dirty = true; saveMeta(); return push(); }
    paused = true; status('En pause', true);
  }

  function schedule() { clearTimeout(timer); timer = setTimeout(() => { timer = null; push(); }, 2500); }

  // Appelé par la page après chaque enregistrement local.
  window.BG3_SYNC = {
    changed() {
      if (loading) return;
      const now = snap();
      if (now === meta.snap) return;
      meta.snap = now; meta.dirty = true; meta.savedAt = Math.max(Date.now(), (meta.syncedAt || 0) + 1); saveMeta();
      if (token() && !paused) { status('Modifié…'); schedule(); }
    },
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { if (timer) { clearTimeout(timer); timer = null; push(); } }
    else if (token() && !paused && !busy && !timer) start();
  });
  start();
})();
