// ===== Celular: câmera, galeria, mensagens (Vapo-Vapo) e rede social (Instantâneo) =====
// Carregado só quando o jogador abre o celular. Os "fotos" são descrições leves
// (lugar + visual do personagem + filtro) desenhadas na hora, sem imagens pesadas.
import * as Cloud from './cloud.js';
import * as G from './game.js';
import * as A from './audio.js';
import { avatarSVG } from './avatar.js';
import { TRIPS, GOODS, LOAN_RATE, UNLOCKS, APP_KINDS, APP_COLORS, APP_SEGS, APP_MAX_PRODUCTS, SEGMENT } from './data.js';
import { toast, esc, ago, money, bigCard } from './ui.js';

const MAX_PHOTOS = 30, MAX_POSTS = 30;
const FILTERS = [['', 'Normal'], ['quente', 'Quente'], ['pb', 'P&B'], ['vintage', 'Vintage'], ['neon', 'Neon'], ['frio', 'Frio']];
let C, el = null, app = 'home';
const st = { chats: [], msgs: [], feed: null, chat: null, cam: { place: null, duo: true, f: '' }, share: null, offChats: null, offFeed: null, offMsgs: null };
const $ = (q) => el && el.querySelector(q);
const MULT = { k: 1e3, mil: 1e3, mi: 1e6, milhao: 1e6, milhoes: 1e6, bi: 1e9, bilhao: 1e9, bilhoes: 1e9, tri: 1e12, trilhao: 1e12, trilhoes: 1e12, quatri: 1e15, quatrilhao: 1e15, quatrilhoes: 1e15, quint: 1e18, quinti: 1e18 };
// Lê valores digitados do jeito brasileiro: "4.000.000.000.000", "4 tri", "2,5 bi", "300mil"
export function parseMoney(t) {
  let x = String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/r\$|\s/g, '');
  const m = x.match(/^([\d.,]+)([a-z]*)$/); if (!m) return NaN;
  let num = m[1]; const suf = m[2];
  if (suf && /^\d+\.\d{1,2}$/.test(num)) { /* "2.5 tri" = 2,5 */ }
  else num = num.replace(/\./g, '').replace(',', '.'); // pontos de milhar fora, vírgula vira decimal
  const v = parseFloat(num); if (!isFinite(v)) return NaN;
  if (suf && !(suf in MULT)) return NaN;
  return v * (suf ? MULT[suf] : 1);
}
const amt = (sel) => parseMoney(($(sel) || {}).value);
const online = () => C.cloud && C.uid;

// ---------- fundo: escuta só a lista de conversas (para o aviso de mensagem nova) ----------
export function setup(ctx) {
  C = ctx;
  if (!online() || st.offChats) return;
  st.offChats = Cloud.watchChats(C.uid, (list) => {
    const before = unread();
    st.chats = list.sort((a, b) => ((b.last && b.last.t) || 0) - ((a.last && a.last.t) || 0));
    const after = unread();
    if (after > before && !(el && app === 'chat')) { A.sfx('notify'); const c = st.chats[0]; if (c && c.last) { const uid = other(c); toast(`💬 ${esc(nameOf(uid))}: ${esc(c.last.text).slice(0, 40)}`, 'gold', false, () => open(C, 'chat', { uid })); } }
    badge();
    if (el && app === 'papo') draw();
  });
  // Geral: no fundo escuta só a última mensagem (leve)
  st.offGeral = Cloud.watchGeral(1, (list) => {
    if (!list || !list.length) return;
    const m = list[0], was = st.geral && st.geral.id;
    st.geral = m;
    if (was && was !== m.id && m.from !== C.uid && !(el && app === 'chat' && st.chat && st.chat.cid === 'geral')) { A.sfx('notify'); toast(`🌎 ${esc(m.name || 'Jogador')}: ${esc(m.text || '📷 Foto').slice(0, 40)}`, 'gold', false, () => open(C, 'chat', { uid: 'geral' })); }
    badge();
    if (el && app === 'papo') draw();
  });
}
const geralUnread = () => !!(st.geral && st.geral.from !== C.uid && st.geral.t > (seen().geral || 0));
const other = (c) => c.members.find((u) => u !== C.uid);
const nameOf = (uid) => (C.friends[uid] && C.friends[uid].name) || 'Amigo';
const seen = () => (C.s.chatSeen = C.s.chatSeen || {});
const isUnread = (c) => c.last && c.last.from !== C.uid && c.last.t > (seen()[c.id] || 0);
export const unread = () => st.chats.filter(isUnread).length + (geralUnread() ? 1 : 0);
export function badge() {
  const n = unread();
  document.querySelectorAll('.phonebtn .pdot').forEach((d) => { d.textContent = n || ''; d.style.display = n ? '' : 'none'; });
}

// ---------- abrir / fechar ----------
export function open(ctx, start = 'home', data = {}) {
  C = ctx;
  setup(ctx);
  if (!el) {
    el = document.createElement('div');
    el.id = 'phone';
    el.innerHTML = `<div class="pback" data-pa="close"></div><div class="pframe"><div class="pnotch"></div><div class="pstatus"><b class="pclock"></b><span>📶 🔋</span></div><div class="pscreen"></div><div class="pnav"><button data-pa="home" aria-label="Início">⌂ Início</button><button class="pexit" data-pa="close">🎮 Voltar ao jogo</button></div></div>`;
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-enter]')) { e.preventDefault(); act(e.target.dataset.enter, e.target.dataset); } });
    el.addEventListener('input', (e) => { if (e.target.dataset.money !== undefined) { const pv = el.querySelector(`.mprev[data-for="${e.target.id}"]`); const v = parseMoney(e.target.value); if (pv) { pv.textContent = e.target.value ? (isFinite(v) && v > 0 ? `= ${money(v)}` : '⚠️ valor não entendido') : ''; pv.classList.toggle('bad', !(isFinite(v) && v > 0)); } } const c = e.target.dataset.count; if (c) $(c).textContent = `${e.target.value.length}/${e.target.maxLength}`; });
    document.body.appendChild(el);
    document.addEventListener('keydown', onEsc);
    // Botão "voltar" do Android/navegador fecha o celular em vez de sair do jogo
    try { history.pushState({ phone: 1 }, ''); } catch (e) { }
    window.addEventListener('popstate', onPop);
  }
  requestAnimationFrame(() => el.classList.add('on'));
  go(start, data);
}
const onEsc = (e) => { if (e.key === 'Escape') close(); };
const onPop = () => close(true);
export function close(fromPop) {
  if (!el) return;
  document.removeEventListener('keydown', onEsc);
  window.removeEventListener('popstate', onPop);
  if (fromPop !== true && history.state && history.state.phone) { try { history.back(); } catch (e) { } }
  stopFeed(); stopMsgs();
  el.classList.remove('on');
  const e = el; el = null;
  setTimeout(() => e.remove(), 250);
}
function stopFeed() { if (st.offFeed) { st.offFeed(); st.offFeed = null; } }
function stopMsgs() { if (st.offMsgs) { st.offMsgs(); st.offMsgs = null; } st.chat = null; }

function go(a, d = {}) {
  if (a === 'banco' && !d.k) st.bk = 'inicio';
  if (a !== 'chat') stopMsgs();
  if (a !== 'vitrine' && a !== 'post' && a !== 'pview') stopFeed();
  app = a;
  if (a === 'pview') st.pid = d.id;
  if (a === 'vitrine' || a === 'pview') startFeed();
  if (a === 'chat') openChat(d.uid);
  draw();
}

function draw() {
  if (!el) return;
  $('.pclock').textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const v = { home, camera, galeria, papo, chat, vitrine, post, pview, banco, loja, appv, appedit, panel, newprod }[app] || home;
  const scr = $('.pscreen');
  scr.className = 'pscreen app-' + app;
  $('.pframe').classList.toggle('lt', !['home', 'camera', 'banco', 'appv'].includes(app));
  scr.innerHTML = v();
  if (app === 'chat') { const m = $('.msgs'); if (m) m.scrollTop = m.scrollHeight; }
  const pp = $('.ppages');
  if (pp) {
    const pg = Math.min(st.page || 0, (+pp.dataset.n || 1) - 1);
    pp.scrollLeft = pg * pp.clientWidth;
    pp.addEventListener('scroll', () => { const i = Math.round(pp.scrollLeft / Math.max(1, pp.clientWidth)); if (i !== st.page) { st.page = i; el.querySelectorAll('.pdots i').forEach((d, k) => d.classList.toggle('on', k === i)); } }, { passive: true });
  }
  if (app === 'pview' && st.pvBottom) { st.pvBottom = false; scr.scrollTop = scr.scrollHeight; }
}
const bar = (t, back = 'home', extra = '') => `<div class="ptop"><button data-pa="go" data-a="${back}">‹</button><b>${t}</b>${extra || '<span></span>'}</div>`;
const needNet = (t) => `${bar(t)}<div class="pempty">📡<p>Esse app precisa de internet e de uma conta conectada.</p></div>`;

// ---------- tela inicial ----------
// apps em páginas (12 por página), rolando para o lado como num celular de verdade
const PER_PAGE = 12;
function appPages(items) {
  const pages = [];
  for (let i = 0; i < items.length; i += PER_PAGE) pages.push(items.slice(i, i + PER_PAGE));
  const n = pages.length;
  return `<div class="ppages" data-n="${n}">${pages.map((pg) => `<div class="ppage"><div class="pgrid">${pg.join('')}</div></div>`).join('')}</div>
    ${n > 1 ? `<div class="pdots">${pages.map((_, i) => `<i class="${i === (st.page || 0) ? 'on' : ''}"></i>`).join('')}</div>` : ''}`;
}
function home() {
  if ((C.s.myApps || []).length || (C.myAppComps && C.myAppComps().length)) loadApps(() => app === 'home');
  const n = unread();
  const apps = [['camera', '📷', 'Câmera', 'cam'], ['galeria', '🖼️', 'Galeria', 'gal'], ['papo', '💬', 'Vapo‑Vapo', 'papo', n], ['vitrine', '✨', 'Instantâneo', 'vit'], ['banco', '🏦', 'Banco', 'bank'], ['mercado', '🛒', 'Mercado', 'mkt'], ['farmacia', '💊', 'Farmácia', 'pharma'], ['loja', '🛍️', 'Loja de Apps', 'store']];
  const d = new Date();
  const ico = ([a, i, t, c, b]) => `<button class="papp" data-pa="go" data-a="${a}"><span class="pico ${c}">${i}${b ? `<i>${b}</i>` : ''}</span>${t}</button>`;
  return `<div class="pwall"><div class="pbig">${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div><small>${cap(d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }))}</small>
    <div class="pwidget" data-pa="go" data-a="banco"><span>🏦</span><div><small>Saldo · Banco Central</small><b>${money(C.s.cash)}</b></div></div>
    ${appPages([...apps.map(ico), ...installed().map((a) => `<button class="papp" data-pa="openapp" data-id="${a.id}"><span class="pico uapp" style="background:${a.color || '#8f6bff'}">${a.icon || '📱'}</span>${esc((a.name || '').slice(0, 12))}</button>`)])}
    <div class="papps dock">${[apps[2], apps[3], apps[4], apps[0]].map(ico).join('')}</div></div>`;
}

