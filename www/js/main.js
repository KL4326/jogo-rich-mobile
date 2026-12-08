// ===== Inicialização, login e loop principal =====
import * as G from './game.js';
import { Market } from './market.js';
import * as UI from './ui.js';
import { money } from './ui.js';
import * as Cloud from './cloud.js';
import * as A from './audio.js';
import { JOBS, GOODS, SEGMENT, EXCL, APP_SEGS, APP_MAX_PRODUCTS } from './data.js';

const mk = new Market();
const ctx = { s: null, mk, afterAction, friends: {}, companies: {}, cloud: Cloud.enabled, uid: null, addFriend, removeFriend, logout, answerEvent, sendPix };
const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- Abertura: chuva de dinheiro ----------
function startRain() {
  const rain = $('rain');
  const glyphs = ['💵', '💰', '🪙', '💸', '💵', '🪙', '💎'];
  let html = '';
  for (let i = 0; i < 34; i++) {
    const size = 18 + Math.random() * 26;
    html += `<span style="left:${Math.random() * 100}%;font-size:${size}px;animation-duration:${3 + Math.random() * 4}s;animation-delay:-${Math.random() * 7}s;--sw:${(Math.random() * 60 - 30).toFixed(0)}px">${glyphs[i % glyphs.length]}</span>`;
  }
  rain.innerHTML = html;
}
function splashMsg(text) {
  $('splash-box').innerHTML = `<div class="brand"><div class="bcoin">🪙</div><h1>Magnata</h1><p class="tagline">Do lixo ao luxo...</p></div><div class="loading"><span></span><span></span><span></span></div><p class="smsg">${text}</p>`;
}
function hideSplash() {
  const sp = $('splash');
  sp.classList.add('out');
  setTimeout(() => { sp.style.display = 'none'; $('rain').innerHTML = ''; }, 600);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Tela de login ----------
function loginScreen(mode = 'login', msg = '') {
  const signup = mode === 'signup';
  $('splash-box').innerHTML = `
    <div class="brand small"><div class="bcoin">🪙</div><h1>Magnata</h1></div>
    <div class="loginbox">
      <h3>${signup ? 'Criar conta' : 'Entrar'}</h3>
      ${signup ? '<input id="lname" maxlength="36" placeholder="Seu nome no jogo" autocomplete="nickname">' : ''}
      <input id="lemail" type="email" placeholder="E-mail" autocomplete="email" inputmode="email">
      <input id="lpass" type="password" placeholder="Senha${signup ? ' (mín. 6 caracteres)' : ''}" autocomplete="${signup ? 'new-password' : 'current-password'}">
      <p class="lerr" id="lerr">${msg}</p>
      <button class="btn full" id="lgo">${signup ? 'Criar minha conta 🚀' : 'Entrar 💰'}</button>
      ${signup ? '<button class="lnk2" id="lswap">Já tenho conta → Entrar</button>' : '<button class="lnk2" id="lswap">Não tem conta? <b>Criar conta</b></button><button class="lnk2 sm" id="lforgot">Esqueci minha senha</button>'}
    </div>`;
  const err = (t) => { $('lerr').textContent = t; $('lerr').classList.toggle('ok', t.startsWith('✅')); };
  $('lswap').onclick = () => loginScreen(signup ? 'login' : 'signup');
  $('lpass').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('lgo').click(); });
  if (!signup) $('lforgot').onclick = async () => {
    const email = $('lemail').value;
    if (!email) return err('Digite seu e-mail acima e toque de novo.');
    try { await Cloud.resetPassword(email); err('✅ Enviamos um link para redefinir a senha no seu e-mail.'); } catch (e) { err(Cloud.errMsg(e)); }
  };
  $('lgo').onclick = async () => {
    const email = $('lemail').value, pw = $('lpass').value;
    const name = signup ? G.cleanName($('lname').value) : '';
    if (signup && !name) return err('Escolha um nome.');
    if (!email || !pw) return err('Preencha e-mail e senha.');
    $('lgo').disabled = true;
    splashMsg(signup ? 'Criando sua conta…' : 'Carregando sua fortuna…');
    try {
      const user = signup ? await Cloud.signUp(email, pw, name) : await Cloud.signIn(email, pw);
      await enterGame(user, name);
    } catch (e) {
      loginScreen(mode, Cloud.errMsg(e));
      if ($('lemail')) $('lemail').value = email;
    }
  };
}

// ---------- Entrar no jogo com a conta ----------
async function enterGame(user, newName) {
  const t0 = Date.now();
  splashMsg('Carregando sua fortuna…');
  const local = G.load();
  let remote = null;
  try { remote = await Cloud.withTimeout(Cloud.loadSave(user.uid), 10000); } catch (e) { /* offline: usa o local */ }
  let s;
  if (remote && (!local || local.uid !== user.uid || (remote.last || 0) >= (local.last || 0))) s = remote;
  else if (local && (local.uid === user.uid || !local.uid)) s = local; // aproveita o progresso deste celular
  else s = G.newState(newName || user.displayName || 'Jogador');
  s.uid = user.uid;
  G.ensureLife(s); // aplica as atualizações/migrações também no save que veio da nuvem
  if (!Array.isArray(s.friends) || s.friends.some((f) => typeof f !== 'string')) s.friends = [];
  if (!s.tag) {
    try { s.tag = await Cloud.reserveTag(user.uid, s.name); } catch (e) { /* tenta de novo depois */ }
  }
  ctx.uid = user.uid;
  G.save(s);
  const isNew = !remote && !(local && local.stats && local.stats.earned > 0);
  await sleep(Math.max(0, 1800 - (Date.now() - t0)));
  hideSplash();
  start(s);
  pushCloud(true).catch(() => {});
  if (isNew && s.look) UI.openHelp();
}

async function logout() {
  await pushCloud(true).catch(() => {});
  await Cloud.logout();
  localStorage.removeItem('magnata_save_v1');
  location.reload();
}

