import { getStore, onStatus } from './store.js';

/* global TRIP, FLIGHTS, HOTELS, DAYS, CATS, TRIP_ITEMS, PACKING_CATS, SEED_PACKING, SEED_SPOTS, EXPENSE_CATS, L */

// ---------- 小工具 ----------
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PEOPLE = TRIP.people;
const pkey = i => 'p' + i;
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const fmtDur = m => (m >= 60 ? `${Math.floor(m / 60)} 小時` : '') + (m % 60 ? ` ${m % 60} 分` : '');
const DATE_OPTS = [['pre', '行前'], ...DAYS.map(d => [`2027-01-${d.date.split('/')[1].padStart(2, '0')}`, `${d.date} (${d.wd}) Day ${d.day}`])];
const dateLabel = v => (DATE_OPTS.find(o => o[0] === v) || [v, v])[1];
const fmtMoney = (n, cur) => cur === 'KRW' ? `₩${Math.round(n).toLocaleString()}` : `NT$${Math.round(n).toLocaleString()}`;

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 1800);
}

function tripDayToday() {
  const now = new Date(); const start = new Date(TRIP.start + 'T00:00:00+09:00');
  return Math.floor((now - start) / 86400000) + 1;
}

// ---------- Header ----------
function renderCountdown() {
  const d = tripDayToday(); const el = $('#countdown');
  if (d < 1) el.textContent = `⏳ 倒數 ${1 - d} 天`;
  else if (d <= DAYS.length) el.textContent = `🎉 旅行中 Day ${d}`;
  else el.textContent = '📸 旅行回憶';
}

onStatus(s => {
  const el = $('#sync-pill');
  el.className = 'pill sync ' + (s.mode === 'cloud' ? (s.online ? 'cloud' : 'offline') : 'local');
  if (s.mode !== 'cloud') el.textContent = '📱 只存在這支手機';
  else if (!s.online) el.textContent = '📴 離線中，連網後自動同步';
  else if (s.pending) el.textContent = '☁️ 同步中…';
  else el.textContent = '☁️ 三人即時同步';
});

// ---------- Tabs ----------
const TAB_INIT = {};
function switchTab(tab) {
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.tab').forEach(s => s.classList.toggle('active', s.id === 'tab-' + tab));
  try { localStorage.setItem('busan-tab', tab); } catch {}
  if (TAB_INIT[tab]) { TAB_INIT[tab](); }
  window.scrollTo({ top: Math.min(window.scrollY, $('.tabs').offsetTop), behavior: 'instant' });
}
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) switchTab(b.dataset.tab); });

// ---------- 地圖共用 ----------
function makeMap(el) {
  const m = L.map(el, { zoomControl: false, attributionControl: true, scrollWheelZoom: false });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '© OpenStreetMap',
  }).addTo(m);
  L.control.zoom({ position: 'bottomright' }).addTo(m);
  return m;
}
const pinIcon = (color, label) => L.divIcon({
  className: '', iconSize: [30, 30], iconAnchor: [15, 30], popupAnchor: [0, -28],
  html: `<div class="pin" style="background:${color}"><span>${esc(label)}</span></div>`,
});

// ---------- ✈️ 航班住宿 ----------
function renderFlights() {
  $('#flight-list').innerHTML = FLIGHTS.map(f => `
    <div class="card">
      <div class="flight-top"><span class="tag ${f.dir === '去程' ? '' : 'warn'}">${f.dir}</span><b>${f.date}</b></div>
      <div class="flight-route">
        <div><div class="code">${f.fromCode}</div><div class="city">${f.from}</div><div class="time">${f.dep}</div></div>
        <div class="flight-plane">✈️</div>
        <div><div class="code">${f.toCode}</div><div class="city">${f.to}</div><div class="time">${f.arr}</div></div>
      </div>
      <div class="flight-meta">
        <span class="tag ${f.airline === '待補' ? 'warn' : ''}">航空公司：${f.airline}</span>
        <span class="tag ${f.flightNo === '待補' ? 'warn' : ''}">航班：${f.flightNo}</span>
      </div>
      ${f.note ? `<p class="hint">💡 ${f.note}</p>` : ''}
    </div>`).join('');

  $('#hotel-list').innerHTML = HOTELS.map(h => `
    <div class="card" style="border-left:8px solid ${h.color}">
      <div class="between"><span class="tag">${h.label}・${h.area}</span><span class="tag ${h.status === '已訂' ? 'ok' : 'warn'}">${h.status}</span></div>
      <h3 style="margin:8px 0 0">🏨 ${h.name}</h3>
      <dl class="kv">
        <dt>日期</dt><dd>${h.nights}</dd>
        <dt>Check-in</dt><dd>${h.checkIn}</dd>
        <dt>Check-out</dt><dd>${h.checkOut}</dd>
        <dt>地址</dt><dd><a href="${h.mapUrl}" target="_blank" rel="noopener">${h.address} ↗</a></dd>
      </dl>
      <ul class="hotel-notes">${h.notes.map(n => `<li>${n}</li>`).join('')}</ul>
    </div>`).join('');
}
TAB_INIT.flight = () => {
  if (TAB_INIT._hotelMap) { TAB_INIT._hotelMap.invalidateSize(); return; }
  const m = TAB_INIT._hotelMap = makeMap('hotel-map');
  HOTELS.forEach(h => L.marker([h.lat, h.lng], { icon: pinIcon(h.color, '🏨') }).addTo(m).bindPopup(`<b>${esc(h.name)}</b><br>${esc(h.nights)}`));
  m.fitBounds(HOTELS.map(h => [h.lat, h.lng]), { padding: [40, 40] });
};

