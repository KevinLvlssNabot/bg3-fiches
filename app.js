(function () {
  const D = window.BG3, KEY = 'bg3-fiches-v1', MAX = 12;
  const $ = (s) => document.querySelector(s);
  const h = (tag, props, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
    return e;
  };
  const cls = (id) => D.classes.find((c) => c.id === id);
  const fid = (c, s, level, name) => [c, s || '-', level, name].join('|');

  // Index de tous les éléments : id -> {cls, sub, level, name, desc, kind}
  const F = new Map();
  for (const c of D.classes) {
    for (const l of c.levels) for (const [name, desc, kind, fr, x] of l.features) F.set(fid(c.id, null, l.level, name), { cls: c.id, sub: null, level: l.level, name, desc, kind, fr: fr || name, tags: (x && x.tags) || [], options: (x && x.options) || [] });
    for (const s of c.subclasses) for (const l of s.levels) for (const [name, desc, kind, fr, x] of l.features) F.set(fid(c.id, s.id, l.level, name), { cls: c.id, sub: s.id, level: l.level, name, desc, kind, fr: fr || name, tags: (x && x.tags) || [], options: (x && x.options) || [] });
  }
  const findF = ([c, s, name]) => [...F.entries()].filter(([, f]) => f.cls === c && f.sub === s && f.name === name).sort((a, b) => a[1].level - b[1].level)[0]?.[0];
  const SUG = D.suggestions.map((s) => ({ ...s, a: findF(s.a), b: findF(s.b), auto: true })).filter((s) => s.a && s.b);

  // ---------- état ----------
  const newRoute = (name) => ({ id: 'r' + Date.now() + Math.random().toString(36).slice(2, 6), name, race: 'human', subrace: '', steps: [], subs: {} });
  D.classes.sort((a, b) => a.fr.localeCompare(b.fr, 'fr'));
  let S = { routes: [newRoute('Ma première route')], current: 0, links: [], showLines: true, visible: ['fighter', 'rogue', 'paladin', 'warlock'], tagFilter: [] };
  try { const raw = JSON.parse(localStorage.getItem(KEY)); if (raw && raw.routes && raw.routes.length) S = Object.assign(S, raw); } catch (e) { /* stockage indisponible */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } if (window.BG3_SYNC) window.BG3_SYNC.changed(); };
  const R = () => S.routes[S.current] || S.routes[0];
  let linking = false, picked = null, focus = null;

  const counts = (r) => r.steps.reduce((m, c) => (m[c] = (m[c] || 0) + 1, m), {});
  const hasF = (r, id, cn) => { const f = F.get(id); return f && (cn[f.cls] || 0) >= f.level && (!f.sub || r.subs[f.cls] === f.sub); };
  const label = (id) => { const f = F.get(id); if (!f) return '?'; const c = cls(f.cls); return c.fr + ' ' + f.level + ' · ' + f.fr; };
  const shown = () => { const r = R(); return D.classes.filter((c) => S.visible.includes(c.id) || r.steps.includes(c.id)); };
  const allLinks = () => [...S.links, ...SUG];

  // ---------- étiquettes (post-it) ----------
  const TAGS = new Map((window.BG3_TAGS || []).map((t) => [t.id, t]));
  const short = (t) => t.label.split(' (')[0];
  const pill = (id, n) => { const t = TAGS.get(id); return t ? h('span', { class: 'pill', style: '--t:' + t.color, title: t.label }, short(t) + (n ? ' ×' + n : '')) : null; };
  const pills = (tags) => (tags && tags.length ? h('span', { class: 'pills' }, tags.map((t) => pill(t))) : null);
  const filtering = () => S.tagFilter.length > 0;
  const hit = (tags) => (tags || []).some((t) => S.tagFilter.includes(t));
  const featHit = (f) => hit(f.tags) || f.options.some((o) => hit(o[3]));
  // Choix de la route : r.picks[idElement] = [noms anglais des options ou du don choisis]
  const picksOf = (id) => { const r = R(); if (!r.picks) r.picks = {}; return r.picks[id] || []; };
  const togglePick = (id, en) => { const r = R(), cur = picksOf(id); r.picks[id] = cur.includes(en) ? cur.filter((x) => x !== en) : [...cur, en]; update(); };
  const openOpts = new Set();
  const optNode = (id, [en, fr, desc, tags], compact) => { const on = picksOf(id).includes(en); return h('div', { class: 'opt' + (on ? ' chosen' : '') + (filtering() ? (hit(tags) ? ' hit' : ' miss') : ''), title: on ? 'Cliquer pour retirer ce choix' : 'Cliquer pour choisir cette option', onclick: (e) => { e.stopPropagation(); if (!linking) togglePick(id, en); } },
    h('b', { title: en }, (on ? '✔ ' : '') + (fr || en)), pills(tags), compact ? null : h('span', { class: 'd' + (desc ? '' : ' missing') }, desc || 'Effet non relevé. Voir le wiki.')); };
  const optList = (id, f) => { if (!f.options.length) return null; const mine = f.options.filter((o) => picksOf(id).includes(o[0]));
    return h('div', {}, mine.map((o) => optNode(id, o, false)),
      h('details', { class: 'opts', open: openOpts.has(id) || (filtering() && f.options.some((o) => hit(o[3]))) ? '' : null, onclick: (e) => e.stopPropagation(),
        ontoggle: (e) => { if (e.target.open) openOpts.add(id); else openOpts.delete(id); requestAnimationFrame(drawLines); } },
        h('summary', {}, f.options.length + ' options' + (mine.length ? ' · ' + mine.length + ' choisie' + (mine.length > 1 ? 's' : '') : ' · cliquer pour choisir')), f.options.map((o) => optNode(id, o, false)))); };
  const REPEAT_FEATS = ['Ability Improvement'];
  // Dons déjà pris dans les niveaux obtenus de la route : { nom anglais: ['Guerrier 4', ...] }. `except` ignore une case.
  const takenFeats = (r, except) => { const cn = counts(r), m = {};
    for (const [sid, names] of Object.entries(r.picks || {})) { const sf = F.get(sid); if (!sf || sf.kind !== 'don' || sid === except || !names[0] || !hasF(r, sid, cn)) continue; (m[names[0]] = m[names[0]] || []).push(cls(sf.cls).fr + ' ' + sf.level); }
    return m; };
  const featPick = (id, f) => { if (f.kind !== 'don' || !(D.feats || []).length) return null; const cur = picksOf(id)[0], ft = D.feats.find((x) => x[0] === cur), taken = takenFeats(R(), id);
    return h('div', { onclick: (e) => e.stopPropagation() },
      h('select', { class: 'featSel', onchange: (e) => { const r = R(); picksOf(id); if (e.target.value) r.picks[id] = [e.target.value]; else delete r.picks[id]; if (r.featStats) delete r.featStats[id]; update(); } },
        h('option', { value: '' }, 'Choisir un don…'), D.feats.map((x) => { const used = taken[x[0]] && !REPEAT_FEATS.includes(x[0]) && x[0] !== cur; return h('option', { value: x[0], selected: x[0] === cur ? '' : null, disabled: used ? '' : null }, (x[1] || x[0]) + (used ? ' (déjà pris : ' + taken[x[0]].join(', ') + ')' : '')); })),
      ft ? h('div', { class: 'opt chosen' }, pills(ft[3]), h('span', { class: 'd' }, ft[2] || 'Effet non relevé. Voir le wiki.')) : null,
      ft && ft[4] && ft[4].asi && !(Array.isArray(ft[4].asi.among) && ft[4].asi.among.length === 1) ? h('div', { class: 'asi' }, Array.from({ length: ft[4].asi.points }, (_, i) => {
        const allowed = ft[4].asi.among === 'any' ? AB.map((a) => a[0]) : ft[4].asi.among, val = ((R().featStats || {})[id] || [])[i] || '';
        return h('select', { class: 'featSel', 'data-f': 'asi|' + id + '|' + i, onchange: (e) => { const r = R(); if (!r.featStats) r.featStats = {}; const arr = (r.featStats[id] || []).slice(); arr[i] = e.target.value; r.featStats[id] = arr; update(); } },
          h('option', { value: '' }, '+1 à…'), AB.filter((a) => allowed.includes(a[0])).map((a) => h('option', { value: a[0], selected: a[0] === val ? '' : null }, '+1 ' + a[1]))); })) : null); };
  const pickedTags = (id, f) => { const p = picksOf(id); if (!p.length) return []; return f.kind === 'don' ? (D.feats || []).filter((x) => p.includes(x[0])).flatMap((x) => x[3] || []) : f.options.filter((o) => p.includes(o[0])).flatMap((o) => o[3] || []); };
  const pickedNames = (id, f) => { const p = picksOf(id); return f.kind === 'don' ? (D.feats || []).filter((x) => p.includes(x[0])).map((x) => x[1] || x[0]) : f.options.filter((o) => p.includes(o[0])).map((o) => o[1] || o[0]); };

  // ---------- sorts accessibles ----------
  // Niveau de classe -> niveaux de sorts qui deviennent accessibles (0 = sorts mineurs).
  const UNLOCK = {
    full: { 1: [0, 1], 3: [2], 5: [3], 7: [4], 9: [5], 11: [6] },
    half: { 2: [1], 5: [2], 9: [3] },
    pact: { 1: [0, 1], 3: [2], 5: [3], 7: [4], 9: [5] },
    third: { 3: [0, 1], 7: [2] },
  };
  const openSpells = new Set();
  // Sorts choisis : r.spellPicks['classe|type'] = [noms anglais]
  const spellPicks = (pk) => { const r = R(); if (!r.spellPicks) r.spellPicks = {}; return r.spellPicks[pk] || []; };
  const toggleSpell = (pk, en) => { const r = R(), cur = spellPicks(pk); r.spellPicks[pk] = cur.includes(en) ? cur.filter((x) => x !== en) : [...cur, en]; update(); };
  const spellRow = (pk, [en, fr, , school, desc, tags], compact) => { const on = spellPicks(pk).includes(en); return h('div', { class: 'opt spell' + (on ? ' chosen' : '') + (filtering() ? (hit(tags) ? ' hit' : ' miss') : ''), title: on ? 'Cliquer pour retirer ce sort' : 'Cliquer pour choisir ce sort', onclick: (e) => { e.stopPropagation(); if (!linking) toggleSpell(pk, en); } },
    h('b', { title: en }, (on ? '✔ ' : '') + (fr || en)), compact ? null : h('span', { class: 'k' }, school || ''), pills(tags), compact ? null : h('span', { class: 'd' + (desc ? '' : ' missing') }, desc || 'Effet non relevé. Voir le wiki.')); };
  const unlockLevel = (type, sl) => { for (const [lv, arr] of Object.entries(UNLOCK[type] || {})) if (arr.includes(sl)) return +lv; return 99; };
  // Sorts choisis que la route a vraiment obtenus : [{ cls, spell }]
  const gainedSpells = (r, cn) => { const out = [];
    for (const [pk, names] of Object.entries(r.spellPicks || {})) { const [cid, type] = pk.split('|'), c = cls(cid); if (!c) continue;
      if (type === 'third') { const sub = c.subclasses.find((x) => x.id === r.subs[cid]); if (!sub || sub.caster !== 'third') continue; }
      for (const en of names) { const sp = (D.spells || []).find((x) => x[0] === en); if (sp && (cn[cid] || 0) >= unlockLevel(type, sp[2])) out.push({ cls: c, spell: sp }); } }
    return out; };
  function spellBlocks(c, sub, lv) {
    const all = D.spells || [], out = [];
    if (!all.length) return out;
    const add = (type, listId, who) => {
      for (const sl of (UNLOCK[type] || {})[lv] || []) {
        const list = all.filter((x) => x[2] === sl && x[6].includes(listId)).sort((a, b) => (a[1] || a[0]).localeCompare(b[1] || b[0], 'fr'));
        if (!list.length) continue;
        const key = [c.id, lv, sl, listId].join('|'), any = list.some((x) => hit(x[5])), pk = c.id + '|' + type;
        const mine = list.filter((x) => spellPicks(pk).includes(x[0]));
        const open = openSpells.has(key) || (filtering() && any);
        out.push(h('details', { class: 'spells' + (filtering() ? (any ? ' hit' : ' miss') : ''), open: open ? '' : null, onclick: (e) => e.stopPropagation(),
          ontoggle: (e) => { if (e.target.open) { if (!openSpells.has(key)) { openSpells.add(key); update(); } } else { openSpells.delete(key); requestAnimationFrame(drawLines); } } },
          h('summary', {}, (sl === 0 ? 'Sorts mineurs' : 'Sorts de niveau ' + sl) + ' disponibles (' + list.length + ')' + who + (mine.length ? ' · ' + mine.length + ' choisi' + (mine.length > 1 ? 's' : '') : '')),
          open ? list.map((x) => spellRow(pk, x, false)) : null));
        if (!open && mine.length) out.push(h('div', { class: 'spellMine' }, mine.map((x) => spellRow(pk, x, true))));
      }
    };
    if (c.caster) add(c.caster, c.id, '');
    if (sub && sub.caster === 'third') add('third', all.some((x) => x[6].includes(sub.id)) ? sub.id : 'wizard', ' · liste du Magicien');
    return out;
  }

  function renderTags() {
    const cols = shown(), count = {};
    const bump = (tags) => { for (const t of new Set(tags || [])) count[t] = (count[t] || 0) + 1; };
    // Par classe affichée : le socle, plus la sous-classe choisie. Sans sous-classe choisie, toutes les sous-classes comptent.
    const subs = R().subs || {};
    for (const f of F.values()) if (cols.some((c) => c.id === f.cls) && (!f.sub || !subs[f.cls] || subs[f.cls] === f.sub)) { bump(f.tags); f.options.forEach((o) => bump(o[3])); }
    // Les sorts disponibles comptent aussi, cochés ou non : la barre montre ce qui existe dans la classe.
    const all = D.spells || [];
    const spellsOf = (type, listId) => { const lv = new Set(Object.values(UNLOCK[type] || {}).flat()); for (const sp of all) if (lv.has(sp[2]) && sp[6].includes(listId)) bump(sp[5]); };
    for (const c of cols) {
      if (c.caster) spellsOf(c.caster, c.id);
      for (const sub of c.subclasses) if (sub.caster === 'third' && (!subs[c.id] || subs[c.id] === sub.id)) spellsOf('third', all.some((x) => x[6].includes(sub.id)) ? sub.id : 'wizard');
    }
    $('#tagbar').replaceChildren(
      ...[...TAGS.values()].map((t) => h('button', { class: 'pill big' + (S.tagFilter.includes(t.id) ? ' on' : ''), style: '--t:' + t.color, title: t.label,
        onclick: () => { S.tagFilter = S.tagFilter.includes(t.id) ? S.tagFilter.filter((x) => x !== t.id) : [...S.tagFilter, t.id]; update(); } }, short(t) + ' ' + (count[t.id] || 0))),
      ...(filtering() ? [h('button', { onclick: () => { S.tagFilter = []; update(); } }, 'Effacer le filtre')] : []));
  }

  function renderFeats() {
    const feats = D.feats || [], box = $('#feats');
    if (!feats.length) { box.replaceChildren(); return; }
    const list = filtering() ? feats.filter((f) => hit(f[3])) : feats;
    const wasOpen = box.querySelector('details') ? box.querySelector('details').open : false;
    box.replaceChildren(h('details', { class: 'featsBox', open: wasOpen || (filtering() && list.length) ? '' : null },
      h('summary', {}, 'Dons (' + list.length + (filtering() ? ' avec ce post-it' : '') + ')'),
      h('div', { class: 'featGrid' }, list.map(([en, fr, desc, tags]) => h('div', { class: 'featCard' }, h('b', { title: en }, fr || en), pills(tags), h('span', { class: 'd' + (desc ? '' : ' missing') }, desc || 'Effet non relevé. Voir le wiki.'))))));
  }

  // ---------- caractéristiques ----------
  // Règles relevées sur bg3.wiki : 27 points ; base 8 à 15 ; 14 et 15 coûtent 2 points chacun ; un bonus +2 et un bonus +1 ;
  // les dons ne montent pas un score au-dessus de 20 ; bonus de maîtrise +2, +3 au niveau 5, +4 au niveau 9.
  const AB = [['str', 'Force', 'FOR'], ['dex', 'Dextérité', 'DEX'], ['con', 'Constitution', 'CON'], ['int', 'Intelligence', 'INT'], ['wis', 'Sagesse', 'SAG'], ['cha', 'Charisme', 'CHA']];
  const COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
  const CAST = { bard: 'cha', cleric: 'wis', druid: 'wis', paladin: 'cha', ranger: 'wis', sorcerer: 'cha', warlock: 'cha', wizard: 'int' };
  // Points de vie (bg3.wiki/wiki/Hit_points) : [PV de départ, PV par niveau suivant]. Le modificateur de Constitution s'ajoute à chaque niveau,
  // avec effet rétroactif. Le wiki ne décrit pas le multiclasse : la première classe donne les PV de départ, chaque niveau suivant donne les PV de sa classe.
  const HP = { barbarian: [12, 7], fighter: [10, 6], paladin: [10, 6], ranger: [10, 6], bard: [8, 5], cleric: [8, 5], druid: [8, 5], monk: [8, 5], rogue: [8, 5], warlock: [8, 5], sorcerer: [6, 4], wizard: [6, 4] };
  const defStats = () => ({ base: { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 }, plus2: null, plus1: null, misc: {} });
  const statsOf = (r) => r.stats || defStats();                       // lecture seule : ne modifie pas la route
  const editStats = (r) => { if (!r.stats) r.stats = defStats(); if (!r.stats.misc) r.stats.misc = {}; return r.stats; };
  const modOf = (v) => Math.min(10, Math.floor((v - 10) / 2));
  const pbOf = (lvl) => (lvl >= 9 ? 4 : lvl >= 5 ? 3 : 2);
  const sign = (n) => (n >= 0 ? '+' : '') + n;
  const whoOf = (r) => (D.characters || []).find((c) => c.id === r.who) || null;
  const abKey = (frName) => (AB.find((a) => a[1] === frName) || [])[0];

  // Calcule les scores en suivant l'ordre des niveaux de la route.
  function statView(r) {
    const st = statsOf(r), cur = {}, feat = {}, events = [], warn = [], saveProf = new Set(), seen = {};
    for (const [k] of AB) { cur[k] = (st.base[k] || 8) + (st.plus2 === k ? 2 : 0) + (st.plus1 === k ? 1 : 0); feat[k] = 0; }
    const start = Object.assign({}, cur);
    const first = cls(r.steps[0]);
    if (first) for (const n of first.saves) { const k = abKey(n); if (k) saveProf.add(k); }
    r.steps.forEach((cid, i) => {
      const c = cls(cid); if (!c) return; const n = seen[cid] = (seen[cid] || 0) + 1;
      for (const f of c.levels[n - 1].features) {
        if (f[2] !== 'don') continue;
        const id = fid(cid, null, n, f[0]), pick = (r.picks || {})[id], ft = pick && (D.feats || []).find((x) => x[0] === pick[0]), x = ft && ft[4];
        if (!x) continue;
        const fixed = x.asi && Array.isArray(x.asi.among) && x.asi.among.length === 1;
        const chosen = fixed ? x.asi.among : ((r.featStats || {})[id] || []).filter(Boolean);
        const where = 'Niv. ' + (i + 1) + ' · ' + c.fr + ' ' + n + ' · ' + (ft[1] || ft[0]);
        if (x.asi) {
          if (chosen.length < x.asi.points) warn.push(where + ' : choisir la caractéristique dans la case du don.');
          const before = Object.assign({}, cur);
          const late = ['Durable', 'Heavily Armoured', 'Heavy Armour Master', 'Resilient'].includes(ft[0]);
          for (const k of chosen.slice(0, x.asi.points)) { if (cur[k] + (late ? (+(st.misc || {})[k] || 0) : 0) >= 20) { warn.push(where + ' : ' + AB.find((a) => a[0] === k)[2] + ' est déjà à 20. Un don ne dépasse pas 20.'); continue; } cur[k]++; feat[k]++; }
          const ch = AB.filter((a) => cur[a[0]] !== before[a[0]]).map((a) => a[2] + ' ' + before[a[0]] + ' → ' + cur[a[0]]);
          if (ch.length) events.push(where + ' : ' + ch.join(', '));
        }
        if (x.save === 'chosen' && chosen[0]) { saveProf.add(chosen[0]); events.push(where + ' : maîtrise du jet de sauvegarde de ' + AB.find((a) => a[0] === chosen[0])[1]); }
      }
    });
    const pb = pbOf(r.steps.length || 1), total = {}, mod = {}, save = {};
    for (const [k] of AB) { total[k] = cur[k] + (+(st.misc || {})[k] || 0); mod[k] = modOf(total[k]); save[k] = mod[k] + (saveProf.has(k) ? pb : 0); }
    // points de vie
    const lvl = r.steps.length, cn = counts(r), parts = [];
    let hp = null;
    if (lvl && r.steps.every((c) => HP[c])) {
      const cls0 = r.steps.reduce((a, c, i) => a + HP[c][i === 0 ? 0 : 1], 0);
      parts.push('classes ' + cls0); hp = cls0;
      if (mod.con) { parts.push('Constitution ' + sign(mod.con * lvl) + ' (' + sign(mod.con) + ' × ' + lvl + ' niveaux)'); hp += mod.con * lvl; }
      if (r.subrace === 'gold-dwarf') { parts.push('Robustesse naine +' + lvl); hp += lvl; }
      if (r.subs.sorcerer === 'draconic-bloodline' && cn.sorcerer) { parts.push('Résistance draconique +' + cn.sorcerer); hp += cn.sorcerer; }
      const tough = [...F].some(([id, x]) => x.kind === 'don' && hasF(r, id, cn) && ((r.picks || {})[id] || [])[0] === 'Tough');
      if (tough) { parts.push('Coriace +' + 2 * lvl); hp += 2 * lvl; }
    }
    const raw = !!st.raw, spent = raw ? null : AB.reduce((a, [k]) => a + (COST[st.base[k]] != null ? COST[st.base[k]] : 99), 0);
    return { st, start, feat, total, mod, save, saveProf, pb, events, warn, spent, raw, hp, hpParts: parts };
  }

  function renderStats() {
    const r = R(), v = statView(r), st = v.st, who = whoOf(r), cn = counts(r), order = [...new Set(r.steps)].map(cls).filter(Boolean);
    // caractéristiques utiles aux classes de la route
    const keyOf = (c) => { const ks = new Set(); for (const [k, name] of AB) if ((c.primary || '').includes(name)) ks.add(k); if (CAST[c.id]) ks.add(CAST[c.id]); return ks; };
    const num = (k, field, min, max, val) => h('input', { type: 'number', min, max, value: val, 'data-f': field + '|' + k, class: 'num',
      onchange: (e) => { const x = editStats(r), n = Math.max(min, Math.min(max, Math.round(+e.target.value || 0))); if (field === 'base') x.base[k] = n; else if (n) x.misc[k] = n; else delete x.misc[k]; update(); } });
    const tog = (k, field, label) => h('button', { class: 'tog' + (st[field] === k ? ' on' : ''), title: 'Bonus ' + label + ' de création', 'data-f': field + '|' + k,
      onclick: () => { const x = editStats(r), other = field === 'plus2' ? 'plus1' : 'plus2'; x[field] = x[field] === k ? null : k; if (x[other] === k && x[field] === k) x[other] = null; update(); } }, label);
    const rows = AB.map(([k, name, abbr]) => h('tr', {},
      h('td', { title: name }, h('b', {}, abbr), order.filter((c) => keyOf(c).has(k)).map((c) => h('span', { class: 'cdot', style: 'background:' + c.color, title: 'Caractéristique utile : ' + c.fr }))),
      h('td', {}, num(k, 'base', v.raw ? 1 : 8, v.raw ? 20 : 15, st.base[k] || 8)),
      h('td', {}, v.raw ? '' : [tog(k, 'plus2', '+2'), tog(k, 'plus1', '+1')]),
      h('td', {}, v.feat[k] ? '+' + v.feat[k] : ''),
      h('td', {}, num(k, 'misc', -10, 20, (st.misc || {})[k] || 0)),
      h('td', { class: 'tot' }, String(v.total[k])),
      h('td', {}, sign(v.mod[k])),
      h('td', { class: v.saveProf.has(k) ? 'tot' : '', title: v.saveProf.has(k) ? 'Jet de sauvegarde maîtrisé : modificateur + bonus de maîtrise' : 'Jet de sauvegarde non maîtrisé : modificateur seul' }, sign(v.save[k]) + (v.saveProf.has(k) ? ' ●' : ''))));
    const pts = v.raw ? h('div', { class: 'muted' }, 'Répartition d\'origine hors achat de points. Les scores se modifient librement.')
      : h('div', { class: v.spent > 27 ? 'warn' : 'muted' }, 'Achat de points : ' + v.spent + ' / 27' + (v.spent > 27 ? ' — trop de points' : v.spent < 27 ? ' — il reste ' + (27 - v.spent) + ' point' + (27 - v.spent > 1 ? 's' : '') : '') + (!st.plus2 || !st.plus1 ? ' · bonus +2 et +1 à placer' : ''));
    const dcs = order.map((c) => { const sub = c.subclasses.find((x) => x.id === r.subs[c.id]), k = CAST[c.id] || (sub && sub.caster === 'third' ? 'int' : null); return k ? c.fr + ' ' + (8 + v.pb + v.mod[k]) + ' (' + AB.find((a) => a[0] === k)[2] + ')' : null; }).filter(Boolean);
    const saveFeats = [...F].filter(([id, f]) => hasF(r, id, cn) && f.tags.includes('sauvegardes'));
    const whoLine = who ? (() => { const c0 = cls(who.cls), d = who.base || who.scores, same = !d || (AB.every(([k]) => (st.base[k] || 8) === d[k]) && (st.plus2 || null) === (who.plus2 || null) && (st.plus1 || null) === (who.plus1 || null));
      const respec = !same || (r.steps[0] && r.steps[0] !== who.cls) || (c0 && c0.subclassLevel === 1 && who.sub && r.subs[who.cls] && r.subs[who.cls] !== who.sub);
      return h('div', { class: 'muted' }, h('b', {}, who.name), ' — classe d\'origine : ' + (c0 ? c0.fr : who.cls) + '. La race ne change pas.', who.note ? ' ' + who.note : '', d ? '' : ' Le wiki ne donne pas ses scores d\'origine : saisir les scores à la main.',
        respec ? h('div', { class: 'warn' }, 'Cette route est différente du personnage d\'origine : elle demande une respécialisation au camp (100 po).') : null,
        same ? null : h('button', { class: 'act', onclick: () => { loadWho(r, who); update(); } }, 'Reprendre la répartition d\'origine')); })() : null;
    const N = D.statNotes;
    $('#stats').replaceChildren(...[
      h('h3', {}, 'Caractéristiques'),
      whoLine, pts,
      h('table', { class: 'stats' }, h('thead', {}, h('tr', {}, ['', 'Base', 'Création', 'Dons', 'Autre', 'Total', 'Mod.', 'Sauv.'].map((t) => h('th', {}, t)))), h('tbody', {}, rows)),
      h('div', { class: 'muted' }, 'Bonus de maîtrise : ' + sign(v.pb) + ' (niveau ' + (r.steps.length || 1) + '). ● = jet de sauvegarde maîtrisé. « Autre » = bonus hors route (quête, objet).'),
      v.hp != null ? h('div', { class: 'hpLine' }, h('b', {}, 'Points de vie : ' + v.hp), ' ', h('span', { class: 'muted' }, v.hpParts.join(' ; '))) : null,
      dcs.length ? h('div', {}, h('b', {}, 'DD des sorts : '), dcs.join(' · ')) : null,
      v.warn.length ? h('ul', { class: 'warn' }, v.warn.map((t) => h('li', {}, t))) : null,
      v.events.length ? h('div', {}, h('h3', { style: 'margin-top:8px;font-size:13px' }, 'Évolution pendant la route'), h('ul', {}, v.events.map((t) => h('li', {}, t)))) : null,
      saveFeats.length ? h('div', {}, h('h3', { style: 'margin-top:8px;font-size:13px' }, 'Éléments qui changent les jets de sauvegarde'), h('div', { class: 'muted' }, 'La page ne les ajoute pas aux nombres du tableau.'),
        h('ul', {}, saveFeats.map(([, f]) => h('li', {}, h('b', {}, f.fr), f.desc ? ' — ' : '', h('span', { class: 'muted' }, f.desc || ''))))) : null,
      N ? h('details', {}, h('summary', { class: 'muted' }, 'Bonus hors route (information)'),
        [['Bonus permanents (quêtes, interactions)', N.permanent], ['Objets et élixirs qui fixent un score', N.setItems], ['Capacités de classe sur les jets de sauvegarde', N.saves]].filter((g) => g[1] && g[1].length)
          .map((g) => h('div', {}, h('h3', { style: 'margin-top:6px;font-size:12px' }, g[0]), h('ul', {}, g[1].map((x) => h('li', {}, h('b', {}, x[0]), ' — ', h('span', { class: 'muted' }, x[1]))))))) : null,
    ].filter(Boolean));
  }

  const narrow = () => window.matchMedia('(max-width: 1180px)').matches;
  let tab = narrow() ? null : 'fiche';   // onglet ouvert dans la colonne de droite (affichage seulement)
  function renderSheet() {
    const r = R(), v = statView(r), cn = counts(r), order = [...new Set(r.steps)].map(cls).filter(Boolean);
    const open = () => { tab = 'fiche'; update(); $('aside').scrollIntoView({ block: narrow() ? 'start' : 'nearest', behavior: 'smooth' }); };
    const box = ([k, name, abbr]) => { const p = v.saveProf.has(k); return h('button', { class: 'ab' + (p ? ' prof' : ''), onclick: open,
      title: name + ' ' + v.total[k] + ', modificateur ' + sign(v.mod[k]) + '. Jet de sauvegarde ' + sign(v.save[k]) + (p ? ' (maîtrisé)' : '') + '. Cliquer pour modifier.' },
      h('span', { class: 'abN' }, abbr), h('span', { class: 'abM' }, sign(v.mod[k])), h('span', { class: 'abS' }, String(v.total[k])), h('span', { class: 'abV' }, 'sauv. ' + sign(v.save[k]) + (p ? ' ●' : ''))); };
    const dcs = order.map((c) => { const sub = c.subclasses.find((x) => x.id === r.subs[c.id]), k = CAST[c.id] || (sub && sub.caster === 'third' ? 'int' : null); return k ? c.fr + ' ' + (8 + v.pb + v.mod[k]) : null; }).filter(Boolean);
    $('#abil').replaceChildren(...AB.map(box),
      h('button', { class: 'ab hp', onclick: open, title: v.hp != null ? 'Points de vie : ' + v.hpParts.join(' ; ') : 'Ajouter un niveau pour calculer les points de vie.' },
        h('span', { class: 'abN' }, 'Points de vie'), h('span', { class: 'abM' }, v.hp != null ? String(v.hp) : '—'), h('span', { class: 'abS' }, 'niveau ' + r.steps.length + ' sur ' + MAX)),
      h('div', { class: 'abInfo' },
        h('div', {}, order.length ? order.map((c) => { const sub = c.subclasses.find((x) => x.id === r.subs[c.id]); return h('span', { class: 'cls', style: '--c:' + c.color }, c.fr + ' ' + cn[c.id] + (sub ? ', ' + (sub.fr || sub.name) : '')); }) : h('span', { class: 'muted' }, 'Route vide : ajouter un niveau avec le « + » d\'une classe.')),
        h('div', {}, 'Bonus de maîtrise ', h('b', {}, sign(v.pb))),
        dcs.length ? h('div', {}, 'DD des sorts ', h('b', {}, dcs.join(', '))) : null));
    $('#mini').replaceChildren(...AB.map(([k, name, abbr]) => h('span', { title: name + ' ' + v.total[k] }, abbr + ' ', h('b', {}, sign(v.mod[k])))), h('span', { class: 'mhp' }, 'PV ', h('b', {}, v.hp != null ? String(v.hp) : '—')));
    const al = v.warn.slice();
    if (!v.raw && v.spent > 27) al.push('Achat de points : ' + v.spent + ' sur 27. Il y a trop de points.');
    for (const [en, where] of Object.entries(takenFeats(r))) if (where.length > 1 && !REPEAT_FEATS.includes(en)) { const ft = (D.feats || []).find((x) => x[0] === en); al.push('Le don « ' + ((ft && ft[1]) || en) + ' » est choisi ' + where.length + ' fois (' + where.join(', ') + '). Un don se prend une seule fois.'); }
    const miss = order.filter((c) => cn[c.id] >= c.subclassLevel && !r.subs[c.id]);
    if (miss.length) al.push('Sous-classe à choisir : ' + miss.map((c) => c.fr).join(', ') + '.');
    $('#alerts').replaceChildren(...al.map((t) => h('div', { class: 'alert' }, t)));
    $('#alerts').hidden = !al.length;
  }

  // ---------- couverture défensive ----------
  // Tout ce que la route possède, avec son origine : éléments obtenus, options, dons, sorts et pouvoirs cochés, traits de race.
  function routeItems(r) {
    const cn = counts(r), race = D.races.find((x) => x.id === r.race) || D.races[0], sr = race.subraces.find((x) => x.id === r.subrace), out = [];
    const put = (tags, label, desc, en) => out.push({ tags: tags || [], label, desc: desc || '', en });
    for (const [id, f] of F) { if (!hasF(r, id, cn)) continue;
      const c = cls(f.cls), sub = f.sub && c.subclasses.find((x) => x.id === f.sub), where = c.fr + ' ' + f.level + (sub ? ' (' + (sub.fr || sub.name) + ')' : '');
      put(f.tags, where + ' · ' + f.fr, f.desc, f.name);
      const p = picksOf(id);
      if (f.kind === 'don') { for (const x of (D.feats || [])) if (p.includes(x[0])) put(x[3], where + ' · don ' + (x[1] || x[0]), x[2], x[0]); }
      else for (const o of f.options) if (p.includes(o[0])) put(o[3], where + ' · ' + f.fr + ' : ' + (o[1] || o[0]), o[2], o[0]); }
    for (const [n, d, fr, tg] of race.features) put(tg, 'Race ' + (race.fr || race.name) + ' · ' + (fr || n), d, n);
    if (sr) for (const [n, d, fr, tg] of sr.features) put(tg, 'Race ' + (sr.fr || sr.name) + ' · ' + (fr || n), d, n);
    for (const g of gainedSpells(r, cn)) put(g.spell[5], 'Sort de ' + g.cls.fr + ' · ' + (g.spell[1] || g.spell[0]), g.spell[4], g.spell[0]);
    for (const p of illPicks(r)) put(p[3], 'Pouvoir illithid · ' + (p[1] || p[0]), p[2], p[0]);
    return { items: out, race, sr };
  }

  function renderDefense() {
    const r = R(), v = statView(r), { items, race } = routeItems(r);
    const has = (it, t) => it.tags.includes(t);
    const src = (it, kind) => h('div', { class: 'dsrc', title: it.desc }, kind ? h('b', {}, kind + ' ') : null, it.label);
    // Jets de sauvegarde : les éléments marqués « sauvegardes ». Une caractéristique nommée dans le texte vise ce jet ; sinon le texte vise tous les jets,
    // sauf s'il pose une condition (« contre… », « pour maintenir… ») : il va alors dans les cas particuliers.
    const bySave = {}, special = [];
    for (const [k] of AB) bySave[k] = [];
    for (const it of items) {
      if (!has(it, 'sauvegardes') || it.en === 'Resilient') continue;
      const kind = /avantage/i.test(it.desc) ? 'Avantage' : /maîtrise/i.test(it.desc) ? 'Maîtrise' : /\+\s?\d|ajoute/i.test(it.desc) ? 'Bonus' : 'Effet';
      // Seules les caractéristiques nommées juste après « sauvegarde » comptent (« modificateur de Charisme aux jets de sauvegarde » vise tous les jets).
      const segs = (it.desc.match(/sauvegardes?[^.;:]*/gi) || []).join(' ');
      const named = AB.filter(([, name]) => segs.includes(name)).map((a) => a[0]);
      if (named.length) for (const k of named) bySave[k].push([it, kind]);
      else if (/contre |pour maintenir/i.test(it.desc)) special.push([it, kind]);
      else for (const [k] of AB) bySave[k].push([it, kind]);
    }
    const ok = (t) => h('span', { class: 'dok' }, '✓ ' + t), no = (t) => h('span', { class: 'dno' }, '✗ ' + t), mid = (t) => h('span', { class: 'dmid' }, '! ' + t);
    const row = (axis, status, lines) => h('tr', {}, h('th', {}, axis), h('td', {}, status, lines));
    const rows = AB.map(([k, name]) => { const prof = v.saveProf.has(k), list = bySave[k];
      return row('JDS ' + name, [prof ? ok('Maîtrise') : list.length ? ok(list[0][1]) : no('Aucune couverture'), h('span', { class: 'dval' }, sign(v.save[k]))],
        list.map(([it, kind]) => src(it, kind))); });
    if (special.length) rows.push(row('JDS, cas particuliers', mid(special.length + ' source' + (special.length > 1 ? 's' : '')), special.map(([it, kind]) => src(it, kind))));
    const axis = (label, pick, empty) => { const list = items.filter(pick); rows.push(row(label, list.length ? ok(list.length + ' source' + (list.length > 1 ? 's' : '')) : no(empty || 'Rien dans la route'), list.map((it) => src(it)))); };
    const order = [...new Set(r.steps)].map(cls).filter(Boolean), armour = new Set();
    order.forEach((c, i) => (i === 0 ? c.start : c.multi).armour.forEach((a) => armour.add(a)));
    const ca = items.filter((it) => has(it, 'ca') || (has(it, 'maitrises') && /armure|bouclier/i.test(it.desc)));
    rows.push(row('Classe d\'armure', ca.length ? ok(ca.length + ' source' + (ca.length > 1 ? 's' : '')) : armour.size ? mid('Armures seulement') : no('Rien dans la route'),
      [armour.size ? h('div', { class: 'dsrc' }, h('b', {}, 'Armures des classes '), [...armour].join(', ')) : null, ...ca.map((it) => src(it))]));
    const isRes = (it) => /résistance|immunité/i.test(it.desc);
    axis('Résistances', (it) => has(it, 'resistance') && isRes(it));
    axis('Réduction des dégâts', (it) => has(it, 'resistance') && !isRes(it));
    axis('Récupération de PV', (it) => has(it, 'soin') || has(it, 'pvtemp'));
    axis('Protection contre les états', (it) => has(it, 'etats'));
    const mob = items.filter((it) => has(it, 'mobilite') || has(it, 'teleport')), slow = /^7/.test(race.speed || '');
    rows.push(row('Mobilité', [slow ? mid('Déplacement de base de ' + race.speed) : ok('Déplacement de base de ' + race.speed)], mob.map((it) => src(it))));
    rows.push(row('Points de vie', v.hp != null ? [ok('Maximum'), h('span', { class: 'dval' }, String(v.hp))] : no('Route vide'), v.hp != null ? [h('div', { class: 'dsrc' }, v.hpParts.join(' ; '))] : []));
    $('#defense').replaceChildren(h('h3', {}, 'Couverture défensive'),
      h('div', { class: 'muted' }, 'Ce que la route possède pour se défendre : race, classes, sous-classe choisie et choix cochés. Survoler une source pour lire son effet.'),
      h('table', { class: 'def' }, h('tbody', {}, rows)),
      h('div', { class: 'muted' }, 'Les jets de sauvegarde viennent du texte des éléments marqués « Jets de sauvegarde ». L\'équipement n\'est pas compté.'));
  }

  // ---------- fiche au propre : résumé de la route à imprimer, à enregistrer en PDF ou à copier ----------
  function buildSummary() {
    const r = R(), v = statView(r), cn = counts(r), { items, race, sr } = routeItems(r), who = whoOf(r);
    const order = [...new Set(r.steps)].map(cls).filter(Boolean), txt = [];
    const T = (line) => txt.push(line || '');
    const sec = (title, ...kids) => { const k = kids.flat().filter(Boolean); return k.length ? h('section', {}, h('h3', {}, title), k) : null; };
    const classLine = order.map((c) => { const sub = c.subclasses.find((x) => x.id === r.subs[c.id]); return c.fr + ' ' + cn[c.id] + (sub ? ' (' + (sub.fr || sub.name) + ')' : ''); }).join(' / ') || 'Aucune classe';
    const ident = (who ? who.name + ', ' : '') + (sr ? sr.fr || sr.name : race.fr || race.name);
    T('# ' + r.name); T(ident + ' — niveau ' + r.steps.length + ' — ' + classLine); T();

    // caractéristiques
    T('## Caractéristiques');
    for (const [k, name] of AB) T('- ' + name + ' ' + v.total[k] + ' (' + sign(v.mod[k]) + '), jet de sauvegarde ' + sign(v.save[k]) + (v.saveProf.has(k) ? ' maîtrisé' : ''));
    const dcs = order.map((c) => { const sub = c.subclasses.find((x) => x.id === r.subs[c.id]), k = CAST[c.id] || (sub && sub.caster === 'third' ? 'int' : null); return k ? c.fr + ' ' + (8 + v.pb + v.mod[k]) : null; }).filter(Boolean);
    const facts = [['Points de vie', v.hp != null ? String(v.hp) : '—'], ['Bonus de maîtrise', sign(v.pb)], dcs.length ? ['DD des sorts', dcs.join(', ')] : null, ['Déplacement', race.speed]].filter(Boolean);
    for (const [a, b] of facts) T('- ' + a + ' : ' + b);
    T();
    const abil = h('table', { class: 'cTab' }, h('thead', {}, h('tr', {}, ['', 'Score', 'Mod.', 'Sauvegarde'].map((t) => h('th', {}, t)))),
      h('tbody', {}, AB.map(([k, name]) => h('tr', {}, h('th', {}, name), h('td', {}, String(v.total[k])), h('td', {}, sign(v.mod[k])), h('td', { class: v.saveProf.has(k) ? 'strong' : '' }, sign(v.save[k]) + (v.saveProf.has(k) ? ' ●' : ''))))));

    // progression, niveau par niveau, dans l'ordre de la route
    T('## Progression');
    const seen = {}, prog = r.steps.map((cid, i) => {
      const c = cls(cid), n = seen[cid] = (seen[cid] || 0) + 1, sub = c.subclasses.find((x) => x.id === r.subs[cid]);
      const ids = c.levels[n - 1].features.map((f) => fid(cid, null, n, f[0])).concat(sub ? ((sub.levels.find((l) => l.level === n) || {}).features || []).map((f) => fid(cid, sub.id, n, f[0])) : []);
      const parts = ids.map((id) => { const f = F.get(id); if (!f) return null; let t = f.fr; const names = pickedNames(id, f);
        if (names.length) t += ' : ' + names.join(', '); else if (f.kind === 'don') t += ' : à choisir';
        const asi = ((r.featStats || {})[id] || []).filter(Boolean); if (f.kind === 'don' && asi.length) t += ' (' + asi.map((k) => '+1 ' + AB.find((a) => a[0] === k)[1]).join(', ') + ')';
        return t; }).filter(Boolean);
      if (n === c.subclassLevel) parts.unshift('Sous-classe : ' + (sub ? sub.fr || sub.name : 'à choisir'));
      T('- Niveau ' + (i + 1) + ' — ' + c.fr + ' ' + n + ' : ' + (parts.join(' ; ') || 'rien de nouveau'));
      return h('tr', {}, h('th', {}, String(i + 1)), h('td', { class: 'cCls', style: '--c:' + c.color }, c.fr + ' ' + n), h('td', {}, parts.join(' ; ') || h('span', { class: 'muted' }, 'Rien de nouveau'))); });
    if (!prog.length) T('- Route vide');
    T();

    // sorts, pouvoirs, maîtrises
    const by = {}; for (const g of gainedSpells(r, cn)) { const k = g.cls.fr + ', ' + (g.spell[2] === 0 ? 'sorts mineurs' : 'niveau ' + g.spell[2]); (by[k] = by[k] || []).push(g.spell[1] || g.spell[0]); }
    const spellRows = Object.keys(by).sort().map((k) => [k, by[k].sort().join(', ')]);
    if (spellRows.length) { T('## Sorts choisis'); for (const [a, b] of spellRows) T('- ' + a + ' : ' + b); T(); }
    const ill = illPicks(r).map((p) => p[1] || p[0]);
    if (ill.length) { T('## Pouvoirs illithids'); T(ill.join(', ')); T(); }
    const kv = {}; for (const b of document.querySelectorAll('#bilan .kv > b')) kv[b.textContent] = b.nextElementSibling ? b.nextElementSibling.innerText.replace(/\n/g, ', ') : '';
    const prof = [['Armures', kv.Armures], ['Armes', kv.Armes], ['Maîtrises en plus', kv['Maîtrises en plus']], ['Compétences', kv['Compétences']], ['Emplacements de sorts', kv.Emplacements], ['Emplacements de pacte', kv.Pacte]].filter((x) => x[1] && x[1] !== '—');
    if (prof.length) { T('## Maîtrises et emplacements'); for (const [a, b] of prof) T('- ' + a + ' : ' + b); T(); }
    const traits = [...race.features, ...(sr ? sr.features : [])].map((f) => f[2] || f[0]);
    if (traits.length) { T('## Traits de race'); T(traits.join(', ')); T(); }

    // défense et post-it
    const def = [...document.querySelectorAll('#defense table.def tr')].map((tr) => [tr.children[0].textContent, (tr.querySelector('.dok, .dno, .dmid') || {}).textContent || '', (tr.querySelector('.dval') || {}).textContent || '']);
    if (def.length) { T('## Couverture défensive'); for (const [a, b, c] of def) T('- ' + a + ' : ' + b + (c ? ' (' + c + ')' : '')); T(); }
    const tagCount = {}; for (const it of items) for (const t of new Set(it.tags)) tagCount[t] = (tagCount[t] || 0) + 1;
    const tagIds = Object.keys(tagCount).filter((t) => TAGS.get(t)).sort((a, b) => tagCount[b] - tagCount[a]);
    if (tagIds.length) { T('## Post-it de la route'); T(tagIds.map((t) => short(TAGS.get(t)) + ' ×' + tagCount[t]).join(', ')); T(); }

    // liens de l'utilisateur dont les deux bouts sont dans la route, puis notes
    const mine = S.links.filter((l) => hasF(r, l.a, cn) && hasF(r, l.b, cn));
    if (mine.length) { T('## Mes liens'); for (const l of mine) T('- ' + (l.type === 'conflit' ? 'Conflit' : 'Synergie') + ' : ' + label(l.a) + ' ↔ ' + label(l.b) + (l.note ? ' — ' + l.note : '')); T(); }
    if (r.notes) { T('## Notes'); T(r.notes); T(); }
    const al = [...document.querySelectorAll('#alerts .alert')].map((e) => e.textContent);
    if (al.length) { T('## À régler'); for (const a of al) T('- ' + a); T(); }
    T('Données : bg3.wiki. Fiche faite le ' + new Date().toLocaleDateString('fr-FR') + '.');

    const node = h('article', { class: 'clean' },
      h('header', {}, h('h2', { class: 'hand' }, r.name), h('p', { class: 'cLead' }, ident + ' — niveau ' + r.steps.length + ' sur ' + MAX), h('p', {}, order.map((c) => { const sub = c.subclasses.find((x) => x.id === r.subs[c.id]); return h('span', { class: 'cls', style: '--c:' + c.color }, c.fr + ' ' + cn[c.id] + (sub ? ', ' + (sub.fr || sub.name) : '')); }))),
      al.length ? h('section', { class: 'cWarn' }, h('h3', {}, 'À régler avant de suivre cette route'), h('ul', {}, al.map((a) => h('li', {}, a)))) : null,
      h('div', { class: 'cTwo' }, sec('Caractéristiques', abil), sec('Repères', h('dl', { class: 'cDl' }, facts.flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])), prof.length ? h('dl', { class: 'cDl' }, prof.flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])) : null)),
      sec('Progression, niveau par niveau', prog.length ? h('table', { class: 'cTab cProg' }, h('tbody', {}, prog)) : h('p', { class: 'muted' }, 'La route est vide.')),
      spellRows.length ? sec('Sorts choisis', h('dl', { class: 'cDl' }, spellRows.flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)]))) : null,
      ill.length ? sec('Pouvoirs illithids', h('p', {}, ill.join(', '))) : null,
      traits.length ? sec('Traits de race', h('p', {}, traits.join(', '))) : null,
      def.length ? sec('Couverture défensive', h('table', { class: 'cTab' }, h('tbody', {}, def.map(([a, b, c]) => h('tr', {}, h('th', {}, a), h('td', { class: b.startsWith('✗') ? 'cNo' : b.startsWith('!') ? 'cMid' : 'cOk' }, b), h('td', {}, c)))))) : null,
      tagIds.length ? sec('Post-it de la route', h('span', { class: 'pills' }, tagIds.map((t) => pill(t, tagCount[t])))) : null,
      mine.length ? sec('Mes liens', h('ul', {}, mine.map((l) => h('li', {}, h('b', { class: l.type === 'conflit' ? 'cNo' : 'cOk' }, l.type === 'conflit' ? 'Conflit' : 'Synergie'), ' : ' + label(l.a) + ' ↔ ' + label(l.b) + (l.note ? ' — ' + l.note : ''))))) : null,
      r.notes ? sec('Notes', h('p', { class: 'hand cNotes' }, r.notes)) : null,
      h('footer', { class: 'muted' }, 'Données : bg3.wiki. Fiche faite le ' + new Date().toLocaleDateString('fr-FR') + '.'));
    return { node, text: txt.join('\n') };
  }

  function openClean() {
    const { node, text } = buildSummary(), box = $('#clean'), msg = h('span', { class: 'muted', role: 'status' });
    const close = () => { box.hidden = true; box.replaceChildren(); document.body.classList.remove('cleanOpen'); };
    const copy = async () => { try { await navigator.clipboard.writeText(text); msg.textContent = 'Texte copié.'; }
      catch (e) { const ta = h('textarea', { class: 'cCopy', readonly: '' }, text); node.after(ta); ta.select(); msg.textContent = 'Copie automatique impossible : le texte est sélectionné ci-dessous, copiez-le à la main.'; } };
    const save = () => { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/markdown' })), download: (r0.name || 'route').replace(/[^\wÀ-ÿ -]/g, '').trim() + '.md' }); a.click(); };
    const r0 = R();
    box.replaceChildren(h('div', { class: 'cBar noPrint' }, h('b', {}, 'Fiche au propre'),
      h('button', { class: 'on', onclick: () => window.print() }, 'Imprimer ou enregistrer en PDF'), h('button', { onclick: copy }, 'Copier le texte'), h('button', { onclick: save }, 'Télécharger le texte'),
      h('button', { onclick: close }, 'Fermer'), msg), node);
    box.hidden = false; document.body.classList.add('cleanOpen'); box.scrollTop = 0;
  }

  function renderTabs() {
    const r = R(), nConf = SUG.filter((l) => l.type === 'conflit' && onSheet(l.a) && onSheet(l.b)).length;
    const T = [['fiche', 'Fiche'], ['defense', 'Défense'], ['notes', 'Notes'], ['liens', 'Liens'], ['regles', 'Règles']];
    $('#tabs').replaceChildren(...T.map(([id, label]) => h('button', { class: tab === id ? 'on' : '', role: 'tab', 'aria-selected': tab === id ? 'true' : 'false', title: tab === id ? 'Replier ce panneau' : 'Ouvrir ce panneau', onclick: () => { tab = tab === id ? null : id; update(); } },
      label, id === 'liens' && nConf ? h('span', { class: 'badge', title: nConf + ' conflit' + (nConf > 1 ? 's' : '') + ' entre les fiches affichées' }, String(nConf)) : null,
      id === 'notes' && r.notes ? h('span', { class: 'muted', title: 'Cette route a des notes' }, ' ✎') : null)));
    for (const p of document.querySelectorAll('aside [data-tab]')) p.hidden = p.dataset.tab !== tab;
    $('.tabBody').hidden = !tab;
  }

  // Charge la répartition d'origine d'un personnage recrutable dans la route.
  function loadWho(r, c) {
    const misc = (r.stats && r.stats.misc) || {};
    r.race = c.race; r.subrace = c.subrace || '';
    if (!c.base && !c.scores) {
      const st = r.stats, isPreset = st && (D.characters || []).some((x) => { const d = x.base || x.scores; return d && AB.every(([k]) => (st.base[k] || 8) === d[k]) && (st.plus2 || null) === (x.plus2 || null) && (st.plus1 || null) === (x.plus1 || null); });
      if (isPreset) { if (Object.keys(misc).length) r.stats = Object.assign(defStats(), { misc }); else delete r.stats; }
      return;
    }
    r.stats = c.base ? { base: Object.assign({}, c.base), plus2: c.plus2, plus1: c.plus1, misc } : { base: Object.assign({}, c.scores), plus2: null, plus1: null, misc, raw: true };
    r.race = c.race; r.subrace = c.subrace || '';
  }

  // ---------- pouvoirs illithids ----------
  // r.illithid = [noms anglais des pouvoirs choisis pour la route]
  const illPicks = (r) => { if (!Array.isArray(r.illithid)) r.illithid = []; return (D.illithid || []).filter((p) => r.illithid.includes(p[0])); };
  function renderIllithid() {
    const list = D.illithid || [], box = $('#illithid'), btn = $('#illBtn'), r = R();
    if (!list.length) { box.replaceChildren(); btn.hidden = true; return; }
    const mine = illPicks(r);
    btn.hidden = false; btn.textContent = 'Pouvoirs illithids : ' + mine.length;
    btn.onclick = () => { const d = box.querySelector('details'); if (d) { d.open = true; d.scrollIntoView({ block: 'start', behavior: 'smooth' }); } };
    const wasOpen = box.querySelector('details') ? box.querySelector('details').open : false;
    const card = (p) => { const on = r.illithid.includes(p[0]); return h('div', { class: 'featCard pick' + (on ? ' chosen' : '') + (filtering() ? (hit(p[3]) ? ' hit' : ' miss') : ''), title: on ? 'Cliquer pour retirer ce pouvoir' : 'Cliquer pour choisir ce pouvoir',
      onclick: () => { r.illithid = on ? r.illithid.filter((x) => x !== p[0]) : [...r.illithid, p[0]]; update(); } },
      h('b', { title: p[0] }, (on ? '✔ ' : '') + (p[1] || p[0])), h('span', { class: 'k' }, p[5] || ''), pills(p[3]), h('span', { class: 'd' + (p[2] ? '' : ' missing') }, p[2] || 'Effet non relevé. Voir le wiki.')); };
    const group = (tier) => list.filter((p) => p[4] === tier);
    box.replaceChildren(h('details', { class: 'featsBox', open: wasOpen || (filtering() && list.some((p) => hit(p[3]))) ? '' : null },
      h('summary', {}, 'Pouvoirs illithids (' + mine.length + ' choisi' + (mine.length > 1 ? 's' : '') + ' sur ' + list.length + ')'),
      h('div', { class: 'muted' }, 'Cliquer sur un pouvoir pour le choisir pour cette route. Chaque pouvoir coûte un parasite.'),
      h('h3', { style: 'font-size:13px;margin-top:8px' }, 'Pouvoirs de base (' + group('base').length + ')'), h('div', { class: 'featGrid' }, group('base').map(card)),
      h('h3', { style: 'font-size:13px;margin-top:10px' }, 'Pouvoirs d\'élite — après la transformation en demi-illithid (' + group('elite').length + ')'), h('div', { class: 'featGrid' }, group('elite').map(card))));
  }

  let openTag = null;   // post-it de la route dont l'origine est affichée (affichage seulement)
  function routeTags(r, cn, race, sr) {
    const src = {};
    const put = (tags, label) => { for (const t of new Set(tags || [])) (src[t] = src[t] || []).push(label); };
    for (const [id, f] of F) { if (!hasF(r, id, cn)) continue;
      const c = cls(f.cls), sub = f.sub && c.subclasses.find((x) => x.id === f.sub), where = c.fr + ' ' + f.level + (sub ? ' (' + (sub.fr || sub.name) + ')' : '');
      put(f.tags, where + ' · ' + f.fr);
      const p = picksOf(id);
      if (f.kind === 'don') { for (const x of (D.feats || [])) if (p.includes(x[0])) put(x[3], where + ' · don ' + (x[1] || x[0])); }
      else for (const o of f.options) if (p.includes(o[0])) put(o[3], where + ' · ' + f.fr + ' : ' + (o[1] || o[0])); }
    for (const [n, , fr, tg] of race.features) put(tg, 'Race ' + (race.fr || race.name) + ' · ' + (fr || n));
    if (sr) for (const [n, , fr, tg] of sr.features) put(tg, 'Race ' + (sr.fr || sr.name) + ' · ' + (fr || n));
    for (const g of gainedSpells(r, cn)) put(g.spell[5], 'Sort de ' + g.cls.fr + ' · ' + (g.spell[1] || g.spell[0]));
    for (const p of illPicks(r)) put(p[3], 'Pouvoir illithid · ' + (p[1] || p[0]));
    const ids = Object.keys(src).sort((a, b) => src[b].length - src[a].length);
    if (!ids.length) return null;
    if (openTag && !src[openTag]) openTag = null;
    return h('div', {}, h('h3', { style: 'margin-top:10px;font-size:13px' }, 'Post-it de la route'),
      h('div', { class: 'pills rel' }, ids.map((t) => { const tg = TAGS.get(t); if (!tg) return null;
        return h('span', { class: 'pw' + (openTag === t ? ' open' : '') },
          h('button', { class: 'pill', style: '--t:' + tg.color, 'aria-expanded': openTag === t ? 'true' : 'false', onclick: () => { openTag = openTag === t ? null : t; update(); } }, short(tg) + ' ×' + src[t].length),
          h('div', { class: 'pop', role: 'tooltip' }, h('b', {}, tg.label), h('ul', {}, src[t].map((x) => h('li', {}, x))))); })),
      h('div', { class: 'muted' }, 'Survoler ou toucher un post-it pour voir son origine. Les options, les dons, les sorts et les pouvoirs illithids choisis sont comptés.'));
  }

  // ---------- route ----------
  function renderTop() {
    const sel = $('#routeSel'); sel.replaceChildren(...S.routes.map((r, i) => h('option', { value: i, selected: i === S.current ? '' : null }, r.name)));
    $('#routeName').value = R().name;
    const r = R();
    const chars = D.characters || [], cs = $('#charSel');
    cs.hidden = !chars.length;
    cs.replaceChildren(h('option', { value: '' }, 'Personnage créé'), ...chars.map((c) => h('option', { value: c.id, selected: c.id === r.who ? '' : null }, c.name)));
    $('#raceSel').disabled = $('#subraceSel').disabled = !!whoOf(r);
    $('#raceSel').replaceChildren(...D.races.map((x) => h('option', { value: x.id, selected: x.id === r.race ? '' : null }, x.fr || x.name)));
    const race = D.races.find((x) => x.id === r.race) || D.races[0];
    const ss = $('#subraceSel');
    ss.replaceChildren(...race.subraces.map((x) => h('option', { value: x.id, selected: x.id === r.subrace ? '' : null }, x.fr || x.name)));
    ss.hidden = !race.subraces.length;
    if (race.subraces.length && !race.subraces.some((x) => x.id === r.subrace)) r.subrace = race.subraces[0].id;
    if (!race.subraces.length) r.subrace = '';
  }

  let selStep = null;   // étape sélectionnée dans la piste (affichage seulement, pas dans la route)
  function renderRoute() {
    const r = R(), seen = {}, kids = [];
    if (selStep != null && selStep >= r.steps.length) selStep = null;
    for (let i = 0; i < MAX; i++) {
      const c = r.steps[i] && cls(r.steps[i]);
      if (!c) { kids.push(h('div', { class: 'step' }, h('span', { class: 'n' }, 'Niv. ' + (i + 1)))); continue; }
      seen[c.id] = (seen[c.id] || 0) + 1;
      kids.push(h('button', {
        class: 'step full' + (selStep === i ? ' sel' : ''), style: '--c:' + c.color, draggable: 'true',
        title: 'Niveau ' + (i + 1) + ' : ' + c.fr + ' ' + seen[c.id] + '. Cliquer pour déplacer ou retirer ce niveau. Glisser pour changer l\'ordre.',
        onclick: () => { selStep = selStep === i ? null : i; update(); },
        ondragstart: (e) => e.dataTransfer.setData('text/plain', String(i)),
        ondragover: (e) => { e.preventDefault(); e.currentTarget.classList.add('drop'); },
        ondragleave: (e) => e.currentTarget.classList.remove('drop'),
        ondrop: (e) => { e.preventDefault(); const from = +e.dataTransfer.getData('text/plain'); if (!Number.isNaN(from)) { const [m] = r.steps.splice(from, 1); r.steps.splice(i, 0, m); selStep = null; update(); } },
      }, h('span', { class: 'n' }, 'Niv. ' + (i + 1)), h('span', { class: 'c' }, c.fr), h('span', { class: 'cl' }, String(seen[c.id]))));
    }
    $('#steps').replaceChildren(...kids);
    const tools = $('#stepTools');
    if (selStep == null) { tools.replaceChildren(); tools.hidden = true; return; }
    const i = selStep, c = cls(r.steps[i]);
    const move = (d) => { const j = i + d; if (j < 0 || j >= r.steps.length) return; const [m] = r.steps.splice(i, 1); r.steps.splice(j, 0, m); selStep = j; update(); };
    tools.hidden = false;
    tools.replaceChildren(h('b', {}, 'Niveau ' + (i + 1) + ' : ' + (c ? c.fr : '')),
      h('button', { disabled: i === 0 ? '' : null, onclick: () => move(-1) }, '◀ Plus tôt'),
      h('button', { disabled: i === r.steps.length - 1 ? '' : null, onclick: () => move(1) }, 'Plus tard ▶'),
      h('button', { class: 'danger', onclick: () => { r.steps.splice(i, 1); selStep = null; update(); } }, 'Retirer ce niveau'),
      h('button', { onclick: () => { selStep = null; update(); } }, 'Fermer'));
  }

  // Un élément est « sur les fiches » si sa classe est affichée et sa sous-classe choisie.
  const onSheet = (id) => { const f = F.get(id), r = R(); return !!f && shown().some((c) => c.id === f.cls) && (!f.sub || r.subs[f.cls] === f.sub); };
  const inRoute = (l) => { const r = R(), cn = counts(r); return hasF(r, l.a, cn) && hasF(r, l.b, cn); };
  // Points sur les fiches : mes liens toujours ; conflits suggérés si les deux bouts sont affichés ;
  // synergies suggérées seulement si l'utilisateur les demande (pas de « spoiler »).
  const dotLink = (l) => !l.auto || (onSheet(l.a) && onSheet(l.b) && (l.type === 'conflit' || S.spoil));

  // ---------- fiches ----------
  function featNode(id, c) {
    const f = F.get(id), links = allLinks().filter((l) => (l.a === id || l.b === id) && dotLink(l));
    const node = h('div', { class: 'feat' + (f.sub ? ' sub' : '') + (picked === id ? ' picked' : '') + (focus && links.some((l) => l === focus) ? ' focus' : '') + (filtering() ? (featHit(f) ? ' hit' : ' miss') : ''), 'data-id': id, title: f.name, onclick: () => clickFeat(id) },
      h('span', { class: 'nm' }, f.fr), h('span', { class: 'k' }, f.kind),
      f.desc ? h('span', { class: 'd' }, f.desc) : h('span', { class: 'd missing' }, 'Description non relevée. Voir le wiki.'),
      pills(f.tags), optList(id, f), featPick(id, f),
      links.length ? h('span', { class: 'dots' }, [...new Set(links.map((l) => l.type))].map((t) => h('span', { class: 'dot ' + t }))) : null);
    return node;
  }

  function renderGrid() {
    const r = R(), cn = counts(r), g = $('#grid'), kids = [h('div')];
    const cols = shown();
    g.style.setProperty('--cols', cols.length);
    const full = r.steps.length >= MAX;
    $('#visible').replaceChildren(...D.classes.map((c) => { const n = cn[c.id] || 0, on = cols.includes(c);
      return h('span', { class: 'cchip' + (on ? ' on' : ''), style: '--c:' + c.color },
        h('button', { class: 'vis', 'aria-pressed': on ? 'true' : 'false', title: n ? c.fr + ' est dans la route : sa fiche reste affichée.' : (on ? 'Masquer la fiche ' : 'Afficher la fiche ') + c.fr,
          onclick: () => { S.visible = S.visible.includes(c.id) ? S.visible.filter((x) => x !== c.id) : [...S.visible, c.id]; update(); } }, c.fr, n ? h('b', {}, ' ' + n) : null),
        h('button', { class: 'addLvl', 'data-add': c.id, disabled: full ? '' : null, title: 'Ajouter un niveau de ' + c.fr + ' à la route', 'aria-label': 'Ajouter un niveau de ' + c.fr, onclick: () => { r.steps.push(c.id); update(); } }, '+')); }));
    for (const c of cols) {
      const sub = c.subclasses.find((s) => s.id === r.subs[c.id]);
      kids.push(h('div', { class: 'head', style: '--c:' + c.color },
        h('h2', {}, c.fr, ' ', h('span', { class: 'meta' }, '(' + c.name + ')')),
        h('div', { class: 'meta' }, c.primary + ' · sous-classe au niveau ' + c.subclassLevel + ' · ', h('a', { href: c.source, target: '_blank', rel: 'noopener' }, 'wiki')),
        h('div', { class: 'meta' }, sub ? h('b', {}, '◆ ' + (sub.fr || sub.name)) : 'Sous-classe : à choisir dans la case du niveau ' + c.subclassLevel),
        c.note ? h('details', { class: 'chk' }, h('summary', {}, 'Points à vérifier sur le wiki'), h('div', { class: 'muted' }, c.note)) : null));
    }
    for (let lv = 1; lv <= MAX; lv++) {
      kids.push(h('div', { class: 'lvl' }, lv));
      for (const c of cols) {
        const n = cn[c.id] || 0, sub = c.subclasses.find((s) => s.id === r.subs[c.id]);
        const base = c.levels[lv - 1].features.map(([name]) => fid(c.id, null, lv, name));
        const subF = sub ? (sub.levels.find((l) => l.level === lv)?.features || []).map(([name]) => fid(c.id, sub.id, lv, name)) : [];
        const isNext = lv === n + 1 && r.steps.length < MAX;
        kids.push(h('div', { class: 'cell' + (lv <= n ? ' taken' : '') + (isNext ? ' next' : ''), style: '--c:' + c.color },
          base.map((id) => featNode(id, c)),
          lv === c.subclassLevel ? h('div', { class: 'subPick' }, h('div', { class: 'nm' }, sub ? 'Sous-classe choisie' : 'Choisir une sous-classe'),
            h('div', { class: 'chips' }, c.subclasses.map((x) => h('button', { class: r.subs[c.id] === x.id ? 'on' : '', title: x.note || x.name, onclick: () => { r.subs[c.id] = r.subs[c.id] === x.id ? null : x.id; update(); } }, x.fr || x.name))),
            sub && sub.note ? h('div', { class: 'warn' }, sub.note) : null) : null,
          subF.map((id) => featNode(id, c)),
          spellBlocks(c, sub, lv),
          c.pact ? h('div', { class: 'muted' }, 'Pacte : ' + c.pact[lv - 1]) : null,
          isNext ? h('button', { class: 'act', onclick: () => { r.steps.push(c.id); update(); } }, '+ prendre ce niveau') : null,
          lv === n && n > 0 ? h('button', { class: 'act', onclick: () => { r.steps.splice(r.steps.lastIndexOf(c.id), 1); update(); } }, '− retirer') : null));
      }
    }
    g.replaceChildren(...kids);
  }

  // ---------- liens ----------
  function clickFeat(id) {
    if (!linking) { focus = null; return; }
    if (!picked) { picked = id; update(); return; }
    if (picked === id) { picked = null; update(); return; }
    const a = picked, b = id, dlg = $('#dlg');
    $('#dlgEnds').textContent = label(a) + '  ↔  ' + label(b);
    $('#dlgNote').value = '';
    dlg.onclose = () => {
      if (dlg.returnValue === 'ok') S.links.push({ a, b, type: dlg.querySelector('input[name=t]:checked').value, note: $('#dlgNote').value.trim() });
      picked = null; linking = false; update();
    };
    dlg.showModal();
  }

  function drawLines() {
    const svg = $('#lines'), wrap = $('#gridWrap'), r = R(), cn = counts(r);
    svg.replaceChildren();
    if (!S.showLines) return;
    const o = wrap.getBoundingClientRect();
    svg.setAttribute('width', wrap.scrollWidth); svg.setAttribute('height', wrap.scrollHeight);
    const pos = (id) => { const e = wrap.querySelector('[data-id="' + CSS.escape(id) + '"]'); if (!e) return null; const b = e.getBoundingClientRect(); return { l: b.left - o.left + wrap.scrollLeft, r: b.right - o.left + wrap.scrollLeft, y: b.top - o.top + 10 }; };
    for (const l of allLinks()) {
      if (l.auto && !(focus === l || (hasF(r, l.a, cn) && hasF(r, l.b, cn) && (l.type === 'conflit' || S.spoil)))) continue;
      let A = pos(l.a), B = pos(l.b); if (!A || !B) continue;
      if (A.l > B.l) [A, B] = [B, A];
      const same = Math.abs(A.l - B.l) < 5;
      const x1 = A.r, x2 = same ? B.r : B.l, bend = same ? 40 : Math.max(30, (x2 - x1) / 2);
      const d = 'M' + x1 + ',' + A.y + ' C' + (x1 + bend) + ',' + A.y + ' ' + (same ? x2 + bend : x2 - bend) + ',' + B.y + ' ' + x2 + ',' + B.y;
      const col = l.type === 'conflit' ? 'var(--con)' : 'var(--syn)';
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', col);
      p.setAttribute('stroke-width', focus === l ? 4 : 2); p.setAttribute('opacity', focus && focus !== l ? .15 : .75);
      if (l.auto) p.setAttribute('stroke-dasharray', '6 4');
      svg.append(p);
      for (const [x, y] of [[x1, A.y], [x2, B.y]]) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 4); c.setAttribute('fill', col); c.setAttribute('opacity', focus && focus !== l ? .15 : 1); svg.append(c); }
    }
  }

  const CONF = { sources: 'plusieurs sources', wiki: 'wiki', deduction: 'déduction', averifier: 'à vérifier' };
  function linkNode(l, active) {
    return h('div', { class: 'link ' + l.type + (active ? '' : ' idle'), onclick: () => { focus = focus === l ? null : l; update(); const e = document.querySelector('[data-id="' + CSS.escape(l.a) + '"]'); if (focus && e) e.scrollIntoView({ block: 'center', behavior: 'smooth' }); } },
      l.auto ? null : h('button', { class: 'del', title: 'Supprimer', onclick: (e) => { e.stopPropagation(); S.links.splice(S.links.indexOf(l), 1); focus = null; update(); } }, '×'),
      h('div', { class: 'ends' }, label(l.a) + ' ↔ ' + label(l.b)),
      h('div', {}, l.auto ? l.text : (l.note || h('span', { class: 'muted' }, 'Sans note.'))),
      h('div', {}, h('span', { class: 'tag' }, l.type), l.auto ? h('span', { class: 'tag' }, CONF[l.conf]) : h('span', { class: 'tag' }, 'mon lien'),
        l.auto ? h('a', { class: 'muted', href: l.source, target: '_blank', rel: 'noopener', style: 'margin-left:6px', onclick: (e) => e.stopPropagation() }, 'source') : null));
  }

  function renderLinks() {
    const r = R(), cn = counts(r);
    const here = SUG.filter((l) => onSheet(l.a) && onSheet(l.b));
    const conf = here.filter((l) => l.type === 'conflit').sort((a, b) => inRoute(b) - inRoute(a));
    const syn = here.filter((l) => l.type === 'synergie').sort((a, b) => inRoute(b) - inRoute(a));
    $('#liens').replaceChildren(...[
      h('h3', {}, 'Liens'),
      h('div', { class: 'muted' }, 'Point rouge = conflit entre deux éléments des fiches affichées. Trait plein = mon lien. Pointillé = conflit présent dans la route. Cliquer sur un lien pour le voir.'),
      h('h3', { style: 'margin-top:8px;font-size:13px' }, 'Mes liens (' + S.links.length + ')'),
      S.links.length ? S.links.map((l) => linkNode(l, true)) : h('div', { class: 'muted' }, 'Aucun lien. Utiliser « Relier deux éléments ».'),
      h('h3', { style: 'margin-top:8px;font-size:13px' }, 'Conflits dans les fiches affichées (' + conf.length + ')'),
      conf.length ? conf.map((l) => linkNode(l, inRoute(l))) : h('div', { class: 'muted' }, 'Aucun conflit connu entre ces fiches.'),
      conf.length ? h('div', { class: 'muted' }, 'Les conflits présents dans la route sont en premier. Les autres sont grisés.') : null,
      h('details', { open: S.spoil ? '' : null }, h('summary', { class: 'muted' }, 'Synergies suggérées — attention, cela dévoile les combinaisons'),
        h('label', { class: 'muted', style: 'display:block;margin:4px 0' }, h('input', { type: 'checkbox', checked: S.spoil ? '' : null, onchange: (e) => { S.spoil = e.target.checked; update(); } }), ' Montrer aussi les points verts et les fils sur les fiches'),
        syn.map((l) => linkNode(l, inRoute(l))))].flat().filter(Boolean));
  }

  // ---------- bilan ----------
  function slots(r, cn) {
    const parts = [];
    for (const c of D.classes) {
      const n = cn[c.id] || 0, sub = c.subclasses.find((s) => s.id === r.subs[c.id]);
      if (c.caster === 'full' && n >= 1) parts.push(n);
      else if (c.caster === 'half' && n >= 2) parts.push(n / 2);
      else if (sub && sub.caster === 'third' && n >= 3) parts.push(n / 3);
    }
    if (!parts.length) return null;
    const esl = parts.length === 1 ? Math.ceil(parts[0]) : Math.floor(parts.reduce((a, b) => a + b, 0));
    if (esl < 1) return null;
    return { esl, text: D.slotTable[Math.min(esl, 12) - 1].map((n, i) => n + ' × niv. ' + (i + 1)).join(', '), multi: parts.length > 1 };
  }

  function renderBilan() {
    const r = R(), cn = counts(r), total = r.steps.length;
    const race = D.races.find((x) => x.id === r.race) || D.races[0], sr = race.subraces.find((x) => x.id === r.subrace);
    const order = [...new Set(r.steps)].map(cls);
    const armour = new Set(), weapons = new Set(), skills = [];
    order.forEach((c, i) => { const p = i === 0 ? c.start : c.multi; p.armour.forEach((a) => armour.add(a)); p.weapons.forEach((w) => weapons.add(w)); if (i > 0 && p.skills) skills.push(c.fr + ' : ' + p.skills); });
    // Maîtrises en plus : éléments obtenus, options et dons choisis, traits de race qui portent le post-it « maitrises ».
    const extra = [];
    const profFrom = (label, desc) => { if (!desc) return; const found = [];
      if (/armure/i.test(desc)) { if (/légère/i.test(desc)) found.push(['a', 'Armure légère']); if (/intermédiaire/i.test(desc)) found.push(['a', 'Armure intermédiaire']); if (/lourde/i.test(desc)) found.push(['a', 'Armure lourde']); }
      if (/bouclier/i.test(desc)) found.push(['a', 'Boucliers']);
      if (/armes? simples?/i.test(desc)) found.push(['w', 'Armes simples']);
      if (/armes? (martiales?|de guerre)/i.test(desc)) found.push(['w', 'Armes martiales']);
      for (const [k, v] of found) (k === 'a' ? armour : weapons).add(v);
      extra.push(h('span', { title: desc, class: 'src' }, label)); };
    const isProf = (tags) => (tags || []).includes('maitrises');
    for (const [id, f] of F) { if (!hasF(r, id, cn)) continue;
      if (isProf(f.tags)) profFrom(cls(f.cls).fr + ' · ' + f.fr, f.desc);
      const p = picksOf(id);
      if (f.kind === 'don') for (const x of (D.feats || [])) { if (p.includes(x[0]) && isProf(x[3])) profFrom('Don · ' + (x[1] || x[0]), x[2]); }
      else for (const o of f.options) if (p.includes(o[0]) && isProf(o[3])) profFrom(f.fr + ' · ' + (o[1] || o[0]), o[2]); }
    for (const [n, d, fr, tg] of [...race.features, ...(sr ? sr.features : [])]) if (isProf(tg)) profFrom((sr ? sr.fr || sr.name : race.fr || race.name) + ' · ' + (fr || n), d);
    let feats = 0; const nextFeat = [];
    for (const c of order) {
      const n = cn[c.id];
      feats += c.levels.filter((l) => l.level <= n && l.features.some((f) => f[2] === 'don')).length;
      const nx = c.levels.find((l) => l.level > n && l.features.some((f) => f[2] === 'don'));
      if (nx) nextFeat.push(c.fr + ' ' + n + ' → don au niveau ' + nx.level + ' (' + (nx.level - n) + ' niveau' + (nx.level - n > 1 ? 'x' : '') + ')');
    }
    const sl = slots(r, cn), w = cn.warlock ? cls('warlock').pact[cn.warlock - 1] : null;
    const missSub = order.filter((c) => cn[c.id] >= c.subclassLevel && !r.subs[c.id]);
    $('#bilan').replaceChildren(...[
      h('h3', {}, 'Bilan — niveau ' + total + ' / ' + MAX),
      total ? h('div', { class: 'kv' },
        h('b', {}, 'Classes'), h('span', {}, order.map((c) => c.fr + ' ' + cn[c.id] + (r.subs[c.id] ? ' (' + (c.subclasses.find((s) => s.id === r.subs[c.id]).fr || c.subclasses.find((s) => s.id === r.subs[c.id]).name) + ')' : '')).join(' / ')),
        h('b', {}, 'Sauvegardes'), h('span', {}, (() => { const v = statView(r); return AB.map(([k, , abbr]) => abbr + ' ' + sign(v.save[k]) + (v.saveProf.has(k) ? '●' : '')).join('  '); })()),
        h('b', {}, 'Armures'), h('span', {}, [...armour].join(', ') || '—'),
        h('b', {}, 'Armes'), h('span', {}, [...weapons].join(', ') || '—'),
        extra.length ? h('b', {}, 'Maîtrises en plus') : null, extra.length ? h('span', { class: 'srcs' }, extra) : null,
        skills.length ? h('b', {}, 'Compétences') : null, skills.length ? h('span', {}, skills.join(' ; ')) : null,
        h('b', {}, 'Dons'), h('span', {}, String(feats)),
        sl ? h('b', {}, 'Emplacements') : null, sl ? h('span', {}, sl.text + (sl.multi ? ' (estimation : somme des fractions, arrondie vers le bas. Les sources ne sont pas d\'accord sur l\'arrondi)' : '')) : null,
        w ? h('b', {}, 'Pacte') : null, w ? h('span', {}, w + ' (repos court, à part)') : null)
        : h('div', { class: 'muted' }, 'La route est vide. Cliquer sur « + prendre ce niveau » dans une fiche.'),
      nextFeat.length ? h('ul', { class: 'muted' }, nextFeat.map((t) => h('li', {}, t))) : null,
      missSub.length ? h('div', { class: 'muted', style: 'color:var(--con)' }, 'Sous-classe à choisir : ' + missSub.map((c) => c.fr).join(', ') + '.') : null,
      (() => { const rows = [...F].filter(([id, f]) => hasF(r, id, cn) && picksOf(id).length).map(([id, f]) => h('li', {}, h('b', {}, cls(f.cls).fr + ' ' + f.level + ' · ' + f.fr + ' : '), pickedNames(id, f).join(', ')));
        return rows.length ? h('div', {}, h('h3', { style: 'margin-top:10px;font-size:13px' }, 'Choix de la route'), h('ul', {}, rows)) : null; })(),
      (() => { const g = gainedSpells(r, cn); if (!g.length) return null; const by = {};
        for (const x of g) { const k = x.cls.fr + ' · ' + (x.spell[2] === 0 ? 'sorts mineurs' : 'niveau ' + x.spell[2]); (by[k] = by[k] || []).push(x.spell[1] || x.spell[0]); }
        return h('div', {}, h('h3', { style: 'margin-top:10px;font-size:13px' }, 'Sorts choisis (' + g.length + ')'), h('ul', {}, Object.keys(by).sort().map((k) => h('li', {}, h('b', {}, k + ' : '), by[k].sort().join(', '))))); })(),
      (() => { const m = illPicks(r); return m.length ? h('div', {}, h('h3', { style: 'margin-top:10px;font-size:13px' }, 'Pouvoirs illithids (' + m.length + ')'),
        h('div', {}, m.map((p) => p[1] || p[0]).join(', ')), m.some((p) => p[4] === 'elite') ? h('div', { class: 'muted' }, 'La route contient un pouvoir d\'élite : elle demande la transformation en demi-illithid.') : null) : null; })(),
      routeTags(r, cn, race, sr),
      h('h3', { style: 'margin-top:10px;font-size:13px' }, 'Race : ' + (sr ? sr.fr || sr.name : race.fr || race.name) + ' · vitesse ' + race.speed),
      h('ul', {}, [...race.features, ...(sr ? sr.features : [])].map(([n, d, fr, tg]) => h('li', {}, h('b', { title: n }, fr || n), ' — ', h('span', { class: 'muted' }, d), pills(tg))))].filter(Boolean));
  }

  function renderNotes() {
    const r = R();
    $('#notes').replaceChildren(h('h3', {}, 'Notes de la route'),
      h('textarea', { placeholder: 'Mes observations sur cette route…', oninput: (e) => { r.notes = e.target.value; save(); } }, r.notes || ''),
      h('div', { class: 'muted' }, 'Les notes sont gardées avec la route. Elles partent aussi dans « Exporter ».'));
  }

  function update() {
    if (!Array.isArray(S.tagFilter)) S.tagFilter = [];
    const focusKey = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.f : null;
    save(); renderTop(); renderRoute(); renderTags(); renderGrid(); renderFeats(); renderIllithid(); renderStats(); renderSheet(); renderBilan(); renderNotes(); renderLinks(); renderDefense(); renderTabs();
    document.body.classList.toggle('filtering', filtering());
    document.body.classList.toggle('linking', linking);
    $('#linkBtn').classList.toggle('on', linking); $('#linesBtn').classList.toggle('on', S.showLines);
    $('#tagbar').hidden = S.showTags !== true && !filtering(); $('#tagBtn').classList.toggle('on', !$('#tagbar').hidden); $('#tagBtn').textContent = filtering() ? 'Effacer le filtre (' + S.tagFilter.length + ')' : 'Filtrer par thème';
    document.documentElement.style.setProperty('--stick', ($('#route').offsetHeight + 12) + 'px');
    $('#hint').textContent = picked ? 'Cliquer sur le deuxième élément.' : 'Cliquer sur le premier élément.';
    if (focusKey) { const el = document.querySelector('[data-f="' + focusKey.replace(/"/g, '') + '"]'); if (el) el.focus(); }
    requestAnimationFrame(drawLines);
  }

  // ---------- commandes ----------
  $('#regles').replaceChildren(h('h3', {}, 'Règles de multiclasse'), h('ul', {}, D.rules.map((t) => h('li', {}, t))),
    h('div', { class: 'muted' }, h('a', { href: 'https://bg3.wiki/wiki/Classes', target: '_blank', rel: 'noopener' }, 'Source : bg3.wiki')));
  // Au changement de route, les fiches affichées repartent des classes de la route (ou des 4 classes par défaut si la route est vide).
  const DEF_VISIBLE = ['fighter', 'rogue', 'paladin', 'warlock'];
  const resetVisible = () => { const own = [...new Set(R().steps)]; S.visible = own.length ? own : DEF_VISIBLE.slice(); selStep = null; openTag = null; focus = null; picked = null; linking = false; };
  $('#routeSel').onchange = (e) => { S.current = +e.target.value; resetVisible(); update(); };
  $('#routeName').onchange = (e) => { R().name = e.target.value.trim() || 'Sans nom'; update(); };
  $('#newRoute').onclick = () => { S.routes.push(newRoute('Route ' + (S.routes.length + 1))); S.current = S.routes.length - 1; resetVisible(); update(); };
  $('#dupRoute').onclick = () => { const c = JSON.parse(JSON.stringify(R())); c.id = newRoute('').id; c.name += ' (copie)'; S.routes.push(c); S.current = S.routes.length - 1; update(); };
  $('#delRoute').onclick = () => { if (!confirm('Supprimer la route « ' + R().name + ' » ?')) return; S.routes.splice(S.current, 1); if (!S.routes.length) S.routes.push(newRoute('Ma première route')); S.current = 0; resetVisible(); update(); };
  $('#charSel').onchange = (e) => {
    const r = R(), c = (D.characters || []).find((x) => x.id === e.target.value);
    if (!c) { delete r.who; update(); return; }
    const d = c.base || c.scores, st = r.stats, differs = st && d && !AB.every(([k]) => (st.base[k] || 8) === d[k]);
    const keep = differs && !confirm('Remplacer les caractéristiques de cette route par la répartition d\'origine de ' + c.name + ' ?\n\nOK : remplacer.\nAnnuler : garder les caractéristiques actuelles.');
    r.who = c.id;
    if (keep) { r.race = c.race; r.subrace = c.subrace || ''; } else loadWho(r, c);
    update();
  };
  $('#raceSel').onchange = (e) => { R().race = e.target.value; R().subrace = ''; update(); };
  $('#subraceSel').onchange = (e) => { R().subrace = e.target.value; update(); };
  $('#cleanBtn').onclick = openClean;
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#clean').hidden) { $('#clean').hidden = true; $('#clean').replaceChildren(); document.body.classList.remove('cleanOpen'); } });
  $('#tagBtn').onclick = () => { if (filtering()) { S.tagFilter = []; S.showTags = false; } else S.showTags = $('#tagbar').hidden; update(); };
  for (const m of document.querySelectorAll('details.menu')) m.querySelector('.menuList').addEventListener('click', () => { m.open = false; });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { document.documentElement.style.setProperty('--stick', ($('#route').offsetHeight + 12) + 'px'); requestAnimationFrame(drawLines); });
  $('#linkBtn').onclick = () => { linking = !linking; picked = null; update(); };
  $('#linesBtn').onclick = () => { S.showLines = !S.showLines; update(); };
  $('#exportBtn').onclick = () => { const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' })), download: 'fiches-bg3.json' }); a.click(); };
  $('#importBtn').onclick = () => $('#importFile').click();
  $('#importFile').onchange = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try { const d = JSON.parse(await file.text()); if (!d.routes || !d.routes.length) throw 0; if (confirm('Remplacer les routes et les liens actuels par ce fichier ?')) { S = Object.assign({ links: [], showLines: true, current: 0 }, d); update(); } }
    catch (err) { alert('Fichier non valide.'); }
    e.target.value = '';
  };
  window.addEventListener('resize', () => { document.documentElement.style.setProperty('--stick', ($('#route').offsetHeight + 12) + 'px'); drawLines(); });
  // Accès pour sync.js : seules les routes et les liens sont synchronisés, pas les réglages d'affichage.
  window.BG3_APP = {
    data: () => ({ routes: S.routes, links: S.links }),
    load: (d) => { if (!d || !Array.isArray(d.routes) || !d.routes.length) return; const id = (R() || {}).id; S.routes = d.routes; S.links = Array.isArray(d.links) ? d.links : [];
      const i = S.routes.findIndex((r) => r.id === id); S.current = i >= 0 ? i : 0; focus = null; picked = null; update(); },
  };
  update();
  if (location.hash === '#fiche') openClean();   // ouvre directement la fiche au propre
})();