// ---------- Sincronização ----------
function profileOf(s) {
  const home = G.homeOf(s);
  return {
    name: s.name, tag: s.tag || '', nw: Math.round(G.netWorth(s, mk)), level: G.level(s), card: s.cardMax,
    ach: Object.keys(s.ach).length, prestige: G.prestige(s), net: Math.round(G.incomeBreakdown(s, mk).net),
    job: s.job, home: home ? home.icon : '🏚️', updated: Date.now(),
    corp: s.corp ? { name: s.corp.name, ticker: s.corp.ticker, float: s.corp.float, price: G.corpPrice(s, mk), profit: G.grossBizProfit(s, mk) } : null,
    look: s.look || null, partner: s.love ? { name: s.love.partner.name, look: s.love.partner.look, stage: s.love.stage } : null,
    trips: Object.keys(s.trips || {}).length, vip: G.isVip(s) ? 1 : 0, ctrl: G.controlled(s), jobName: (JOBS.find((j) => j.id === s.job) || {}).name, jobIcon: (JOBS.find((j) => j.id === s.job) || {}).icon,
    yr: (s.season || {}).year || 0, grow: Math.round(G.seasonGrow(s, mk)), pct: Math.round(G.seasonPct(s, mk) * 10) / 10,
    lastYr: (s.lastSeason || {}).year || 0, lastGrow: Math.round((s.lastSeason || {}).grow || 0), lastPct: Math.round(((s.lastSeason || {}).pct || 0) * 10) / 10,
    wear: s.wear || 0, rb: G.seasonCat(s) === 'rb', lastRb: !!(s.lastSeason || {}).rb, lastNw: Math.round((s.lastSeason || {}).nw || 0),
    ...(s.adminFixes && ctx.uid === G.CREATOR ? { fixes: s.adminFixes } : {}),
    titles: s.titles || 0, legacy: G.legacyPts(s), excl: Object.keys(s.excl || {}),
    veh: ([...GOODS.veiculos, ...GOODS.ceumar].filter((g) => s.goods[g.id]).concat(G.pgoods(s).filter((g) => g.bonus)).sort((a, b) => a.cost - b.cost).pop() || {}).icon || '',
  };
}
// Economia de cota do Firebase (plano grátis: 50 mil leituras/dia para todos os jogadores juntos):
// salva no máximo a cada 20 s e só reenvia o perfil/empresas quando algo mudou de verdade.
let lastPush = 0, pushTimer = null, lastProfSig = '', lastProfAt = 0;
const sig2 = (n) => (n ? Number(Number(n).toPrecision(2)) : 0); // 2 algarismos: 36,4 bi -> 36 bi
async function pushCloud(force = false) {
  if (!ctx.uid || !ctx.s) return;
  const wait = 60_000 - (Date.now() - lastPush);
  if (!force && wait > 0) { if (!pushTimer) pushTimer = setTimeout(() => { pushTimer = null; pushCloud(true).catch(() => {}); }, wait); return; }
  lastPush = Date.now();
  G.save(ctx.s);
  const prof = profileOf(ctx.s);
  const sig = JSON.stringify({ ...prof, updated: 0, nw: sig2(prof.nw), net: sig2(prof.net), prestige: sig2(prof.prestige) });
  const sendProf = (sig !== lastProfSig && Date.now() - lastProfAt > 3 * 60_000) || Date.now() - lastProfAt > 10 * 60_000;
  await Cloud.pushSave(ctx.uid, ctx.s, sendProf ? prof : null);
  if (sendProf) { lastProfSig = sig; lastProfAt = Date.now(); }
  pushCompanies().catch(() => {});
}
// ---------- Empresas na bolsa (todos os jogadores) ----------
const compDocId = (c) => `${ctx.uid}_${c.id}`;
const compSent = {};
ctx.compDocId = (c) => compDocId(c);
ctx.holdingDocId = () => `${ctx.uid}_h`;
async function pushCompanies() {
  const s = ctx.s;
  if (!ctx.uid) return;
  const base = { owner: ctx.uid, ownerName: s.name };
  const jobs = [];
  const put = (id, data) => {
    // Mudança de estrutura (nome, produtos, ações na bolsa) vai na hora; preço/lucro no máximo a cada 15 min
    const shape = JSON.stringify({ ...data, price: 0, profit: 0 });
    const last = compSent[id];
    const priceMoved = last && Math.abs(data.price - last.price) > Math.max(0.01, last.price * 0.03);
    if (last && last.shape === shape && (!priceMoved || Date.now() - last.t < 15 * 60_000) && Date.now() - last.t < 60 * 60_000) return;
    compSent[id] = { shape, price: data.price, t: Date.now() };
    ctx.companies[id] = { ...(ctx.companies[id] || {}), ...data, id, updated: Date.now() };
    jobs.push(Cloud.putCompany(id, { ...data, updated: Date.now() }).catch(() => { delete compSent[id]; }));
  };
  for (const c of s.companies || []) put(compDocId(c), { ...G.compPublic(s, c, mk), ...base });
  if (s.corp) put(ctx.holdingDocId(), { ...G.holdingPublic(s, mk), ...base });
  // empresas fechadas saem da bolsa
  for (const [id, d] of Object.entries(ctx.companies)) {
    if (d.owner !== ctx.uid) continue;
    const alive = id === ctx.holdingDocId() ? !!s.corp : (s.companies || []).some((c) => compDocId(c) === id);
    if (!alive) { delete ctx.companies[id]; jobs.push(Cloud.delCompany(id)); }
  }
  await Promise.all(jobs);
}
ctx.pushCompanies = () => pushCompanies().catch(() => {});
let compFetchAt = 0, compFetching = false;
// Busca a bolsa: ao abrir telas que mostram empresas (no máx. a cada 2 min) e a cada 10 min
ctx.refreshCompanies = (force = false) => {
  if (!ctx.uid || compFetching) return;
  if (!force && Date.now() - compFetchAt < 2 * 60_000) return;
  compFetching = true;
  Cloud.getCompanies().then((list) => { compFetchAt = Date.now(); applyCompanies(list); }).catch(() => {}).finally(() => { compFetching = false; });
};
function watchCompanies() {
  if (!ctx.uid) return;
  ctx.refreshCompanies(true);
  setInterval(() => { if (!document.hidden) ctx.refreshCompanies(true); }, 10 * 60_000);
}
function applyCompanies(list) {
  {
    if (!list) return;
    ctx.companies = Object.fromEntries(list.map((d) => [d.id, d]));
    // Empresa que saiu da bolsa (fechou ou o dono renasceu): suas ações são recompradas pelo último preço
    for (const [id, h] of Object.entries(ctx.s.fport || {})) {
      if (ctx.companies[id] || !h.seen) continue;
      const got = h.q * h.price;
      ctx.s.cash += got;
      delete ctx.s.fport[id];
      notify('🏢', `A <b>${esc(h.name)}</b> saiu da bolsa. Suas ${h.q.toLocaleString('pt-BR')} ações foram recompradas por <b class="up">${money(got)}</b>.`);
      UI.toast(`🏢 ${esc(h.name)} saiu da bolsa: +${money(got)}`, 'gold');
    }
    for (const d of list) {
      G.syncHolding(ctx.s, d);
      // ações antigas (de antes da bolsa compartilhada): registra que são suas
      const h = (ctx.s.fport || {})[d.id];
      if (h && h.q > 0 && d.float > 0 && (d.holders || {})[ctx.uid] !== h.q) Cloud.setHolder(d.id, ctx.uid, h.q).catch(() => {});
    }
    UI.onCompanies();
  }
}
// Suas próprias empresas sempre aparecem com o valor ao vivo (a bolsa dos outros atualiza a cada poucos minutos)
ctx.liveDoc = (d) => {
  if (!d || d.owner !== ctx.uid) return d;
  const s = ctx.s;
  if (d.id === ctx.holdingDocId()) return s.corp ? { ...d, price: G.corpPrice(s, mk), profit: G.grossBizProfit(s, mk), float: s.corp.float } : d;
  const c = (s.companies || []).find((x) => compDocId(x) === d.id);
  return c ? { ...d, ...G.compPublic(s, c, mk) } : d;
};
const heldByOthers = (doc) => Object.entries((doc && doc.holders) || {}).reduce((t, [u, q]) => t + (u === ctx.uid ? 0 : q), 0);
ctx.heldByOthers = heldByOthers;
// Compra/venda de ações de empresa de jogador
ctx.tradeCompany = async (id, qty, side) => {
  const doc = ctx.companies[id];
  if (!doc) return 'Empresa não encontrada';
  const r = G.tradeCompany(ctx.s, doc, qty, side, heldByOthers(doc));
  if (typeof r === 'string') return r;
  Cloud.setHolder(id, ctx.uid, r.q).catch(() => {});
  doc.holders = { ...(doc.holders || {}) }; if (r.q > 0) doc.holders[ctx.uid] = r.q; else delete doc.holders[ctx.uid];
  afterAction();
  pushCloud().catch(() => {});
  return r;
};
// Comprar um bem da marca de outro jogador: 20% do preço vai para o dono da empresa
ctx.buyPlayerGood = (id, tier) => {
  const doc = ctx.companies[id];
  const prod = doc && (doc.products || []).find((p) => p.tier === tier);
  if (!prod) return 'Produto não encontrado';
  const r = G.buyPlayerGood(ctx.s, { ...doc, id }, prod);
  if (typeof r === 'string') return r;
  if (doc.owner !== ctx.uid) {
    const cut = Math.floor(prod.price * G.COMP.margin);
    Cloud.sendPix(ctx.uid, ctx.s.name, doc.owner, cut, `Venda: ${doc.name} ${prod.model}`.slice(0, 50), { kind: 'sale', comp: id, item: `${prod.kind} ${prod.model}` }).catch(() => {});
  }
  afterAction();
  pushCloud().catch(() => {});
  return r;
};
// OPA: paga cada jogador que tem ações (preço + 5%) e retoma 100% da empresa
ctx.compOpa = async (c) => {
  const id = compDocId(c);
  let doc = ctx.companies[id];
  try { const fresh = await Cloud.withTimeout(Cloud.getCompany(id), 8000); if (fresh) { doc = fresh; ctx.companies[id] = fresh; } } catch (e) { return 'Sem conexão com o servidor agora. Tente de novo em instantes.'; }
  const r = G.compOpa(ctx.s, mk, c.id);
  if (typeof r === 'string') return r;
  const holders = Object.entries((doc && doc.holders) || {}).filter(([u, q]) => u !== ctx.uid && q > 0);
  for (const [u, q] of holders) Cloud.sendPix(ctx.uid, ctx.s.name, u, Math.floor(q * r.price), `OPA: ${c.name}`.slice(0, 50), { kind: 'opa', comp: id, q }).catch(() => {});
  Cloud.clearHolders(id).catch(() => {});
  if (doc) { doc.holders = {}; doc.float = 0; }
  compSent[id] = null;
  afterAction(); pushCloud(true).catch(() => {});
  return { ...r, n: holders.length };
};
ctx.compBuyback = (c, pct) => G.compBuyback(ctx.s, mk, c.id, pct, heldByOthers(ctx.companies[compDocId(c)]));
let topCache = { t: 0, list: null };
ctx.topPlayers = async () => {
  if (Date.now() - topCache.t < 5 * 60_000 && topCache.list) return topCache.list;
  const list = await Cloud.topProfiles(50);
  topCache = { t: Date.now(), list };
  return list;
};
function watchFriends() {
  if (!ctx.uid) return;
  Cloud.watchFriends(ctx.s.friends, (uid, p) => {
    if (p) ctx.friends[uid] = p; else delete ctx.friends[uid];
    if (p && p.corp) G.updateFriendCorp(ctx.s, uid, p.corp);
    UI.onFriends();
  });
}
async function addFriend(raw) {
  const tag = Cloud.normalizeTag(raw);
  if (!tag) return 'Digite a tag no formato NOME#1234';
  if (tag === ctx.s.tag) return 'Essa é a sua própria tag 😅';
  let uid;
  try { uid = await Cloud.findTag(tag); } catch (e) { return Cloud.errMsg(e); }
  if (!uid) return 'Ninguém encontrado com essa tag.';
  if (ctx.s.friends.includes(uid)) return 'Essa pessoa já é sua amiga.';
  const s = ctx.s;
  s.sent = s.sent || {};
  // Se a pessoa já me convidou, aceita direto
  const theirs = ctx.invites.find((i) => i.from === uid);
  if (theirs) { await acceptInvite(theirs.id); return null; }
  if (s.sent[uid]) return 'Convite já enviado. Aguarde a resposta 😉';
  try {
    await Cloud.withTimeout(Cloud.sendInvite({ from: ctx.uid, fromName: s.name, fromTag: s.tag || '', fromLook: s.look || null, to: uid, toTag: tag, status: 'pending', created: Date.now() }), 10000);
  } catch (e) { return e && e.code === 'permission-denied' ? 'Convites ainda não liberados no servidor (falta atualizar as regras do Firebase).' : Cloud.errMsg(e); }
  s.sent[uid] = { tag, t: Date.now() };
  G.save(s);
  UI.render();
  return 'sent';
}
// ---------- Convites de amizade ----------
ctx.invites = [];
function makeFriend(uid) {
  if (!ctx.s.friends.includes(uid)) ctx.s.friends.push(uid);
  if (ctx.s.sent) delete ctx.s.sent[uid];
  G.save(ctx.s);
  watchFriends();
  pushCloud().catch(() => {});
}
async function acceptInvite(id) {
  const inv = ctx.invites.find((i) => i.id === id); if (!inv) return;
  try { await Cloud.answerInvite(id, 'accepted'); } catch (e) { UI.toast('⚠️ ' + Cloud.errMsg(e), 'err'); return; }
  makeFriend(inv.from);
  ctx.invites = ctx.invites.filter((i) => i.id !== id);
  UI.toast(`🤝 Agora você e <b>${esc(inv.fromName)}</b> são amigos!`, 'gold');
  afterAction(); UI.render();
}
async function declineInvite(id) {
  try { await Cloud.answerInvite(id, 'declined'); } catch (e) { UI.toast('⚠️ ' + Cloud.errMsg(e), 'err'); return; }
  ctx.invites = ctx.invites.filter((i) => i.id !== id);
  UI.render();
}
ctx.acceptInvite = acceptInvite; ctx.declineInvite = declineInvite;
function watchInvites() {
  if (!ctx.uid) return;
  // Recebidos
  Cloud.watchInvites(ctx.uid, 'to', (list) => {
    const before = new Set(ctx.invites.map((i) => i.id));
    const pend = list.filter((i) => i.status === 'pending');
    // Já era amigo (sistema antigo) ou também convidei: aceita sozinho
    const auto = pend.filter((i) => ctx.s.friends.includes(i.from) || (ctx.s.sent || {})[i.from]);
    ctx.invites = pend.filter((i) => !auto.includes(i));
    auto.forEach((i) => Cloud.answerInvite(i.id, 'accepted').then(() => makeFriend(i.from)).catch(() => {}));
    const fresh = ctx.invites.filter((i) => !before.has(i.id));
    if (fresh.length) { A.sfx('notify'); fresh.forEach((i) => UI.toast(`👥 <b>${esc(i.fromName)}</b> quer ser seu amigo!`, 'gold', false)); }
    UI.onEvent();
  });
  // Enviados: quando respondem
  Cloud.watchInvites(ctx.uid, 'from', (list) => {
    for (const i of list) {
      if (i.status === 'pending') continue;
      const tag = i.toTag || 'Seu convite';
      if (i.status === 'accepted') { makeFriend(i.to); notify('🤝', `<b>${esc(tag)}</b> aceitou seu convite de amizade!`); }
      else { if (ctx.s.sent) delete ctx.s.sent[i.to]; G.save(ctx.s); notify('🙅', `<b>${esc(tag)}</b> recusou seu convite de amizade.`); }
      Cloud.deleteInvite(i.id).catch(() => {});
      UI.render();
    }
  });
}
// ---------- Notificações (ficam no Início até o jogador ver) ----------
function notify(icon, text) {
  const s = ctx.s;
  s.inbox = [{ icon, text, t: Date.now() }, ...(s.inbox || [])].slice(0, 15);
  UI.onEvent();
}
ctx.clearInbox = () => { ctx.s.inbox = []; G.save(ctx.s); };