// ---------- 📅 每日行程 ----------
const MODES = [['輕軌', '🚈'], ['地鐵', '🚇'], ['計程車', '🚕'], ['公車', '🚌'], ['巴士', '🚌'], ['步行', '🚶'], ['包車', '🚐'], ['接駁', '🚐'], ['膠囊', '🚃'], ['遊艇', '⛵']];
const modeIcons = t => [...new Set(MODES.filter(([k]) => t.includes(k)).map(([, i]) => i))].join('') || '➡️';
const travelMin = t => { const m = t.match(/(\d+)(?:～\d+)?\s*分/); return m ? +m[1] : 0; };

// ---------- 交通費估算 ----------
// 釜山中型計程車（2023/6 起）：起跳 ₩4,800 含 2km，之後每 132m ₩100；時速 15km 以下每 33 秒 ₩100。
// 用車程分鐘粗估：假設 80% 時間以約 30km/h 行駛、20% 時間塞車按時間計費，再給 ±15% 範圍。
// 大眾運輸（交通卡）：地鐵 1 區間 ₩1,600／2 區間 ₩1,800，市區公車 ₩1,550。
const r500 = n => Math.round(n / 500) * 500;
function taxiMid(min) {
  const km = min * 0.8 * 30 / 60;
  return 4800 + Math.max(0, km - 2) * 1000 / 132 * 100 + min * 0.2 * 60 / 33 * 100;
}
function taxiRange(t) {
  const [a, b] = Array.isArray(t) ? t : [t, t];
  return [r500(taxiMid(a) * 0.85), r500(taxiMid(b) * 1.15)];
}
const won = n => '₩' + Math.round(n).toLocaleString();
function fareTags(it) {
  let h = '';
  if (it.taxi != null) {
    const [lo, hi] = taxiRange(it.taxi);
    h += `<span class="tag fare">🚕 ${won(lo)}–${won(hi)}／車（每人約 ${won(Math.round((lo + hi) / 2 / PEOPLE.length / 100) * 100)}）</span>`;
  }
  if (it.pub != null) h += `<span class="tag fare">🚇🚌 每人約 ${won(it.pub)}</span>`;
  return h ? `<div class="fares">${h}</div>` : '';
}
function dayFare(d) {
  let taxi = 0, pub = 0;
  dayItems(d).forEach(it => {
    const walkOK = /步行/.test(it.transport || '');
    const t = it.taxi != null ? (([lo, hi]) => (lo + hi) / 2 / PEOPLE.length)(taxiRange(it.taxi)) : null;
    if (t != null) taxi += t; else if (it.pub != null) taxi += it.pub;
    if (it.pub != null) pub += it.pub; else if (t != null && !walkOK) pub += t;
  });
  return { taxi, pub };
}
const dayPlan = {};
const planOf = d => dayPlan[d] || DAYS[d - 1]?.plans?.[0]?.key;
const dayItems = d => TRIP_ITEMS.filter(i => i.day === d && (!i.plan || i.plan === planOf(d))).sort((a, b) => toMin(a.time) - toMin(b.time));
const nightHotel = d => HOTELS.find(h => h.nightDays.includes(d));

let curDay = Math.min(Math.max(tripDayToday(), 1), DAYS.length);

function dayChipsHTML(active, withAll) {
  return (withAll ? [`<button class="chip ${active === 0 ? 'active' : ''}" data-day="0"><b>全部</b><small>5 天</small></button>`] : [])
    .concat(DAYS.map(d => `<button class="chip ${active === d.day ? 'active' : ''}" data-day="${d.day}"><b>Day ${d.day}</b><small>${d.date} (${d.wd})</small></button>`)).join('');
}