// ---------- 🏦 Banco Central (o banco do jogo) ----------
setInterval(() => { if (el && app === 'banco') el.querySelectorAll('[data-bk="cash"]').forEach((x) => { x.textContent = money(C.s.cash); }); const w = el && el.querySelector('.pwidget b'); if (w) w.textContent = money(C.s.cash); }, 1000);
function bankTop(t, back = 'banco') { return `<div class="bktop"><button data-pa="${back === 'home' ? 'home' : 'bk'}" data-k="inicio">‹</button><b>${t}</b><span class="bklogo">🏦</span></div>`; }
function banco() {
  const s = C.s, k = st.bk || 'inicio';
  if (k === 'pix') return bankPix();
  if (k === 'cartao') return bankCard();
  if (k === 'emprestimo') return bankLoan();
  if (k === 'extrato') return bankStatement();
  const c = G.card(s);
  return `${bankTop('Banco Central', 'home')}
    <div class="bkhero"><small>Olá, ${esc(s.name)} 👋</small><span>Saldo em conta</span><b class="bklive" data-bk="cash">${money(s.cash)}</b><small>Patrimônio total: ${money(G.netWorth(s, C.mk))}</small></div>
    <div class="bkacts">${[['pix', '💸', 'Pix'], ['cartao', '💳', 'Cartão'], ['emprestimo', '🏛️', 'Empréstimo'], ['extrato', '📜', 'Extrato']].map(([k2, i, t]) => `<button data-pa="bk" data-k="${k2}"><span>${i}</span>${t}</button>`).join('')}</div>
    <div class="bkcard" data-pa="bk" data-k="cartao"><div class="bkcc">${bigCard(s.name, c, s.cardMax)}</div>
      <div class="bkrow"><span>Fatura atual</span><b>${money(G.ccCurrent(s))}</b></div><div class="bkrow"><span>Limite disponível</span><b>${money(G.ccAvail(s))}</b></div></div>
    ${s.debt > 0.5 ? `<div class="bkwarn" data-pa="bk" data-k="emprestimo">🏛️ Empréstimo: você deve <b>${money(s.debt)}</b> · juros de ${(LOAN_RATE * 100).toFixed(2)}%/dia ›</div>` : ''}
    ${s.rot >= 0.5 ? `<div class="bkwarn" data-pa="bk" data-k="cartao">🔁 Rotativo do cartão: <b>${money(s.rot)}</b> (fatura que ficou sem pagar) ›</div>` : ''}
    <small class="bkfoot">O Banco Central é o banco oficial do jogo: é ele que libera os cartões. Bancos de jogadores ficam na Loja de Apps. 😉</small>`;
}
function bankCard() {
  const s = C.s, c = G.card(s), cc = s.cc || { fatura: 0, parcels: [] };
  if (G.level(s) < UNLOCKS.credito) return `${bankTop('Cartão')}<div class="pempty">🔒<p>O cartão de crédito libera no nível ${UNLOCKS.credito}.</p></div>`;
  return `${bankTop('Cartão de crédito')}
    <div class="bkcc big">${bigCard(s.name, c, s.cardMax)}</div>
    <div class="bkbox"><div class="bkrow"><span>Limite total</span><b>${money(c.limit)}</b></div><div class="bkrow"><span>Disponível</span><b class="up">${money(G.ccAvail(s))}</b></div><div class="bkrow"><span>Cashback</span><b>${Math.round(c.cashback * 100)}%</b></div></div>
    <div class="bkbox"><div class="bkrow"><b>🧾 Fatura atual</b><b>${money(G.ccCurrent(s))}</b></div>
      ${cc.parcels.length ? cc.parcels.map((p) => `<div class="bkrow small"><span>Parcela ${p.n - p.left + 1}/${p.n}</span><span>${money(p.amt)}</span></div>`).join('') : '<div class="bkrow small"><span>Sem compras parceladas</span></div>'}
      <div class="bkrow small"><span>Total no cartão (com parcelas futuras)</span><span>${money(G.ccOwed(s))}</span></div>
      <small class="muted">A fatura fecha a cada 30 min e é paga sozinha com seu saldo. Se faltar, vai para o rotativo (com juros).</small>
      <div class="bkbtns"><button class="pbtn" data-pa="bkfat" data-all="0" ${G.ccCurrent(s) > 0 ? '' : 'disabled'}>Pagar fatura</button><button class="pbtn ghost" data-pa="bkfat" data-all="1" ${G.ccOwed(s) > 0 ? '' : 'disabled'}>Quitar tudo</button></div></div>
    ${rotBox(s)}
`;
}
// histórico explicando de onde veio cada dívida
const WHY = { rot: '🧾', forced: '⚠️', loan: '🏛️' };
function whyList(s, kinds) {
  const list = (s.debtLog || []).filter((x) => kinds.includes(x.kind)).slice(0, 6);
  return list.length ? `<div class="whylist"><small class="muted">Por que você deve:</small>${list.map((x) => `<div class="whyrow"><span>${WHY[x.kind]}</span><div><b>${esc(x.why)}</b><small>${ago(x.t)} · entrou ${money(x.amount)} na dívida</small></div></div>`).join('')}</div>` : '';
}
function rotBox(s) {
  if (!(s.rot >= 0.5)) return '';
  return `<div class="bkbox rot"><div class="bkrow"><b>🔁 Rotativo (dívida do cartão)</b><b class="down">${money(s.rot)}</b></div>
    <small class="muted">É o que ficou sem pagar quando a fatura fechou (ou uma despesa obrigatória sem saldo na conta). Cresce ${(LOAN_RATE * 100).toFixed(2)}% ao dia, cerca de ${money(s.rot * LOAN_RATE)} por dia agora, e ocupa o limite do seu cartão.</small>
    ${whyList(s, ['rot', 'forced'])}
    <label class="bkin" style="margin:0"><input id="rotamt" type="text" inputmode="decimal" autocomplete="off" data-money placeholder="Valor"><small class="mprev" data-for="rotamt"></small></label>
    <div class="bkbtns"><button class="pbtn" data-pa="rotpay">Pagar</button><button class="pbtn ghost" data-pa="rotpay" data-all="1">Quitar ${money(Math.min(s.rot, s.cash))}</button></div></div>`;
}
function bankLoan() {
  const s = C.s, c = G.card(s), avail = Math.max(0, c.limit - s.debt - (s.rot || 0));
  return `${bankTop('Empréstimo')}
    <div class="bkbox"><div class="bkrow"><span>Você deve</span><b class="${s.debt > 0 ? 'down' : ''}">${money(s.debt)}</b></div><div class="bkrow"><span>Juros</span><b>${(LOAN_RATE * 100).toFixed(2)}% ao dia</b></div><div class="bkrow"><span>Pode pegar até</span><b class="up">${money(avail)}</b></div></div>
    <label class="bkin"><span>Valor (R$)</span><input id="bkamt" type="text" inputmode="decimal" autocomplete="off" data-money placeholder="0"><small class="mprev" data-for="bkamt"></small></label>
    <div class="bkquick">${[0.1, 0.25, 0.5, 1].map((f) => `<button class="pchip" data-pa="bkfill" data-v="${Math.floor(avail * f)}">${f === 1 ? 'Máx' : f * 100 + '%'}</button>`).join('')}</div>
    <div class="bkbtns"><button class="pbtn" data-pa="bkloan" data-k="borrow">Pegar emprestado</button><button class="pbtn ghost" data-pa="bkloan" data-k="repay" ${s.debt > 0 ? '' : 'disabled'}>Pagar dívida</button></div>
    ${s.debt > 0 ? `<button class="pchip wide" data-pa="bkfill" data-v="${Math.ceil(Math.min(s.debt, s.cash))}">Preencher com a dívida toda</button>` : ''}
    ${s.debt > 0.5 ? `<div class="bkbox">${whyList(s, ['loan']) || '<small class="muted">Dívida de empréstimos antigos (antes do histórico existir).</small>'}<small class="muted">Os juros de ${(LOAN_RATE * 100).toFixed(2)}% ao dia somam cerca de ${money(s.debt * LOAN_RATE)} por dia agora.</small></div>` : ''}
    ${s.rot >= 0.5 ? `<div class="bkwarn" data-pa="bk" data-k="cartao">🔁 Você também tem <b>${money(s.rot)}</b> de rotativo do cartão. Veja em Cartão ›</div>` : ''}
    <small class="bkfoot">⚠️ Os juros correm sem parar. Use para crescer mais rápido, mas pague logo!</small>`;
}
function bankPix() {
  const s = C.s;
  if (!online()) return needNet('Pix');
  const fr = s.friends.map((u) => [u, C.friends[u]]).filter(([, p]) => p);
  return `${bankTop('Pix')}
    <div class="bkhero mini"><span>Saldo</span><b>${money(s.cash)}</b></div>
    ${fr.length ? `<div class="bkfr">${fr.map(([u, p]) => `<button class="${st.pixTo === u ? 'on' : ''}" data-pa="bkto" data-u="${u}">${avatarSVG(p.look, { size: 52 })}<b>${esc(p.name)}</b></button>`).join('')}</div>` : '<div class="pempty">👥<p>Adicione amigos pela tag (aba Ranking) para mandar Pix.</p></div>'}
    <label class="bkin"><span>Valor (R$)</span><input id="bkamt" type="text" inputmode="decimal" autocomplete="off" data-money placeholder="0"><small class="mprev" data-for="bkamt"></small></label>
    <label class="bkin"><span>Mensagem (opcional)</span><input id="bkdesc" maxlength="50" placeholder="ex.: Pra ajudar no carro 🚗"></label>
    <button class="pbtn wide" data-pa="bkpix" ${fr.length ? '' : 'disabled'}>💸 Enviar Pix</button>
    <small class="bkfoot">O Pix cai na hora e não tem como desfazer.</small>`;
}
function bankStatement() {
  const log = C.s.pixLog || [];
  return `${bankTop('Extrato')}
    ${log.length ? `<div class="bkbox">${log.map((x) => `<div class="bkst"><span>${x.dir === 'in' ? '⬇️' : '⬆️'}</span><div><b>Pix ${x.dir === 'in' ? 'de' : 'para'} ${esc(x.name)}</b><small>${ago(x.t)}${x.desc ? ` · “${esc(x.desc)}”` : ''}</small></div><b class="${x.dir === 'in' ? 'up' : 'down'}">${x.dir === 'in' ? '+' : '-'}${money(x.amount)}</b></div>`).join('')}</div>` : '<div class="pempty">📜<p>Nenhuma movimentação de Pix ainda.</p></div>'}`;
}
const APP_ICONS = { fintech: ['🏦', '💳', '💰', '🪙', '📈', '🔐'], alimentos: ['🍔', '🍕', '🥗', '☕', '🍣', '🍩'], moda: ['👗', '👠', '🧥', '🕶️', '👜', '🧢'], tech: ['📱', '💻', '🎧', '🎮', '⌚', '🛰️'], farma: ['💊', '🩺', '🌿', '➕', '🧪', '💉'] };
const appsList = () => Object.values(C.apps || {}).filter((a) => a && a.name);
const installed = () => { const mine = C.uid ? appsList().filter((a) => a.owner === C.uid) : []; const ins = (C.s.myApps || []).map((id) => (C.apps || {})[id]).filter(Boolean); return [...new Map([...mine, ...ins].map((a) => [a.id, a])).values()]; };
const appTile = (a, big) => `<span class="atile ${big ? 'big' : ''}" style="background:${a.color || '#8f6bff'}">${a.icon || '📱'}</span>`;
function loadApps(then) { if (!online() || !C.refreshApps) return; C.refreshApps().then(() => { if (C.appsVer !== st.appsVer) { st.appsVer = C.appsVer; if (el && then()) draw(); } }); }
function readDraft() { if (!st.draft) return; const n = $('#apname'), dd = $('#apdesc'); if (n) st.draft.name = n.value; if (dd) st.draft.desc = dd.value; }
function readNt() { if (!st.nt) return; const n = $('#ntname'), l = $('#ntlimit'), r = $('#ntrate'); if (n) st.nt.name = n.value; if (l) st.nt.limit = parseFloat(l.value) || 0; if (r) st.nt.rate = parseFloat(r.value) || 0; }
function readNp() { if (!st.np) return; const n = $('#npname'), dd = $('#npdesc'), p = $('#npprice'); if (n) st.np.name = n.value; if (dd) st.np.desc = dd.value; if (p) st.np.price = parseFloat(p.value) || 0; }
function loja() {
  if (!online()) return needNet('Loja de Apps');
  loadApps(() => app === 'loja');
  const list = appsList().sort((x, y) => (y.products || []).length - (x.products || []).length);
  const myComps = C.myAppComps ? C.myAppComps() : [];
  const own = myComps.map((c) => { const a = (C.apps || {})[C.appIdOf(c)]; return `<div class="lrow2">${a ? appTile(a) : `<span class="atile" style="background:#ddd">${SEGMENT[c.seg].icon}</span>`}<div class="grow"><b>${esc(a ? a.name : c.name)}</b><small>${a ? `${c.seg === 'fintech' ? `🏦 caixa ${money(G.bankOf(c).capital)}` : `${(a.products || []).length} produto(s)`} · ${esc(SEGMENT[c.seg].name)}` : `${esc(SEGMENT[c.seg].name)} · ainda sem app`}</small></div>${a ? `<button class="pchip" data-pa="panel" data-c="${c.id}">⚙️ Painel</button>` : `<button class="pbtn sm" data-pa="appedit" data-c="${c.id}">＋ Criar app</button>`}</div>`; }).join('');
  const ins = new Set(C.s.myApps || []);
  return `${bar('Loja de Apps')}
    ${myComps.length ? `<div class="lsec"><b>🏢 Suas empresas</b>${own}</div>` : ''}
    <div class="lsec"><b>📲 Apps dos jogadores</b>${list.length ? list.map((a) => `<div class="lrow2" data-pa="openapp" data-id="${a.id}">${appTile(a)}<div class="grow"><b>${esc(a.name)}</b><small>de ${a.owner === C.uid ? 'você' : esc(a.ownerName || '?')} · ${a.seg === 'fintech' ? `🏦 banco · ${a.rate || 0}%/dia` : `${(a.products || []).length} produto(s)`}</small><small class="muted">${esc((a.desc || '').slice(0, 60))}</small></div>${a.owner === C.uid ? '<span class="pchip">seu</span>' : ins.has(a.id) ? '<span class="pchip">✓ instalado</span>' : `<button class="pchip get" data-pa="install" data-id="${a.id}">Obter</button>`}</div>`).join('') : '<div class="pempty small">📲<p>Nenhum app ainda. Empresas de Alimentos, Moda, Tecnologia e Farmacêutica podem criar o seu!</p></div>'}</div>
    ${!myComps.length ? '<small class="bkfoot">💡 Tem uma empresa de Alimentos, Moda, Tecnologia ou Farmacêutica? Ela pode ter um app aqui e vender para todos os jogadores.</small>' : ''}`;
}
// vitrine de um app
function appv() {
  const a = (C.apps || {})[st.appId];
  if (a && a.seg === 'fintech') return bankView(a);
  if (!a) return `${bar('App', 'loja')}<div class="pempty">📲<p>App não encontrado (pode ter sido removido).</p></div>`;
  const mine = a.owner === C.uid;
  const prods = a.products || [];
  return `<div class="apphead" style="background:${a.color || '#8f6bff'}"><button data-pa="go" data-a="home">‹</button>${appTile(a, true)}<div><b>${esc(a.name)}</b><small>de ${mine ? 'você' : esc(a.ownerName || '?')}</small></div>${mine ? `<button class="pchip" data-pa="panel" data-c="${a.comp}">⚙️</button>` : ''}</div>
    ${a.desc ? `<p class="appdesc">${esc(a.desc)}</p>` : ''}
    <div class="aprods">${prods.length ? prods.map((p) => { const sz = G.appSize(a.seg, p.kind, p.size); return `<div class="aprod"><span class="aico">${p.icon}</span><div class="grow"><b>${esc(p.name)}</b>${p.desc ? `<small>${esc(p.desc)}</small>` : ''}<small class="aeff">${G.appEffectText(sz)}</small></div><button class="pbtn sm" data-pa="buyapp" data-id="${a.id}" data-p="${p.id}">${money(Math.max(sz ? sz.cost : 0, p.price))}</button></div>`; }).join('') : `<div class="pempty small">📦<p>${mine ? 'Seu app ainda não tem produtos. Toque em ⚙️ para cadastrar!' : 'Esse app ainda não tem produtos.'}</p></div>`}</div>
    <small class="bkfoot">💳 Pago com o saldo do Banco Central (${money(C.s.cash)}).</small>`;
}
// criar / editar app (dono)
function appedit() {
  const c = (C.s.companies || []).find((x) => x.id === st.comp); if (!c) return `${bar('App', 'loja')}<div class="pempty">🏢<p>Empresa não encontrada.</p></div>`;
  const a = (C.apps || {})[C.appIdOf(c)] || {};
  const d = st.draft || (st.draft = { name: a.name || c.name, desc: a.desc || '', icon: a.icon || APP_ICONS[c.seg][0], color: a.color || APP_COLORS[5] });
  return `${bar(a.name ? 'Editar app' : 'Criar app', a.name ? 'panel' : 'loja')}
    <div class="apreview">${appTile(d, true)}<b>${esc(d.name || 'Seu app')}</b></div>
    <label class="bkin"><span>Nome do app</span><input id="apname" maxlength="20" value="${esc(d.name)}"></label>
    <label class="bkin"><span>Descrição (o que você vende)</span><input id="apdesc" maxlength="80" value="${esc(d.desc)}" placeholder="ex.: Os melhores lanches da cidade!"></label>
    <div class="bkin"><span>Ícone</span><div class="apick">${APP_ICONS[c.seg].map((i) => `<button class="${d.icon === i ? 'on' : ''}" data-pa="draft" data-k="icon" data-v="${i}">${i}</button>`).join('')}</div></div>
    <div class="bkin"><span>Cor</span><div class="apick">${APP_COLORS.map((co) => `<button class="col ${d.color === co ? 'on' : ''}" style="background:${co}" data-pa="draft" data-k="color" data-v="${co}"></button>`).join('')}</div></div>
    <button class="pbtn wide" data-pa="appsave" data-c="${c.id}">${a.name ? '💾 Salvar' : '🚀 Publicar na Loja'}</button>
    ${a.name ? `<button class="pchip wide danger" data-pa="appdel" data-c="${c.id}">🗑️ Tirar o app da Loja</button>` : '<small class="bkfoot">Depois de publicar, cadastre os produtos no Painel. Todos os jogadores vão ver seu app na Loja.</small>'}`;
}
// painel do dono: produtos e preços
function panel() {
  const c = (C.s.companies || []).find((x) => x.id === st.comp); if (!c) return `${bar('Painel', 'loja')}<div class="pempty">🏢<p>Empresa não encontrada.</p></div>`;
  if (c.seg === 'fintech' && (C.apps || {})[C.appIdOf(c)]) return bankPanel(c);
  const a = (C.apps || {})[C.appIdOf(c)]; if (!a) { st.draft = null; return appedit(); }
  const prods = a.products || [];
  return `${bar('Painel do app', 'loja', `<button class="pchip" data-pa="appedit" data-c="${c.id}">✏️</button>`)}
    <div class="apreview row">${appTile(a, true)}<div><b>${esc(a.name)}</b><small>${prods.length}/${APP_MAX_PRODUCTS} produtos · ${C.s.stats.appSales || 0} venda(s)</small></div></div>
    <div class="lsec"><b>📦 Produtos</b>${prods.length ? prods.map((p) => { const sz = G.appSize(a.seg, p.kind, p.size); return `<div class="pprod"><span class="aico">${p.icon}</span><div class="grow"><b>${esc(p.name)}</b><small>${G.appEffectText(sz)}</small><small class="muted">Custo ${money(sz ? sz.cost : 0)} · lucro por venda <b class="up">${money(Math.max(0, p.price - (sz ? sz.cost : 0)))}</b></small></div><div class="ppbox"><input type="number" inputmode="numeric" min="${sz ? sz.cost : 1}" value="${p.price}" id="pp_${p.id}"><button class="pchip" data-pa="setpp" data-c="${c.id}" data-p="${p.id}">💲</button><button class="pchip danger" data-pa="rmpp" data-c="${c.id}" data-p="${p.id}">🗑️</button></div></div>`; }).join('') : '<div class="pempty small">📦<p>Nenhum produto ainda.</p></div>'}</div>
    ${prods.length < APP_MAX_PRODUCTS ? `<button class="pbtn wide" data-pa="newprod" data-c="${c.id}">＋ Novo produto</button>` : ''}
    <small class="bkfoot">Você define o preço (nunca abaixo do custo de produção). A cada venda o lucro cai na sua conta pelo Pix.</small>`;
}
// ----- banco de jogador: vitrine para clientes -----
function bankView(a) {
  const mine = a.owner === C.uid;
  const d = (C.s.bankDebts || {})[a.id];
  const asked = Date.now() - ((C.s.loanAsk || {})[a.id] || 0) < 10 * 60_000;
  return `<div class="apphead" style="background:${a.color || '#2a6bff'}"><button data-pa="go" data-a="home">‹</button>${appTile(a, true)}<div><b>${esc(a.name)}</b><small>banco de ${mine ? 'você' : esc(a.ownerName || '?')}</small></div>${mine ? `<button class="pchip" data-pa="panel" data-c="${a.comp}">⚙️</button>` : ''}</div>
    ${a.desc ? `<p class="appdesc">${esc(a.desc)}</p>` : ''}
    <div class="bkbox" style="margin-top:12px"><div class="bkrow"><span>Juros</span><b>${a.rate || 0}% ao dia</b></div><div class="bkrow"><span>Empresta até</span><b>${money(a.maxLoan || 0)} por pedido</b></div><div class="bkrow"><span>Dinheiro disponível</span><b class="up">${money(a.avail || 0)}</b></div></div>
    ${d ? `<div class="bkbox"><div class="bkrow"><b>Sua dívida aqui</b><b class="down">${money(d.owed)}</b></div><small class="muted">30% da sua renda vai pagando sozinho. Você também pode adiantar:</small>
      <label class="bkin" style="margin:0"><input id="lpamt" type="text" inputmode="decimal" autocomplete="off" data-money placeholder="Valor"><small class="mprev" data-for="lpamt"></small></label><div class="bkbtns"><button class="pbtn" data-pa="lpay" data-id="${a.id}">Pagar</button><button class="pbtn ghost" data-pa="lpayall" data-id="${a.id}" data-v="${Math.ceil(Math.min(d.owed, C.s.cash))}">Quitar ${money(Math.min(d.owed, C.s.cash))}</button></div></div>` : ''}
    ${Object.entries(C.s.extCards || {}).filter(([, k]) => k.bank === a.id).map(([id, k]) => `<div class="bkbox"><div class="bkcc"><div class="ccard pcc" style="background:linear-gradient(135deg, ${k.color || '#2a6bff'}, #111)"><div class="cc-top"><span class="cc-bank">${esc(k.bankName)}</span><span class="cc-tier">${esc(k.name)}</span></div><div class="chip"></div><div class="cc-num">•••• •••• •••• ${String(id.length * 977).slice(-4)}</div><div class="cc-bottom"><span>${esc(C.s.name.toUpperCase())}</span><span>💳</span></div></div></div>
      <div class="bkrow"><span>Limite</span><b>${money(k.limit)}</b></div><div class="bkrow"><span>Disponível</span><b class="up">${money(G.extAvail(C.s, id))}</b></div><div class="bkrow"><span>Fatura aberta</span><b>${money(k.used)}</b></div>
      <small class="muted">A fatura fecha a cada 30 min e é paga sozinha. O que faltar vira dívida com ${k.rate}%/dia de juros. Use este cartão em "Pagar com" nas compras.</small>
      <button class="pbtn" data-pa="extpay" data-id="${id}" ${k.used >= 1 ? '' : 'disabled'}>Pagar fatura agora</button></div>`).join('')}
    ${(a.cards || []).length && !mine ? `<small class="bkfoot">💳 Este banco tem cartões: ${(a.cards || []).map((t) => esc(t.name)).join(', ')}. O dono libera para os clientes que escolher.</small>` : ''}
    ${mine ? '<small class="bkfoot">Esse é o seu banco. Gerencie no ⚙️ Painel.</small>' : asked ? '<div class="bkwarn">⏳ Pedido enviado! O dono do banco precisa aprovar (ou o banco aprova sozinho, se estiver no automático).</div>'
      : `<div class="bkbox"><b>Pedir empréstimo</b><label class="bkin" style="margin:0"><input id="lramt" type="text" inputmode="decimal" autocomplete="off" data-money placeholder="Valor (até ${money(Math.min(a.maxLoan || 0, a.avail || 0))})"><small class="mprev" data-for="lramt"></small></label><button class="pbtn" data-pa="lreq" data-id="${a.id}">🏦 Pedir empréstimo</button><small class="muted">Os juros correm a cada minuto do jogo e 30% da sua renda vai pagando sozinho até quitar. Dívida alta pesa no seu patrimônio!</small></div>`}`;
}
// ----- cartões do banco (painel do dono) -----
function bankCardsSection(c, a) {
  const b = G.bankOf(c), tiers = a.cards || [], issued = Object.entries(b.cards || {});
  const fr = (C.s.friends || []).map((u) => [u, C.friends[u]]).filter(([, p]) => p);
  const nt = st.nt || (st.nt = { name: '', color: APP_COLORS[6], limit: 50000, rate: b.rate });
  return `<div class="lsec"><b>💳 Cartões do banco</b>
    ${tiers.length ? tiers.map((t) => `<div class="lrow2"><span class="mcard" style="background:${t.color}">${esc(t.name.slice(0, 10))}</span><div class="grow"><b>${esc(t.name)}</b><small>limite ${money(t.limit)} · ${t.rate}%/dia</small></div><button class="pchip danger" data-pa="cardtrm" data-c="${c.id}" data-t="${t.id}">🗑️</button></div>`).join('') : '<small class="muted">Crie níveis de cartão (ex.: Básico, Gold, Black) e libere para quem você quiser.</small>'}
    ${tiers.length < 5 ? `<details class="newtier"><summary>＋ Criar nível de cartão</summary>
      <label class="bkin" style="margin:0"><span>Nome</span><input id="ntname" maxlength="16" value="${esc(nt.name)}" placeholder="ex.: ${esc(c.name)} Gold"></label>
      <div class="bkin" style="margin:0"><span>Cor</span><div class="apick">${APP_COLORS.map((co) => `<button class="col ${nt.color === co ? 'on' : ''}" style="background:${co}" data-pa="ntc" data-v="${co}"></button>`).join('')}</div></div>
      <label class="bkin" style="margin:0"><span>Limite (R$)</span><input id="ntlimit" type="number" inputmode="numeric" min="1" value="${nt.limit}"></label>
      <label class="bkin" style="margin:0"><span>Juros se a fatura não for paga (% ao dia)</span><input id="ntrate" type="number" step="0.01" min="${G.PBANK.minRate}" max="${G.PBANK.maxRate}" value="${nt.rate}"></label>
      <button class="pbtn" data-pa="ntsave" data-c="${c.id}">💳 Criar nível</button></details>` : ''}
    ${tiers.length ? `<div class="issue"><b>Liberar cartão para:</b>
      ${fr.length ? `<div class="bkfr">${fr.map(([u, p]) => `<button class="${st.cardTo === u ? 'on' : ''}" data-pa="cardto" data-u="${u}">${avatarSVG(p.look, { size: 46 })}<b>${esc(p.name)}</b></button>`).join('')}</div>
      <div class="apick wide">${tiers.map((t) => `<button class="${st.cardTier === t.id ? 'on' : ''}" data-pa="cardtier" data-t="${t.id}">${esc(t.name)}</button>`).join('')}</div>
      <button class="pbtn" data-pa="cardissue" data-c="${c.id}">✅ Liberar cartão</button>` : '<small class="muted">Adicione amigos pela tag para liberar cartões.</small>'}</div>` : ''}
    ${issued.length ? `<b style="margin-top:6px">Cartões liberados</b>${issued.map(([k, x]) => `<div class="lrow2"><span class="atile" style="background:#e8f0ff">💳</span><div class="grow"><b>${esc(x.holderName)}</b><small>${esc(x.name)} · limite ${money(x.limit)}</small></div><button class="pchip danger" data-pa="cardcancel" data-c="${c.id}" data-k="${k}">Cancelar</button></div>`).join('')}` : ''}
    <small class="muted">O que o cliente gasta no cartão sai do caixa do banco e volta quando ele paga a fatura (a cada 30 min). Se não pagar, vira dívida com os juros do cartão.</small></div>`;
}
// ----- banco de jogador: painel do dono -----
function bankPanel(c) {
  const a = (C.apps || {})[C.appIdOf(c)];
  const b = G.bankOf(c);
  const reqs = Object.entries(C.loanReqs || {}).filter(([, r]) => r.bank === a.id);
  const lent = Object.entries(b.lent || {});
  return `${bar('Painel do banco', 'loja', `<button class="pchip" data-pa="appedit" data-c="${c.id}">✏️</button>`)}
    <div class="apreview row">${appTile(a, true)}<div><b>${esc(a.name)}</b><small>${lent.length} cliente(s) · emprestado ${money(G.bankLentTotal(c))}</small></div></div>
    <div class="lsec"><b>📥 Pedidos de empréstimo</b>${reqs.length ? reqs.map(([id, r]) => `<div class="lrow2"><span class="atile" style="background:#e8f0ff">🙋</span><div class="grow"><b>${esc(r.fromName)}</b><small>quer ${money(r.amount)}</small></div><button class="pchip get" data-pa="lok" data-id="${id}">Aprovar</button><button class="pchip danger" data-pa="lno" data-id="${id}">Recusar</button></div>`).join('') : '<small class="muted">Nenhum pedido agora.</small>'}</div>
    <div class="bkbox"><div class="bkrow"><b>💰 Caixa do banco</b><b class="up">${money(b.capital)}</b></div><small class="muted">É o dinheiro que o banco pode emprestar. Invista do seu saldo (${money(C.s.cash)}) ou retire o que não está emprestado.</small>
      <label class="bkin" style="margin:0"><input id="bcamt" type="text" inputmode="decimal" autocomplete="off" data-money placeholder="Valor"><small class="mprev" data-for="bcamt"></small></label><div class="bkbtns"><button class="pbtn" data-pa="bkdep" data-c="${c.id}">Investir</button><button class="pbtn ghost" data-pa="bkwd" data-c="${c.id}">Retirar</button></div></div>
    <div class="bkbox"><b>📋 Condições</b>
      <label class="bkin" style="margin:0"><span>Juros (% ao dia · de ${G.PBANK.minRate} a ${G.PBANK.maxRate})</span><input id="bcrate" type="number" step="0.01" min="${G.PBANK.minRate}" max="${G.PBANK.maxRate}" value="${b.rate}"></label>
      <label class="bkin" style="margin:0"><span>Máximo por pedido (R$)</span><input id="bcmax" type="number" inputmode="numeric" min="1" value="${b.maxLoan}"></label>
      <button class="pbtn" data-pa="bkcond" data-c="${c.id}">Salvar condições</button>
      <button class="pchip wide ${b.auto ? 'get' : ''}" style="margin:0" data-pa="bkauto" data-c="${c.id}">${b.auto ? '✅ Aprovação automática LIGADA' : '⬜ Aprovação automática desligada'}</button>
      <small class="muted">Com o automático ligado, pedidos dentro do limite são aprovados sozinhos (enquanto você estiver com o jogo aberto). O Banco Central cobra ${(0.12).toFixed(2)}%/dia, para comparar.</small></div>
    <div class="lsec"><b>👥 Clientes devendo</b>${lent.length ? lent.map(([uid, x]) => `<div class="pprod"><span class="aico">👤</span><div class="grow"><b>${esc(x.name)}</b><small>Deve <b class="down">${money((x.owed || 0) + (x.card || 0))}</b>${x.card >= 1 ? ` (cartão ${money(x.card)})` : ''} · ${x.rate}%/dia</small></div><div class="ppbox"><input type="number" inputmode="numeric" min="0" placeholder="novo valor" id="ld_${uid}"><button class="pchip" data-pa="ldeal" data-c="${c.id}" data-u="${uid}">🤝 Acordo</button><button class="pchip danger" data-pa="lforgive" data-c="${c.id}" data-u="${uid}">Perdoar</button></div></div>`).join('') : '<small class="muted">Ninguém deve ao seu banco.</small>'}</div>
    ${bankCardsSection(c, a)}
    <small class="bkfoot">O dinheiro que os clientes pagam volta para o caixa do banco, com os juros. "Acordo" troca a dívida por um valor menor para o cliente limpar o nome; "Perdoar" zera.</small>`;
}
function newprod() {
  const c = (C.s.companies || []).find((x) => x.id === st.comp); if (!c) return panel();
  const kinds = APP_KINDS[c.seg];
  const d = st.np || (st.np = { kind: kinds[0].id, size: 0, icon: kinds[0].icons[0], name: '', desc: '' });
  const k = kinds.find((x) => x.id === d.kind) || kinds[0];
  const sz = k.sizes[d.size] || k.sizes[0];
  return `${bar('Novo produto', 'panel')}
    ${kinds.length > 1 ? `<div class="bkin"><span>Tipo</span><div class="apick wide">${kinds.map((x) => `<button class="${x.id === d.kind ? 'on' : ''}" data-pa="np" data-k="kind" data-v="${x.id}">${x.icons[0]} ${x.name}</button>`).join('')}</div></div>` : ''}
    <div class="bkin"><span>Versão (define o efeito e o custo)</span><div class="apick col">${k.sizes.map((x, i) => `<button class="${i === +d.size ? 'on' : ''}" data-pa="np" data-k="size" data-v="${i}"><b>${x.n}</b><small>${G.appEffectText(x)} · custo ${money(x.cost)}</small></button>`).join('')}</div></div>
    <div class="bkin"><span>Imagem</span><div class="apick">${k.icons.map((i) => `<button class="${d.icon === i ? 'on' : ''}" data-pa="np" data-k="icon" data-v="${i}">${i}</button>`).join('')}</div></div>
    <label class="bkin"><span>Nome do produto</span><input id="npname" maxlength="24" value="${esc(d.name)}" placeholder="ex.: X-Tudo da Casa"></label>
    <label class="bkin"><span>Descrição (opcional)</span><input id="npdesc" maxlength="60" value="${esc(d.desc)}" placeholder="ex.: Pão, 2 carnes e muito queijo"></label>
    <label class="bkin"><span>Preço de venda (mínimo ${money(sz.cost)})</span><input id="npprice" type="number" inputmode="numeric" min="${sz.cost}" value="${d.price || sz.cost * 2}"></label>
    <button class="pbtn wide" data-pa="npsave" data-c="${c.id}">✅ Cadastrar produto</button>`;
}