// ---------- Pix ----------
function pixLog(s, e) { s.pixLog = [e, ...(s.pixLog || [])].slice(0, 20); }
async function sendPix(uid, amount, desc = '') {
  desc = String(desc || '').replace(/\s+/g, ' ').trim().slice(0, 50);
  const s = ctx.s;
  amount = Math.floor(amount);
  if (!ctx.uid) return 'Pix só funciona com internet e conta conectada.';
  if (!(amount >= 1)) return 'Digite um valor válido.';
  if (amount > s.cash) return 'Dinheiro insuficiente.';
  const f = ctx.friends[uid];
  if (!f) return 'Amigo não encontrado.';
  s.cash -= amount;
  G.save(s);
  try {
    await Cloud.withTimeout(Cloud.sendPix(ctx.uid, s.name, uid, amount, desc), 10000);
  } catch (e) {
    s.cash += amount; G.save(s);
    return e && e.code === 'permission-denied' ? 'O Pix ainda não foi liberado no servidor (falta atualizar as regras do Firebase).' : Cloud.errMsg(e);
  }
  s.stats.pixOut = (s.stats.pixOut || 0) + amount;
  pixLog(s, { dir: 'out', name: f.name, amount, desc, t: Date.now() });
  afterAction();
  pushCloud().catch(() => {});
  return null;
}
const claiming = new Set();
const pendingPix = new Set(); // Pix que falharam (ex.: servidor sem cota): tenta de novo a cada 2 min
setInterval(() => { for (const id of [...pendingPix]) claimOne(id); }, 120_000);
function watchPix() {
  if (!ctx.uid) return;
  checkFixes(); setInterval(checkFixes, 120000);
  Cloud.watchIncoming(ctx.uid, (id, d) => {
    if (d && d.kind === 'exoffer') return offerArrived(id, d);
    if (d && d.kind === 'loanreq') return loanReqArrived(id, d);
    if (d && (d.kind === 'loanno' || d.kind === 'loanforgive')) return loanNotice(id, d);
    if (d && ['cardissue', 'carduse', 'cardcancel'].includes(d.kind)) return cardNotice(id, d);
    return claimOne(id);
  });
}
// ===== Bancos dos jogadores =====
ctx.loanReqs = {};
const bankComp = (appId) => (ctx.s.companies || []).find((c) => compDocId(c) === appId);
// atualiza no app público quanto o banco tem para emprestar (só quando muda bastante)
function publishBank(c) {
  const a = ctx.apps[compDocId(c)]; if (!a) return;
  const b = G.bankOf(c);
  if (a.avail !== undefined && Math.abs((a.avail || 0) - b.capital) < Math.max(1, b.capital * 0.1) && a.rate === b.rate && a.maxLoan === b.maxLoan) return;
  ctx.saveApp(c, { kind: 'bank', avail: Math.floor(b.capital), rate: b.rate, maxLoan: b.maxLoan }).catch(() => {});
}
ctx.publishBank = publishBank;
function loanReqArrived(id, d) {
  if (ctx.loanReqs[id]) return;
  const c = bankComp(d.bank);
  if (!c) { Cloud.claimPix(id).catch(() => {}); return; }
  ctx.loanReqs[id] = d;
  const b = G.bankOf(c);
  if (b.auto && d.amount <= b.maxLoan && d.amount <= b.capital) return ctx.approveLoan(id, true);
  notify('🏦', `<b>${esc(d.fromName)}</b> pediu um empréstimo de <b>${money(d.amount)}</b> no seu banco ${esc(c.name)}. Aprove no celular → Loja de Apps → ⚙️ Painel.`);
  UI.toast(`🏦 ${esc(d.fromName)} pediu ${money(d.amount)} emprestado no seu banco!`, 'gold');
  if (ctx.phone && ctx.phone.redraw) ctx.phone.redraw();
}
ctx.approveLoan = async (id, auto = false) => {
  const d = ctx.loanReqs[id]; if (!d) return 'Pedido não encontrado';
  const c = bankComp(d.bank); if (!c) return 'Banco não encontrado';
  const b = G.bankOf(c);
  if (d.amount > b.capital) return 'O banco não tem caixa suficiente. Invista mais capital.';
  try { await Cloud.withTimeout(Cloud.claimPix(id), 10000); } catch (e) { delete ctx.loanReqs[id]; return 'Esse pedido já foi respondido'; }
  delete ctx.loanReqs[id];
  b.capital -= d.amount;
  const x = b.lent[d.from] || (b.lent[d.from] = { name: d.fromName, owed: 0, since: Date.now() });
  x.owed += d.amount; x.rate = b.rate; x.name = d.fromName;
  Cloud.sendPix(ctx.uid, c.name, d.from, d.amount, `Empréstimo ${c.name}`.slice(0, 50), { kind: 'loan', bank: d.bank, bankName: c.name, rate: b.rate }).catch(() => {});
  if (auto) notify('🏦', `Empréstimo de <b>${money(d.amount)}</b> para <b>${esc(d.fromName)}</b> aprovado automaticamente pelo ${esc(c.name)}.`);
  publishBank(c); afterAction(); pushCloud().catch(() => {});
  return null;
};
ctx.rejectLoan = async (id) => {
  const d = ctx.loanReqs[id]; if (!d) return;
  delete ctx.loanReqs[id];
  Cloud.claimPix(id).catch(() => {});
  const c = bankComp(d.bank);
  Cloud.sendPix(ctx.uid, c ? c.name : 'Banco', d.from, 1, 'Empréstimo recusado', { kind: 'loanno', bank: d.bank }).catch(() => {});
};
ctx.forgiveLoan = (compId, uid, newOwed) => {
  const c = (ctx.s.companies || []).find((x) => x.id === compId); if (!c || !c.bank || !c.bank.lent[uid]) return 'Cliente não encontrado';
  newOwed = Math.max(0, Math.floor(newOwed || 0));
  const name = c.bank.lent[uid].name;
  if (newOwed < 1) delete c.bank.lent[uid]; else { c.bank.lent[uid].owed = newOwed; c.bank.lent[uid].card = 0; }
  Cloud.sendPix(ctx.uid, c.name, uid, 1, newOwed ? 'Proposta de acordo' : 'Dívida perdoada', { kind: 'loanforgive', bank: compDocId(c), owed: newOwed }).catch(() => {});
  afterAction(); pushCloud().catch(() => {});
  return { name, newOwed };
};
ctx.requestLoan = async (appId, amount) => {
  const a = ctx.apps[appId]; if (!a) return 'Banco não encontrado';
  amount = Math.floor(amount);
  if (!(amount >= 1)) return 'Digite um valor';
  if (amount > (a.maxLoan || 0)) return `Esse banco empresta no máximo ${money(a.maxLoan || 0)} por pedido`;
  if (amount > (a.avail || 0)) return 'Esse banco não tem caixa suficiente agora';
  ctx.s.loanAsk = ctx.s.loanAsk || {};
  if (Date.now() - (ctx.s.loanAsk[appId] || 0) < 10 * 60_000) return 'Você já pediu a esse banco. Aguarde a resposta (até 10 min para pedir de novo).';
  try { await Cloud.withTimeout(Cloud.sendPix(ctx.uid, ctx.s.name, a.owner, amount, `Pedido de empréstimo`, { kind: 'loanreq', bank: appId }), 10000); } catch (e) { return 'Não foi possível enviar o pedido agora'; }
  ctx.s.loanAsk[appId] = Date.now();
  return null;
};
ctx.payBank = (appId, amount) => {
  const d = (ctx.s.bankDebts || {})[appId]; if (!d) return 'Você não deve a esse banco';
  amount = Math.min(Math.floor(amount), Math.ceil(d.owed));
  if (!(amount >= 1)) return 'Digite um valor';
  if (ctx.s.cash < amount) return 'Dinheiro insuficiente';
  ctx.s.cash -= amount; d.owed -= amount;
  Cloud.sendPix(ctx.uid, ctx.s.name, d.owner, amount, `Pagamento ${d.bankName}`.slice(0, 50), { kind: 'loanpay', bank: appId }).catch(() => {});
  if (d.owed < 1) delete ctx.s.bankDebts[appId];
  afterAction(); pushCloud().catch(() => {});
  return null;
};
// ----- cartões dos bancos de jogadores -----
ctx.issueCard = async (compId, tierId, uid) => {
  const c = (ctx.s.companies || []).find((x) => x.id === compId); if (!c) return 'Banco não encontrado';
  const a = ctx.apps[compDocId(c)]; const t = ((a && a.cards) || []).find((x) => x.id === tierId); if (!t) return 'Escolha um nível de cartão';
  const p = ctx.friends[uid]; if (!p) return 'Escolha um amigo';
  const b = G.bankOf(c); b.cards = b.cards || {};
  const key = `${uid}_${tierId}`;
  if (b.cards[key]) return `${p.name} já tem esse cartão`;
  try { await Cloud.withTimeout(Cloud.sendPix(ctx.uid, c.name, uid, 1, `Cartão ${t.name}`.slice(0, 50), { kind: 'cardissue', bank: compDocId(c), tier: t, bankName: c.name }), 10000); } catch (e) { return 'Não foi possível liberar agora. Tente de novo.'; }
  b.cards[key] = { holder: uid, holderName: p.name, tier: t.id, name: t.name, limit: t.limit, since: Date.now() };
  afterAction(); pushCloud().catch(() => {});
  return { name: p.name, card: t.name };
};
ctx.cancelCard = (compId, key) => {
  const c = (ctx.s.companies || []).find((x) => x.id === compId); const b = c && c.bank; if (!b || !(b.cards || {})[key]) return 'Cartão não encontrado';
  const k = b.cards[key]; delete b.cards[key];
  Cloud.sendPix(ctx.uid, c.name, k.holder, 1, `Cartão ${k.name} cancelado`.slice(0, 50), { kind: 'cardcancel', bank: compDocId(c), tier: k.tier }).catch(() => {});
  afterAction(); pushCloud().catch(() => {});
  return k;
};
ctx.payExt = (id) => {
  const r = G.payExtNow(ctx.s, id); if (typeof r === 'string') return r;
  Cloud.sendPix(ctx.uid, ctx.s.name, r.owner, r.amount, `Fatura ${r.bankName}`.slice(0, 50), { kind: 'loanpay', bank: r.bank, src: 'card' }).catch(() => {});
  afterAction(); pushCloud().catch(() => {});
  return r;
};
function cardNotice(id, d) {
  Cloud.claimPix(id).then(() => {
    const s = ctx.s;
    if (d.kind === 'cardissue') {
      const t = d.tier || {}; const cid = `${d.bank}_${t.id}`;
      s.extCards = s.extCards || {};
      s.myApps = [...new Set([...(s.myApps || []), d.bank])];
      s.extCards[cid] = { bank: d.bank, owner: d.from, bankName: d.bankName || d.fromName, name: t.name, color: t.color, limit: t.limit, rate: t.rate, used: (s.extCards[cid] || {}).used || 0, next: Date.now() + G.FATURA_MS };
      notify('💳', `O banco <b>${esc(d.bankName || d.fromName)}</b> liberou para você o cartão <b>${esc(t.name)}</b> com limite de <b>${money(t.limit)}</b>! Use em "Pagar com" nas compras. Ele fica no app do banco, no seu celular.`);
      UI.toast(`💳 Você ganhou o cartão ${esc(t.name)} (limite ${money(t.limit)})!`, 'gold'); UI.confetti();
    } else if (d.kind === 'cardcancel') {
      const cid = `${d.bank}_${d.tier}`; const k = (s.extCards || {})[cid];
      if (k) {
        if (k.used >= 1) { s.bankDebts = s.bankDebts || {}; const dd = s.bankDebts[k.bank] || (s.bankDebts[k.bank] = { owner: k.owner, bankName: k.bankName, owed: 0, rate: k.rate, since: Date.now(), pend: 0 }); dd.owed += k.used; }
        delete s.extCards[cid]; if (s.payMode === 'ext:' + cid) s.payMode = 'cash';
        notify('💳', `O banco <b>${esc(d.fromName)}</b> cancelou seu cartão <b>${esc(k.name)}</b>.${k.used >= 1 ? ` A fatura aberta (${money(k.used)}) virou dívida com o banco.` : ''}`);
        UI.toast(`💳 Cartão ${esc(k.name)} cancelado pelo banco`, 'err');
      }
    } else if (d.kind === 'carduse') {
      // um cliente usou o cartão do seu banco: o dinheiro sai do caixa e vira valor a receber
      const c = bankComp(d.bank);
      if (c) { const b = G.bankOf(c); b.capital -= d.amount; const x = b.lent[d.from] || (b.lent[d.from] = { name: d.fromName, owed: 0, since: Date.now(), rate: d.rate || b.rate }); x.card = (x.card || 0) + d.amount; x.name = d.fromName; publishBank(c); }
    }
    afterAction(); pushCloud().catch(() => {}); UI.softRender();
    if (ctx.phone && ctx.phone.redraw) ctx.phone.redraw();
  }).catch(() => {});
}
function loanNotice(id, d) {
  Cloud.claimPix(id).then(() => {
    if (d.kind === 'loanno') { delete (ctx.s.loanAsk || {})[d.bank]; notify('🏦', `O banco <b>${esc(d.fromName)}</b> recusou seu pedido de empréstimo.`); UI.toast(`🏦 ${esc(d.fromName)} recusou seu empréstimo`, 'err'); }
    else {
      // o acordo vale para tudo com esse banco (empréstimo + fatura aberta dos cartões dele)
      for (const k of Object.values(ctx.s.extCards || {})) if (k.bank === d.bank) k.used = 0;
      ctx.s.bankDebts = ctx.s.bankDebts || {};
      const debt = ctx.s.bankDebts[d.bank];
      if ((d.owed || 0) < 1) delete ctx.s.bankDebts[d.bank];
      else if (debt) debt.owed = d.owed;
      else ctx.s.bankDebts[d.bank] = { owner: d.from, bankName: d.fromName, owed: d.owed, rate: 0.2, since: Date.now(), pend: 0 };
      notify('🤝', (d.owed || 0) < 1 ? `O banco <b>${esc(d.fromName)}</b> <b>perdoou</b> sua dívida! 🎉` : `O banco <b>${esc(d.fromName)}</b> fez um acordo: sua dívida agora é <b>${money(d.owed)}</b>.`);
      UI.toast((d.owed || 0) < 1 ? `🎉 ${esc(d.fromName)} perdoou sua dívida!` : `🤝 Acordo com ${esc(d.fromName)}: dívida agora é ${money(d.owed)}`, 'gold');
      afterAction(); pushCloud().catch(() => {});
    }
    UI.softRender();
  }).catch(() => {});
}
// ===== Loja de Apps =====
// salva na nuvem na hora (operações com dinheiro não podem se perder se o jogador trocar de aparelho)
ctx.adminFix = async (uid, ops, why) => {
  if (ctx.uid !== G.CREATOR) return 'Só o Criador pode fazer isso';
  const fix = { id: Date.now(), cash0: !!ops.cash0, props0: !!ops.props0, desc: String(why || 'Correção').slice(0, 50) };
  ctx.s.adminFixes = { ...(ctx.s.adminFixes || {}), [uid]: fix };
  try {
    G.save(ctx.s); await Cloud.withTimeout(Cloud.pushSave(ctx.uid, ctx.s, profileOf(ctx.s)), 10000);
    await Cloud.withTimeout(Cloud.sendPix(ctx.uid, ctx.s.name, uid, 1, fix.desc, { kind: 'admin', ...fix }), 10000);
  } catch (e) { return 'Não foi possível enviar agora'; }
  return null;
};
ctx.grantBoost = async (uid, n) => {
  if (ctx.uid !== G.CREATOR) return 'Só o Criador pode liberar aceleradores';
  if (uid === ctx.uid) { G.addBoost(ctx.s, n); afterAction(); UI.render(); return null; }
  try { await Cloud.withTimeout(Cloud.sendPix(ctx.uid, ctx.s.name, uid, 1, `Acelerador VIP x${n}`, { kind: 'boost', n }), 10000); } catch (e) { return 'Não foi possível enviar agora'; }
  return null;
};
ctx.saveNow = () => { G.save(ctx.s); pushCloud(true).catch(() => {}); };
ctx.apps = {}; let appsAt = 0, appsLoading = null;
// lê a lista de apps no máximo a cada 3 min (economiza o banco de dados); force = depois de salvar o próprio app
ctx.refreshApps = async (force = false) => {
  if (!ctx.uid || !Cloud.getApps) return ctx.apps;
  if (!force && Date.now() - appsAt < 180_000) return ctx.apps;
  if (appsLoading) return appsLoading;
  appsLoading = Cloud.getApps().then((list) => { ctx.apps = Object.fromEntries(list.map((a) => [a.id, a])); pruneApps(); appsAt = Date.now(); ctx.appsVer = (ctx.appsVer || 0) + 1; return ctx.apps; }).catch(() => ctx.apps).finally(() => { appsLoading = null; });
  return appsLoading;
};
// Apps cuja empresa não existe mais (renasceu, morreu, fechou ou faliu): os meus são apagados; os de outros somem da Loja
function pruneApps() {
  const mine = new Set((ctx.s.companies || []).map((c) => compDocId(c)));
  const known = Object.keys(ctx.companies || {}).length > 0;
  for (const [id, a] of Object.entries(ctx.apps)) {
    if (a.owner === ctx.uid) { if (!mine.has(id)) { Cloud.delApp(id).catch(() => {}); delete ctx.apps[id]; } }
    else if (known && !ctx.companies[id]) delete ctx.apps[id];
  }
}
ctx.pruneApps = () => { pruneApps(); ctx.appsVer = (ctx.appsVer || 0) + 1; };
ctx.myAppComps = () => (ctx.s.companies || []).filter((c) => APP_SEGS.includes(c.seg));
ctx.appIdOf = (c) => compDocId(c);
ctx.saveApp = async (c, data) => {
  if (!ctx.uid) return 'Precisa estar online';
  const id = compDocId(c);
  const doc = { ...(ctx.apps[id] || {}), ...data, owner: ctx.uid, ownerName: ctx.s.name, comp: c.id, seg: c.seg, compName: c.name, updated: Date.now() };
  doc.products = (doc.products || []).slice(0, APP_MAX_PRODUCTS);
  try { await Cloud.withTimeout(Cloud.putApp(id, doc), 10000); } catch (e) { return 'Não foi possível salvar agora. Tente de novo.'; }
  ctx.apps[id] = { ...doc, id }; ctx.appsVer = (ctx.appsVer || 0) + 1;
  return null;
};
ctx.deleteApp = async (c) => { const id = compDocId(c); try { await Cloud.delApp(id); } catch (e) { return 'Não foi possível apagar agora.'; } delete ctx.apps[id]; return null; };
ctx.buyApp = (appId, prodId) => {
  const app = ctx.apps[appId]; if (!app) return 'App não encontrado';
  const prod = (app.products || []).find((p) => p.id === prodId); if (!prod) return 'Produto não encontrado';
  const r = G.buyAppItem(ctx.s, app, prod);
  if (typeof r === 'string') return r;
  if (app.owner !== ctx.uid && r.profit > 0) Cloud.sendPix(ctx.uid, ctx.s.name, app.owner, r.profit, `${app.name}: ${prod.name}`.slice(0, 50), { kind: 'appsale', app: appId, item: prod.name }).catch(() => {});
  afterAction(); pushCloud().catch(() => {});
  return r;
};
// ===== Ofertas de itens exclusivos entre jogadores =====
const OFFER_TTL = 24 * 3600_000;
ctx.offers = {};
function offerArrived(id, d) {
  if (ctx.offers[id]) return;
  if (Date.now() - (d.created || 0) > OFFER_TTL) { Cloud.claimPix(id).catch(() => {}); return; } // venceu
  ctx.offers[id] = d;
  const x = EXCL[d.item];
  notify('🤝', `<b>${esc(d.fromName)}</b> te ofereceu o item exclusivo <b>${x ? x.icon + ' ' + esc(x.name) : 'exclusivo'}</b> por <b>${money(d.price)}</b>.`);
  UI.onOffer(id);
}
ctx.sendExOffer = async (item, to, price) => {
  const s = ctx.s, x = EXCL[item];
  if (!ctx.uid) return 'Precisa estar online';
  if (!x || !(s.excl || {})[item]) return 'Você não tem esse item';
  if (!(price >= 1) || !Number.isFinite(price)) return 'Digite um valor válido';
  if (!s.friends.includes(to)) return 'Escolha um amigo';
  s.exOffer = s.exOffer || {};
  const cur = s.exOffer[item];
  if (cur && Date.now() - cur.t < OFFER_TTL) return 'Já existe uma oferta desse item esperando resposta';
  try {
    await Cloud.withTimeout(Cloud.sendPix(ctx.uid, s.name, to, Math.round(price), `Oferta: ${x.name}`.slice(0, 50), { kind: 'exoffer', item, price: Math.round(price) }), 10000);
  } catch (e) { return 'Não foi possível enviar a oferta agora. Tente de novo.'; }
  s.exOffer[item] = { to, toName: (ctx.friends[to] || {}).name || '?', price: Math.round(price), t: Date.now() };
  afterAction(); pushCloud().catch(() => {});
  return null;
};
ctx.cancelExOffer = (item) => { if (ctx.s.exOffer) delete ctx.s.exOffer[item]; afterAction(); };
ctx.acceptExOffer = async (id) => {
  const s = ctx.s, d = ctx.offers[id];
  if (!d) return 'Oferta não encontrada';
  const x = EXCL[d.item];
  if (!x) return 'Item desconhecido';
  if ((s.excl || {})[d.item]) return 'Você já tem esse item';
  if (Date.now() - (d.created || 0) > OFFER_TTL) { delete ctx.offers[id]; Cloud.claimPix(id).catch(() => {}); return 'Essa oferta venceu'; }
  if (s.cash < d.price) return `Falta dinheiro: você precisa de ${money(d.price)} em conta`;
  try { await Cloud.withTimeout(Cloud.claimPix(id), 10000); } catch (e) { if (e && e.message === 'já resgatado') delete ctx.offers[id]; return 'Não foi possível aceitar agora (a oferta pode já ter sido usada)'; }
  delete ctx.offers[id];
  s.cash -= d.price;
  s.excl = s.excl || {}; s.excl[d.item] = Date.now();
  G.statusRefresh();
  Cloud.sendPix(ctx.uid, s.name, d.from, d.price, `Venda: ${x.name}`.slice(0, 50), { kind: 'exsale', item: d.item }).catch(() => {});
  afterAction(); pushCloud().catch(() => {});
  return { x, price: d.price };
};
ctx.declineExOffer = async (id) => {
  const d = ctx.offers[id];
  delete ctx.offers[id];
  if (!d) return;
  Cloud.claimPix(id).catch(() => {});
  Cloud.sendPix(ctx.uid, ctx.s.name, d.from, 0, 'Oferta recusada', { kind: 'exdecline', item: d.item }).catch(() => {});
};
function loseExcl(s, item) {
  if (s.excl) delete s.excl[item];
  if (s.look && s.look.hand === item) s.look.hand = null;
  if (s.exOffer) delete s.exOffer[item];
  G.statusRefresh();
}
// 🛠️ correção feita pelo Criador (ex.: dinheiro de bug). Cada correção tem um id e só vale uma vez.
function applyFix(f) {
  const s = ctx.s;
  if (!f || !f.id || s.fixDone === f.id) return;
  s.fixDone = f.id;
  if (f.cash0) { s.cash = 1500; s.poup = 0; s.cdb = []; s.tes = []; }
  if (f.props0) s.props = {};
  if (s.season) s.season.base = Math.min(s.season.base || 0, G.netWorth(s, mk));
  notify('🛠️', `O Criador do jogo corrigiu sua conta: ${[f.cash0 ? 'dinheiro e aplicações zerados' : '', f.props0 ? 'imóveis removidos' : ''].filter(Boolean).join(' e ')}${f.desc ? ` (${esc(f.desc)})` : ''}.`);
  UI.toast('🛠️ Sua conta foi ajustada pelo Criador do jogo.', 'err');
  afterAction(); UI.render(); ctx.saveNow();
}
// procura correções pendentes no perfil do Criador (funciona mesmo se o aviso por Pix se perdeu)
async function checkFixes() {
  if (!ctx.uid || ctx.uid === G.CREATOR) return;
  try { const p = await Cloud.getProfile(G.CREATOR); const f = p && p.fixes && p.fixes[ctx.uid]; if (f) applyFix(f); } catch (e) {}
}
async function claimOne(id) {
    if (claiming.has(id)) return;
    claiming.add(id);
    try {
      const t = await Cloud.claimPix(id);
      ctx.s.cash += t.amount;
      if (t.kind === 'prestige' && Number.isFinite(t.prestige)) {
        ctx.s.bonusPrestige = Math.max(0, (ctx.s.bonusPrestige || 0) + t.prestige);
        G.statusRefresh();
        UI.toast(`✨ Você recebeu <b>${t.prestige.toLocaleString('pt-BR')}</b> de prestígio (teste)!`, 'gold');
        notify('✨', `Prestígio de teste: <b>${t.prestige > 0 ? '+' : ''}${t.prestige.toLocaleString('pt-BR')}</b>`);
        UI.confetti(); afterAction(); UI.render(); pushCloud().catch(() => {});
        pendingPix.delete(id);
      return;
      }
      if (t.kind === 'opa') {
        // O dono recomprou todas as ações (OPA): suas ações viram dinheiro
        if (ctx.s.fport) delete ctx.s.fport[t.comp];
        UI.toast(`📣 OPA: <b>${esc(t.fromName)}</b> recomprou suas ações! +${money(t.amount)}`, 'gold');
        notify('📣', `<b>${esc(t.fromName)}</b> fez uma OPA e recomprou suas ações (${esc(t.desc || '')}): <b class="up">+${money(t.amount)}</b>.`);
        afterAction(); UI.render(); pushCloud().catch(() => {});
        pendingPix.delete(id);
        return;
      }
      if (t.kind === 'admin') {
        ctx.s.cash -= t.amount;
        if (t.from === G.CREATOR) applyFix(t);
        pendingPix.delete(id);
        return;
      }
      if (t.kind === 'boost') {
        // ⚡ acelerador VIP: só vale se vier do Criador do jogo
        if (t.from === G.CREATOR) {
          ctx.s.cash -= t.amount;
          const n = Math.max(1, Math.min(48, Math.floor(t.n || 1)));
          const b = G.addBoost(ctx.s, n);
          UI.toast(`⚡ Acelerador VIP ativado! Toda a sua renda em <b>2x</b> por ${n * G.BOOST.mins} min`, 'gold'); UI.confetti();
          notify('⚡', `Você recebeu <b>${n}</b> acelerador(es) VIP: <b>2x em toda a renda</b> até ${new Date(b.until).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.`);
          afterAction(); UI.render(); ctx.saveNow();
        }
        pendingPix.delete(id);
        return;
      }
      if (t.kind === 'loan') {
        ctx.s.bankDebts = ctx.s.bankDebts || {};
        const dd = ctx.s.bankDebts[t.bank] || (ctx.s.bankDebts[t.bank] = { owner: t.from, bankName: t.bankName || t.fromName, owed: 0, rate: t.rate || 0.2, since: Date.now(), pend: 0 });
        dd.owed += t.amount; dd.rate = t.rate || dd.rate;
        delete (ctx.s.loanAsk || {})[t.bank];
        ctx.s.myApps = [...new Set([...(ctx.s.myApps || []), t.bank])];
        UI.toast(`🏦 Empréstimo aprovado! +${money(t.amount)} do ${esc(t.bankName || t.fromName)}`, 'gold');
        notify('🏦', `O banco <b>${esc(t.bankName || t.fromName)}</b> te emprestou <b class="up">${money(t.amount)}</b> com juros de ${t.rate}%/dia. 30% da sua renda vai pagando sozinho até quitar.`);
        afterAction(); UI.render(); pushCloud().catch(() => {});
        pendingPix.delete(id);
        return;
      }
      if (t.kind === 'loanpay') {
        const c = bankComp(t.bank);
        if (c && c.bank) {
          ctx.s.cash -= t.amount; c.bank.capital += t.amount;
          const x = c.bank.lent[t.from];
          if (x) { let left = t.amount; const take = (k) => { const v = Math.min(x[k] || 0, left); x[k] = (x[k] || 0) - v; left -= v; }; if (t.src === 'card') { take('card'); take('owed'); } else { take('owed'); take('card'); } if ((x.owed || 0) + (x.card || 0) < 1) delete c.bank.lent[t.from]; }
          publishBank(c);
        }
        notify('🏦', `<b>${esc(t.fromName)}</b> pagou <b class="up">${money(t.amount)}</b> ao seu banco.`);
        afterAction(); pushCloud().catch(() => {});
        pendingPix.delete(id);
        return;
      }
      if (t.kind === 'appsale') {
        ctx.s.stats.appSales = (ctx.s.stats.appSales || 0) + 1;
        UI.toast(`📱 <b>${esc(t.fromName)}</b> comprou ${esc(t.item || 'um produto')} no seu app! +${money(t.amount)}`, 'gold');
        notify('📱', `<b>${esc(t.fromName)}</b> comprou <b>${esc(t.item || 'um produto')}</b> no seu app: <b class="up">+${money(t.amount)}</b> de lucro`);
        afterAction(); pushCloud().catch(() => {});
        pendingPix.delete(id);
        return;
      }
      if (t.kind === 'exsale') {
        const x = EXCL[t.item];
        if (!(ctx.s.excl || {})[t.item]) {
          // não tem mais o item (vendeu para outro): devolve o dinheiro ao comprador
          ctx.s.cash -= t.amount;
          Cloud.sendPix(ctx.uid, ctx.s.name, t.from, t.amount, 'Devolução: item indisponível', { kind: 'exrefund', item: t.item }).catch(() => {});
        } else {
          loseExcl(ctx.s, t.item);
          UI.toast(`🤝 <b>${esc(t.fromName)}</b> aceitou sua oferta! Você vendeu ${x ? x.icon + ' ' + esc(x.name) : 'o item'} por +${money(t.amount)}`, 'gold');
          notify('🤝', `<b>${esc(t.fromName)}</b> comprou seu item exclusivo <b>${x ? esc(x.name) : ''}</b>: <b class="up">+${money(t.amount)}</b>`);
          UI.confetti();
        }
        afterAction(); UI.render(); pushCloud().catch(() => {});
        pendingPix.delete(id);
        return;
      }
      if (t.kind === 'exrefund') {
        loseExcl(ctx.s, t.item);
        UI.toast(`↩️ O item já tinha sido vendido para outra pessoa. Seu dinheiro voltou: +${money(t.amount)}`, 'err');
        notify('↩️', `Compra do item exclusivo cancelada (o vendedor não tinha mais o item). Dinheiro devolvido: <b class="up">+${money(t.amount)}</b>`);
        afterAction(); UI.render(); pushCloud().catch(() => {});
        pendingPix.delete(id);
        return;
      }
      if (t.kind === 'exdecline') {
        if (ctx.s.exOffer) delete ctx.s.exOffer[t.item];
        const x = EXCL[t.item];
        UI.toast(`🙅 <b>${esc(t.fromName)}</b> recusou sua oferta ${x ? 'do ' + esc(x.name) : ''}.`, 'err');
        notify('🙅', `<b>${esc(t.fromName)}</b> recusou sua oferta${x ? ` do <b>${esc(x.name)}</b>` : ''}.`);
        afterAction(); UI.render();
        pendingPix.delete(id);
        return;
      }
      if (t.kind === 'sale') {
        ctx.s.stats.pSales = (ctx.s.stats.pSales || 0) + 1;
        const c = (ctx.s.companies || []).find((x) => compDocId(x) === t.comp);
        if (c) c.sales = (c.sales || 0) + t.amount;
        UI.toast(`🛒 <b>${esc(t.fromName)}</b> comprou ${esc(t.item || 'um produto')} da sua marca! +${money(t.amount)}`, 'gold');
        notify('🛒', `<b>${esc(t.fromName)}</b> comprou <b>${esc(t.item || 'um produto')}</b>${c ? ` da ${esc(c.name)}` : ''}: <b class="up">+${money(t.amount)}</b> (sua margem de ${Math.round(G.COMP.margin * 100)}%)`);
        afterAction(); UI.render(); pushCloud().catch(() => {});
        pendingPix.delete(id);
        return;
      }
      ctx.s.stats.pixIn = (ctx.s.stats.pixIn || 0) + t.amount;
      const desc = String(t.desc || '').slice(0, 50);
      pixLog(ctx.s, { dir: 'in', name: t.fromName, amount: t.amount, desc, t: Date.now() });
      UI.toast(`💸 Pix recebido de <b>${esc(t.fromName)}</b>: +${money(t.amount)}!${desc ? `<br><i>“${esc(desc)}”</i>` : ''}`, 'gold');
      notify('💸', `Você recebeu um Pix de <b>${esc(t.fromName)}</b>: <b class="up">+${money(t.amount)}</b>${desc ? `<span class="pixdesc">💬 “${esc(desc)}”</span>` : ''}`);
      UI.confetti();
      afterAction();
      UI.render();
      pushCloud().catch(() => {});
      pendingPix.delete(id);
    } catch (e) {
      if (e && e.message === 'já resgatado') pendingPix.delete(id); // outro aparelho já resgatou
      else { pendingPix.add(id); claiming.delete(id); }
    }
}
function removeFriend(uid) {
  ctx.s.friends = ctx.s.friends.filter((f) => f !== uid);
  delete ctx.friends[uid];
  watchFriends();
  afterAction();
}