function renderDays() {
  $('#day-chips').innerHTML = dayChipsHTML(curDay);
  const d = DAYS[curDay - 1];
  const f = dayFare(d.day);
  $('#day-head').innerHTML = `<div class="card day-head"><h2>Day ${d.day}・${d.title}</h2><div class="sum">${d.date} (${d.wd})｜${d.summary}</div>
    ${f.taxi || f.pub ? `<div class="day-fare"><b>💸 今天交通費預估（每人）</b><span>🚕 能搭計程車就搭：約 ${won(r500(f.taxi))}</span><span>🚇🚌 盡量搭大眾運輸：約 ${won(r500(f.pub))}</span><small>計程車三人分攤；不含滑雪接駁、天空膠囊等已付費項目</small></div>` : ''}</div>`;
  if (d.plans) $('#day-head').innerHTML += `<div class="day-chips plan-chips">${d.plans.map(p => `<button class="chip ${planOf(d.day) === p.key ? 'active' : ''}" data-plan="${p.key}"><b>${p.label}</b><small>${p.desc}</small></button>`).join('')}</div>`;
  const items = dayItems(curDay);
  let html = '';
  items.forEach((it, i) => {
    const cat = CATS[it.cat] || CATS.sight;
    const isAlt = it.name.startsWith('🔄');
    const next = items.slice(i + 1).find(n => n.time !== it.time);
    let stay = '';
    if (next && !['stay', 'transport'].includes(it.cat)) {
      const m = toMin(next.time) - toMin(it.time) - travelMin(it.transport || '');
      if (m >= 10) stay = `<span class="tag">⏱ 停留約${fmtDur(m)}</span>`;
    }
    html += `
      <div class="t-item">
        <div class="t-time">${it.time}</div>
        <div class="card t-card ${isAlt ? 'alt' : ''}" style="border-left-color:${cat.color}">
          <div class="t-name"><span>${cat.icon}</span><span>${esc(it.name)}</span></div>
          ${it.desc ? `<div class="t-desc">${esc(it.desc)}</div>` : ''}
          <div class="t-meta"><span class="tag" style="background:${cat.color}55">${cat.label}</span>${stay}</div>
        </div>
      </div>`;
    const sameNext = items[i + 1] && items[i + 1].time === it.time;
    if (it.transport && !sameNext) html += `<div class="t-item"><div></div><div class="t-move"><span class="mode">${modeIcons(it.transport)}</span><div>${esc(it.transport)}${fareTags(it)}</div></div></div>`;
    else html += '<div class="t-gap"></div>';
  });
  const h = nightHotel(curDay);
  html += `<div class="card t-stay"><span style="font-size:24px">${h ? '🛏️' : '✈️'}</span><div><b>${h ? '今晚住：' + esc(h.name) : '今晚搭機回台灣'}</b><div class="hint" style="margin:0">${h ? esc(h.area) : '21:50 金海 → 23:40 桃園'}</div></div></div>`;
  $('#timeline').innerHTML = html;
}
$('#day-chips').addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) { curDay = +c.dataset.day; renderDays(); } });
$('#day-head').addEventListener('click', e => { const c = e.target.closest('[data-plan]'); if (c) { dayPlan[curDay] = c.dataset.plan; renderDays(); renderMap(); } });

// ---------- 🗺️ 地圖 ----------
let mapDay = curDay, bigMap, mapLayer;
const DAY_COLORS = ['#2F6FB3', '#E2725B', '#3AA17E', '#8A6AD8', '#D49A1F'];
function renderMap() {
  $('#map-chips').innerHTML = dayChipsHTML(mapDay, true);
  if (!bigMap) return;
  mapLayer.clearLayers();
  const days = mapDay ? [mapDay] : DAYS.map(d => d.day);
  const pts = [];
  let listHTML = '';
  days.forEach(d => {
    const items = dayItems(d).filter(i => i.cat !== 'stay' && !(i.cat === 'transport' && i.name.includes('啟用')));
    const line = [];
    items.forEach((it, n) => {
      const cat = CATS[it.cat] || CATS.sight;
      const label = mapDay ? String(n + 1) : cat.icon;
      L.marker([it.lat, it.lng], { icon: pinIcon(mapDay ? cat.color : DAY_COLORS[d - 1] + 'cc', label) })
        .addTo(mapLayer).bindPopup(`<b>Day ${d} ${it.time}</b><br>${esc(it.name)}`);
      line.push([it.lat, it.lng]); pts.push([it.lat, it.lng]);
    });
    L.polyline(line, { color: DAY_COLORS[d - 1], weight: 3, dashArray: '6 6', opacity: .8 }).addTo(mapLayer);
    if (mapDay) listHTML += items.map((it, n) => `<div class="row-item"><span class="ri-ic"><span class="tag">${n + 1}</span></span><div><b>${it.time} ${esc(it.name)}</b>${it.transport ? `<p>${modeIcons(it.transport)} ${esc(it.transport)}</p>` : ''}</div></div>`).join('');
  });
  HOTELS.forEach(h => { L.marker([h.lat, h.lng], { icon: pinIcon(h.color, '🏨') }).addTo(mapLayer).bindPopup(`<b>${esc(h.name)}</b>`); pts.push([h.lat, h.lng]); });
  if (pts.length) bigMap.fitBounds(pts, { padding: [30, 30] });
  $('#legend').innerHTML = mapDay
    ? Object.values(CATS).filter((c, i, a) => a.findIndex(x => x.label === c.label) === i && c.label !== '住宿').map(c => `<span><i style="background:${c.color}"></i>${c.label}</span>`).join('') + '<span>🏨 住宿</span>'
    : DAYS.map(d => `<span><i style="background:${DAY_COLORS[d.day - 1]}"></i>Day ${d.day}</span>`).join('') + '<span>🏨 住宿</span>';
  $('#map-list').innerHTML = mapDay ? `<div class="card">${listHTML}</div>` : '';
}
$('#map-chips').addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) { mapDay = +c.dataset.day; renderMap(); } });
TAB_INIT.map = () => {
  if (!bigMap) { bigMap = makeMap('big-map'); mapLayer = L.layerGroup().addTo(bigMap); }
  bigMap.invalidateSize(); renderMap();
};

