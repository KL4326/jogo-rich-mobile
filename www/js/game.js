// ===== Estado do jogador, economia e ações =====
import { regime, BLOCK, EPOCH } from './market.js';
import { CLOTH, CLOTHES, defaultLook, randomLook, LEGEND, LEGEND_COST } from './avatar.js';
import {
  DAY_MS, MIN_MS, BUSINESSES, BIZ_GROWTH, BIZ_MILESTONES, COURSES, JOBS, PROPERTIES, GOODS, GOOD, ALL_GOODS,
  CARDS, LEVEL_BONUS, TRADE_FEE, LOAN_RATE, RENT_NO_HOME, ASSETS, CRYPTOS, UNLOCKS, SECTORS,
  SEGMENTS, SEGMENT, STAFF, PRODUCT_TIERS, BRANCH, LINES, BUILDERS, SEG_COURSES, EXCLUSIVES, EXCL,
  OWN_TIERS, TRIPS, REST_BONUS, REST_HOURS, LOVE_STAGES, DATES, GIFTS, REPEAT_PENALTY, RING_COST, WEDDINGS, NAMES_F, NAMES_M,
  CARE, SICKNESS, VIT, APP_KINDS,
} from './data.js';

const SAVE_KEY = 'magnata_save_v1';

// Sorteia um emprego de entrada (sem estudo) de qualquer área
export const STARTER_JOBS = JOBS.filter((j) => !j.edu.length && j.lvl <= 1);
export const starterJob = () => STARTER_JOBS[Math.floor(Math.random() * STARTER_JOBS.length)].id;
export function newState(name, look) {
  const now = Date.now();
  const st = newStateBase(name, look, now);
  st.job = st.startJob = starterJob();
  return st;
}
function newStateBase(name, look, now) {
  return ensureLife({
    look: look || null,
    v: 1, name, created: now, last: now,
    cash: 1500, debt: 0, xp: 0,
    job: null, edu: [], course: null,
    biz: {}, port: {}, props: {}, goods: {},
    poup: 0, cdb: [], tes: [],
    cardMax: 0, peakNW: 1500, ach: {},
    stats: { earned: 0, trades: 0, tradeProfit: 0, bestTrade: 0, divs: 0, rents: 0, loans: 0 },
    friends: [], log: [],
  });
}

export function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && s.v === 1) { ensureLife(s); return s; }
  } catch (e) { }
  return null;
}
export function save(s) {
  // s.last só muda quando a renda é calculada (no loop ou ao voltar), nunca ao salvar
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { }
}
export function wipe() { localStorage.removeItem(SAVE_KEY); }

// ---------- Níveis ----------
export const xpForLevel = (n) => Math.floor(120 * Math.pow(n - 1, 1.7)); // xp total para alcançar o nível n
export function levelOf(xp) {
  let n = 1;
  while (xp >= xpForLevel(n + 1)) n++;
  return n;
}
export const level = (s) => levelOf(s.xp);
export const isUnlocked = (s, key) => level(s) >= UNLOCKS[key];

// ---------- Cálculos ----------
export const bizCost = (b, lvl, n = 1) => {
  // soma geométrica de n níveis a partir de lvl
  const r = BIZ_GROWTH;
  return b.cost * Math.pow(r, lvl) * (Math.pow(r, n) - 1) / (r - 1);
};
export const BIZ_MAX = 50; // nível máximo de cada negócio
export function bizMaxBuy(b, lvl, cash) {
  const r = BIZ_GROWTH;
  const n = Math.floor(Math.log(cash * (r - 1) / (b.cost * Math.pow(r, lvl)) + 1) / Math.log(r));
  return Math.max(0, Math.min(n, BIZ_MAX - lvl));
}
export const bizMult = (lvl) => Math.pow(2, BIZ_MILESTONES.filter((m) => Math.min(lvl, BIZ_MAX) >= m).length);
export const nextMilestone = (lvl) => BIZ_MILESTONES.find((m) => lvl < m && m <= BIZ_MAX);
export const SECTOR_MULT = { 1: 1.3, 0: 1, '-1': 0.75 };

export function card(s) { return CARDS[s.cardMax]; }
export const levelMult = (s) => (1 + LEVEL_BONUS * (level(s) - 1)) * lifeMult(s) * legacyMult(s) * bankruptMult(s) * (1 + exclBonus(s, 'all')) * wearMult(s);
// Felicidade: relacionamento (se o carinho estiver bom) + descanso pós-viagem
export function loveBonus(s) { return s.love && s.love.aff >= 30 ? LOVE_STAGES[s.love.stage].bonus : 0; }
export function restBonus(s) { return s.rested && s.rested > Date.now() ? REST_BONUS : 0; }
export const lifeMult = (s) => 1 + loveBonus(s) + restBonus(s);
export function vehicleBonus(s) {
  return [...GOODS.veiculos, ...GOODS.ceumar].filter((g) => s.goods[g.id]).concat(pgoods(s).filter((g) => g.bonus)).reduce((m, g) => Math.max(m, g.bonus), 0);
}
// Skin lendária vestida dá bônus no salário
export const legendBonus = (s) => (s.look && s.look.lend && (s.legends || {})[s.look.lend] && LEGEND[s.look.lend] ? LEGEND[s.look.lend].bonus : 0);
export function buyLegend(s, id) {
  const l = LEGEND[id]; if (!l) return 'Skin inválida';
  s.legends = s.legends || {};
  if (!s.legends[id]) {
    const e = shop(s, LEGEND_COST); if (e) return e;
    s.legends[id] = Date.now();
    addXP(s, 120);
  }
  s.look = s.look || defaultLook();
  s.look.lend = id;
  return null;
}
export function takeOffLegend(s) { if (s.look) s.look.lend = null; return null; }
export function homeOf(s) {
  const owned = GOODS.moradia.filter((g) => s.goods[g.id]).concat(pgoods(s).filter((g) => g.cat === 'moradia')).sort((a, b) => a.cost - b.cost);
  return owned.length ? owned[owned.length - 1] : null;
}
export const styleOf = (s) => Object.keys(s.wardrobe || {}).reduce((t, id) => t + (CLOTH[id] ? CLOTH[id].style : 0), 0) + Object.keys(s.legends || {}).length * 300 + (s.appStyle || 0);
export const tripPrestige = (s) => Object.keys(s.trips || {}).reduce((t, id) => { const tr = TRIPS.find((x) => x.id === id); return t + (tr ? Math.max(1, Math.round(Math.log10(tr.cost) ** 2 - 10)) : 0); }, 0);
export const hasPhone = (s) => !!(s.goods.celular || s.goods.celular0);
// ===== Status social (vem do prestígio) =====
export const STATUS = [
  { min: 0, name: 'Anônimo', icon: '👤', biz: 0, disc: 0 },
  { min: 50, name: 'Conhecido', icon: '🙂', biz: 0.03, disc: 0 },
  { min: 250, name: 'Influente', icon: '📣', biz: 0.06, disc: 0.05 },
  { min: 1000, name: 'Celebridade', icon: '🌟', biz: 0.10, disc: 0.08, luck: true },
  { min: 5000, name: 'Lenda', icon: '👑', biz: 0.15, disc: 0.12, luck: true, love: true, club: true },
  { min: 20000, name: 'Ícone mundial', icon: '🌍', biz: 0.20, disc: 0.15, luck: true, love: true, club: true },
];
export const statusIdx = (p) => { let i = 0; STATUS.forEach((x, j) => { if (p >= x.min) i = j; }); return i; };
let stCache = { s: null, t: 0, v: null };
export function statusOf(s) {
  const now = Date.now();
  if (stCache.s === s && now - stCache.t < 1000) return stCache.v;
  const p = prestige(s), i = statusIdx(p);
  stCache = { s, t: now, v: { ...STATUS[i], idx: i, p, next: STATUS[i + 1] || null } };
  return stCache.v;
}
export const statusRefresh = () => { stCache.t = 0; };
export const discPrice = (s, cost) => cost * (1 - statusOf(s).disc);
const loveMult = (s) => (statusOf(s).love ? 1.25 : 1);
// Bens comprados de marcas de outros jogadores (guardam uma cópia dos dados)
export const pgoods = (s) => Object.values(s.pgoods || {});
const allOwned = (s) => ALL_GOODS.filter((g) => s.goods[g.id]).concat(pgoods(s));
export const prestige = (s) => (s.bonusPrestige || 0) + exclOwned(s).reduce((t, x) => t + x.prestige, 0) + allOwned(s).reduce((p, g) => p + g.prestige, 0) + styleOf(s) + tripPrestige(s) + (s.love && s.love.wedding ? (WEDDINGS.find((w) => w.id === s.love.wedding) || { prestige: 0 }).prestige : 0);
// Tempo fora do jogo: os primeiros minutos rendem 100%, o resto rende metade, até o limite de horas
export const OFFLINE = { fullMins: 5, eff: 0.5, maxHours: 10 };
// 🛡️ Proteção offline: durante o mesmo tempo da renda offline, nada de punição enquanto o jogador está fora.
// Imprevistos/oportunidades que venceram somem sem efeito, faturas fecham só depois que ele volta e o prazo de falência pausa.
export function offlineShield(s, away) {
  const prot = Math.min(away, offlineHours(s) * 3600_000);
  if (prot <= 0) return null;
  const now = Date.now(), from = now - away, until = from + prot;
  const out = { prot, skipped: [] };
  if (s.event && s.event.exp <= until) { out.skipped.push(s.event.title); s.event = null; }
  const grace = 10 * 60_000; // 10 min para pagar a fatura depois de voltar
  if (s.cc && s.cc.nextClose <= until) { while (s.cc.nextClose <= until - FATURA_MS) s.cc.nextClose += FATURA_MS; s.cc.nextClose = Math.max(s.cc.nextClose, now + grace); out.cc = true; }
  for (const k of Object.values(s.extCards || {})) if ((k.next || 0) <= until) { k.next = now + grace; out.cc = true; }
  if (s.insolvent) s.insolvent = Math.min(now, s.insolvent + prot);
  if (s.nextEvent && s.nextEvent < now) s.nextEvent = now + 3 * 60_000;
  return out;
}
export function offlineHours(s) {
  const home = homeOf(s);
  return Math.min(OFFLINE.maxHours, card(s).hours + (home ? home.hours : 0));
}

export function bizProfit(s, b, mk) {
  const lvl = s.biz[b.id] || 0;
  if (!lvl) return 0;
  return b.profit * Math.min(lvl, BIZ_MAX) * bizMult(lvl) * SECTOR_MULT[mk.sectorNow(b.sector)] * levelMult(s) * buffMult(s, b.id) * (1 + statusOf(s).biz) * (1 + exclBonus(s, 'biz'));
}
export function buffMult(s, id) {
  const now = Date.now();
  return (s.buffs || []).filter((x) => x.until > now && (x.id === id || x.id === '*')).reduce((m, x) => m * x.mult, 1);
}

export function salary(s) {
  const j = JOBS.find((x) => x.id === s.job);
  return j.salary * (1 + vehicleBonus(s)) * (1 + legendBonus(s)) * (1 + exclBonus(s, 'sal')) * levelMult(s) * (vit(s).hp < VIT.weakHp ? VIT.weakMult : 1);
}
// ===== Vida, fome e sede =====
export function vit(s) { if (!s.vit) s.vit = { hp: 100, food: 100, water: 100, sick: null }; return s.vit; }
// dt em ms. Fora do jogo tudo cai mais devagar e nunca chega a matar.
export function vitalsTick(s, dt, offline = false) {
  const v = vit(s), h = dt / 3600_000, k = offline ? VIT.offlineSpeed : 1;
  const floor = (cur) => (offline ? Math.min(cur, VIT.offlineFloor) : 0);
  v.food = Math.max(floor(v.food), v.food - (100 / VIT.foodH) * h * k);
  v.water = Math.max(floor(v.water), v.water - (100 / VIT.waterH) * h * k);
  let loss = 0;
  if (v.food <= 0.01) loss += (100 / VIT.starveH) * h;
  if (v.water <= 0.01) loss += (100 / VIT.starveH) * h;
  const sk = v.sick && SICKNESS[v.sick];
  if (sk) loss += (100 / sk.hpH) * h * (insPlan(s, 'saude') ? 0.5 : 1);
  if (loss) v.hp = Math.max(floor(v.hp), v.hp - loss * k);
  else if (v.food > 50 && v.water > 50) v.hp = Math.min(100, v.hp + (100 / VIT.regenH) * h * k);
  return { dead: !offline && v.hp <= 0 };
}
export const carePrice = (s, mk, it) => Math.round(Math.max(it.base, Math.max(0, incomeBreakdown(s, mk).net) * (it.pct || 25) / 100));
export function buyCare(s, mk, id) {
  const it = CARE.find((x) => x.id === id); if (!it) return 'Item não encontrado';
  const v = vit(s);
  if (it.cure && it.cure !== '*' && v.sick !== it.cure && !it.hp && !it.food && !it.water) return 'Você não precisa disso agora';
  // comida e remédio nunca ficam bloqueados pelo limite do cartão: se não couber, paga com dinheiro
  let viaCash = false;
  let e = shop(s, carePrice(s, mk, it));
  if (e && /[Ll]imite|bloqueado/.test(e)) { e = spend(s, discPrice(s, carePrice(s, mk, it))); viaCash = !e; }
  if (e) return e;
  if (it.food) v.food = Math.min(100, v.food + it.food);
  if (it.water) v.water = Math.min(100, v.water + it.water);
  if (it.hp) v.hp = Math.min(100, v.hp + it.hp);
  let cured = null;
  if (it.cure && v.sick && (it.cure === '*' || it.cure === v.sick)) { cured = SICKNESS[v.sick]; v.sick = null; }
  s.stats.care = (s.stats.care || 0) + 1;
  return { it, cured, viaCash };
}
// ===== Bancos dos jogadores =====
// Taxa em % por dia do jogo (1 dia = 1 min). O devedor paga sozinho 30% da renda até quitar.
export const PBANK = { minRate: 0.02, maxRate: 0.5, defRate: 0.2, autoShare: 0.3, sendEvery: 5 * 60_000 };
export function bankOf(c) { if (!c.bank) c.bank = { capital: 0, lent: {}, auto: false, rate: PBANK.defRate, maxLoan: 100000 }; return c.bank; }
export const bankLentTotal = (c) => Object.values((c.bank || {}).lent || {}).reduce((t, x) => t + (x.owed || 0) + (x.card || 0), 0);
export const pDebtTotal = (s) => Object.values(s.bankDebts || {}).reduce((t, d) => t + (d.owed || 0), 0);
export function bankDeposit(s, id, amt) {
  const c = findComp(s, id); if (!c || c.seg !== 'fintech') return 'Banco não encontrado';
  amt = Math.floor(amt); if (!(amt >= 1)) return 'Valor inválido';
  if (s.cash < amt) return 'Dinheiro insuficiente';
  s.cash -= amt; bankOf(c).capital += amt;
  return null;
}
export function bankWithdraw(s, id, amt) {
  const c = findComp(s, id); if (!c || !c.bank) return 'Banco não encontrado';
  amt = Math.floor(amt); if (!(amt >= 1)) return 'Valor inválido';
  if (c.bank.capital < amt) return 'O banco não tem esse valor em caixa (parte está emprestada)';
  c.bank.capital -= amt; s.cash += amt;
  return null;
}
// Juros correndo e pagamento automático do devedor. Retorna os pagamentos a enviar por Pix.
export function bankTick(s, mk, dt) {
  const days = dt / DAY_MS, out = [];
  for (const c of s.companies || []) if (c.bank) for (const x of Object.values(c.bank.lent)) x.owed *= Math.pow(1 + x.rate / 100, days);
  const debts = Object.entries(s.bankDebts || {});
  if (!debts.length) return out;
  const net = Math.max(0, incomeBreakdown(s, mk).net);
  let budget = Math.min(Math.max(0, s.cash), net * PBANK.autoShare * days);
  for (const [id, d] of debts) {
    d.owed *= Math.pow(1 + d.rate / 100, days);
    const pay = Math.min(d.owed, budget);
    if (pay > 0) { budget -= pay; s.cash -= pay; d.owed -= pay; d.pend = (d.pend || 0) + pay; }
    if (d.pend >= 1 && (d.owed < 1 || Date.now() - (d.lastSend || 0) > PBANK.sendEvery)) { out.push({ bank: id, owner: d.owner, amount: Math.floor(d.pend), bankName: d.bankName }); d.pend -= Math.floor(d.pend); d.lastSend = Date.now(); }
    if (d.owed < 1 && (d.pend || 0) < 1) delete s.bankDebts[id];
  }
  return out;
}
// ===== Loja de Apps =====
export const appKind = (seg, kind) => (APP_KINDS[seg] || []).find((k) => k.id === kind);
export const appSize = (seg, kind, size) => { const k = appKind(seg, kind); return k ? k.sizes[size] : null; };
export function appEffectText(sz) {
  if (!sz) return '';
  return [sz.food ? `🍔 +${sz.food}` : '', sz.water ? `💧 +${sz.water}` : '', sz.hp ? `❤️ +${sz.hp}` : '', sz.cure ? (sz.cure === '*' ? '🩺 cura qualquer doença' : `cura ${SICKNESS[sz.cure].name}`) : '', sz.style ? `✨ +${sz.style} de estilo` : '', sz.buff ? `⚡ +${Math.round(sz.buff * 100)}% nos negócios por ${sz.mins} min` : ''].filter(Boolean).join(' · ');
}
// Comprar um produto de app: paga o preço do dono e recebe o efeito. Retorna o lucro do dono (preço − custo).
export function buyAppItem(s, app, prod) {
  const sz = appSize(app.seg, prod.kind, prod.size); if (!sz) return 'Produto indisponível';
  const price = Math.max(sz.cost, Math.round(prod.price || 0));
  if (s.cash < price) return 'Dinheiro insuficiente';
  s.cash -= price;
  const v = vit(s);
  if (sz.food) v.food = Math.min(100, v.food + sz.food);
  if (sz.water) v.water = Math.min(100, v.water + sz.water);
  if (sz.hp) v.hp = Math.min(100, v.hp + sz.hp);
  let cured = null;
  if (sz.cure && v.sick && (sz.cure === '*' || sz.cure === v.sick)) { cured = SICKNESS[v.sick]; v.sick = null; }
  if (sz.style) s.appStyle = (s.appStyle || 0) + sz.style;
  if (sz.buff) { const now = Date.now(); s.buffs = (s.buffs || []).filter((x) => x.until > now); s.buffs.push({ id: '*', mult: 1 + sz.buff, until: now + sz.mins * 60_000 }); }
  s.stats.appBuys = (s.stats.appBuys || 0) + 1;
  if (sz.food || sz.water || sz.hp || sz.cure) s.stats.care = (s.stats.care || 0) + 1;
  return { price, profit: price - sz.cost, cured };
}
// Morreu: renasce à força (perde tudo como no renascimento, mantém o legado e ganha o troféu RIP)
export function die(s, mk) {
  const nw = netWorth(s, mk);
  const gain = rebirthGain(nw);
  const sold = Object.keys(s.fport || {});
  resetLife(s);
  s.legacy = { pts: Math.min(LEGACY.maxPts, legacyPts(s) + gain), n: ((s.legacy || {}).n || 0) + 1, year: calendar().year, best: Math.max(nw, (s.legacy || {}).best || 0) };
  s.season = { year: calendar().year, start: netWorth(s, mk), base: Math.max((s.season || {}).base || 0, nw) };
  s.deaths = (s.deaths || 0) + 1;
  return { gain, nw, sold };
}

