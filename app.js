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
  const featPick = (id, f) => { if (f.kind !== 'don' || !(D.feats || []).length) return null; const cur = picksOf(id)[0], ft = D.feats.find((x) => x[0] === cur);
    return h('div', { onclick: (e) => e.stopPropagation() },
      h('select', { class: 'featSel', onchange: (e) => { const r = R(); picksOf(id); if (e.target.value) r.picks[id] = [e.target.value]; else delete r.picks[id]; update(); } },
        h('option', { value: '' }, 'Choisir un don…'), D.feats.map((x) => h('option', { value: x[0], selected: x[0] === cur ? '' : null }, x[1] || x[0]))),
      ft ? h('div', { class: 'opt chosen' }, pills(ft[3]), h('span', { class: 'd' }, ft[2] || 'Effet non relevé. Voir le wiki.')) : null); };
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
    for (const f of F.values()) if (cols.some((c) => c.id === f.cls)) { bump(f.tags); f.options.forEach((o) => bump(o[3])); }
    $('#tagbar').replaceChildren(h('span', { class: 'muted' }, 'Post-it :'),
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

  function routeTags(r, cn, race, sr) {
    const count = {};
    for (const [id, f] of F) if (hasF(r, id, cn)) for (const t of [...f.tags, ...pickedTags(id, f)]) count[t] = (count[t] || 0) + 1;
    for (const f of [...race.features, ...(sr ? sr.features : [])]) for (const t of f[3] || []) count[t] = (count[t] || 0) + 1;
    for (const g of gainedSpells(r, cn)) for (const t of g.spell[5] || []) count[t] = (count[t] || 0) + 1;
    for (const p of illPicks(r)) for (const t of p[3] || []) count[t] = (count[t] || 0) + 1;
    const ids = Object.keys(count).sort((a, b) => count[b] - count[a]);
    return ids.length ? h('div', {}, h('h3', { style: 'margin-top:10px;font-size:13px' }, 'Post-it de la route'), h('span', { class: 'pills' }, ids.map((t) => pill(t, count[t]))),
      h('div', { class: 'muted' }, 'Les options, les dons, les sorts et les pouvoirs illithids choisis sont comptés.')) : null;
  }

  // ---------- route ----------
  function renderTop() {
    const sel = $('#routeSel'); sel.replaceChildren(...S.routes.map((r, i) => h('option', { value: i, selected: i === S.current ? '' : null }, r.name)));
    $('#routeName').value = R().name;
    const r = R();
    $('#raceSel').replaceChildren(...D.races.map((x) => h('option', { value: x.id, selected: x.id === r.race ? '' : null }, x.fr || x.name)));
    const race = D.races.find((x) => x.id === r.race) || D.races[0];
    const ss = $('#subraceSel');
    ss.replaceChildren(...race.subraces.map((x) => h('option', { value: x.id, selected: x.id === r.subrace ? '' : null }, x.fr || x.name)));
    ss.hidden = !race.subraces.length;
    if (race.subraces.length && !race.subraces.some((x) => x.id === r.subrace)) r.subrace = race.subraces[0].id;
    if (!race.subraces.length) r.subrace = '';
  }

  function renderRoute() {
    const r = R(), seen = {}, box = $('#steps');
    const kids = [];
    for (let i = 0; i < MAX; i++) {
      const c = r.steps[i] && cls(r.steps[i]);
      if (!c) { kids.push(h('div', { class: 'step' }, h('div', { class: 'n' }, 'Niv. ' + (i + 1)))); continue; }
      seen[c.id] = (seen[c.id] || 0) + 1;
      kids.push(h('div', {
        class: 'step full', style: '--c:' + c.color, draggable: 'true', title: 'Glisser pour changer l\'ordre',
        ondragstart: (e) => e.dataTransfer.setData('text/plain', String(i)),
        ondragover: (e) => { e.preventDefault(); e.currentTarget.classList.add('drop'); },
        ondragleave: (e) => e.currentTarget.classList.remove('drop'),
        ondrop: (e) => { e.preventDefault(); const from = +e.dataTransfer.getData('text/plain'); if (!Number.isNaN(from)) { const [m] = r.steps.splice(from, 1); r.steps.splice(i, 0, m); update(); } },
      }, h('div', { class: 'n' }, 'Niv. ' + (i + 1)), h('div', {}, c.fr + ' ' + seen[c.id]),
        h('button', { class: 'x', title: 'Retirer ce niveau', onclick: () => { r.steps.splice(i, 1); update(); } }, '×')));
    }
    box.replaceChildren(...kids);
    $('#addBtns').replaceChildren(...D.classes.map((c) => h('button', { style: 'border-left:5px solid ' + c.color, disabled: r.steps.length >= MAX ? '' : null, onclick: () => { r.steps.push(c.id); update(); } }, '+ ' + c.fr)));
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
    $('#visible').replaceChildren(h('span', { class: 'muted' }, 'Fiches affichées :'), ...D.classes.map((c) => h('button', { class: cols.includes(c) ? 'on' : '', style: 'border-left:5px solid ' + c.color, title: r.steps.includes(c.id) ? 'Classe dans la route : toujours affichée' : '', onclick: () => { S.visible = S.visible.includes(c.id) ? S.visible.filter((x) => x !== c.id) : [...S.visible, c.id]; update(); } }, c.fr)));
    for (const c of cols) {
      const sub = c.subclasses.find((s) => s.id === r.subs[c.id]);
      kids.push(h('div', { class: 'head', style: '--c:' + c.color },
        h('h2', {}, c.fr, ' ', h('span', { class: 'meta' }, '(' + c.name + ')')),
        h('div', { class: 'meta' }, c.primary + ' · sous-classe au niveau ' + c.subclassLevel + ' · ', h('a', { href: c.source, target: '_blank', rel: 'noopener' }, 'wiki')),
        h('div', { class: 'meta' }, sub ? h('b', {}, '◆ ' + (sub.fr || sub.name)) : 'Sous-classe : à choisir dans la case du niveau ' + c.subclassLevel),
        c.note ? h('div', { class: 'warn' }, '⚠ ' + c.note) : null));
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
        h('b', {}, 'Sauvegardes'), h('span', {}, order[0].saves.join(', ') + ' (première classe)'),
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
    save(); renderTop(); renderRoute(); renderTags(); renderGrid(); renderFeats(); renderIllithid(); renderBilan(); renderNotes(); renderLinks();
    document.body.classList.toggle('filtering', filtering());
    document.body.classList.toggle('linking', linking);
    $('#linkBtn').classList.toggle('on', linking); $('#linesBtn').classList.toggle('on', S.showLines);
    $('#hint').textContent = picked ? 'Cliquer sur le deuxième élément.' : 'Cliquer sur le premier élément.';
    requestAnimationFrame(drawLines);
  }

  // ---------- commandes ----------
  $('#regles').replaceChildren(h('h3', {}, 'Règles de multiclasse'), h('ul', {}, D.rules.map((t) => h('li', {}, t))),
    h('div', { class: 'muted' }, h('a', { href: 'https://bg3.wiki/wiki/Classes', target: '_blank', rel: 'noopener' }, 'Source : bg3.wiki')));
  $('#routeSel').onchange = (e) => { S.current = +e.target.value; focus = null; update(); };
  $('#routeName').onchange = (e) => { R().name = e.target.value.trim() || 'Sans nom'; update(); };
  $('#newRoute').onclick = () => { S.routes.push(newRoute('Route ' + (S.routes.length + 1))); S.current = S.routes.length - 1; update(); };
  $('#dupRoute').onclick = () => { const c = JSON.parse(JSON.stringify(R())); c.id = newRoute('').id; c.name += ' (copie)'; S.routes.push(c); S.current = S.routes.length - 1; update(); };
  $('#delRoute').onclick = () => { if (!confirm('Supprimer la route « ' + R().name + ' » ?')) return; S.routes.splice(S.current, 1); if (!S.routes.length) S.routes.push(newRoute('Ma première route')); S.current = 0; update(); };
  $('#raceSel').onchange = (e) => { R().race = e.target.value; R().subrace = ''; update(); };
  $('#subraceSel').onchange = (e) => { R().subrace = e.target.value; update(); };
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
  window.addEventListener('resize', drawLines);
  // Accès pour sync.js : seules les routes et les liens sont synchronisés, pas les réglages d'affichage.
  window.BG3_APP = {
    data: () => ({ routes: S.routes, links: S.links }),
    load: (d) => { if (!d || !Array.isArray(d.routes) || !d.routes.length) return; const id = (R() || {}).id; S.routes = d.routes; S.links = Array.isArray(d.links) ? d.links : [];
      const i = S.routes.findIndex((r) => r.id === id); S.current = i >= 0 ? i : 0; focus = null; picked = null; update(); },
  };
  update();
})();
