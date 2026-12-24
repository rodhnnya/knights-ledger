{
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const KEY = 'knights-ledger-1', PH = ['c', 'm', 's', 'h', 'f', 'e'];
const PN = { c: 'Command', m: 'Movement', s: 'Shooting', h: 'Charge', f: 'Fight', e: 'End of turn' };
const uid = () => Math.random().toString(36).slice(2, 9);
const btn = (a, label, cls = '', arg = '', dis = 0) => `<button type="button" class="${cls}" data-a="${a}" data-v="${esc(arg)}"${dis ? ' disabled' : ''}>${label}</button>`;
const opts = (list, cur) => list.map(([v, l]) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(l)}</option>`).join('');

/* ---------- State ---------- */
const sample = () => ({ v: 1, t: 0, tab: 'army', sample: 1, saved: [], opp: { disp: 'th', tyrant: '', quarry: '' }, game: null,
  army: { name: 'Valourstrike and Foebreakers', size: 'sf', det: ['val', 'foe'], disp: 'pf', wl: 'a2', units: [
    { id: 'a1', type: 'castellan', enh: 'auto' }, { id: 'a2', type: 'paladin', enh: 'helm' }, { id: 'a3', type: 'gallant', enh: 'sigil' },
    { id: 'a4', type: 'lancer', enh: 'chalice' }, { id: 'a5', type: 'warglaive' }, { id: 'a6', type: 'warglaive' }] } });
let S, fresh = false, hist = [], pre = { first: 'me', mode: 'tac', fixed: ['bring', 'assn'], deed: 'tally', qual: 'eager', rolled: false }, pickS = null, q = '', mineOnly = true, stab = 'mine';
try { S = JSON.parse(localStorage.getItem(KEY)); } catch { }
if (!S || S.v !== 1) { S = sample(); fresh = true; }
const startedFresh = fresh;
let push = () => { };
const save = () => { S.t = Date.now(); fresh = false; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } push(); };
const G = () => S.game;
let tt; const toast = m => { $('toast').textContent = m; $('toast').classList.add('show'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('show'), 2400); };
const mark = () => { hist.push(JSON.stringify(S.game)); if (hist.length > 60) hist.shift(); };

/* ---------- Army helpers ---------- */
const U = u => D.units[u.type], has = (u, k) => U(u).k.includes(k);
const unit = id => S.army.units.find(u => u.id === id);
const enhs = () => S.army.det.flatMap(d => D.det[d].e.map(e => ({ ...e, det: d })));
const enhOf = u => enhs().find(e => e.id === u.enh);
const name = u => { const same = S.army.units.filter(x => x.type === u.type); return U(u).n + (same.length > 1 ? ' ' + (same.indexOf(u) + 1) : ''); };
const price = u => { const p = U(u).pts, i = S.army.units.filter(x => x.type === u.type).indexOf(u) + 1; return (p[1] && i >= p[1] ? p[2] : p[0]) + (u.opt && U(u).opt ? U(u).opt.pts : 0) + (enhOf(u)?.pts || 0); };
const total = () => S.army.units.reduce((a, u) => a + price(u), 0);
const dps = () => S.army.det.reduce((a, d) => a + D.det[d].dp, 0);
const canEnh = (u, e) => (e.only ? has(u, e.only) : has(u, 'ik')) && (e.up || has(u, 'char')) && !has(u, 'epic') && !has(u, 'noenh');
const disps = () => [...new Set(S.army.det.flatMap(d => D.det[d].fd))];
const prim = (a, b) => D.prim.find(m => m.me === a && m.op === b);
const myPrim = () => prim(S.army.disp, S.opp.disp), oppPrim = () => prim(S.opp.disp, S.army.disp);
function problems() {
  const a = S.army, z = D.size[a.size], o = [], us = a.units, n = {};
  if (!a.det.length) o.push('Pick at least one detachment.');
  if (dps() > z.dp && !(a.size === 'inc' && a.det.length === 1)) o.push(`Detachments cost ${dps()} DP. You have ${z.dp}.`);
  if (a.det.filter(d => D.det[d].u).length > 1) o.push('Spearhead-at-Arms and Throne-bonded Outriders cannot be taken together.');
  if (total() > z.pts) o.push(`${total() - z.pts} points over the ${z.pts} limit.`);
  us.forEach(u => n[u.type] = (n[u.type] || 0) + 1);
  for (const t in n) { const x = D.units[t], bl = x.k.includes('bl') || (x.k.includes('arm') && a.det.includes('spear')), l = x.k.includes('epic') ? 1 : z.lim * (bl ? 2 : 1); if (n[t] > l) o.push(`${x.n}: ${n[t]} taken, the limit is ${l}.`); }
  const e = us.map(enhOf).filter(Boolean), c = {}; e.forEach(x => c[x.id] = (c[x.id] || 0) + 1);
  if (e.length - e.filter((x, i) => x.up && e.findIndex(y => y.id === x.id) !== i).length > z.enh) o.push(`Too many Enhancements. The limit is ${z.enh}.`);
  for (const i in c) { const x = e.find(y => y.id === i); if (c[i] > (x.up ? 3 : 1)) o.push(`${x.n} can be taken ${x.up ? 'three times' : 'once'}.`); }
  us.forEach(u => { const x = enhOf(u); if (x && !canEnh(u, x)) o.push(`${name(u)} cannot take ${x.n}.`); });
  const ad = us.filter(u => has(u, 'ad'));
  if (ad.length && !a.det.includes('forge')) o.push('Mechanicus units need the Questor Forgepact detachment.');
  if (ad.reduce((s, u) => s + price(u), 0) > 500) o.push('Mechanicus units are limited to 500 points.');
  const w = unit(a.wl); if (!w || !has(w, 'char') || !has(w, 'ik')) o.push('Pick a Knight Character as Warlord. Armigers cannot be Warlord.');
  if (!disps().includes(a.disp)) o.push('Pick a Force Disposition.');
  return o;
}

/* ---------- Battle helpers ---------- */
const code = () => (G().turn === 'me' ? 'm' : 'o') + G().ph, pk = () => G().round + code(), tk = () => G().round + G().turn;
const st8 = u => G().u[u.id], live = u => st8(u).st === 'field', shocked = u => st8(u).bs;
const maxW = u => U(u).w * (U(u).models || 1);
const damaged = u => U(u).dmg && st8(u).w <= U(u).dmg && st8(u).w > 0, half = u => st8(u).w * 2 <= maxW(u);
const quals = () => G().oath.q, honoured = () => G().oath.done > 0;
const lastTurn = () => G().turn !== G().first;
const bonded = id => S.army.units.filter(u => st8(u)?.bond === id);
const strats = () => [...D.core, ...S.army.det.flatMap(d => D.det[d].s.map(s => ({ ...s, det: D.det[d].n })))];
const usedNow = () => G().used.filter(x => x.pk === pk());
const hits = u => usedNow().some(x => x.units.includes(u.id));
function price2(s, u, plus) {
  let c = s.cp + (plus ? 1 : 0), why = [], lock = [], multi = 0;
  if (!u) return { c, why, lock, multi };
  const e = enhOf(u)?.id, lead = unit(st8(u).bond);
  if (s.id === 'k3' && u.type === 'lancer') { c = 0; multi = 1; why.push('Shock Charge'); }
  else if (s.id === 'k3' && e === 'tread' && !G().lock['tread' + tk()]) { c = 0; why.push('Vengeful Tread'); lock.push('tread' + tk()); }
  if (s.id === 'k8' && has(u, 'arm') && lead && enhOf(lead)?.id === 'tuition' && bonded(lead.id).length > 1 && !G().lock['tuition' + tk()]) { c = 0; why.push('Martial Tuition'); lock.push('tuition' + tk()); }
  if ((s.id === 'k5' || s.id === 'k6') && e === 'over') { c--; why.push('Ancestral Overbleed'); }
  if (s.id === 'k6' && u.type === 'moirax') { c--; multi = 1; why.push('Protection Protocols'); }
  if (s.core && u.type === 'canis' && c > 0 && !G().lock['tact' + G().round]) { c--; why.push('Tactical Leader'); lock.push('tact' + G().round); }
  return { c: Math.max(0, c), why, lock, multi };
}
function targets(s) {
  const f = s.f, g = G();
  return S.army.units.filter(u => {
    const z = st8(u); if (hits(u) || z.bs) return false;
    if (f === 'deadik') return z.st === 'dead' && has(u, 'ik');
    if (f === 'res') return z.st === 'reserve';
    if (z.st !== 'field') return false;
    if (s.id === 'k2') return half(u);
    if (f === 'any') return true;
    if (f === 'over') return !has(u, 'tit');
    if (f === 'bond') return has(u, 'arm') || (has(u, 'tit') && bonded(u.id).some(b => live(b) && !shocked(b) && !hits(b)));
    if (f === 'bondT') return has(u, 'tit') && bonded(u.id).some(b => live(b) && !shocked(b) && !hits(b));
    if (f === 'dom') return has(u, 'dom') && has(u, 'ik');
    return has(u, f);
  }).filter(u => {
    if (usedNow().some(x => x.s === s.id && !x.free) && !price2(s, u).multi) return false;
    return price2(s, u).c <= g.cp;
  });
}
const inPhase = s => s.p.includes('any') ? G().ph !== 'e' : s.p.includes(code());
function blocked(s) {
  if (!inPhase(s)) return 'Wrong phase';
  if (s.once && G().used.some(x => x.s === s.id)) return 'Used this battle';
  if (s.r2 && G().round < 2) return 'From round 2';
  if (s.id === 'o1' && !S.army.units.some(u => has(u, 'arm') && live(u) && shocked(u))) return 'No battle-shocked Armiger';
  if (targets(s).length) return '';
  if (usedNow().some(x => x.s === s.id && !x.free)) return 'Used this phase';
  if (G().cp < s.cp) return 'Not enough CP';
  return 'No unit can be targeted';
}
function reminders(c) {
  const o = [], us = S.army.units, g = G(), on = us.filter(u => !g || live(u)), add = (k, n, x, from) => o.push({ k, n, x, from });
  const need = { res: () => g && us.some(u => st8(u).st === 'reserve'), tit: () => on.some(u => has(u, 'tit')), haz: () => on.some(u => U(u).wp.some(w => /Hazard/.test(w.k))) };
  if (g && c === 'mc' && g.sec.mode === 'tac') add('draw', 'Draw two secondary missions', 'Start of your Command phase. Add them in Score.', 'Mission');
  D.army.forEach(r => { if (r.p.includes(c) && r.n !== 'Bondsman' && !/allying/.test(r.n)) add(r.n, r.n, r.x, 'Army rule'); });
  if (g) D.quals.filter(x => quals().includes(x.id) && x.p.includes(c)).forEach(x => add(x.id, x.n, x.x, 'Your Oath'));
  S.army.det.forEach(d => D.det[d].r.forEach(r => { if (r.p.includes(c) && !r.heal) add(r.n, r.n, r.x, D.det[d].n); }));
  us.forEach(u => { const e = enhOf(u); if (e && e.p.includes(c) && (!g || (live(u) && !g.exp.includes(u.id + e.id)))) add(e.id + u.id, e.n, e.x, name(u)); });
  const seen = {}; on.forEach(u => U(u).ab.forEach(b => { if (!b.p.includes(c)) return; if (b.n === 'Tactical Leader' && g.lock['tact' + g.round]) return; if (g?.exp.includes(u.id + b.n)) return; const k = u.type + b.n; if (seen[k]) seen[k].from = U(u).n + ' (all)'; else { add(k, b.n, b.x, name(u)); seen[k] = o[o.length - 1]; } }));
  if (g) on.forEach(u => { const l = unit(st8(u).bond); if (l && U(l).bp?.includes(c)) add('b' + u.id, `${name(u)}: ${name(l)}’s Bondsman ability`, U(l).bond, 'Bondsman'); });
  if (g && c === 'ms') { if (myPrim()?.act && /action/.test(myPrim().act)) add('act', myPrim().n, myPrim().act, 'Primary mission'); g.sec.active.map(i => D.sec.find(x => x.id === i)).filter(x => x.act).forEach(x => add(x.id, x.n, x.x, 'Secondary mission')); }
  if (g && myPrim()?.act && ((c === 'mc' && /^Start of your turn/.test(myPrim().act)) || (c === 'me' && /^A unit/.test(myPrim().act)))) add('act', myPrim().n, myPrim().act, 'Primary mission');
  if (!g && myPrim()?.act && /^Start of battle/.test(myPrim().act)) add('act', myPrim().n, myPrim().act, 'Primary mission');
  D.steps.forEach(r => { if (r.p.includes(c) && (!r.need || need[r.need]()) && !(r.n === 'Battle-shock tests' && g)) add(r.n, r.n, r.x, 'Core rules'); });
  return o;
}
function dueLines() {
  const g = G(), c = code(), r = g.round, m = myPrim(), end = r === 5 && lastTurn();
  if (!m) return [];
  return m.l.map((l, i) => ({ ...l, i })).filter(l => l.w === 'E' ? end && g.ph === 'e' : r >= l.a && r <= l.b && (
    l.w === 'T' ? c === 'me' : l.w === 'O' ? g.ph === 'e' : l.w === 'X2' ? c === 'mc' : r === 5 ? c === 'me' : c === 'mc'));
}
const dueSec = () => { const g = G(), c = code(), end = g.round === 5 && lastTurn() && g.ph === 'e'; return g.ph !== 'e' ? [] : g.sec.active.map(i => D.sec.find(x => x.id === i)).filter(x => x.w === 'a' || x.w === 'b' || (x.w === 'm' ? c === 'me' : c === 'oe' || end)); };
const vpSum = p => { const v = G().vp[p], f = a => Math.min(45, a.slice(0, 5).reduce((s, x) => s + Math.min(15, +x || 0), 0) + (+a[5] || 0)); return f(v.p) + f(v.s) + (v.paint ? 10 : 0); };

function enter() {
  const g = G();
  if (g.ph !== 'c') return;
  g.cp++; g.ocp++; let m = 'Both players gain 1CP';
  if (g.turn === g.first) { const w = unit(S.army.wl); if (w && U(w).sc && st8(w).st !== 'dead') { g.cp++; m += ', plus 1CP from Strategic Commander'; } }
  if (g.turn === 'me') S.army.units.forEach(u => st8(u).bond = null);
  toast(m);
}
function start() {
  const u = {}; S.army.units.forEach(x => u[x.id] = { w: maxW(x), bs: 0, st: pre.res?.includes(x.id) ? 'reserve' : 'field', bond: null });
  S.game = { first: pre.first, turn: pre.first, round: 1, ph: 'c', cp: 0, ocp: 0, u, used: [], tick: {}, lock: {}, exp: [], kills: {}, over: 0,
    oath: { deeds: [pre.deed], q: [pre.qual], rolled: pre.rolled, cur: 1, done: 0 }, sec: { mode: pre.mode, active: pre.mode === 'fix' ? [...pre.fixed] : [], done: [], fx: {}, swap: 0 },
    vp: { me: { p: [0, 0, 0, 0, 0, 0], s: [0, 0, 0, 0, 0, 0], paint: 0 }, opp: { p: [0, 0, 0, 0, 0, 0], s: [0, 0, 0, 0, 0, 0], paint: 0 } } };
  hist = []; S.tab = 'battle'; enter();
}
function next() {
  const g = G(), i = PH.indexOf(g.ph); mark();
  if (i < 5) g.ph = PH[i + 1];
  else if (!lastTurn()) { g.turn = g.turn === 'me' ? 'opp' : 'me'; g.ph = 'c'; }
  else if (g.round < 5) { g.round++; g.turn = g.first; g.ph = 'c'; }
  else { g.over = 1; S.tab = 'score'; }
  if (!g.over) enter();
}
function addVP(kind, v, end, fxid) {
  const g = G(), a = g.vp.me[kind], i = end ? 5 : g.round - 1;
  if (fxid) { v = Math.min(v, 20 - (g.sec.fx[fxid] || 0)); if (v <= 0) return toast('This fixed mission has reached its 20 VP limit'); g.sec.fx[fxid] = (g.sec.fx[fxid] || 0) + v; }
  a[i] = (+a[i] || 0) + v; toast(!end && a[i] > 15 ? `+${v} VP. Only 15 count this round` : `+${v} VP`);
}

/* ---------- Views ---------- */
const icons = { battle: 'M5 4l14 14M19 4L5 18M4 15l5 5M20 15l-5 5', strat: 'M12 3l8 3v6c0 5-3.500 7.500-8 9-4.500-1.500-8-4-8-9V6zM12 8v8M8.500 11.500h7', score: 'M6 21V4h12l-3 4 3 4H6', army: 'M8 21v-7l-3-3V6l3-3h8l3 3v5l-3 3v7M8 8h8M12 8v5', rules: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14', settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M13 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0' };
const labels = { battle: 'Battle', strat: 'Stratagems', score: 'Score', army: 'Army', rules: 'Rules', settings: 'Settings' };
const V = {};
const stepper = (a, val, arg = '', label = '') => `<span class="step" role="group" aria-label="${esc(label)}">${btn(a, '−', '', arg + '|-1')}<b>${val}</b>${btn(a, '+', '', arg + '|1')}</span>`;

function top() {
  const g = G();
  if (S.tab === 'battle' && g && !g.over) {
    const i = PH.indexOf(g.ph);
    return `<div class="hr"><div><small>Round ${g.round} of 5, ${g.turn === 'me' ? 'your turn' : 'opponent’s turn'}</small><h1>${PN[g.ph]}</h1></div>
    <div><small>Your CP</small><br>${stepper('cp', g.cp, 'cp', 'Your command points')}</div>
    <div class="row">${btn('undo', 'Undo', 'ghost', '', !hist.length)}${btn('next', i < 5 ? 'Next: ' + PN[PH[i + 1]] : g.round === 5 && lastTurn() ? 'Finish battle' : 'End turn', 'next')}</div></div>
    <div class="pips">${PH.map((p, j) => `<span class="${j === i ? 'at' : j < i ? 'was' : ''}">${p === 'e' ? 'End' : PN[p].replace('Movement', 'Move').replace('Command', 'Cmd').replace('Shooting', 'Shoot')}</span>`).join('')}</div>`;
  }
  const sub = { army: `${total()} of ${D.size[S.army.size].pts} points, ${dps()} of ${D.size[S.army.size].dp} Detachment Points`, battle: 'Set up, then play phase by phase', strat: S.army.det.map(d => D.det[d].n).join(' and ') || 'No detachment', score: g ? `Round ${g.round}, you ${vpSum('me')}, opponent ${vpSum('opp')}` : 'Missions for your matchup', rules: 'Imperial Knights, 11th edition', settings: HOUSES[house()].n }[S.tab];
  return `<div class="hr"><div><h1>${S.tab === 'army' ? esc(S.army.name || 'Your army') : S.tab === 'battle' ? 'Before the battle' : labels[S.tab]}</h1><small>${esc(sub)}</small></div>${g && !g.over && S.tab !== 'battle' ? btn('tab', 'Back to battle', 'next', 'battle') : ''}</div>`;
}

function stratCard(s, live) {
  const why = live ? blocked(s) : '', b = live && !why;
  return `<div class="card${b ? ' now' : ''}"><div class="row sp" style="margin:0"><h3>${esc(s.n)}</h3><span class="cost">${s.cp}CP</span></div><span class="src">${esc(s.det || 'Core')}</span>
  <p>${esc(s.t)}</p><p><b>${esc(s.x)}</b></p>${live ? `<div class="row">${b ? btn('use', 'Use', 'go', s.id) : `<small>${why}</small>`}</div>` : ''}</div>`;
}
function unitCard(u) {
  const z = st8(u), x = U(u), oc = z.bs ? '–' : (x.oc + (has(u, 'ik') && quals().includes('legacy') ? 2 : 0) - (damaged(u) ? x.dl : 0)) * (x.models ? z.w : 1), l = unit(z.bond), e = enhOf(u);
  return `<div class="card${z.st === 'dead' ? ' dead' : ''}"><div class="row sp" style="margin:0"><h3>${esc(name(u))}${u.id === S.army.wl ? ', Warlord' : ''}</h3>${z.st === 'field' ? stepper('w', z.w, u.id, 'Wounds, ' + name(u)) : `<b>${z.st === 'dead' ? 'Destroyed' : 'In reserves'}</b>`}</div>
  ${z.st === 'field' ? `<div class="bar"><i style="width:${z.w / maxW(u) * 100}%"></i></div>` : ''}
  <div class="stat"><span>M <b>${x.m + (has(u, 'ik') && quals().includes('eager') ? 2 : 0)}"</b></span><span>T <b>${x.t + (e?.id === 'plate' ? 1 : 0)}</b></span><span>Sv <b>${x.sv}</b></span><span>Inv <b>${x.inv}${e?.id === 'sanct' ? ', 5+ in melee' : ''}</b></span><span>Ld <b>${has(u, 'ik') && quals().includes('legacy') ? parseInt(x.ld) - 1 + '+' : x.ld}</b></span><span>OC <b>${oc}</b></span></div>
  ${damaged(u) ? '<p class="ok">Damaged: -1 to Hit</p>' : ''}${e ? `<p class="s">${esc(e.n)}${G().exp.includes(u.id + e.id) ? ' (used)' : ''}</p>` : ''}${l ? `<p class="s">Under ${esc(name(l))}’s Bondsman ability: ${esc(U(l).bond)}</p>` : ''}
  <div class="row">${z.st === 'field' ? btn('bs', 'Battle-shocked', z.bs ? 'on' : '', u.id) + btn('st', 'To reserves', '', u.id + '|reserve') + btn('st', 'Destroyed', '', u.id + '|dead') : btn('st', z.st === 'dead' ? 'Restore' : 'Arrive', z.st === 'reserve' ? 'go' : '', u.id + '|field')}
  ${e?.q && z.st === 'field' ? btn('exp', G().exp.includes(u.id + e.id) ? 'Refresh Enhancement' : 'Use Enhancement', '', u.id + e.id) : ''}${u.type === 'canis' && z.st === 'field' ? btn('exp', 'Chainbreaker used', G().exp.includes(u.id + 'Chainbreaker') ? 'on' : '', u.id + 'Chainbreaker') : ''}${btn('sheet', 'Datasheet', '', u.type)}</div></div>`;
}
function oathCard() {
  const o = G().oath, i = o.deeds.length - 1, d = D.deeds.find(x => x.id === o.deeds[i]), auto = d.id === 'tally' && (G().kills[G().round] || 0) > G().round;
  const more = S.army.det.includes('comp') && !o.cur && o.deeds.length < 3;
  return `<div class="card"><h3>${o.cur ? 'Oath: ' + esc(d.n) : 'Oath fulfilled, you are Honoured'}</h3>${o.cur ? `<p>${esc(d.x)}</p>${d.id === 'tyrant' && S.opp.tyrant ? `<p class="s">Target: ${esc(S.opp.tyrant)}</p>` : ''}` : ''}<p class="s">Quality: ${o.q.map(x => esc(D.quals.find(y => y.id === x).n)).join(', ')}</p>
  <div class="row">${o.cur ? btn('oath', auto ? 'Fulfil now if the round is over' : 'Oath fulfilled', d.p.includes(code()) || auto ? 'go' : '') : ''}${more ? btn('newoath', 'Take another Oath', code() === 'mc' ? 'go' : '', '', code() !== 'mc') : ''}</div>
  <div class="row sp"><span>Enemy units destroyed this round</span>${stepper('kill', G().kills[G().round] || 0, '', 'Enemy units destroyed this round')}</div></div>`;
}
function scoreBtns(l) { return `<div class="row sp"><span class="grow">${esc(l.x)}</span>${btn('vp', '+' + l.v + ' VP', 'go', l.i)}</div>`; }
function secCard(x, due) {
  const g = G(), fix = g.sec.mode === 'fix', v = fix ? x.fx : x.v;
  return `<div class="card${due ? ' now' : ''}"><h3>${esc(x.n)}</h3><p>${esc(x.x)}</p>${x.drawn && !fix ? `<p class="s">When drawn: ${esc(x.drawn)}</p>` : ''}${fix ? `<p class="s">${g.sec.fx[x.id] || 0} of 20 VP scored</p>` : ''}
  <div class="row">${v.map(n => btn('sec', '+' + n + ' VP', due ? 'go' : '', x.id + '|' + n)).join('')}${fix ? '' : btn('drop', code() === 'me' && !g.lock['drop' + tk()] ? 'Discard for 1CP' : 'Discard', '', x.id)}${!fix && !g.sec.swap && code() === 'mc' && g.cp > 0 ? btn('swap', 'Swap, 1CP', '', x.id) : ''}</div></div>`;
}

V.battle = () => {
  const g = G();
  if (!g) return setup();
  if (g.over) return `<div class="sec"><h2>Battle finished</h2><p>Final score: you ${vpSum('me')}, opponent ${vpSum('opp')}.</p><div class="row" style="margin-top:12px">${btn('undo', 'Go back', '', '', !hist.length)}${btn('newgame', 'New battle', 'go')}</div></div>`;
  const c = code(), k = pk(), all = strats().filter(inPhase), ok = all.filter(s => !blocked(s)), no = all.filter(s => blocked(s));
  let codes = [c]; if (g.ph === 'c' && g.turn === g.first) codes.unshift('rs');
  const rem = codes.flatMap(reminders).filter(r => r.n !== 'Strategic Commander');
  const knights = S.army.units.filter(u => live(u)), test = knights.filter(u => shocked(u) || half(u)), arms = knights.filter(u => has(u, 'arm')), heal = S.army.det.some(d => D.det[d].r.some(r => r.heal));
  let act = '';
  if (c === 'mc') {
    if (heal) act += `<div class="card now"><h3>Knights of Legend</h3><p>Each Knight heals 1 wound.</p><div class="row">${btn('heal', g.lock['heal' + tk()] ? 'Healed' : 'Heal 1 on every Knight', 'go', '', g.lock['heal' + tk()])}</div></div>`;
    if (test.length) act += `<div class="card now"><h3>Battle-shock tests</h3><p>Roll 2D6 for each. Meet its Leadership to pass.</p>${test.map(u => `<div class="row sp"><span class="grow">${esc(name(u))}, needs ${has(u, 'ik') && quals().includes('legacy') ? parseInt(U(u).ld) - 1 + '+' : U(u).ld}</span>${btn('bsset', 'Pass', shocked(u) ? '' : 'on', u.id + '|0')}${btn('bsset', 'Fail', shocked(u) ? 'on' : '', u.id + '|1')}</div>`).join('')}</div>`;
    const leads = knights.filter(u => U(u).bond);
    if (leads.length && arms.length) act += `<div class="card now"><h3>Bondsman abilities</h3><p>Pick Armigers within 12"${S.army.det.includes('spear') && honoured() ? ' (15" while Honoured)' : ''}. Lasts until your next Command phase.</p>${leads.map(u => { const m = bondMax(u); return `<p style="margin-top:12px"><b>${esc(name(u))}</b>${m > 1 ? ', up to three' : ''}<br><small>${esc(U(u).bond)}</small></p><div class="row">${arms.map(a => btn('bond', esc(name(a)), st8(a).bond === u.id ? 'on' : '', u.id + '|' + a.id, st8(a).bond && st8(a).bond !== u.id || (st8(a).bond !== u.id && bonded(u.id).length >= m))).join('')}</div>`; }).join('')}</div>`;
  }
  const due = dueLines(), ds = dueSec();
  if (due.length) act += `<div class="card now"><h3>Score primary: ${esc(myPrim().n)}</h3>${due.map(scoreBtns).join('')}</div>`;
  act += ds.map(x => secCard(x, 1)).join('');
  return `<div class="row jump">${btn('jump', `Stratagems (${ok.length})`, '', 'j-strat')}${btn('jump', 'Your Knights', '', 'j-kn')}</div><div class="cols"><div>
  ${act ? `<section class="sec"><h2>Do now</h2><div class="list">${act}</div></section>` : ''}
  <section class="sec"><h2>Don’t forget</h2>${rem.length ? rem.map(r => `<label class="tick"><input type="checkbox" data-a="tick" data-v="${esc(k + r.k)}"${g.tick[k + r.k] ? ' checked' : ''}><span><b>${esc(r.n)}</b> <span class="src">${esc(r.from)}</span><p>${esc(r.x)}</p></span></label>`).join('') : '<p class="s">No Knight rules trigger in this phase.</p>'}</section></div>
  <div><section class="sec" id="j-strat"><h2>Stratagems you can use now</h2><div class="list">${ok.length ? ok.map(s => stratCard(s, 1)).join('') : '<p class="s">None right now.</p>'}</div>
  ${usedNow().length ? `<p class="s" style="margin-top:12px">Used this phase: ${usedNow().map(x => `${esc(x.n)} on ${x.units.map(i => esc(name(unit(i)))).join(', ')} (${x.c}CP)`).join('; ')}</p>` : ''}
  ${no.length ? `<details><summary>${no.length} more for this phase, not usable</summary><div class="list">${no.map(s => stratCard(s, 1)).join('')}</div></details>` : ''}</section></div></div>
  <section class="sec" id="j-kn"><h2>Your Knights</h2><div class="two">${oathCard()}${S.army.units.map(unitCard).join('')}</div></section>
  <div class="row"><span>Opponent’s CP</span>${stepper('cp', g.ocp, 'ocp', 'Opponent’s command points')}${btn('endgame', 'End this battle')}</div>`;
};
const bondMax = u => S.army.det.includes('spear') && !S.army.units.some(x => x !== u && x.type === u.type && bonded(x.id).length) ? 3 : 1;