// ---------- Jogo ----------
function afterAction() {
  if (ctx.uid && ctx.apps && Object.keys(ctx.apps).length) pruneApps(); // empresa sumiu → app sai da Loja
  const nw = G.netWorth(ctx.s, mk);
  const newCard = G.checkCard(ctx.s, nw);
  const lvlBefore = G.level(ctx.s);
  const achs = G.checkAchievements(ctx.s);
  achs.forEach((a, i) => setTimeout(() => UI.toast(`🎖️ Conquista: <b>${a.name}</b>`, 'gold'), 400 * i));
  if (newCard) { cardModal(newCard); UI.confetti(); }
  else if (achs.length) UI.confetti();
  // Subiu de status social?
  G.statusRefresh();
  const st = G.statusOf(ctx.s);
  let stUp = false;
  if (ctx.s.statusMax === undefined) ctx.s.statusMax = st.idx;
  else if (st.idx > ctx.s.statusMax) {
    ctx.s.statusMax = st.idx; stUp = true;
    UI.confetti(); UI.toast(`${st.icon} Novo status: <b>${st.name}</b>! Veja suas vantagens.`, 'gold');
    notify(st.icon, `Você virou <b>${st.name}</b>! Toque no seu status na tela inicial para ver as vantagens.`);
  }
  G.save(ctx.s);
  if (G.level(ctx.s) > lvlBefore || achs.length || newCard || stUp) UI.render();
}