// ---------- 🚇 交通摘要 ----------
function renderTransportDays() {
  $('#transport-days').innerHTML = DAYS.map(d => {
    const h = nightHotel(d.day);
    return `<div class="row-item"><span class="ri-ic">${['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣'][d.day - 1]}</span><div><b>${d.date} (${d.wd}) ${d.title}</b><p>${d.summary}</p><p>🛏️ ${h ? h.name : '搭機回台'}</p></div></div>`;
  }).join('');
}

// ---------- 共用：彈出視窗表單 ----------
function openModal({ title, fields, values = {}, onSave, onDelete }) {
  $('#modal-title').textContent = title;
  const form = $('#modal-form');
  form.innerHTML = fields.map(f => {
    const v = values[f.name] ?? '';
    const input = f.type === 'select'
      ? `<select name="${f.name}">${f.options.map(([ov, ol]) => `<option value="${esc(ov)}" ${String(ov) === String(v) ? 'selected' : ''}>${esc(ol)}</option>`).join('')}</select>`
      : `<input name="${f.name}" type="${f.type || 'text'}" value="${esc(v)}" ${f.required ? 'required' : ''} ${f.type === 'number' ? 'step="any" min="0" inputmode="decimal"' : ''}>`;
    return `<label class="${f.span2 ? 'span2' : ''}">${f.label}${input}</label>`;
  }).join('') + `<div class="modal-actions">${onDelete ? '<button type="button" class="btn danger" data-act="del">刪除</button>' : ''}<span style="flex:1"></span><button type="button" class="btn" data-act="cancel">取消</button><button class="btn primary">儲存</button></div>`;
  const close = () => { $('#modal').hidden = true; form.onsubmit = null; form.onclick = null; };
  form.onsubmit = e => { e.preventDefault(); onSave(Object.fromEntries(new FormData(form))); close(); };
  form.onclick = e => {
    const act = e.target.dataset?.act;
    if (act === 'cancel') close();
    if (act === 'del' && confirm('確定要刪除嗎？')) { onDelete(); close(); }
  };
  $('#modal').hidden = false;
  $('#modal').onclick = e => { if (e.target.id === 'modal') close(); };
}

// ---------- 💰 記帳 ----------
let expenses = [], rate = null, expFilter = '';
function expCatOptions() {
  const used = expenses.map(e => e.cat).filter(c => c && !EXPENSE_CATS.includes(c));
  return [...EXPENSE_CATS, ...new Set(used)];
}
function fillExpenseForm() {
  const def = tripDayToday() >= 1 && tripDayToday() <= DAYS.length ? DATE_OPTS[tripDayToday()][0] : 'pre';
  $('#exp-date').innerHTML = DATE_OPTS.map(([v, l]) => `<option value="${v}" ${v === def ? 'selected' : ''}>${l}</option>`).join('');
  $('#exp-payer').innerHTML = PEOPLE.map(p => `<option>${p}</option>`).join('');
  $('#exp-filter').innerHTML = '<option value="">全部日期</option>' + DATE_OPTS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
  renderExpCatSelect();
}
function renderExpCatSelect() {
  const sel = $('#exp-cat'); const cur = sel.value;
  sel.innerHTML = expCatOptions().map(c => `<option>${esc(c)}</option>`).join('') + '<option value="__custom">✏️ 自行輸入…</option>';
  if (cur) sel.value = cur;
}
$('#exp-cat')?.addEventListener('change', e => { $('#exp-cat-custom-wrap').hidden = e.target.value !== '__custom'; });