// ---------- fotos ----------
function places() {
  const s = C.s, out = [];
  const trip = s.trip ? TRIPS.find((x) => x.id === s.trip.id) : null;
  if (trip) out.push({ k: 'trip', id: trip.id, icon: trip.icon, name: trip.name, duo: s.trip.partner });
  const h = G.homeOf(s);
  if (!trip) out.push({ k: 'casa', id: 'casa', icon: h ? h.icon : '🏚️', name: h ? h.name : 'Em casa', duo: true });
  const veh = [...GOODS.veiculos, ...GOODS.ceumar].filter((g) => s.goods[g.id]).sort((a, b) => b.cost - a.cost)[0];
  if (veh && !trip) out.push({ k: 'veic', id: veh.id, icon: veh.icon, name: veh.name, hue: veh.hue, duo: true });
  out.push({ k: 'selfie', id: 'selfie', icon: '🤳', name: 'Selfie', duo: !s.trip || s.trip.partner });
  return out;
}
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const hash = (t) => [...String(t)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export function photoHTML(p, big = false) {
  if (!p) return '';
  const hue = hash(p.id) % 360;
  const sz = big ? 150 : 104;
  return `<div class="pho ${p.k} f-${p.f || 'n'}" style="--h:${hue}">
    ${p.k !== 'selfie' ? `<span class="phl" ${p.k === 'veic' && p.hue ? `style="filter:hue-rotate(${p.hue}deg)"` : ''}>${p.icon}</span>` : ''}
    <div class="phc ${p.plook ? 'duo' : ''}">${avatarSVG(p.look, { size: sz })}${p.plook ? avatarSVG(p.plook, { size: sz * 0.88 }) : ''}</div>
    <span class="phtag">📍 ${esc(p.name)}</span></div>`;
}
function camera() {
  const s = C.s, list = places(), cam = st.cam;
  const pl = list.find((x) => x.id === cam.place) || list[0];
  cam.place = pl.id;
  const canDuo = s.love && pl.duo;
  const shot = { k: pl.k, id: pl.id, icon: pl.icon, name: pl.name, hue: pl.hue, f: cam.f, look: s.look, plook: canDuo && cam.duo ? s.love.partner.look : null };
  st.preview = shot;
  return `${bar('Câmera')}<div class="vf">${photoHTML(shot, true)}<div class="flash"></div></div>
    <div class="camrow">${list.map((x) => `<button class="${x.id === pl.id ? 'on' : ''}" data-pa="cam" data-k="place" data-v="${x.id}">${x.icon} ${esc(x.name.split(' (')[0])}</button>`).join('')}</div>
    ${canDuo ? `<div class="camrow">${[[0, '🙋 Só eu'], [1, `💞 Com ${esc(s.love.partner.name)}`]].map(([v, t]) => `<button class="${+cam.duo === v ? 'on' : ''}" data-pa="cam" data-k="duo" data-v="${v}">${t}</button>`).join('')}</div>` : ''}
    <div class="camrow">${FILTERS.map(([v, t]) => `<button class="${cam.f === v ? 'on' : ''}" data-pa="cam" data-k="f" data-v="${v}">${t}</button>`).join('')}</div>
    ${s.trip ? '' : '<small class="phint">💡 Viaje para tirar fotos em pontos turísticos!</small>'}
    <button class="shutter" data-pa="shoot" aria-label="Tirar foto"></button>`;
}
function galeria() {
  const ph = C.s.photos || [];
  return `${bar('Galeria', 'home', `<small>${ph.length}/${MAX_PHOTOS}</small>`)}${ph.length ? `<div class="pgrid">${ph.map((p) => `<button class="gth" data-pa="photo" data-t="${p.t}">${photoHTML(p)}</button>`).join('')}</div>` : '<div class="pempty">🖼️<p>Nenhuma foto ainda. Abra a 📷 Câmera!</p></div>'}`;
}
function photoView(t) {
  const p = (C.s.photos || []).find((x) => x.t === t);
  if (!p) return;
  st.sel = p;
  $('.pscreen').innerHTML = `${bar('Foto', 'galeria')}<div class="vf">${photoHTML(p, true)}</div><small class="phint">${new Date(p.t).toLocaleString('pt-BR')}</small>
    <div class="pbtns"><button class="btn" data-pa="go" data-a="post" data-use="1">✨ Postar no Instantâneo</button><button class="btn ghost" data-pa="sendphoto">💬 Enviar no Vapo-Vapo</button><button class="btn red sm" data-pa="delphoto">🗑️ Apagar</button></div>`;
}

// ---------- Vapo-Vapo (mensagens) ----------
function papo() {
  if (!online()) return needNet('Vapo-Vapo');
  const friends = C.s.friends || [];
  const g = st.geral;
  const geralRow = `<button class="chrow geral" data-pa="go" data-a="chat" data-uid="geral"><span class="fav gico">🌎</span>
      <div class="grow"><b>Geral <span class="gtag">todos os jogadores</span></b><small>${g ? `${g.from === C.uid ? 'Você' : esc(g.name || 'Jogador')}: ${esc(g.text || '📷 Foto')}` : 'Converse com todo mundo do jogo'}</small></div>
      <div class="cmeta">${g ? `<small>${ago(g.t)}</small>` : ''}${geralUnread() ? '<i class="udot"></i>' : ''}</div></button>`;
  if (!friends.length) return `${bar(st.share ? 'Enviar foto para…' : 'Vapo-Vapo')}<div class="clist">${geralRow}</div><div class="pempty sm">💬<p>Adicione amigos pela tag no 🏆 Perfil para conversar no privado.</p></div>`;
  const byUid = Object.fromEntries(st.chats.map((c) => [other(c), c]));
  const rows = friends.map((uid) => ({ uid, c: byUid[uid] })).sort((a, b) => ((b.c && b.c.last && b.c.last.t) || 0) - ((a.c && a.c.last && a.c.last.t) || 0));
  return `${bar(st.share ? 'Enviar foto para…' : 'Vapo-Vapo')}<div class="clist">${geralRow}${rows.map(({ uid, c }) => {
    const p = C.friends[uid];
    const on = p && Date.now() - p.updated < 11 * 60_000;
    return `<button class="chrow" data-pa="go" data-a="chat" data-uid="${uid}"><span class="fav ${on ? 'on' : ''}">${p && p.look ? avatarSVG(p.look, { size: 70 }) : '👤'}</span>
      <div class="grow"><b>${esc(p ? p.name : 'Carregando…')}</b><small>${c && c.last ? `${c.last.from === C.uid ? 'Você: ' : ''}${esc(c.last.text)}` : 'Toque para conversar'}</small></div>
      <div class="cmeta">${c && c.last ? `<small>${ago(c.last.t)}</small>` : ''}${c && isUnread(c) ? '<i class="udot"></i>' : ''}</div></button>`;
  }).join('')}</div>`;
}
function openChat(uid) {
  stopMsgs();
  const cid = uid === 'geral' ? 'geral' : Cloud.chatId(C.uid, uid);
  st.chat = { uid, cid }; st.msgs = [];
  const watch = cid === 'geral' ? (cb) => Cloud.watchGeral(80, cb) : (cb) => Cloud.watchMsgs(cid, cb);
  st.offMsgs = watch((list, err) => {
    if (!list) { st.msgs = []; st.err = err; } else { st.msgs = list; st.err = null; }
    seen()[cid] = Date.now(); badge();
    if (el && app === 'chat') { const box = $('.msgs'); if (box) { box.innerHTML = msgsHTML(); box.scrollTop = box.scrollHeight; } }
  });
  seen()[cid] = Date.now(); badge();
  if (st.share) { const p = st.share; st.share = null; send({ photo: p }); }
}
const msgsHTML = () => (st.err ? '<div class="pempty">⚠️<p>Sem acesso às mensagens. Peça para quem cuida do jogo publicar as regras novas do Firebase.</p></div>'
  : st.msgs.length ? st.msgs.map((m, i) => `<div class="msg ${m.from === C.uid ? 'me' : ''}">${st.chat.cid === 'geral' && m.from !== C.uid && (i === 0 || st.msgs[i - 1].from !== m.from) ? `<b class="mname" style="color:hsl(${hash(m.from) % 360} 60% 40%)">${esc(m.name || 'Jogador')}${m.tag ? ` <small>${esc(m.tag)}</small>` : ''}</b>` : ''}${m.photo ? photoHTML(m.photo) : ''}${m.text ? `<p>${esc(m.text)}</p>` : ''}<small>${new Date(m.t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</small></div>`).join('')
    : '<div class="pempty sm">👋<p>Diga oi!</p></div>');
function chat() {
  if (!online() || !st.chat) return needNet('Vapo-Vapo');
  const p = C.friends[st.chat.uid];
  const head = st.chat.cid === 'geral' ? bar('🌎 Geral', 'papo', '<small>todos os jogadores</small>') : bar(esc(p ? p.name : 'Amigo'), 'papo', p && p.look ? `<span class="fav sm">${avatarSVG(p.look, { size: 52 })}</span>` : '');
  return `${head}
    <div class="msgs">${msgsHTML()}</div>
    <div class="compose"><input id="msgin" maxlength="300" placeholder="Mensagem" data-enter="sendmsg" autocomplete="off"><button data-pa="sendmsg">➤</button></div>`;
}
async function send(extra = {}) {
  const inp = $('#msgin');
  const text = extra.photo ? '' : (inp ? inp.value.trim() : '');
  if (!text && !extra.photo) return;
  const { cid, uid } = st.chat;
  const msg = { from: C.uid, text, t: Date.now(), ...extra };
  if (inp) inp.value = '';
  try { if (cid === 'geral') await Cloud.sendGeral({ ...msg, name: C.s.name, tag: C.s.tag || '' }); else await Cloud.sendMsg(cid, [C.uid, uid], msg); A.sfx('tick'); } catch (e) { toast('⚠️ ' + Cloud.errMsg(e), 'err'); if (inp) inp.value = text; }
}

// ---------- Instantâneo (rede social) ----------
function startFeed() {
  if (!online() || st.offFeed) return;
  st.offFeed = Cloud.watchFeed([C.uid, ...(C.s.friends || [])], (list, err) => {
    const feed = list ? list.sort((a, b) => b.created - a.created).slice(0, 60) : null;
    const sig = JSON.stringify(feed) + (err ? 'e' : '');
    if (sig === st.feedSig) return; // nada mudou (ex.: confirmação do servidor de algo que já estava na tela)
    st.feedSig = sig; st.feed = feed; st.feedErr = err;
    if (el && app === 'vitrine') refreshFeed();
    if (el && app === 'pview') refreshPview();
  });
}
// Atualiza o feed sem apagar o que a pessoa está digitando nos comentários
function refreshFeed() {
  const f = $('.feed'); if (!f) return;
  const vals = {};
  f.querySelectorAll('input[data-id]').forEach((i) => { if (i.value) vals[i.dataset.id] = i.value; });
  const a = document.activeElement;
  const focusId = a && f.contains(a) && a.dataset ? a.dataset.id : null;
  const sel = focusId ? [a.selectionStart, a.selectionEnd] : null;
  const scr = $('.pscreen'), top = scr ? scr.scrollTop : 0;
  f.innerHTML = feedHTML();
  for (const [id, v] of Object.entries(vals)) { const i = f.querySelector(`input[data-id="${id}"]`); if (i) i.value = v; }
  if (focusId) { const i = f.querySelector(`input[data-id="${focusId}"]`); if (i) { i.focus({ preventScroll: true }); try { i.setSelectionRange(sel[0], sel[1]); } catch (e) { } } }
  if (scr) scr.scrollTop = top;
}
function vitrine() {
  if (!online()) return needNet('Instantâneo');
  return `${bar('Instantâneo', 'home', '<button class="pnew" data-pa="go" data-a="post">＋</button>')}<div class="feed">${feedHTML()}</div>`;
}
function feedHTML() {
  if (st.feedErr) return '<div class="pempty">⚠️<p>Sem acesso ao Instantâneo. Peça para quem cuida do jogo publicar as regras novas do Firebase.</p></div>';
  if (!st.feed) return '<div class="pempty sm">⏳<p>Carregando…</p></div>';
  if (!st.feed.length) return '<div class="pempty">✨<p>Ninguém postou ainda. Seja o primeiro! Toque em ＋.</p></div>';
  return st.feed.map((p) => {
    const likes = Object.keys(p.likes || {}), liked = !!(p.likes || {})[C.uid];
    const com = p.comments || [];
    return `<div class="post"><div class="phead"><span class="fav sm">${p.look ? avatarSVG(p.look, { size: 52 }) : '👤'}</span><div class="grow"><b>${esc(p.name)}</b><small>${ago(p.created)}</small></div>${p.uid === C.uid ? `<button class="pdel" data-pa="delpost" data-id="${p.id}">🗑️</button>` : ''}</div>
      ${p.photo ? `<div class="ppho" data-pa="like" data-id="${p.id}" data-dbl="1">${photoHTML(p.photo, true)}</div>` : ''}
      ${p.text ? `<p class="ptext ${p.photo ? '' : 'big'}" data-pa="go" data-a="pview" data-id="${p.id}">${esc(p.text)}</p>` : ''}
      <div class="pacts"><button class="${liked ? 'liked' : ''}" data-pa="like" data-id="${p.id}">${liked ? '❤️' : '🤍'} ${likes.length || ''}</button><button data-pa="go" data-a="pview" data-id="${p.id}">💬 ${com.length || ''}</button></div>
      ${likes.length ? `<small class="plikes">Curtido por ${likes.slice(0, 3).map((u) => esc(u === C.uid ? 'você' : nameOf(u))).join(', ')}${likes.length > 3 ? ` e mais ${likes.length - 3}` : ''}</small>` : ''}
      ${com.length > 2 ? `<button class="pall" data-pa="go" data-a="pview" data-id="${p.id}">Ver todos os ${com.length} comentários</button>` : ''}
      <div class="pcoms" data-pa="go" data-a="pview" data-id="${p.id}">${com.slice(-2).map((c) => `<p><b>${esc(c.name)}</b> ${esc(c.text)}</p>`).join('')}</div>
      <div class="compose sm"><input maxlength="150" placeholder="Comentar…" data-enter="comment" data-id="${p.id}" autocomplete="off"><button data-pa="comment" data-id="${p.id}">➤</button></div></div>`;
  }).join('');
}
// Publicação aberta: foto/texto + todos os comentários e campo de comentar fixo embaixo
function pviewBody() {
  const p = (st.feed || []).find((x) => x.id === st.pid);
  if (!p) return st.feed ? '<div class="pempty">🗑️<p>Essa publicação foi apagada.</p></div>' : '<div class="pempty sm">⏳<p>Carregando…</p></div>';
  const likes = Object.keys(p.likes || {}), liked = !!(p.likes || {})[C.uid];
  const com = p.comments || [];
  return `<div class="post open"><div class="phead"><span class="fav sm">${p.look ? avatarSVG(p.look, { size: 52 }) : '👤'}</span><div class="grow"><b>${esc(p.name)}</b><small>${ago(p.created)}</small></div></div>
    ${p.photo ? `<div class="ppho" data-pa="like" data-id="${p.id}" data-dbl="1">${photoHTML(p.photo, true)}</div>` : ''}
    ${p.text ? `<p class="ptext ${p.photo ? '' : 'big'}">${esc(p.text)}</p>` : ''}
    <div class="pacts"><button class="${liked ? 'liked' : ''}" data-pa="like" data-id="${p.id}">${liked ? '❤️' : '🤍'} ${likes.length || ''}</button><span>💬 ${com.length || ''}</span></div>
    ${likes.length ? `<small class="plikes">Curtido por ${likes.map((u) => esc(u === C.uid ? 'você' : nameOf(u))).join(', ')}</small>` : ''}</div>
    <div class="cthread">${com.length ? com.map((c) => `<div class="cmt ${c.uid === C.uid ? 'me' : ''}"><b>${esc(c.name)}</b><p>${esc(c.text)}</p><small>${ago(c.t)}</small></div>`).join('') : '<div class="pempty sm">💬<p>Nenhum comentário ainda. Seja o primeiro!</p></div>'}</div>`;
}
function pview() {
  if (!online()) return needNet('Publicação');
  return `${bar('Publicação', 'vitrine')}<div class="pvbody">${pviewBody()}</div>
    <div class="compose pvcompose"><input maxlength="150" placeholder="Escreva um comentário…" data-enter="comment" data-id="${st.pid}" autocomplete="off"><button data-pa="comment" data-id="${st.pid}">➤</button></div>`;
}
function refreshPview() {
  const b = $('.pvbody'); if (!b) return;
  const scr = $('.pscreen');
  const atEnd = scr && scr.scrollHeight - scr.scrollTop - scr.clientHeight < 60;
  const top = scr ? scr.scrollTop : 0;
  b.innerHTML = pviewBody();
  if (scr) scr.scrollTop = atEnd || st.pvBottom ? scr.scrollHeight : top;
  st.pvBottom = false;
}
function post() {
  if (!online()) return needNet('Nova postagem');
  const p = st.draftPhoto;
  const ph = C.s.photos || [];
  return `${bar('Nova postagem', 'vitrine')}<div class="pnewpost">
    ${p ? `<div class="vf sm">${photoHTML(p, true)}<button class="rmph" data-pa="rmph">✕</button></div>` : ph.length ? `<small class="phint">Escolha uma foto (opcional):</small><div class="pstrip">${ph.map((x) => `<button class="gth" data-pa="pick" data-t="${x.t}">${photoHTML(x)}</button>`).join('')}</div>` : '<small class="phint">📷 Tire fotos na Câmera para postar aqui.</small>'}
    <textarea id="ptext" maxlength="300" rows="3" placeholder="No que você está pensando?" data-count="#pcount"></textarea><small id="pcount" class="cnt">0/300</small>
    <button class="btn full" data-pa="publish">✨ Publicar</button></div>`;
}

// ---------- ações ----------
function onClick(e) {
  const b = e.target.closest('[data-pa]');
  if (!b) return;
  e.preventDefault();
  A.unlock();
  if (!['shoot', 'like'].includes(b.dataset.pa)) A.sfx('click');
  act(b.dataset.pa, b.dataset, b);
}
let lastTap = 0;
async function act(a, d, b) {
  const s = C.s;
  if (a === 'close') return close();
  if (a === 'openapp') { st.appId = d.id; return go('appv'); }
  if (a === 'install') { s.myApps = [...new Set([...(s.myApps || []), d.id])]; G.save(s); toast('📲 App instalado! Ele aparece na tela inicial do celular.', 'ok', false); return draw(); }
  if (a === 'appedit') { st.comp = d.c; st.draft = null; return go('appedit'); }
  if (a === 'panel') { st.comp = d.c; return go('panel'); }
  if (a === 'draft') { readDraft(); st.draft[d.k] = d.v; return draw(); }
  if (a === 'appsave' || a === 'appdel') {
    const c = (s.companies || []).find((x) => x.id === d.c); if (!c) return;
    if (a === 'appdel') { if (!confirm('Tirar o app da Loja? Os produtos cadastrados serão apagados.')) return; const e = await C.deleteApp(c); if (e) return toast('⚠️ ' + e, 'err'); toast('🗑️ App removido da Loja', 'ok'); return go('loja'); }
    readDraft();
    const dr = st.draft;
    if ((dr.name || '').trim().length < 3) return toast('⚠️ O nome do app precisa de pelo menos 3 letras', 'err');
    b.disabled = true;
    const e = await C.saveApp(c, { name: dr.name.trim().slice(0, 20), desc: (dr.desc || '').trim().slice(0, 80), icon: dr.icon, color: dr.color });
    b.disabled = false;
    if (e) return toast('⚠️ ' + e, 'err');
    if (c.seg === 'fintech') C.publishBank(c);
    toast('🚀 App publicado na Loja!', 'gold'); st.draft = null; return go('panel');
  }
  if (a === 'newprod') { st.comp = d.c; st.np = null; return go('newprod'); }
  if (a === 'np') { readNp(); if (d.k === 'kind') { const k = APP_KINDS[(s.companies.find((x) => x.id === st.comp) || {}).seg].find((x) => x.id === d.v); st.np = { ...st.np, kind: d.v, size: 0, icon: k.icons[0], price: 0 }; } else { st.np[d.k] = d.k === 'size' ? +d.v : d.v; if (d.k === 'size') st.np.price = 0; } return draw(); }
  if (a === 'npsave') {
    readNp();
    const c = (s.companies || []).find((x) => x.id === d.c); const ap = c && (C.apps || {})[C.appIdOf(c)]; if (!ap) return;
    const np = st.np, sz = G.appSize(c.seg, np.kind, np.size);
    if ((np.name || '').trim().length < 2) return toast('⚠️ Dê um nome ao produto', 'err');
    const price = Math.round(np.price || 0);
    if (!(price >= sz.cost)) return toast(`⚠️ O preço mínimo é ${money(sz.cost)} (custo de produção)`, 'err');
    const prods = [...(ap.products || []), { id: Math.random().toString(36).slice(2, 8), kind: np.kind, size: +np.size, icon: np.icon, name: np.name.trim().slice(0, 24), desc: (np.desc || '').trim().slice(0, 60), price }];
    b.disabled = true;
    const e = await C.saveApp(c, { products: prods });
    b.disabled = false;
    if (e) return toast('⚠️ ' + e, 'err');
    toast('📦 Produto cadastrado!', 'ok'); st.np = null; return go('panel');
  }
  if (a === 'setpp' || a === 'rmpp') {
    const c = (s.companies || []).find((x) => x.id === d.c); const ap = c && (C.apps || {})[C.appIdOf(c)]; if (!ap) return;
    let prods = [...(ap.products || [])];
    if (a === 'rmpp') { if (!confirm('Tirar este produto do app?')) return; prods = prods.filter((p) => p.id !== d.p); }
    else { const p = prods.find((x) => x.id === d.p); const sz = G.appSize(c.seg, p.kind, p.size); const v = Math.round(parseFloat(($(`#pp_${d.p}`) || {}).value)); if (!(v >= sz.cost)) return toast(`⚠️ O preço mínimo é ${money(sz.cost)}`, 'err'); prods = prods.map((x) => (x.id === d.p ? { ...x, price: v } : x)); }
    const e = await C.saveApp(c, { products: prods });
    if (e) return toast('⚠️ ' + e, 'err');
    toast(a === 'rmpp' ? '🗑️ Produto removido' : '💲 Preço atualizado', 'ok'); return draw();
  }
  if (a === 'lreq') {
    const v = amt('#lramt');
    b.disabled = true; const e = await C.requestLoan(d.id, v); b.disabled = false;
    if (e) return toast('⚠️ ' + e, 'err');
    toast('🏦 Pedido enviado ao banco!', 'ok'); return draw();
  }
  if (a === 'lpay' || a === 'lpayall') { const v = a === 'lpayall' ? +d.v : amt('#lpamt'); const e = C.payBank(d.id, v); if (e) return toast('⚠️ ' + e, 'err'); A.sfx('cash'); toast('✅ Pagamento enviado ao banco', 'ok'); return draw(); }
  if (a === 'bkdep' || a === 'bkwd') {
    const v = amt('#bcamt');
    const e = a === 'bkdep' ? G.bankDeposit(s, d.c, v) : G.bankWithdraw(s, d.c, v);
    if (e) return toast('⚠️ ' + e, 'err');
    A.sfx('cash'); toast(a === 'bkdep' ? '💰 Capital investido no banco' : '💸 Dinheiro retirado do banco', 'ok'); C.afterAction(); C.saveNow && C.saveNow(); C.publishBank((s.companies || []).find((x) => x.id === d.c)); return draw();
  }
  if (a === 'bkcond') {
    const c = (s.companies || []).find((x) => x.id === d.c); const bk = G.bankOf(c);
    const r = parseFloat(($('#bcrate') || {}).value), m = Math.floor(parseFloat(($('#bcmax') || {}).value));
    if (!(r >= G.PBANK.minRate && r <= G.PBANK.maxRate)) return toast(`⚠️ Juros entre ${G.PBANK.minRate} e ${G.PBANK.maxRate}% ao dia`, 'err');
    if (!(m >= 1)) return toast('⚠️ Limite inválido', 'err');
    bk.rate = Math.round(r * 100) / 100; bk.maxLoan = m; C.afterAction(); C.publishBank(c);
    toast('📋 Condições atualizadas (valem para os próximos empréstimos)', 'ok'); return draw();
  }
  if (a === 'bkauto') { const c = (s.companies || []).find((x) => x.id === d.c); const bk = G.bankOf(c); bk.auto = !bk.auto; C.afterAction(); return draw(); }
  if (a === 'lok') { b.disabled = true; const e = await C.approveLoan(d.id); if (e) { b.disabled = false; return toast('⚠️ ' + e, 'err'); } A.sfx('cash'); toast('✅ Empréstimo liberado!', 'ok'); return draw(); }
  if (a === 'lno') { await C.rejectLoan(d.id); toast('Pedido recusado', 'ok'); return draw(); }
  if (a === 'lforgive' || a === 'ldeal') {
    const v = a === 'lforgive' ? 0 : parseFloat(($(`#ld_${d.u}`) || {}).value);
    if (a === 'ldeal' && !(v >= 1)) return toast('⚠️ Digite o novo valor da dívida', 'err');
    if (a === 'lforgive' && !confirm('Perdoar toda a dívida desse cliente?')) return;
    const r = C.forgiveLoan(d.c, d.u, v); if (typeof r === 'string') return toast('⚠️ ' + r, 'err');
    toast(r.newOwed ? `🤝 Acordo enviado: ${esc(r.name)} agora deve ${money(r.newOwed)}` : `🕊️ Dívida de ${esc(r.name)} perdoada`, 'ok'); return draw();
  }
  if (a === 'ntc') { readNt(); st.nt.color = d.v; return draw(); }
  if (a === 'ntsave') {
    readNt(); const c = (s.companies || []).find((x) => x.id === d.c); const ap = c && (C.apps || {})[C.appIdOf(c)]; if (!ap) return;
    const nt = st.nt;
    if ((nt.name || '').trim().length < 3) return toast('⚠️ Dê um nome ao cartão', 'err');
    if (!(nt.limit >= 1)) return toast('⚠️ Limite inválido', 'err');
    if (!(nt.rate >= G.PBANK.minRate && nt.rate <= G.PBANK.maxRate)) return toast(`⚠️ Juros entre ${G.PBANK.minRate} e ${G.PBANK.maxRate}% ao dia`, 'err');
    const cards = [...(ap.cards || []), { id: Math.random().toString(36).slice(2, 7), name: nt.name.trim().slice(0, 16), color: nt.color, limit: Math.floor(nt.limit), rate: Math.round(nt.rate * 100) / 100 }];
    const e = await C.saveApp(c, { cards }); if (e) return toast('⚠️ ' + e, 'err');
    st.nt = null; toast('💳 Nível de cartão criado!', 'ok'); return draw();
  }
  if (a === 'cardtrm') { const c = (s.companies || []).find((x) => x.id === d.c); const ap = c && (C.apps || {})[C.appIdOf(c)]; if (!ap || !confirm('Apagar esse nível? Os cartões já liberados continuam valendo até você cancelar.')) return; const e = await C.saveApp(c, { cards: (ap.cards || []).filter((t) => t.id !== d.t) }); if (e) return toast('⚠️ ' + e, 'err'); return draw(); }
  if (a === 'cardto') { readNt(); st.cardTo = d.u; return draw(); }
  if (a === 'cardtier') { readNt(); st.cardTier = d.t; return draw(); }
  if (a === 'cardissue') {
    if (!st.cardTo || !st.cardTier) return toast('⚠️ Escolha o jogador e o nível do cartão', 'err');
    b.disabled = true; const r = await C.issueCard(d.c, st.cardTier, st.cardTo); b.disabled = false;
    if (typeof r === 'string') return toast('⚠️ ' + r, 'err');
    toast(`💳 Cartão ${esc(r.card)} liberado para ${esc(r.name)}!`, 'gold'); st.cardTo = null; return draw();
  }
  if (a === 'cardcancel') { if (!confirm('Cancelar esse cartão? A fatura aberta vira dívida do cliente com o seu banco.')) return; const r = C.cancelCard(d.c, d.k); if (typeof r === 'string') return toast('⚠️ ' + r, 'err'); toast('💳 Cartão cancelado', 'ok'); return draw(); }
  if (a === 'extpay') { const r = C.payExt(d.id); if (typeof r === 'string') return toast('⚠️ ' + r, 'err'); A.sfx('cash'); toast(`✅ Fatura paga: ${money(r.amount)}`, 'ok', false); return draw(); }
  if (a === 'buyapp') {
    const r = C.buyApp(d.id, d.p);
    if (typeof r === 'string') return toast('⚠️ ' + r, 'err');
    A.sfx('cash'); toast(`✅ Comprado por ${money(r.price)}!${r.cured ? ` ${r.cured.icon} ${r.cured.name} curada!` : ''}`, 'ok', false);
    if (C.onCare) C.onCare();
    return draw();
  }
  if (a === 'bk') { st.bk = d.k; return go('banco', { k: d.k }); }
  if (a === 'bkto') { st.pixTo = d.u; const v = ($('#bkamt') || {}).value, t = ($('#bkdesc') || {}).value; draw(); if ($('#bkamt')) $('#bkamt').value = v || ''; if ($('#bkdesc')) $('#bkdesc').value = t || ''; return; }
  if (a === 'bkfill') { const i = $('#bkamt'); if (i) { i.value = String(d.v); i.dispatchEvent(new Event('input', { bubbles: true })); } return; }
  if (a === 'bkfat') { const r = G.payFaturaNow(s, d.all === '1'); if (typeof r === 'string') return toast('⚠️ ' + r, 'err'); A.sfx('cash'); toast(`🧾 Pago: ${money(r.paid)}`, 'ok', false); C.afterAction(); return draw(); }
  if (a === 'rotpay') {
    const v = d.all ? s.rot : amt('#rotamt');
    if (!(v > 0)) return toast('⚠️ Digite um valor', 'err');
    const r = G.payRot(s, v); if (typeof r === 'string') return toast('⚠️ ' + r, 'err');
    A.sfx('cash'); toast(`✅ Rotativo pago: ${money(r.paid)}`, 'ok', false); C.afterAction(); C.saveNow && C.saveNow(); return draw();
  }
  if (a === 'bkloan') {
    const v = amt('#bkamt');
    if (!(v > 0)) return toast('⚠️ Digite um valor', 'err');
    const r = d.k === 'borrow' ? G.borrow(s, v) : G.repay(s, v);
    if (typeof r === 'string') return toast('⚠️ ' + r, 'err');
    A.sfx('cash'); toast(d.k === 'borrow' ? `🏛️ Empréstimo de <b>${money(v)}</b> liberado!<br><small>Caiu na sua conta. Agora você deve ${money(s.debt)}.</small>` : `✅ Pagamento de ${money(v)} feito. Dívida: ${money(s.debt)}`, 'gold', false); C.afterAction(); C.saveNow && C.saveNow(); return draw();
  }
  if (a === 'bkpix') {
    const v = amt('#bkamt'), desc = ($('#bkdesc') || {}).value || '';
    if (!st.pixTo) return toast('⚠️ Escolha um amigo', 'err');
    if (!(v >= 1)) return toast('⚠️ Digite um valor', 'err');
    b.disabled = true;
    const err = await C.sendPix(st.pixTo, v, desc);
    b.disabled = false;
    if (err) return toast('⚠️ ' + err, 'err');
    A.sfx('cash'); toast(`💸 Pix de ${money(v)} enviado para ${esc((C.friends[st.pixTo] || {}).name || '')}!`, 'ok', false); st.bk = 'extrato'; return go('banco', { k: 'extrato' });
  }
  if (a === 'home') return go('home');
  if (a === 'go' && (d.a === 'mercado' || d.a === 'farmacia')) { close(); return C.openCare && setTimeout(() => C.openCare(d.a), 260); }
  if (a === 'go') { if (a === 'go' && d.a === 'post') st.draftPhoto = d.use ? st.sel : null; return go(d.a, d); }
  if (a === 'cam') { st.cam[d.k] = d.k === 'duo' ? !!+d.v : d.v; return draw(); }
  if (a === 'shoot') {
    const ph = { ...st.preview, t: Date.now() };
    s.photos = [ph, ...(s.photos || [])].slice(0, MAX_PHOTOS);
    G.save(s);
    A.sfx('tick'); setTimeout(() => A.sfx('click'), 60);
    const f = $('.flash'); if (f) { f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
    toast(`📸 Foto salva na Galeria${(s.photos.length >= MAX_PHOTOS) ? ' (as mais antigas são apagadas)' : ''}`, 'ok', false);
    return;
  }
  if (a === 'photo') return photoView(+d.t);
  if (a === 'delphoto') { s.photos = (s.photos || []).filter((x) => x.t !== st.sel.t); G.save(s); return go('galeria'); }
  if (a === 'sendphoto') { if (!online()) return toast('⚠️ Precisa de internet', 'err'); st.share = st.sel; return go('papo'); }
  if (a === 'pick') { st.draftPhoto = (s.photos || []).find((x) => x.t === +d.t); return draw(); }
  if (a === 'rmph') { st.draftPhoto = null; return draw(); }
  if (a === 'sendmsg') return send();
  if (a === 'publish') {
    const text = $('#ptext').value.trim();
    if (!text && !st.draftPhoto) return toast('⚠️ Escreva algo ou escolha uma foto', 'err');
    b.disabled = true;
    try {
      await Cloud.createPost({ uid: C.uid, name: s.name, tag: s.tag || '', look: s.look, text, photo: st.draftPhoto || null, created: Date.now(), likes: {}, comments: [] });
      A.sfx('coin'); toast('✨ Publicado no Instantâneo!', 'ok', false);
      st.draftPhoto = null;
      trimMine();
      go('vitrine');
    } catch (e) { b.disabled = false; toast('⚠️ ' + Cloud.errMsg(e), 'err'); }
    return;
  }
  if (a === 'like') {
    const p = (st.feed || []).find((x) => x.id === d.id); if (!p) return;
    const now = Date.now();
    if (d.dbl) { const dbl = now - lastTap < 350; lastTap = now; if (!dbl) return; if ((p.likes || {})[C.uid]) return; }
    const on = !(p.likes || {})[C.uid];
    if (on) A.sfx('love');
    Cloud.likePost(p.id, C.uid, on).catch((e) => toast('⚠️ ' + Cloud.errMsg(e), 'err'));
    return;
  }
  if (a === 'comment') {
    const inp = el.querySelector(`input[data-id="${d.id}"]`);
    const text = inp && inp.value.trim(); if (!text) return;
    inp.value = '';
    if (app === 'pview') st.pvBottom = true;
    Cloud.commentPost(d.id, { uid: C.uid, name: s.name, text, t: Date.now() }).catch((e) => { toast('⚠️ ' + Cloud.errMsg(e), 'err'); inp.value = text; });
    return;
  }
  if (a === 'delpost') { if (confirm('Apagar esta postagem?')) Cloud.deletePost(d.id).catch((e) => toast('⚠️ ' + Cloud.errMsg(e), 'err')); return; }
}
// Mantém só as últimas postagens de cada jogador (o banco não cresce para sempre)
function trimMine() {
  setTimeout(() => {
    const mine = (st.feed || []).filter((p) => p.uid === C.uid).sort((a, b) => b.created - a.created);
    mine.slice(MAX_POSTS).forEach((p) => Cloud.deletePost(p.id).catch(() => {}));
  }, 1500);
}
// redesenha a tela atual (ex.: chegou um pedido de empréstimo enquanto o painel está aberto)
export function redraw() { if (el && !document.activeElement?.matches?.('.pscreen input')) draw(); }