function answerEvent(yes) {
  const r = G.answerEvent(ctx.s, yes);
  if (typeof r === 'string') { UI.toast('⚠️ ' + r, 'err'); if (!ctx.s.event) UI.render(); return; }
  if (r && r.msg) UI.toast(r.msg + (r.gain ? ` +${money(r.gain)}` : ''), r.win || r.gain ? 'gold' : 'ok');
  if (r && (r.win || r.gain)) UI.confetti();
  if (r && r.tip) UI.modal(`<div class="celebrate"><h3>🕵️ A dica</h3><p class="tipbig">${r.msg.slice(3)}</p><p class="muted">Ele acerta 9 em cada 10 vezes. Use com sabedoria!</p><button class="btn full" data-act="close">Valeu!</button></div>`);
  afterAction();
  UI.render();
}

function cardModal(c) {
  UI.modal(`<div class="celebrate"><h3>🎉 Novo cartão desbloqueado!</h3>
    <div class="ccard ${c.cls} pop"><div class="cc-top"><span class="cc-bank">MAGNATA</span><span class="cc-tier">${c.name.toUpperCase()}</span></div><div class="chip"></div><div class="cc-num">•••• •••• •••• ••••</div><div class="cc-bottom"><span>${esc(ctx.s.name.toUpperCase())}</span><span>${money(c.min)}+</span></div></div>
    <p>Cashback de <b>${Math.round(c.cashback * 100)}%</b> · Limite de <b>${money(c.limit)}</b> · <b>${c.hours}h</b> de renda offline</p>
    <button class="btn full" data-act="close">Show! 😎</button></div>`);
}