function settle(nets) {
  const debt = nets.filter(x => x.v < -0.5).map(x => ({ ...x, v: -x.v })).sort((a, b) => b.v - a.v);
  const cred = nets.filter(x => x.v > 0.5).sort((a, b) => b.v - a.v);
  const out = [];
  let i = 0, j = 0;
  while (i < debt.length && j < cred.length) {
    const amt = Math.min(debt[i].v, cred[j].v);
    out.push({ from: debt[i].p, to: cred[j].p, amt });
    debt[i].v -= amt; cred[j].v -= amt;
    if (debt[i].v < 0.5) i++;
    if (cred[j].v < 0.5) j++;
  }
  return out;
}

function renderExpenses() {
  renderExpCatSelect();
  const curs = rate ? ['TWD'] : ['KRW', 'TWD'];
  const conv = e => rate ? (e.currency === 'KRW' ? e.amount / rate : e.amount) : e.amount;
  const curOf = e => rate ? 'TWD' : e.currency;

  // 總計
  const totKRW = expenses.filter(e => e.currency === 'KRW').reduce((s, e) => s + e.amount, 0);
  const totTWD = expenses.filter(e => e.currency === 'TWD').reduce((s, e) => s + e.amount, 0);
  let html = `<div class="totals">
    <div class="total-box"><small>韓元花費</small><b>${fmtMoney(totKRW, 'KRW')}</b></div>
    <div class="total-box"><small>台幣花費</small><b>${fmtMoney(totTWD, 'TWD')}</b></div>
    ${rate ? `<div class="total-box" style="background:var(--sand)"><small>合計約台幣</small><b>${fmtMoney(totKRW / rate + totTWD, 'TWD')}</b></div>
    <div class="total-box"><small>每人平均約</small><b>${fmtMoney((totKRW / rate + totTWD) / PEOPLE.length, 'TWD')}</b></div>` : ''}
  </div>`;
  if (!expenses.length) html += '<p class="empty">還沒有記帳，從上面新增第一筆吧 ✍️</p>';
  curs.forEach(cur => {
    const rows = expenses.filter(e => curOf(e) === cur);
    if (!rows.length) return;
    const byCat = {};
    rows.forEach(e => byCat[e.cat] = (byCat[e.cat] || 0) + conv(e));
    const max = Math.max(...Object.values(byCat));
    html += `<div class="sub-title">分類${rate ? '（換算台幣）' : cur === 'KRW' ? '（韓元）' : '（台幣）'}</div>` +
      Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([c, v]) =>
        `<div class="bar-row"><span>${esc(c)}</span><div class="bar"><i style="width:${(v / max * 100).toFixed(1)}%"></i></div><span class="bar-val">${fmtMoney(v, cur)}</span></div>`).join('');
    html += `<div class="sub-title">每人${rate ? '（換算台幣）' : cur === 'KRW' ? '（韓元）' : '（台幣）'}</div>` + PEOPLE.map(p => {
      const paid = rows.filter(e => e.payer === p).reduce((s, e) => s + conv(e), 0);
      const share = rows.reduce((s, e) => s + (e.split === 'self' ? (e.payer === p ? conv(e) : 0) : conv(e) / PEOPLE.length), 0);
      return `<div class="bar-row"><span>${p}</span><span class="hint" style="margin:0">付了 ${fmtMoney(paid, cur)}</span><span class="bar-val">應付 ${fmtMoney(share, cur)}</span></div>`;
    }).join('');
  });
  if (!rate) html += '<p class="hint">💡 填上匯率，就會把韓元和台幣合在一起算</p>';
  $('#exp-summary').innerHTML = html;

  // 分帳
  let sHTML = '';
  curs.forEach(cur => {
    const rows = expenses.filter(e => curOf(e) === cur && e.split !== 'self');
    if (!rows.length) return;
    const nets = PEOPLE.map(p => ({ p, v: rows.filter(e => e.payer === p).reduce((s, e) => s + conv(e), 0) - rows.reduce((s, e) => s + conv(e), 0) / PEOPLE.length }));
    const tx = settle(nets);
    sHTML += tx.length ? tx.map(t => `<div class="settle-row"><span class="tag">${t.from}</span> 給 <span class="tag ok">${t.to}</span> <span>${fmtMoney(t.amt, cur)}</span></div>`).join('') : `<p class="hint">${cur === 'KRW' ? '韓元' : '台幣'}已經打平 👍</p>`;
  });
  $('#exp-settle').innerHTML = sHTML || '<p class="hint">有「三人平分」的花費才需要分帳</p>';

  // 明細
  const list = expenses.filter(e => !expFilter || e.date === expFilter)
    .sort((a, b) => DATE_OPTS.findIndex(o => o[0] === a.date) - DATE_OPTS.findIndex(o => o[0] === b.date) || (b.createdAt || 0) - (a.createdAt || 0));
  const groups = {};
  list.forEach(e => (groups[e.date] ||= []).push(e));
  $('#exp-list').innerHTML = Object.entries(groups).map(([d, rows]) => {
    const sk = rows.filter(e => e.currency === 'KRW').reduce((s, e) => s + e.amount, 0);
    const st = rows.filter(e => e.currency === 'TWD').reduce((s, e) => s + e.amount, 0);
    return `<div class="exp-day"><span>📅 ${esc(dateLabel(d))}</span><span>${[sk ? fmtMoney(sk, 'KRW') : '', st ? fmtMoney(st, 'TWD') : ''].filter(Boolean).join(' + ')}</span></div>` +
      rows.map(e => `<div class="card exp-item">
        <div class="ei-main"><div class="ei-name">${esc(e.item)}</div>
          <div class="ei-sub"><span class="tag">${esc(e.cat)}</span><span>${esc(e.payer)} 付</span><span>${e.split === 'self' ? '・自己的' : '・三人平分'}</span></div></div>
        <div class="ei-amt">${fmtMoney(e.amount, e.currency)}</div>
        <button class="icon-btn" data-edit="${e.id}" aria-label="編輯">✏️</button>
      </div>`).join('');
  }).join('') || (expenses.length ? '<p class="empty">這天沒有記帳</p>' : '');
}