// Renda e gastos por dia de jogo, detalhado
// ===== ⚡ Aceleradores VIP (liberados pelo Criador) =====
export const BOOST = { mult: 2, mins: 30 };
export const boostUntil = (s) => (s.boost && s.boost.until > Date.now() ? s.boost.until : 0);
export const isVip = (s) => !!(s.boost && s.boost.vipUntil > Date.now());
export const boostMult = (s) => (boostUntil(s) ? BOOST.mult : 1);
// cada acelerador soma +30 min (se já tiver um ativo, estende)
export function addBoost(s, n = 1, mins = BOOST.mins) {
  const now = Date.now();
  const until = Math.max(now, boostUntil(s)) + n * mins * 60_000;
  s.boost = { ...(s.boost || {}), until, total: ((s.boost || {}).total || 0) + (mins === BOOST.mins ? n : 0) };
  if (mins === BOOST.mins) s.boost.vipUntil = until; // selo ⚡VIP só para o acelerador pago
  return s.boost;
}
// 🎬 Vídeo com recompensa (AdMob, só no app): 2x renda por 5 min, até 8 por dia, com 5 min entre um e outro
export const ADREWARD = { mins: 5, perDay: 8, gapMin: 5 };
export function adStatus(s) {
  const day = new Date().toDateString();
  const a = s.ads && s.ads.day === day ? s.ads : { day, n: 0, last: 0 };
  const wait = Math.max(0, (a.last || 0) + ADREWARD.gapMin * 60_000 - Date.now());
  return { left: ADREWARD.perDay - a.n, wait };
}
export function adReward(s) {
  const day = new Date().toDateString();
  if (!s.ads || s.ads.day !== day) s.ads = { day, n: 0, last: 0 };
  s.ads.n++; s.ads.last = Date.now();
  return addBoost(s, 1, ADREWARD.mins);
}
export function incomeBreakdown(s, mk) {
  const bm = boostMult(s); // ⚡ acelerador VIP
  const sal = salary(s) * bm;
  const salVeh = sal - sal / (1 + vehicleBonus(s)); // parte do salário que vem do veículo
  const salLend = sal - sal / (1 + legendBonus(s)); // parte que vem da skin lendária
  const bizGross = BUSINESSES.reduce((t, b) => t + bizProfit(s, b, mk), 0);
  const biz = bizGross * (1 - corpFloat(s)) * bm; // a fatia vendida na bolsa vai para os acionistas
  const rent = PROPERTIES.reduce((t, p) => t + (s.props[p.id] || 0) * p.rent, 0) * levelMult(s) * bm;
  let divs = familyDivs(s);
  for (const a of ASSETS) {
    const h = s.port[a.sym];
    if (h && h.q > 0) { const t = ownTier(ownPct(s, a.sym)); const d = ((a.div || 0) + (t ? t.extra : 0)) * (t ? t.mult : 1); if (d) divs += h.q * mk.price(a.sym) * d; }
  }
  const cdi = mk.cdi();
  const juros = s.poup * cdi * 0.7 + s.cdb.reduce((t, x) => t + x.amt * fixedRate('cdb', x), 0) * cdi + s.tes.reduce((t, x) => t + x.amt * fixedRate('tes', x), 0) * cdi;
  const moradia = homeOf(s) ? 0 : RENT_NO_HOME;
  const manut = allOwned(s).reduce((t, g) => t + g.cost * 0.0002, 0) * adj(s, 'manut');
  const comp0 = compIncome(s, mk), comp = comp0 > 0 ? comp0 * bm : comp0; // lucro (ou prejuízo) das suas empresas, já sem a parte dos acionistas
  const loan = (s.debt + (s.rot || 0)) * LOAN_RATE;
  // 🦁 Impostos: IR progressivo sobre a renda do trabalho/negócios, IPVA/IPTU sobre bens e imóveis, fortuna acima de R$ 1 bi
  const ir = incomeTax(sal + biz + rent + Math.max(0, comp));
  // Impostos sobre patrimônio: por temporada (3 dias reais) e NUNCA mais que 25% da renda bruta (não levam ninguém à falência sozinhos)
  let tBens = (allOwned(s).reduce((t, g) => t + g.cost, 0) + PROPERTIES.reduce((t, p) => t + (s.props[p.id] || 0) * p.cost, 0)) * TAX.bens / TAX.seasonDays;
  let tFort = Math.max(0, netWorthFast(s, mk) - TAX.fortunaMin) * TAX.fortuna / TAX.seasonDays;
  const gross = sal + biz + rent + divs + juros + Math.max(0, comp);
  const capW = Math.max(0, gross) * TAX.wealthCap;
  if (tBens + tFort > capW) { const k = capW / (tBens + tFort); tBens *= k; tFort *= k; }
  const tax = ir + tBens + tFort;
  const inc = sal + biz + rent + divs + juros + Math.max(0, comp);
  const exp = moradia + manut + loan + Math.max(0, -comp) + tax;
  return { sal, salVeh, salLend, biz, rent, divs, juros, moradia, manut, loan, comp, ir, tBens, tFort, tax, inc, exp, net: inc - exp };
}

export function netWorth(s, mk) {
  let v = s.cash + s.poup + s.cdb.reduce((t, x) => t + x.amt, 0) + s.tes.reduce((t, x) => t + x.amt, 0);
  for (const a of ASSETS) {
    const h = s.port[a.sym];
    if (h && h.q > 0) v += h.q * mk.price(a.sym);
  }
  const idx = mk.realEstateIndex();
  v += PROPERTIES.reduce((t, p) => t + (s.props[p.id] || 0) * p.cost * idx, 0);
  // empresas valem 60% do que foi investido
  v += BUSINESSES.reduce((t, b) => t + (s.biz[b.id] ? bizCost(b, 0, s.biz[b.id]) * 0.6 : 0), 0) * (1 - corpFloat(s));
  v += Object.values(s.fport || {}).reduce((t, h) => t + h.q * h.price, 0);
  v += allOwned(s).reduce((t, g) => t + g.cost * sellRate(g), 0);
  v += (s.companies || []).reduce((t, c) => t + c.invested * 0.6 * (1 - c.float), 0);
  // itens exclusivos não contam no patrimônio (não somem no renascimento e inflariam o ranking); valor aparece à parte
  v += (s.companies || []).reduce((t, c) => t + (c.bank ? c.bank.capital + bankLentTotal(c) : 0), 0); // banco: caixa + o que tem a receber
  return v - s.debt - (s.rot || 0) - ccOwed(s) - pDebtTotal(s) - Object.values(s.extCards || {}).reduce((t, k) => t + (k.used || 0), 0);
}
export const exclValue = (s) => exclOwned(s).reduce((t, x) => t + x.cost, 0);
export const sellRate = (g) => (g.cat === 'veiculos' || g.cat === 'ceumar' ? 0.6 : g.cat === 'moradia' ? 0.9 : 0.75);

// ---------- Simulação ----------
// Aplica dt milissegundos de economia. Retorna o lucro líquido.
// eff < 1 = tempo offline (rende menos). Gastos e juros da dívida correm normalmente.
export function accrue(s, mk, dt, eff = 1) {
  const real = dt / DAY_MS;
  const days = real * eff;
  const ib = incomeBreakdown(s, mk);
  const cdi = mk.cdi();
  // juros compõem nas próprias aplicações
  s.poup += s.poup * cdi * 0.7 * days;
  s.cdb.forEach((x) => { x.amt += x.amt * cdi * fixedRate('cdb', x) * days; });
  s.tes.forEach((x) => { x.amt += x.amt * cdi * fixedRate('tes', x) * days; });
  s.debt += s.debt * LOAN_RATE * real;
  if (s.rot) s.rot += s.rot * LOAN_RATE * real;
  const taxNow = ib.ir * days + (ib.tBens + ib.tFort) * real;
  const cashGain = (ib.sal + ib.biz + ib.rent + ib.divs + Math.max(0, ib.comp)) * days - (ib.moradia + ib.manut + Math.max(0, -ib.comp)) * real - taxNow;
  s.cash += cashGain;
  s.stats.taxPaid = (s.stats.taxPaid || 0) + taxNow;
  s.stats.earned += Math.max(0, ib.inc) * days;
  s.stats.divs += ib.divs * days;
  s.stats.rents += ib.rent * days;
  if (s.love) s.love.aff = Math.max(0, s.love.aff - 0.05 * days); // o carinho esfria se ninguém cuida
  if (s.cash < 0 && s.debt === 0 && s.poup > 0) { const t = Math.min(s.poup, -s.cash); s.poup -= t; s.cash += t; }
  return ib.net * days;
}

// ---------- Ações ----------
// Retorna string de erro ou null
function spend(s, amount, withCashback = false) {
  if (s.cash < amount - 1e-6) return 'Dinheiro insuficiente';
  s.cash -= amount;
  if (withCashback) s.cash += amount * card(s).cashback;
  return null;
}
const addXP = (s, n) => { s.xp += n; };

// ---------- Cartão de crédito como forma de pagamento ----------
export const FATURA_MS = 30 * MIN_MS; // a fatura fecha a cada 30 minutos reais
export const PARCELAS = [1, 3, 6, 12];
function ensureCC(s) { if (!s.cc) s.cc = { fatura: 0, parcels: [], nextClose: Date.now() + FATURA_MS }; return s.cc; }
export function ccOwed(s) { const c = s.cc; return c ? c.fatura + c.parcels.reduce((t, p) => t + p.amt * p.left, 0) : 0; }
export function ccAvail(s) { return Math.max(0, card(s).limit - ccOwed(s) - s.debt - (s.rot || 0)); }
export function setPay(s, mode, parc) { s.payMode = mode; if (parc) s.parc = parc; }
// ===== Cartões de bancos de jogadores =====
// Limite disponível = limite − usado na fatura − dívida que já virou empréstimo naquele banco
export const extAvail = (s, id) => { const k = (s.extCards || {})[id]; if (!k) return 0; const d = (s.bankDebts || {})[k.bank]; return Math.max(0, k.limit - k.used - (d ? d.owed : 0)); };
// quanto a forma de pagamento atual ainda permite gastar (null = dinheiro)
export function payAvail(s) {
  if (s.payMode === 'card') return ccAvail(s);
  if (String(s.payMode || '').startsWith('ext:')) return extAvail(s, s.payMode.slice(4));
  return null;
}
// Fatura dos cartões de outros bancos: paga o que der; o resto vira dívida com o banco (com os juros do cartão)
export function extCardTick(s) {
  const out = [];
  for (const [id, k] of Object.entries(s.extCards || {})) {
    if (Date.now() < (k.next || 0)) continue;
    k.next = Date.now() + FATURA_MS;
    if (k.used < 1) { k.used = 0; continue; }
    const pay = Math.min(k.used, Math.max(0, s.cash));
    s.cash -= pay;
    const rest = k.used - pay;
    k.used = 0;
    if (pay >= 1) out.push({ owner: k.owner, bank: k.bank, amount: Math.floor(pay), bankName: k.bankName, card: k.name });
    if (rest >= 1) { s.bankDebts = s.bankDebts || {}; const d = s.bankDebts[k.bank] || (s.bankDebts[k.bank] = { owner: k.owner, bankName: k.bankName, owed: 0, rate: k.rate, since: Date.now(), pend: 0 }); d.owed += rest; d.rate = Math.max(d.rate, k.rate); out.push({ late: rest, card: k.name }); }
  }
  return out;
}
export function payExtNow(s, id) {
  const k = (s.extCards || {})[id]; if (!k) return 'Cartão não encontrado';
  if (k.used < 1) return 'Nada a pagar';
  const pay = Math.min(k.used, Math.max(0, s.cash));
  if (pay < 1) return 'Dinheiro insuficiente';
  s.cash -= pay; k.used -= pay;
  return { owner: k.owner, bank: k.bank, amount: Math.floor(pay), bankName: k.bankName };
}
// Compra de consumo: dinheiro (sem cashback) ou cartão (com cashback, à vista ou parcelado)
function shop(s, amount) {
  amount = discPrice(s, amount); // desconto do status social
  if (String(s.payMode || '').startsWith('ext:')) {
    const id = s.payMode.slice(4), k = (s.extCards || {})[id];
    if (!k) { s.payMode = 'cash'; return spend(s, amount); }
    if (isBankrupt(s)) return 'Cartão bloqueado: você está falido(a). Pague com dinheiro.';
    if (amount > extAvail(s, id) + 1e-6) return `Limite do cartão ${k.name} insuficiente`;
    k.used += amount;
    s.extOut = s.extOut || []; s.extOut.push({ owner: k.owner, bank: k.bank, amount, rate: k.rate });
    s.stats.cardUse = (s.stats.cardUse || 0) + 1;
    return null;
  }
  if (s.payMode === 'card') {
    if (isBankrupt(s)) return 'Cartão bloqueado: você está falido(a). Pague com dinheiro.';
    const c = ensureCC(s);
    if (amount > ccAvail(s) + 1e-6) return 'Limite do cartão insuficiente';
    const n = s.parc || 1;
    if (n === 1) c.fatura += amount; else c.parcels.push({ amt: amount / n, left: n, n });
    s.cash += amount * card(s).cashback;
    s.stats.cardUse = (s.stats.cardUse || 0) + 1;
    return null;
  }
  return spend(s, amount);
}
// Fecha faturas vencidas: paga com o dinheiro; o que faltar vai para o rotativo (dívida com juros)
export function ccTick(s) {
  const c = s.cc; if (!c) return [];
  const out = []; let guard = 0;
  while (Date.now() >= c.nextClose && guard++ < 100) {
    let due = c.fatura; c.fatura = 0;
    const skip = c.paidAhead === c.nextClose; // parcela deste mês já foi antecipada
    if (!skip) c.parcels.forEach((p) => { due += p.amt; p.left--; });
    c.paidAhead = null;
    c.parcels = c.parcels.filter((p) => p.left > 0);
    c.nextClose += FATURA_MS;
    if (due <= 0.01) continue;
    const fromCash = Math.min(Math.max(0, s.cash), due);
    s.cash -= fromCash;
    const rest = due - fromCash;
    if (rest > 0.01) { s.rot = (s.rot || 0) + rest; debtLog(s, 'rot', rest, `Fatura de ${brl(due)} fechou e faltaram ${brl(rest)} na conta`); out.push({ late: rest, due }); } else out.push({ paid: due });
  }
  return out;
}
export const ccCurrent = (s) => (s.cc ? s.cc.fatura + s.cc.parcels.reduce((t, p) => t + p.amt, 0) : 0);
// all=false: paga a fatura atual (compras à vista + parcela deste mês); all=true: quita tudo, inclusive parcelas futuras
export function payFaturaNow(s, all = false) {
  const c = s.cc;
  const due = all ? ccOwed(s) : ccCurrent(s);
  if (!c || due <= 0.01) return 'Não há nada para pagar no cartão';
  if (s.cash < due - 0.01) return `Você precisa de ${Math.ceil(due).toLocaleString('pt-BR')} em dinheiro`;
  s.cash -= due;
  c.fatura = 0;
  if (all) c.parcels = [];
  else { c.parcels.forEach((p) => { p.left--; p.prepaid = (p.prepaid || 0) + 1; }); c.parcels = c.parcels.filter((p) => p.left > 0); c.paidAhead = c.nextClose; }
  return { paid: due };
}

export function startCourse(s, id) {
  const c = COURSES.find((x) => x.id === id);
  if (s.course) return 'Você já está estudando';
  if (s.edu.includes(id)) return 'Você já concluiu este curso';
  if (!courseReqOk(s, c)) return 'Requisito não concluído';
  const e = spend(s, c.cost); if (e) return e;
  s.course = { id, end: Date.now() + c.mins * 60_000, start: Date.now() };
  return null;
}
export const courseReqs = (c) => (Array.isArray(c.req) ? c.req : c.req ? [c.req] : []);
export const courseReqOk = (s, c) => courseReqs(c).every((r) => s.edu.includes(r)) && (!c.reqAny || c.reqAny.some((r) => s.edu.includes(r)));
export function checkCourse(s) {
  if (s.course && Date.now() >= s.course.end) {
    const c = COURSES.find((x) => x.id === s.course.id);
    const endedAt = s.course.end;
    s.edu.push(c.id);
    s.course = null;
    addXP(s, 40 + Math.round(Math.log10(c.cost) * 15));
    // fila: o próximo curso (já pago) começa assim que o anterior termina
    const q = s.courseQ || [];
    while (q.length) {
      const nid = q.shift();
      const n = COURSES.find((x) => x.id === nid);
      if (n && !s.edu.includes(n.id)) { s.course = { id: n.id, start: endedAt, end: endedAt + n.mins * 60_000 }; break; }
    }
    return c;
  }
  return null;
}
// ----- Fila de cursos (até 3, pagos na hora de entrar na fila) -----
export const COURSE_Q_MAX = 3;
const plannedEdu = (s) => [...s.edu, ...(s.course ? [s.course.id] : []), ...(s.courseQ || [])];
export const courseQueueReqOk = (s, c) => { const e = plannedEdu(s); return courseReqs(c).every((r) => e.includes(r)) && (!c.reqAny || c.reqAny.some((r) => e.includes(r))); };
export function queueCourse(s, id) {
  const c = COURSES.find((x) => x.id === id); if (!c) return 'Curso não encontrado';
  if (!s.course) return startCourse(s, id);
  s.courseQ = s.courseQ || [];
  if (plannedEdu(s).includes(id)) return 'Esse curso já está feito ou na fila';
  if (s.courseQ.length >= COURSE_Q_MAX) return `A fila aceita até ${COURSE_Q_MAX} cursos`;
  if (!courseQueueReqOk(s, c)) return 'Requisito não concluído (nem na fila)';
  const e = spend(s, c.cost); if (e) return e;
  s.courseQ.push(id);
  return null;
}
export function unqueueCourse(s, id) {
  const q = s.courseQ || [], i = q.indexOf(id);
  if (i < 0) return 'Não está na fila';
  // tira também quem dependia dele
  const removed = q.splice(i);
  for (const r of removed) { const c = COURSES.find((x) => x.id === r); if (c) s.cash += c.cost; }
  return null;
}
export function canTakeJob(s, j) {
  return j.edu.every((e) => s.edu.includes(e)) && level(s) >= j.lvl;
}
export function takeJob(s, id) {
  const j = JOBS.find((x) => x.id === id);
  if (!canTakeJob(s, j)) return 'Requisitos não atendidos';
  if (s.job !== id) { s.job = id; addXP(s, 25); }
  return null;
}

export function buyBiz(s, id, n) {
  const b = BUSINESSES.find((x) => x.id === id);
  const lvl = s.biz[id] || 0;
  if (lvl >= BIZ_MAX) return `${b.name} já está no nível máximo (${BIZ_MAX})`;
  if (n === 'max') n = bizMaxBuy(b, lvl, s.cash);
  n = Math.min(n, BIZ_MAX - lvl);
  if (n < 1) return 'Dinheiro insuficiente';
  const cost = bizCost(b, lvl, n);
  const e = spend(s, cost); if (e) return e;
  const before = nextMilestone(lvl);
  s.biz[id] = lvl + n;
  addXP(s, (lvl === 0 ? 30 : 0) + 2 * n + (before && lvl + n >= before ? 20 : 0));
  return null;
}

export function ownPct(s, sym) {
  const a = ASSETS.find((x) => x.sym === sym);
  const h = s.port[sym];
  return a && a.shares && h ? h.q / a.shares : 0;
}
export function ownTier(pct) { let t = null; for (const x of OWN_TIERS) if (pct >= x.min - 1e-12) t = x; return t; }
export const controlled = (s) => ASSETS.filter((a) => a.shares && ownPct(s, a.sym) >= 0.51 - 1e-12).length;
export function trade(s, mk, sym, qty, side) {
  const a = ASSETS.find((x) => x.sym === sym);
  const price = mk.price(sym);
  const h = s.port[sym] || (s.port[sym] = { q: 0, cost: 0 });
  if (!(qty > 0)) return 'Quantidade inválida';
  if (side === 'buy') {
    if (a.shares && h.q + qty > a.shares + 1e-6) return `Só restam ${Math.floor(a.shares - h.q).toLocaleString('pt-BR')} ações à venda`;
    const total = qty * price * (1 + TRADE_FEE);
    const e = spend(s, total); if (e) return e;
    h.cost += total; h.q += qty;
    s.stats.trades++;
    addXP(s, 3);
  } else {
    if (qty > h.q + 1e-9) return 'Você não tem tudo isso';
    const avg = h.cost / h.q;
    const gross = qty * price * (1 - TRADE_FEE);
    const ct = capTax(s, gross - avg * qty);
    const recv = gross - ct;
    const profit = recv - avg * qty;
    h.cost -= avg * qty; h.q -= qty;
    if (h.q < 1e-9) { h.q = 0; h.cost = 0; }
    s.cash += recv;
    s.stats.trades++;
    s.stats.tradeProfit += profit;
    s.stats.bestTrade = Math.max(s.stats.bestTrade, profit);
    if (profit > 0) addXP(s, 5 + Math.min(60, Math.round(Math.log10(1 + profit) * 4)));
    return { profit, tax: ct };
  }
  return null;
}
export const isCrypto = (sym) => CRYPTOS.some((c) => c.sym === sym);