function setup() {
  const p = problems(), m = myPrim(), o = oppPrim(), res = pre.res || [];
  const R = (k, list, cur) => `<div class="row">${list.map(([v, l]) => btn('pre', esc(l), cur === v ? 'on' : '', k + '|' + v)).join('')}</div>`;
  return `${p.length ? `<div class="warn sec">Your army has problems. You can still play.<ul>${p.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
  <div class="cols"><div>
  <section class="sec"><h2>Missions</h2><p class="s">Force Disposition decides your primary mission. Stratagems come from your detachments.</p>
  <div class="two" style="margin-top:10px"><label>Yours<select id="mydisp" data-c="disp">${opts(disps().map(d => [d, D.disp[d]]), S.army.disp)}</select></label><label>Opponent’s<select id="oppdisp" data-c="odisp">${opts(Object.entries(D.disp), S.opp.disp)}</select></label></div>
  <p style="margin-top:12px">You play <b>${esc(m?.n || 'no mission yet')}</b>. Your opponent plays <b>${esc(o?.n || 'no mission yet')}</b>.</p></section>
  <section class="sec"><h2>Oath</h2><h3>Deed</h3><div class="list" style="margin:6px 0 14px">${D.deeds.map(d => pickRow('pre', 'deed|' + d.id, pre.deed === d.id, d.n, d.x)).join('')}</div>
  <h3>Quality</h3><div class="list" style="margin:6px 0 12px">${D.quals.map(d => pickRow('pre', 'qual|' + d.id, pre.qual === d.id, d.n, d.x)).join('')}</div>
  <div class="row">${btn('roll', 'Roll the Deed', '', 'deed')}${btn('roll', 'Roll the Quality', '', 'qual')}</div><p class="s" style="margin-top:8px">${pre.rolled ? 'Rolled: fulfilling the Oath gives 2CP.' : 'Chosen: fulfilling the Oath gives 1CP. Rolling either part gives 2CP.'}</p>
  ${pre.deed === 'tyrant' ? `<label style="display:block;margin-top:12px">Enemy Character to destroy<input id="tyrant" data-c="tyrant" value="${esc(S.opp.tyrant)}"></label>` : ''}</section></div>
  <div><section class="sec"><h2>Secondary missions</h2>${R('mode', [['tac', 'Tactical'], ['fix', 'Fixed']], pre.mode)}${pre.mode === 'fix' ? `<p class="s" style="margin:10px 0">Pick two.</p><div class="list">${D.sec.filter(x => x.fx).map(x => pickRow('fixed', x.id, pre.fixed.includes(x.id), x.n, x.x)).join('')}</div>` : '<p class="s" style="margin-top:8px">Draw two at the start of each of your Command phases.</p>'}</section>
  <section class="sec"><h2>First turn</h2>${R('first', [['me', 'I go first'], ['opp', 'Opponent goes first']], pre.first)}</section>
  <section class="sec"><h2>Strategic Reserves</h2><p class="s">Up to ${D.size[S.army.size].pts / 2} points. Selected: ${S.army.units.filter(u => res.includes(u.id)).reduce((a, u) => a + price(u), 0)}.</p><div class="row" style="margin-top:8px">${S.army.units.map(u => btn('res', esc(name(u)), res.includes(u.id) ? 'on' : '', u.id)).join('')}</div></section>
  <section class="sec"><h2>Before you start</h2>${reminders('pre').filter(r => r.n !== 'Code Chivalric').map(r => `<details><summary>${esc(r.n)} <span class="src">${esc(r.from)}</span></summary><p>${esc(r.x)}</p></details>`).join('')}</section>
  ${btn('start', 'Start battle', 'go')}</div></div>`;
}
const pickRow = (a, v, on, n, x, r = '') => `<button type="button" class="pick${on ? ' on' : ''}" aria-pressed="${!!on}" data-a="${a}" data-v="${esc(v)}"><span class="box"></span><span><b>${esc(n)}</b>${x ? `<br><small>${esc(x)}</small>` : ''}</span><b>${r}</b></button>`;

V.strat = () => {
  const list = [...D.core, ...(stab === 'mine' ? S.army.det : Object.keys(D.det)).flatMap(d => D.det[d].s.map(s => ({ ...s, det: D.det[d].n })))];
  const gr = [['any', 'Any phase'], ['mc', 'Your Command phase'], ['mm', 'Your Movement phase'], ['ms', 'Your Shooting phase'], ['mh', 'Your Charge phase'], ['mf', 'Your Fight phase'], ['oc', 'Opponent’s Command phase'], ['om', 'Opponent’s Movement phase'], ['os', 'Opponent’s Shooting phase'], ['oh', 'Opponent’s Charge phase'], ['of', 'Opponent’s Fight phase']];
  const g = G();
  return `<div class="row sec">${btn('stab', 'My detachments', stab === 'mine' ? 'on' : '', 'mine')}${btn('stab', 'All detachments', stab === 'all' ? 'on' : '', 'all')}</div>
  ${gr.map(([c, n]) => { const l = list.filter(s => s.p.includes(c)); return l.length ? `<section class="sec"><h2>${n}</h2><div class="two">${l.map(s => stratCard(s, 0)).join('')}</div></section>` : ''; }).join('')}
  ${g?.used.length ? `<section class="sec"><h2>Used this battle</h2><div class="scroll"><table><tr><th>Stratagem</th><th>When</th><th>Unit</th><th>CP</th></tr>${g.used.map(x => `<tr><td>${esc(x.n)}</td><td>Round ${x.r}, ${esc(x.w)}</td><td>${x.units.map(i => unit(i) ? esc(name(unit(i))) : 'Removed unit').join(', ')}</td><td>${x.c}</td></tr>`).join('')}</table></div><p style="margin-top:8px">Total spent: ${g.used.reduce((a, x) => a + x.c, 0)}CP</p></section>` : ''}`;
};
const WHEN = { T: 'End of your turn', C: 'End of your Command phase, or your turn in round 5', X2: 'End of your Command phase', O: 'End of either turn', E: 'End of the battle' };
const primHTML = (m, live) => `<h3>${esc(m.n)}</h3>${m.act ? `<p>${esc(m.act)}</p>` : ''}${m.l.map((l, i) => `<div class="row sp"><span class="grow">${esc(l.x)}<br><small>${WHEN[l.w]}${l.w === 'E' || (l.a === 1 && l.b === 5) ? '' : l.b === 5 ? (l.a === 5 ? ', round 5' : `, from round ${l.a}`) : l.a === l.b ? `, round ${l.a}` : `, rounds ${l.a} to ${l.b}`}</small></span>${live ? btn('vp', '+' + l.v + ' VP', '', i) : `<b class="cost">${l.v} VP</b>`}</div>`).join('')}`;
V.score = () => {
  const g = G(), m = myPrim(), o = oppPrim();
  const ms = `<div class="two"><div class="card">${m ? primHTML(m, !!g) : '<p>Pick a Force Disposition in Army.</p>'}</div><div class="card"><span class="src">Your opponent’s primary</span>${o ? primHTML(o, 0) : ''}</div></div>`;
  if (!g) return `<section class="sec"><h2>${esc(D.disp[S.army.disp] || '')} against ${esc(D.disp[S.opp.disp])}</h2><label style="display:block;max-width:360px;margin-bottom:14px">Opponent’s Force Disposition<select id="oppdisp2" data-c="odisp">${opts(Object.entries(D.disp), S.opp.disp)}</select></label>${ms}</section><section class="sec"><h2>Secondary missions</h2><div class="two">${D.sec.map(x => `<div class="card"><h3>${esc(x.n)}</h3><p>${esc(x.x)}</p>${x.fx ? '<p class="s">Can be taken as Fixed</p>' : ''}</div>`).join('')}</div></section>`;
  const left = D.sec.filter(x => !g.sec.active.includes(x.id) && !g.sec.done.includes(x.id));
  const tbl = p => ['p', 's'].map(k => `<tr><td>${k === 'p' ? 'Primary' : 'Secondary'}</td>${g.vp[p][k].map((v, i) => `<td><input id="vp-${p}-${k}-${i}" inputmode="numeric" aria-label="${p === 'me' ? 'Your' : 'Opponent’s'} ${k === 'p' ? 'primary' : 'secondary'} VP, ${i < 5 ? 'round ' + (i + 1) : 'end of battle'}" data-c="vpin" data-v="${p}|${k}|${i}" value="${v}"></td>`).join('')}</tr>`).join('');
  return `<div class="tot">${[['me', 'You'], ['opp', 'Opponent']].map(([p, n]) => `<div class="card"><span class="s">${n}</span><div class="big">${vpSum(p)}</div>${btn('paint', 'Painted, +10', g.vp[p].paint ? 'on' : '', p)}</div>`).join('')}</div>
  <section class="sec"><h2>Secondary missions</h2>${g.sec.mode === 'tac' ? `<div class="row" style="margin-bottom:12px">${btn('draw', 'Draw at random', 'go', '', !left.length)}<select id="addsec" data-c="addsec" style="width:auto;flex:1;max-width:320px"><option value="">Add a card you drew</option>${left.map(x => `<option value="${x.id}">${esc(x.n)}</option>`).join('')}</select></div>` : ''}<div class="two">${g.sec.active.map(i => secCard(D.sec.find(x => x.id === i), dueSec().some(d => d.id === i))).join('') || '<p class="s">No active cards. Draw two at the start of your Command phase.</p>'}</div></section>
  <section class="sec"><h2>Primary missions</h2>${ms}</section>
  <section class="sec"><h2>Points by round</h2>${[['me', 'You'], ['opp', 'Opponent']].map(([p, n]) => `<h3 style="margin-top:12px">${n}</h3><div class="scroll"><table class="vp"><tr><th></th>${[1, 2, 3, 4, 5, 'End'].map(x => `<th>${x}</th>`).join('')}</tr>${tbl(p)}</table></div>`).join('')}<p class="s" style="margin-top:8px">Totals count up to 15 per round and 45 per battle for each type.</p></section>`;
};
V.army = () => {
  const a = S.army, z = D.size[a.size], p = problems(), gs = [...new Set(Object.values(D.units).map(u => u.g))].filter(g => g !== 'Forgepact allies' || a.det.includes('forge'));
  return `${G() && !G().over ? '<div class="warn sec">A battle is in progress. Finish or end it before you change units or detachments.</div>' : ''}${S.sample ? '<p class="s sec">This is a sample army. Change anything to make it yours.</p>' : ''}
  ${p.length ? `<div class="warn sec">Fix before you play<ul>${p.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : `<p class="ok sec">Legal army, ${z.pts - total()} points left</p>`}
  <div class="cols"><div><section class="sec"><h2>Units</h2><div class="list">${a.units.map(u => { const el = enhs().filter(e => canEnh(u, e)); return `<div class="card"><div class="row sp" style="margin:0"><h3>${esc(name(u))}</h3><span class="cost">${price(u)} pts</span></div>
    ${el.length ? `<label class="s" style="display:block;margin-top:8px">Enhancement<select id="enh-${u.id}" data-c="enh" data-v="${u.id}">${opts([['', 'None'], ...el.map(e => [e.id, `${e.n}, ${e.pts} pts`])], u.enh || '')}</select></label>` : ''}${enhOf(u) ? `<p class="s">${esc(enhOf(u).x)}</p>` : ''}
    <div class="row">${has(u, 'char') && has(u, 'ik') ? btn('wl', 'Warlord', a.wl === u.id ? 'on' : '', u.id) : ''}${U(u).opt ? btn('opt', `${U(u).opt.n}, ${U(u).opt.pts} pts`, u.opt ? 'on' : '', u.id) : ''}${btn('sheet', 'Datasheet', '', u.type)}${btn('del', 'Remove', '', u.id)}</div></div>`; }).join('') || '<p class="s">No units yet.</p>'}</div>
    <label style="display:block;margin-top:12px">Add a unit<select id="addunit" data-c="addunit"><option value="">Choose a unit</option>${gs.map(g => `<optgroup label="${g}">${Object.entries(D.units).filter(([, u]) => u.g === g).map(([k, u]) => `<option value="${k}">${esc(u.n)}, ${u.pts[0]} pts</option>`).join('')}</optgroup>`).join('')}</select></label></section></div>
  <div><section class="sec"><h2>Battle size</h2><div class="row">${Object.entries(D.size).map(([k, s]) => btn('size', `${s.n}, ${s.pts}`, a.size === k ? 'on' : '', k)).join('')}</div></section>
  <section class="sec"><h2>Detachments</h2><div class="list">${Object.entries(D.det).map(([k, d]) => pickRow('det', k, a.det.includes(k), d.n, d.fd.map(f => D.disp[f]).join(', ') + (d.u ? '. Unique: ' + d.u : ''), d.dp + ' DP')).join('')}</div></section>
  <section class="sec"><h2>Force Disposition</h2><p class="s">Decides your primary mission. Your detachments set the choices.</p><div class="row" style="margin-top:8px">${disps().map(d => btn('disp', D.disp[d], a.disp === d ? 'on' : '', d)).join('')}</div></section>
  <section class="sec"><h2>Saved armies</h2><label>Army name<input id="aname" data-c="aname" maxlength="60" value="${esc(a.name)}"></label><div class="row" style="margin:10px 0">${btn('savearmy', 'Save this army', 'go')}${btn('clear', 'Start empty')}</div>${S.saved.map((x, i) => `<div class="row sp" style="margin-top:8px"><span class="grow">${esc(x.name)}</span>${btn('load', 'Load', '', i)}${btn('rm', 'Delete', '', i)}</div>`).join('')}</section></div></div>`;
};
const wpT = w => w.length ? `<div class="scroll"><table><tr><th>Weapon</th><th>Range</th><th>A</th><th>Hit</th><th>S</th><th>AP</th><th>D</th></tr>${w.map(x => `<tr><td>${esc(x.n)}${x.k ? `<small>${esc(x.k)}</small>` : ''}</td><td>${esc(x.r)}</td><td>${x.a}</td><td>${x.bs}</td><td>${x.s}</td><td>${x.ap}</td><td>${x.d}</td></tr>`).join('')}</table></div>` : '<p class="s">Weapon profiles for Mechanicus allies are not included.</p>';
const sheet = x => `<div class="stat"><span>M <b>${x.m}"</b></span><span>T <b>${x.t}</b></span><span>Sv <b>${x.sv}</b></span><span>Inv <b>${x.inv}</b></span><span>W <b>${x.w}</b></span><span>Ld <b>${x.ld}</b></span><span>OC <b>${x.oc}</b></span></div>${x.bond ? `<p style="margin-top:9px"><b>Bondsman.</b> ${esc(x.bond)}</p>` : ''}${x.ab.map(b => `<p style="margin-top:9px"><b>${esc(b.n)}.</b> ${esc(b.x)}</p>`).join('')}${x.dmg ? `<p style="margin-top:9px"><b>Damaged, ${x.dmg} wounds or fewer.</b> -${x.dl} OC and -1 to Hit.</p><p style="margin-top:9px"><b>Deadly Demise ${x.dd}</b></p>` : ''}${x.note ? `<p class="s" style="margin-top:9px">${esc(x.note)}</p>` : ''}<div style="margin-top:12px">${wpT(x.wp)}</div>`;
function rulesList() {
  const my = !mineOnly || q, a = S.army, types = new Set(a.units.map(u => u.type)), I = [];
  const add = (g, n, h, t) => I.push({ g, n, h, t: (n + ' ' + (t || h)).toLowerCase() }), P = x => `<p>${esc(x)}</p>`;
  D.army.forEach(r => add('Army rules', r.n, P(r.x)));
  D.deeds.forEach(r => add('Army rules', 'Deed: ' + r.n, P(r.x))); D.quals.forEach(r => add('Army rules', 'Quality: ' + r.n, P(r.x)));
  Object.entries(D.det).forEach(([k, d]) => { if (!my && !a.det.includes(k)) return;
    const g = `${d.n}, ${d.dp} DP`; d.r.forEach(r => add(g, r.n, P(r.x))); d.e.forEach(e => add(g, `Enhancement: ${e.n}, ${e.pts} pts`, P(e.x))); d.s.forEach(s => add(g, `Stratagem: ${s.n}, ${s.cp}CP`, P(s.t) + P(s.x))); });
  D.core.forEach(s => add('Core stratagems', `${s.n}, ${s.cp}CP`, P(s.t) + P(s.x)));
  Object.entries(D.units).forEach(([k, u]) => { if (my || types.has(k)) add('Datasheets', u.n, sheet(u), [u.g, u.bond, u.note, ...u.ab.map(b => b.n + ' ' + b.x), ...u.wp.map(w => w.n + ' ' + w.k)].join(' ')); });
  [...D.steps, ...D.ref].forEach(r => add('Core rules for Knights', r.n, P(r.x))); D.kw.forEach(([n, x]) => add('Weapon keywords', n, P(x)));
  const w = q.toLowerCase().trim().split(/\s+/), L = q.trim() ? I.filter(i => w.every(x => i.t.includes(x))) : I;
  return [...new Set(L.map(i => i.g))].map(g => `<section class="sec"><h2>${esc(g)}</h2>${L.filter(i => i.g === g).map(i => `<details${q.trim() && L.length < 9 ? ' open' : ''}><summary>${esc(i.n)}</summary>${i.h}</details>`).join('')}</section>`).join('') || '<p>No rules match. Try another word.</p>';
}
V.rules = () => `<div class="row sec"><input id="q" type="search" data-c="q" placeholder="Search rules, units and weapons" aria-label="Search rules" value="${esc(q)}" style="flex:1 1 220px;width:auto">${btn('mine', 'Only my army', mineOnly ? 'on' : '')}</div><div id="rl">${rulesList()}</div>
  <section class="sec"><h2>Where this comes from</h2><p>Rules are summarised. Settle disputes with the official text. Checked ${D.checked}. An unofficial fan tool, not connected to Games Workshop.</p><ul>${D.src.map(([n, u]) => `<li><a href="${u}">${esc(n)}</a></li>`).join('')}</ul></section>`;

/* ---------- Dialogs ---------- */
const dlg = $('dlg'), open = h => { dlg.innerHTML = h; if (!dlg.open) dlg.showModal(); };
function useDlg() {
  const s = strats().find(x => x.id === pickS.id), t = targets(s), max = s.max || 1, bondy = /^bond/.test(s.f);
  const sel = pickS.sel, c = sel.length ? price2(s, unit(sel[0]), pickS.plus) : price2(s, null, pickS.plus);
  const extra = bondy && sel[0] && has(unit(sel[0]), 'tit') ? bonded(sel[0]).filter(b => live(b) && !shocked(b) && !hits(b)) : [];
  open(`<div class="row sp"><h2>${esc(s.n)}</h2><b class="cost">${c.c}CP</b></div><p>${esc(s.t)}</p><p style="margin:6px 0 14px"><b>${esc(s.x)}</b></p><h3>${max > 1 ? 'Pick up to two units' : 'Which unit?'}</h3><div class="list" style="margin:8px 0 12px">${t.map(u => { const z = price2(s, u, pickS.plus); return pickRow('sel', u.id, sel.includes(u.id), name(u), z.why.length ? z.why.join(', ') : '', z.c !== s.cp + (pickS.plus ? 1 : 0) ? z.c + 'CP' : ''); }).join('')}</div>
  ${extra.length ? `<p class="s">Also affects ${extra.map(b => esc(name(b))).join(', ')}</p>` : ''}${s.plus ? `<div class="row" style="margin-bottom:12px">${btn('plus', `${s.plus}, +1CP`, pickS.plus ? 'on' : '')}</div>` : ''}
  <div class="row">${btn('confirm', `Spend ${c.c}CP`, 'go', '', !sel.length || c.c > G().cp)}${btn('close', 'Cancel')}</div>${sel.length && c.c > G().cp ? '<p class="s">Not enough CP.</p>' : ''}`);
}
let no = null;
function oathDlg() {
  const o = G().oath, R = (k, l, used) => l.filter(x => !used.includes(x.id)).map(x => pickRow('no', k + '|' + x.id, no[k] === x.id, x.n, x.x)).join('');
  open(`<h2>Another Oath</h2><h3>Deed</h3><div class="list" style="margin:8px 0">${R('deed', D.deeds, o.deeds)}</div><h3>Quality</h3><div class="list" style="margin:8px 0 14px">${R('qual', D.quals, o.q)}</div><div class="row">${btn('swear', 'Swear this Oath', 'go', '', !no.deed || !no.qual)}${btn('close', 'Cancel')}</div>`);
}
const ask = (t, x, a, l, v = '') => open(`<h2>${t}</h2><p style="margin-bottom:14px">${x}</p><div class="row">${btn(a, l, 'go', v)}${btn('close', 'Cancel')}</div>`);

/* ---------- House colours ---------- */
const HOUSES = {
  raven: { n: 'House Raven', x: 'Red, black and white', c: ['#9b1524', '#ffffff', '#111111'] },
  terryn: { n: 'House Terryn', x: 'Blue and red', c: ['#173f7d', '#b3202c', '#ffffff'] },
  hawk: { n: 'House Hawkshroud', x: 'Yellow, black and white', c: ['#f3c21b', '#1a1710', '#ffffff'] },
  griffith: { n: 'House Griffith', x: 'Bone, blue and red', c: ['#e2d3ae', '#24458c', '#a3202b'] },
  cadmus: { n: 'House Cadmus', x: 'Forest green and yellow', c: ['#1d5233', '#e8bf2c', '#e8bf2c'] },
  mortan: { n: 'House Mortan', x: 'Black, red and gold', c: ['#111112', '#a81c22', '#d9a92f'] },
  taranis: { n: 'House Taranis', x: 'Red and white', c: ['#b3241b', '#ffffff', '#ffffff'] },
  krast: { n: 'House Krast', x: 'Dark red with hazard stripes', c: ['#6f1a16', '#f0b51f', '#17120f'] },
  vulker: { n: 'House Vulker', x: 'Grey, red and yellow', c: ['#4b4f55', '#b8232a', '#f0bd2b'] },
};
const house = () => HOUSES[S.house] ? S.house : 'raven';
const shield = k => { const [a, b, c] = HOUSES[k].c; return `<span class="shb" aria-hidden="true"><span class="sh" style="--a:${a};--b:${b};--c:${c}"></span></span>`; };
V.settings = () => `<section class="sec"><h2>House colours</h2><p class="s">Changes the look only. Your army and battle stay as they are.</p><div class="houses">${Object.entries(HOUSES).map(([k, x]) => `<button type="button" class="pick${k === house() ? ' on' : ''}" aria-pressed="${k === house()}" data-a="house" data-v="${k}">${shield(k)}<span><b>${x.n}</b><br><span class="s">${x.x}</span></span></button>`).join('')}</div></section>`;

/* ---------- Actions ---------- */
const locked = () => G() && !G().over && (toast('End the current battle first'), true);
const edit = f => { if (locked()) return; S.sample = 0; if (G()?.over) S.game = null; f(); };
const A = {
  house: v => { S.house = v; },
  tab: v => { S.tab = v; scrollTo(0, 0); }, close: () => { dlg.close(); pickS = null; },
  size: v => edit(() => S.army.size = v), disp: v => edit(() => S.army.disp = v), wl: v => edit(() => S.army.wl = v),
  det: v => edit(() => { const d = S.army.det, i = d.indexOf(v); i < 0 ? d.push(v) : d.splice(i, 1); const ids = enhs().map(e => e.id); S.army.units.forEach(u => { if (u.enh && !ids.includes(u.enh)) u.enh = ''; }); if (!disps().includes(S.army.disp)) S.army.disp = disps()[0] || ''; }),
  opt: v => edit(() => unit(v).opt = !unit(v).opt), del: v => edit(() => { S.army.units = S.army.units.filter(u => u.id !== v); if (S.army.wl === v) S.army.wl = S.army.units.find(u => has(u, 'char') && has(u, 'ik'))?.id || ''; }),
  sheet: v => { open(`<h2>${esc(D.units[v].n)}</h2>${sheet(D.units[v])}<div class="row" style="margin-top:14px">${btn('close', 'Close', 'go')}</div>`); return 1; },
  savearmy: () => { const c = JSON.parse(JSON.stringify(S.army)), i = S.saved.findIndex(x => x.name === c.name); i < 0 ? S.saved.push(c) : S.saved[i] = c; toast('Army saved'); },
  load: v => edit(() => { S.army = JSON.parse(JSON.stringify(S.saved[v])); }), rm: v => { ask('Delete this saved army?', esc(S.saved[v].name), 'rmyes', 'Delete', v); return 1; }, rmyes: v => { S.saved.splice(v, 1); dlg.close(); },
  clear: () => { if (locked()) return; ask('Start an empty army?', 'This removes every unit and detachment. Saved armies stay.', 'clearyes', 'Start empty'); return 1; }, clearyes: () => { edit(() => S.army = { name: 'New army', size: S.army.size, det: [], disp: '', wl: '', units: [] }); dlg.close(); },
  pre: v => { const [k, x] = v.split('|'); if (k === 'deed' || k === 'qual') pre.rolled = false; pre[k] = x; },
  roll: k => { const l = k === 'deed' ? D.deeds : D.quals, x = l[Math.floor(Math.random() * 3)]; pre[k] = x.id; pre.rolled = true; toast('Rolled: ' + x.n); },
  fixed: v => { pre.fixed = pre.fixed.includes(v) ? pre.fixed.filter(x => x !== v) : [...pre.fixed, v].slice(-2); }, res: v => { const r = pre.res || []; pre.res = r.includes(v) ? r.filter(x => x !== v) : [...r, v]; },
  start: () => { if (!S.army.units.length) return toast('Add at least one unit in Army'); if (pre.mode === 'fix' && pre.fixed.length < 2) return toast('Pick two fixed missions'); start(); scrollTo(0, 0); },
  next: () => { next(); scrollTo(0, 0); }, undo: () => { if (hist.length) { S.game = JSON.parse(hist.pop()); if (S.tab === 'score' && !G().over) S.tab = 'battle'; toast('Undone'); } },
  endgame: () => { ask('End this battle?', 'This clears wounds, CP and score, and returns you to setup.', 'newgame', 'End battle'); return 1; }, newgame: () => { S.game = null; hist = []; pre.res = []; S.tab = 'battle'; if (dlg.open) dlg.close(); scrollTo(0, 0); },
  stab: v => { stab = v; }, mine: () => { mineOnly = !mineOnly; }
};
const B = { // battle actions, each one undoable
  cp: v => { const [k, d] = v.split('|'); G()[k] = Math.max(0, G()[k] + +d); }, kill: v => { const r = G().round; G().kills[r] = Math.max(0, (G().kills[r] || 0) + +v.split('|')[1]); },
  w: v => { const [i, d] = v.split('|'), u = unit(i), z = st8(u); z.w = Math.min(maxW(u), z.w + +d); if (z.w <= 0) { z.w = 0; z.st = 'dead'; z.bs = 0; toast(`${name(u)} destroyed${U(u).dd ? '. Roll Deadly Demise ' + U(u).dd : ''}`); } },
  bs: v => { st8(unit(v)).bs ^= 1; }, bsset: v => { const [i, x] = v.split('|'); st8(unit(i)).bs = +x; },
  st: v => { const [i, x] = v.split('|'), u = unit(i), z = st8(u); z.st = x; if (x === 'dead') { z.w = 0; z.bs = 0; if (U(u).dd) toast('Roll Deadly Demise ' + U(u).dd); } else if (!z.w) z.w = 1; },
  bond: v => { const [l, i] = v.split('|'), z = st8(unit(i)); z.bond = z.bond === l ? null : l; }, heal: () => { S.army.units.forEach(u => { if (has(u, 'ik') && live(u)) st8(u).w = Math.min(maxW(u), st8(u).w + 1); }); G().lock['heal' + tk()] = 1; },
  exp: v => { const e = G().exp, i = e.indexOf(v); i < 0 ? e.push(v) : e.splice(i, 1); }, tick: v => { G().tick[v] ? delete G().tick[v] : G().tick[v] = 1; },
  oath: () => { const o = G().oath, n = o.done ? 1 : o.rolled ? 2 : 1; o.done++; o.cur = 0; G().cp += n; if (S.army.det.includes('comp')) G().exp = G().exp.filter(x => /Chainbreaker/.test(x)); toast(`Oath fulfilled, +${n}CP`); },
  swear: () => { const o = G().oath; o.deeds.push(no.deed); o.q.push(no.qual); o.cur = 1; dlg.close(); },
  vp: v => { const l = myPrim().l[+v]; addVP('p', l.v, l.w === 'E'); },
  sec: v => { const [i, n] = v.split('|'), s = G().sec; addVP('s', +n, 0, s.mode === 'fix' ? i : ''); if (s.mode === 'tac') { s.active = s.active.filter(x => x !== i); s.done.push(i); } },
  drop: v => { const s = G().sec; s.active = s.active.filter(x => x !== v); s.done.push(v); if (code() === 'me' && !G().lock['drop' + tk()]) { G().lock['drop' + tk()] = 1; G().cp++; toast('Discarded, +1CP'); } },
  swap: v => { const s = G().sec; G().cp--; s.swap = 1; s.active = s.active.filter(x => x !== v); s.done.push(v); B.draw(); },
  draw: () => { const s = G().sec, l = D.sec.filter(x => !s.active.includes(x.id) && !s.done.includes(x.id)); if (!l.length) return; const x = l[Math.floor(Math.random() * l.length)]; s.active.push(x.id); toast('Drew ' + x.n); },
  paint: v => { G().vp[v].paint ^= 1; },
  confirm: () => { const s = strats().find(x => x.id === pickS.id), g = G(), u = unit(pickS.sel[0]), z = price2(s, u, pickS.plus); let ids = [...pickS.sel];
    if (/^bond/.test(s.f) && has(u, 'tit')) ids.push(...bonded(u.id).filter(b => live(b) && !shocked(b) && !hits(b)).map(b => b.id));
    g.cp -= z.c; z.lock.forEach(l => g.lock[l] = 1); g.used.push({ s: s.id, n: s.n, c: z.c, pk: pk(), r: g.round, w: (g.turn === 'me' ? 'your ' : 'opponent’s ') + PN[g.ph], units: ids, free: u.type === 'moirax' && s.id === 'k6' ? 1 : 0 });
    if (s.id === 'k4') st8(u).st = 'field'; pickS = null; dlg.close(); toast(`${s.n}: ${z.c}CP spent, ${g.cp} left`); }
};
const X = { // dialog steps: redraw the dialog only
  use: v => { pickS = { id: v, sel: [], plus: 0 }; const t = targets(strats().find(s => s.id === v)); if (t.length === 1) pickS.sel = [t[0].id]; useDlg(); },
  sel: v => { const m = strats().find(s => s.id === pickS.id).max || 1; pickS.sel = pickS.sel.includes(v) ? pickS.sel.filter(x => x !== v) : [...pickS.sel, v].slice(-m); useDlg(); }, plus: () => { pickS.plus ^= 1; useDlg(); },
  newoath: () => { no = {}; oathDlg(); }, no: v => { const [k, i] = v.split('|'); no[k] = i; oathDlg(); }
};
const Ch = {
  disp: v => { if (!locked()) S.army.disp = v; }, odisp: v => { if (!locked()) S.opp.disp = v; }, enh: (v, a) => edit(() => unit(a).enh = v), addunit: v => v && edit(() => { const u = { id: uid(), type: v }; S.army.units.push(u); if (!unit(S.army.wl) && has(u, 'char') && has(u, 'ik')) S.army.wl = u.id; }),
  addsec: v => { if (v) { mark(); G().sec.active.push(v); } }, vpin: (v, a) => { mark(); const [p, k, i] = a.split('|'); G().vp[p][k][i] = Math.max(0, parseInt(v) || 0); }
};
function render() {
  const f = document.activeElement, key = f?.dataset?.a ? [f.dataset.a, f.dataset.v] : null, id = f?.id, od = [...document.querySelectorAll('#main details[open]>summary')].map(s => s.textContent);
  document.documentElement.dataset.house = house();
  $('top').innerHTML = top();
  $('nav').innerHTML = Object.keys(labels).map(t => `<button type="button" data-a="tab" data-v="${t}"${S.tab === t ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[t]}"/></svg>${labels[t]}</button>`).join('');
  $('main').innerHTML = V[S.tab]();
  document.querySelectorAll('#main details>summary').forEach(s => { if (od.includes(s.textContent)) s.parentNode.open = true; });
  if (key) [...document.querySelectorAll('[data-a]')].find(e => e.dataset.a === key[0] && e.dataset.v === key[1])?.focus({ preventScroll: true }); else if (id) $(id)?.focus({ preventScroll: true });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const { a, v } = b.dataset;
  if (a === 'jump') return $(v).scrollIntoView();
  if (X[a]) return X[a](v);
  if (B[a]) { mark(); B[a](v); } else if (A[a](v) === 1) return;
  save(); render();
});
document.addEventListener('change', e => { const { c, v } = e.target.dataset; if (Ch[c]) { Ch[c](e.target.value, v); save(); render(); } });
document.addEventListener('input', e => { const c = e.target.dataset.c;
  if (c === 'q') { q = e.target.value; $('rl').innerHTML = rulesList(); }
  else if (c === 'aname') { S.army.name = e.target.value; S.sample = 0; save(); $('top').innerHTML = top(); } else if (c === 'tyrant') { S.opp.tyrant = e.target.value; save(); } });
render();

/* ---------- Private sync, so a phone and an iPad share one battle ---------- */
(async () => {
  const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]);
  const id = db && user && await user.id(); if (!id) return;
  const ref = db.doc(`data/users/${id}/ledger`); let ready = false, busy = false, sent = 0, timer;
  const flush = async () => { if (!ready || busy || sent === S.t || !S.t) return; busy = true; const t = S.t; try { await ref.set({ t, json: JSON.stringify(S) }); sent = t; } catch { sent = t; } busy = false; if (S.t !== t) push(); };
  push = () => { clearTimeout(timer); timer = setTimeout(flush, 500); };
  ref.onSnapshot(s => {
    const d = s.exists ? s.data() : null, server = !s.metadata?.fromCache;
    if (d && d.t !== S.t && (d.t > S.t || (!ready && startedFresh))) { try { const n = JSON.parse(d.json); if (n.v === 1) { const tab = S.tab, was = ready; S = n; if (was) S.tab = tab; hist = []; pickS = null; if (dlg.open) dlg.close(); sent = d.t; localStorage.setItem(KEY, d.json); render(); } } catch { } }
    if (server && !ready) { ready = true; push(); }
  }, () => { });
})();
}