// ---------- 🧳 行前準備 ----------
let packing = [];
function renderPacking() {
  $('#pack-cat').innerHTML = PACKING_CATS.map(c => `<option>${c}</option>`).join('');
  const personal = packing.filter(p => !p.shared), shared = packing.filter(p => p.shared);
  const bar = (label, done, total) => `<div class="progress-row"><span>${label}</span><div class="bar"><i style="width:${total ? done / total * 100 : 0}%;background:var(--mint)"></i></div><span class="bar-val">${done}/${total}</span></div>`;
  $('#pack-progress').innerHTML = '<h3>📦 準備進度</h3>' +
    PEOPLE.map((p, i) => bar(p, personal.filter(x => x.checks?.[pkey(i)]).length, personal.length)).join('') +
    bar('共用', shared.filter(x => x.done).length, shared.length);

  const cats = [...PACKING_CATS, ...new Set(packing.map(p => p.cat).filter(c => !PACKING_CATS.includes(c)))];
  $('#pack-list').innerHTML = cats.map(c => {
    const rows = packing.filter(p => p.cat === c).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    if (!rows.length) return '';
    return `<div class="card pack-group"><h3><span>${esc(c)}</span></h3>` + rows.map(p => {
      const allDone = p.shared ? p.done : PEOPLE.every((_, i) => p.checks?.[pkey(i)]);
      const ctrl = p.shared
        ? `<button class="check ${p.done ? 'on' : ''}" data-done="${p.id}" aria-label="完成">${p.done ? '✓' : ''}</button>`
        : '';
      const who = p.shared ? '<div class="who"><span class="tag">共用・一人完成就好</span></div>'
        : `<div class="who">${PEOPLE.map((n, i) => `<button class="${p.checks?.[pkey(i)] ? 'on' : ''}" data-check="${p.id}" data-k="${pkey(i)}">${p.checks?.[pkey(i)] ? '✓ ' : ''}${n}</button>`).join('')}</div>`;
      return `<div class="pack-item ${allDone ? 'all-done' : ''}">${ctrl}<div class="pi-main"><div class="pi-text">${esc(p.text)}</div>${p.note ? `<div class="pi-note">${esc(p.note)}</div>` : ''}${who}</div><button class="icon-btn" data-edit="${p.id}" aria-label="編輯">✏️</button></div>`;
    }).join('') + '</div>';
  }).join('');
}