// Prazos: quanto mais tempo preso, mais rende (multiplicador sobre o CDI). mins = minutos reais
export const TERMS = {
  cdb: [{ mins: 15, rate: 1.0 }, { mins: 30, rate: 1.1 }, { mins: 60, rate: 1.2 }],
  tes: [{ mins: 60, rate: 1.25 }, { mins: 120, rate: 1.35 }, { mins: 240, rate: 1.5 }],
};
const defRate = (kind) => (kind === 'cdb' ? 1.1 : 1.3); // aplicações antigas
export const fixedRate = (kind, x) => x.rate || defRate(kind);
export function applyFixed(s, kind, amt, term = 0) {
  if (!(amt > 0)) return 'Valor inválido';
  const e = spend(s, amt); if (e) return e;
  if (kind === 'poup') s.poup += amt;
  else {
    const t = TERMS[kind][term] || TERMS[kind][0];
    s[kind].push({ amt, principal: amt, start: Date.now(), until: Date.now() + t.mins * 60_000, rate: t.rate, mins: t.mins });
  }
  addXP(s, 2);
  return null;
}
export function withdrawPoup(s, amt) {
  amt = Math.min(amt, s.poup);
  s.poup -= amt; s.cash += amt;
  return null;
}
// Resgate: no prazo recebe tudo; antes do prazo recebe só o valor aplicado (perde o rendimento)
export function redeem(s, kind, i, early = false) {
  const list = s[kind];
  const x = list[i];
  if (!x) return 'Aplicação não encontrada';
  const ready = Date.now() >= x.until;
  if (!ready && !early) return 'Ainda está no prazo de carência';
  list.splice(i, 1);
  const got = ready ? x.amt : Math.min(x.amt, x.principal || x.amt);
  s.cash += got;
  return { got, lost: x.amt - got };
}

// Cada unidade a mais do mesmo imóvel custa 15% mais caro (como os negócios). Sem isso, imóveis de preço fixo e
// retorno fixo cresciam sem limite (exploit de dinheiro infinito).
export const PROP_GROWTH = 1.15;
export const propPrice = (s, mk, p) => p.cost * mk.realEstateIndex() * Math.pow(PROP_GROWTH, s.props[p.id] || 0);
export function buyProp(s, mk, id) {
  const p = PROPERTIES.find((x) => x.id === id);
  const price = propPrice(s, mk, p);
  if (!isFinite(price)) return 'Você já tem unidades demais desse imóvel';
  const e = spend(s, price); if (e) return e;
  s.props[id] = (s.props[id] || 0) + 1;
  addXP(s, 20);
  return null;
}
export function sellProp(s, mk, id) {
  const p = PROPERTIES.find((x) => x.id === id);
  if (!s.props[id]) return 'Você não tem este imóvel';
  s.props[id]--;
  s.cash += p.cost * mk.realEstateIndex() * 0.97;
  return null;
}

export function buyGood(s, id) {
  const g = GOOD[id];
  if (s.goods[id]) return 'Você já tem';
  const e = shop(s, g.cost); if (e) return e;
  s.goods[id] = Date.now();
  addXP(s, 15 + g.prestige);
  return null;
}
export function sellGood(s, id) {
  const g = GOOD[id];
  if (!s.goods[id]) return 'Você não tem';
  delete s.goods[id];
  s.cash += g.cost * sellRate(g);
  return null;
}

export function borrow(s, amt) {
  const lim = card(s).limit;
  if (isBankrupt(s)) return 'Banco não empresta para quem está falido(a)';
  if (!(amt > 0)) return 'Valor inválido';
  if (s.debt + (s.rot || 0) + amt > lim + 1e-6) return (s.rot || 0) >= 1 ? 'Acima do limite (o rotativo do cartão também ocupa o limite)' : 'Acima do limite do seu cartão';
  s.debt += amt; s.cash += amt;
  debtLog(s, 'loan', amt, `Empréstimo que você pegou: ${brl(amt)}`);
  s.stats.loans++;
  return null;
}
export function repay(s, amt) {
  // "Tudo" pode vir com o valor arredondado da tela: se faltar só centavos/juros do último segundo, quita tudo
  if (amt >= s.debt * 0.995 || s.debt - amt < 1) amt = Math.max(amt, s.debt);
  amt = Math.min(amt, s.debt, s.cash);
  if (!(amt > 0)) return 'Nada a pagar';
  s.debt -= amt; s.cash -= amt;
  if (s.debt < 0.01) s.debt = 0;
  return null;
}

// Atualiza cartão e patrimônio máximo. Retorna o novo cartão se subiu
export function checkCard(s, nw) {
  s.peakNW = Math.max(s.peakNW || 0, nw);
  let idx = s.cardMax;
  while (idx + 1 < CARDS.length && s.peakNW >= CARDS[idx + 1].min) idx++;
  if (idx > s.cardMax) {
    const gained = idx - s.cardMax;
    s.cardMax = idx;
    addXP(s, 60 * gained);
    return CARDS[idx];
  }
  return null;
}

// ---------- Conquistas ----------
const bizCount = (s) => Object.values(s.biz).filter((x) => x > 0).length;
const bizLevels = (s) => Object.values(s.biz).reduce((a, b) => a + b, 0);
const propCount = (s) => Object.values(s.props).reduce((a, b) => a + b, 0);
const hasCrypto = (s) => CRYPTOS.some((c) => s.port[c.sym] && s.port[c.sym].q > 0);
const sectorsHeld = (s) => new Set(ASSETS.filter((a) => s.port[a.sym] && s.port[a.sym].q > 0).map((a) => a.sector)).size;

// Condição que precisa durar um tempo (evita depositar/sacar ou emprestar/quitar no mesmo minuto)
function heldFor(s, key, ok, mins) { s.held = s.held || {}; if (!ok) { s.held[key] = 0; return false; } s.held[key] = s.held[key] || Date.now(); return Date.now() - s.held[key] >= mins * 60_000; }
export const ACHIEVEMENTS = [
  { id: 'appbuyer', icon: '🛍️', name: 'Cliente fiel', desc: 'Compre 10 produtos em apps de outros jogadores', test: (s) => (s.stats.appBuys || 0) >= 10 },
  { id: 'rip', icon: '🪦', name: 'R.I.P.', desc: 'Morreu e renasceu (cuide melhor da saúde!)', test: (s) => (s.deaths || 0) >= 1 },
  { id: 'saudavel', icon: '🥗', name: 'Vida saudável', desc: 'Compre 50 itens no Mercado ou na Farmácia', test: (s) => (s.stats.care || 0) >= 50 },
  { id: 'estudo1', icon: '📘', name: 'De volta aos estudos', desc: 'Conclua seu primeiro curso', test: (s) => s.edu.length >= 1 },
  { id: 'emprego', icon: '💼', name: 'Carteira assinada', desc: 'Troque de emprego', test: (s) => s.job !== (s.startJob || 'entregador') },
  { id: 'empresa1', icon: '🥟', name: 'Primeiro Negócio', desc: 'Abra seu primeiro negócio', test: (s) => bizCount(s) >= 1 },
  { id: 'empresa3', icon: '🏪', name: 'Grupo empresarial', desc: 'Tenha 3 tipos de empresa', test: (s) => bizCount(s) >= 3 },
  { id: 'empresa6', icon: '🏭', name: 'Rede de Negócios', desc: 'Tenha 6 tipos de negócio', test: (s) => bizCount(s) >= 6 },
  { id: 'empresa12', icon: '🌐', name: 'Império total', desc: 'Tenha todos os tipos de negócio', test: (s) => bizCount(s) >= BUSINESSES.length },
  { id: 'niveis100', icon: '⬆️', name: 'Expansão', desc: 'Some 100 níveis em empresas', test: (s) => bizLevels(s) >= 100 },
  { id: 'niveis500', icon: '🚀', name: 'Expansão agressiva', desc: 'Some 500 níveis em empresas', test: (s) => bizLevels(s) >= 500 },
  { id: 'acao1', icon: '📈', name: 'Investidor iniciante', desc: 'Compre sua primeira ação', test: (s) => s.stats.trades >= 1 },
  { id: 'lucro1', icon: '💹', name: 'Comprou barato, vendeu caro', desc: 'Lucre R$ 1 mil em uma única venda', test: (s) => s.stats.bestTrade >= 1000 },
  { id: 'lucro2', icon: '🐂', name: 'Lobo da Bolsa', desc: 'Lucre R$ 1 mi em uma única venda', test: (s) => s.stats.bestTrade >= 1e6 },
  { id: 'acionista10', icon: '🪑', name: 'Conselheiro', desc: 'Tenha 10% de uma empresa da bolsa', test: (s) => ASSETS.some((a) => a.shares && ownPct(s, a.sym) >= 0.1) },
  { id: 'controlador', icon: '👑', name: 'Dono da empresa', desc: 'Tenha 51% de uma empresa da bolsa', test: (s) => controlled(s) >= 1 },
  { id: 'controlador5', icon: '🏛️', name: 'Holding bilionária', desc: 'Controle 5 empresas da bolsa', test: (s) => controlled(s) >= 5 },
  { id: 'trader', icon: '🧾', name: 'Day trader', desc: 'Faça 100 operações', test: (s) => s.stats.trades >= 100 },
  { id: 'diversif', icon: '🧺', name: 'Não coloque os ovos na mesma cesta', desc: 'Tenha ações de 5 setores diferentes', test: (s) => sectorsHeld(s) >= 5 },
  { id: 'cripto', icon: '🪙', name: 'To the moon', desc: 'Compre uma criptomoeda', test: hasCrypto },
  { id: 'divs', icon: '💸', name: 'Vivendo de dividendos', desc: 'Receba R$ 100 mil em dividendos', test: (s) => s.stats.divs >= 1e5 },
  { id: 'reserva', icon: '🐷', name: 'Reserva de emergência', desc: 'Mantenha R$ 50 mil na poupança por 30 min', test: (s) => heldFor(s, 'poupT', s.poup >= 5e4, 30) },
  { id: 'tesouro', icon: '🏛️', name: 'Pensando no futuro', desc: 'Invista no Tesouro', test: (s) => s.tes.length > 0 },
  { id: 'imovel1', icon: '🔑', name: 'Senhorio', desc: 'Compre um imóvel para alugar', test: (s) => propCount(s) >= 1 },
  { id: 'imovel10', icon: '🏙️', name: 'Barão imobiliário', desc: 'Tenha 10 imóveis alugados', test: (s) => propCount(s) >= 10 },
  { id: 'carro', icon: '🚗', name: 'Habilitado', desc: 'Compre um carro', test: (s) => GOODS.veiculos.some((g) => s.goods[g.id] && !['pedala', 'trovao'].includes(g.brand)) },
  { id: 'casa', icon: '🏠', name: 'Adeus, aluguel', desc: 'Compre sua moradia', test: (s) => !!homeOf(s) },
  { id: 'mansao', icon: '🏰', name: 'Vida de rico', desc: 'Compre uma mansão', test: (s) => ['mansao', 'fazenda', 'mansaopraia', 'castelo', 'ilha', 'lua'].some((g) => s.goods[g]) },
  { id: 'jato', icon: '🛩️', name: 'Ponte aérea', desc: 'Compre um jatinho', test: (s) => !!s.goods.jato },
  { id: 'ilha', icon: '🏝️', name: 'Dono do paraíso', desc: 'Compre uma ilha particular', test: (s) => !!s.goods.ilha },
  { id: 'emprestimo', icon: '🏦', name: 'Alavancado', desc: 'Fique com um empréstimo por 10 min', test: (s) => heldFor(s, 'debtT', s.stats.loans >= 1 && s.debt >= 1, 10) },
  { id: 'ceo', icon: '🏆', name: 'Topo da carreira', desc: 'Torne-se CEO', test: (s) => s.job === 'ceo' },
  { id: 'doutor', icon: '🎓', name: 'Doutor(a)', desc: 'Conclua um doutorado', test: (s) => s.edu.includes('doutorado') },
  { id: 'juiz', icon: '⚖️', name: 'Meritíssimo(a)', desc: 'Torne-se juiz(a)', test: (s) => s.job === 'juiz' || s.job === 'desembargador' },
  { id: 'jaleco', icon: '🩺', name: 'De jaleco', desc: 'Torne-se médico(a)', test: (s) => ['medico', 'cirurgiao'].includes(s.job) },
  { id: 'espaco', icon: '👩‍🚀', name: 'Rumo às estrelas', desc: 'Torne-se astronauta', test: (s) => s.job === 'astronauta' },
  { id: 'mil', icon: '💵', name: 'Primeiros 10 mil', desc: 'Patrimônio de R$ 10 mil', test: (s) => s.peakNW >= 1e4 },
  { id: 'milhao', icon: '💰', name: 'Milionário', desc: 'Patrimônio de R$ 1 milhão', test: (s) => s.peakNW >= 1e6 },
  { id: 'bilhao', icon: '🤑', name: 'Bilionário', desc: 'Patrimônio de R$ 1 bilhão', test: (s) => s.peakNW >= 1e9 },
  { id: 'trilhao', icon: '👑', name: 'Trilionário', desc: 'Patrimônio de R$ 1 trilhão', test: (s) => s.peakNW >= 1e12 },
  { id: 'evento5', icon: '📨', name: 'Faro para negócios', desc: 'Aceite 5 oportunidades', test: (s) => (s.stats.events || 0) >= 5 },
  { id: 'evento25', icon: '🦊', name: 'Raposa dos negócios', desc: 'Aceite 25 oportunidades', test: (s) => (s.stats.events || 0) >= 25 },
  { id: 'amor1', icon: '💘', name: 'Primeiro encontro', desc: 'Saia com alguém', test: (s) => !!s.love && s.love.stage >= 1 },
  { id: 'amor2', icon: '💑', name: 'Namorando', desc: 'Comece um namoro', test: (s) => !!s.love && s.love.stage >= 2 },
  { id: 'casado', icon: '💒', name: 'Felizes para sempre', desc: 'Case-se', test: (s) => !!s.love && s.love.stage >= 4 },
  { id: 'viagem1', icon: '🧳', name: 'Pé na estrada', desc: 'Faça sua primeira viagem', test: (s) => tripsVisited(s) >= 1 },
  { id: 'viagem5', icon: '🗺️', name: 'Viajante', desc: 'Conheça 5 destinos', test: (s) => tripsVisited(s) >= 5 },
  { id: 'passaporte', icon: '🛂', name: 'Passaporte lotado', desc: 'Conheça todos os destinos', test: (s) => tripsVisited(s) >= TRIPS.length },
  { id: 'estilo1', icon: '👗', name: 'Estiloso', desc: 'Tenha 100 de estilo', test: (s) => styleOf(s) >= 100 },
  { id: 'estilo2', icon: '🕴️', name: 'Ícone da moda', desc: 'Tenha 1.000 de estilo', test: (s) => styleOf(s) >= 1000 },
  { id: 'viagem20', icon: '🌎', name: 'Cidadão do mundo', desc: 'Conheça 20 destinos', test: (s) => tripsVisited(s) >= 20 },
  { id: 'cassino1', icon: '🎰', name: 'Apostador', desc: 'Jogue no cassino', test: (s) => !!s.casino && s.casino.n >= 1 },
  { id: 'jackpot', icon: '7️⃣', name: 'JACKPOT!', desc: 'Tire 7️⃣7️⃣7️⃣ no caça-níquel', test: (s) => !!s.casino && !!s.casino.jackpot },
  { id: 'sortudo', icon: '🍀', name: 'Sortudo', desc: 'Ganhe 30x a aposta numa jogada', test: (s) => !!s.casino && s.casino.bestMult >= 30 },
  { id: 'cartao1', icon: '💳', name: 'Passa no crédito', desc: 'Faça uma compra no cartão', test: (s) => (s.stats.cardUse || 0) >= 1 },
  { id: 'fundador', icon: '🏢', name: 'Fundador(a)', desc: 'Funde sua própria empresa', test: (s) => !!s.corp || (s.companies || []).length >= 1 },
  { id: 'ipo', icon: '🔔', name: 'Toque do sino', desc: 'Abra o capital da sua empresa na bolsa', test: (s) => (!!s.corp && !!s.corp.ipoAt) || (s.companies || []).some((c) => c.ipoAt) },
  { id: 'empresario', icon: '🏭', name: 'Fundador(a)', desc: 'Crie sua própria empresa (Minhas Empresas)', test: (s) => (s.companies || []).length >= 1 },
  { id: 'lancamento', icon: '🚀', name: 'Lançamento!', desc: 'Lance um produto da sua empresa', test: (s) => (s.companies || []).some((c) => c.products.length) },
  { id: 'conglomerado', icon: '🌐', name: 'Conglomerado', desc: 'Tenha 3 empresas ao mesmo tempo', test: (s) => (s.companies || []).length >= 3 },
  { id: 'vendeu_jogador', icon: '🛒', name: 'Marca famosa', desc: 'Venda um produto para outro jogador', test: (s) => (s.stats.pSales || 0) >= 1 },
  { id: 'socio_familia', icon: '🤝', name: 'Sócio(a) da família', desc: 'Compre ações da empresa de um amigo', test: (s) => Object.keys(s.fport || {}).length >= 1 },
  { id: 'precavido', icon: '🛡️', name: 'Precavido(a)', desc: 'Tenha 3 seguros ao mesmo tempo', test: (s) => Object.keys(s.ins || {}).length >= 3 },
  { id: 'salvo_seguro', icon: '☂️', name: 'Salvo pelo seguro', desc: 'Economize R$ 100 mil com seguros', test: (s) => (s.stats.insSaved || 0) >= 1e5 },
  { id: 'lendaria1', icon: '🌟', name: 'Lendário(a)', desc: 'Compre uma skin lendária', test: (s) => Object.keys(s.legends || {}).length >= 1 },
  { id: 'lendaria5', icon: '🏯', name: 'Colecionador(a) de lendas', desc: 'Tenha 5 skins lendárias', test: (s) => Object.keys(s.legends || {}).length >= 5 },
  { id: 'nivel10', icon: '⭐', name: 'Experiente', desc: 'Alcance o nível 10', test: (s) => level(s) >= 10 },
  { id: 'nivel25', icon: '🌟', name: 'Lenda', desc: 'Alcance o nível 25', test: (s) => level(s) >= 25 },
];

export function checkAchievements(s) {
  const got = [];
  for (const a of ACHIEVEMENTS) {
    if (!s.ach[a.id] && a.test(s)) {
      s.ach[a.id] = Date.now();
      addXP(s, 80);
      got.push(a);
    }
  }
  return got;
}