// ---------- Item exclusivo: aparece/some sozinho na hora certa ----------
let exclKey = null;
function exclCheck() {
  const act = G.activeExclusives();
  const key = act.map((x) => x.id).join(',');
  if (exclKey !== null && key !== exclKey) {
    for (const x of act) if (!exclKey.split(',').includes(x.id)) { UI.toast(`✨ ITEM EXCLUSIVO: ${x.icon} <b>${esc(x.name)}</b>! Só por tempo limitado.`, 'gold'); notify(x.icon, `Item exclusivo à venda: <b>${esc(x.name)}</b> (${esc(x.desc)}). Corre, ele nunca mais volta!`); }
    UI.onEvent();
  }
  exclKey = key;
}

// ---------- Falência ----------
function solvencyCheck() {
  const r = G.solvencyTick(ctx.s, mk);
  if (!r) return;
  if (r.warn) { notify('🚨', '<b>Risco de falência!</b> Suas dívidas passaram do valor de tudo que você tem. Você tem <b>30 dias</b> (30 min) para se recuperar, senão o banco leiloa seus bens.'); UI.toast('🚨 Risco de falência! Veja o Início.', 'err'); UI.render(); }
  if (r.recovered) { UI.toast('😮‍💨 Você saiu do risco de falência!', 'ok'); notify('😮‍💨', 'Você saiu do risco de falência.'); UI.render(); }
  if (r.cleared) { notify('🌅', 'Seu período de <b>falido(a)</b> acabou: renda normal e cartão liberado.'); UI.toast('🌅 Fim da falência! Renda e cartão de volta.', 'gold'); UI.render(); }
  if (r.bankrupt) {
    const b = r.bankrupt;
    for (const id of b.fportIds) Cloud.setHolder(id, ctx.uid, 0).catch(() => {});
    notify('💀', `<b>Você faliu.</b> O banco leiloou ${b.sold.length} item(ns) com desconto e arrecadou ${money(b.raised)} para pagar ${money(b.owed)} de dívidas.${b.forgiven > 0 ? ` O resto (${money(b.forgiven)}) foi perdoado.` : ''} Falido(a) por 24 horas: −30% de renda e cartão bloqueado.`);
    UI.modal(`<div class="celebrate bankrupt"><h3>💀 Falência!</h3>
      <p>Suas dívidas ficaram maiores que tudo que você tinha por 30 dias. O banco leiloou seus bens <b>pela metade do preço</b>:</p>
      <div class="soldlist">${b.sold.slice(0, 12).map((x) => `<span class="pill bad">🔨 ${esc(x)}</span>`).join('')}${b.sold.length > 12 ? `<span class="pill">+${b.sold.length - 12}</span>` : ''}</div>
      <div class="fr"><span>Dívidas</span><b class="down">${money(b.owed)}</b></div><div class="fr"><span>Arrecadado no leilão</span><b>${money(b.raised)}</b></div>${b.forgiven > 0 ? `<div class="fr"><span>Perdoado</span><b>${money(b.forgiven)}</b></div>` : ''}
      <p class="muted small">Por 24 horas: renda −30%, cartão e empréstimos bloqueados. Você mantém nível, estudos, profissão, visual, viagens, amor e troféus.</p>
      <button class="btn full" data-act="close">Recomeçar 😤</button></div>`);
    afterAction(); UI.render(); pushCloud(true).catch(() => {});
  }
}