// ---------- 🍜 美食清單 ----------
let spots = [], spotFilter = 'all';
const SPOT_FILTERS = [['all', '全部'], ['todo', '還沒吃'], ['done', '吃過了']];
const DAY_OPTS = [['', '還沒決定'], ...DAYS.map(d => [String(d.day), `Day ${d.day}（${d.date}）`])];
function renderSpots() {
  $('#spot-day').innerHTML = DAY_OPTS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
  $('#spot-filter').innerHTML = SPOT_FILTERS.map(([v, l]) => {
    const n = spots.filter(s => v === 'all' || (v === 'todo' ? !s.done : !!s.done)).length;
    return `<button class="chip ${spotFilter === v ? 'active' : ''}" data-f="${v}"><b>${l}</b><small>${n} 個</small></button>`;
  }).join('');
  const rows = spots.filter(s => spotFilter === 'all' || (spotFilter === 'todo' ? !s.done : !!s.done))
    .sort((a, b) => (+a.day || 9) - (+b.day || 9) || (a.createdAt || 0) - (b.createdAt || 0));
  $('#spot-list').innerHTML = rows.map(s => `
    <div class="card spot ${s.done ? 'done' : ''}">
      <button class="check ${s.done ? 'on' : ''}" data-done="${s.id}" aria-label="完成">${s.done ? '✓' : ''}</button>
      <div class="sp-main"><div class="sp-name">🍜 ${esc(s.name)}</div>
        <div class="sp-sub">${[s.day ? `Day ${s.day}` : '', s.area, s.note].filter(Boolean).map(esc).join('・')}</div></div>
      <button class="icon-btn" data-edit="${s.id}" aria-label="編輯">✏️</button>
    </div>`).join('') || '<p class="empty">這裡還是空的</p>';
}
$('#spot-filter').addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) { spotFilter = c.dataset.f; renderSpots(); } });

// ---------- 💡 韓文 ----------
const PHRASES = [
  ['안녕하세요', 'an-nyeong-ha-se-yo', '你好'],
  ['감사합니다', 'gam-sa-ham-ni-da', '謝謝'],
  ['이거 주세요', 'i-geo ju-se-yo', '請給我這個'],
  ['얼마예요?', 'eol-ma-ye-yo', '多少錢？'],
  ['세 명이에요', 'se myeong-i-e-yo', '我們 3 個人'],
  ['맵지 않게 해 주세요', 'maep-ji an-ke hae ju-se-yo', '請不要太辣'],
  ['계산해 주세요', 'gye-san-hae ju-se-yo', '請結帳'],
  ['화장실 어디예요?', 'hwa-jang-sil eo-di-ye-yo', '廁所在哪裡？'],
  ['여기로 가 주세요', 'yeo-gi-ro ga ju-se-yo', '請到這裡（給司機看地址）'],
  ['영수증 주세요', 'yeong-su-jeung ju-se-yo', '請給我收據'],
];
$('#phrases').innerHTML = PHRASES.map(([ko, rom, zh]) => `<div class="phrase"><span class="ko">${ko}</span><span class="zh">${zh}</span><span class="rom">${rom}</span></div>`).join('');

// ---------- 啟動 ----------
renderCountdown();
renderFlights();
renderDays();
renderMap();
renderTransportDays();
fillExpenseForm();
renderExpenses();
renderPacking();
renderSpots();
let startTab = 'days';
try { startTab = localStorage.getItem('busan-tab') || 'days'; } catch {}
switchTab(document.getElementById('tab-' + startTab) ? startTab : 'days');