// ---------- Oportunidades e imprevistos (acontecimentos da vida) ----------
// Cada acontecimento vira um objeto simples (salvo no save) com os efeitos de aceitar (yes) e recusar/ignorar (no).
// Efeitos: cash (+ganho), pay (custo obrigatório), buff {id, mult, mins}, pending {amt, mins, p, label}, aff, xp, good, rest, chance {p, win, lose}, msg
const MIN = 60_000;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const ownedBiz = (s) => BUSINESSES.filter((b) => s.biz[b.id]);
// O que a pessoa realmente tem (para os acontecimentos combinarem com a vida dela)
const bestOwned = (s, list) => list.filter((g) => s.goods[g.id]).sort((a, b) => b.cost - a.cost)[0] || null;
const myCar = (s) => bestOwned(s, GOODS.veiculos.filter((g) => !['pedala', 'trovao'].includes(g.brand)));
const myMoto = (s) => bestOwned(s, GOODS.veiculos.filter((g) => g.brand === 'trovao'));
const myBoat = (s) => bestOwned(s, GOODS.ceumar.filter((g) => ['jetski', 'lancha', 'veleiro', 'iate', 'megaiate', 'submarino'].includes(g.id)));
const myAircraft = (s) => bestOwned(s, GOODS.ceumar.filter((g) => ['heli', 'jato', 'aviao'].includes(g.id)));
const R = (x) => Math.max(1, Math.round(x));
const money0 = (n) => 'R$ ' + Number(n).toLocaleString('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });

function eventPool(s, mk) {
  const ib = incomeBreakdown(s, mk);
  const net = Math.max(60, ib.net);
  const day = net;               // "um dia" de renda
  const cash = Math.max(0, s.cash);
  const owned = ownedBiz(s);
  const b = owned.length ? pick(owned) : null;
  const bp = b ? bizProfit(s, b, mk) : 0;
  const L = s.love;
  const job = JOBS.find((j) => j.id === s.job);
  const E = [];
  const add = (w, ev) => E.push({ w, ev });

  // Greve nas suas empresas (Minhas Empresas)
  const staffed = (s.companies || []).filter((c) => c.products.length && STAFF.reduce((t, r) => t + (c.staff[r.id] || 0), 0) >= 5 && !((c.strikeUntil || 0) > Date.now()));
  if (staffed.length) {
    const c = staffed[Math.floor(Math.random() * staffed.length)];
    const st = compStats(s, c, mk);
    add(2, { k: 'greve_emp', icon: '🪧', title: `Greve na ${c.name}`, text: `Os funcionários da ${c.name} querem 10% de aumento (+${money0(st.cost * 0.1)}/dia em salários, para sempre). Se negar, a produção para por 1 hora.`, yes: 'Dar 10% de aumento', no: 'Negar', fx: { compRaise: { id: c.id, v: 0.1 }, xp: 5, msg: '🤝 Acordo fechado! Salários +10%.' }, nofx: { compStrike: { id: c.id, mins: 60 }, msg: `🪧 Greve! A ${c.name} parou por 1 hora.` } });
  }

  // ===== Boas notícias (só receber) =====
  add(3, { k: 'heranca', icon: '🎁', title: 'Herança inesperada', text: 'Um tio-avô distante deixou uma herança para você!', gain: R(day * 25), yes: 'Receber', fx: { cash: R(day * 25) } });
  add(4, { k: 'rua', icon: '💵', title: 'Achou dinheiro na rua', text: 'Você encontrou umas notas dobradas na calçada. Ninguém por perto…', gain: R(day * 2), yes: 'Guardar', fx: { cash: R(day * 2) } });
  add(3, { k: 'restituicao', icon: '🧾', title: 'Restituição do imposto', text: 'A Receita liberou sua restituição do imposto de renda!', gain: R(day * 8), yes: 'Receber', fx: { cash: R(day * 8) } });
  if (!['entregador', 'influencer', 'garcom'].includes(s.job)) add(3, { k: 'bonus', icon: '🏅', title: 'Bônus no trabalho', text: `Seu chefe gostou do seu trabalho como ${job.name} e liberou um bônus!`, gain: R(salary(s) * 10), yes: 'Uhuu!', fx: { cash: R(salary(s) * 10), xp: 10 } });
  add(2, { k: 'bolao', icon: '🎱', title: 'Bolão do trabalho', text: 'O bolão da firma acertou a quina! Sua parte chegou.', gain: R(day * 15), yes: 'Receber', fx: { cash: R(day * 15) } });
  add(3, { k: 'brecho', icon: '📦', title: 'Desapego', text: 'Você vendeu umas coisas velhas que estavam encostadas.', gain: R(day * 3), yes: 'Vender tudo', fx: { cash: R(day * 3) } });
  add(2, { k: 'concurso', icon: '🍰', title: 'Campeão de culinária', text: 'Seu bolo ganhou o concurso do bairro!', gain: R(day * 4), yes: 'Pegar o prêmio', fx: { cash: R(day * 4), xp: 15 } });
  add(2, { k: 'sorteio', icon: '🛒', title: 'Sorteio do mercado', text: 'Sua nota fiscal foi sorteada na promoção do supermercado!', gain: R(day * 6), yes: 'Receber', fx: { cash: R(day * 6) } });
  add(2, { k: 'indenizacao', icon: '⚖️', title: 'Ganhou o processo', text: 'Aquela empresa que te cobrou errado perdeu na justiça e vai te indenizar.', gain: R(day * 12), yes: 'Receber', fx: { cash: R(day * 12) } });
  if (owned.length) add(3, { k: 'viral', icon: '📲', title: 'Viralizou!', text: 'Um vídeo sobre seus negócios viralizou! Todos lucram +50% por 30 min.', yes: 'Aproveitar', fx: { buff: { id: '*', mult: 1.5, mins: 30 } } });
  if (b) add(2, { k: 'vip', icon: '🤵', title: 'Cliente VIP', text: `Um cliente milionário fez uma encomenda enorme na sua ${b.name}.`, gain: R(bp * 40), yes: 'Atender', fx: { cash: R(bp * 40), xp: 10 } });

  // ===== Imprevistos (pagar) =====
  add(3, { k: 'dentista', icon: '🦷', title: 'Dor de dente', text: 'Acordou com dor de dente. Não tem jeito: dentista!', pay: R(day * 3), yes: 'Pagar', fx: {} });
  add(3, { k: 'celular', icon: '📱', title: 'Celular quebrou', text: 'O celular caiu de cara no chão. Tela trincada!', pay: R(day * 4), yes: 'Consertar', fx: {} });
  add(2, { k: 'geladeira', icon: '🧊', title: 'Geladeira pifou', text: 'A geladeira parou de gelar bem no calor.', pay: R(day * 6), yes: 'Comprar outra', fx: {} });
  add(2, { k: 'aniversario', icon: '🎂', title: 'Aniversário de amigo', text: 'É aniversário do seu melhor amigo. Vai dar presente, né?', pay: R(day * 2), yes: 'Dar presente', no: 'Esquecer…', fx: { xp: 5 }, nofx: { msg: '😅 Seu amigo ficou chateado…' } });
  add(2, { k: 'casamentoamigo', icon: '💒', title: 'Casamento de amigo', text: 'Você foi convidado(a) para ser padrinho/madrinha! Terno, presente e festa…', pay: R(day * 8), yes: 'Ir ao casamento', no: 'Dar uma desculpa', fx: { xp: 15, rest: 60 }, nofx: { msg: '😬 Pegou mal faltar…' } });
  const car = myCar(s), moto = myMoto(s), boat = myBoat(s), air = myAircraft(s);
  const road = car || moto;
  if (road) {
    add(3, { k: 'multa', icon: '🚓', title: 'Multa de trânsito', text: `Chegou uma multa por excesso de velocidade com ${car ? 'seu' : 'sua'} ${road.name}. Pagar com desconto agora?`, pay: R(day * 3), yes: 'Pagar com desconto', no: 'Pagar depois', fx: {}, nofx: { pay: R(day * 5), msg: '🚓 Pagou a multa cheia.' } });
    add(2, { k: 'pneu', icon: '🛞', title: 'Pneu furado', text: `Furou o pneu ${car ? 'do seu' : 'da sua'} ${road.name} no meio do caminho. Guincho e borracharia!`, pay: R(day * 2), yes: 'Pagar', fx: {} });
  }
  if (!vit(s).sick) {
    add(2, { k: 'gripe', icon: '🤧', title: 'Você pegou uma gripe', text: 'Espirros, nariz entupido e corpo mole… Sua vida vai caindo até você tomar um Antigripal (Farmácia).', forced: true, yes: 'Vou me cuidar', fx: { sick: 'gripe' } });
    add(1, { k: 'virose', icon: '🤢', title: 'Virose!', text: 'Aquele lanche de rua não caiu bem… Sua vida cai rápido até você tomar Soro + Probiótico (Farmácia).', forced: true, yes: 'Vou me cuidar', fx: { sick: 'virose' } });
    add(2, { k: 'enxaqueca', icon: '🤕', title: 'Crise de enxaqueca', text: 'Uma dor de cabeça forte não passa. Sua vida cai devagar até você tomar um Analgésico (Farmácia).', forced: true, yes: 'Vou me cuidar', fx: { sick: 'enxaqueca' } });
  }
  if (car) add(1, { k: 'roubo_carro', icon: '🚨', title: 'Carro roubado!', text: `Levaram seu ${car.name} durante a noite!`, forced: true, car: car.id, yes: 'Que tristeza…', fx: { loseGood: car.id, msg: `😭 Você perdeu seu ${car.name}.` } });
  add(2, { k: 'hospital', icon: '🏥', title: 'Internação', text: 'Uma virose forte te levou ao hospital por alguns dias.', pay: R(day * 12), yes: 'Pagar o hospital', fx: {} });
  add(1, { k: 'acidente', icon: '🤕', title: 'Acidente', text: 'Você escorregou na escada e quebrou o braço. Tratamento e fisioterapia…', pay: R(day * 9), yes: 'Pagar tratamento', fx: {} });
  if (car) {
    add(2, { k: 'granizo', icon: '🌨️', title: 'Chuva de granizo', text: `Uma chuva de granizo amassou seu ${car.name} todo.`, pay: R(Math.max(day * 4, car.cost * 0.01)), yes: 'Funilaria', fx: {} });
    add(1, { k: 'revisao', icon: '🔧', title: 'Revisão do carro', text: `Chegou a hora da revisão do seu ${car.name}. Fazer agora evita prejuízo maior depois (30% de chance de quebrar feio).`, cost: R(Math.max(day * 2, car.cost * 0.004)), yes: 'Fazer revisão', no: 'Deixar pra depois', fx: { msg: '🔧 Carro revisado, tudo certo!' }, nofx: { chance: { p: 0.7, win: { msg: '😅 Desta vez deu sorte…' }, lose: { pay: R(Math.max(day * 6, car.cost * 0.02)), msg: '💥 O carro quebrou! Conserto caro.' } } } });
  }
  if (moto) add(1, { k: 'capacete', icon: '🪖', title: 'Capacete rachado', text: `O capacete que você usa com a ${moto.name} rachou. Segurança em primeiro lugar!`, pay: R(day * 1.5), yes: 'Comprar outro', fx: {} });
  if (boat) add(2, { k: 'marina', icon: '⚓', title: 'Taxa da marina', text: `A marina cobrou a taxa anual de ${boat.name}.`, pay: R(Math.max(day * 3, boat.cost * 0.005)), yes: 'Pagar', fx: {} });
  if (air) add(2, { k: 'hangar', icon: '🛫', title: 'Manutenção da aeronave', text: `${air.name} precisa da manutenção obrigatória de voo.`, pay: R(Math.max(day * 5, air.cost * 0.004)), yes: 'Pagar', fx: {} });
  if (!road && !air) add(2, { k: 'onibus', icon: '🚌', title: 'Greve de ônibus', text: 'Greve no transporte público! Vai de táxi para o trabalho?', cost: R(day * 0.8), yes: 'Pegar táxi', no: 'Faltar ao trabalho', fx: { msg: '🚕 Chegou no horário!' }, nofx: { pay: R(salary(s) * 2), msg: '📉 Faltou e teve o dia descontado.' } });
  if (homeOf(s)) {
    add(1, { k: 'incendio', icon: '🔥', title: 'Princípio de incêndio', text: `Um curto-circuito causou um incêndio na sua ${homeOf(s).name}!`, pay: R(Math.max(day * 10, homeOf(s).cost * 0.03)), yes: 'Reformar', fx: {} });
    add(1, { k: 'assalto', icon: '🦹', title: 'Casa assaltada', text: 'Enquanto você viajava, entraram na sua casa e levaram TV e eletrônicos.', pay: R(day * 8), yes: 'Repor tudo', fx: {} });
    add(3, { k: 'vazamento', icon: '🚿', title: 'Vazamento em casa', text: 'Um cano estourou e alagou a cozinha!', pay: R(day * 5), yes: 'Chamar encanador', fx: {} });
    add(2, { k: 'iptu', icon: '🏛️', title: 'IPTU chegou', text: 'Chegou o carnê do IPTU da sua casa.', pay: R(day * 6), yes: 'Pagar', fx: {} });
  } else {
    add(2, { k: 'reajuste', icon: '📈', title: 'Aluguel reajustado', text: 'O dono do quarto que você aluga cobrou um reajuste atrasado.', pay: R(day * 3), yes: 'Pagar', fx: {} });
  }

  // ===== Escolhas de risco =====
  if (b) {
    add(3, { k: 'influ', icon: '🤳', title: 'Influenciador famoso', text: `Um influenciador quer divulgar sua ${b.name}. O lucro dela dobra por 30 min.`, cost: R(bp * 15), yes: 'Fechar parceria', no: 'Dispensar', fx: { buff: { id: b.id, mult: 2, mins: 30 }, xp: 10 } });
    add(3, { k: 'reparo', icon: '🔧', title: 'Equipamento quebrado', text: `A ${b.name} quebrou um equipamento! Sem conserto, o lucro dela cai pela metade por 1 hora.`, cost: R(bp * 8), yes: 'Consertar', no: 'Deixar quebrado', fx: { msg: '🔧 Consertado!' }, nofx: { buff: { id: b.id, mult: 0.5, mins: 60 }, msg: '😬 Lucro do negócio pela metade por 1h.' } });
    add(2, { k: 'fiscal', icon: '🕵️‍♂️', title: 'Fiscalização surpresa', text: `A vigilância apareceu na ${b.name}. Pagar a taxa de regularização agora ou arriscar a interdição (50% de chance de fechar por 40 min)?`, cost: R(bp * 6), yes: 'Regularizar', no: 'Arriscar', fx: {}, nofx: { chance: { p: 0.5, win: { msg: '😅 Ufa, passou na fiscalização!' }, lose: { buff: { id: b.id, mult: 0, mins: 40 }, msg: '🚫 Negócio interditado por 40 min!' } } } });
    add(1, { k: 'greve_geral', icon: '✊', title: 'Greve geral!', text: 'Uma greve geral parou a cidade. Pagando um bônus de emergência aos funcionários, seus negócios seguem abertos; senão, todos rendem a metade por 30 min.', cost: R(owned.reduce((t, x) => t + bizProfit(s, x, mk), 0) * 4), yes: 'Pagar bônus', no: 'Fechar as portas', fx: { msg: '🤝 Negócios abertos durante a greve!' }, nofx: { buff: { id: '*', mult: 0.5, mins: 30 }, msg: '✊ Greve geral: negócios a 50% por 30 min.' } });
    add(2, { k: 'greve', icon: '🪧', title: 'Funcionários insatisfeitos', text: `Os funcionários da ${b.name} pedem aumento. Sem acordo, a produção cai 40% por 1h.`, cost: R(bp * 10), yes: 'Dar aumento', no: 'Negar', fx: { buff: { id: b.id, mult: 1.15, mins: 60 }, msg: '🤝 Equipe motivada: +15% por 1h!' }, nofx: { buff: { id: b.id, mult: 0.6, mins: 60 }, msg: '🪧 Greve! Produção -40% por 1h.' } });
    add(2, { k: 'apagao', icon: '🔌', title: 'Apagão na cidade', text: 'Um apagão vai derrubar o movimento dos seus negócios por 30 min. Alugar um gerador?', cost: R(ib.biz * 5), yes: 'Alugar gerador', no: 'Esperar a luz voltar', fx: { msg: '🔌 Gerador ligado, tudo funcionando!' }, nofx: { buff: { id: '*', mult: 0.6, mins: 30 }, msg: '🕯️ Negócios a 60% por 30 min.' } });
    if (owned.length >= 2) add(2, { k: 'feira', icon: '🎪', title: 'Feira de negócios', text: 'Montar um estande na feira da cidade aumenta o lucro de TODOS os seus negócios em 25% por 40 min.', cost: R(ib.biz * 12), yes: 'Montar estande', no: 'Não ir', fx: { buff: { id: '*', mult: 1.25, mins: 40 } } });
  }
  if (cash > 2000) {
    add(3, { k: 'estoque', icon: '📦', title: 'Queima de estoque', text: 'Um atacadista em apuros vende mercadoria baratíssima. Revendendo, você recebe <b>+40%</b> em 20 minutos. Garantido!', cost: R(cash * 0.08), yes: 'Comprar lote', no: 'Passar', fx: { pending: { mult: 1.4, mins: 20, p: 1, label: 'Venda do estoque' } } });
    add(2, { k: 'amigo', icon: '🙋', title: 'Amigo pedindo ajuda', text: 'Um amigo pede um empréstimo e promete devolver <b>o dobro</b> em 1 hora. Ele é meio enrolado… (65% de chance).', cost: R(cash * 0.1), yes: 'Emprestar', no: 'Recusar', fx: { pending: { mult: 2, mins: 60, p: 0.65, label: 'Seu amigo' } } });
    add(2, { k: 'startup', icon: '🦄', title: 'Startup de um conhecido', text: 'Um conhecido quer investidores para um app. 25% de chance de virar <b>6x</b> em 1 hora — ou perder tudo.', cost: R(cash * 0.06), yes: 'Investir', no: 'Não confio', fx: { pending: { mult: 6, mins: 60, p: 0.25, label: 'A startup' } } });
    add(2, { k: 'terreno', icon: '🌾', title: 'Terreno barato', text: 'Um terreno na beira da estrada está à venda por um preço ótimo. Em 1h ele deve valorizar <b>60%</b> (80% de chance).', cost: R(cash * 0.12), yes: 'Comprar terreno', no: 'Deixar pra lá', fx: { pending: { mult: 1.6, mins: 60, p: 0.8, label: 'A venda do terreno' } } });
    add(2, { k: 'leilao', icon: '🔨', title: 'Leilão da Receita', text: 'Lotes de mercadoria apreendida estão sendo leiloados. 50% de chance de revender por <b>2,2x</b> em 30 min.', cost: R(cash * 0.05), yes: 'Dar lance', no: 'Ignorar', fx: { pending: { mult: 2.2, mins: 30, p: 0.5, label: 'O lote do leilão' } } });
    add(1, { k: 'golpe', icon: '📞', title: 'Ligação suspeita', text: '"Parabéns, você ganhou um carro! Só precisa pagar a taxa de liberação…"', cost: R(cash * 0.04), yes: 'Pagar a taxa', no: 'Desligar na cara', fx: { msg: '🤦 Era golpe! O dinheiro sumiu.' }, nofx: { xp: 15, msg: '😎 Esperto! Era golpe.' } });
    add(2, { k: 'loteria', icon: '🎟️', title: 'Bilhete de rifa', text: 'Um vendedor de rua oferece um bilhete de rifa. 10% de chance de ganhar <b>8x</b> o valor.', cost: R(Math.max(100, cash * 0.02)), yes: 'Comprar bilhete', no: 'Ignorar', fx: { chance: { p: 0.1, win: { cashMult: 8, msg: '🎉 Ganhou a rifa: 8x!' }, lose: { msg: '🎟️ Não foi dessa vez…' } } } });
    add(1, { k: 'caridade', icon: '🤲', title: 'Campanha de caridade', text: 'Um hospital infantil está arrecadando doações. Ajudar faz bem: +XP e +10% de renda por 1h (de tão feliz).', cost: R(cash * 0.03), yes: 'Doar', no: 'Agora não', fx: { xp: 40, rest: 60, msg: '💛 Que gesto bonito!' } });
    add(1, { k: 'cursorapido', icon: '🧠', title: 'Palestra de sucesso', text: 'Uma palestra famosa sobre negócios na cidade. Dá bastante experiência!', cost: R(day * 4), yes: 'Ir à palestra', no: 'Ficar em casa', fx: { xp: 80 } });
  }
  if (level(s) >= UNLOCKS.bolsa && cash > 5000) {
    const si = Math.floor(Math.random() * (SECTORS.length - 1));
    const nextB = Math.floor(mk.t / BLOCK) + 1;
    let r = regime(si, nextB);
    if (Math.random() > 0.9) r = pick([-1, 0, 1].filter((x) => x !== r));
    if (r !== 0) add(3, { k: 'dica', icon: '🕵️', title: 'Dica quente', text: 'Um analista misterioso vende uma dica sobre a <b>próxima hora</b> da bolsa. Ele quase nunca erra…', cost: R(cash * 0.03), tip: `${SECTORS[si].icon} ${SECTORS[si].name} vai entrar em ${r > 0 ? '🔥 ALTA' : '❄️ QUEDA'} na próxima hora!`, yes: 'Comprar dica', no: 'Não, obrigado', fx: { tip: true } });
  }

  // ===== Vida amorosa =====
  if (L) {
    if (Date.now() - (s.lastAnivPar || 0) > calendar().len) add(2, { k: 'aniv_par', icon: '🎉', title: `Aniversário de ${L.partner.name}`, text: `Hoje é aniversário de ${L.partner.name}! Uma festa surpresa ia fazer sucesso…`, cost: R(day * 5), yes: 'Fazer festa surpresa', no: 'Só dar parabéns', fx: { aff: 25, msg: '🥳 Amou a surpresa!' }, nofx: { aff: -15, msg: '😒 Esperava mais…' } });
    if (L.stage >= 1) add(2, { k: 'briga', icon: '😤', title: 'Briguinha de casal', text: `Vocês discutiram por uma bobagem. Um jantar para fazer as pazes?`, cost: R(day * 2), yes: 'Pedir desculpas com jantar', no: 'Deixar esfriar', fx: { aff: 8, msg: '🥰 Fizeram as pazes!' }, nofx: { aff: -12, msg: '💔 Clima ficou pesado…' } });
    if (L.stage >= 2) add(1, { k: 'sogra', icon: '👵', title: 'Visita da sogra', text: `A família de ${L.partner.name} vem passar o fim de semana. Capricha no almoço?`, cost: R(day * 3), yes: 'Caprichar', no: 'Pedir pizza', fx: { aff: 12, msg: '😋 Todos amaram o almoço!' }, nofx: { aff: -5 } });
  } else {
    add(1, { k: 'crush', icon: '💘', title: 'Alguém de olho em você', text: 'Parece que tem alguém interessado em você… Vá em 👤 Vida → ❤️ Amor e procure!', gain: 0, yes: 'Ficar curioso', fx: { xp: 5 } });
  }
  // Celebridade ou mais: a sorte sorri (mais boas notícias, menos imprevistos)
  if (statusOf(s).luck) E.forEach((x) => { if (x.ev.gain) x.w *= 1.5; else if (x.ev.pay) x.w *= 0.7; });
  return E;
}

export function makeEvent(s, mk) {
  const pool = eventPool(s, mk).filter((x) => !s.lastEventK || x.ev.k !== s.lastEventK);
  if (!pool.length) return null;
  let r = Math.random() * pool.reduce((t, x) => t + x.w, 0);
  let e = pool[0].ev;
  for (const x of pool) { r -= x.w; if (r < 0) { e = x.ev; break; } }
  s.lastEventK = e.k;
  if (e.k === 'aniv_par') s.lastAnivPar = Date.now();
  return applyInsurance(s, { ...e, exp: Date.now() + 12 * MIN });
}

// Aplica uma lista de efeitos. stake = valor pago (para pendências e prêmios proporcionais)
function applyFx(s, fx, stake = 0) {
  if (!fx) return {};
  const now = Date.now();
  const out = { msg: fx.msg };
  if (fx.chance) { const sub = Math.random() < fx.chance.p ? fx.chance.win : fx.chance.lose; const r = applyFx(s, sub, stake); return { ...out, ...r, msg: r.msg || out.msg, win: sub === fx.chance.win && !!sub.cashMult }; }
  if (fx.cash) { s.cash += fx.cash; out.gain = fx.cash; }
  if (fx.cashMult) { s.cash += stake * fx.cashMult; out.gain = stake * fx.cashMult; }
  if (fx.pay) payForced(s, fx.pay, 'Despesa de um imprevisto');
  if (fx.loseGood && s.goods[fx.loseGood]) delete s.goods[fx.loseGood];
  if (fx.buff) { s.buffs = (s.buffs || []).filter((x) => x.until > now); s.buffs.push({ id: fx.buff.id, mult: fx.buff.mult, until: now + fx.buff.mins * MIN, why: fx.why || s._evTitle || '' }); }
  if (fx.pending) { s.pending = s.pending || []; s.pending.push({ amt: stake * fx.pending.mult, at: now + fx.pending.mins * MIN, p: fx.pending.p, label: fx.pending.label }); if (!out.msg) out.msg = `⏳ Resultado em ${fx.pending.mins} min…`; }
  if (fx.aff && s.love) s.love.aff = Math.max(0, Math.min(100, s.love.aff + fx.aff));
  if (fx.compRaise) { const c = findComp(s, fx.compRaise.id); if (c) c.raise = (c.raise || 0) + fx.compRaise.v; }
  if (fx.compStrike) { const c = findComp(s, fx.compStrike.id); if (c) c.strikeUntil = now + fx.compStrike.mins * MIN; }
  if (fx.xp) addXP(s, fx.xp);
  if (fx.sick && SICKNESS[fx.sick]) { vit(s).sick = fx.sick; if (!out.msg) out.msg = `${SICKNESS[fx.sick].icon} Você está com ${SICKNESS[fx.sick].name}: compre ${SICKNESS[fx.sick].cure} na Farmácia!`; }
  if (fx.rest) s.rested = Math.max(s.rested || 0, now) + fx.rest * MIN;
  if (fx.tip) out.tip = true;
  return out;
}
// Despesa obrigatória: se faltar dinheiro, o resto vai para a dívida do cartão
function payForced(s, amt, why = 'Despesa obrigatória') {
  const fromCash = Math.min(Math.max(0, s.cash), amt);
  s.cash -= fromCash;
  if (amt > fromCash) { const rest = amt - fromCash; s.rot = (s.rot || 0) + rest; debtLog(s, 'forced', rest, `${why}: custou ${brl(amt)} e faltaram ${brl(rest)} na conta`); }
}
// Histórico de onde veio cada dívida (para o jogador entender)
const brl = (n) => 'R$ ' + Math.round(n).toLocaleString('pt-BR');
export function debtLog(s, kind, amount, why) { s.debtLog = [{ t: Date.now(), kind, amount, why }, ...(s.debtLog || [])].slice(0, 20); }
// Paga o rotativo do cartão
export function payRot(s, amt) {
  if (!(s.rot > 0)) return 'Nada a pagar';
  if (amt >= s.rot * 0.995 || s.rot - amt < 1) amt = Math.max(amt, s.rot);
  amt = Math.min(amt, s.rot, s.cash);
  if (!(amt > 0)) return 'Dinheiro insuficiente';
  s.rot -= amt; s.cash -= amt;
  if (s.rot < 0.01) s.rot = 0;
  return { paid: amt };
}

// Aceitar (yes=true) ou recusar o evento atual. Retorna mensagem/objeto
export function answerEvent(s, yes) {
  const e = s.event;
  if (!e) return 'Nada para responder';
  if (!yes) { s.event = null; s._evTitle = `${e.icon} ${e.title} (você recusou)`; const r0 = applyFx(s, e.nofx); delete s._evTitle; return r0; }
  if (e.cost) { const err = spend(s, e.cost); if (err) return err; }
  if (e.pay) payForced(s, e.pay, e.title);
  if (e.saved) s.stats.insSaved = (s.stats.insSaved || 0) + e.saved;
  s.event = null;
  s.stats.events = (s.stats.events || 0) + 1;
  addXP(s, 10);
  s._evTitle = `${e.icon} ${e.title}`;
  const r = applyFx(s, e.fx, e.cost || 0);
  delete s._evTitle;
  if (e.tip) { r.msg = '🕵️ ' + e.tip; r.tip = true; }
  if (!r.msg) r.msg = e.pay ? '💸 Pago.' : e.gain ? '💰 Recebido!' : '✅ Feito!';
  return r;
}

// Chamado no loop: cria eventos, expira e paga pendências. Retorna lista de mensagens
export function eventTick(s, mk) {
  const now = Date.now();
  const out = [];
  if (s.event && now > s.event.exp) {
    const e = s.event;
    s.event = null;
    if (e.forced) { const r = applyFx(s, e.fx); if (r.msg) out.push(r.msg); }
    else if (e.gain && !e.cost) { applyFx(s, e.fx); s.stats.events = (s.stats.events || 0) + 1; addXP(s, 10); out.push({ auto: `${e.icon} ${e.title}`, gain: e.gain }); }
    else if (e.pay && !e.no) { payForced(s, e.pay, e.title); out.push(`💸 ${e.title}: pago automaticamente.`); }
    else if (e.nofx) { s._evTitle = `${e.icon} ${e.title} (o tempo para responder acabou)`; const r = applyFx(s, e.nofx); delete s._evTitle; if (r.msg) out.push(`${e.icon} ${e.title}: ninguém respondeu a tempo. ${r.msg}`); }
  }
  if (!s.event && now > (s.nextEvent || 0)) {
    if (s.nextEvent) { s.event = makeEvent(s, mk); if (s.event) out.push({ newEvent: true }); }
    s.nextEvent = now + (6 + Math.random() * 8) * MIN;
  }
  if (s.pending && s.pending.length) {
    s.pending = s.pending.filter((p) => {
      if (now < p.at) return true;
      if (Math.random() < p.p) { s.cash += p.amt; out.push({ pay: p.amt, label: p.label }); }
      else out.push({ fail: p.label });
      return false;
    });
  }
  return out;
}

// ---------- Vida: visual, guarda-roupa, viagens e amor ----------
export function ensureLife(s) {
  s.wardrobe = s.wardrobe || {};
  for (const c of CLOTHES) if (c.cost === 0) s.wardrobe[c.id] = 1;
  s.trips = s.trips || {};
  s.companies = s.companies || [];
  for (const c of s.companies) if (c.float > 0 && c.float < 1e-6) c.float = 0; // restinho de arredondamento
  // Produtos 6 e 7 novos entraram antes da linha premium: premium já lançado (antigos 6º/7º/8º) vira 8º/9º/10º
  if (!s.prodShift) {
    s.prodShift = true;
    for (const c of s.companies) {
      for (const p of c.products) if (p.tier >= 5) p.tier += 2;
      for (const d of devsOf(c)) if (d.tier >= 5) d.tier += 2;
      c.products.sort((a, b) => a.tier - b.tier);
    }
    for (const [k, g] of Object.entries(s.pgoods || {})) {
      const m = k.match(/^(.*):(\d+)$/);
      if (m && +m[2] >= 5) { const nk = `${m[1]}:${+m[2] + 2}`; delete s.pgoods[k]; s.pgoods[nk] = { ...g, id: nk }; }
    }
  }
  s.pgoods = s.pgoods || {};
  // negócios limitados ao nível 50: quem passou volta para 50 (o lucro passa a ser o do nível 50)
  for (const id in s.biz || {}) if (s.biz[id] > BIZ_MAX) s.biz[id] = BIZ_MAX;
  // exclusivos saíram do patrimônio: corrige a base da temporada de quem já tinha exclusivo (senão o % de crescimento despencaria)
  if (!s.exclNwFix) {
    s.exclNwFix = true;
    const ev = exclValue(s);
    if (ev > 0 && s.season) { if (s.season.start > 0) s.season.start = Math.max(1, s.season.start - ev); if (s.season.base > 0) s.season.base = Math.max(1, s.season.base - ev); }
  }
  // Legado da fórmula antiga (quebrada): quem passou do teto fica com 50 pontos (+118%)
  // Anistia (uma vez): o imposto sobre fortuna antigo (1% a cada 6h) gerou dívidas impagáveis. Perdoa dívida e saldo negativo até o total de impostos já pagos.
  if (!s.taxAmnesty) {
    s.taxAmnesty = true;
    let left = (s.stats && s.stats.taxPaid) || 0;
    const negCash = Math.min(left, Math.max(0, -s.cash)); s.cash += negCash; left -= negCash;
    const d = Math.min(left, s.debt || 0); s.debt -= d; left -= d;
    if (s.cc) { const f = Math.min(left, s.cc.fatura || 0); s.cc.fatura -= f; }
    s.amnesty = negCash + d;
    if (s.debt < 0.01) s.debt = 0;
    if (s.insolvent && s.debt === 0 && s.cash >= 0) s.insolvent = null;
  }
  if (s.legacy && !s.legacy.fix2 && (s.legacy.pts > LEGACY.maxPts || s.legacy.oldPts)) { s.legacy.oldPts = s.legacy.oldPts || s.legacy.pts; s.legacy.pts = 50; s.legacy.fix2 = true; }
  // Ações antigas das holdings dos amigos eram guardadas pelo id do amigo; agora pelo id da empresa
  for (const k of Object.keys(s.fport || {})) if (!k.includes('_')) { s.fport[k + '_h'] = s.fport[k]; delete s.fport[k]; }
  if (s.love === undefined) s.love = null;
  return s;
}
export function setLook(s, patch) {
  s.look = { ...(s.look || defaultLook()), ...patch };
  return null;
}
export function buyCloth(s, id) {
  const c = CLOTH[id];
  if (!c) return 'Item inválido';
  if (!s.wardrobe[id]) {
    const e = shop(s, c.cost); if (e) return e;
    s.wardrobe[id] = Date.now();
    addXP(s, 5 + Math.min(80, c.style));
  }
  s.look = s.look || defaultLook();
  s.look[c.slot] = id;
  return null;
}
export function buySet(s, st) {
  const ids = Object.values(st.pieces).filter((id) => id && !s.wardrobe[id]);
  const cost = ids.reduce((t, id) => t + CLOTH[id].cost, 0);
  if (cost) { const e = shop(s, cost); if (e) return e; }
  ids.forEach((id) => { s.wardrobe[id] = Date.now(); });
  if (ids.length) addXP(s, 10 + Math.min(120, ids.reduce((t, id) => t + CLOTH[id].style, 0)));
  s.look = { ...(s.look || defaultLook()), ...st.pieces };
  return null;
}
export function takeOff(s, slot) {
  const def = { top: 't_branca', bottom: 'b_jeans', shoes: 's_tenis' };
  s.look[slot] = def[slot] || null;
  return null;
}

export function startTrip(s, id, withPartner) {
  const t = TRIPS.find((x) => x.id === id);
  if (s.trip) return 'Você já está viajando!';
  if (withPartner && !s.love) return 'Você não tem companhia';
  const e = shop(s, t.cost * (withPartner ? 2 : 1)); if (e) return e;
  s.trip = { id, start: Date.now(), end: Date.now() + t.days * 60_000, partner: !!withPartner };
  return null;
}
export function checkTrip(s) {
  if (!s.trip || Date.now() < s.trip.end) return null;
  const t = TRIPS.find((x) => x.id === s.trip.id);
  const first = !s.trips[t.id];
  s.trips[t.id] = (s.trips[t.id] || 0) + 1;
  s.rested = Date.now() + REST_HOURS * 3600_000;
  addXP(s, (first ? 40 : 10) + Math.round(Math.log10(t.cost) * 6));
  if (s.trip.partner && s.love) s.love.aff = Math.min(100, s.love.aff + 25);
  const r = { trip: t, first, partner: s.trip.partner };
  s.trip = null;
  return r;
}

// Amor
export function findCandidate(s, pref) {
  const sex = pref === 'a' ? (Math.random() < 0.5 ? 'f' : 'm') : pref;
  const names = sex === 'f' ? NAMES_F : NAMES_M;
  s.lovePref = pref;
  s.candidate = { name: names[Math.floor(Math.random() * names.length)], sex, look: randomLook(sex), compat: 55 + Math.floor(Math.random() * 45) };
  return null;
}
export function askOut(s) {
  const c = s.candidate;
  if (!c) return 'Procure alguém primeiro';
  if (s.love) return 'Você já tem alguém!';
  const d = DATES[0];
  const e = shop(s, d.cost); if (e) return e;
  if (Math.random() * 100 > c.compat) { s.candidate = null; return { refused: c.name }; }
  s.love = { partner: { name: c.name, sex: c.sex, look: c.look }, stage: 0, aff: 15, since: Date.now(), lastDate: d.id, act: { id: d.id, end: Date.now() + d.mins * 60_000, aff: d.aff } };
  s.candidate = null;
  return null;
}
export function doDate(s, id) {
  const L = s.love; if (!L) return 'Você não tem companhia';
  if (L.act) return 'Vocês já estão num programa juntos';
  const d = DATES.find((x) => x.id === id);
  const e = shop(s, d.cost); if (e) return e;
  const aff = d.aff * (L.lastDate === id ? REPEAT_PENALTY : 1);
  L.lastDate = id;
  L.act = { id, end: Date.now() + d.mins * 60_000, aff };
  return null;
}
export function giveGift(s, id) {
  const L = s.love; if (!L) return 'Você não tem companhia';
  const g = GIFTS.find((x) => x.id === id);
  L.cd = L.cd || {};
  if ((L.cd[id] || 0) > Date.now()) return 'Você deu esse presente há pouco tempo… espere um pouco 😉';
  const e = shop(s, g.cost); if (e) return e;
  L.cd[id] = Date.now() + g.cd * 60_000;
  L.aff = Math.min(100, L.aff + g.aff * loveMult(s));
  addXP(s, 3);
  return null;
}
export function nextStep(s) {
  const L = s.love; if (!L || L.act) return 'Agora não dá';
  if (L.stage === 1) { if (L.aff < 40) return 'Precisa de pelo menos 40 de carinho ❤️'; L.stage = 2; addXP(s, 60); return null; }
  if (L.stage === 2) {
    if (L.aff < 60) return 'Precisa de pelo menos 60 de carinho ❤️';
    const e = shop(s, RING_COST); if (e) return e;
    L.stage = 3; addXP(s, 100); return null;
  }
  return 'Nada a fazer agora';
}
export function marry(s, id) {
  const L = s.love; if (!L || L.stage !== 3 || L.act) return 'Agora não dá';
  if (L.aff < 75) return 'Precisa de pelo menos 75 de carinho ❤️';
  const w = WEDDINGS.find((x) => x.id === id);
  const e = shop(s, w.cost); if (e) return e;
  L.act = { id: 'wedding', wedding: id, end: Date.now() + w.mins * 60_000, aff: 30 };
  return null;
}
export function breakUp(s) {
  if (!s.love) return null;
  const married = s.love.stage === 4;
  if (married) s.cash -= Math.max(0, s.cash) * 0.25; // divórcio custa caro
  s.love = null;
  return null;
}
export function checkLove(s) {
  const L = s.love; if (!L) return null;
  if (L.aff <= 0 && !L.act) {
    const name = L.partner.name;
    s.love = null;
    return { broke: name };
  }
  if (L.act && Date.now() >= L.act.end) {
    const a = L.act; L.act = null;
    L.aff = Math.min(100, L.aff + a.aff * loveMult(s));
    addXP(s, 8);
    if (a.id === 'wedding') { L.stage = 4; L.wedding = a.wedding; L.married = Date.now(); addXP(s, 200); return { wedding: true }; }
    if (L.stage === 0) { L.stage = 1; return { firstDate: true }; }
    return { date: a.id };
  }
  return null;
}

export const tripsVisited = (s) => TRIPS.filter((t) => (s.trips || {})[t.id]).length;

// ---------- Cassino (a casa sempre leva vantagem) ----------
export const SLOT_SYMS = ['🍒', '🍋', '🍇', '🔔', '⭐', '💎', '7️⃣'];
// Chances por giro: 💎💎💎 ~1 em 4.600 · 7️⃣7️⃣7️⃣ ~1 em 15.600 (retorno médio ~91%: a casa ainda ganha)
const SLOT_W = [27, 23, 19, 12, 9, 6, 4];
export const SLOT_PAY = [8, 12, 18, 28, 55, 130, 777]; // 3 iguais; 2 cerejas = 2x
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const isRed = (n) => RED.has(n);
function bet(s, amt) {
  amt = Math.floor(amt);
  if (!(amt >= 1)) return 'Aposta inválida';
  if (amt > s.cash) return 'Dinheiro insuficiente';
  s.cash -= amt;
  s.casino = s.casino || { bet: 0, won: 0, n: 0, bestMult: 0 };
  s.casino.bet += amt; s.casino.n++;
  return null;
}
// O prêmio é creditado depois da animação
export function payout(s, amt, mult) {
  if (amt > 0) { s.cash += amt; s.casino.won += amt; s.casino.bestMult = Math.max(s.casino.bestMult || 0, mult); }
}
function wpick() { let r = Math.random() * 100; for (let i = 0; i < SLOT_W.length; i++) { r -= SLOT_W[i]; if (r < 0) return i; } return 0; }
export function playSlots(s, amt) {
  const e = bet(s, amt); if (e) return e;
  const r = [wpick(), wpick(), wpick()];
  let mult = 0;
  if (r[0] === r[1] && r[1] === r[2]) mult = SLOT_PAY[r[0]];
  else if (r.filter((x) => x === 0).length === 2) mult = 2;
  if (mult === SLOT_PAY[6]) s.casino.jackpot = Date.now();
  return { reels: r, mult, win: Math.floor(amt) * mult };
}
export const ROULETTE_BETS = [
  { id: 'red', name: '🔴 Vermelho', pay: 2, test: (n) => isRed(n) },
  { id: 'black', name: '⚫ Preto', pay: 2, test: (n) => n > 0 && !isRed(n) },
  { id: 'even', name: 'Par', pay: 2, test: (n) => n > 0 && n % 2 === 0 },
  { id: 'odd', name: 'Ímpar', pay: 2, test: (n) => n % 2 === 1 },
  { id: 'low', name: '1 a 18', pay: 2, test: (n) => n >= 1 && n <= 18 },
  { id: 'high', name: '19 a 36', pay: 2, test: (n) => n >= 19 },
  { id: 'num', name: 'Número exato', pay: 36, test: null },
];
export function playRoulette(s, amt, kind, num) {
  const b = ROULETTE_BETS.find((x) => x.id === kind);
  if (!b) return 'Escolha uma aposta';
  if (kind === 'num' && !(num >= 0 && num <= 36)) return 'Escolha um número de 0 a 36';
  const e = bet(s, amt); if (e) return e;
  const n = Math.floor(Math.random() * 37);
  const ok = kind === 'num' ? n === num : b.test(n);
  return { n, mult: ok ? b.pay : 0, win: ok ? Math.floor(amt) * b.pay : 0 };
}
const SCRATCH = [[0.001, 100], [0.009, 10], [0.04, 5], [0.10, 2], [0.25, 1]];
export function playScratch(s, amt) {
  const e = bet(s, amt); if (e) return e;
  let r = Math.random(), mult = 0;
  for (const [p, m] of SCRATCH) { if (r < p) { mult = m; break; } r -= p; }
  return { mult, win: Math.floor(amt) * mult };
}

// ---------- Sua própria empresa na bolsa (holding) ----------
export const CORP = { minNW: 5e7, minBiz: 3, cost: 1e6, shares: 1e7, pe: 400, maxFloat: 0.49, fee: 0.005 };
export const corpFloat = (s) => (s.corp ? s.corp.float || 0 : 0);
export const grossBizProfit = (s, mk) => BUSINESSES.reduce((t, b) => t + bizProfit(s, b, mk), 0);
// Valor da ação = lucro diário dos negócios × 400 ÷ 10 milhões de ações
export const corpPrice = (s, mk) => (s.corp ? Math.max(0.01, (grossBizProfit(s, mk) * CORP.pe) / CORP.shares) : 0);
export function canFound(s) { return (s.peakNW || 0) >= CORP.minNW && Object.values(s.biz).filter((x) => x > 0).length >= CORP.minBiz; }
// Nome do jogador: até 18 caracteres contando emoji como 1, sem pedaços de emoji quebrados
export function cleanName(v) {
  let t = String(v || '').trim();
  t = t.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '');
  return Array.from(t).slice(0, 18).join('').trim();
}
export function tickerFrom(name) { return (name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '') + 'XXXX').slice(0, 4) + '3'; }
export function foundCorp(s, name, ticker) {
  if (s.corp) return 'Você já tem uma empresa';
  if (!canFound(s)) return 'Ainda não cumpre os requisitos';
  name = (name || '').trim().slice(0, 22);
  ticker = (ticker || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
  if (name.length < 3) return 'Escolha um nome com pelo menos 3 letras';
  if (ticker.length !== 4) return 'O código precisa de 4 letras';
  const e = spend(s, CORP.cost); if (e) return e;
  s.corp = { name, ticker: ticker + '3', founded: Date.now(), float: 0 };
  addXP(s, 150);
  return null;
}
export function ipo(s, mk, pct) {
  const c = s.corp; if (!c) return 'Funde sua empresa primeiro';
  if (!(pct > 0) || c.float + pct > CORP.maxFloat + 1e-9) return `Você pode vender no máximo ${Math.round(CORP.maxFloat * 100)}% (para continuar no controle)`;
  const gross = pct * CORP.shares * corpPrice(s, mk) * (1 - CORP.fee * 4);
  const got = gross - capTax(s, gross);
  c.float += pct; c.ipoAt = c.ipoAt || Date.now();
  s.cash += got;
  s.stats.ipoCash = (s.stats.ipoCash || 0) + got;
  addXP(s, 100);
  return { got };
}
export function buyback(s, mk, pct) {
  const c = s.corp; if (!c || c.float <= 0) return 'Não há ações no mercado para recomprar';
  pct = Math.min(pct, c.float);
  const cost = pct * CORP.shares * corpPrice(s, mk) * (1 + CORP.fee * 4);
  const e = spend(s, cost); if (e) return e;
  c.float -= pct; if (c.float < 1e-9) c.float = 0;
  return { cost };
}
// Ações das empresas dos amigos (compradas do mercado)
export function updateFriendCorp(s, uid, corp) {
  const h = (s.fport || {})[uid];
  if (h && corp) Object.assign(h, { price: corp.price, profit: corp.profit, float: corp.float, name: corp.name, ticker: corp.ticker });
}
export function tradeFriendCorp(s, uid, corp, qty, side) {
  qty = Math.floor(qty);
  if (!(qty >= 1)) return 'Quantidade inválida';
  s.fport = s.fport || {};
  const h = s.fport[uid] || (s.fport[uid] = { q: 0, cost: 0 });
  Object.assign(h, { price: corp.price, profit: corp.profit, float: corp.float, name: corp.name, ticker: corp.ticker });
  if (side === 'buy') {
    const max = Math.floor(CORP.shares * corp.float);
    if (h.q + qty > max) return `O mercado só tem ${max.toLocaleString('pt-BR')} ações dessa empresa`;
    const total = qty * corp.price * (1 + CORP.fee);
    const e = spend(s, total); if (e) return e;
    h.q += qty; h.cost += total;
    s.stats.trades++;
    return null;
  }
  if (qty > h.q) return 'Você não tem tudo isso';
  const avg = h.cost / h.q;
  const recv = qty * corp.price * (1 - CORP.fee);
  h.cost -= avg * qty; h.q -= qty;
  s.cash += recv;
  if (h.q <= 0) delete s.fport[uid];
  s.stats.trades++;
  return { profit: recv - avg * qty };
}
// Dividendos das empresas da família: sua fatia do lucro diário dos negócios do dono
export const familyDivs = (s) => Object.values(s.fport || {}).reduce((t, h) => t + (h.q / CORP.shares) * Math.max(0, h.profit || 0), 0);

// ---------- Seguros ----------
// Cada seguro tem plano básico (cobre 50%) ou completo (cobre 100% e mais situações).
export const INSURANCES = [
  { id: 'auto', name: 'Seguro de Veículos', icon: '🚗', need: 'veículo (carro ou moto)', basic: 'Granizo e pneu/guincho (50%)', full: 'Tudo 100% + quebra por falta de revisão + roubo do carro' },
  { id: 'casa', name: 'Seguro Residencial', icon: '🏠', need: 'casa própria', basic: 'Vazamento e incêndio (50%)', full: 'Tudo 100% + eletrodomésticos + assalto' },
  { id: 'saude', name: 'Plano de Saúde', icon: '🩺', need: null, basic: 'Internação (50%)', full: 'Internação 100% + dentista' },
  { id: 'vida', name: 'Seguro de Vida e Acidentes', icon: '❤️‍🩹', need: null, basic: 'Acidentes (50%)', full: 'Acidentes 100% + indenização extra' },
  { id: 'cel', name: 'Seguro do Celular', icon: '📱', need: null, basic: 'Conserto do celular (50%)', full: 'Conserto do celular 100%' },
  { id: 'biz', name: 'Seguro Empresarial', icon: '🏭', need: 'negócios', basic: 'Equipamento quebrado (50%)', full: 'Equipamento 100% + gerador no apagão' },
];
// Qual seguro cobre cada acontecimento (only = só no plano completo)
const INS_MAP = {
  granizo: { t: 'auto' }, pneu: { t: 'auto' }, revisao: { t: 'auto', only: 1, nofx: 1 }, roubo_carro: { t: 'auto', only: 1, theft: 1 },
  vazamento: { t: 'casa' }, incendio: { t: 'casa' }, geladeira: { t: 'casa', only: 1 }, assalto: { t: 'casa', only: 1 },
  hospital: { t: 'saude' }, dentista: { t: 'saude', only: 1 }, acidente: { t: 'vida', bonus: 1 }, celular: { t: 'cel' },
  reparo: { t: 'biz' }, apagao: { t: 'biz', only: 1 },
};
const insVehicle = (s) => bestOwned(s, GOODS.veiculos.filter((g) => g.brand !== 'pedala'));
export function insAvailable(s, id) {
  if (id === 'auto') return !!insVehicle(s);
  if (id === 'casa') return !!homeOf(s);
  if (id === 'biz') return Object.values(s.biz).some((x) => x > 0);
  return true;
}
// Mensalidade (a cada 30 dias do jogo) de cada plano
export function insPremium(s, mk, id, plan) {
  if (!plan) return 0;
  const full = plan === 'completo';
  const ib = incomeBreakdown(s, mk);
  const day = Math.max(60, ib.net);
  let v = 0;
  // os imprevistos crescem com a sua renda, então a mensalidade também acompanha a renda
  const byIncome = day * (full ? 2 : 0.8);
  if (id === 'auto') { const g = insVehicle(s); v = g ? Math.max(g.cost * (full ? 0.012 : 0.006), byIncome) : 0; }
  if (id === 'casa') { const h = homeOf(s); v = h ? Math.max(h.cost * (full ? 0.004 : 0.002), byIncome) : 0; }
  if (id === 'saude') v = Math.max(salary(s) * (full ? 4 : 2), byIncome);
  if (id === 'vida') v = day * (full ? 2.5 : 1);
  if (id === 'cel') v = full ? 60 : 25;
  if (id === 'biz') v = grossBizProfit(s, mk) * (full ? 2.5 : 1);
  return Math.max(20, Math.round(v * adj(s, 'ins')));
}
export const insPlan = (s, id) => ((s.ins || {})[id] && insAvailable(s, id) ? s.ins[id] : null);
export function setInsurance(s, mk, id, plan) {
  s.ins = s.ins || {};
  if (plan && !insAvailable(s, id)) return 'Você ainda não tem o que segurar';
  if (!plan) { delete s.ins[id]; return null; }
  if ((s.ins[id] || null) === plan) return null;
  const first = insPremium(s, mk, id, plan); // a primeira mensalidade é paga na contratação
  const e = spend(s, first); if (e) return e;
  s.ins[id] = plan;
  if (!s.insNext) s.insNext = Date.now() + FATURA_MS;
  addXP(s, 10);
  return null;
}
export const insMonthly = (s, mk) => INSURANCES.reduce((t, x) => t + insPremium(s, mk, x.id, insPlan(s, x.id)), 0);
// Cobra as mensalidades a cada 30 dias do jogo
export function insTick(s, mk) {
  if (!s.ins || !s.insNext || Date.now() < s.insNext) return null;
  let total = 0, guard = 0;
  while (Date.now() >= s.insNext && guard++ < 50) { total += insMonthly(s, mk); s.insNext += FATURA_MS; }
  if (total > 0) payForced(s, total, 'Mensalidade dos seguros');
  return total > 0 ? total : null;
}
function coverPays(fx, c) { // reduz despesas dentro dos efeitos (inclusive chances)
  if (!fx) return 0;
  let saved = 0;
  if (fx.pay) { const n = Math.round(fx.pay * (1 - c)); saved += fx.pay - n; fx.pay = n; }
  if (fx.chance) { saved += coverPays(fx.chance.lose, c); }
  return saved;
}
function applyInsurance(s, e) {
  const m = INS_MAP[e.k];
  if (!m) return e;
  const plan = insPlan(s, m.t);
  const c = plan === 'completo' ? 1 : plan === 'basico' && !m.only ? 0.5 : 0;
  const ins = INSURANCES.find((x) => x.id === m.t);
  if (!c) { if (!plan) e.noIns = ins.name; return e; }
  e.insName = ins.name;
  if (m.theft) { e.fx = { msg: `🛡️ O seguro repôs seu veículo. Ufa!` }; e.text += ' Mas o seu seguro completo repõe o veículo!'; e.covered = 1; return e; }
  if (m.nofx) { e.nofx = JSON.parse(JSON.stringify(e.nofx)); e.saved = coverPays(e.nofx, c); e.text += ' (Se quebrar, seu seguro cobre o conserto.)'; e.covered = c; return e; }
  if (e.pay) { const n = Math.round(e.pay * (1 - c)); e.saved = e.pay - n; e.payOrig = e.pay; e.pay = n; }
  if (e.cost) { const n = Math.round(e.cost * (1 - c)); e.saved = e.cost - n; e.costOrig = e.cost; e.cost = n; }
  if (m.bonus && c === 1) { e.fx = { ...(e.fx || {}), cash: (e.fx && e.fx.cash) || Math.round((e.payOrig || 0) * 0.5) }; e.gain = e.fx.cash; }
  e.covered = c;
  return e;
}

// ---------- Empresas criadas pelos jogadores ----------
export const COMP_CLIMA = { 1: 1.3, 0: 1, '-1': 0.6 };
export const COMP = { shares: 1e7, pe: 400, maxFloat: 0.49, fee: 0.005, foundK: 50000, devMult: 300, minLevel: 8, margin: 0.2, versionCost: 0.4, versionTime: 0.5 };
const STAFF_MAP = Object.fromEntries(STAFF.map((r) => [r.id, r]));
const MGMT = { ceo: 0.3, diretor: 0.15, gerente: 0.08, operador: 0.08 };
const EXTRA_COMP = { gerente: 1, operador: 1, diretor: 2, ceo: 4 };
export const maxCompanies = (s) => 1 + (EXTRA_COMP[s.job] || 0) + (statusOf(s).idx >= 4 ? 1 : 0);
export const mgmtMult = (s) => 1 + (MGMT[s.job] || 0) + (s.edu.includes('mba') ? 0.05 : 0);
export const foundCost = (seg) => COMP.foundK * seg.k;
export const devCost = (seg, tier, version) => PRODUCT_TIERS[tier].rev * seg.k * COMP.devMult * (version ? COMP.versionCost : 1);
// P&D acelera até ~33% (com 10 pesquisadores). Tempos em minutos reais: 30 min, 1h, 2h, 4h, 8h e a linha premium 36h, 42h, 48h (base)
export const devMins = (c, tier, version) => Math.max(version ? 15 : 30, (PRODUCT_TIERS[tier].mins * (version ? COMP.versionTime : 1)) / (1 + 0.05 * (c.staff.pd || 0)));
// Novidade do produto: lançamento dá +50% (some em 60 dias); depois de 240 dias vai envelhecendo até a metade
// Ciclo de vida do produto (em tempo real): lançamento em alta → estável → envelhece.
// Dura mais quem tem nota boa, linha mais avançada e marketing; nota ruim envelhece rápido.
const HOUR = 3_600_000;
export function lifeOf(p, c) {
  const score = p.review ? p.review.score : 70;
  const q = Math.max(0.5, Math.min(1.6, score / 70)); // qualidade
  const mkt = c ? Math.min(0.5, 0.06 * ((c.staff && c.staff.mkt) || 0)) : 0; // marketing segura o produto em alta
  const hype = 24 * HOUR * q;
  const stable = (48 + 12 * p.tier) * HOUR * q * (1 + mkt);
  const decline = 7 * 24 * HOUR;
  return { hype, stable, decline };
}
export const MAX_VERSION = 5; // V5 é a versão final: não envelhece
export function freshness(p, now = Date.now(), c = null) {
  const t = now - p.launched, L = lifeOf(p, c);
  if (t < L.hype) return 1.5 - (0.5 * t) / L.hype;
  if ((p.v || 1) >= MAX_VERSION) return 1;
  if (t < L.hype + L.stable) return 1;
  return Math.max(0.5, 1 - (0.5 * (t - L.hype - L.stable)) / L.decline);
}
// quanto tempo até começar a envelhecer
export const freshLeft = (p, c, now = Date.now()) => { if ((p.v || 1) >= MAX_VERSION) return Infinity; const L = lifeOf(p, c); return Math.max(0, p.launched + L.hype + L.stable - now); };
const topTier = (c) => c.products.reduce((m, p) => Math.max(m, p.tier), 0);
export const wageOf = (c, role) => STAFF_MAP[role].pct * PRODUCT_TIERS[topTier(c)].rev * SEGMENT[c.seg].k;
// Salário real: base × aumento dado na greve × reajuste anual
export const wageFull = (s, c, role) => wageOf(c, role) * (1 + (c.raise || 0)) * adj(s, 'wage');
// Cada filial amplia o mercado: precisa de mais produção e mais vendas/marketing para render o mesmo
export const BRANCH_MAX = BRANCH.max;
export const branchScale = (c) => 1 + BRANCH.market * (c.branches || 0);
export function staffCap(c, role) {
  const n = c.products.length, k = branchScale(c);
  return role === 'prod' ? Math.round(300 * k) : role === 'pd' ? 10 : role === 'vendas' ? Math.max(2, Math.round(4 * n * k)) : Math.max(1, Math.round(3 * n * k));
}
export const branchCost = (c) => PRODUCT_TIERS[topTier(c)].rev * SEGMENT[c.seg].k * BRANCH.costMult * Math.pow(BRANCH.costGrowth, c.branches || 0);
export const branchUpkeep = (s, c) => PRODUCT_TIERS[topTier(c)].rev * SEGMENT[c.seg].k * BRANCH.upkeep * adj(s, 'manut');
export function buildBranch(s, id) {
  const c = findComp(s, id); if (!c) return 'Empresa não encontrada';
  if (!c.products.length) return 'Lance um produto antes de abrir filiais';
  if ((c.branches || 0) >= BRANCH.max) return `Máximo de ${BRANCH.max} filiais`;
  const cost = branchCost(c);
  const e = spend(s, cost); if (e) return e;
  c.branches = (c.branches || 0) + 1;
  c.invested += cost * 0.6;
  addXP(s, 60 + c.branches * 10);
  return { cost, n: c.branches };
}
export function closeBranch(s, id) {
  const c = findComp(s, id); if (!c || !(c.branches > 0)) return 'Nenhuma filial para fechar';
  c.branches -= 1;
  return null;
}
export const devsOf = (c) => { if (c.dev) { c.devs = [...(c.devs || []), c.dev]; c.dev = null; } return c.devs || (c.devs = []); };
export const linesOf = (c) => c.lines || 1;
export const freeLines = (c) => linesOf(c) - devsOf(c).length;
export const lineCost = (c) => PRODUCT_TIERS[topTier(c)].rev * SEGMENT[c.seg].k * LINES.costMult * Math.pow(LINES.costGrowth, linesOf(c) - 1);
export const lineUpkeep = (s, c) => PRODUCT_TIERS[topTier(c)].rev * SEGMENT[c.seg].k * LINES.upkeep * adj(s, 'manut');
export function buyLine(s, id) {
  const c = findComp(s, id); if (!c) return 'Empresa não encontrada';
  if (!c.products.length) return 'Lance o primeiro produto antes de abrir outra linha';
  if (linesOf(c) >= LINES.max) return `Máximo de ${LINES.max} linhas de produção`;
  const cost = lineCost(c);
  const e = spend(s, cost); if (e) return e;
  c.lines = linesOf(c) + 1;
  c.invested += cost * 0.6;
  addXP(s, 50);
  return { cost, n: c.lines };
}
export function compStats(s, c, mk) {
  const seg = SEGMENT[c.seg], st = c.staff;
  const now = Date.now();
  const k = branchScale(c), nb = c.branches || 0;
  const base = c.products.reduce((t, p) => t + productBase(c, p) * freshness(p, now, c), 0);
  const need = Math.ceil(c.products.reduce((t, p) => t + PRODUCT_TIERS[p.tier].need, 0) * k);
  const strike = (c.strikeUntil || 0) > now; // greve: produção parada (salários continuam)
  const cap = need && !strike ? Math.min(1, (st.prod || 0) / need) : 0;
  // vendas/marketing valem "por loja": com mais filiais é preciso mais gente para manter o mesmo bônus
  const boost = (1 + (0.05 * (st.vendas || 0)) / k) * (1 + (0.04 * (st.mkt || 0)) / k);
  const reg = mk.sectorNow(seg.sector);
  const clima = COMP_CLIMA[reg]; // empresas sentem mais a crise do setor
  const climaB = reg === 1 ? BRANCH.hot : reg === -1 ? BRANCH.cold : 1; // filiais sentem ainda mais (ganha mais, perde mais)
  const mg = mgmtMult(s);
  const market = base * clima + base * BRANCH.market * nb * climaB;
  const rev = market * cap * boost * mg * legacyMult(s) * bankruptMult(s) * (1 + exclBonus(s, 'all')) * wearMult(s);
  const upkeep = nb * branchUpkeep(s, c) + (linesOf(c) - 1) * lineUpkeep(s, c);
  const cost = STAFF.reduce((t, r) => t + (st[r.id] || 0) * wageFull(s, c, r.id), 0) + upkeep;
  return { rev, cost, profit: rev - cost, base, need, cap, boost, clima, climaB, mg, strike, upkeep, branches: nb };
}
// O que vai para o dono: lucro × parte que ele controla (prejuízo fica todo com o dono)
export const compOwnerIncome = (s, c, mk) => { const p = compStats(s, c, mk).profit; return p > 0 ? p * (1 - c.float) : p; };
export const compIncome = (s, mk) => (s.companies || []).reduce((t, c) => t + compOwnerIncome(s, c, mk), 0);
export const compPrice = (s, c, mk) => Math.max(0.01, (Math.max(0, compStats(s, c, mk).profit) * COMP.pe) / COMP.shares);
export const findComp = (s, id) => (s.companies || []).find((c) => c.id === id);

export function foundCompany(s, segId, name, ticker, taken = []) {
  const seg = SEGMENT[segId]; if (!seg) return 'Escolha um segmento';
  if (level(s) < COMP.minLevel) return `Precisa do nível ${COMP.minLevel}`;
  if (!hasSegCourse(s, segId)) return `Para abrir no ramo de ${seg.name} você precisa do curso: ${segCourseNames(segId)}`;
  s.companies = s.companies || [];
  if (s.companies.length >= maxCompanies(s)) return `Seu limite é ${maxCompanies(s)} empresa(s). Cargos de gestão (Gerente, Diretor, CEO) e o status Lenda liberam mais.`;
  name = (name || '').trim().slice(0, 22);
  ticker = (ticker || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
  if (name.length < 3) return 'Escolha um nome com pelo menos 3 letras';
  if (ticker.length !== 4) return 'O código na bolsa precisa de 4 letras';
  const mine = s.companies.map((c) => c.ticker).concat(s.corp ? [s.corp.ticker] : []);
  if (mine.includes(ticker + '3') || taken.includes(ticker + '3')) return 'Esse código já existe na bolsa. Escolha outro.';
  const cost = foundCost(seg);
  const e = spend(s, cost); if (e) return e;
  const id = Math.random().toString(36).slice(2, 8);
  s.companies.push({ id, name, ticker: ticker + '3', seg: segId, founded: Date.now(), staff: { prod: 0, vendas: 0, mkt: 0, pd: 0 }, products: [], dev: null, float: 0, invested: cost, sales: 0 });
  addXP(s, 150);
  return { id };
}
export function hire(s, id, role, n) {
  const c = findComp(s, id); if (!c) return 'Empresa não encontrada';
  const cur = c.staff[role] || 0, cap = staffCap(c, role);
  if (n > 0 && cur >= cap) return role === 'prod' || role === 'pd' ? 'Limite de vagas atingido' : 'Lance mais produtos para abrir mais vagas';
  c.staff[role] = Math.max(0, Math.min(cap, cur + n));
  return null;
}
export function canDev(c, tier) {
  const devs = devsOf(c);
  if (c.products.some((p) => p.tier === tier)) return 'Produto já lançado';
  if (devs.some((d) => d.tier === tier)) return 'Esse produto já está em desenvolvimento';
  if (tier > 0 && !c.products.some((p) => p.tier === tier - 1) && !devs.some((d) => d.tier === tier - 1 && !d.version)) return 'Lance (ou comece a desenvolver) o produto anterior primeiro';
  if (devs.length >= linesOf(c)) return linesOf(c) > 1 ? 'Todas as linhas de produção estão ocupadas' : 'A linha de produção está ocupada: abra mais uma linha para desenvolver ao mesmo tempo';
  if ((c.branches || 0) < (PRODUCT_TIERS[tier].branches || 0)) return `Linha premium: precisa de ${PRODUCT_TIERS[tier].branches} filiais`;
  if ((c.staff.pd || 0) < PRODUCT_TIERS[tier].pd) return `Precisa de ${PRODUCT_TIERS[tier].pd} pesquisador(es) de P&D`;
  return null;
}
export function startDev(s, id, tier, model, build) {
  const c = findComp(s, id); if (!c) return 'Empresa não encontrada';
  const why = canDev(c, tier); if (why) return why;
  if (BUILDERS[c.seg]) { const e = checkBuild(c.seg, build, tier); if (e) return e; }
  model = (model || '').trim().slice(0, 18);
  if (model.length < 2) return 'Dê um nome ao produto';
  const cost = devCost(SEGMENT[c.seg], tier);
  const e = spend(s, cost); if (e) return e;
  c.invested += cost;
  devsOf(c).push({ tier, model, start: Date.now(), end: Date.now() + devMins(c, tier) * 60_000, build: BUILDERS[c.seg] ? { cfg: { ...build.cfg }, price: Math.round(build.price) } : null });
  addXP(s, 20 + tier * 15);
  return null;
}
// Tirar um produto de produção (para de vender; pode ser desenvolvido de novo depois)
export function removeProduct(s, id, tier) {
  const c = findComp(s, id); if (!c) return 'Empresa não encontrada';
  if (devsOf(c).some((d) => d.tier === tier)) return 'Esse produto está em desenvolvimento';
  const n = c.products.length;
  c.products = c.products.filter((p) => p.tier !== tier);
  return c.products.length < n ? null : 'Produto não encontrado';
}
export function newVersion(s, id, tier, build) {
  const c = findComp(s, id); if (!c) return 'Empresa não encontrada';
  const p = c.products.find((x) => x.tier === tier); if (!p) return 'Produto não encontrado';
  if ((p.v || 1) >= MAX_VERSION) return `${p.model} já está na versão final (V${MAX_VERSION})`;
  if (devsOf(c).some((d) => d.tier === tier)) return 'Esse produto já está em desenvolvimento';
  if (freeLines(c) <= 0) return 'Todas as linhas de produção estão ocupadas';
  if (build) { const e = checkBuild(c.seg, build, tier); if (e) return e; }
  const cost = devCost(SEGMENT[c.seg], tier, true);
  const e = spend(s, cost); if (e) return e;
  c.invested += cost * 0.5;
  devsOf(c).push({ tier, model: p.model, version: true, start: Date.now(), end: Date.now() + devMins(c, tier, true) * 60_000, build: build ? { cfg: { ...build.cfg }, price: Math.round(build.price) } : null });
  return null;
}
// Termina desenvolvimentos prontos. Retorna a lista do que foi lançado.
export function compTick(s) {
  const out = [];
  for (const c of s.companies || []) {
    const devs = devsOf(c);
    if (!devs.length) continue;
    const done = devs.filter((d) => Date.now() >= d.end).sort((a, b) => a.tier - b.tier);
    if (!done.length) continue;
    c.devs = devs.filter((d) => !done.includes(d));
    for (const d of done) {
    const kind = SEGMENT[c.seg].products[d.tier];
    if (d.version) { const p = c.products.find((x) => x.tier === d.tier); if (p) { p.v = (p.v || 1) + 1; p.launched = Date.now(); if (d.build) { p.build = d.build; p.review = reviewProduct(c.seg, d.tier, d.build); } out.push({ c, p, kind, version: true }); } }
    else { const p = { tier: d.tier, model: d.model, launched: Date.now(), v: 1 }; if (d.build) { p.build = d.build; p.review = reviewProduct(c.seg, d.tier, d.build); } c.products.push(p); c.products.sort((a, b) => a.tier - b.tier); addXP(s, 40 + d.tier * 30); out.push({ c, p, kind }); }
    }
  }
  return out;
}
export function compIpo(s, mk, id, pct) {
  const c = findComp(s, id); if (!c) return 'Empresa não encontrada';
  if (!c.products.length) return 'Lance pelo menos um produto antes de abrir o capital';
  if (!(pct > 0) || c.float + pct > COMP.maxFloat + 1e-9) return `Você pode vender no máximo ${Math.round(COMP.maxFloat * 100)}% (para continuar no controle)`;
  const gross = pct * COMP.shares * compPrice(s, c, mk) * (1 - COMP.fee * 4);
  const got = gross - capTax(s, gross);
  c.float += pct; c.ipoAt = c.ipoAt || Date.now();
  s.cash += got;
  s.stats.ipoCash = (s.stats.ipoCash || 0) + got;
  addXP(s, 100);
  return { got };
}
// Recompra só as ações que estão "soltas" no mercado (as que outros jogadores têm não dá)
export function compBuyback(s, mk, id, pct, heldByOthers = 0) {
  const c = findComp(s, id); if (!c || c.float <= 0) return 'Não há ações no mercado para recomprar';
  const free = c.float - heldByOthers / COMP.shares;
  if (free <= 1e-9) return 'Todas as ações no mercado estão com outros jogadores';
  pct = Math.min(pct, free);
  const cost = pct * COMP.shares * compPrice(s, c, mk) * (1 + COMP.fee * 4);
  const e = spend(s, cost); if (e) return e;
  c.float -= pct; if (c.float < 1e-6) c.float = 0;
  return { cost, pct };
}
// 📣 OPA (oferta pública de aquisição): recompra TODAS as ações da bolsa, inclusive as dos outros jogadores (pagando 5% a mais para eles)
export const OPA_PREMIUM = 0.05;
export function opaCost(s, mk, c) { return c.float * COMP.shares * compPrice(s, c, mk) * (1 + OPA_PREMIUM); }
export function compOpa(s, mk, id) {
  const c = findComp(s, id); if (!c || c.float <= 0) return 'Não há ações na bolsa';
  const price = compPrice(s, c, mk) * (1 + OPA_PREMIUM);
  const cost = c.float * COMP.shares * price;
  const e = spend(s, cost); if (e) return e;
  c.float = 0;
  return { cost, price };
}
export function closeCompany(s, id) {
  const c = findComp(s, id); if (!c) return 'Empresa não encontrada';
  if (c.float > 1e-6) return 'Ainda há ações na bolsa. Recompre tudo (use a OPA se outros jogadores tiverem ações) antes de fechar.';
  s.cash += c.invested * 0.5;
  s.companies = s.companies.filter((x) => x !== c);
  return { got: c.invested * 0.5 };
}
// Preço na vitrine: o que o dono definiu, mas nunca abaixo do custo de fabricação
export function vitrinePrice(segId, p, k) {
  if (!p.build || !(p.build.price > 0)) return k.price;
  const rv = p.review || reviewProduct(segId, p.tier, p.build);
  return Math.round(Math.max(p.build.price, rv.cost || 0));
}
// Ficha técnica + avaliação pública de um produto montado (vai para a vitrine de Bens)
export function productSheet(segId, p) {
  if (!p.build || !BUILDERS[segId]) return {};
  const E = bType(segId, p.tier).E;
  const rv = p.review || reviewProduct(segId, p.tier, p.build);
  return {
    spec: bSlots(segId, p.tier).map((x) => { const lv = lvOf(p.build.cfg, x.id, E); return [x.icon, x.name, x.opts[lv - 1], lv]; }),
    rv: { stars: rv.stars, score: rv.score, notes: (rv.notes || []).filter((n) => !/custo|[Mm]argem/.test(n)) },
  };
}
// Dados públicos que vão para a bolsa (todos os jogadores veem)
export function compPublic(s, c, mk) {
  const seg = SEGMENT[c.seg];
  const st = compStats(s, c, mk);
  return {
    name: c.name, ticker: c.ticker, seg: c.seg, float: c.float, shares: COMP.shares, price: compPrice(s, c, mk), profit: st.profit, founded: c.founded,
    products: seg.cat ? c.products.map((p) => { const k = seg.products[p.tier]; return { tier: p.tier, model: p.model, kind: k.name, icon: k.icon, cat: seg.cat, price: vitrinePrice(c.seg, p, k), basePrice: k.price, prestige: k.prestige, bonus: k.bonus || 0, hours: k.hours || 0, v: p.v || 1, ...productSheet(c.seg, p) }; }) : [],
    nprod: c.products.length,
    plist: c.products.map((p) => ({ icon: seg.products[p.tier].icon, kind: seg.products[p.tier].name, model: p.model, v: p.v || 1 })),
  };
}
// Holding antiga (reúne os negócios) também aparece na bolsa
export function holdingPublic(s, mk) {
  return { name: s.corp.name, ticker: s.corp.ticker, seg: 'holding', float: s.corp.float, shares: COMP.shares, price: corpPrice(s, mk), profit: grossBizProfit(s, mk), founded: s.corp.founded, products: [], nprod: 0 };
}
// ----- Ações de empresas de outros jogadores (doc = dados públicos + id) -----
export function syncHolding(s, doc) {
  const h = (s.fport || {})[doc.id];
  if (h) Object.assign(h, { price: doc.price, profit: doc.profit, float: doc.float, name: doc.name, ticker: doc.ticker, seen: true });
}
export function tradeCompany(s, doc, qty, side, heldByOthers = 0) {
  qty = Math.floor(qty);
  if (!(qty >= 1)) return 'Quantidade inválida';
  s.fport = s.fport || {};
  const h = s.fport[doc.id] || (s.fport[doc.id] = { q: 0, cost: 0 });
  Object.assign(h, { price: doc.price, profit: doc.profit, float: doc.float, name: doc.name, ticker: doc.ticker });
  if (side === 'buy') {
    const free = Math.floor(COMP.shares * doc.float) - heldByOthers - h.q;
    if (qty > free) { if (!h.q) delete s.fport[doc.id]; return free > 0 ? `Só tem ${free.toLocaleString('pt-BR')} ações disponíveis no mercado` : 'Não há ações disponíveis no mercado agora'; }
    const total = qty * doc.price * (1 + COMP.fee);
    const e = spend(s, total); if (e) { if (!h.q) delete s.fport[doc.id]; return e; }
    h.q += qty; h.cost += total;
    s.stats.trades++;
    return { q: h.q };
  }
  if (qty > h.q) return 'Você não tem tudo isso';
  const avg = h.cost / h.q;
  const gross = qty * doc.price * (1 - COMP.fee);
  const ct = capTax(s, gross - avg * qty);
  const recv = gross - ct;
  h.cost -= avg * qty; h.q -= qty;
  s.cash += recv;
  const left = h.q;
  if (h.q <= 0) delete s.fport[doc.id];
  s.stats.trades++;
  return { profit: recv - avg * qty, q: left, tax: ct };
}
// ----- Bens das marcas dos jogadores -----
export const pgoodId = (doc, prod) => `${doc.id}:${prod.tier}`;
export function buyPlayerGood(s, doc, prod) {
  const pid = pgoodId(doc, prod);
  s.pgoods = s.pgoods || {};
  if (s.pgoods[pid]) return 'Você já tem';
  const e = shop(s, prod.price); if (e) return e;
  s.pgoods[pid] = { id: pid, name: `${doc.name} ${prod.model}`, model: prod.model, kind: prod.kind, brand: doc.name, ticker: doc.ticker, seg: doc.seg, icon: prod.icon, cat: prod.cat, cost: prod.price, prestige: prod.prestige, bonus: prod.bonus || 0, hours: prod.hours || 0, comp: doc.id, owner: doc.owner, t: Date.now() };
  addXP(s, 15 + prod.prestige);
  return { pid, paid: discPrice(s, prod.price) };
}
export function sellPlayerGood(s, pid) {
  const g = (s.pgoods || {})[pid]; if (!g) return 'Você não tem';
  delete s.pgoods[pid];
  s.cash += g.cost * sellRate(g);
  return null;
}

// Criador do jogo: aparece destacado no ranking e fica fora da disputa da temporada
export const CREATOR = 'XKSi4cIA7HaYsEFpvUvY9cM8bbp1';
// ---------- Calendário (igual para todos) ----------
export const YEAR_DAYS = 365;
export const INFLATION = 0.1;
// O Ano 1 começou em 19/11/2026 (alinhado ao relógio do mercado)
const CAL_EPOCH = EPOCH + 74 * YEAR_DAYS * MIN_MS;
// A partir do Ano 25 (25/11/2026 17h10 de Brasília) cada ano = temporada de 3 dias reais.
// Os "dias" do calendário são só visuais (365 por ano); a economia usa 1 dia = 2 minutos reais.
export const SEASON_START = 1795637400000, SEASON_FIRST = 25, SEASON_MS = 3 * 24 * 3600_000;
export const SEASON2_START = 1796415000000, SEASON2_FIRST = 28, SEASON2_MS = 4 * 24 * 3600_000; // Ano 28: 04/12/2026 17h10 (Brasília)
export function calendar(now = Date.now()) {
  // a partir do Ano 28 cada ano dura 4 dias reais (até o Ano 27 eram 3)
  if (now >= SEASON2_START) {
    const k = Math.floor((now - SEASON2_START) / SEASON2_MS);
    const into = (now - SEASON2_START) % SEASON2_MS;
    const start = SEASON2_START + k * SEASON2_MS;
    return { year: SEASON2_FIRST + k, day: Math.floor((into / SEASON2_MS) * YEAR_DAYS) + 1, start, next: start + SEASON2_MS, len: SEASON2_MS };
  }
  if (now >= SEASON_START) {
    const k = Math.floor((now - SEASON_START) / SEASON_MS);
    const into = (now - SEASON_START) % SEASON_MS;
    const start = SEASON_START + k * SEASON_MS;
    return { year: SEASON_FIRST + k, day: Math.floor((into / SEASON_MS) * YEAR_DAYS) + 1, start, next: start + SEASON_MS, len: SEASON_MS };
  }
  const d = Math.max(0, Math.floor((now - CAL_EPOCH) / MIN_MS));
  const year = Math.floor(d / YEAR_DAYS) + 1;
  const next = Math.min(SEASON_START, CAL_EPOCH + year * YEAR_DAYS * MIN_MS);
  return { year, day: (d % YEAR_DAYS) + 1, start: next - YEAR_DAYS * MIN_MS, next, len: YEAR_DAYS * MIN_MS };
}
// ---------- Legado: bônus permanente de renda (renascer e prêmios de temporada) ----------
// Legado com retorno decrescente: os primeiros pontos valem muito, depois cada vez menos, até o teto de +300%
export const LEGACY = { minNW: 1e8, maxBonus: 3, scale: 100, maxPts: 300 };
export const legacyBonus = (pts) => LEGACY.maxBonus * (1 - Math.exp(-Math.max(0, pts) / LEGACY.scale));
export const legacyPct = (pts) => Math.round(legacyBonus(pts) * 100);
export const legacyPts = (s) => (s.legacy || {}).pts || 0;
export const legacyMult = (s) => 1 + legacyBonus(legacyPts(s));
// Pontos por renascer crescem com o tamanho (número de zeros) do patrimônio, não com o valor: R$ 100 mi = 4, R$ 1 bi = 8, R$ 1 tri = 20, R$ 1 quatri = 32
export const rebirthGain = (nw) => (nw >= LEGACY.minNW ? Math.floor(4 * Math.log10(nw / 1e7)) : 0);
export const SEASON_PRIZE = [3, 2, 1]; // pontos de legado para 1º, 2º e 3º do ano
// Crescimento no ano atual (o que conta no ranking da temporada)
export function seasonGrow(s, mk) {
  if (!s.season) return 0;
  return netWorth(s, mk) - s.season.start;
}
// Crescimento em % (é o que vale no ranking): base = patrimônio no início da temporada (não diminui ao renascer), mínimo R$ 1 mi
const seasonBase = (season) => Math.max(1e6, season.base || season.start || 0);
export function seasonPct(s, mk) {
  if (!s.season) return 0;
  return (seasonGrow(s, mk) / seasonBase(s.season)) * 100;
}
// Categorias da temporada: 🔁 Renascidos (vence o maior patrimônio) e 🏛️ Veteranos (vence quem mais cresce em %)
export const rebornIn = (s, year) => (s.legacy || {}).year === year;
export const seasonCat = (s) => (s.season && rebornIn(s, s.season.year) ? 'rb' : 'vet');
// Pontuação de um perfil de amigo numa temporada: { cat, score } ou null
export function profileSeason(p, year) {
  if (!p) return null;
  if (p.yr === year) {
    // Perfil de versão antiga (sem o campo rb): deduz o renascimento pelo item que exige renascer ou pela queda de ~100% no patrimônio
    const rb = p.rb !== undefined ? p.rb : (p.excl || []).some((id) => EXCL[id] && EXCL[id].needRebirth) || (p.pct || 0) <= -90;
    return rb ? { cat: 'rb', score: p.nw } : { cat: 'vet', score: p.pct || 0 };
  }
  if (p.lastYr === year) return p.lastRb ? { cat: 'rb', score: p.lastNw || 0 } : { cat: 'vet', score: p.lastPct || 0 };
  return null;
}
// 📈 Reajustes anuais: salários das empresas, seguros e manutenção dos bens
export const ADJ_STEP = { wage: 0.06, ins: 0.08, manut: 0.05 };
export const ADJ_MAX = 3;
export const adj = (s, k) => (s.adj && s.adj[k]) || 1;
// ⏳ Desgaste do império: −10% de renda por temporada sem renascer (máx. −40%), zera ao renascer
export const WEAR = { step: 0.1, max: 4 };
export const wearMult = (s) => 1 - WEAR.step * Math.min(WEAR.max, s.wear || 0);
// Detecta a virada do ano. Retorna { ended, grow } se o ano mudou.
export function seasonTick(s, mk) {
  const cal = calendar();
  const nw = netWorth(s, mk);
  if (!s.season) { s.season = { year: cal.year, start: nw, base: nw }; return null; }
  if (cal.year <= s.season.year) return null;
  const ended = s.season.year, grow = nw - s.season.start;
  const pct = (grow / seasonBase(s.season)) * 100;
  const rb = rebornIn(s, ended);
  s.seasonHist = [{ year: ended, grow, pct, rb, nw }, ...(s.seasonHist || [])].slice(0, 20);
  s.lastSeason = { year: ended, grow, pct, rb, nw };
  // Quem podia renascer (tinha patrimônio para isso) e não renasceu nessa temporada acumula desgaste
  let wore = false;
  // conta a partir das temporadas de 3 dias
  if (ended >= SEASON_FIRST && (s.legacy || {}).year !== ended && nw >= LEGACY.minNW) { s.wear = Math.min(WEAR.max, (s.wear || 0) + 1); wore = true; }
  // 💸 Inflação: dinheiro parado na conta perde 10% a cada virada (investido não perde)
  const inflation = s.cash > 0 ? s.cash * INFLATION : 0;
  s.cash -= inflation;
  // 📈 Reajustes anuais (sobem a cada temporada, zeram ao renascer)
  s.adj = s.adj || { wage: 1, ins: 1, manut: 1 };
  for (const [k, v] of Object.entries(ADJ_STEP)) s.adj[k] = Math.min(ADJ_MAX, (s.adj[k] || 1) * (1 + v));
  const nw2 = netWorth(s, mk);
  s.season = { year: cal.year, start: nw2, base: nw2 };
  return { ended, grow, pct, rb, nw, inflation, wore, wear: s.wear || 0, adj: { ...s.adj } };
}
export function seasonPrize(s, place, year) {
  const pts = SEASON_PRIZE[place - 1] || 0;
  s.legacy = s.legacy || { pts: 0, n: 0 };
  s.legacy.pts = Math.min(LEGACY.maxPts, s.legacy.pts + pts);
  if (place === 1) s.titles = (s.titles || 0) + 1;
  s.seasonHist = (s.seasonHist || []).map((h) => (h.year === year ? { ...h, place } : h));
  return pts;
}
// Dívidas que impedem renascer (precisam ser pagas antes)
export function openDebts(s) {
  const list = [];
  if (s.debt >= 1) list.push(['🏛️ Empréstimo do Banco Central', s.debt]);
  if ((s.rot || 0) >= 1) list.push(['🔁 Rotativo do cartão', s.rot]);
  if (ccOwed(s) >= 1) list.push(['🧾 Fatura e parcelas do cartão', ccOwed(s)]);
  for (const d of Object.values(s.bankDebts || {})) if (d.owed >= 1) list.push([`🏦 Dívida com ${d.bankName}`, d.owed]);
  for (const k of Object.values(s.extCards || {})) if ((k.used || 0) >= 1) list.push([`💳 Fatura do cartão ${k.name}`, k.used]);
  if (s.cash < 0) list.push(['💸 Saldo negativo', -s.cash]);
  return list;
}
export function canRebirth(s, mk) {
  const nw = netWorth(s, mk);
  if (nw < LEGACY.minNW) return `Precisa de pelo menos ${(LEGACY.minNW / 1e6).toLocaleString('pt-BR')} milhões de patrimônio`;
  if ((s.legacy || {}).year === calendar().year) return 'Você já renasceu neste ano. Espere a virada!';
  const debts = openDebts(s);
  if (debts.length) return `Pague suas dívidas antes de renascer: ${debts.map(([n, v]) => `${n} (R$ ${Math.ceil(v).toLocaleString('pt-BR')})`).join(', ')}. Tudo no app 🏦 Banco do celular.`;
  return null;
}
// Zera a vida inteira. Fica: legado (bônus), itens exclusivos, skins lendárias e a conta (nome, amigos, troféus, títulos, fotos e conversas).
function resetLife(s) {
  const fresh = newStateBase(s.name, s.look, Date.now());
  for (const k of ['cash', 'debt', 'biz', 'port', 'props', 'goods', 'poup', 'cdb', 'tes', 'cardMax', 'peakNW', 'xp', 'edu', 'course']) s[k] = fresh[k];
  s.job = s.startJob = starterJob();
  s.pgoods = {}; s.companies = []; s.fport = {}; s.ins = {}; s.buffs = []; s.courseQ = []; s.wardrobe = {}; s.trips = {}; s.appStyle = 0;
  s.bankDebts = {}; s.rot = 0; s.debtLog = []; s.exOffer = {}; s.held = {}; s.loanAsk = {};
  for (const k of Object.values(s.extCards || {})) k.used = 0;
  delete s.corp; delete s.cc; delete s.loans; delete s.love; delete s.candidate; delete s.trip; delete s.event; delete s.pending;
  // visual: mantém corpo, cabelo, olhos e barba; roupas voltam ao básico (skin lendária e exclusivo na mão continuam)
  const d = defaultLook((s.look || {}).sex || 'm');
  s.look = { ...(s.look || {}), top: d.top, bottom: d.bottom, shoes: d.shoes, head: null, face: null, neck: null, back: null };
  s.payMode = 'cash';
  s.vit = { hp: 100, food: 100, water: 100, sick: null };
  s.wear = 0;
  s.adj = { wage: 1, ins: 1, manut: 1 };
}
// Recomeça do zero e ganha pontos de legado.
export function rebirth(s, mk) {
  const why = canRebirth(s, mk); if (why) return why;
  const nw = netWorth(s, mk);
  const gain = rebirthGain(nw);
  const sold = Object.keys(s.fport || {});
  resetLife(s);
  s.legacy = { pts: Math.min(LEGACY.maxPts, legacyPts(s) + gain), n: ((s.legacy || {}).n || 0) + 1, year: calendar().year, best: Math.max(nw, (s.legacy || {}).best || 0) };
  s.season = { year: calendar().year, start: netWorth(s, mk), base: Math.max((s.season || {}).base || 0, nw) };
  return { gain, nw, sold };
}

// ---------- 🦁 Impostos ----------
export const TAX = {
  // Imposto de Renda progressivo por faixa de renda POR DIA (como o IR de verdade, só a parte acima de cada faixa paga mais)
  ir: [[2000, 0], [20000, 0.075], [200000, 0.15], [2e6, 0.225], [Infinity, 0.275]],
  ganho: 0.15, // ganho de capital: lucro ao vender ações/cripto e dinheiro do IPO
  bens: 0.02, // IPVA/IPTU: 2% por temporada do valor dos bens e imóveis
  fortuna: 0.01, fortunaMin: 1e9, // 1% por temporada sobre o patrimônio acima de R$ 1 bi
  seasonDays: 2880, // 1 temporada = 4 dias reais = 2.880 dias do jogo
  wealthCap: 0.25, // IPVA/IPTU + fortuna somados nunca passam de 25% da renda bruta
};
export function incomeTax(daily) {
  let tax = 0, prev = 0;
  for (const [lim, rate] of TAX.ir) { if (daily <= prev) break; tax += (Math.min(daily, lim) - prev) * rate; prev = lim; }
  return tax;
}
export const irRate = (daily) => (daily > 0 ? incomeTax(daily) / daily : 0);
function capTax(s, gain) {
  if (!(gain > 0)) return 0;
  const t = gain * TAX.ganho;
  s.stats.taxPaid = (s.stats.taxPaid || 0) + t;
  return t;
}
// patrimônio sem chamar incomeBreakdown (evita recursão)
function netWorthFast(s, mk) { return netWorth(s, mk); } // exclusivos já ficam fora do patrimônio (não pagam fortuna)

// ---------- 💀 Falência ----------
export const BANKRUPT = { graceDays: 30, falidoDays: 1440, penalty: 0.3, auction: 0.5, bizAuction: 0.3, compAuction: 0.3 };
export const isBankrupt = (s) => !!(s.bankrupt && Date.now() < s.bankrupt.until);
export const bankruptMult = (s) => (isBankrupt(s) ? 1 - BANKRUPT.penalty : 1);
// Verifica a saúde financeira. Retorna { warn } ao entrar em risco, { bankrupt } quando quebra, { recovered } ao sair do risco, { cleared } ao fim do período de falido
export function solvencyTick(s, mk) {
  if (s.bankrupt && Date.now() >= s.bankrupt.until) { delete s.bankrupt; return { cleared: true }; }
  const nw = netWorth(s, mk);
  if (nw < 0) {
    if (!s.insolvent) { s.insolvent = Date.now(); return { warn: true }; }
    if (Date.now() - s.insolvent >= BANKRUPT.graceDays * MIN_MS) return { bankrupt: declareBankruptcy(s, mk) };
    return null;
  }
  if (s.insolvent) { s.insolvent = null; return { recovered: true }; }
  return null;
}
// O banco leiloa tudo com desconto até cobrir as dívidas
export function declareBankruptcy(s, mk) {
  const owed = s.debt + (s.rot || 0) + ccOwed(s);
  // a poupança é a reserva de emergência: metade dela fica protegida do leilão
  const keepPoup = s.poup * 0.5;
  let raised = Math.max(0, s.cash) + (s.poup - keepPoup) + s.cdb.reduce((t, x) => t + x.amt, 0) + s.tes.reduce((t, x) => t + x.amt, 0);
  s.cash = Math.min(0, s.cash); s.poup = keepPoup; s.cdb = []; s.tes = [];
  const sold = [], fportIds = [];
  const enough = () => raised >= owed;
  // ações e cripto
  for (const a of ASSETS) { if (enough()) break; const h = s.port[a.sym]; if (!h || !(h.q > 0)) continue; raised += h.q * mk.price(a.sym) * BANKRUPT.auction; sold.push(`${a.name}`); delete s.port[a.sym]; }
  for (const [id, h] of Object.entries(s.fport || {})) { if (enough()) break; raised += h.q * h.price * BANKRUPT.auction; sold.push(`ações da ${h.name}`); fportIds.push(id); delete s.fport[id]; }
  // imóveis de aluguel
  for (const p of PROPERTIES) { if (enough()) break; const n = s.props[p.id] || 0; if (!n) continue; raised += n * p.cost * mk.realEstateIndex() * BANKRUPT.auction; sold.push(`${n}× ${p.name}`); delete s.props[p.id]; }
  // bens (do mais caro para o mais barato)
  const goods = allOwned(s).sort((a, b) => b.cost - a.cost);
  for (const g of goods) { if (enough()) break; raised += g.cost * BANKRUPT.auction; sold.push(g.name); if (s.pgoods && s.pgoods[g.id]) delete s.pgoods[g.id]; else delete s.goods[g.id]; }
  // empresas (só as que não têm ações com outros jogadores ficam por último)
  for (const c of [...(s.companies || [])]) { if (enough()) break; raised += c.invested * BANKRUPT.compAuction; sold.push(`empresa ${c.name}`); s.companies = s.companies.filter((x) => x !== c); }
  // negócios (do mais caro para o mais barato)
  for (const b of [...BUSINESSES].reverse()) { if (enough()) break; const lv = s.biz[b.id] || 0; if (!lv) continue; raised += bizCost(b, 0, lv) * BANKRUPT.bizAuction; sold.push(`${b.name} (nível ${lv})`); delete s.biz[b.id]; }
  if (!Object.keys(s.biz).length && s.corp) { sold.push(`holding ${s.corp.name}`); delete s.corp; }
  const left = raised - owed;
  s.cash += Math.max(0, left);
  s.debt = 0; s.rot = 0; delete s.cc;
  s.insolvent = null;
  s.bankrupt = { at: Date.now(), until: Date.now() + BANKRUPT.falidoDays * MIN_MS, owed, raised };
  s.stats.bankrupt = (s.stats.bankrupt || 0) + 1;
  return { owed, raised, forgiven: Math.max(0, -left), sold, fportIds };
}

// ---------- 💎 Itens exclusivos (tempo limitado) ----------
export const exclOwned = (s) => Object.keys(s.excl || {}).map((id) => EXCL[id]).filter(Boolean);
export function exclBonus(s, kind) { let b = 0; for (const id in s.excl || {}) { const x = EXCL[id]; if (x && x.bonus[kind]) b += x.bonus[kind]; } return b; }
// Condição de renascimento: precisa ter renascido na temporada atual (compra com o dinheiro do recomeço)
export const exclEligible = (s, x) => !x.needRebirth || (s.legacy || {}).year === calendar().year;
export const activeExclusives = (now = Date.now()) => EXCLUSIVES.filter((x) => x.start && now >= x.start && now < x.end);
// Mostrar/guardar o item exclusivo na mão do personagem
export function toggleHand(s, id) {
  if (!(s.excl || {})[id]) return 'Você não tem esse item';
  s.look = s.look || defaultLook();
  s.look.hand = s.look.hand === id ? null : id;
  return null;
}
export function buyExclusive(s, id) {
  const x = EXCL[id]; if (!x) return 'Item não encontrado';
  const now = Date.now();
  if (now < x.start) return 'Ainda não está à venda';
  if (now >= x.end) return 'O tempo acabou! Esse item nunca mais volta.';
  s.excl = s.excl || {};
  if (s.excl[id]) return 'Você já tem';
  if (!exclEligible(s, x)) return 'Só para quem renasceu nesta temporada. Renasça e compre com o dinheiro novo!';
  const e = spend(s, x.cost); if (e) return e;
  s.excl[id] = now;
  addXP(s, x.xp);
  statusRefresh();
  return null;
}

// ---------- 🎓 Curso exigido por ramo ----------
export const hasSegCourse = (s, segId) => !SEG_COURSES[segId] || SEG_COURSES[segId].some((c) => s.edu.includes(c));
export const segCourseNames = (segId) => (SEG_COURSES[segId] || []).map((id) => (COURSES.find((c) => c.id === id) || { name: id }).name).join(' ou ');

// ---------- 🔧 Montagem de produtos e 🕵️ avaliadores (regras escondidas) ----------
const COST_LV = [0.12, 0.25, 0.4, 0.6, 0.9, 1.35]; // custo relativo de cada nível de peça
export const refPrice = (segId, tier) => { const seg = SEGMENT[segId]; const k = seg.products[tier]; return k.price || PRODUCT_TIERS[tier].rev * seg.k * 6; };
const bType = (segId, tier) => BUILDERS[segId].types[tier];
const bSlots = (segId, tier) => Object.keys(bType(segId, tier).imp).map((id) => ({ id, ...BUILDERS[segId].lib[id] }));
const lvOf = (cfg, id, E) => (cfg[id] >= 1 && cfg[id] <= 6 ? cfg[id] : E); // peça que não existia na montagem antiga conta como "esperado"
// Custo de fabricar 1 unidade com essa configuração
export function unitCost(segId, tier, cfg) {
  const E = bType(segId, tier).E, sl = bSlots(segId, tier);
  const tot = sl.reduce((t, x) => t + x.share, 0);
  return refPrice(segId, tier) * 0.55 * sl.reduce((t, x) => t + (x.share / tot) * COST_LV[lvOf(cfg, x.id, E) - 1] / COST_LV[E - 1], 0);
}
export function slotCost(segId, tier, slotId, lv) {
  const E = bType(segId, tier).E, sl = bSlots(segId, tier);
  const tot = sl.reduce((t, x) => t + x.share, 0);
  return refPrice(segId, tier) * 0.55 * (BUILDERS[segId].lib[slotId].share / tot) * COST_LV[lv - 1] / COST_LV[E - 1];
}
export function checkBuild(segId, build, tier) {
  if (!build || !build.cfg) return 'Monte o produto escolhendo as peças';
  if (tier !== undefined) for (const sl of bSlots(segId, tier)) { const v = build.cfg[sl.id]; if (!(v >= 1 && v <= 6)) return `Escolha: ${sl.name}`; }
  if (!(build.price > 0)) return 'Defina o preço de venda';
  return null;
}
// Pesquisa de mercado: quanto produtos PARECIDOS (com peças de nível semelhante) costumam custar.
// Usa só a média das peças, sem a importância de cada uma nem as combinações ruins (isso continua segredo da crítica).
export function marketRef(segId, tier, cfg) {
  const E = bType(segId, tier).E, slots = bSlots(segId, tier);
  const avg = slots.reduce((t, x) => { const d = lvOf(cfg, x.id, E) - E; return t + (d < 0 ? Math.max(0, 70 + 25 * d) : Math.min(100, 70 + 17 * d - 2 * d * d)); }, 0) / slots.length;
  return refPrice(segId, tier) * (0.3 + avg / 100);
}
// Os avaliadores: nota de 0 a 100 + frases de crítica
export function reviewProduct(segId, tier, build) {
  const T = bType(segId, tier), E = T.E, imp = T.imp, slots = bSlots(segId, tier);
  const q = Object.fromEntries(slots.map((x) => [x.id, lvOf(build.cfg, x.id, E)]));
  const kind = SEGMENT[segId].products[tier].name.toLowerCase();
  let wsum = 0, acc = 0;
  const notes = [];
  for (const sl of slots) {
    const w = imp[sl.id], d = q[sl.id] - E;
    // peça pouco importante para esse produto: caprichar nela não melhora a nota (só encarece)
    const sc = d < 0 ? Math.max(0, 70 + 25 * d) : w <= 1 ? 70 : Math.min(100, 70 + 17 * d - 2 * d * d);
    acc += sc * w; wsum += w;
    if (d <= -2 && w >= 2) notes.push({ n: -2, m: `${sl.name}: fraco demais para um ${kind}` });
    else if (d <= -1 && w >= 2.5) notes.push({ n: -1, m: `${sl.name} abaixo do esperado` });
    else if (d >= 2 && w <= 1) notes.push({ n: -1, m: `${sl.name} exagerado: encarece sem agregar` });
    else if (d >= 1 && w >= 3) notes.push({ n: 1, m: `${sl.name} de destaque` });
  }
  let score = acc / wsum;
  const avg = slots.reduce((t, x) => t + q[x.id], 0) / slots.length;
  for (const r of BUILDERS[segId].rules) if (r.s.every((id) => id in q) && r.t(q, avg)) { score -= r.pen; notes.push({ n: -2, m: r.msg }); }
  score = Math.max(0, Math.min(100, score));
  const cost = unitCost(segId, tier, q);
  const value = refPrice(segId, tier) * (0.3 + score / 100); // quanto o público acha que vale
  const ratio = build.price / value;
  if (build.price < cost) notes.push({ n: -2, m: 'Vendido abaixo do custo: cada venda dá prejuízo' });
  else if (build.price < cost * 1.1) notes.push({ n: -2, m: 'Margem quase zero: o preço mal cobre o custo das peças' });
  else if (ratio > 1.35) notes.push({ n: -2, m: 'Caro demais para o que entrega' });
  else if (ratio > 1.12) notes.push({ n: -1, m: 'Um pouco caro para o que oferece' });
  else if (ratio < 0.75) notes.push({ n: 0, m: 'Preço baixíssimo: vende muito, mas a margem é pequena' });
  else if (score >= 80) notes.push({ n: 2, m: 'Excelente custo-benefício!' });
  if (score >= 90) notes.push({ n: 2, m: 'Produto do ano segundo a crítica' });
  else if (score < 35) notes.push({ n: -2, m: 'O público rejeitou o produto' });
  notes.sort((a, b) => Math.abs(b.n) - Math.abs(a.n));
  const stars = Math.round((score / 20) * 2) / 2;
  return { score: Math.round(score), stars, cost, value, notes: notes.slice(0, 3).map((x) => x.m) };
}
// Vendas por dia: nota boa e preço justo vendem mais; quem vende acima do valor percebido vende pouco
export function demand(score, price, value) {
  const r = price / value;
  const g = r <= 1 ? 1 + 0.8 * (1 - r) : Math.max(0, 1 - 1.6 * (r - 1));
  return Math.pow(score / 70, 3) * g;
}
// Lucro bruto por dia de um produto (antes de equipe, filiais e clima). Produto antigo (sem montagem) rende como antes.
export function productBase(c, p) {
  const seg = SEGMENT[c.seg], tierRev = PRODUCT_TIERS[p.tier].rev * seg.k;
  if (!p.build || !BUILDERS[c.seg]) return tierRev;
  const rv = p.review || reviewProduct(c.seg, p.tier, p.build);
  const V = refPrice(c.seg, p.tier);
  const units = tierRev / (0.45 * V); // vendas/dia de um produto "padrão" (nota 70 no preço justo)
  return units * demand(rv.score, p.build.price, rv.value) * (p.build.price - rv.cost);
}
export const productUnits = (c, p) => { const rv = p.review; const V = refPrice(c.seg, p.tier); return (PRODUCT_TIERS[p.tier].rev * SEGMENT[c.seg].k) / (0.45 * V) * demand(rv.score, p.build.price, rv.value); };
// Mudar o preço depois de lançado: os avaliadores reavaliam na hora
export function setProductPrice(s, id, tier, price) {
  const c = findComp(s, id); const p = c && c.products.find((x) => x.tier === tier);
  if (!p || !p.build) return 'Produto não encontrado';
  if (!(price > 0)) return 'Preço inválido';
  p.build.price = Math.round(price);
  p.review = reviewProduct(c.seg, tier, p.build);
  return p.review;
}