// ---------- Temporada (ano) ----------
let lastSeasonCheck = 0, pendingSeason = null, startedAt = Date.now();
function seasonCheck() {
  const s = ctx.s;
  const r = G.seasonTick(s, mk);
  if (r) pendingSeason = r;
  // espera os perfis dos amigos carregarem para saber a colocação
  if (pendingSeason && (!ctx.uid || Date.now() - startedAt > 8000)) { const ps = pendingSeason; pendingSeason = null; finishSeason(ps); }
}
function finishSeason({ ended, grow, pct, rb, nw, inflation, wore, wear, adj }) {
  const s = ctx.s;
  notify('📈', `Reajustes anuais: salários das empresas <b>+6%</b>, seguros <b>+8%</b> e manutenção dos bens <b>+5%</b>. Acumulado: salários +${Math.round((adj.wage - 1) * 100)}%, seguros +${Math.round((adj.ins - 1) * 100)}%, manutenção +${Math.round((adj.manut - 1) * 100)}%. Renascer zera os reajustes.`);
  if (wore) notify('⏳', `Desgaste do império: você não renasceu no Ano ${ended}. Sua renda agora tem <b class="down">−${wear * 10}%</b>${wear >= G.WEAR.max ? ' (máximo)' : ''}. Renascer zera o desgaste.`);
  if (inflation > 1) notify('💸', `Inflação da virada: seu dinheiro parado perdeu <b class="down">${money(inflation)}</b> (10%). Dinheiro investido não perde.`);
  if (ctx.uid === G.CREATOR) return; // o criador não disputa a temporada
  // Cada um disputa na sua categoria: 🔁 Renascidos (maior patrimônio) ou 🏛️ Veteranos (maior % de crescimento)
  const cat = rb ? 'rb' : 'vet';
  const mine = rb ? nw : pct;
  const rivals = s.friends.filter((uid) => uid !== G.CREATOR).map((uid) => G.profileSeason(ctx.friends[uid], ended)).filter((x) => x && x.cat === cat).map((x) => x.score);
  const place = 1 + rivals.filter((g) => g > mine).length;
  const n = rivals.length + 1;
  let pts = 0;
  if (n >= 2 && (rb || pct > 0) && place <= 3) pts = G.seasonPrize(s, place, ended);
  const catName = rb ? '🔁 Renascidos' : '🏛️ Veteranos';
  const medal = ['🥇', '🥈', '🥉'][place - 1] || '🎖️';
  notify('🎆', `Fim do <b>Ano ${ended}</b>! Você cresceu <b class="${grow >= 0 ? 'up' : 'down'}">${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%</b> (${money(grow)})${n >= 2 ? ` e ficou em <b>${place}º de ${n}</b> nos ${catName}` : ''}.${pts ? ` Prêmio: <b>+${pts} de legado</b>! Seu bônus de renda agora é <b>+${G.legacyPct(G.legacyPts(s))}%</b>.` : ''}`);
  UI.modal(`<div class="celebrate"><h3>🎆 Feliz Ano ${ended + 1}!</h3>
    <p>O <b>Ano ${ended}</b> acabou. Seu resultado:</p>
    ${rb ? `<div class="offgain up">${money(nw)}</div><p class="muted small">de patrimônio depois de renascer (categoria 🔁 Renascidos)</p>` : `<div class="offgain ${pct >= 0 ? 'up' : 'down'}">${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%</div><p class="muted small">${grow >= 0 ? '+' : ''}${money(grow)} no patrimônio (categoria 🏛️ Veteranos)</p>`}
    ${n >= 2 ? `<p class="bigmedal">${medal}</p><p>Você ficou em <b>${place}º lugar</b> entre ${n} jogadores dos <b>${catName}</b>.</p>` : '<p class="muted">Adicione amigos para disputar a temporada!</p>'}
    ${pts ? `<p class="up"><b>Prêmio: +${pts} pontos de legado</b> (bônus total de renda: +${G.legacyPct(G.legacyPts(s))}%)${place === 1 ? ' e o título 🏆 Campeão do Ano' : ''}!</p>` : ''}
    <p class="down small">📈 Reajustes anuais: salários das empresas +6%, seguros +8%, manutenção +5% (renascer zera).</p>
    ${wore ? `<p class="down small">⏳ Desgaste do império: você não renasceu nessa temporada, então sua renda agora tem −${wear * 10}%. Renascer zera o desgaste.</p>` : ''}
    ${inflation > 1 ? `<p class="down small">💸 Inflação: o dinheiro parado na conta perdeu ${money(inflation)} (10%). Investimentos não perdem!</p>` : ''}
    <p class="muted small">Um novo ano começou: todo mundo volta a disputar do zero. 🔁 Quem renascer disputa por maior patrimônio; 🏛️ quem não renascer, por maior crescimento em %.</p>
    <button class="btn full" data-act="close">Bora! 🚀</button></div>`);
  UI.confetti();
  afterAction(); UI.render(); pushCloud(true).catch(() => {});
}
ctx.rebirth = () => {
  const comps = (ctx.s.companies || []).map((c) => compDocId(c));
  const r = G.rebirth(ctx.s, mk);
  if (typeof r === 'string') return r;
  for (const id of comps) { if (ctx.apps[id]) { Cloud.delApp(id).catch(() => {}); delete ctx.apps[id]; } }
  for (const id of r.sold) Cloud.setHolder(id, ctx.uid, 0).catch(() => {});
  notify('🔁', `Você renasceu! Ganhou <b>+${r.gain} de legado</b>. Agora sua renda tem <b>+${Math.round((G.legacyMult(ctx.s) - 1) * 100)}%</b> para sempre.`);
  afterAction(); UI.render(); pushCloud(true).catch(() => {});
  return r;
};

let lastLevel = 0, lastAchCheck = Date.now(), lastVitCheck = 0;
const vitWarned = {};
// avisos quando fome, sede ou vida ficam baixas (uma vez a cada vez que a barra cruza o limite)
function vitalsWarn() {
  const v = G.vit(ctx.s);
  const chk = (k, val, lim, icon, msg) => { if (val < lim && !vitWarned[k]) { vitWarned[k] = true; notify(icon, msg); UI.toast(`${icon} ${msg}`, 'err'); UI.softRender(); } else if (val >= lim + 10) vitWarned[k] = false; };
  chk('food', v.food, 20, '🍔', 'Você está com fome! Coma algo no Mercado.');
  chk('water', v.water, 20, '💧', 'Você está com sede! Beba algo no Mercado.');
  chk('hp', v.hp, 30, '❤️', 'Sua vida está baixa! Coma, beba e se cuide (Farmácia). Com pouca vida seu salário cai 25%.');
}
function death() {
  const s = ctx.s;
  const r = G.die(s, mk);
  for (const id of r.sold) Cloud.setHolder(id, ctx.uid, 0).catch(() => {});
  notify('🪦', `Você morreu… e renasceu do zero. Manteve o legado${r.gain ? ` e ganhou <b>+${r.gain}</b> pontos` : ''}. Cuide da fome, da sede e da saúde!`);
  UI.modal(`<div class="celebrate death"><div class="rip">🪦</div><h3>Você morreu…</h3>
    <p>Fome, sede ou doença levaram a vida do seu personagem. Ele <b>renasceu do zero</b>: tudo ficou para trás.</p>
    <p>✅ Ficaram com você: o <b>legado</b>, os itens exclusivos, as skins lendárias, amigos e troféus. O resto (nível, estudos, profissão, roupas, relacionamento) recomeçou do zero${r.gain ? ` (+${r.gain} pontos pelo patrimônio de ${money(r.nw)})` : ''}.</p>
    <p class="muted small">💡 Fique de olho nas barras ❤️ 🍔 💧 na tela inicial e compre comida, bebida e remédios no Mercado e na Farmácia.</p>
    <button class="btn full" data-act="close">Recomeçar 💪</button></div>`);
  afterAction(); UI.render(); pushCloud(true).catch(() => {});
}
function timersCheck() {
  const s = ctx.s;
  const done = G.checkCourse(s);
  if (done) { notify('🎓', `Você concluiu o curso <b>${done.name}</b>!`); UI.toast(`🎓 Você concluiu: <b>${done.name}</b>!`, 'gold'); afterAction(); UI.render(); }
  const tr = G.checkTrip(s);
  if (tr) { notify('🧳', `Você voltou de <b>${tr.trip.name}</b> descansado(a): +10% de renda por 3h.`); UI.toast(`🧳 Você voltou de <b>${tr.trip.name}</b>! Descansado: +10% de renda por 3h${tr.first ? ' · 🛂 novo carimbo!' : ''}`, 'gold'); UI.confetti(); afterAction(); UI.render(); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && ctx.s && started) tick(); });