(async () => {
  const store = await getStore();

  // 記帳
  store.subscribe('expenses', rows => { expenses = rows.map(r => ({ ...r, amount: +r.amount || 0 })); renderExpenses(); });
  store.subscribeSetting('rate', v => { rate = +v > 0 ? +v : null; $('#rate').value = rate ?? ''; renderExpenses(); });
  $('#rate').addEventListener('change', e => { const v = +e.target.value; store.setSetting('rate', v > 0 ? v : null); });
  $('#exp-filter').addEventListener('change', e => { expFilter = e.target.value; renderExpenses(); });
  $('#exp-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const cat = f.cat === '__custom' ? (f.catCustom || '').trim() || '其他' : f.cat;
    const amount = +f.amount;
    if (!(amount > 0)) return toast('金額要大於 0');
    store.add('expenses', { date: f.date, payer: f.payer, item: f.item.trim(), cat, split: f.split, amount, currency: f.currency });
    e.target.item.value = ''; e.target.amount.value = ''; e.target.catCustom.value = '';
    $('#exp-cat-custom-wrap').hidden = true; $('#exp-cat').value = cat;
    toast('記好了 ✍️');
  });
  $('#exp-list').addEventListener('click', e => {
    const id = e.target.closest('[data-edit]')?.dataset.edit; if (!id) return;
    const x = expenses.find(r => r.id === id); if (!x) return;
    openModal({
      title: '編輯花費', values: x,
      fields: [
        { name: 'date', label: '日期', type: 'select', options: DATE_OPTS },
        { name: 'payer', label: '誰付款', type: 'select', options: PEOPLE.map(p => [p, p]) },
        { name: 'item', label: '項目', required: true, span2: true },
        { name: 'cat', label: '分類（可直接打字）' },
        { name: 'split', label: '分攤', type: 'select', options: [['all', '三人平分'], ['self', '只算付款人']] },
        { name: 'amount', label: '金額', type: 'number', required: true },
        { name: 'currency', label: '幣別', type: 'select', options: [['KRW', '₩ 韓元'], ['TWD', 'NT$ 台幣']] },
      ],
      onSave: v => store.update('expenses', id, { ...v, amount: +v.amount || 0, cat: v.cat.trim() || '其他', item: v.item.trim() }),
      onDelete: () => store.remove('expenses', id),
    });
  });

  // 行前準備
  store.seed('packing', SEED_PACKING.map(s => ({ cat: s.cat, text: s.text, note: s.note || '', shared: !!s.shared, done: !!s.done, checks: {} }))).catch(console.error);
  store.subscribe('packing', rows => { packing = rows; renderPacking(); });
  $('#pack-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    store.add('packing', { text: f.text.trim(), cat: f.cat, note: f.note.trim(), shared: !!f.shared, done: false, checks: {} });
    e.target.text.value = ''; e.target.note.value = '';
    toast('加進清單了 🧳');
  });
  $('#pack-list').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.check) { const p = packing.find(x => x.id === b.dataset.check); store.update('packing', p.id, { ['checks.' + b.dataset.k]: !p.checks?.[b.dataset.k] }); }
    else if (b.dataset.done) { const p = packing.find(x => x.id === b.dataset.done); store.update('packing', p.id, { done: !p.done }); }
    else if (b.dataset.edit) {
      const p = packing.find(x => x.id === b.dataset.edit);
      openModal({
        title: '編輯項目', values: { ...p, shared: p.shared ? '1' : '' },
        fields: [
          { name: 'text', label: '項目', required: true, span2: true },
          { name: 'cat', label: '分類', type: 'select', options: [...new Set([...PACKING_CATS, p.cat])].map(c => [c, c]) },
          { name: 'shared', label: '類型', type: 'select', options: [['', '每人各自準備'], ['1', '共用／一人完成就好']] },
          { name: 'note', label: '備註', span2: true },
        ],
        onSave: v => store.update('packing', p.id, { text: v.text.trim(), cat: v.cat, shared: !!v.shared, note: v.note.trim() }),
        onDelete: () => store.remove('packing', p.id),
      });
    }
  });

  // 美食清單
  store.seed('spots', SEED_SPOTS.map(s => ({ type: s.type, name: s.name, area: s.area || '', day: s.day ? String(s.day) : '', note: s.note || '', done: false }))).catch(console.error);
  // 移除舊版的打卡景點；把 SPOTS_ADDED 裡還沒補過的項目補進來（記在 settings.spotsAdded）
  let added = null, rawSpots = [], spotsLoaded = false, migrating = false;
  const migrateSpots = () => {
    if (added === null || !spotsLoaded || migrating) return;
    const todo = SPOTS_ADDED.filter(n => !added.includes(n));
    const photos = rawSpots.filter(s => s.type === 'photo');
    if (!todo.length && !photos.length) return;
    migrating = true;
    photos.forEach(s => store.remove('spots', s.id));
    todo.forEach(name => {
      const seed = SEED_SPOTS.find(x => x.name === name);
      if (!rawSpots.some(s => s.name === name)) store.add('spots', { type: 'food', name, area: seed?.area || '', day: seed?.day ? String(seed.day) : '', note: seed?.note || '', done: false });
    });
    store.setSetting('spotsAdded', [...added, ...todo]).finally(() => { migrating = false; });
  };
  store.subscribeSetting('spotsAdded', v => { added = Array.isArray(v) ? v : []; migrateSpots(); });
  store.subscribe('spots', rows => { rawSpots = rows; spots = rows.filter(s => s.type !== 'photo'); spotsLoaded = true; renderSpots(); migrateSpots(); });
  $('#spot-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    store.add('spots', { type: 'food', name: f.name.trim(), day: f.day, area: f.area.trim(), note: f.note.trim(), done: false });
    e.target.name.value = ''; e.target.area.value = ''; e.target.note.value = '';
    toast('加進清單了 📍');
  });
  $('#spot-list').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.done) { const s = spots.find(x => x.id === b.dataset.done); store.update('spots', s.id, { done: !s.done }); }
    else if (b.dataset.edit) {
      const s = spots.find(x => x.id === b.dataset.edit);
      openModal({
        title: '編輯', values: s,
        fields: [
          { name: 'name', label: '名稱', required: true, span2: true },
          { name: 'day', label: '哪一天', type: 'select', options: DAY_OPTS },
          { name: 'area', label: '地點', span2: true },
          { name: 'note', label: '備註', span2: true },
        ],
        onSave: v => store.update('spots', s.id, { name: v.name.trim(), day: v.day, area: v.area.trim(), note: v.note.trim() }),
        onDelete: () => store.remove('spots', s.id),
      });
    }
  });
})();