function tick() {
  const s = ctx.s;
  const now = Date.now();
  // Cursos e viagens terminam pelo relógio, mesmo com o app em segundo plano
  timersCheck();
  // Em segundo plano não conta aqui: tudo é calculado de uma vez ao voltar (com o limite offline)
  if (document.hidden) return;
  // Se o app ficou congelado (celular bloqueado / outro app), trata como tempo offline
  if (now - s.last > 15_000) { offlineProgress(); return; }
  const dt = Math.min(now - s.last, 5000);
  s.last = now;
  if (dt > 0) G.accrue(s, mk, dt);
  if (dt > 0 && G.vitalsTick(s, dt).dead) return death();
  if (s.extOut && s.extOut.length) { const outs = s.extOut.splice(0); for (const o of outs) Cloud.sendPix(ctx.uid, s.name, o.owner, Math.max(1, Math.round(o.amount)), 'Compra no cartão', { kind: 'carduse', bank: o.bank, rate: o.rate }).catch(() => {}); }
  for (const r of G.extCardTick(s)) {
    if (r.late) { notify('💳', `Faltou dinheiro para a fatura do cartão <b>${esc(r.card)}</b>: <b class="down">${money(r.late)}</b> virou dívida com o banco (com juros).`); UI.toast(`⚠️ Fatura do ${esc(r.card)} sem saldo: virou dívida!`, 'err'); }
    else { Cloud.sendPix(ctx.uid, s.name, r.owner, r.amount, `Fatura ${r.bankName}`.slice(0, 50), { kind: 'loanpay', bank: r.bank, src: 'card' }).catch(() => {}); notify('💳', `Fatura do cartão <b>${esc(r.card)}</b> paga: <b>${money(r.amount)}</b>.`); }
  }
  if (dt > 0) for (const p of G.bankTick(s, mk, dt)) Cloud.sendPix(ctx.uid, s.name, p.owner, p.amount, `Pagamento ${p.bankName}`.slice(0, 50), { kind: 'loanpay', bank: p.bank }).catch(() => {});
  if (now - lastVitCheck > 5000) { lastVitCheck = now; vitalsWarn(); }
  if (mk.update(now)) UI.onMarketTick();
  if (now - lastSeasonCheck > 3000) { lastSeasonCheck = now; seasonCheck(); solvencyCheck(); exclCheck(); }
  if (now - lastAchCheck > 60_000) { lastAchCheck = now; afterAction(); } // conquistas que dependem de tempo
  const lv = G.checkLove(s);
  if (lv) {
    if (lv.broke) { notify('💔', `<b>${esc(lv.broke)}</b> foi embora… o carinho acabou.`); UI.toast(`💔 ${lv.broke} foi embora… o carinho acabou.`, 'err'); }
    else if (lv.wedding) { notify('💒', 'Vocês se casaram! Felicidades!'); UI.toast('💒 Vocês se casaram! Felicidades! 🎉', 'gold'); UI.confetti(); }
    else if (lv.firstDate) UI.toast(`😊 O encontro foi ótimo! Vocês estão ficando.`, 'gold');
    else UI.toast('💕 Programa a dois concluído! Carinho aumentou.', 'ok');
    afterAction(); UI.render();
  }
  for (const r of G.compTick(s)) {
    const what = `${r.kind.icon} <b>${esc(r.c.name)} ${esc(r.p.model)}</b>`;
    if (r.version) { notify('🆕', `Nova versão lançada: ${what} (v${r.p.v}). As vendas voltaram a crescer!`); UI.toast(`🆕 Nova versão: ${what}!`, 'gold'); }
    else { notify('🚀', `Lançamento! ${what} (${r.kind.name}) já está à venda${SEGMENT[r.c.seg].cat ? ' e aparece em 💎 Bens → Marcas para todos os jogadores' : ''}.`); UI.toast(`🚀 Lançamento: ${what}!`, 'gold'); UI.confetti(); }
    afterAction(); UI.render(); pushCloud().catch(() => {});
  }
  const insPaid = G.insTick(s, mk);
  if (insPaid) { notify('🛡️', `Mensalidade dos seguros: <b>${money(insPaid)}</b>`); afterAction(); }
  for (const r of G.ccTick(s)) {
    if (r.paid) { notify('💳', `Fatura do cartão de <b>${money(r.paid)}</b> paga automaticamente.`); UI.toast(`💳 Fatura de ${money(r.paid)} paga!`, 'ok'); }
    else { notify('⚠️', `Faltou dinheiro para a fatura do cartão: <b class="down">${money(r.late)}</b> foi para o rotativo (com juros). Veja o motivo em 🏦 Banco → Cartão. Pague no app 🏦 Banco do celular.`); UI.toast('⚠️ Fatura sem saldo: parte foi para o rotativo!', 'err'); }
    afterAction(); UI.softRender();
  }
  for (const ev of G.eventTick(s, mk)) {
    if (typeof ev === 'string') { notify('📌', ev); UI.toast(ev, 'err'); }
    else if (ev.auto) { notify('💰', `${ev.auto}: <b class="up">+${money(ev.gain)}</b> (recebido automaticamente)`); UI.toast(`${ev.auto}: +${money(ev.gain)} recebido automaticamente!`, 'gold'); UI.onEvent(); }
    else if (ev.newEvent) { UI.toast(`📨 Nova oportunidade: <b>${s.event.title}</b>`, 'gold'); UI.onEvent(); }
    else if (ev.pay) { notify('💰', `${ev.label} rendeu <b class="up">+${money(ev.pay)}</b>!`); UI.toast(`💰 ${ev.label}: +${money(ev.pay)}!`, 'gold'); }
    else if (ev.fail) { notify('😢', `${ev.label === 'Seu amigo' ? 'Seu amigo não pagou o empréstimo' : ev.fail + ' não deu certo'}… o dinheiro foi perdido.`); UI.toast(`😢 ${ev.fail} não pagou…`, 'err'); }
  }
  const L = G.level(s);
  if (lastLevel && L > lastLevel) { UI.toast(`⭐ Subiu para o nível <b>${L}</b>! Renda +3%`, 'gold'); UI.confetti(); UI.render(); UI.levelFx(); }
  lastLevel = L;
  UI.refresh();
}

function offlineProgress() {
  const s = ctx.s;
  const now = Date.now();
  const away = now - s.last;
  if (away < 1000) return;
  const cap = G.offlineHours(s) * 3600_000;
  const counted = Math.min(away, cap);
  const full = Math.min(counted, G.OFFLINE.fullMins * 60_000);
  const nw0 = G.netWorth(s, mk);
  // primeiros minutos: 100%; depois: metade (quem está jogando sempre rende mais)
  let left = counted;
  while (left > 0) {
    const done = counted - left;
    const d = Math.min(left, 60_000, done < full ? full - done : 60_000);
    G.accrue(s, mk, d, done < full ? 1 : G.OFFLINE.eff);
    left -= d;
  }
  G.vitalsTick(s, away, true); // fora do jogo: cai devagar e nunca mata
  const shield = G.offlineShield(s, away);
  for (const p of G.bankTick(s, mk, counted)) Cloud.sendPix(ctx.uid, s.name, p.owner, p.amount, `Pagamento ${p.bankName}`.slice(0, 50), { kind: 'loanpay', bank: p.bank }).catch(() => {});
  const nw1 = G.netWorth(s, mk);
  s.last = now;
  mk.update(now);
  const renda = nw1 - nw0, mercado = G.netWorth(s, mk) - nw1;
  const h = away / 3600_000;
  if (away < 120_000) return; // ausências curtas: soma em silêncio
  UI.modal(`<div class="celebrate"><h3>👋 Bem-vindo de volta!</h3>
    <p>Você ficou fora por <b>${h >= 1 ? h.toFixed(1) + ' horas' : Math.round(away / 60000) + ' minutos'}</b>.</p>
    <div class="offgain ${renda >= 0 ? 'up' : 'down'}">${renda >= 0 ? '+' : ''}${money(renda)}</div>
    <p class="muted">Renda enquanto esteve fora${Math.abs(mercado) >= 1 ? ` · Mercado (ações e cripto): <b class="${mercado >= 0 ? 'up' : 'down'}">${mercado >= 0 ? '+' : ''}${money(mercado)}</b>` : ''}</p>
    ${shield ? `<p class="small up">🛡️ Proteção offline (${G.offlineHours(s)}h): nenhuma punição enquanto você esteve fora${shield.skipped.length ? ` · ${shield.skipped.map(esc).join(', ')} passou sem efeito` : ''}${shield.cc ? ' · a fatura do cartão fecha daqui a 10 min, dá tempo de pagar' : ''}.</p>` : ''}
    <p class="muted small">⏳ Fora do jogo os primeiros ${G.OFFLINE.fullMins} min rendem 100% e o resto rende ${Math.round(G.OFFLINE.eff * 100)}%, por até <b>${G.offlineHours(s)}h</b>${away > cap ? ' (seu limite acabou antes de você voltar)' : ''}. Aumente o limite com cartões e moradia.</p>
    <button class="btn full" data-act="close">Continuar</button></div>`);
}

let started = false;
function start(s) {
  ctx.s = s;
  UI.init(ctx);
  started = true;
  lastLevel = G.level(s);
  offlineProgress();
  afterAction();
  watchFriends();
  watchPix();
  watchInvites();
  watchCompanies();
  if (s.amnesty > 0) { notify('🕊️', `Anistia fiscal: o imposto sobre fortuna estava exagerado e foi corrigido. Perdoamos <b class="up">${money(s.amnesty)}</b> em dívidas causadas por ele.`); s.amnesty = 0; G.save(s); }
  // Celular: só carrega o módulo se o jogador tiver um (escuta apenas a lista de conversas)
  if (ctx.cloud && ctx.uid && G.hasPhone(s)) import('./phone.js').then((m) => { ctx.phone = m; m.setup(ctx); m.badge(); }).catch(() => {});
  if (!s.look) UI.openCreator();
  setInterval(tick, 250);
  setInterval(() => G.save(ctx.s), 5000);
  setInterval(UI.slowRefresh, 3000);
  setInterval(() => { if (Date.now() - lastPush > 120_000) pushCloud(true).catch(() => {}); }, 15_000);
  // Capacitor (app Android) avisa ao voltar do segundo plano
  document.addEventListener('resume', () => { offlineProgress(); UI.render(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { A.pause(); G.save(ctx.s); pushCloud(true).catch(() => {}); }
    else { A.resume(); offlineProgress(); UI.render(); checkUpdate(); }
  });
  checkUpdate();
  setInterval(checkUpdate, 10 * 60_000);
}

// ---------- atualização automática ----------
let loadedVersion = null;
let updateReady = false, lastInput = Date.now();
['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, () => { lastInput = Date.now(); }, true));
async function doUpdate() {
  G.save(ctx.s);
  await pushCloud(true).catch(() => {});
  location.reload();
}
async function checkUpdate() {
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    const { v } = await r.json();
    if (loadedVersion === null) { loadedVersion = v; window.GAME_VERSION = v; return; }
    if (v !== loadedVersion && started && !updateReady) {
      // não recarrega no meio de uma ação: mostra um aviso e só atualiza sozinho se o jogador ficar parado
      updateReady = true;
      const bar = document.createElement('button');
      bar.className = 'updbar';
      bar.innerHTML = '🔄 <b>Nova versão disponível</b> · toque para atualizar';
      bar.addEventListener('click', doUpdate);
      document.body.appendChild(bar);
      setInterval(() => { if (Date.now() - lastInput > 120_000 && !document.querySelector('#modal-root.open')) doUpdate(); }, 15_000);
    }
  } catch (e) { /* sem internet */ }
}
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// ---------- Modo sem conta (se o Firebase ainda não estiver configurado) ----------
function localOnboarding() {
  $('splash-box').innerHTML = `
    <div class="brand small"><div class="bcoin">🪙</div><h1>Magnata</h1></div>
    <div class="loginbox"><h3>Como você quer ser chamado?</h3>
    <input id="pname" maxlength="36" placeholder="Seu nome">
    <button class="btn full" id="startbtn">Começar minha jornada 🚀</button></div>`;
  $('pname').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('startbtn').click(); });
  $('startbtn').onclick = () => {
    const n = G.cleanName($('pname').value);
    if (!n) return;
    const s = G.newState(n);
    G.save(s);
    hideSplash();
    start(s);
  };
}

// ---------- Boot ----------
async function boot() {
  document.addEventListener('pointerdown', () => A.unlock(), { passive: true });
  startRain();
  splashMsg('Carregando…');
  const t0 = Date.now();
  if (!Cloud.enabled) {
    await sleep(1500);
    const s = G.load();
    if (s) { hideSplash(); start(s); } else localOnboarding();
    return;
  }
  let user = null;
  try {
    await Cloud.init();
    user = await Cloud.withTimeout(Cloud.currentUser(), 8000);
  } catch (e) {
    // sem internet: se já jogou neste celular, joga offline e sincroniza depois
    const s = G.load();
    if (s && s.uid) { ctx.uid = null; await sleep(1200); hideSplash(); start(s); UI.toast('📡 Sem internet: jogando offline', ''); return; }
    splashMsg('Sem conexão. Conecte-se à internet e abra o jogo de novo.');
    return;
  }
  await sleep(Math.max(0, 1500 - (Date.now() - t0)));
  if (user) await enterGame(user);
  else loginScreen(G.load() ? 'login' : 'signup');
}
boot();
