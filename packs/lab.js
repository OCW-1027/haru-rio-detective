/* == engine/weather-challenge.js == */
/* engine/weather-challenge.js — 新コンテンツ② お天気予報チャレンジ (気象科学)
 * 本物の 気象データ (Open-Meteo, 非商用・キー不要) を 見て「あした の 天気」を 予報 → 次の日 実際の 天気で 採点。
 * 練習モード: 過去の ある日の データで 予報 → その場で 答え合わせ。
 * 保存: State.v2.wx = { preds: [{city, date, wx, tmax, tmin, pro, made}], done: [{city, date, score, pro, ...}] }
 * Dependencies: State, saveState, showPage, sfx, escapeHtml, Hub
 */
const WeatherChallenge = (function () {
  const KORARIN = 'assets/img/chars/spirits/korarin_greet_01.webp';
  const KORADON = 'assets/img/chars/spirits/koradon_idle_01.webp';
  const API = 'https://api.open-meteo.com/v1/forecast';
  const ARCHIVE = 'https://archive-api.open-meteo.com/v1/archive';
  const CITIES = [
    { id: 'tokyo', name: '東京', lat: 35.69, lon: 139.69, up: ['osaka', 'fukuoka'] },
    { id: 'osaka', name: '大阪', lat: 34.69, lon: 135.50, up: ['hiroshima', 'fukuoka'] },
    { id: 'sapporo', name: '札幌', lat: 43.06, lon: 141.35, up: ['akita', 'vladivostok'] },
    { id: 'naha', name: '那覇', lat: 26.21, lon: 127.68, up: ['taipei', 'shanghai'] },
  ];
  const UP = {
    osaka: { name: '大阪', lat: 34.69, lon: 135.50 }, fukuoka: { name: '福岡', lat: 33.59, lon: 130.40 },
    hiroshima: { name: '広島', lat: 34.39, lon: 132.46 }, akita: { name: '秋田', lat: 39.72, lon: 140.10 },
    vladivostok: { name: 'ウラジオストク', lat: 43.12, lon: 131.89 }, taipei: { name: '台北', lat: 25.03, lon: 121.56 },
    shanghai: { name: '上海', lat: 31.23, lon: 121.47 },
  };
  const WX = { sun: { n: '晴れ', i: '☀️', en: 'sunny' }, cloud: { n: 'くもり', i: '☁️', en: 'cloudy' }, rain: { n: '雨', i: '☔', en: 'rainy' }, snow: { n: '雪', i: '⛄', en: 'snowy' } };

  let cityId = 'tokyo';
  function area() { return document.getElementById('wxArea'); }
  function esc(s) { return escapeHtml(String(s)); }
  function data() { if (!State.v2) State.v2 = {}; const d = State.v2.wx || (State.v2.wx = {}); d.preds = d.preds || []; d.done = d.done || []; return d; }
  function save() { try { saveState(); } catch (e) {} }
  function jstDate(off) { const t = new Date(Date.now() + 9 * 3600e3 + (off || 0) * 864e5); return t.toISOString().slice(0, 10); }
  function addDays(d, n) { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
  function jpDate(d) { const t = new Date(d + 'T00:00:00Z'); return (t.getUTCMonth() + 1) + '月' + t.getUTCDate() + '日 (' + '日月火水木金土'[t.getUTCDay()] + ')'; }
  const city = id => CITIES.find(c => c.id === id);

  // WMO 天気コード + 降水量 → 4分類
  function cat(code, precip) {
    const snow = (code >= 71 && code <= 77) || code === 85 || code === 86;
    if (precip >= 1 || (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return snow ? 'snow' : 'rain';
    if (snow) return 'snow';
    return code <= 2 ? 'sun' : 'cloud';
  }
  // 採点: 天気 50点 (近い 天気は 部分点) + 最高気温 25点 + 最低気温 25点 (1℃ずれる ごとに −5)
  const NEAR = { 'sun>cloud': 15, 'cloud>sun': 15, 'cloud>rain': 15, 'rain>cloud': 15, 'rain>snow': 30, 'snow>rain': 30, 'cloud>snow': 10, 'snow>cloud': 10 };
  function score(p, a) {
    let s = p.wx === a.wx ? 50 : (NEAR[p.wx + '>' + a.wx] || 0);
    s += Math.max(0, 25 - 5 * Math.round(Math.abs(p.tmax - a.tmax)));
    s += Math.max(0, 25 - 5 * Math.round(Math.abs(p.tmin - a.tmin)));
    return s;
  }
  async function getJSON(url) {
    const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json();
  }
  const DAILY = 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum';
  const HOURLY = 'pressure_msl,relative_humidity_2m,cloud_cover,wind_direction_10m';
  function q(o) { return Object.keys(o).map(k => k + '=' + encodeURIComponent(o[k])).join('&'); }

  // ---------- データ 取得 ----------
  async function liveData(c) {
    const main = await getJSON(API + '?' + q({ latitude: c.lat, longitude: c.lon, daily: DAILY, hourly: HOURLY, past_days: 3, forecast_days: 2, timezone: 'Asia/Tokyo' }));
    const ups = await Promise.all(c.up.map(id => getJSON(API + '?' + q({ latitude: UP[id].lat, longitude: UP[id].lon, daily: DAILY, past_days: 0, forecast_days: 1, timezone: 'Asia/Tokyo' })).then(j => ({ id: id, j: j })).catch(() => null)));
    return { main: main, ups: ups.filter(Boolean), today: jstDate(0) };
  }
  async function archiveData(c, day) {
    const main = await getJSON(ARCHIVE + '?' + q({ latitude: c.lat, longitude: c.lon, daily: DAILY, hourly: HOURLY, start_date: addDays(day, -3), end_date: addDays(day, 1), timezone: 'Asia/Tokyo' }));
    const ups = await Promise.all(c.up.map(id => getJSON(ARCHIVE + '?' + q({ latitude: UP[id].lat, longitude: UP[id].lon, daily: DAILY, start_date: day, end_date: day, timezone: 'Asia/Tokyo' })).then(j => ({ id: id, j: j })).catch(() => null)));
    return { main: main, ups: ups.filter(Boolean), today: day };
  }
  function dayIdx(j, d) { return j.daily.time.indexOf(d); }
  function dayRec(j, d) { const i = dayIdx(j, d); if (i < 0) return null; const D = j.daily; return { code: D.weather_code[i], tmax: D.temperature_2m_max[i], tmin: D.temperature_2m_min[i], pr: D.precipitation_sum[i], wx: cat(D.weather_code[i], D.precipitation_sum[i]) }; }

  // ---------- 観測データの 表示 ----------
  function panel(dt, hideFuture) {
    const j = dt.main, today = dt.today;
    let h = '<div class="wx-box"><div class="wx-h">📅 ' + esc(city(cityId).name) + ' の ここ数日</div><div class="wx-days">';
    for (let k = -3; k <= 0; k++) {
      const d = addDays(today, k), r = dayRec(j, d); if (!r) continue;
      h += '<div class="wx-day' + (k === 0 ? ' today' : '') + '"><small>' + (k === 0 ? (hideFuture === 'archive' ? 'この日' : 'きょう') : jpDate(d)) + '</small><span class="wx-ico">' + WX[r.wx].i + '</span><b>' + Math.round(r.tmax) + '° / ' + Math.round(r.tmin) + '°</b><small>💧' + r.pr.toFixed(1) + 'mm</small></div>';
    }
    h += '<div class="wx-day q"><small>あした</small><span class="wx-ico">❓</span><b>予報しよう</b></div></div></div>';
    // 気圧グラフ (過去 48時間)
    const H = j.hourly, end = H.time.findIndex(t => t >= today + 'T' + (hideFuture === 'archive' ? '23:00' : nowHour()));
    const last = end < 0 ? H.time.length - 1 : end;
    const from = Math.max(0, last - 48);
    const P = H.pressure_msl.slice(from, last + 1), T = H.time.slice(from, last + 1);
    if (P.length > 2) {
      const mn = Math.min(...P) - 1, mx = Math.max(...P) + 1, W = 320, Hh = 110;
      const pts = P.map((p, i) => (i / (P.length - 1) * (W - 20) + 10).toFixed(1) + ',' + (Hh - 14 - (p - mn) / (mx - mn) * (Hh - 30)).toFixed(1)).join(' ');
      const diff = P[P.length - 1] - P[Math.max(0, P.length - 25)];
      h += '<div class="wx-box"><div class="wx-h">🧭 気圧の 変化 (48時間)</div><svg viewBox="0 0 ' + W + ' ' + Hh + '" class="wx-chart"><polyline points="' + pts + '" fill="none" stroke="#2a6fb0" stroke-width="2.5"/><text x="10" y="12">' + Math.round(mx) + 'hPa</text><text x="10" y="' + (Hh - 2) + '">' + Math.round(mn) + 'hPa</text><text x="' + (W - 10) + '" y="' + (Hh - 2) + '" text-anchor="end">いま</text></svg>';
      h += '<p class="wx-small">24時間で <b class="' + (diff < -2 ? 'down' : diff > 2 ? 'up' : '') + '">' + (diff >= 0 ? '+' : '') + diff.toFixed(1) + ' hPa</b> ' + (diff < -2 ? '⬇ 下がっている' : diff > 2 ? '⬆ 上がっている' : '→ あまり 変わらない') + '</p></div>';
      const hum = H.relative_humidity_2m[last], cl = H.cloud_cover[last], wd = H.wind_direction_10m[last];
      h += '<div class="wx-box wx-now"><span>💧 湿度 <b>' + Math.round(hum) + '%</b></span><span>☁ 雲の 量 <b>' + Math.round(cl) + '%</b></span><span>🌬 風向き <b>' + windName(wd) + '</b></span></div>';
    }
    // 西の 都市
    if (dt.ups.length) {
      h += '<div class="wx-box"><div class="wx-h">🗾 西の 都市の ' + (hideFuture === 'archive' ? 'この日' : 'きょう') + 'の 天気 (天気は 西から 東へ)</div><div class="wx-ups">';
      dt.ups.forEach(u => { const r = dayRec(u.j, today); if (r) h += '<div class="wx-up"><b>' + esc(UP[u.id].name) + '</b><span class="wx-ico">' + WX[r.wx].i + '</span><small>' + WX[r.wx].n + ' ・ ' + Math.round(r.tmax) + '°</small></div>'; });
      h += '</div></div>';
    }
    return h;
  }
  function nowHour() { const t = new Date(Date.now() + 9 * 3600e3); return String(t.getUTCHours()).padStart(2, '0') + ':00'; }
  function windName(d) { return ['北', '北東', '東', '南東', '南', '南西', '西', '北西'][Math.round(((d % 360) + 360) % 360 / 45) % 8] + 'の 風'; }
  const HINTS = '<div class="wx-box wx-talk"><img src="' + KORARIN + '" alt=""><div><b>コラリンの 予報の コツ</b><ul>' +
    '<li>気圧が 下がっている → 低気圧が 近づき 天気が 悪くなりやすい。上がっている → 晴れやすい。</li>' +
    '<li>日本の 天気は 偏西風で <b>西から 東へ</b> 変わる。西の 都市が 今日 雨なら、あした こちらも 雨かも。</li>' +
    '<li>湿度が 高く 雲が 多い → 雨の 前ぶれ。</li>' +
    '<li>気温は きょうを 基準に。雨や くもりなら 最高気温は 低め、晴れた 冬の 朝は 冷え込む (放射冷却)。</li></ul></div></div>';

  function predictForm(btnLabel) {
    let h = '<div class="wx-box"><div class="wx-h">🔮 あしたの 予報</div><div class="wx-cats">';
    Object.keys(WX).forEach(k => { h += '<button class="wx-cat" data-wx="' + k + '"><span>' + WX[k].i + '</span>' + WX[k].n + '</button>'; });
    h += '</div><label class="wx-sl">最高気温 <b id="wxMaxV">--</b>℃<input type="range" id="wxMax" min="-15" max="40" step="1"></label>';
    h += '<label class="wx-sl">最低気温 <b id="wxMinV">--</b>℃<input type="range" id="wxMin" min="-25" max="32" step="1"></label>';
    h += '<button class="wx-primary" id="wxSubmit" disabled>' + btnLabel + '</button></div>';
    return h;
  }
  function bindForm(dt, onSubmit) {
    const r = dayRec(dt.main, dt.today) || { tmax: 15, tmin: 8 };
    const mx = document.getElementById('wxMax'), mn = document.getElementById('wxMin');
    mx.value = Math.round(r.tmax); mn.value = Math.round(r.tmin);
    const upd = () => { document.getElementById('wxMaxV').textContent = mx.value; document.getElementById('wxMinV').textContent = mn.value; if (+mn.value > +mx.value) mn.value = mx.value; };
    mx.oninput = upd; mn.oninput = upd; upd();
    let wx = null;
    area().querySelectorAll('[data-wx]').forEach(b => b.onclick = () => { sfx('click'); wx = b.dataset.wx; area().querySelectorAll('[data-wx]').forEach(x => x.classList.toggle('on', x === b)); document.getElementById('wxSubmit').disabled = false; });
    document.getElementById('wxSubmit').onclick = () => { sfx('click'); onSubmit({ wx: wx, tmax: +mx.value, tmin: +mn.value }); };
  }

  // ---------- ホーム ----------
  async function home() {
    const d = data();
    let h = '<div class="wx-hero"><div><div class="wx-kicker">気象予報士 見習い</div><h1 class="wx-h1">お天気予報チャレンジ</h1><p>本物の 気象データで あしたの 天気を 予報! 次の日に 実際の 天気で 採点されるよ。</p></div><img src="' + KORARIN + '" alt=""></div>';
    h += '<div class="wx-cities">'; CITIES.forEach(c => { h += '<button class="wx-city' + (c.id === cityId ? ' on' : '') + '" data-city="' + c.id + '">' + c.name + '</button>'; }); h += '</div>';
    h += '<div id="wxPending"></div>';
    const avg = arr => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : '—';
    const mine = d.done.filter(x => x.mode === 'live');
    h += '<div class="wx-box wx-rec"><div><b>' + mine.length + '</b><small>本番 予報</small></div><div><b>' + avg(mine.map(x => x.score)) + '</b><small>平均点 (あなた)</small></div><div><b>' + avg(mine.filter(x => x.pro != null).map(x => x.pro)) + '</b><small>平均点 (プロの 予報)</small></div></div>';
    h += '<button class="wx-primary" id="wxLive">☀ あしたの ' + esc(city(cityId).name) + 'を 予報する (本番)</button>';
    h += '<button class="wx-secondary" id="wxPrac">🎲 練習モード (過去の 1日で すぐ 答え合わせ)</button>';
    if (typeof WxLab !== 'undefined') h += '<button class="wx-secondary" id="wxMap">🗺️ 予報の 前に きょうの 本物の 天気図を 見る</button>';
    if (d.done.length) {
      h += '<div class="wx-h2">📒 予報の 記録</div><div class="wx-hist">';
      d.done.slice(-12).reverse().forEach(x => { h += '<div class="wx-hrow"><span>' + (x.mode === 'live' ? '本番' : '練習') + ' ' + esc((city(x.city) || {}).name || '') + ' ' + jpDate(x.date) + '</span><span>' + WX[x.p.wx].i + '→' + WX[x.a.wx].i + '</span><b>' + x.score + '点</b></div>'; });
      h += '</div>';
    }
    h += '<p class="wx-note">データ: Open-Meteo (非商用 無料 API)。プロの 予報 = 同じ サイトの 数値予報モデル。</p>';
    area().innerHTML = h;
    area().querySelectorAll('[data-city]').forEach(b => b.onclick = () => { sfx('click'); cityId = b.dataset.city; home(); });
    document.getElementById('wxLive').onclick = () => { sfx('click'); live(); };
    document.getElementById('wxPrac').onclick = () => { sfx('click'); practice(); };
    const mb = document.getElementById('wxMap'); if (mb) mb.onclick = () => { sfx('click'); stop(); WxLab.open(); WxLab.live(); };
    checkPending();
  }
  async function checkPending() {
    const d = data(), today = jstDate(0);
    const due = d.preds.filter(p => p.date < today);
    const waiting = d.preds.filter(p => p.date >= today);
    const box = document.getElementById('wxPending'); if (!box) return;
    let h = '';
    waiting.forEach(p => { h += '<div class="wx-box wx-wait">⏳ ' + esc(city(p.city).name) + ' ' + jpDate(p.date) + ' の 予報: ' + WX[p.wx].i + ' ' + p.tmax + '° / ' + p.tmin + '° — あした 以降に 採点</div>'; });
    box.innerHTML = h;
    for (const p of due) {
      try {
        const c = city(p.city);
        const j = await getJSON(API + '?' + q({ latitude: c.lat, longitude: c.lon, daily: DAILY, past_days: 7, forecast_days: 1, timezone: 'Asia/Tokyo' }));
        if (!box.isConnected) return;   // ほかの 画面へ 行った → 次に 開いた ときに 採点
        const a = dayRec(j, p.date); if (!a) continue;
        const sc = score(p, a), pro = p.pro ? score(p.pro, a) : null;
        d.done.push({ mode: 'live', city: p.city, date: p.date, p: { wx: p.wx, tmax: p.tmax, tmin: p.tmin }, a: { wx: a.wx, tmax: a.tmax, tmin: a.tmin }, score: sc, pro: pro });
        d.preds = d.preds.filter(x => x !== p); save();
        resultView({ mode: 'live', city: p.city, date: p.date, p: p, a: a, score: sc, pro: pro, proP: p.pro });
        return;
      } catch (e) { /* オフライン: あとで */ }
    }
  }

  // ---------- 本番 ----------
  async function live() {
    const c = city(cityId), target = jstDate(1);
    if (data().preds.some(p => p.city === cityId && p.date === target)) { area().innerHTML = head('本番 予報') + '<div class="wx-box wx-center">' + esc(c.name) + 'の ' + jpDate(target) + ' は もう 予報したよ! あした 採点を 見に来てね。</div>'; return bindHead(); }
    area().innerHTML = head('本番 予報') + '<div class="wx-box wx-center">📡 気象データを 読み込み中…</div>'; bindHead();
    const wait = area().firstElementChild, gone = () => area().firstElementChild !== wait;   // 読み込み中に 戻った → あとから 画面を 出さない
    let dt;
    try { dt = await liveData(c); } catch (e) { if (gone()) return; area().innerHTML = head('本番 予報') + '<div class="wx-box wx-center">📡 データを 読み込めなかった… インターネットに つながっているか 確認してね。<br><small>' + esc(e.message) + '</small></div>'; return bindHead(); }
    if (gone()) return;
    let h = head(esc(c.name) + ' ' + jpDate(target) + ' の 予報') + panel(dt, 'live') + HINTS + predictForm('📮 この 予報で 決定 (あした 採点)');
    area().innerHTML = h; bindHead();
    bindForm(dt, p => {
      const pr = dayRec(dt.main, target);
      Power.clear('wxc', 'earth'); data().preds.push({ city: cityId, date: target, wx: p.wx, tmax: p.tmax, tmin: p.tmin, pro: pr ? { wx: pr.wx, tmax: Math.round(pr.tmax), tmin: Math.round(pr.tmin) } : null, made: new Date().toISOString() });
      save();
      area().innerHTML = head('予報 完了') + '<div class="wx-box wx-talk"><img src="' + KORADON + '" alt=""><div><b>コラドン</b><p>予報を 受け付けたよ! ' + jpDate(target) + ' が 終わったら、実際の 天気と 比べて 採点するね。プロの 予報とも 勝負だ!</p></div></div><button class="wx-primary" id="wxHome">もどる</button>';
      bindHead(); document.getElementById('wxHome').onclick = () => home();
    });
  }

  // ---------- 練習 ----------
  async function practice() {
    const c = city(cityId);
    const back = 10 + Math.floor(Math.random() * 700);
    const day = jstDate(-back);
    area().innerHTML = head('練習モード') + '<div class="wx-box wx-center">📡 過去の データを 読み込み中…</div>'; bindHead();
    const wait = area().firstElementChild, gone = () => area().firstElementChild !== wait;   // 読み込み中に 戻った → あとから 画面を 出さない
    let dt;
    try { dt = await archiveData(c, day); } catch (e) { if (gone()) return; area().innerHTML = head('練習モード') + '<div class="wx-box wx-center">📡 データを 読み込めなかった… <br><small>' + esc(e.message) + '</small></div>'; return bindHead(); }
    const target = addDays(day, 1);
    if (gone()) return;
    let h = head('練習: ' + esc(c.name) + ' ' + jpDate(day) + ' の 次の日は?') + panel(dt, 'archive') + HINTS + predictForm('✅ 予報して 答え合わせ');
    area().innerHTML = h; bindHead();
    bindForm(dt, p => {
      const a = dayRec(dt.main, target); if (!a) return;
      const sc = score(p, a);
      Power.clear('wxc', 'earth'); data().done.push({ mode: 'prac', city: cityId, date: target, p: p, a: { wx: a.wx, tmax: a.tmax, tmin: a.tmin }, score: sc }); save();
      resultView({ mode: 'prac', city: cityId, date: target, p: p, a: a, score: sc, dt: dt, day: day });
    });
  }

  // ---------- 結果 ----------
  function resultView(r) {
    const c = city(r.city), a = r.a, p = r.p;
    let h = head((r.mode === 'live' ? '本番' : '練習') + ' の 結果');
    h += '<div class="wx-box wx-center"><div class="wx-score">' + r.score + '<small>点</small></div>' + (r.pro != null ? '<p>プロの 予報: <b>' + r.pro + '点</b> ' + (r.score > r.pro ? '🏆 プロに 勝った!' : r.score === r.pro ? '🤝 引き分け' : '💪 次は 勝とう') + '</p>' : '') + '</div>';
    h += '<div class="wx-box"><table class="wx-tbl"><tr><th></th><th>天気</th><th>最高</th><th>最低</th></tr>';
    h += '<tr><td>あなた</td><td>' + WX[p.wx].i + ' ' + WX[p.wx].n + '</td><td>' + p.tmax + '℃</td><td>' + p.tmin + '℃</td></tr>';
    if (r.proP) h += '<tr><td>プロ</td><td>' + WX[r.proP.wx].i + ' ' + WX[r.proP.wx].n + '</td><td>' + r.proP.tmax + '℃</td><td>' + r.proP.tmin + '℃</td></tr>';
    h += '<tr class="real"><td>実際</td><td>' + WX[a.wx].i + ' ' + WX[a.wx].n + '</td><td>' + Math.round(a.tmax) + '℃</td><td>' + Math.round(a.tmin) + '℃</td></tr></table>';
    h += '<p class="wx-small">' + esc(c.name) + ' ' + jpDate(r.date) + (a.pr != null ? ' ・ 降水量 ' + a.pr.toFixed(1) + 'mm' : '') + ' ・ 採点: 天気 50点 + 最高気温 25点 + 最低気温 25点 (1℃ずれる ごとに −5)</p></div>';
    if (r.mode === 'prac' && r.dt) h += explain(r);
    // 英語の 天気予報 (リスニング ボーナス)
    const en = 'Here is the weather report for ' + ({ tokyo: 'Tokyo', osaka: 'Osaka', sapporo: 'Sapporo', naha: 'Naha' }[r.city]) + '. It was ' + WX[a.wx].en + ', with a high of ' + Math.round(a.tmax) + ' degrees and a low of ' + Math.round(a.tmin) + ' degrees.';
    h += '<div class="wx-box"><div class="wx-h">🎧 English Weather Report</div><button class="wx-secondary" id="wxSay">🔊 英語で 聞く</button><details class="wx-ja"><summary>英文を 見る</summary><p class="wx-en">' + esc(en) + '</p></details></div>';
    h += '<button class="wx-primary" id="wxAgain">' + (r.mode === 'prac' ? '🎲 もう1問 練習' : 'もどる') + '</button><button class="wx-secondary" id="wxHome2">チャレンジの トップへ</button>';
    area().innerHTML = h; bindHead();
    document.getElementById('wxSay').onclick = () => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(en); u.lang = 'en-US'; u.rate = 0.9; speechSynthesis.speak(u); } catch (e) {} };
    document.getElementById('wxAgain').onclick = () => { sfx('click'); r.mode === 'prac' ? practice() : home(); };
    document.getElementById('wxHome2').onclick = () => { sfx('click'); home(); };
  }
  function explain(r) {
    const j = r.dt.main, H = j.hourly, day = r.day;
    const idx = H.time.findIndex(t => t >= day + 'T23:00'), i0 = Math.max(0, idx - 24);
    const dp = idx > 0 ? H.pressure_msl[idx] - H.pressure_msl[i0] : 0;
    const ups = r.dt.ups.map(u => ({ n: UP[u.id].name, r: dayRec(u.j, day) })).filter(x => x.r);
    const wet = ups.filter(x => x.r.wx === 'rain' || x.r.wx === 'snow');
    let h = '<div class="wx-box wx-talk"><img src="' + KORARIN + '" alt=""><div><b>コラリンの 解説</b><ul>';
    h += '<li>前の日の 気圧変化は <b>' + (dp >= 0 ? '+' : '') + dp.toFixed(1) + 'hPa</b>。' + (dp < -2 ? '下がっていたので 天気が 崩れる サインだった。' : dp > 2 ? '上がっていたので 天気が よくなる サインだった。' : '大きな 変化は なかった。') + '</li>';
    if (ups.length) h += '<li>西の 都市は ' + ups.map(x => x.n + ' ' + WX[x.r.wx].i).join('・') + '。' + (wet.length ? '西で 雨が 降っていたので、雨雲が 東へ 移動してきた 可能性が 高い。' : '西が 晴れていたので、こちらも 天気が 安定しやすかった。') + '</li>';
    h += '<li>実際は ' + WX[r.a.wx].n + '。最高気温は 前の日より ' + (r.a.tmax - (dayRec(j, day) || r.a).tmax >= 0 ? '+' : '') + (r.a.tmax - (dayRec(j, day) || r.a).tmax).toFixed(1) + '℃ 変化した。</li></ul></div></div>';
    return h;
  }

  function head(t) { return '<div class="wx-head"><button class="wx-back" id="wxBack">← もどる</button><div class="wx-title">' + t + '</div></div>'; }
  function bindHead() { const b = document.getElementById('wxBack'); if (b) b.onclick = () => { sfx('click'); home(); }; }
  function open() { showPage('pageWeatherCh'); home(); const p = document.getElementById('pageWeatherCh'); if (p) p.scrollTop = 0; }
  function stop() { try { speechSynthesis.cancel(); } catch (e) {} }
  return { open: open, stop: stop, _cat: cat, _score: score };
})();

;
/* == data/wxmap-base.js == */
/* data/wxmap-base.js — 天気図用 東アジア 地図 (Natural Earth 50m land, パブリックドメイン)
 * 投影: 正距円筒 (x = (経度-105)*10*cos36°, y = (60-緯度)*10)  範囲 東経105〜165度・北緯15〜60度 */
const WXMAP = { W: 485, H: 450, L0: 105, T0: 60, S: 10, K: 0.80902, land: "M131.1,465.7L133.7,468.7L133.4,470.0L127.4,470.0L125.0,466.1L124.1,465.9L125.1,464.8L128.8,465.0L130.4,466.2L131.1,465.7ZM137.6,468.0L136.2,466.7L136.5,464.3L138.5,465.4L137.6,468.0ZM137.0,453.4L136.1,450.4L136.2,449.6L138.0,450.3L137.0,453.4ZM138.7,415.1L139.7,415.4L140.1,416.8L139.0,419.4L139.0,424.2L141.7,428.8L138.6,438.2L134.3,440.7L134.4,443.3L132.6,446.8L135.1,452.6L134.7,455.2L135.9,458.9L138.2,460.5L139.9,460.0L139.5,458.2L142.6,456.8L145.1,458.1L146.4,462.5L148.0,461.6L148.2,459.4L152.2,461.6L152.1,462.8L150.1,463.5L152.3,467.3L152.0,468.9L154.9,470.0L148.1,469.6L146.9,465.6L141.9,460.7L141.3,461.1L141.6,463.4L142.9,466.0L142.4,468.1L140.6,464.8L135.7,460.6L133.5,461.6L132.2,463.5L130.2,463.2L128.2,461.2L126.5,462.0L126.3,458.1L128.8,455.1L129.0,453.5L126.1,451.2L126.1,455.2L124.9,455.5L123.4,452.1L122.0,451.5L119.5,437.4L120.0,436.7L122.6,439.5L124.1,439.3L124.5,438.4L123.8,434.7L124.8,429.1L124.3,423.6L126.2,414.9L130.3,413.8L137.1,417.1L138.7,415.1ZM47.1,404.4L44.1,412.5L37.9,417.5L36.6,417.8L29.9,414.6L29.7,407.0L34.6,402.4L33.8,402.3L34.9,401.0L41.8,399.5L45.2,400.2L45.9,398.6L48.0,400.5L48.7,403.4L47.1,404.4ZM126.9,379.7L126.1,376.4L123.9,374.5L122.0,369.1L122.4,363.5L129.8,349.7L134.2,347.2L136.8,349.4L136.1,354.7L132.3,369.3L128.6,376.2L128.1,380.8L126.9,379.7ZM131.2,281.9L136.0,284.5L136.4,285.1L133.6,284.5L131.2,281.9ZM154.7,460.2L155.5,459.2L157.1,461.3L156.4,464.3L154.2,463.9L154.7,460.2ZM156.2,354.1L155.6,356.4L154.8,356.5L154.4,355.6L156.2,354.1ZM185.3,336.7L183.3,339.1L183.9,335.7L185.6,334.1L185.3,333.1L186.9,333.3L188.1,331.2L188.6,332.8L185.0,335.6L185.3,336.7ZM140.1,299.7L139.8,300.6L137.7,299.9L137.3,298.6L140.1,299.7ZM193.3,273.5L191.4,273.7L191.5,272.2L192.9,272.4L193.3,273.5ZM195.1,268.7L195.6,270.1L194.6,271.7L194.1,270.5L195.1,268.7ZM172.6,265.4L177.2,264.8L177.0,266.6L172.2,268.0L171.3,267.2L172.6,265.4ZM173.0,255.0L171.8,256.3L170.8,256.0L171.9,254.4L173.0,255.0ZM198.0,253.3L198.0,254.6L197.1,256.9L196.3,256.3L196.8,253.9L198.0,253.3ZM184.7,251.3L186.4,251.2L186.5,252.9L185.1,252.7L184.7,251.3ZM191.3,252.6L190.0,251.3L191.9,249.9L192.1,252.0L191.3,252.6ZM195.5,317.5L199.9,315.3L197.1,318.7L195.5,317.5ZM206.4,297.6L205.4,296.1L206.3,295.3L207.7,296.3L206.4,297.6ZM210.8,291.7L210.0,296.0L209.3,296.1L209.9,293.3L210.8,291.7ZM202.3,274.8L203.6,274.6L203.9,276.6L202.3,278.1L202.3,274.8ZM216.0,264.0L214.7,267.3L217.6,267.5L217.2,268.8L218.5,271.2L215.7,275.3L213.1,286.0L210.9,285.6L211.1,287.4L207.8,289.8L208.6,287.3L208.0,284.2L208.5,282.9L207.6,282.8L206.8,284.4L206.6,286.0L207.5,287.3L207.0,288.2L203.9,287.1L203.4,285.9L204.6,285.5L204.9,284.0L203.8,282.3L203.8,279.1L205.4,277.8L207.4,273.8L206.3,273.4L206.7,271.7L204.2,268.2L203.3,269.0L203.7,271.5L204.9,271.5L205.0,273.0L202.7,272.3L200.4,274.3L200.9,272.7L199.7,271.2L199.7,269.4L202.2,271.5L198.9,267.6L199.1,266.6L201.0,266.8L200.8,265.6L205.2,263.7L206.2,261.7L208.0,260.7L210.0,261.3L211.8,264.0L216.0,264.0ZM240.6,261.8L237.1,264.7L236.1,267.5L234.3,265.5L232.1,264.8L228.8,266.4L225.5,272.5L223.6,272.4L224.2,271.0L222.4,270.8L221.9,269.4L222.6,267.1L221.7,266.7L221.8,265.7L218.7,266.6L223.6,263.1L224.8,260.1L226.0,259.0L227.6,260.7L230.3,260.3L231.6,259.3L231.4,257.6L234.2,256.5L239.8,257.7L240.6,261.8ZM242.4,254.6L242.2,257.1L240.5,257.9L240.0,257.1L242.4,254.6ZM295.6,194.7L297.7,197.1L299.2,201.6L298.5,208.9L296.6,210.3L295.0,216.0L292.1,216.6L290.7,219.5L291.5,225.3L291.3,228.9L289.1,232.7L287.8,237.7L290.2,242.8L288.0,243.7L286.9,244.9L286.3,247.8L282.5,251.0L281.5,250.4L281.8,247.0L283.9,244.6L283.1,243.3L281.8,243.4L280.3,245.9L281.1,247.5L280.5,248.5L278.9,247.0L276.4,247.9L275.8,251.6L274.2,253.7L273.1,253.0L273.5,250.3L274.3,249.7L272.8,248.8L271.6,249.1L268.5,254.0L263.3,253.4L259.4,254.2L261.1,252.3L258.6,251.7L258.4,252.8L257.8,252.7L258.1,249.6L257.3,249.5L255.1,253.2L257.9,255.7L257.7,256.8L253.5,258.2L250.1,264.4L248.3,265.1L246.4,264.5L243.7,259.9L243.5,257.1L245.2,255.8L246.1,253.8L243.0,253.7L240.6,252.3L236.6,252.9L234.4,254.7L227.7,257.0L223.7,257.5L221.0,256.8L219.6,261.6L216.3,259.5L209.7,260.2L209.4,257.4L210.4,256.1L213.2,255.9L225.9,244.9L234.5,244.9L244.1,242.5L244.9,242.8L244.6,244.1L245.4,244.7L248.2,245.0L250.0,243.9L251.6,242.3L250.8,240.1L251.3,238.8L256.4,232.6L256.6,228.0L257.6,226.2L261.5,224.8L261.6,225.6L258.1,228.8L259.0,231.6L261.3,232.5L263.0,230.5L269.6,227.8L272.1,225.3L274.1,221.6L278.3,218.6L283.5,205.9L283.1,201.4L281.1,200.8L282.4,199.8L283.2,197.4L282.5,194.0L285.4,191.5L285.9,188.0L288.2,188.0L289.2,191.7L290.7,190.6L292.2,191.2L293.1,190.1L293.2,187.9L289.6,188.6L290.4,185.2L293.4,186.5L294.9,186.0L294.6,191.6L295.6,194.7ZM469.6,-15.5L468.1,-17.1L464.3,-16.6L451.2,-7.5L446.4,-6.4L448.0,-10.3L443.3,-9.6L444.5,-11.3L444.0,-12.9L447.0,-16.5L447.5,-18.9L441.3,-17.2L438.4,-19.3L429.3,-17.5L424.5,-18.0L418.1,-14.8L417.7,-12.7L413.1,-10.0L410.3,-6.8L404.3,-3.8L398.8,1.7L397.6,4.7L404.3,5.5L405.9,6.4L405.8,8.1L402.1,8.6L400.1,7.8L396.5,9.2L394.0,7.8L391.2,7.9L390.5,9.1L386.9,10.7L382.8,9.7L380.9,10.9L374.8,11.2L373.1,9.2L382.3,7.8L378.6,6.8L375.0,4.4L368.0,5.1L369.5,4.4L361.2,2.3L356.5,3.7L357.6,5.1L354.3,4.7L353.9,6.3L355.7,6.3L353.8,7.4L351.9,7.4L350.0,5.9L343.9,7.3L336.0,5.4L333.9,7.8L332.1,8.3L328.1,5.9L314.5,5.9L304.0,7.6L299.5,10.0L296.1,13.5L289.5,17.0L286.8,21.9L283.2,23.1L272.3,30.3L264.5,38.6L244.8,50.6L244.8,52.7L249.6,54.2L257.2,53.8L256.6,62.0L260.1,61.8L261.0,59.7L259.7,58.7L260.0,58.2L264.3,57.2L261.6,59.0L265.6,60.5L260.9,64.5L266.6,64.0L271.2,60.4L271.6,61.8L269.0,64.8L270.6,64.6L272.6,61.3L272.3,57.0L277.7,58.1L280.8,57.2L284.6,59.5L286.0,61.9L288.7,64.0L294.3,67.1L294.5,68.2L292.7,69.8L289.9,69.1L293.3,71.6L293.2,74.5L292.3,75.6L295.2,78.2L294.2,80.8L290.7,83.8L287.4,92.0L287.5,98.7L288.2,99.2L286.9,100.9L287.3,104.0L285.7,109.5L286.2,110.4L284.1,115.8L278.1,121.1L275.1,126.2L271.7,129.4L269.7,134.6L264.4,141.8L257.3,148.3L251.9,155.1L249.8,156.3L246.6,161.6L243.8,164.7L234.7,170.5L227.8,173.0L224.2,171.2L220.9,171.2L220.9,166.9L218.0,169.0L217.4,169.0L218.5,167.2L216.8,167.4L211.6,173.7L208.0,173.4L209.0,174.8L208.2,176.7L204.2,178.2L200.3,182.9L199.7,184.1L200.4,187.0L199.9,191.4L196.9,192.7L190.2,198.7L185.8,200.0L182.6,202.2L182.4,205.4L181.4,206.3L181.2,207.9L184.3,209.2L188.7,213.2L197.5,229.4L197.4,239.5L198.8,239.5L198.7,240.5L196.8,246.7L194.8,248.8L190.2,249.0L189.5,249.8L189.7,251.3L186.8,250.7L186.4,249.8L183.8,250.5L183.2,251.1L183.8,252.8L181.3,251.8L181.9,253.7L180.6,255.4L179.4,254.5L180.0,252.4L177.2,255.6L176.0,254.9L174.2,256.9L173.8,255.1L172.0,253.3L174.1,253.0L173.7,252.4L174.7,251.8L173.3,251.8L172.2,248.5L174.9,244.3L173.8,243.5L176.0,241.3L174.3,238.3L173.8,233.1L171.4,233.1L171.2,232.3L173.8,229.9L176.2,230.5L176.9,231.8L177.8,230.6L175.9,228.1L176.3,227.1L174.5,222.8L175.0,222.2L172.9,221.2L170.8,222.6L170.3,221.3L168.0,220.1L164.7,222.8L164.3,221.6L161.7,220.7L163.5,219.2L159.3,218.7L160.8,217.7L162.3,214.4L166.3,213.1L163.2,211.9L165.1,207.1L164.7,204.7L160.0,202.4L158.9,203.8L158.2,202.1L156.5,200.9L156.5,199.9L154.6,201.6L150.9,201.2L150.3,202.1L144.3,204.0L140.2,206.3L137.4,209.5L134.9,210.0L134.7,211.3L130.8,212.7L130.3,210.8L134.9,208.9L134.5,207.8L136.1,206.1L131.7,206.2L131.6,204.6L133.6,203.6L133.6,201.6L135.9,200.5L139.7,195.0L138.7,193.1L136.4,191.6L136.2,190.3L135.3,191.5L130.9,191.0L125.2,197.7L116.4,202.5L115.1,205.9L113.1,208.2L107.6,209.3L105.5,207.7L103.4,208.7L101.6,213.1L102.4,215.8L105.3,218.2L111.6,218.7L112.8,219.6L114.0,223.0L113.2,223.6L112.9,226.7L115.6,228.6L119.4,228.4L120.4,226.5L123.9,223.8L123.4,223.2L127.4,221.7L134.6,225.4L137.2,225.5L138.0,224.7L140.3,225.9L142.9,226.0L141.1,229.3L141.7,230.5L140.3,231.7L138.8,230.4L137.0,230.4L129.9,233.9L127.9,233.7L128.6,235.6L127.1,235.9L126.5,238.7L124.5,239.5L124.0,237.7L122.8,238.0L122.1,238.8L123.7,240.2L116.7,247.0L114.6,251.5L114.9,252.5L116.1,252.5L123.5,257.3L125.4,263.6L128.4,269.8L128.3,273.4L132.2,275.7L133.1,278.5L136.2,281.0L136.5,283.0L135.6,283.0L132.3,281.4L129.2,281.3L125.6,278.9L121.6,280.6L127.1,280.2L127.7,281.8L134.8,286.8L136.2,289.4L136.5,290.8L132.8,292.1L129.4,294.4L128.6,296.1L125.0,296.1L122.9,297.6L125.4,297.0L126.5,298.7L131.5,297.0L134.9,300.2L138.2,301.3L133.5,305.2L136.6,303.7L137.3,305.1L136.9,308.6L135.2,307.4L133.1,308.7L134.9,310.5L133.8,310.7L134.8,311.5L133.3,313.6L134.4,317.1L131.6,317.8L131.2,316.5L130.6,316.7L129.1,319.6L127.4,319.9L128.1,321.1L126.1,324.2L126.3,325.9L123.6,329.0L121.7,333.7L120.4,333.9L119.9,331.5L119.0,332.7L118.0,332.2L120.4,336.7L117.0,339.5L114.4,338.8L115.9,340.5L118.3,340.0L117.6,344.1L118.3,346.1L114.7,345.5L115.6,347.7L113.1,347.9L112.5,350.7L110.3,351.6L111.0,352.5L110.5,353.8L105.9,353.7L105.2,355.2L103.9,355.3L105.4,356.2L105.6,357.5L102.2,361.6L100.9,361.6L100.1,364.1L99.4,362.9L97.7,364.2L96.4,363.5L96.0,365.5L94.1,366.5L94.6,367.2L93.3,368.2L92.8,370.5L91.0,370.2L87.8,372.0L86.1,371.5L84.9,372.8L82.5,371.8L79.7,373.8L78.1,372.4L77.3,374.7L75.0,374.6L75.5,376.0L75.0,377.0L72.0,376.0L72.9,374.9L69.7,371.4L69.7,368.7L68.9,369.0L67.4,370.9L69.2,374.1L69.2,377.8L65.9,379.2L65.4,377.9L64.3,380.9L63.2,380.6L61.4,382.2L59.5,380.2L59.8,382.0L59.1,382.6L56.2,381.5L53.4,384.4L48.7,384.9L45.0,387.9L43.8,386.6L43.5,388.3L41.7,390.6L41.9,391.4L43.4,391.6L43.0,393.3L44.6,394.8L43.2,397.1L40.0,397.0L39.5,395.9L40.2,395.5L37.7,390.8L37.9,388.7L39.9,385.2L37.9,384.8L36.6,383.1L36.8,384.6L33.0,385.6L33.2,384.1L30.5,383.7L29.1,381.0L28.2,381.0L28.3,383.7L26.9,383.1L26.3,384.4L22.7,385.0L19.5,387.2L19.0,389.4L17.5,390.5L13.6,390.0L14.2,392.6L12.5,394.7L12.3,397.1L8.0,400.6L5.0,410.3L7.2,415.0L12.1,420.5L12.0,422.8L11.1,422.5L22.9,436.8L24.5,436.7L30.9,446.2L34.8,461.4L34.6,467.2L35.5,470.0L-16.2,470.0L-16.2,-20.0L470.0,-20.0L469.3,-17.9L471.3,-17.0L469.6,-15.5ZM269.0,219.2L269.5,218.4L271.0,216.8L270.6,219.2L271.6,219.3L271.0,221.0L268.8,221.7L269.6,220.3L269.0,219.2ZM268.6,49.7L264.2,53.5L262.6,51.3L260.8,52.1L263.6,48.0L268.6,49.7ZM256.6,50.4L260.3,49.0L259.3,50.7L256.6,50.4ZM322.6,463.9L323.1,464.3L321.2,467.4L320.8,465.7L322.6,463.9ZM322.6,160.2L326.6,156.7L324.6,161.3L324.7,163.4L326.4,167.0L330.3,166.1L327.7,168.3L323.0,170.0L317.1,170.3L315.3,171.2L310.9,175.8L309.3,180.0L298.1,174.2L294.5,174.5L291.1,176.6L288.9,174.4L287.0,174.4L285.8,177.1L292.5,181.9L291.2,182.6L288.5,181.8L286.3,184.8L284.4,185.8L283.2,184.8L284.0,180.9L281.8,177.2L281.8,175.5L282.3,173.5L286.7,170.5L287.1,169.5L286.3,167.0L292.4,168.2L294.3,167.2L294.5,163.6L296.5,159.8L297.4,155.2L297.6,152.8L296.0,148.4L296.7,146.0L299.2,145.2L306.5,153.3L313.6,158.7L320.3,160.7L322.6,160.2ZM336.3,155.6L328.4,161.5L328.1,163.4L327.2,162.6L327.3,161.3L332.6,155.0L336.3,155.6ZM344.8,150.6L341.5,154.5L339.0,156.0L341.8,151.4L347.0,147.7L347.3,146.2L348.9,147.4L353.6,144.8L354.6,145.1L354.3,146.8L350.0,147.8L347.2,150.1L344.8,150.6ZM368.5,137.9L361.5,143.6L359.6,144.1L363.8,139.8L366.9,137.9L368.5,137.9ZM382.1,128.6L380.3,131.0L378.7,132.1L378.0,131.7L382.1,128.6ZM403.1,106.5L401.4,107.1L403.1,103.5L403.7,103.7L403.1,106.5ZM306.8,62.1L310.1,70.4L310.0,73.9L308.8,76.5L309.0,80.6L310.0,84.2L311.1,85.3L314.0,97.2L318.3,108.2L321.1,111.3L321.3,113.6L319.9,111.1L315.9,107.5L313.4,106.9L308.3,108.0L304.0,119.3L303.8,122.6L306.9,126.8L309.2,132.1L311.4,132.5L312.1,136.4L310.9,139.7L309.7,134.4L304.0,133.0L302.6,134.5L300.0,140.8L299.0,139.9L298.0,135.5L299.6,128.6L299.0,124.1L300.8,119.9L300.4,117.1L298.3,112.5L300.5,104.3L299.9,93.7L301.0,87.8L297.1,82.6L297.8,82.1L296.7,80.7L296.6,77.3L298.2,72.1L298.1,66.1L300.5,65.0L302.8,65.9L304.1,64.6L303.8,63.5L304.8,63.3L304.8,60.3L302.0,57.2L305.5,56.1L307.2,58.6L306.8,62.1ZM406.5,99.1L406.3,97.0L410.0,96.0L411.7,93.2L413.4,92.3L413.4,94.4L412.0,97.0L407.7,99.6L406.5,99.1ZM416.5,91.6L415.6,93.7L414.0,92.7L415.6,91.4L416.5,91.6ZM498.7,53.1L491.5,47.1L495.7,46.9L495.5,48.3L498.8,51.6L498.7,53.1ZM494.9,-0.9L496.3,-4.8L486.1,-1.0L486.0,0.5L485.0,1.6L480.9,-0.7L478.2,1.0L478.4,0.2L475.5,-0.4L472.5,1.7L471.4,7.0L468.7,8.9L469.0,10.1L462.3,15.5L460.8,19.2L461.5,20.8L464.5,22.2L464.3,22.8L466.4,20.5L471.1,22.1L470.7,23.6L467.4,26.4L467.3,27.6L467.6,31.9L471.3,33.1L471.9,37.7L469.6,39.6L467.9,39.3L466.2,37.7L469.5,34.8L466.6,35.1L465.1,36.0L465.4,37.4L461.8,39.1L458.9,45.0L459.4,47.9L462.0,52.5L458.1,54.8L454.1,54.0L451.2,54.6L445.6,58.1L443.7,62.2L445.2,68.7L441.6,67.6L434.8,70.9L432.6,69.7L432.3,70.4L433.7,71.3L432.7,73.7L432.8,76.2L429.6,81.9L418.6,90.3L416.8,86.2L415.5,74.9L413.5,71.3L409.0,46.5L410.3,39.3L412.5,33.0L418.5,28.5L420.5,25.3L419.0,22.5L420.6,21.7L424.3,22.0L426.1,19.8L431.0,19.9L438.6,14.8L443.7,8.7L459.1,-1.5L461.7,-4.7L469.0,-7.8L475.0,-9.2L473.7,-10.3L477.4,-13.4L475.7,-14.6L477.5,-17.1L477.9,-20.0L501.6,-20.0L501.6,-3.2L496.2,1.3L495.0,1.5L494.9,-0.9ZM475.4,10.3L481.5,7.7L482.7,10.3L482.3,11.1L472.8,14.8L475.1,12.0L475.4,10.3Z" };

;
/* == data/wx-gakka.js == */
/* 気象予報士 学科 ドリル (一般知識 + 専門知識) — cats: [id, icon, 名前, ippan|senmon], q: [分野, 問題, 正解, 誤, 誤, 誤, 解説] */
const WX_GAKKA = { cats: [["taiki", "🌍", "大気の 構造", "ippan"], ["netsu", "🔥", "大気の 熱力学", "ippan"], ["kousui", "☁️", "雲と 降水", "ippan"], ["housha", "☀️", "放射", "ippan"], ["riki", "🌀", "大気の 力学", "ippan"], ["gensho", "⛈️", "気象現象", "ippan"], ["kikou", "🌏", "気候と 大気の 大循環", "ippan"], ["kansoku", "📏", "気象観測", "ippan"], ["yohou", "🖥️", "天気予報の しくみ", "ippan"], ["houki", "⚖️", "気象業務法", "ippan"], ["sk_obs", "🛰️", "観測の 実務", "senmon"], ["sk_nwp", "💻", "数値予報", "senmon"], ["sk_ana", "🗺️", "天気図解析と 短期予報", "senmon"], ["sk_long", "📆", "季節予報", "senmon"], ["sk_bousai", "🚨", "防災気象情報", "senmon"]],
  q: [
["taiki", "対流圏では 高さとともに 気温は 平均して どのくらい 下がる?", "1kmで 約6.5℃", "1kmで 約1℃", "1kmで 約20℃", "下がらない", "平均の 気温減率は 約0.65℃/100m。雲や 雨などの 天気の 変化は ほとんど 対流圏で 起こる。"],
["taiki", "成層圏で 高さとともに 気温が 上がるのは なぜ?", "オゾンが 太陽の 紫外線を 吸収して 暖まるから", "太陽に 近づくから", "雲が 熱を 出すから", "地面の 熱が 届くから", "成層圏には オゾン層が あり、紫外線の エネルギーで 空気が 暖まる。"],
["taiki", "対流圏と 成層圏の 境目を 何という?", "対流圏界面", "成層圏界面", "中間圏界面", "前線面", "対流圏界面の 上では 気温が 下がらなく なり、積乱雲も ここで 横に 広がる。"],
["taiki", "対流圏界面が 高いのは どちら?", "赤道付近 (約16〜17km)", "北極・南極付近", "どこも 同じ", "月に よって 入れかわる", "赤道付近は 約16〜17km、極付近は 約8km。暖かい 空気ほど 背が 高く なる。"],
["taiki", "大気の 中で いちばん 気温が 低く なるのは どこ?", "中間圏界面付近 (高さ 約80〜90km)", "対流圏界面", "成層圏界面", "地表付近", "中間圏界面付近では −90℃ くらいまで 下がる ことが ある。"],
["taiki", "海面の 平均的な 気圧は どのくらい?", "約1013hPa", "約1000hPa", "約980hPa", "約1100hPa", "1気圧 = 1013.25hPa。"],
["taiki", "高さ 約5.5kmでは 気圧は 地上の どのくらい?", "約半分 (約500hPa)", "約10分の1", "約4分の3", "ほとんど 変わらない", "500hPa 天気図は 高さ 約5.5km の ようすを 表す。"],
["taiki", "乾いた 空気の 成分で 2番目に 多い 気体は?", "酸素", "窒素", "アルゴン", "二酸化炭素", "窒素 約78%、酸素 約21%、アルゴン 約0.9%。"],
["taiki", "乾いた 空気の 成分で 3番目に 多い 気体は?", "アルゴン", "二酸化炭素", "水素", "ヘリウム", "アルゴンは 約0.93%。二酸化炭素は 約0.04%。"],
["taiki", "オゾン層が あるのは 主に どの 層?", "成層圏", "対流圏", "中間圏", "熱圏", "オゾンが とくに 多いのは 高さ 約20〜30km。"],
["taiki", "オーロラが 光るのは 主に どの 層?", "熱圏", "成層圏", "対流圏", "中間圏", "高さ 約100km 以上の 熱圏で、太陽からの 粒子が 大気に ぶつかって 光る。"],
["taiki", "対流圏の 中で、高さとともに 気温が 上がって いる 気層を 何という?", "逆転層", "前線帯", "圏界面", "混合層", "逆転層が あると 空気が かき混ぜられにくく、霧や スモッグが たまりやすい。"],
["netsu", "雲の ない 乾いた 空気が 上昇すると、気温は 100mごとに 約何℃ 下がる?", "約1℃", "約0.5℃", "約0.1℃", "約3℃", "乾燥断熱減率は 約1℃/100m。上昇すると 気圧が 下がって 膨張し、温度が 下がる。"],
["netsu", "雲の 中 (飽和した 空気) が 上昇するときの 気温の 下がり方は、乾いた 空気と くらべて?", "小さい", "大きい", "同じ", "0に なる", "湿潤断熱減率は 約0.5℃/100m。水蒸気が 凝結するとき 潜熱を 出すので 下がり方が 小さい。"],
["netsu", "水蒸気が 水に 変わる (凝結する) とき、熱は どうなる?", "放出される (潜熱)", "吸収される", "変わらない", "光に 変わる", "凝結で 出る 潜熱は 雲や 台風を 発達させる エネルギーに なる。"],
["netsu", "山を 越えた 風が 風下側で 高温・乾燥に なる 現象は?", "フェーン現象", "ヒートアイランド現象", "エルニーニョ現象", "ダウンバースト", "風上で 雲を つくって 水分を 落とし、風下で 乾燥断熱減率で 下りるため 暖かく なる。"],
["netsu", "空気を 冷やしていき、水蒸気が 飽和して 凝結が 始まる 温度を 何という?", "露点温度", "沸点", "融点", "最低気温", "気温が 露点温度まで 下がると 湿度が 100%に なる。"],
["netsu", "気温と 露点温度の 差 (湿数) が 小さいほど、空気は?", "湿っている", "乾いている", "暖かい", "風が 強い", "湿数が 3℃ 以下なら 雲が ある ことが 多い とされる。"],
["netsu", "持ち上げた 空気が 周りより 暖かく なり、どんどん 上昇していく 大気の 状態を 何という?", "不安定", "安定", "中立", "飽和", "大気が 不安定だと 積乱雲が 発達し、雷や 大雨に なりやすい。"],
["netsu", "気温減率が 湿潤断熱減率と 乾燥断熱減率の 間に あるときの 大気の 状態は?", "条件付き不安定", "絶対安定", "絶対不安定", "中立", "空気が 飽和すれば 不安定、飽和しなければ 安定。日本付近の 大気は ふつう この 状態。"],
["netsu", "地上の 気温と 露点温度の 差が 大きいほど、雲の できる 高さは?", "高く なる", "低く なる", "変わらない", "地面に なる", "差 1℃に つき 約125m 高く なる。湿った 空気ほど 低い ところに 雲が できる。"],
["netsu", "温位とは、空気を 乾燥断熱的に 何hPaまで 動かした ときの 温度?", "1000hPa", "500hPa", "850hPa", "0hPa", "温位は 高さが ちがう 空気を くらべる ための ものさし。"],
["netsu", "上空に 強い 寒気が 入ってくると、大気の 状態は?", "不安定に なりやすい", "安定に なりやすい", "変わらない", "必ず 晴れる", "上が 冷たく 下が 暖かいと 空気が 上下に 入れかわろうと する。"],
["netsu", "飽和水蒸気量は、気温が 高いほど?", "多い", "少ない", "変わらない", "0℃で いちばん 多い", "気温が 10℃ 上がると およそ 2倍に 増える。"],
["kousui", "雲粒の 大きさは 雨粒と くらべて?", "ずっと 小さい (直径で 約100分の1)", "同じくらい", "雨粒より 大きい", "雨粒の 10倍", "雲粒は 直径 約0.01mm、雨粒は 約1〜2mm。"],
["kousui", "0℃より 冷たいのに こおらず 液体のままの 水滴を 何という?", "過冷却水滴", "氷晶", "あられ", "霧粒", "雲の 中には −20℃でも こおらない 水滴が たくさん ある。"],
["kousui", "日本付近で 降る 雨の 多くは どの しくみで 降る?", "冷たい雨 (雲の 中で 氷の 粒が 育ち、とけて 雨に なる)", "暖かい雨", "人工降雨", "霧雨だけ", "中緯度の 雨の 多くは 「冷たい雨」。とけずに 落ちれば 雪に なる。"],
["kousui", "熱帯の 低い 雲などで、氷を 経ずに 水滴どうしが くっついて 降る 雨を 何という?", "暖かい雨", "冷たい雨", "みぞれ", "天気雨", "水滴が ぶつかって 大きく なる (併合) ことで 雨粒に なる。"],
["kousui", "雨を 降らせる 厚い 灰色の 雲 「乱層雲」の 別名は?", "あま雲", "うろこ雲", "すじ雲", "かなとこ雲", "乱層雲は 空一面を おおい、長く 雨や 雪を 降らせる。"],
["kousui", "雷や 夕立を もたらす 雲は?", "積乱雲", "巻雲", "高層雲", "層積雲", "積乱雲は 高さ 10km 以上に 発達する ことも ある。"],
["kousui", "上層 (約5〜13km) に できる、はけで はいた ような すじ状の 雲は?", "巻雲 (すじ雲)", "積雲", "層雲", "乱層雲", "巻雲は 氷の 粒で できて いる。"],
["kousui", "「うろこ雲」「いわし雲」と 呼ばれる 雲は?", "巻積雲", "高層雲", "層雲", "積乱雲", "小さな 雲の かたまりが うろこの ように 並ぶ。"],
["kousui", "晴れて 風の 弱い 夜に 地面が 冷えて できる 霧は?", "放射霧", "移流霧", "蒸気霧", "前線霧", "盆地で よく 見られる。朝日が 当たると 消えていく。"],
["kousui", "暖かく 湿った 空気が 冷たい 海の 上に 流れこんで できる 霧 (夏の 北海道 東方沖など) は?", "移流霧", "放射霧", "蒸気霧", "上昇霧", "海霧とも いい、広い 範囲に 長く 続く ことが ある。"],
["kousui", "雲粒が できるとき、芯に なる 小さな 粒は?", "凝結核 (エーロゾル)", "雷", "酸素の 分子", "氷河", "海の 塩や ちりなどの 小さな 粒が ないと、水蒸気は なかなか 水滴に なれない。"],
["kousui", "積乱雲の てっぺんが 圏界面で 横に 広がった 形を 何という?", "かなとこ雲", "わた雲", "すじ雲", "ひつじ雲", "かじ屋の 「かなとこ (金床)」に 形が 似て いる。"],
["housha", "太陽から 届く エネルギーが いちばん 強いのは どの 光?", "可視光線", "紫外線", "赤外線", "X線", "太陽放射の ピークは 目に 見える 光の あたり (緑〜青)。"],
["housha", "地球が 宇宙へ 出している 放射は 主に 何?", "赤外線", "可視光線", "紫外線", "電波", "温度の 低い 地球は 波長の 長い 赤外線を 出す。"],
["housha", "温室効果に かかわる 気体で、大気中の 量が いちばん 多いのは?", "水蒸気", "二酸化炭素", "メタン", "窒素", "水蒸気は 最大の 温室効果ガス。人間活動で 増えて 問題に なって いるのは 二酸化炭素など。"],
["housha", "晴れて 風の 弱い 夜に 地面が 強く 冷える 現象を 何という?", "放射冷却", "フェーン現象", "断熱圧縮", "潜熱放出", "地面が 赤外線を 宇宙へ 出して 冷える。冬の 朝の 冷え込みや 霜の 原因。"],
["housha", "くもった 夜が 晴れた 夜より 冷えにくいのは なぜ?", "雲が 地面からの 赤外線を 吸収して、地面へ 出し返すから", "雲が 熱を 作るから", "雲が 風を 止めるから", "雲が 太陽の 光を 通すから", "雲は 「毛布」の ような 役目を する。"],
["housha", "空が 青く 見えるのは なぜ?", "青い 光は 空気の 分子に 散乱されやすいから (レイリー散乱)", "海の 色が 映るから", "オゾンが 青いから", "雲が 青い 光を 出すから", "波長の 短い 青い 光ほど 強く 散乱される。"],
["housha", "雲が 白く 見えるのは なぜ?", "雲粒が すべての 色の 光を 同じように 散乱するから", "雲が 氷で できて いるから", "雲が 光を 出すから", "青い 光を 吸収するから", "空気の 分子より ずっと 大きい 雲粒は、色に 関係なく 光を 散乱する (ミー散乱)。"],
["housha", "地面などが 太陽の 光を 反射する 割合を 何という?", "アルベド (反射率)", "湿度", "温位", "気温減率", "地球全体の アルベドは 約0.3。"],
["housha", "新雪の アルベドは 森と くらべて?", "大きい (よく 反射する)", "小さい", "同じ", "0", "新雪は 太陽光の 8〜9割を 反射する。だから 雪が 残ると 暖まりにくい。"],
["housha", "夕焼けが 赤く 見えるのは なぜ?", "光が 大気の 中を 長く 通るうちに 青い 光が 散乱され、赤い 光が 残るから", "夕方の 太陽は 赤い 光しか 出さないから", "雲が 燃えて いるから", "地面の 色が 映るから", "朝焼け・夕焼けは 太陽の 光が 大気を ななめに 長く 通るため。"],
["housha", "地球に 届く 太陽放射の うち、反射されて 宇宙へ もどる 割合は 約?", "3割", "1割", "5割", "9割", "雲・雪・氷・地面などで 約30% が 反射される。"],
["housha", "オゾン層が 吸収する 太陽の 光は?", "紫外線", "赤外線", "可視光線", "電波", "紫外線は 生き物に 有害。オゾン層は 地球の 「日焼け止め」。"],
["riki", "地球の 自転の ため、北半球で 動く ものが 進む 向きの 右へ それて 見える 見かけの 力は?", "転向力 (コリオリの力)", "遠心力", "重力", "摩擦力", "転向力は 南半球では 左向きに はたらく。赤道では ほぼ 0。"],
["riki", "気圧傾度力と 転向力が つり合い、等圧線に 平行に 吹く 風は?", "地衡風", "海陸風", "季節風", "局地風", "上空 (摩擦の ない ところ) の 風は 地衡風に 近い。"],
["riki", "北半球で 地衡風は、低気圧側を どちらに 見て 吹く?", "左", "右", "前", "後ろ", "「低気圧を 左に 見て 吹く」 (バイス・バロットの 法則)。"],
["riki", "地上付近では 摩擦の ため、風は 等圧線を 横切って どちらへ 吹きこむ?", "低気圧側", "高気圧側", "まっすぐ 上", "等圧線に 平行", "摩擦で 風が 弱まり 転向力も 小さく なるため、低気圧側へ 30°くらい かたむく。"],
["riki", "北半球の 低気圧の まわりの 地上の 風は?", "反時計回りに 吹きこむ", "時計回りに 吹き出す", "時計回りに 吹きこむ", "反時計回りに 吹き出す", "吹きこんだ 空気は 上昇し、雲が できやすい。"],
["riki", "北半球の 高気圧の まわりの 地上の 風は?", "時計回りに 吹き出す", "反時計回りに 吹きこむ", "時計回りに 吹きこむ", "反時計回りに 吹き出す", "高気圧の 中心では 下降気流が あり、晴れやすい。"],
["riki", "等圧線の 間隔が せまい ところでは、風は?", "強い", "弱い", "吹かない", "必ず 南から 吹く", "気圧の 差が 大きい ほど 気圧傾度力が 大きく なる。"],
["riki", "赤道付近で 台風が 発生しにくい 主な 理由は?", "転向力が ほぼ 0で、うずが 生まれにくいから", "海水温が 低いから", "空気が 乾いて いるから", "山が 多いから", "台風は 緯度 5°くらいより 高い ところで 発生する。"],
["riki", "下層と 上層の 地衡風の ちがい (風の 鉛直シア) を 何という?", "温度風", "海風", "貿易風", "旋風", "南北の 気温差が 大きいほど 上空の 西風が 強く なる。"],
["riki", "偏西風が 南北に 大きく 蛇行して、流れが 止まった ように なる 状態を 何という?", "ブロッキング", "エルニーニョ", "ジェット気流", "線状降水帯", "同じ 天気が 長く 続き、猛暑や 長雨の 原因に なる ことが ある。"],
["riki", "上空の 気圧の 谷を 何という?", "トラフ", "リッジ", "ジェット", "シア", "トラフの 東側 (前方) では 上昇気流が 起こりやすく、天気が 悪く なりやすい。"],
["riki", "上空の 気圧の 尾根を 何という?", "リッジ", "トラフ", "渦", "前線", "リッジの 下では 天気が よく なりやすい。"],
["gensho", "寒冷前線が 通過すると、気温は ふつう どうなる?", "下がる", "上がる", "変わらない", "急に 真夏日に なる", "寒冷前線の 後ろには 冷たい 空気が ある。風向も 北寄りに 変わる。"],
["gensho", "温暖前線の 前方で 降る 雨の 特徴は?", "広い 範囲で しとしと 長く 降る", "せまい 範囲で 激しく 短く 降る", "雹だけが 降る", "晴れたまま 降る", "温暖前線の 前面は ゆるやかな 坂で、乱層雲が 広がる。"],
["gensho", "寒冷前線が 温暖前線に 追いついて できる 前線は?", "閉塞前線", "停滞前線", "梅雨前線", "寒冷渦", "閉塞前線が できると 低気圧は 最も 発達した 段階に なる。"],
["gensho", "台風の エネルギー源は?", "水蒸気が 凝結する ときの 潜熱", "偏西風", "太陽の 黒点", "地球の 自転", "暖かい 海から 水蒸気を 取りこみ、雲に なる ときの 熱で 発達する。"],
["gensho", "台風の 進行方向に 対して 風が 強く なりやすいのは?", "右側 (危険半円)", "左側", "中心の 目の 中", "後ろだけ", "右側では 台風の うずの 風に 台風を 動かす 風が 加わる。"],
["gensho", "台風とは、熱帯低気圧の うち 最大風速が 約何m/s 以上の もの?", "17.2m/s", "10m/s", "25m/s", "32.7m/s", "17.2m/s (34ノット) 以上で 台風と 呼ぶ。"],
["gensho", "冬に 日本海側で 雪が 多く なる 気圧配置は?", "西高東低 (冬型)", "南高北低 (夏型)", "北高型", "帯状高気圧", "シベリア高気圧からの 冷たい 季節風が 日本海で 水蒸気を 取りこみ、雪雲が できる。"],
["gensho", "梅雨前線は オホーツク海高気圧と どの 高気圧の 間に できる?", "太平洋高気圧", "シベリア高気圧", "移動性高気圧", "チベット高気圧", "冷たく 湿った 空気と 暖かく 湿った 空気が ぶつかる ところに できる。"],
["gensho", "積乱雲から 吹き下ろす 強い 下降気流が、地面に ぶつかって 広がる 現象は?", "ダウンバースト", "竜巻", "フェーン", "海風", "飛行機の 離着陸の 危険にも なる。"],
["gensho", "昼間、海から 陸へ 吹く 風は?", "海風", "陸風", "山風", "季節風", "昼は 陸の ほうが 早く 暖まり、陸の 上の 空気が 上昇するため。"],
["gensho", "海風から 陸風に 変わる 夕方、風が ほとんど 止まる 時間を 何という?", "夕なぎ", "朝なぎ", "小春日和", "木枯らし", "瀬戸内海の 夕なぎは 有名。"],
["gensho", "同じ 場所で 積乱雲が 次々に 発生して 帯の ように 並び、大雨を 降らせる ものを 何という?", "線状降水帯", "移流霧", "寒冷渦", "晴天乱流", "数時間 同じ ところに 激しい 雨が 降り続き、災害に つながる ことが ある。"],
["gensho", "立春から 春分までの 間に、初めて 吹く 暖かく 強い 南寄りの 風を 何という?", "春一番", "木枯らし1号", "やませ", "からっ風", "日本海を 進む 低気圧に 向かって 吹きこむ 風。"],
["gensho", "夏に 東北地方の 太平洋側に 吹く、冷たく 湿った 北東の 風は?", "やませ", "からっ風", "春一番", "おろし", "やませが 続くと 日照不足と 低温で、稲の 冷害が 起こる ことが ある。"],
["kikou", "赤道付近で 上昇した 空気が 緯度 30°付近で 下降する 大きな 循環を 何という?", "ハドレー循環", "フェレル循環", "極循環", "ウォーカー循環", "下降する 緯度 30°付近には 砂漠が 多い。"],
["kikou", "日本の 上空を 西から 東へ 吹く 強い 風は?", "偏西風", "貿易風", "極偏東風", "海風", "天気が 西から 東へ 変わる ことが 多いのは 偏西風の ため。"],
["kikou", "偏西風の 中で、とくに 風が 強い 帯を 何という?", "ジェット気流", "貿易風", "黒潮", "竜巻", "冬の 日本付近の ジェット気流は 秒速 100m を こえる ことも ある。"],
["kikou", "赤道付近で 東から 西へ 吹く 風は?", "貿易風", "偏西風", "ジェット気流", "季節風", "昔、帆船の 貿易に 利用された ことから この 名前が ついた。"],
["kikou", "太平洋の 赤道付近の 東部 (ペルー沖) で、海面水温が 平年より 高く なる 現象は?", "エルニーニョ現象", "ラニーニャ現象", "ヒートアイランド現象", "黒潮大蛇行", "日本では 冷夏・暖冬に なりやすい 傾向が ある。"],
["kikou", "ラニーニャ現象の とき、ペルー沖の 海面水温は?", "平年より 低い", "平年より 高い", "変わらない", "0℃に なる", "エルニーニョと 反対の 状態。"],
["kikou", "都市の 気温が 周りより 高く なる 現象を 何という?", "ヒートアイランド現象", "フェーン現象", "放射冷却", "逆転層", "アスファルトや ビル、エアコンの 排熱などが 原因。"],
["kikou", "冬に 大陸から 日本へ 吹く 季節風の 向きは?", "北西", "南東", "南西", "北東", "夏は 太平洋から 南東 (南寄り) の 季節風が 吹く。"],
["kikou", "地球の 平均気温が 上がって いる 主な 原因と 考えられて いるのは?", "温室効果ガスの 増加", "太陽が 地球に 近づいた", "地球の 自転が 速く なった", "雲が なく なった", "IPCCは 人間の 活動が 温暖化の 主な 原因で ある ことは 疑う 余地が ないと している。"],
["kikou", "はっきりした 梅雨が ない 地域として 知られるのは?", "北海道", "九州", "四国", "関東", "梅雨前線が 北海道に 届く ころには 弱まって いる ことが 多い。"],
["kikou", "冬に シベリア付近で 発達する 冷たい 高気圧は?", "シベリア高気圧", "太平洋高気圧", "オホーツク海高気圧", "チベット高気圧", "地面が 冷えて 重い 冷たい 空気が たまって できる。"],
["kikou", "春や 秋に 西から 東へ 移動し、日本に 周期的な 晴れを もたらす 高気圧は?", "移動性高気圧", "太平洋高気圧", "シベリア高気圧", "ブロッキング高気圧", "移動性高気圧と 低気圧が 交互に 来るので、天気が 数日ごとに 変わる。"],
["kansoku", "気温を はかる 高さは 地上 約何m?", "1.5m", "10m", "地面の すぐ上", "5m", "気象庁では 地上 1.5m の 気温を 観測する。"],
["kansoku", "風向・風速を はかる 高さは 原則として 地上 約何m?", "10m", "1.5m", "100m", "0.5m", "まわりの 建物などの 影響を 受けにくい 高さで はかる。"],
["kansoku", "「北風」とは どんな 風?", "北から 南へ 吹く 風", "南から 北へ 吹く 風", "北極で 吹く 風", "北に 向かって 吹く 風", "風向は 風が 吹いて くる 方向で 表す。"],
["kansoku", "天気予報などで ふつう 「風速」と いうのは?", "10分間の 平均風速", "1秒間の 風速", "1日の 平均風速", "最大瞬間風速", "瞬間風速は 平均風速の 1.5〜3倍に なる ことが ある。"],
["kansoku", "気象庁の 地域気象観測システムの 愛称は?", "アメダス", "ひまわり", "ラジオゾンデ", "ナウキャスト", "全国 約1300か所で 雨量を、約840か所で 気温や 風などを 自動で 観測している。"],
["kansoku", "気球に つけて 飛ばし、上空の 気温・湿度・風などを はかる 装置は?", "ラジオゾンデ", "アメダス", "気象レーダー", "雨量計", "世界中で 毎日 同じ 時刻 (日本時間 9時と 21時) に 観測している。"],
["kansoku", "日本の 静止気象衛星の 名前は?", "ひまわり", "だいち", "はやぶさ", "みちびき", "ひまわり 9号が 2022年から 運用されて いる。"],
["kansoku", "静止気象衛星は 赤道の 上空 約何kmに ある?", "約36,000km", "約400km", "約3,600km", "約380,000km", "地球の 自転と 同じ 速さで 回るので、いつも 同じ 場所の 上に いるように 見える。"],
["kansoku", "気象レーダーで わかるのは?", "雨や 雪の 強さと 分布", "気温", "気圧", "日照時間", "電波を 出し、雨粒に 当たって もどって くる 電波を 受けて 調べる。"],
["kansoku", "雲量 (空全体を 10 と した 雲の 割合) が 9〜10 で 雨などが 降って いない ときの 天気は?", "くもり", "快晴", "晴れ", "雨", "雲量 0〜1 が 快晴、2〜8 が 晴れ。"],
["kansoku", "雲量が 2〜8 の ときの 天気は?", "晴れ", "快晴", "くもり", "薄ぐもり", "空の 半分以上が 雲でも、8 までなら 「晴れ」。"],
["kansoku", "衛星の 赤外画像で 白く 明るく 見える 雲は?", "雲の てっぺんの 温度が 低い (高い ところの) 雲", "低い 雲", "霧", "海面", "赤外画像は 温度を 表すので、冷たい ものほど 白く 見える。"],
["kansoku", "「雨量 10mm」とは?", "降った 雨が 流れず たまったら 深さ 10mm に なる 量", "雨粒の 大きさが 10mm", "10分間 降った 雨", "1m²に 10g の 雨", "1時間に 30mm 以上は 「激しい 雨」。"],
["yohou", "コンピューターで 大気の 未来の ようすを 計算する 予報を 何という?", "数値予報", "観天望気", "季節予報", "民間予報", "物理の 法則を 使って、地球を 細かい ます目に 分けて 計算する。"],
["yohou", "数値予報の 結果を 統計的に 補正して、気温や 降水確率などを 出す 資料を 何という?", "ガイダンス", "アンサンブル", "初期値", "実況", "コンピューターの くせを 過去の データで 直す しくみ。"],
["yohou", "少しずつ ちがう 初期値で 何回も 計算して、予報の ばらつきを 見る 方法は?", "アンサンブル予報", "ナウキャスト", "短期予報", "実況解析", "週間天気予報や 台風の 進路予報に 使われる。"],
["yohou", "降水確率 30% の 意味は?", "同じ 予報が 100回 出たら、約30回は 1mm 以上の 雨や 雪が 降る", "予報地域の 30% で 降る", "予報期間の 30% の 時間 降る", "30mm 降る", "雨の 強さや 量を 表して いる わけでは ない。"],
["yohou", "「夕焼けの 次の 日は 晴れ」の ように、空の ようすから 天気を 予想する ことを 何という?", "観天望気", "数値予報", "ガイダンス", "実況監視", "昔からの 知恵だが、気象学で 理由を 説明できる ものも 多い。"],
["yohou", "夕焼けの 次の 日が 晴れやすいのは なぜ?", "西の 空が 晴れていて、天気は 西から 東へ 変わる ことが 多いから", "夕焼けが 雲を 消すから", "太陽が 強く なるから", "夜の うちに 雨が 降り切るから", "偏西風に 乗って 天気が 西から 移って くる。"],
["yohou", "天気予報で 「明け方」と いうのは 何時ごろ?", "3時〜6時", "0時〜3時", "6時〜9時", "9時〜12時", "「朝」は 6時〜9時、「夕方」は 15時〜18時。"],
["yohou", "天気予報の 「一時 雨」の 意味は?", "雨が 続けて 降り、その 時間が 予報期間の 4分の1 未満", "雨が 降ったり やんだり する", "1時に 雨が 降る", "1日中 雨", "「時々 雨」は 降ったり やんだりで、合計が 2分の1 未満。"],
["yohou", "「時々 雨」の 意味は?", "雨が 降ったり やんだり し、合計が 予報期間の 2分の1 未満", "雨が 続けて 4分の1 未満", "ほぼ 1日中 雨", "雨が 1回だけ 降る", "「一時」と 「時々」の ちがいは 予報士試験にも 出る。"],
["yohou", "5分ごとに 更新され、1時間先までの 雨の 強さを 予測する 情報は?", "降水ナウキャスト", "週間天気予報", "季節予報", "府県天気予報", "レーダーの 観測を もとに、雨雲の 動きを 先へ のばして 予測する。"],
["yohou", "数値予報で 計算を 始める ための、いまの 大気の 状態を 何という?", "初期値", "平年値", "予報値", "極値", "世界中の 観測データを 集めて 作る。初期値が 正確な ほど 予報も よく なる。"],
["yohou", "30年間の 平均値で、季節予報などで 「平年並み」の 基準に なる ものは?", "平年値", "最高値", "初期値", "予報値", "平年値は 10年ごとに 新しく される。"],
["houki", "会社などが 気象の 予報業務を 行うには、だれの 許可が 必要?", "気象庁長官", "都道府県知事", "市町村長", "気象予報士会", "気象業務法で 決められて いる。"],
["houki", "予報業務の 許可を 受けた 事業者で、現象の 予想を 行う のは?", "気象予報士", "だれでも よい", "気象庁の 職員だけ", "大学の 教授", "予想は 気象予報士に 行わせなければ ならない。"],
["houki", "気象予報士試験の 受験資格は?", "制限は ない (年齢・学歴を 問わない)", "20歳 以上", "大学を 卒業した 人", "気象庁で 3年 働いた 人", "小学生や 中学生の 合格者も いる。"],
["houki", "一般の 人に 向けた 気象の 警報を 出せるのは 原則として?", "気象庁", "民間の 気象会社", "気象予報士 個人", "テレビ局", "警報は 気象庁だけが 出す。混乱を 防ぐ ため。"],
["houki", "重大な 災害の 起こる おそれが 著しく 大きい ときに 発表されるのは?", "特別警報", "注意報", "天気予報", "天気概況", "「数十年に 一度」の ような 現象の とき。ただちに 命を 守る 行動を とる。"],
["houki", "災害が 起こる おそれが ある とき、注意を 呼びかけるのは?", "注意報", "警報", "特別警報", "緊急速報", "重大な 災害の おそれが あれば 警報、さらに 著しく 大きければ 特別警報。"],
["houki", "気象予報士に なる ために 登録を する 先は?", "気象庁長官", "文部科学大臣", "都道府県知事", "日本気象学会", "試験に 合格した あと、登録を 受けて はじめて 気象予報士に なる。"],
["houki", "気象業務法の 目的に ふくまれない ものは?", "気象会社の 利益を 増やす こと", "災害の 予防", "交通の 安全の 確保", "産業の 興隆", "目的は 公共の 福祉の 増進と 国際的な 協力。"],
["houki", "特別警報が 発表される 気象現象に ふくまれない ものは?", "高温", "大雨", "暴風", "大雪", "ほかに 暴風雪・波浪・高潮・土砂災害・河川の 氾濫など。"],
["houki", "「土砂災害警戒情報」は、2026年5月から 何と いう 名前に なった?", "レベル4 土砂災害危険警報", "レベル3 土砂災害警報", "レベル2 土砂災害注意報", "洪水警報", "避難指示の 目安に なる レベル4 の 情報。"],
["houki", "河川の 洪水予報を 気象庁と 共同で 行うのは?", "河川を 管理する 国土交通省や 都道府県", "環境省", "警察庁", "防衛省", "指定された 河川ごとに「氾濫」の 警報などを 発表する。"],
["houki", "予報業務の 許可を 受けた 事業者が、予報業務を 行う 事業所に 置かなければ ならないのは?", "気象予報士", "気象台長", "消防署員", "弁護士", "事業所ごとに 決められた 人数以上の 気象予報士を 置く。"],
["sk_obs", "気象ドップラーレーダーで わかる ことは?", "雨粒が レーダーに 近づく・遠ざかる 速さ (風の ようす)", "気温の 分布", "雲の てっぺんの 温度", "気圧の 分布", "ドップラー効果を 使う。竜巻を 生む 積乱雲の うず (メソサイクロン) の 発見にも 役立つ。"],
["sk_obs", "二重偏波気象レーダーの 長所は?", "雨粒の つぶれ方などが わかり、雨の 強さや 雨・雪・ひょうの 区別を 推定しやすい", "気温が わかる", "雲の ない ところの 風が わかる", "地震が わかる", "水平と 垂直の 2種類の 電波を 出して、粒の 形を 調べる。"],
["sk_obs", "気象衛星の 可視画像の 特徴は?", "夜は 使えない", "夜でも 使える", "雲の 温度が わかる", "水蒸気の 量だけ わかる", "太陽の 光の 反射を 見るので、夜は 真っ暗に なる。"],
["sk_obs", "可視画像で 白く 明るく 見える 雲は?", "厚い 雲", "薄い 雲", "高い 雲だけ", "冷たい 地面", "厚い 雲ほど 太陽の 光を よく 反射する。"],
["sk_obs", "水蒸気画像で 暗く 見える 領域は?", "上・中層が 乾いて いる ところ", "雨が 強い ところ", "雲が 厚い ところ", "海面水温が 高い ところ", "暗域 (あんいき) と 呼ばれ、上空の 乾いた 空気の 流れや トラフを 見つける 手がかりに なる。"],
["sk_obs", "赤外画像では 白いのに、可視画像では 暗く (薄く) 見える 雲は?", "巻雲などの 薄い 上層雲", "霧", "積乱雲", "層積雲", "高くて 冷たいので 赤外では 白いが、薄いので 光は あまり 反射しない。"],
["sk_obs", "可視画像では 白いのに、赤外画像では 灰色に 見える 雲は?", "霧や 層雲などの 低い 雲", "巻雲", "積乱雲", "かなとこ雲", "厚いので 光を よく 反射するが、低くて 暖かいので 赤外では 白く ならない。"],
["sk_obs", "可視画像でも 赤外画像でも 白く 明るく 見える 雲は?", "積乱雲", "霧", "巻雲", "層雲", "厚くて 背が 高い (てっぺんが 冷たい) 雲。"],
["sk_obs", "上空の 風を 電波で 連続して 観測する 装置は?", "ウィンドプロファイラ", "雨量計", "日照計", "百葉箱", "全国 約30か所に あり、上空の 風を 10分ごとに 観測している。"],
["sk_obs", "解析雨量とは?", "レーダーと アメダスなどの 雨量計を 組み合わせ、1km四方ごとに 雨量を 推定した もの", "予報した 雨量", "平年の 雨量", "衛星だけで はかった 雨量", "雨量計の ない ところの 雨量も わかる。"],
["sk_obs", "雷の 発生場所を 検出する 気象庁の システムは?", "ライデン (LIDEN)", "アメダス", "ウィンドプロファイラ", "ひまわり", "雷が 出す 電波を 受信して 場所を 決める。"],
["sk_obs", "レーダーから 遠い ところで、雨を 弱く 観測しやすいのは なぜ?", "地球が 丸いので、電波が 高い ところを 通り、雲の 下の ほうを 見られないから", "遠くほど 電波が 強く なるから", "遠くの 雨粒は 小さいから", "夜は 電波が 届かないから", "山の かげ (ビームの 遮へい) でも 観測しにくく なる。"],
["sk_nwp", "数値予報モデルで、ます目より 小さい 現象 (積雲の 対流など) の 効果を 近似して 取り入れる ことを 何という?", "パラメタリゼーション", "アンサンブル", "データ同化", "ガイダンス", "雲や 雨の でき方、地面との 熱の やり取りなども パラメタリゼーションで 表す。"],
["sk_nwp", "観測データと 予報値を 組み合わせて、計算の 初期値を 作る ことを 何という?", "データ同化 (客観解析)", "パラメタリゼーション", "ガイダンス", "アンサンブル", "観測の ない 場所も 前の 予報で 補い、物理的に つじつまの 合う 初期値を 作る。"],
["sk_nwp", "数値予報の ます目 (格子間隔) を 細かく すると?", "小さな 現象まで 表せるが、計算量が 増える", "計算量が 減る", "予報が 必ず 当たる", "大きな 現象が 表せなく なる", "格子間隔を 半分に すると、計算量は 何倍にも 増える。"],
["sk_nwp", "気象庁の 全球モデル (GSM) が 予報する 範囲は?", "地球全体", "日本付近だけ", "関東地方だけ", "太平洋だけ", "週間天気予報や 台風進路予報の もとに なる。"],
["sk_nwp", "気象庁の 局地モデル (LFM) の 主な 目的は?", "数時間先までの 局地的な 大雨などの 予測", "1か月先の 予報", "地球全体の 気温予測", "地震の 予知", "格子間隔 2km の 細かい モデルで、毎時 計算している。"],
["sk_nwp", "数値予報では、予報時間が 長く なるほど 一般に?", "誤差が 大きく なる", "誤差が 小さく なる", "誤差は 変わらない", "誤差が 0に なる", "初期値の 小さな 誤差が 時間とともに 大きく なる。"],
["sk_nwp", "わずかな 初期値の ちがいが、のちに 大きな 予報の ちがいに なる 性質を 何という?", "カオス", "地衡風", "温度風", "逆転", "「ブラジルの 蝶の はばたきが テキサスで 竜巻を 起こすか?」と いう たとえ (バタフライ効果) で 知られる。"],
["sk_nwp", "アンサンブル予報で、メンバーどうしの ばらつき (スプレッド) が 大きい ときは?", "予報の 信頼度が 低い", "予報の 信頼度が 高い", "必ず 雨に なる", "必ず 晴れる", "ばらつきが 小さければ、予報が 当たる 可能性が 高い。"],
["sk_nwp", "ガイダンスで、過去の 予報と 実況の 関係から 係数を 毎回 少しずつ 直していく 方法は?", "カルマンフィルター", "持続予報", "観天望気", "平年値法", "モデルが 変わっても すぐに 適応できる 長所が ある。"],
["sk_nwp", "数値予報モデルで 地形が 実際より なめらかに なる ことで 起こりやすい 誤差は?", "山沿いの 局地的な 大雨や 気温を うまく 表せない", "海面水温が わからない", "前線が 必ず 消える", "月の 引力の 影響を 受ける", "ガイダンスは こうした モデルの くせも 補正する。"],
["sk_nwp", "天気図や 数値予報で 時刻を 表す ときに 使う、世界共通の 時刻は?", "協定世界時 (UTC)", "日本時間", "ハワイ時間", "グリニッジの 夏時間", "天気図には 「00UTC」「12UTC」の ように 書かれる。"],
["sk_nwp", "日本時間の 午前9時は、UTCで 何時?", "0時 (00UTC)", "9時", "18時", "3時", "日本時間 = UTC + 9時間。"],
["sk_ana", "500hPa 天気図で トラフが 西から 近づくと、地上では?", "低気圧が 発達しやすい", "高気圧が 強まる", "天気が 必ず よく なる", "気温が 必ず 上がる", "トラフの 前方 (東側) では 上昇流が 強まる。"],
["sk_ana", "冬、850hPa の 気温 −6℃線は 何の 目安?", "平地で 雪が 降るか どうか", "台風の 発生", "霧の 発生", "熱帯夜", "−6℃線より 北 (寒気側) では、平地でも 雨では なく 雪に なりやすい。"],
["sk_ana", "冬、500hPa で −36℃ 以下の 強い 寒気が 日本の 上空に 入ると?", "日本海側で 大雪の おそれが 高い", "猛暑に なる", "台風が 発生する", "黄砂が 飛ぶ", "上空の 寒気が 強いほど 大気が 不安定に なり、雪雲が 発達する。"],
["sk_ana", "700hPa の 上昇流が 強い ところでは?", "雲が でき、雨や 雪に なりやすい", "晴れやすい", "気温が 上がる", "霧が 晴れる", "上昇流は 雲を 作る 原動力。"],
["sk_ana", "850hPa の 相当温位が 高い ところには?", "暖かく 湿った 空気が ある", "冷たく 乾いた 空気が ある", "上空の 寒気が ある", "霧が ない", "相当温位は 気温と 水蒸気の 両方を 表す ものさし。大雨の 予想に 使う。"],
["sk_ana", "相当温位の 等値線が 混み合った ところ (集中帯) に できやすいのは?", "前線", "高気圧の 中心", "晴れの 区域", "台風の 目", "性質の ちがう 空気の 境目に あたる。"],
["sk_ana", "低気圧が これから 発達する ときの、地上の 低気圧と 500hPa の トラフの 位置関係は?", "トラフが 地上低気圧の 西側に あり、軸が 西へ 傾いて いる", "トラフが 真上に ある", "トラフが 東側に ある", "関係ない", "上空の トラフが 後ろから 低気圧を 「引っ張り上げる」 形。"],
["sk_ana", "地上の 低気圧の 真上に 上空の 低気圧が 重なると?", "発達の ピークを 過ぎ、衰え始める", "これから 急発達する", "台風に 変わる", "高気圧に 変わる", "軸が 垂直に なると 発達の エネルギーが なくなる。"],
["sk_ana", "南岸低気圧で 関東の 平地に 雪が 降りやすい 条件は?", "低気圧が 八丈島の やや 北を 通り、地上付近の 気温が 低い", "低気圧が 日本海を 通る", "南風が 強い", "気温が 高い", "わずかな 進路や 気温の ちがいで 雨か 雪か が 変わる、予報が 難しい 現象。"],
["sk_ana", "冬型の 気圧配置で、等圧線が 縦じまに 混み合うほど?", "季節風が 強く、日本海側の 雪が 多く なりやすい", "太平洋側で 大雨に なる", "風が 弱く なる", "気温が 上がる", "「山雪型」と 「里雪型」の 見分けも 予報士の 腕の 見せどころ。"],
["sk_ana", "JPCZ (日本海寒帯気団収束帯) が できると?", "日本海側の 一部に 集中的な 大雪を もたらす", "太平洋側に 大雨を もたらす", "全国で 猛暑に なる", "台風が 発生する", "朝鮮半島の 付け根の 山の 風下で 風が ぶつかり、帯状の 雪雲が できる。"],
["sk_ana", "梅雨前線の 南側で 大雨に なりやすい 主な 理由は?", "暖かく 湿った 空気が 下層から 流れこむ (湿舌) から", "上空に 寒気が ないから", "晴れて 気温が 上がるから", "気圧が 高いから", "850hPa の 相当温位の 高い 舌状の 区域 (湿舌) が 大雨の 目印。"],
["sk_long", "1か月予報などの 季節予報で 主に 使われる 方法は?", "アンサンブル予報", "観天望気", "降水ナウキャスト", "手書きの 天気図", "大気の ふるまいを 確率で 表す。"],
["sk_long", "季節予報の 「低い・平年並・高い」 の 3つの 階級は どう 決められて いる?", "平年値の 期間の 値を 3つに 分け、それぞれ 33% ずつ 出現するように 決める", "平年と ぴったり 同じ 値を 平年並と する", "±1℃ 以内を 平年並と する", "毎年 気象庁長官が 決める", "平年並の 確率が 33% なら、特別な 傾向が ない と いう こと。"],
["sk_long", "夏の 日本の 天候に 影響する 高気圧で、上空 (高さ 約12〜16km) に ある ものは?", "チベット高気圧", "シベリア高気圧", "移動性高気圧", "オホーツク海高気圧", "太平洋高気圧と 重なると 「ダブル高気圧」で 猛暑に なりやすい。"],
["sk_long", "北極付近と 中緯度の 気圧が シーソーの ように 変わり、冬の 寒波とも 関係する 現象は?", "北極振動", "エルニーニョ現象", "黒潮大蛇行", "偏東風", "北極の 寒気が 中緯度に 流れ出しやすく なる ことが ある。"],
["sk_long", "インド洋の 熱帯で、西部と 東部の 海面水温の 差が 変わる 現象は?", "インド洋ダイポールモード現象", "ラニーニャ現象", "北極振動", "ブロッキング", "日本の 夏の 天候にも 影響する ことが ある。"],
["sk_long", "暖候期予報 (夏の 予報) が 発表されるのは 毎年 何月?", "2月", "9月", "6月", "12月", "寒候期予報 (冬の 予報) は 9月に 発表される。"],
["sk_long", "寒候期予報 (冬の 予報) が 発表されるのは 毎年 何月?", "9月", "2月", "4月", "12月", "暖候期予報は 2月。どちらも 3か月予報と いっしょに 発表される。"],
["sk_long", "1か月予報が 発表されるのは?", "毎週 木曜日", "毎日", "毎月 1日", "年に 1回", "3か月予報は 毎月 1回 発表される。"],
["sk_long", "エルニーニョ現象が 起きている 夏、日本の 天候は?", "冷夏に なりやすい 傾向が ある", "必ず 猛暑に なる", "梅雨が なく なる", "台風が 1つも 来ない", "あくまで 傾向で、必ず そうなる わけでは ない。"],
["sk_long", "早期天候情報は 何を 知らせる 情報?", "6日先から 14日先までに、かなりの 高温・低温・大雪などに なる 可能性が 高い こと", "あすの 雷", "地震", "1時間後の 雨", "農業や 健康の 対策を 早めに とる ための 情報。"],
["sk_bousai", "土砂災害の 警報の 判断に 使われる、土の 中に たまった 雨の 量を 表す 指数は?", "土壌雨量指数", "流域雨量指数", "表面雨量指数", "不快指数", "2026年5月から、土砂災害の 警報は 大雨の 警報と 分けて 発表される。"],
["sk_bousai", "浸水の 危険度の 判断に 使われる、地表に たまった 雨の 量を 表す 指数は?", "表面雨量指数", "土壌雨量指数", "流域雨量指数", "紫外線指数", "アスファルトの 多い 都市では 水が しみこみにくく、大きく なりやすい。"],
["sk_bousai", "川の 増水の 危険度の 判断に 使われる 指数は?", "流域雨量指数", "表面雨量指数", "土壌雨量指数", "熱中症指数", "上流で 降った 雨が 川を 流れ下る 量を 表す。「洪水警報」と いう 名前は 2026年5月に なくなり、「氾濫」や「大雨」の 警報に まとめられた。"],
["sk_bousai", "「キキクル (危険度分布)」で、いちばん 危険な 「黒」の 意味は?", "災害切迫 (すでに 災害が 起きて いる おそれが 高い)", "注意", "情報なし", "安全", "黒に なる 前の 「紫 (危険)」までに 避難を 終える ことが 大切。"],
["sk_bousai", "警戒レベル4に あたり、危険な 場所から 全員 避難する 段階は?", "避難指示", "高齢者等避難", "早期注意情報", "大雨注意報", "警戒レベル5 は 「緊急安全確保」。レベル4までに 必ず 避難。"],
["sk_bousai", "線状降水帯が 発生した ことを すぐに 知らせる「気象防災速報」が 出るのは?", "線状降水帯に よる 非常に 激しい 雨が 同じ 場所で 降り続いて いる とき", "雷が 鳴った とき", "小雨が 続く とき", "台風が 消えた とき", "2026年5月までの 名前は「顕著な大雨に関する気象情報」。命に 危険が およぶ 災害の おそれが 急に 高まって いる。"],
["sk_bousai", "「記録的短時間大雨」の 気象防災速報が 発表されるのは?", "数年に 一度しか 起こらない ような 短時間の 大雨を 観測・解析した とき", "毎日 決まった 時刻", "小雨が 続く とき", "雪が 降った とき", "すでに 災害が 起きて いても おかしくない 状況で ある ことを 意味する。"],
["sk_bousai", "竜巻などの 激しい 突風が 発生しやすい 状況に なった ときに 出る 情報は?", "竜巻への 注意を よびかける 情報", "波浪注意報", "乾燥注意報", "濃霧注意報", "空の ようすに 注意し、頑丈な 建物に 入るなど 身を 守る。"],
["sk_bousai", "台風の 進路予報の 「予報円」の 意味は?", "台風の 中心が 約70% の 確率で 入る 範囲", "暴風が 吹く 範囲", "台風の 大きさ", "雨が 降る 範囲", "予報円が 大きいのは 台風が 大きく なるから では なく、進路が 不確実だから。"],
["sk_bousai", "台風の 「暴風警戒域」とは?", "台風の 中心が 予報円の 中を 進んだ 場合に、暴風域に 入る おそれの ある 範囲", "予報円と 同じ もの", "雨が 降る 範囲", "強風域の こと", "予報円の 外側に 暴風域の 半径を 加えた 範囲。"],
["sk_bousai", "台風の 「強風域」は、平均風速が 何m/s 以上の 範囲?", "15m/s", "25m/s", "10m/s", "30m/s", "強風域の 半径で 台風の 「大きさ」 (大型・超大型) が 決まる。"],
["sk_bousai", "台風の 「暴風域」は、平均風速が 何m/s 以上の 範囲?", "25m/s", "15m/s", "17.2m/s", "40m/s", "最大風速で 台風の 「強さ」 (強い・非常に強い・猛烈な) が 決まる。"],
["sk_bousai", "熱中症の 危険が とても 高い ときに、環境省と 気象庁が 発表する ものは?", "熱中症警戒アラート", "高温注意報", "乾燥注意報", "霜注意報", "暑さ指数 (WBGT) が 33 以上に なると 予想される ときに 発表される。"],
["taiki", "大気の 層を 下から 順に 正しく ならべた ものは?", "対流圏・成層圏・中間圏・熱圏", "成層圏・対流圏・熱圏・中間圏", "対流圏・中間圏・成層圏・熱圏", "熱圏・中間圏・成層圏・対流圏", "気温の かわり方で 分けて いる。"],
["taiki", "雲や 雨などの 天気の 変化が ほとんど 起こる 層は?", "対流圏", "成層圏", "中間圏", "熱圏", "水蒸気の ほとんどが 対流圏に ある。"],
["taiki", "乾いた 空気の 中で いちばん 多い 気体は?", "窒素", "酸素", "アルゴン", "二酸化炭素", "体積で 約78%。"],
["taiki", "静水圧平衡とは 何と 何が つり合った 状態?", "上下の 気圧の 差に よる 力と 重力", "風と 摩擦", "転向力と 遠心力", "浮力と 表面張力", "大きな 規模の 大気では、鉛直方向は ほぼ つり合って いる。"],
["taiki", "気圧が 高さとともに 下がる 理由は?", "その 上に ある 空気の 重さが 減るから", "空気が 冷たく なるから だけ", "太陽に 近づくから", "風が 強く なるから", "気圧は その 上の 空気の 重さに よる。"],
["taiki", "500hPa と 1000hPa の 間の 厚さ (層厚) が 大きいのは?", "その 間の 空気の 平均気温が 高い とき", "その 間の 空気が 冷たい とき", "気圧が 低い とき だけ", "風が 強い とき", "暖かい 空気は ふくらんで 厚く なる。"],
["taiki", "成層圏の 空気が 上下に まざりにくい 理由は?", "上ほど 気温が 高く 安定して いるから", "風が ないから", "水蒸気が 多いから", "太陽の 光が 届かないから", "「成層」= 層に なって いる と いう 意味。"],
["taiki", "流星 (流れ星) が 光るのは 主に どの 高さ?", "高さ 約80〜120km (中間圏の 上部〜熱圏)", "高さ 約5km (対流圏)", "高さ 約20km (成層圏)", "高さ 約1000km 以上", "大気と ぶつかって 高温に なり 光る。"],
["netsu", "1gの 水を 蒸発させる 熱 (蒸発の 潜熱) は およそ?", "約2500J (0℃)", "約334J", "約4.2J", "約100J", "334J/g は 氷が とける ときの 熱、4.2J/(g·K) は 水の 比熱。"],
["netsu", "相対湿度の 求め方は?", "水蒸気圧 ÷ 飽和水蒸気圧 × 100", "飽和水蒸気圧 ÷ 水蒸気圧 × 100", "水蒸気圧 − 飽和水蒸気圧", "気温 ÷ 露点温度 × 100", "気温が 上がると 分母が 大きく なり、湿度は 下がる。"],
["netsu", "混合比とは?", "乾いた 空気 1kg に 対する 水蒸気の 質量 (g)", "空気 1m³ の 水蒸気の 質量", "水蒸気の 圧力", "雲粒の 数", "空気塊が 上下しても、凝結しなければ かわらない。"],
["netsu", "水蒸気を ふくむ 空気は、同じ 気温・気圧の 乾いた 空気と くらべて?", "少し 軽い", "少し 重い", "同じ", "2倍 重い", "水の 分子量 18 は 空気の 平均 約29 より 小さい。仮温度で 考える。"],
["netsu", "相当温位が 高い 空気とは?", "暖かく 湿った 空気", "冷たく 乾いた 空気", "高い 所の 空気 だけ", "風の 強い 空気", "水蒸気の 潜熱も ふくめた 温位。凝結が 起きても 保存される。"],
["netsu", "気温減率が 乾燥断熱減率より 大きい 大気の 状態は?", "絶対不安定", "絶対安定", "条件付き不安定", "中立", "強い 日射で 熱せられた 地面の すぐ 上などで 見られる。"],
["netsu", "高さ 0mで 気温 28℃・露点温度 20℃。雲底の 高さは およそ (125 × 差)?", "1000m", "3500m", "160m", "2500m", "125 × (28 − 20) = 1000m。"],
["netsu", "逆転層が ある とき、地上近くの けむりは?", "上に 広がりにくく たまりやすい", "すぐ 高く のぼる", "消える", "必ず 雨に なる", "放射冷却の 強い 朝などに 大気汚染が 起こりやすい。"],
["kousui", "氷の 粒が、過冷却水滴の 蒸発した 水蒸気を もらって 成長する しくみは?", "水蒸気の 昇華に よる 成長 (氷晶過程)", "衝突併合だけ", "融解", "蒸散", "氷に 対する 飽和水蒸気圧は 水より 小さいため (ベルシェロン過程)。"],
["kousui", "あられと ひょうの 区別は?", "直径 5mm 未満が あられ、5mm 以上が ひょう", "白いのが ひょう", "夏が あられ、冬が ひょう", "落ちる 速さが 10m/s 以上が あられ", "ひょうは 発達した 積乱雲から 降る。"],
["kousui", "雨粒が 落ちる 速さが 一定に なる ときの 速さは?", "終端速度", "初速度", "音速", "転向速度", "重力と 空気の 抵抗が つり合う。大きい 粒ほど 速い。"],
["kousui", "大きな 雨粒が 落ちる ときの 形は?", "下が 平らな まんじゅうの 形", "しずくの 形 (上が とがる)", "完全な 球", "糸の 形", "空気の 抵抗を 下から 受けるため。二重偏波レーダーは この 形を 利用する。"],
["kousui", "地面に 接した 雲で、水平に 見通せる きょりが 1km 未満の ものは?", "霧", "もや", "煙霧", "層積雲", "1km 以上 10km 未満は「もや」。"],
["kousui", "山の 斜面に そって 空気が 上昇して できる 霧は?", "滑昇霧 (上昇霧)", "放射霧", "移流霧", "蒸気霧", "ふもとから 見ると 山に かかる 雲に 見える。"],
["kousui", "冷たい 空気が 暖かい 水面の 上に 流れこんで できる 霧は?", "蒸気霧", "放射霧", "滑昇霧", "前線霧", "冬の 川や 湖の「けあらし」。"],
["kousui", "太陽や 月に 暈 (かさ) が かかる 雲は?", "巻層雲 (うす雲)", "積雲", "層雲", "乱層雲", "氷の 粒で 光が 屈折する。温暖前線が 近づく しるしに なる ことが ある。"],
["housha", "ものが 出す 放射の エネルギーは、絶対温度の 何乗に 比例する?", "4乗", "1乗", "2乗", "3乗", "ステファン・ボルツマンの 法則。温度が 2倍なら 16倍。"],
["housha", "温度が 高い 物体ほど、もっとも 強く 出す 光の 波長は?", "短く なる", "長く なる", "かわらない", "0に なる", "ウィーンの 変位則。太陽は 可視光、地球は 赤外線。"],
["housha", "太陽定数とは?", "大気の 上端で、太陽の 光に 垂直な 1m² が 1秒に 受ける エネルギー", "地上で 受ける 日射の 平均", "太陽の 温度", "太陽までの きょり", "約1360〜1370W/m²。"],
["housha", "地球全体で 平均した 1m²あたりの 太陽放射は、太陽定数の?", "4分の1", "2分の1", "同じ", "10分の1", "受ける 面は 円 (πr²)、広さは 球面 (4πr²)。"],
["housha", "太陽の 高さが 低い とき 地面の 受ける 日射が 弱い 理由は?", "同じ 量の 光が 広い 面積に 広がるから", "太陽が 遠く なるから", "光が 赤く なるから だけ", "空気が なくなるから", "大気を 通る きょりも 長く なる。"],
["housha", "1日の うち、最高気温が 正午より 遅い 14時ごろに なる 理由は?", "受ける 熱が 出る 熱より 多い 状態が 正午の あとも 続くから", "太陽が 14時に いちばん 高いから", "風が 止まるから", "雲が ふえるから", "地面が あたたまり、その 熱が 空気に 伝わる。"],
["housha", "温室効果気体で ないのは?", "窒素", "水蒸気", "二酸化炭素", "メタン", "窒素と 酸素は 赤外線を ほとんど 吸収しない。"],
["housha", "虹が 見える 方向は?", "太陽と 反対の 方向", "太陽の 方向", "いつも 北", "真上", "雨粒の 中で 光が 屈折・反射する。"],
["riki", "転向力の 大きさに ついて 正しいのは?", "風が 強い ほど、緯度が 高い ほど 大きい", "風が 弱い ほど 大きい", "赤道で 最大", "どこでも 同じ", "2Ω sinφ × 風速。赤道では 0。"],
["riki", "転向力は 風の 速さを?", "かえない (向きだけ かえる)", "速く する", "おそく する", "0に する", "風の 向きに 直角に はたらくから。"],
["riki", "低気圧の まわりの 傾度風は、同じ 気圧傾度の 地衡風と くらべて?", "弱い", "強い", "同じ", "向きが 逆", "遠心力が 転向力と 同じ 向き (外向き) に 加わるため。高気圧では 強い。"],
["riki", "地上の 風が 等圧線を 横切る 角度は、陸上と 海上で?", "陸上の 方が 大きい", "海上の 方が 大きい", "同じ", "どちらも 90度", "陸上は 摩擦が 大きい。"],
["riki", "北半球で、高さとともに 風向が 時計回りに かわる (順転) とき、その 層では?", "暖気移流が ある", "寒気移流が ある", "風が ない", "必ず 晴れる", "反時計回り (逆転) なら 寒気移流。"],
["riki", "空気が 集まる (収束する) 地上付近では、上下の 流れは?", "上昇流", "下降流", "流れない", "西風", "地面が あるので 上に にげる。高気圧では 発散して 下降流。"],
["riki", "竜巻の ような 小さな うずでは、気圧傾度力と つり合うのは 主に?", "遠心力 (旋衡風)", "転向力", "重力", "摩擦力だけ", "小さく 速い 現象では 転向力は 無視できる。回る 向きは どちらも ある。"],
["riki", "渦度が 正 (北半球) の うずの 向きは?", "反時計回り (低気圧性)", "時計回り (高気圧性)", "うずが ない", "上向き", "500hPa 渦度分布図で 低気圧や トラフを 見つける。"],
["gensho", "温帯低気圧の エネルギー源は?", "南北の 気温の 差 (位置エネルギー)", "海からの 水蒸気 だけ", "月の 引力", "地震", "台風は 水蒸気の 潜熱。"],
["gensho", "台風の 目の 中は どのような 天気?", "風が 弱く、雲が 少ない ことが 多い", "いちばん 雨が 強い", "いちばん 風が 強い", "雪が 降る", "まわりの 壁雲 (アイウォール) が もっとも 激しい。"],
["gensho", "台風が 温帯低気圧に かわると?", "中心から 離れた 所でも 強い 風が 広く 吹く ことが ある", "必ず 弱く なって 消える", "目が はっきり する", "熱帯に もどる", "前線が できる。再び 発達する ことも ある。"],
["gensho", "寒冷前線の 通過の とき、風向は (北半球の 日本付近) ふつう?", "南よりから 北よりに かわる", "北よりから 南よりに かわる", "かわらない", "東よりに かわる", "気温も 急に 下がる。"],
["gensho", "積乱雲の 一生で、下降流が 中心に なり 弱まる 時期は?", "衰弱期 (減衰期)", "成長期", "成熟期", "発生期", "1つの 積乱雲の 寿命は 30分〜1時間ほど。"],
["gensho", "回転する 上昇気流を もつ、巨大で 長続きする 積乱雲は?", "スーパーセル", "シングルセル", "層積雲", "かなとこ雲だけ", "竜巻や 大きな ひょうを 起こす ことが ある。"],
["gensho", "谷風が 吹くのは いつ?", "昼", "夜", "明け方だけ", "1日中", "昼は 斜面が あたたまり、谷から 山へ 吹く。夜は 山風。"],
["gensho", "太平洋側に 雪を 降らせる ことが 多い 低気圧は?", "南岸低気圧", "日本海低気圧", "オホーツク海の 低気圧", "熱帯低気圧", "本州の 南岸を 東へ 進む。"],
["kikou", "緯度 60°付近に ある、風が 集まり 上昇気流の 起こる 帯は?", "高緯度低圧帯 (亜寒帯低圧帯)", "亜熱帯高圧帯", "熱帯収束帯", "極高圧帯", "中緯度の 循環は フェレル循環。"],
["kikou", "緯度 30°付近に 砂漠が 多い 理由は?", "亜熱帯高圧帯の 下降気流で 雨が 少ないから", "海から 遠いから だけ", "気温が 低いから", "風が ないから", "サハラ砂漠など。"],
["kikou", "熱帯収束帯 (ITCZ) とは?", "北東と 南東の 貿易風が 集まる 帯", "偏西風が 集まる 帯", "極の 風が 集まる 帯", "台風が 消える 帯", "積乱雲が 多く、季節で 南北に 動く。"],
["kikou", "エルニーニョ現象の とき、日本の 冬は?", "暖冬に なりやすい", "寒冬に なりやすい", "雪が まったく 降らない", "台風が 多い", "冬型の 気圧配置が 弱まりやすい。"],
["kikou", "エルニーニョの とき、貿易風は 平常時より?", "弱い", "強い", "かわらない", "西から 吹く だけに なる", "暖かい 海水が 東へ 広がる。"],
["kikou", "大陸と 海洋の 温まり方の ちがいで 吹く、季節ごとに 向きの かわる 風は?", "季節風 (モンスーン)", "貿易風", "偏西風", "海陸風", "夏は 海から、冬は 大陸から。"],
["kikou", "1日の 最高気温が 35℃以上の 日は?", "猛暑日", "真夏日", "夏日", "熱帯夜", "真夏日 30℃以上、夏日 25℃以上。40℃以上は 2026年から「酷暑日」。"],
["kikou", "最高気温が 0℃未満の 日は?", "真冬日", "冬日", "熱帯夜", "霜日", "最低気温が 0℃未満の 日が 冬日。"],
["kansoku", "アメダスが 自動で 観測して いないのは?", "雲の 種類", "降水量", "気温", "風向・風速", "全国 約1300か所で 雨量、そのうち 約840か所で 気温・風なども 観測する。"],
["kansoku", "風向は ふつう 何方位で 表す?", "16方位 (国際的には 36方位)", "4方位", "8方位だけ", "100方位", "北・北北東・北東… 天気図記号の 風向も 16方位。"],
["kansoku", "瞬間風速とは?", "3秒間の 平均の 風速 (0.25秒ごとに 測った 12個)", "10分間の 平均", "1時間の 平均", "1日の 最大", "最大瞬間風速は 平均風速の 1.5〜2倍ほどに なる ことが 多い。"],
["kansoku", "気圧の 観測値を 天気図に 使う とき、何に 直す?", "海面の 高さの 値 (海面更正気圧)", "富士山の 高さの 値", "気温 0℃だけの 値", "平年値", "高い 所ほど 気圧が 低いので、そろえて くらべる。"],
["kansoku", "ラジオゾンデは 世界で そろえて 1日 何回、何時 (UTC) に 上げる?", "2回・00時と 12時", "1回・06時", "24回・毎時", "4回・03時から", "日本時間の 9時と 21時。"],
["kansoku", "降水量 0.0mm と「−」(降水なし) の ちがいは?", "0.0mm は 少し 降ったが 0.5mm に 満たなかった", "同じ 意味", "0.0mm は 雪", "− は こわれて いる", "雨量計は 0.5mm ごとに 測る。"],
["kansoku", "気象レーダーが 雨の 強さを 知る しくみは?", "電波が 雨粒に 当たって もどる 強さを 測る", "音を 聞く", "写真を とる", "温度を 測る", "もどるまでの 時間で きょりが 分かる。"],
["kansoku", "天気記号で、快晴に なるのは 雲量が?", "0〜1", "2〜8", "9〜10", "5", "2〜8が 晴れ、9〜10が くもり。"],
["yohou", "天気予報の「所により 雨」の 意味は?", "予報する 地域の 50% 未満の 場所で 降る", "1日の 半分 降る", "必ず 弱い 雨", "海だけで 降る", "場所を 限定する ときの 言葉。"],
["yohou", "「夜の はじめ頃」は 何時ごろ?", "18時〜21時", "15時〜18時", "21時〜24時", "0時〜3時", "「夕方」は 15時〜18時、「夜遅く」は 21時〜24時。"],
["yohou", "「やや 強い 雨」は 1時間に?", "10mm 以上 20mm 未満", "1mm 以上 5mm 未満", "30mm 以上 50mm 未満", "80mm 以上", "20〜30mm 強い、30〜50mm 激しい、50〜80mm 非常に 激しい、80mm〜 猛烈な 雨。"],
["yohou", "気象庁の 週間天気予報の 信頼度 A・B・C で、いちばん 確実なのは?", "A", "B", "C", "どれも 同じ", "確度が 高い 順。3日目以降の 降水の 有無の 予報に つく。"],
["yohou", "降水確率 0% の 日に 雨が 降る ことは?", "ある (5% 未満を 0% と 表す。1mm 未満の 雨も 数えない)", "絶対に ない", "必ず 降る", "雪だけ 降る", "10%ごとに まとめて 発表する。"],
["yohou", "予報の 的中を 調べる「見逃し」とは?", "予報しなかったのに 現象が 起きた", "予報したのに 起きなかった", "予報どおり 起きた", "予報を 出し わすれた", "予報したのに 起きないのは「空振り」。"],
["yohou", "気温の 予報で、誤差の 2乗の 平均の 平方根で 表す 指標は?", "RMSE (二乗平均平方根誤差)", "スレットスコア", "降水確率", "信頼度", "0に 近い ほど よい。"],
["yohou", "「短時間強雨の 直前予報」に ナウキャストが 向いて いる 理由は?", "いまの 雨の 動きを のばして 予測するので 数十分先に 強いから", "1か月先まで 分かるから", "観測を 使わないから", "人が 手で 書くから", "数時間先からは 数値予報の 方が よく なる。"],
["houki", "気象予報士で ない 人が、気象予報士と 名のる ことは?", "できない (名称の 使用は 禁止)", "自由に できる", "18才以上なら できる", "学校では できる", "名称独占の 資格。"],
["houki", "自分や 家族の ためだけに 天気を 予想するのに 許可は?", "いらない", "気象庁長官の 許可が いる", "気象予報士が いる", "市長の 許可が いる", "「業務として」くり返し 発表する ときに 許可が いる。"],
["houki", "気象観測を 発表や 防災の ために 行う とき、使う 温度計などは 原則?", "検定に 合格した もの", "どれでも よい", "外国製だけ", "自分で 作った もの", "正確さを そろえる ため。"],
["houki", "警報の 標識や 気象の 測器を かってに こわす ことは?", "禁止されて いる", "夜なら よい", "こわれて いれば よい", "届け出れば よい", "気象業務法に 罰則が ある。"],
["houki", "気象庁が 出した 警報を 住民に 知らせる 流れで、市町村の 役わりは?", "住民に 伝える ように 努める", "自分で 警報を 作る", "何も しない", "警報を 取り消す", "特別警報は「直ちに 伝えなければ ならない」と 義務に なって いる。"],
["houki", "避難指示を 出すのは 原則 だれ?", "市町村長", "気象庁長官", "警察官", "気象予報士", "災害対策基本法。気象の 情報などを もとに 決める。"],
["houki", "気象予報士の 登録が 取り消される ことが あるのは?", "不正な 方法で 試験に 合格した とき", "予報が 1回 はずれた とき", "引っこした とき", "会社を やめた とき", "ほかに 刑罰を 受けた ときなど。"],
["houki", "予報業務の 許可を 受けた 事業者が、発表した 予報の 内容の 記録を 保存する 期間は?", "2年間", "1か月", "10年間", "保存しなくて よい", "予想の 内容・予想した 気象予報士の 氏名などを 記録する。"],
["sk_obs", "気象衛星ひまわり 8号・9号が 日本付近を 観測する 間隔は?", "2.5分ごと", "1時間ごと", "1日 2回", "30分ごと", "地球全体は 10分ごと。"],
["sk_obs", "衛星画像で、赤外画像が 夜でも 使える 理由は?", "雲や 地面が 出す 赤外線を 測るから", "月の 光を 使うから", "カメラの フラッシュを 使うから", "音波を 使うから", "可視画像は 太陽の 反射光。"],
["sk_obs", "衛星の 水蒸気画像で 暗い 域が 帯状に のびる「暗域」が こく なる (暗化する) のは?", "上・中層の 乾いた 空気が 沈みこんで いる", "雨が 強く なって いる", "地上が 熱い", "雪が 積もって いる", "トラフの 深まりや 低気圧の 発達を 示す ことが ある。"],
["sk_obs", "冬の 日本海に できる「筋状の 雲」は 何の しるし?", "寒気の 吹き出し", "台風の 接近", "梅雨前線", "高温", "大陸との 間の 雲の ない 部分 (離岸距離) が 短い ほど 寒気が 強い。"],
["sk_obs", "ドップラーレーダーで、近づく 風と 遠ざかる 風が となり合う せまい 所に 見つかるのは?", "メソサイクロン (小さな 回転)", "高気圧", "霧", "前線の ない 所", "竜巻の おそれを 知る 手がかり。"],
["sk_obs", "レーダーで 地形や 建物から もどる、雨で ない 反射は?", "グラウンドクラッター (地形エコー)", "ブライトバンド", "かなとこ雲", "暗域", "動かない ことなどから 取りのぞく。"],
["sk_obs", "雪が とけて 雨に かわる 高さで、レーダーの 反射が 強く 見える 帯は?", "ブライトバンド", "グラウンドクラッター", "フックエコー", "シークラッター", "とけかけの 雪は 表面が 水で おおわれ 反射が 強い。"],
["sk_obs", "ウィンドプロファイラで、雨の ときに 主に とらえるのは?", "雨粒の 動き", "空気だけの 動き", "気温", "雲の 色", "晴れた ときは 空気の 乱れからの 反射を 使う。落下の 速さが 大きく 出る。"],
["sk_nwp", "気象庁の メソモデル (MSM) の 水平格子間隔は およそ?", "5km", "13km", "2km", "50km", "局地モデル LFM は もっと 細かく、全球モデル GSM は 約13km。"],
["sk_nwp", "数値予報で 直接 計算する ものは?", "気温・風・気圧・水蒸気などの かわり方", "天気予報の 文章", "洗濯指数", "人の 感想", "物理法則の 式を 格子点ごとに 計算する。"],
["sk_nwp", "格子間隔 5km の モデルで 1つの 積乱雲 (数km) を そのまま 表す ことは?", "むずかしい", "かんたん", "必ず できる", "格子が 大きい ほど できる", "現象を 表すには 格子間隔の 5〜8倍 以上の 大きさが 必要。"],
["sk_nwp", "静力学 (静水圧平衡) を 仮定しない「非静力学モデル」が 必要なのは?", "積乱雲の ような 強い 上昇流の ある 小さな 現象", "地球全体の 平均気温", "1年の 日照時間", "海の 潮の 満ち引き", "MSM と LFM は 非静力学モデル。"],
["sk_nwp", "ガイダンスで 直しにくい 誤差は?", "前線の 位置や 時刻の ずれ など、毎回 ちがう 誤差", "いつも 1℃ 低く 出る ような くせ", "地形による いつもの ずれ", "時刻ごとの 決まった ずれ", "系統的な 誤差は 直しやすい。"],
["sk_nwp", "アンサンブル平均の 予報は、1つの 予報と くらべて 平均すると?", "誤差が 小さい", "誤差が 大きい", "同じ", "使えない", "ただし 強い 現象は ならされて 弱く 出る。"],
["sk_nwp", "数値予報の 初期値を 作る とき「第一推定値」に 使うのは?", "少し 前の 時刻からの 予報", "平年値だけ", "人の 予想", "新聞の 天気図", "それを 観測データで 直す。"],
["sk_nwp", "過去の 期間を 同じ 方法で 解析し直した 長い データを?", "再解析 (長期再解析)", "ナウキャスト", "速報値", "ガイダンス", "気候の 変化を 調べるのに 使う。日本では JRA-3Q など。"],
["sk_ana", "850hPa 天気図の 高さは およそ?", "約1500m", "約3000m", "約5500m", "約9000m", "700hPa 約3000m、500hPa 約5500m、300hPa 約9000m。"],
["sk_ana", "300hPa 天気図で 主に 見るのは?", "ジェット気流 (強風軸)", "地上の 前線", "雪か 雨かの 区別", "海の 波", "前線や 低気圧の 発達と 関係が 深い。"],
["sk_ana", "500hPa の 渦度 0 の 線は、何の 目安に なる?", "強風軸", "等圧線", "雪の 線", "海岸線", "正渦度と 負渦度の さかい目。"],
["sk_ana", "温帯低気圧の 発達期、トラフの 東側の 空気は?", "暖かく 上昇して いる", "冷たく 下降して いる", "暖かく 下降して いる", "動かない", "西側では 冷たい 空気が 下降。位置エネルギーが 運動エネルギーに かわる。"],
["sk_ana", "地上低気圧の 前面 (東側) の 850hPa で ふつう 見られるのは?", "暖気移流", "寒気移流", "移流なし", "下降流だけ", "後面 (西側) は 寒気移流。"],
["sk_ana", "エマグラムで 分かるのは?", "その 場所の 上空の 気温・露点の ようすと 大気の 安定度", "日本全体の 等圧線", "台風の 進路", "1か月の 天気", "ショワルター安定指数 (SSI) なども 読み取れる。"],
["sk_ana", "SSI (ショワルター安定指数) が 負の 値の ときは?", "大気が 不安定で 雷雨の 可能性が ある", "とても 安定", "雪が 降る", "風が ない", "850hPa の 空気を 500hPa まで 持ち上げて まわりの 気温と くらべる。"],
["sk_ana", "CAPE (対流有効位置エネルギー) が 大きいと?", "強い 上昇流の 積乱雲が 発達しやすい", "霧が 出やすい", "晴れやすい", "風が 弱い", "ただし CIN (対流抑制) を こえる きっかけが 必要。"],
["sk_long", "気象庁の 平年値は 何年ごとに 新しく なる?", "10年", "1年", "5年", "30年", "いまは 1991〜2020年の 平均。"],
["sk_long", "3か月予報が 発表されるのは 毎月 いつごろ?", "25日ごろ", "1日", "10日", "毎週", "1か月予報は 毎週 木曜日。"],
["sk_long", "季節予報で「低い 20・平年並 30・高い 50 (%)」の 意味は?", "平年より 高く なる 可能性が いちばん 大きい", "必ず 高く なる", "気温が 50℃に なる", "50日間 高い", "平年と 同じ 状態なら どれも 33%。"],
["sk_long", "ラニーニャ現象の とき、日本の 夏と 冬の 傾向は?", "夏は 暑く、冬は 寒く なりやすい", "夏は 冷夏、冬は 暖冬", "どちらも すずしい", "関係が ない", "傾向で あって、必ず そう なる わけでは ない。"],
["sk_long", "オホーツク海高気圧が 長く 続くと、北日本の 太平洋側は?", "低温・日照不足に なりやすい", "猛暑に なりやすい", "乾燥だけ する", "台風が 多く なる", "やませが 吹く。"],
["sk_long", "太平洋高気圧と チベット高気圧が 日本の 上で 重なると?", "猛暑に なりやすい", "冷夏に なる", "大雪に なる", "梅雨が 長引く だけ", "「ダブル高気圧」と よばれる ことも ある。"],
["sk_long", "季節予報で 対流活動が 活発かを 見る、衛星で 測る 量は?", "外向き長波放射量 (OLR)", "風向", "積雪の 深さ", "視程", "値が 小さい ほど 雲の てっぺんが 高く、対流が 活発。"],
["sk_long", "冬に シベリア高気圧が 平年より 強いと?", "冬型が 強まり 寒く なりやすい", "暖冬に なる", "梅雨が 早まる", "変化が ない", "日本海側の 雪も 多く なりやすい。"],
["sk_bousai", "2026年5月に 新しく できた、警戒レベル4に あたる 警報の 名前は?", "危険警報", "特別警報", "注意警報", "緊急速報", "レベル5 特別警報・レベル4 危険警報・レベル3 警報・レベル2 注意報・レベル1 早期注意情報。"],
["sk_bousai", "2026年5月から「レベル」の 数字が つくように なった 4つの 災害は?", "河川の 氾濫・大雨・土砂災害・高潮", "地震・津波・火山・大雪", "暴風・波浪・雷・霧", "高温・乾燥・霜・なだれ", "情報の 名前だけで、とるべき 行動が 分かる ように した。"],
["sk_bousai", "警戒レベル3で 避難を 始めるのは?", "お年寄りなど 避難に 時間の かかる 人", "全員", "だれも いない", "消防士だけ", "「高齢者等避難」。ほかの 人も 準備を する。"],
["sk_bousai", "警戒レベル5「緊急安全確保」は どんな 状況?", "災害が 発生したか、切迫して いる", "これから 雨が 降る", "避難を 始める 目安", "注意が 必要な だけ", "安全な 避難が できない ことも ある。レベル4までに 避難する。"],
["sk_bousai", "キキクルの 色を、危険度の 低い 方から 正しく ならべると?", "黄 → 赤 → 紫 → 黒", "赤 → 黄 → 黒 → 紫", "黒 → 紫 → 赤 → 黄", "紫 → 黄 → 赤 → 黒", "注意・警戒・危険・災害切迫。10分ごとに 更新される。"],
["sk_bousai", "土砂災害の 前ぶれと されるのは?", "川の 水が 急に 減って にごる・山鳴りが する", "川が きれいに なる", "風が 止まる", "気温が 上がる", "変化に 気づいたら すぐに 離れる。"],
["sk_bousai", "高潮が 起こる 主な 原因 2つは?", "気圧の 低下に よる 吸い上げと、風に よる 吹き寄せ", "地震と 火山", "雨と 雪", "満月と 流星", "満潮と 重なると とくに 危険。"],
["sk_bousai", "気圧が 1hPa 下がると、海面は およそ どれだけ 上がる?", "約1cm", "約1m", "約10cm", "約1mm", "950hPa の 台風なら、平常 (約1010hPa) より 約60cm。"]
] };

;
/* == engine/wxlab.js == */
/* engine/wxlab.js — 天気図 実技道場 (気象予報士の 実技試験に つながる 天気図の 読み方)
 *
 * 地図: data/wxmap-base.js (WXMAP: 東アジア 正距円筒)  ·  気圧場は ガウス型の 高気圧・低気圧の 重ね合わせで 自動生成
 * 等圧線 = マーチングスクエア (4hPaごと、20hPaごと 太線) · 風 = 地衡風を 摩擦で 低圧側へ 30度 傾けた 向き (北半球)
 * 画面: pageWxLab (#wlArea) — ホーム → ① 記号マスター ② 等圧線リーディング ③ 前線と天気 ④ 季節の 気圧配置 ⑤ 予報演習 ⑥ 実技 記述 ⑦ 天気図ラボ (自由研究)
 * 保存: State.v2.wxlab = { best: { mod: 点 }, plays: n }
 * Dependencies: State, saveState, showPage, sfx, escapeHtml, WXMAP
 */
const WxLab = (function () {
  const $ = id => document.getElementById(id);
  const esc = s => escapeHtml(String(s));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const S = 10;
  const X = lon => (lon - WXMAP.L0) * S * WXMAP.K;
  const Y = lat => (WXMAP.T0 - lat) * S;
  const CITY = {
    sapporo: ['札幌', 141.35, 43.06], sendai: ['仙台', 140.87, 38.27], niigata: ['新潟', 139.02, 37.9], tokyo: ['東京', 139.69, 35.69],
    kanazawa: ['金沢', 136.65, 36.56], nagoya: ['名古屋', 136.91, 35.18], osaka: ['大阪', 135.5, 34.69], hiroshima: ['広島', 132.46, 34.39],
    fukuoka: ['福岡', 130.4, 33.59], kagoshima: ['鹿児島', 130.56, 31.6], naha: ['那覇', 127.68, 26.21],
  };
  const cx = id => X(CITY[id][1]), cy = id => Y(CITY[id][2]);
  const DIR8 = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
  const WXN = { kaisei: '快晴', hare: '晴れ', kumori: 'くもり', ame: '雨', yuki: '雪', kaminari: '雷', kiri: '霧' };

  // ---------- 気圧場 ----------
  // spec = { base, gx, gy, c: [{x, y, a, s}] }  P = base + gx*x + gy*y + Σ a·exp(-r²/2s²)
  function P(sp, x, y) { if (sp.f) return sp.f(x, y); let p = sp.base + (sp.gx || 0) * x + (sp.gy || 0) * y; sp.c.forEach(c => { const dx = x - c.x, dy = y - c.y; p += c.a * Math.exp(-(dx * dx + dy * dy) / (2 * c.s * c.s)); }); return p; }
  function grad(sp, x, y) { return [(P(sp, x + 1, y) - P(sp, x - 1, y)) / 2, (P(sp, x, y + 1) - P(sp, x, y - 1)) / 2]; }
  // 風 (吹いていく 向きの 単位ベクトル·強さ)  SVG 座標 (y 下向き)。北半球: 低圧部を 左に 見て 吹き、摩擦で 低圧側へ 約30度
  function wind(sp, x, y) {
    const [gx, gy] = grad(sp, x, y), m = Math.hypot(gx, gy) || 1e-9;
    const ux = gx / m, uy = gy / m;            // 高圧側を 向く
    const geo = [uy, -ux];                      // 画面座標 (y 下向き) で 低圧部を 左に 見る 向き
    const c = Math.cos(Math.PI / 6), s = Math.sin(Math.PI / 6);
    const vx = geo[0] * c - ux * s, vy = geo[1] * c - uy * s;
    return { vx: vx, vy: vy, m: m };
  }
  function fromDir8(w) { const ang = (Math.atan2(-w.vx, w.vy) * 180 / Math.PI + 360) % 360; return Math.round(ang / 45) % 8; } // 吹いてくる 方角
  // ---------- 等圧線 (マーチングスクエア) ----------
  function contours(sp, step) {
    const G = 6, nx = Math.ceil(WXMAP.W / G) + 1, ny = Math.ceil(WXMAP.H / G) + 1, v = [];
    let mn = 1e9, mx = -1e9;
    for (let j = 0; j < ny; j++) { v[j] = []; for (let i = 0; i < nx; i++) { const p = P(sp, i * G, j * G); v[j][i] = p; if (p < mn) mn = p; if (p > mx) mx = p; } }
    const out = [];
    for (let L = Math.ceil(mn / step) * step; L <= mx; L += step) {
      const segs = [];
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const a = v[j][i], b = v[j][i + 1], c = v[j + 1][i + 1], d = v[j + 1][i];
        const k = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0);
        if (k === 0 || k === 15) continue;
        const x0 = i * G, y0 = j * G, t = (p, q) => (L - p) / (q - p);
        const T = [x0 + G * t(a, b), y0], R = [x0 + G, y0 + G * t(b, c)], B = [x0 + G * t(d, c), y0 + G], Lf = [x0, y0 + G * t(a, d)];
        const E = { 1: [[Lf, B]], 2: [[B, R]], 3: [[Lf, R]], 4: [[T, R]], 5: [[Lf, T], [B, R]], 6: [[T, B]], 7: [[Lf, T]], 8: [[Lf, T]], 9: [[T, B]], 10: [[T, R], [Lf, B]], 11: [[T, R]], 12: [[Lf, R]], 13: [[B, R]], 14: [[Lf, B]] }[k];
        E.forEach(e => segs.push(e));
      }
      chain(segs).forEach(pts => out.push({ L: L, pts: pts }));
    }
    return out;
  }
  function chain(segs) {
    const key = p => Math.round(p[0] * 10) + ',' + Math.round(p[1] * 10), adj = {};
    segs.forEach((s, i) => { [0, 1].forEach(e => { const k = key(s[e]); (adj[k] = adj[k] || []).push([i, e]); }); });
    const used = new Array(segs.length).fill(false), out = [];
    const walk = (pts, si, end) => { for (;;) { const k = key(segs[si][end]); const nx = (adj[k] || []).find(([j]) => !used[j]); if (!nx) return; used[nx[0]] = true; const e2 = 1 - nx[1]; pts.push(segs[nx[0]][e2]); si = nx[0]; end = e2; } };
    segs.forEach((s, i) => {
      if (used[i]) return; used[i] = true;
      const fw = [s[0], s[1]]; walk(fw, i, 1);
      const bw = [s[1], s[0]]; walk(bw, i, 0);
      out.push(bw.reverse().concat(fw.slice(2)));
    });
    return out.filter(p => p.length > 3);
  }
  function smooth(pts) {
    if (pts.length < 3) return 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L');
    let d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ',' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ',' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
    }
    return d;
  }
  // ---------- 前線 ----------
  function frontSVG(f) {
    const pts = f.pts, col = { cold: '#2a5fd0', warm: '#d23a2a', stat: '#2a5fd0', occl: '#8a3ab8' }[f.t];
    let s = '<path d="' + smooth(pts) + '" fill="none" stroke="' + col + '" stroke-width="2.6" stroke-linecap="round"/>';
    if (f.t === 'stat') s = '<path d="' + smooth(pts) + '" fill="none" stroke="#d23a2a" stroke-width="2.6" stroke-dasharray="14 14"/><path d="' + smooth(pts) + '" fill="none" stroke="#2a5fd0" stroke-width="2.6" stroke-dasharray="14 14" stroke-dashoffset="14"/>';
    // 記号を 一定間隔で
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); tot += l; }
    const side = f.side || -1;
    let k = 0;
    for (let d = 10; d < tot - 6; d += 24, k++) {
      let acc = 0, i = 0; while (i < seg.length - 1 && acc + seg[i] < d) { acc += seg[i]; i++; }
      const t = (d - acc) / seg[i], ax = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, ay = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t;
      const ux = (pts[i + 1][0] - pts[i][0]) / seg[i], uy = (pts[i + 1][1] - pts[i][1]) / seg[i];
      let typ = f.t === 'occl' ? (k % 2 ? 'warm' : 'cold') : f.t === 'stat' ? (k % 2 ? 'warm' : 'cold') : f.t;
      let sd = f.t === 'stat' ? (k % 2 ? -side : side) : side;
      const nx = -uy * sd, ny = ux * sd, c2 = typ === 'cold' ? (f.t === 'occl' ? '#8a3ab8' : '#2a5fd0') : (f.t === 'occl' ? '#8a3ab8' : '#d23a2a');
      if (typ === 'cold') s += '<path d="M' + (ax - ux * 5).toFixed(1) + ',' + (ay - uy * 5).toFixed(1) + 'L' + (ax + nx * 8).toFixed(1) + ',' + (ay + ny * 8).toFixed(1) + 'L' + (ax + ux * 5).toFixed(1) + ',' + (ay + uy * 5).toFixed(1) + 'Z" fill="' + c2 + '"/>';
      else { const r = 5, a0 = Math.atan2(uy, ux); const p1 = [ax - ux * r, ay - uy * r], p2 = [ax + ux * r, ay + uy * r]; s += '<path d="M' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1) + 'A' + r + ',' + r + ' 0 0 ' + (sd < 0 ? 1 : 0) + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1) + 'Z" fill="' + c2 + '"/>'; }
    }
    return s;
  }
  // 低気圧に ともなう 前線 (中心 x,y から)。stage: 0=発達中 (温暖·寒冷)、1=閉塞
  function cycloneFronts(x, y, stage, sc) {
    sc = sc || 1;
    const P0 = (dx, dy) => [x + dx * sc, y + dy * sc];
    if (stage === 1) {
      const tp = P0(22, 26);
      return [{ t: 'occl', pts: [P0(0, 0), P0(12, 10), tp], side: -1 },
        { t: 'warm', pts: [tp, P0(46, 32), P0(72, 44)], side: -1 },
        { t: 'cold', pts: [tp, P0(12, 52), P0(-6, 80), P0(-30, 104)], side: -1 }];
    }
    return [{ t: 'warm', pts: [P0(0, 0), P0(26, 10), P0(52, 22), P0(76, 36)], side: -1 },
      { t: 'cold', pts: [P0(0, 0), P0(-6, 26), P0(-20, 54), P0(-40, 80), P0(-62, 100)], side: -1 }];
  }
  // ---------- 天気記号 (日本式) ----------
  function wxSym(t, x, y, r) {
    r = r || 7; const c = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" ';
    if (t === 'kaisei') return c + 'fill="#fff" stroke="#222" stroke-width="1.6"/>';
    if (t === 'hare') return c + 'fill="#fff" stroke="#222" stroke-width="1.6"/><line x1="' + x + '" y1="' + (y - r) + '" x2="' + x + '" y2="' + (y + r) + '" stroke="#222" stroke-width="1.6"/>';
    if (t === 'kumori') return c + 'fill="#fff" stroke="#222" stroke-width="1.6"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.55) + '" fill="none" stroke="#222" stroke-width="1.4"/>';
    if (t === 'ame') return c + 'fill="#222"/>';
    if (t === 'yuki') { let s = c + 'fill="#fff" stroke="#222" stroke-width="1.6"/>'; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; s += '<line x1="' + (x - Math.cos(a) * r * 0.75).toFixed(1) + '" y1="' + (y - Math.sin(a) * r * 0.75).toFixed(1) + '" x2="' + (x + Math.cos(a) * r * 0.75).toFixed(1) + '" y2="' + (y + Math.sin(a) * r * 0.75).toFixed(1) + '" stroke="#222" stroke-width="1.3"/>'; } return s; }
    if (t === 'kaminari') return c + 'fill="#222"/><path d="M' + (x + 1) + ',' + (y - r + 1) + 'L' + (x - 3) + ',' + (y + 1) + 'L' + (x + 1) + ',' + (y + 1) + 'L' + (x - 2) + ',' + (y + r - 1) + '" fill="none" stroke="#f4c430" stroke-width="1.6"/>';
    if (t === 'kiri') return c + 'fill="#fff" stroke="#222" stroke-width="1.6"/><circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.45) + '" fill="#222"/>';
    return '';
  }
  // 風向 (吹いてくる 方位 0〜7) と 風力 (矢羽根の 数)
  function windSym(x, y, d8, f, r) {
    r = r || 7; if (!f) return '';
    const a = d8 * Math.PI / 4, ux = Math.sin(a), uy = -Math.cos(a), L = r + 20;
    let s = '<line x1="' + (x + ux * r).toFixed(1) + '" y1="' + (y + uy * r).toFixed(1) + '" x2="' + (x + ux * L).toFixed(1) + '" y2="' + (y + uy * L).toFixed(1) + '" stroke="#222" stroke-width="1.6"/>';
    for (let i = 0; i < f; i++) {
      const side = i < 6 ? 1 : -1, k = i % 6, px = x + ux * (L - k * 3.2), py = y + uy * (L - k * 3.2);
      const nx = -uy * side, ny = ux * side;
      s += '<line x1="' + px.toFixed(1) + '" y1="' + py.toFixed(1) + '" x2="' + (px + nx * 7 + ux * 2).toFixed(1) + '" y2="' + (py + ny * 7 + uy * 2).toFixed(1) + '" stroke="#222" stroke-width="1.4"/>';
    }
    return s;
  }
  // ---------- 天気図 SVG ----------
  // m = { sp, fronts, centers: [{x,y,t:'H'|'L'|'T'}], stations: [{x,y,wx,d,f,name}], marks: [{x,y,label,star}], view: [x,y,w,h], noIso }
  function mapSVG(m, cls) {
    const v = m.view || [0, 0, WXMAP.W, WXMAP.H];
    let s = '<svg class="wl-map no-furi ' + (cls || '') + '" viewBox="' + v.join(' ') + '" role="img" aria-label="天気図"><rect x="' + v[0] + '" y="' + v[1] + '" width="' + v[2] + '" height="' + v[3] + '" fill="#dcebf4"/><path d="' + WXMAP.land + '" fill="#f2ead2" stroke="#9a9078" stroke-width="0.6"/>';
    // 緯線·経線
    for (let lat = 20; lat <= 55; lat += 10) s += '<line x1="0" x2="' + WXMAP.W + '" y1="' + Y(lat) + '" y2="' + Y(lat) + '" stroke="#9ab" stroke-width="0.4" stroke-dasharray="2 4"/>';
    for (let lon = 110; lon <= 160; lon += 10) s += '<line y1="0" y2="' + WXMAP.H + '" x1="' + X(lon) + '" x2="' + X(lon) + '" stroke="#9ab" stroke-width="0.4" stroke-dasharray="2 4"/>';
    if (m.sp2) {   // 等温線 (破線)。hl の 値は 太い 青線
      contours(m.sp2, m.step2 || 6).forEach(c => { const hl = c.L === m.hl2; s += '<path d="' + smooth(c.pts) + '" fill="none" stroke="' + (hl ? '#1f5fbf' : '#c8332b') + '" stroke-width="' + (hl ? 2.6 : 0.9) + '" stroke-dasharray="' + (hl ? '' : '4 3') + '"/>'; if (c.pts.length > 12) { const q = c.pts[Math.floor(c.pts.length * 0.3)]; if (q[0] > v[0] + 10 && q[0] < v[0] + v[2] - 10 && q[1] > v[1] + 10 && q[1] < v[1] + v[3] - 10) s += '<text x="' + q[0].toFixed(1) + '" y="' + (q[1] + 3).toFixed(1) + '" class="wl-iso t' + (hl ? ' hl' : '') + '">' + c.L + '℃</text>'; } });
    }
    if (m.sp && !m.noIso) {
      const st = m.step || 4, bE = m.bold || 20, lE = m.lab || 8;
      const cs = contours(m.sp, st), lab = [];
      cs.forEach(c => { const bold = c.L % bE === 0; s += '<path d="' + smooth(c.pts) + '" fill="none" stroke="#3a3a3a" stroke-width="' + (bold ? 1.6 : 0.8) + '"/>'; if (c.pts.length > 14) lab.push(c); });
      const cen = (m.centers || []);
      lab.forEach(c => { if (c.L % lE) return; const p = c.pts[Math.floor(c.pts.length * 0.5)]; if (cen.some(q => Math.hypot(q.x - p[0], q.y - p[1]) < 34)) return; if (p[0] < v[0] + 8 || p[0] > v[0] + v[2] - 8 || p[1] < v[1] + 8 || p[1] > v[1] + v[3] - 8) return; s += '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 3).toFixed(1) + '" class="wl-iso">' + c.L + '</text>'; });
    }
    (m.fronts || []).forEach(f => { s += frontSVG(f); });
    (m.centers || []).forEach(c => {
      const p = m.sp ? Math.round(P(m.sp, c.x, c.y)) : '';
      if (c.t === 'H') s += '<text x="' + c.x + '" y="' + (c.y + 2) + '" class="wl-H">高</text><text x="' + c.x + '" y="' + (c.y + 16) + '" class="wl-cp">' + p + '</text>';
      else if (c.t === 'T') s += '<text x="' + c.x + '" y="' + (c.y + 2) + '" class="wl-T">台</text><text x="' + c.x + '" y="' + (c.y + 16) + '" class="wl-cp">' + p + '</text>';
      else s += '<text x="' + c.x + '" y="' + (c.y + 2) + '" class="wl-L">低</text><text x="' + c.x + '" y="' + (c.y + 16) + '" class="wl-cp">' + p + '</text>';
      s += '<line x1="' + (c.x - 3) + '" y1="' + (c.y - 14) + '" x2="' + (c.x + 3) + '" y2="' + (c.y - 8) + '" stroke="#222" stroke-width="1.2"/><line x1="' + (c.x + 3) + '" y1="' + (c.y - 14) + '" x2="' + (c.x - 3) + '" y2="' + (c.y - 8) + '" stroke="#222" stroke-width="1.2"/>';
    });
    (m.stations || []).forEach(st => { s += windSym(st.x, st.y, st.d, st.f) + wxSym(st.wx, st.x, st.y); if (st.name) s += '<text x="' + (st.x + 9) + '" y="' + (st.y + 14) + '" class="wl-st">' + esc(st.name) + '</text>'; });
    (m.troughs || []).forEach(t => { s += '<path d="' + smooth(t.pts) + '" fill="none" stroke="#8a3ab8" stroke-width="2.4" stroke-dasharray="8 5"/><text x="' + t.pts[0][0] + '" y="' + (t.pts[0][1] - 5) + '" class="wl-tr">' + (t.ridge ? 'リッジ' : 'トラフ') + '</text>'; });
    (m.dots || []).forEach(d => { s += '<circle cx="' + d.x + '" cy="' + d.y + '" r="3.2" fill="#222"/><text x="' + (d.x + 5) + '" y="' + (d.y - 4) + '" class="wl-st">' + esc(d.name) + '</text>'; });
    (m.marks || []).forEach(k => {
      if (k.star) s += '<text x="' + k.x + '" y="' + (k.y + 6) + '" class="wl-star">★</text>';
      else s += '<circle cx="' + k.x + '" cy="' + k.y + '" r="9" fill="#fff" stroke="#c8332b" stroke-width="2"/><text x="' + k.x + '" y="' + (k.y + 4.5) + '" class="wl-mk">' + esc(k.label) + '</text>';
    });
    return s + '</svg>';
  }
  // ランダムな 気圧配置 (日本付近に 等圧線が ある ように)
  function randomField() {
    const c = [];
    const nh = 1 + Math.floor(Math.random() * 2), nl = 1 + Math.floor(Math.random() * 2);
    for (let i = 0; i < nh; i++) c.push({ x: rnd(40, 450), y: rnd(60, 380), a: rnd(10, 22), s: rnd(55, 100), t: 'H' });
    for (let i = 0; i < nl; i++) c.push({ x: rnd(80, 420), y: rnd(80, 330), a: -rnd(14, 32), s: rnd(32, 60), t: 'L' });
    return { base: 1012, gx: 0, gy: 0, c: c };
  }
  const centersOf = sp => sp.c.filter(c => c.t).map(c => ({ x: Math.round(c.x), y: Math.round(c.y), t: c.t }));

  // ---------- 季節の 気圧配置 ----------
  function pattern(id) {
    const j = () => rnd(-8, 8);
    if (id === 'winter') { const sp = { base: 1010, c: [{ x: X(108) + j(), y: Y(46) + j(), a: 32, s: 120, t: 'H' }, { x: X(152) + j(), y: Y(46) + j(), a: -38, s: 70, t: 'L' }] }; return { sp: sp, centers: centersOf(sp), name: '西高東低 (冬型)' }; }
    if (id === 'summer') { const sp = { base: 1006, c: [{ x: X(152) + j(), y: Y(31) + j(), a: 16, s: 150, t: 'H' }, { x: X(114) + j(), y: Y(44) + j(), a: -10, s: 110, t: 'L' }] }; return { sp: sp, centers: centersOf(sp), name: '南高北低 (夏型)' }; }
    if (id === 'spring') { const lx = X(122) + j(), ly = Y(40) + j(); const sp = { base: 1010, c: [{ x: X(136) + j(), y: Y(34) + j(), a: 12, s: 55, t: 'H' }, { x: lx, y: ly, a: -14, s: 45, t: 'L' }, { x: X(160), y: Y(40), a: -6, s: 60 }] }; return { sp: sp, centers: centersOf(sp), fronts: cycloneFronts(lx, ly, 0, 1.1), name: '移動性高気圧 (春·秋)' }; }
    if (id === 'tsuyu') { const sp = { base: 1006, c: [{ x: X(146) + j(), y: Y(50) + j(), a: 12, s: 70, t: 'H' }, { x: X(150) + j(), y: Y(25) + j(), a: 12, s: 110, t: 'H' }, { x: X(128), y: Y(33), a: -5, s: 60 }] }; const fy = Y(32.5); return { sp: sp, centers: centersOf(sp), fronts: [{ t: 'stat', pts: [[X(114), fy + 18], [X(124), fy + 6], [X(134), fy], [X(144), fy - 4], [X(156), fy - 2]], side: -1 }], name: '梅雨 (停滞前線)' }; }
    if (id === 'typhoon') { const tx = X(131) + j(), ty = Y(28) + j(); const sp = { base: 1012, c: [{ x: X(156), y: Y(32), a: 10, s: 110, t: 'H' }, { x: tx, y: ty, a: -55, s: 16 }] }; return { sp: sp, centers: centersOf(sp).concat([{ x: Math.round(tx), y: Math.round(ty), t: 'T' }]), name: '台風' }; }
    if (id === 'nangan') { const lx = X(136) + j() / 2, ly = Y(31.5) + j() / 2; const sp = { base: 1016, c: [{ x: X(122), y: Y(44), a: 14, s: 80, t: 'H' }, { x: lx, y: ly, a: -16, s: 36, t: 'L' }] }; return { sp: sp, centers: centersOf(sp), fronts: cycloneFronts(lx, ly, 0, 0.8), name: '南岸低気圧' }; }
  }

  // ---------- 保存 ----------
  function data() { if (!State.v2) State.v2 = {}; const d = State.v2.wxlab || (State.v2.wxlab = {}); d.best = d.best || {}; return d; }
  function save() { try { saveState(); } catch (e) {} }

  // ---------- 画面 ----------
  const MODS = [
    { id: 'sym', icon: '🔣', name: '記号マスター', sub: '天気記号・風・前線・高気圧と低気圧', lv: '入門' },
    { id: 'iso', icon: '〰️', name: '等圧線リーディング', sub: '気圧を 読む・風の 強さと 向き', lv: '基本' },
    { id: 'front', icon: '🌧️', name: '前線と 天気', sub: '雨の 降り方・前線が 通ると どうなる?', lv: '基本' },
    { id: 'season', icon: '🗾', name: '季節の 気圧配置', sub: '冬型・夏型・梅雨・台風・南岸低気圧', lv: '応用' },
    { id: 'fcst', icon: '📡', name: '予報演習', sub: '天気図の 動きから あすの 天気を 予報', lv: '応用' },
    { id: 'upper', icon: '🛰️', name: '高層天気図', sub: '500hPa の トラフ・寒気、850hPa の −6℃線', lv: '予報士' },
    { id: 'desc', icon: '📝', name: '実技 記述', sub: '予報士試験 ふうの 文を 完成させよう', lv: '予報士' },
    { id: 'calc', icon: '🧮', name: '計算 ドリル', sub: '断熱変化・フェーン・雲底高度・湿度・露点・UTC など (毎回 数値が 変わる)', lv: '予報士' },
    { id: 'gakka', icon: '📘', name: '学科 ドリル', sub: '一般知識 10分野 + 専門知識 5分野 (観測・数値予報・解析・季節予報・防災情報)', lv: '予報士' },
  ];
  let run = null;
  function open() { showPage('pageWxLab'); home(); }
  function frame(h) { $('wlArea').innerHTML = h; const p = $('pageWxLab'); if (p) p.scrollTop = 0; }
  function home() {
    const d = data();
    let h = '<div class="wl-hero"><div><div class="wl-kicker">気象予報士への 第一歩</div><h1>天気図 実技道場</h1><p>天気図は 空の 「設計図」。記号と 等圧線を 読めれば、あすの 天気が 見えて くる。</p></div>' + heroMap() + '</div>';
    h += '<div class="wl-mods">';
    MODS.forEach(m => { const b = d.best[m.id]; h += '<button class="wl-mod" data-m="' + m.id + '"><span class="wl-mi">' + m.icon + '</span><b>' + m.name + '</b><small>' + m.sub + '</small><em class="lv-' + m.lv + '">' + m.lv + '</em>' + (b != null ? '<i>最高 ' + b + ' / 10</i>' : '') + '</button>'; });
    h += '<button class="wl-mod lab live" data-m="live"><span class="wl-mi">📡</span><b>きょうの 本物の 天気図</b><small>本物の 気圧データで 作図 → 読み取り → 予報へ</small><em class="lv-実況">実況</em></button>';
    h += '<button class="wl-mod lab" data-m="lab"><span class="wl-mi">🧪</span><b>天気図ラボ</b><small>高気圧・低気圧を 置いて 等圧線と 風を 観察</small><em class="lv-自由">自由研究</em></button>';
    h += '</div><p class="wl-foot">地図: Natural Earth (パブリックドメイン)。天気図は 学習用に 自動で 作った もので、本物の 観測では ありません。</p>';
    frame(h);
    $('wlArea').querySelectorAll('.wl-mod').forEach(b => b.onclick = () => { sfx('click'); b.dataset.m === 'lab' ? lab() : b.dataset.m === 'live' ? live() : b.dataset.m === 'gakka' ? gakkaMenu() : start(b.dataset.m); });
  }
  function heroMap() { const p = pattern('spring'); return '<div class="wl-hero-map">' + mapSVG({ sp: p.sp, fronts: p.fronts, centers: p.centers, view: [180, 120, 260, 220] }) + '</div>'; }

  // ---------- 問題 生成 ----------
  // item = { q: html, map: html|null, opts: [html], ans: index, exp: html, wide: bool }
  function mk(q, map, opts, exp, wide) { const idx = shuffle(opts.map((x, i) => i)); return { q: q, map: map, opts: idx.map(i => opts[i]), ans: idx.indexOf(0), exp: exp, wide: wide }; }
  const symBox = (inner, w, h) => '<svg class="wl-sym" viewBox="0 0 ' + (w || 60) + ' ' + (h || 60) + '">' + inner + '</svg>';

  function genSym() {
    const t = pick(['wx', 'wx2', 'wind', 'front', 'front2', 'hl', 'iso']);
    const W = Object.keys(WXN);
    if (t === 'wx') { const a = pick(W), o = [a].concat(shuffle(W.filter(x => x !== a)).slice(0, 3)); return mk('この 天気記号は なに?', symBox(wxSym(a, 30, 30, 14)), o.map(x => WXN[x]), '<b>' + WXN[a] + '</b> の 記号。' + ({ kaisei: '雲が ほとんど ない (雲量 0〜1)。', hare: '雲量 2〜8。○に たて線。', kumori: '雲量 9〜10。二重の ○。', ame: '黒く ぬりつぶした ●。', yuki: '○の 中に 雪の 結晶の ような 線。', kaminari: '雷は ●に いなずま。', kiri: '霧は ○の 中に 小さな ●。' }[a])); }
    if (t === 'wx2') { const a = pick(W), o = [a].concat(shuffle(W.filter(x => x !== a)).slice(0, 3)); return mk('「' + WXN[a] + '」の 天気記号は どれ?', null, o.map(x => symBox(wxSym(x, 30, 30, 14))), '<b>' + WXN[a] + '</b> は ' + symBox(wxSym(a, 30, 30, 14), 60, 60).replace('class="wl-sym"', 'class="wl-sym in"') + ' 。'); }
    if (t === 'wind') {
      const d = Math.floor(Math.random() * 8), f = 1 + Math.floor(Math.random() * 6), w = pick(['hare', 'kumori', 'ame']);
      const ok = DIR8[d] + 'の 風 ・ 風力' + f;
      const o = [ok, DIR8[(d + 4) % 8] + 'の 風 ・ 風力' + f, DIR8[d] + 'の 風 ・ 風力' + (f === 6 ? 4 : f + 2), DIR8[(d + 2) % 8] + 'の 風 ・ 風力' + f];
      return mk('この 記号の 風向と 風力は? (上が 北)', symBox(windSym(40, 40, d, f, 10) + wxSym(w, 40, 40, 10), 80, 80), o, '線が のびて いる 方角が 風の <b>吹いて くる 方向</b>。矢羽根の 数が 風力。→ <b>' + ok + '</b>');
    }
    if (t === 'front' || t === 'front2') {
      const F = { cold: '寒冷前線', warm: '温暖前線', stat: '停滞前線', occl: '閉塞前線' }, k = Object.keys(F), a = pick(k);
      const ex = { cold: '青い 線に ▲。冷たい 空気が 暖かい 空気の 下に もぐりこむ。せまい 範囲に 強い 雨・雷。', warm: '赤い 線に 半円。暖かい 空気が 冷たい 空気の 上に はい上がる。広い 範囲に しとしと 雨。', stat: '赤と 青が 交互。暖かい 空気と 冷たい 空気の 勢いが 同じで ほとんど 動かない (梅雨前線・秋雨前線)。', occl: '紫色。寒冷前線が 温暖前線に 追いついた もの。低気圧が 最も 発達した ころ。' }[a];
      const ln = x => symBox(frontSVG({ t: x, pts: [[8, 36], [40, 30], [72, 34], [104, 28]], side: -1 }), 112, 56);
      if (t === 'front') return mk('この 前線の 名前は?', ln(a), [a].concat(shuffle(k.filter(x => x !== a))).map(x => F[x]), '<b>' + F[a] + '</b>: ' + ex);
      return mk('「' + F[a] + '」は どれ?', null, [a].concat(shuffle(k.filter(x => x !== a))).map(ln), '<b>' + F[a] + '</b>: ' + ex);
    }
    if (t === 'hl') {
      const Q = pick([
        ['北半球の 高気圧の まわりでは 風は どう 吹く?', '時計回りに 吹き出す', ['反時計回りに 吹きこむ', '時計回りに 吹きこむ', '反時計回りに 吹き出す'], '高気圧からは 空気が <b>時計回りに 吹き出す</b>。下降気流で 雲が できにくく 晴れ。'],
        ['北半球の 低気圧の まわりでは 風は どう 吹く?', '反時計回りに 吹きこむ', ['時計回りに 吹き出す', '時計回りに 吹きこむ', '反時計回りに 吹き出す'], '低気圧には 空気が <b>反時計回りに 吹きこむ</b>。上昇気流で 雲が できて 雨に なりやすい。'],
        ['高気圧の 中心付近の 空気の 動きは?', '下降気流', ['上昇気流', '水平に 回るだけ', '動かない'], '高気圧では <b>下降気流</b>。空気が 温まり 雲が 消えて 晴れる。'],
        ['低気圧の 中心付近の 空気の 動きは?', '上昇気流', ['下降気流', '水平に 回るだけ', '動かない'], '低気圧では <b>上昇気流</b>。空気が 冷えて 雲が でき、雨に なりやすい。'],
        ['南半球の 低気圧の まわりの 風は?', '時計回りに 吹きこむ', ['反時計回りに 吹きこむ', '時計回りに 吹き出す', '反時計回りに 吹き出す'], 'コリオリの力の 向きが 逆なので、南半球の 低気圧は <b>時計回り</b>。'],
        ['日本付近の 天気が 西から 東へ 移る おもな 理由は?', '上空の 偏西風', ['貿易風', '季節風', '海陸風'], '中緯度の 上空には <b>偏西風</b> が 吹き、低気圧や 高気圧を 西から 東へ 運ぶ。'],
      ]);
      return mk(Q[0], null, [Q[1]].concat(Q[2]), Q[3]);
    }
    const Q = pick([
      ['天気図の 等圧線は ふつう 何hPaごとに 引く?', '4hPa', ['2hPa', '5hPa', '10hPa'], '等圧線は <b>4hPaごと</b>。<b>20hPaごと</b>に 太い 線に する。'],
      ['太い 等圧線は 何hPaごと?', '20hPa', ['10hPa', '8hPa', '16hPa'], '1000hPa・1020hPa など <b>20hPaごと</b>に 太線。'],
      ['等圧線の 間隔が せまい ところは?', '風が 強い', ['風が 弱い', '雨が 多い', '気温が 高い'], '気圧の 差が 大きい ほど 空気を おす 力が 強い → <b>風が 強い</b>。'],
      ['1気圧は 約 何hPa?', '1013hPa', ['1000hPa', '1020hPa', '760hPa'], '標準の 大気圧は <b>1013hPa</b>。'],
      ['天気図で 高気圧・低気圧の 中心に 書く ×の 印の そばの 数字は?', '中心の 気圧', ['風速', '気温', '雨量'], '中心付近の 気圧 (hPa) を 書く。'],
    ]);
    return mk(Q[0], null, [Q[1]].concat(Q[2]), Q[3]);
  }

  function genIso() {
    for (let tries = 0; tries < 40; tries++) {
      const sp = randomField(), centers = centersOf(sp), t = pick(['read', 'read', 'strong', 'dir', 'dir', 'center']);
      const inMap = (x, y) => x > 30 && x < WXMAP.W - 30 && y > 30 && y < WXMAP.H - 30;
      if (t === 'read') {
        for (let k = 0; k < 60; k++) {
          const x = rnd(40, WXMAP.W - 40), y = rnd(40, WXMAP.H - 40), p = P(sp, x, y), L = Math.round(p / 4) * 4;
          if (Math.abs(p - L) > 0.5 || Math.abs(p - P(sp, x + 6, y)) < 0.3) continue;
          const o = [L, L + 4, L - 4, L + (Math.random() < 0.5 ? 8 : -8)];
          return mk('★の 地点の 気圧は 約 何hPa? (★は 等圧線の 上に ある)', mapSVG({ sp: sp, centers: centers, marks: [{ x: x, y: y, star: true }] }), o.map(v => v + 'hPa'), '★は <b>' + L + 'hPa</b> の 等圧線の 上。等圧線は 4hPaごとなので、となりの 線は ' + (L - 4) + ' と ' + (L + 4) + '。太い 線 (20hPaごと) から 数えると まちがえにくい。', true);
        }
      }
      if (t === 'strong') {
        const pts = [];
        for (let k = 0; k < 200 && pts.length < 4; k++) { const x = rnd(50, WXMAP.W - 50), y = rnd(50, WXMAP.H - 50), g = Math.hypot(...grad(sp, x, y)); if (pts.every(q => Math.hypot(q.x - x, q.y - y) > 70)) pts.push({ x: x, y: y, g: g }); }
        if (pts.length < 4) continue;
        const srt = pts.slice().sort((a, b) => b.g - a.g); if (srt[0].g < srt[1].g * 1.45 || srt[0].g < 0.05) continue;
        const L = ['A', 'B', 'C', 'D']; pts.forEach((p, i) => p.label = L[i]);
        const best = srt[0].label;
        return mk('A〜D の うち、風が いちばん 強いと 考えられる 地点は?', mapSVG({ sp: sp, centers: centers, marks: pts }), [best].concat(L.filter(x => x !== best)), '<b>' + best + '</b>。等圧線の 間隔が いちばん せまい (こみあって いる) ところほど 風が 強い。', true);
      }
      if (t === 'dir') {
        for (let k = 0; k < 80; k++) {
          const x = rnd(60, WXMAP.W - 60), y = rnd(60, WXMAP.H - 60), w = wind(sp, x, y);
          if (w.m < 0.06) continue;
          const ang = (Math.atan2(-w.vx, w.vy) * 180 / Math.PI + 360) % 360; if (Math.abs(ang / 45 - Math.round(ang / 45)) > 0.3) continue;
          const d = fromDir8(w);
          const o = [d, (d + 4) % 8, (d + 2) % 8, (d + 6) % 8];
          return mk('★の 地点では どの 方角から 風が 吹く?<br><small>ヒント: 北半球では 高い 方から 低い 方へ、低気圧には 反時計回りに 吹きこむ。等圧線を ななめに 横切る。</small>', mapSVG({ sp: sp, centers: centers, marks: [{ x: x, y: y, star: true }] }), o.map(i => DIR8[i] + 'の 風'), '<b>' + DIR8[d] + 'の 風</b>。地上の 風は 等圧線に そって 低気圧を 左に 見る 向きから、摩擦で 低い 方へ 少し (約30度) かたむいて 吹く。', true);
        }
      }
      if (t === 'center') {
        const L = centers.find(c => c.t === 'L'); if (!L || !inMap(L.x, L.y)) continue;
        const H = centers.find(c => c.t === 'H');
        const Q = pick([
          ['「低」の 中心付近の 天気は どう なりやすい?', 'くもりや 雨', ['よく 晴れる', '必ず 雪', '風が 止まる'], '低気圧の 中心付近は 上昇気流 → 雲が でき <b>くもりや 雨</b>。'],
          ['「低」の まわりで、等圧線が こみあって いる ところでは?', '風が 強い', ['風が 弱い', '気温が 下がる', '晴れる'], '等圧線が こみあう = 気圧の 差が 大きい → <b>風が 強い</b>。'],
        ].concat(H && inMap(H.x, H.y) ? [['「高」の 中心付近の 天気は どう なりやすい?', '晴れ', ['大雨', '雷雨', '雪'], '高気圧の 中心付近は 下降気流 → <b>晴れ</b>やすい。風は 弱い。']] : []));
        return mk(Q[0], mapSVG({ sp: sp, centers: centers }), [Q[1]].concat(Q[2]), Q[3], true);
      }
    }
    return genSym();
  }

  function cycloneMap(opts) {
    opts = opts || {};
    const lx = opts.x != null ? opts.x : rnd(X(120), X(136)), ly = opts.y != null ? opts.y : rnd(Y(44), Y(38));
    const sp = { base: 1012, c: [{ x: lx, y: ly, a: -rnd(18, 26), s: 55, t: 'L' }, { x: lx + 190, y: ly + 40, a: 12, s: 80, t: 'H' }, { x: lx - 160, y: ly + 10, a: 12, s: 70, t: 'H' }] };
    const fr = cycloneFronts(lx, ly, opts.stage || 0, opts.sc || 1.35);
    return { sp: sp, fronts: fr, centers: centersOf(sp), lx: lx, ly: ly };
  }
  function genFront() {
    const t = pick(['where', 'where', 'pass', 'pass', 'which', 'occl']);
    if (t === 'where') {
      const c = cycloneMap({ x: rnd(X(118), X(130)), y: rnd(Y(44), Y(40)) }), k = 1.35, x = c.lx, y = c.ly;
      const pts = {
        ahead: [x + 52 * k, y - 4 * k],          // 温暖前線の 前 (北東側)
        sector: [x + 26 * k, y + 46 * k],        // 暖域
        behind: [x - 36 * k, y + 46 * k],        // 寒冷前線の すぐ 後ろ
        high: [x + 190, y + 40],                 // 高気圧
      };
      const Q = pick([
        ['広い 範囲で しとしと 雨が 長く 降って いるのは?', 'ahead', '温暖前線の 前方 (進む 先) では、暖かい 空気が ゆっくり はい上がって 乱層雲が でき、<b>広い 範囲に 弱い 雨</b>が 長く 続く。'],
        ['にわか雨や 雷雨が 起きやすいのは?', 'behind', '寒冷前線の 付近では 冷たい 空気が 暖かい 空気を 急に おし上げ、積乱雲が できて <b>せまい 範囲に 強い 雨・雷</b>。'],
        ['気温が 高く、南よりの 風が 吹いて いるのは?', 'sector', '温暖前線と 寒冷前線に はさまれた <b>暖域</b>は 暖かく しめった 南風。'],
        ['よく 晴れて いると 考えられるのは?', 'high', '<b>高気圧</b>の 中は 下降気流で 晴れ。'],
      ]);
      const keys = shuffle(Object.keys(pts)), L = ['A', 'B', 'C', 'D'], marks = keys.map((k, i) => ({ x: pts[k][0], y: pts[k][1], label: L[i] }));
      const ans = L[keys.indexOf(Q[1])];
      return mk(Q[0], mapSVG({ sp: c.sp, fronts: c.fronts, centers: c.centers, marks: marks }), [ans].concat(L.filter(x => x !== ans)), '<b>' + ans + '</b>。' + Q[2], true);
    }
    if (t === 'pass') {
      const Q = pick([
        ['寒冷前線が 通過した あと、気温は どう なる?', '急に 下がる', ['急に 上がる', 'ほとんど 変わらない', '少しずつ 上がる'], '寒冷前線の 後ろは 冷たい 空気 → 気温が <b>急に 下がる</b>。'],
        ['寒冷前線が 通過すると 風向きは どう 変わる?', '南よりから 北よりへ', ['北よりから 南よりへ', '東よりから 西よりへ', '変わらない'], '暖域の 南よりの 風が、通過後は <b>北より (北西)</b> の 冷たい 風に 変わる。'],
        ['温暖前線が 通過した あと、気温は どう なる?', '上がる', ['下がる', '変わらない', '0度に なる'], '温暖前線の 後ろは 暖域 → 気温が <b>上がる</b>。雨も やむ ことが 多い。'],
        ['温暖前線が 近づくと 雲は どう 変わる?', '巻雲→高層雲→乱層雲と 低く 厚く なる', ['積乱雲が 急に 発達する', '雲が 消える', '霧だけが 出る'], '高い 空の <b>巻雲</b> から 始まり、<b>高層雲</b>、雨を 降らせる <b>乱層雲</b> へと だんだん 低く 厚く なる。'],
        ['寒冷前線で 発達する おもな 雲は?', '積乱雲', ['巻雲', '層雲', '高層雲'], '冷たい 空気が 暖かい 空気を 急に おし上げ、<b>積乱雲</b> が できる。'],
        ['前線を ともなう 低気圧は 日本付近で ふつう どの 方向へ 進む?', '東 (北東)', ['西', '南', '北西'], '偏西風に 流されて <b>東〜北東</b> へ 進む。1日で 約 1000km。'],
      ]);
      const c = cycloneMap({ x: X(130), y: Y(40) });
      return mk(Q[0], mapSVG({ sp: c.sp, fronts: c.fronts, centers: c.centers }), [Q[1]].concat(Q[2]), Q[3], true);
    }
    if (t === 'which') {
      const c = cycloneMap(); const k = pick(['cold', 'warm']);
      const F = { cold: '寒冷前線', warm: '温暖前線' };
      const f = c.fronts.find(z => z.t === k), mid = f.pts[Math.floor(f.pts.length / 2)];
      return mk('★を 通る 前線の 名前は?', mapSVG({ sp: c.sp, fronts: c.fronts, centers: c.centers, marks: [{ x: mid[0], y: mid[1] - 2, star: true }] }), [F[k], F[k === 'cold' ? 'warm' : 'cold'], '停滞前線', '閉塞前線'], '<b>' + F[k] + '</b>。' + (k === 'cold' ? '低気圧の 中心から 南西に のびる 青い ▲の 線。' : '低気圧の 中心から 東〜南東に のびる 赤い 半円の 線。'), true);
    }
    const c = cycloneMap({ stage: 1 });
    return mk('この 低気圧の 中心から のびる 紫色の 前線は? 低気圧は どの 段階?', mapSVG({ sp: c.sp, fronts: c.fronts, centers: c.centers }), ['閉塞前線 ・ もっとも 発達した ころ', '停滞前線 ・ できはじめ', '温暖前線 ・ 弱まって きた', '寒冷前線 ・ できはじめ'], '寒冷前線が 温暖前線に 追いつくと <b>閉塞前線</b>。低気圧は このころ もっとも 発達し、その後 しだいに 弱まる。', true);
  }

  function genSeason() {
    const ids = ['winter', 'summer', 'spring', 'tsuyu', 'typhoon', 'nangan'], id = pick(ids), p = pattern(id);
    const map = mapSVG({ sp: p.sp, fronts: p.fronts, centers: p.centers });
    const NM = { winter: '西高東低 (冬型)', summer: '南高北低 (夏型)', spring: '移動性高気圧 (春·秋)', tsuyu: '梅雨 (停滞前線)', typhoon: '台風', nangan: '南岸低気圧' };
    const t = pick(['name', 'name', 'detail']);
    if (t === 'name') return mk('この 天気図の 気圧配置は?', map, [NM[id]].concat(shuffle(ids.filter(x => x !== id)).slice(0, 3).map(x => NM[x])), '<b>' + NM[id] + '</b>。' + {
      winter: 'シベリア高気圧が 西に、発達した 低気圧が 東に。等圧線が <b>南北に たてじま</b>に なり、冷たい 北西の 季節風。',
      summer: '太平洋高気圧が 日本の 南東を おおう。等圧線の 間隔は 広く、むし暑い 晴れ。',
      spring: '高気圧と 低気圧が 交互に 西から 東へ。天気が <b>周期的に</b> 変わる。',
      tsuyu: 'オホーツク海高気圧と 太平洋高気圧の 間に <b>停滞前線 (梅雨前線)</b>。',
      typhoon: '小さく まるい 等圧線が こみあう。<b>熱帯低気圧</b> が 発達した もので、前線は ない。',
      nangan: '本州の 南岸を 低気圧が 東へ 進む。冬から 春には <b>太平洋側に 雪</b>を 降らせる ことが ある。',
    }[id]);
    const D = {
      winter: [['この 気圧配置の とき、日本海側の 天気は?', '雪', ['晴れて 乾燥', '快晴', '霧'], '北西の 季節風が 日本海で 水蒸気を 補給し、山に ぶつかって 雲が でき <b>日本海側は 雪</b>。'], ['この 気圧配置の とき、太平洋側の 天気は?', '晴れて 乾燥', ['大雪', '梅雨', '台風'], '山を こえた 風は 乾いて ふき下りる → <b>太平洋側は 晴れて 乾燥</b> (からっ風)。'], ['この 天気図で 日本付近に 吹く 風は?', '北西の 季節風', ['南東の 季節風', '南西の 風', 'ほぼ 無風'], '等圧線が 南北に こみあい、<b>強い 北西の 季節風</b>。']],
      summer: [['この 気圧配置で 夏に 多い 天気は?', 'むし暑い 晴れ、夕立', ['大雪', '冷たい 雨が 続く', '北西の 強風'], '太平洋高気圧に おおわれ <b>むし暑い 晴れ</b>。午後は 積乱雲が 発達し <b>夕立</b>。'], ['夏に 日本付近に 吹く 季節風は?', '南東の 季節風', ['北西の 季節風', '北東の 風', '偏東風だけ'], '海から 陸へ <b>南東の 季節風</b>。']],
      spring: [['この 気圧配置の ころの 天気の 特徴は?', '晴れと 雨が 周期的に 変わる', ['毎日 雪', '晴れが 1か月 続く', 'ずっと 雨'], '移動性高気圧と 低気圧が 交互に 通り、<b>天気が 3〜4日 ごとに 変わる</b>。'], ['この 低気圧が 1日 たつと だいたい どこへ 動く?', '東へ 約1000km', ['西へ 約1000km', '南へ 約100km', '動かない'], '偏西風で <b>東へ 約1000km/日</b>。']],
      tsuyu: [['この 前線の 名前は?', '梅雨前線 (停滞前線)', ['寒冷前線', '温暖前線', '閉塞前線'], '<b>停滞前線</b>。初夏は 梅雨前線、秋は 秋雨前線と よばれる。'], ['前線の 北側に ある 冷たく しめった 高気圧は?', 'オホーツク海高気圧', ['太平洋高気圧', 'シベリア高気圧', 'チベット高気圧'], '北の <b>オホーツク海高気圧</b> と 南の 太平洋高気圧が おしあう。']],
      typhoon: [['台風の 進行方向に 向かって 風が より 強いのは?', '右側', ['左側', '後ろ側', 'どちらも 同じ'], '台風の 風と 台風を 動かす 風が 重なる <b>右側</b>が 危険半円。'], ['台風の 中心付近で 風が 弱く 晴れ間も 見える ところを 何と いう?', '台風の 目', ['眼の壁', '暖域', '前線'], '中心の <b>台風の 目</b> は 下降気流で 雲が 少ない。']],
      nangan: [['南岸低気圧が 通る とき、東京で 雪に なりやすい 条件は?', '北から 冷たい 空気が 流れこむ', ['南風が 強い', '気温が 20度 以上', '高気圧が 南に ある'], '低気圧の 北側に <b>冷たい 空気</b> が あると、雨ではなく 雪に。予報が とても むずかしい。'], ['この 低気圧は どの 方向へ 進む ことが 多い?', '本州の 南岸を 東〜北東へ', ['日本海を 北西へ', '西へ もどる', '南へ'], '<b>本州の 南岸に そって 東〜北東</b> へ。']],
    }[id];
    const Q = pick(D);
    return mk(Q[0], map, [Q[1]].concat(Q[2]), Q[3]);
  }

  function genFcst() {
    // 今日 → あす: 低気圧は 東北東へ 約 10〜12度 進む
    for (let tries = 0; tries < 30; tries++) {
      const x0 = rnd(X(114), X(124)), y0 = rnd(Y(42), Y(37));
      const dx = rnd(105, 125), dy = -rnd(10, 25);
      const a = -rnd(18, 24);
      const mkSp = (x, y) => ({ base: 1012, c: [{ x: x, y: y, a: a, s: 55, t: 'L' }, { x: x + 190, y: y + 40, a: 12, s: 80, t: 'H' }, { x: x - 160, y: y + 10, a: 12, s: 70, t: 'H' }] });
      const sp0 = mkSp(x0, y0), sp1 = mkSp(x0 + dx, y0 + dy);
      const SC = 1.35, f0 = cycloneFronts(x0, y0, 0, SC), f1 = cycloneFronts(x0 + dx, y0 + dy, 0, SC);
      // あすの 都市の 位置関係で 天気を きめる
      const cls = id => {
        const x = cx(id), y = cy(id), lx = x0 + dx, ly = y0 + dy, rx = (x - lx) / SC, ry = (y - ly) / SC;
        if (Math.hypot(rx, ry) < 18) return 'ame';
        const warmY = ry - rx * 0.45;           // 温暖前線より 北なら 負
        const coldX = rx + ry * 0.62;            // 寒冷前線より 西なら 負
        if (rx > -4 && rx < 95 && warmY < -4 && warmY > -55) return 'ame';      // 温暖前線の 前方
        if (ry > 0 && coldX > 6 && warmY > 4 && rx < 90) return 'kumori';    // 暖域
        if (ry > 0 && coldX < -2 && coldX > -24) return 'ame';                // 寒冷前線の すぐ 後ろ
        if (ry > -10 && coldX < -40) return 'hare';                          // 寒冷前線が 通過して 高気圧へ
        return null;
      };
      const ids = shuffle(['fukuoka', 'osaka', 'tokyo', 'sendai', 'sapporo', 'niigata', 'kagoshima']);
      const id = ids.find(i => cls(i)); if (!id) continue;
      const w = cls(id);
      const today = mapSVG({ sp: sp0, fronts: f0, centers: centersOf(sp0), view: [0, 30, WXMAP.W, 380] });
      const tom = mapSVG({ sp: sp1, fronts: f1, centers: centersOf(sp1), marks: [{ x: cx(id), y: cy(id), star: true }], view: [0, 30, WXMAP.W, 380] });
      const map = '<div class="wl-two"><figure>' + today + '<figcaption>きょう 9時</figcaption></figure><figure>' + tom + '<figcaption>あす 9時 (予想図) ★=' + esc(CITY[id][0]) + '</figcaption></figure></div>';
      const NM = { ame: '雨', kumori: 'くもり (南風で 暖かい)', hare: '晴れ (北西の 風で 気温が 下がる)' };
      const why = { ame: '★は あす、前線の 雨の 範囲 (温暖前線の 前方 か 寒冷前線の すぐ 後ろ・低気圧の 中心付近) に 入る。', kumori: '★は あす、温暖前線と 寒冷前線に はさまれた <b>暖域</b>。南よりの 風で 暖かく、雲が 多い。', hare: '★は あす、寒冷前線が 通りすぎて 西から 高気圧が 近づく。<b>北西の 風</b> に 変わり 晴れる。' }[w];
      return mk('きょうの 天気図と あすの 予想図を くらべて、<b>' + esc(CITY[id][0]) + '</b> の あすの 天気を 予報しよう。', map, [NM[w]].concat(Object.keys(NM).filter(k => k !== w).map(k => NM[k])).concat(['雪 (強い 寒気)']), '<b>' + NM[w] + '</b>。' + why + '<br>低気圧は 偏西風に のって 1日に 約 1000km 東北東へ 進む。', true);
    }
    return genFront();
  }

  // ---------- 実技 記述 (空欄を 順に うめる) ----------
  const DESC = [
    { t: '寒冷前線の 通過', s: '〔寒冷前線〕の 通過に ともない、気温が 〔下がり〕、風向が 〔南〕よりから 〔北西〕よりに 変わる。', o: [['寒冷前線', '温暖前線', '停滞前線'], ['下がり', '上がり', '変わらず'], ['南', '北', '西'], ['北西', '南東', '南西']] },
    { t: '温暖前線の 通過', s: '〔温暖前線〕が 通過すると 雨が 〔やみ〕、気温が 〔上がる〕。風向は 東よりから 〔南〕よりに 変わる。', o: [['温暖前線', '寒冷前線', '閉塞前線'], ['やみ', '強まり', '雪に 変わり'], ['上がる', '下がる', '0度に なる'], ['南', '北', '北西']] },
    { t: '冬型の 気圧配置', s: '〔西高東低〕の 気圧配置で 等圧線が 〔南北〕に のび、〔北西〕の 季節風が 強い。〔日本海〕側では 雪、太平洋側では 晴れて 乾燥する。', o: [['西高東低', '南高北低', '北高南低'], ['南北', '東西', 'うずまき状'], ['北西', '南東', '南西'], ['日本海', '太平洋', 'オホーツク海']] },
    { t: '梅雨前線', s: '北の 〔オホーツク海〕高気圧と 南の 〔太平洋〕高気圧の 間に 〔停滞〕前線が のび、前線付近で 雨が 続く。', o: [['オホーツク海', 'シベリア', 'チベット'], ['太平洋', '移動性', 'オホーツク海'], ['停滞', '寒冷', '温暖']] },
    { t: '台風の 風', s: '台風の 中心に 向かって 風が 〔反時計〕回りに 吹きこむ。進行方向の 〔右〕側は 風が 特に 強い 危険半円で ある。', o: [['反時計', '時計'], ['右', '左', '後ろ']] },
    { t: '850hPa 気温と 雪', s: '上空 約1500m (〔850〕hPa) の 気温が 〔−6〕℃ 以下だと、地上で 雪に なる めやすと される。', o: [['850', '500', '300'], ['−6', '+6', '−30']] },
    { t: '500hPa の 寒気', s: '上空 約5500m (〔500〕hPa) に 〔−30〕℃ 以下の 強い 寒気が 入ると、大気の 状態が 〔不安定〕に なり、大雪や 雷の おそれが ある。', o: [['500', '850', '1000'], ['−30', '−6', '0'], ['不安定', '安定', '乾燥']] },
    { t: '湿数', s: '気温と 露点温度の 差を 〔湿数〕と いい、〔3〕℃ 以下の 領域は 湿って いて 雲が 多い。', o: [['湿数', '気温減率', '温度風'], ['3', '10', '30']] },
    { t: 'トラフ', s: '上空の 偏西風の 谷 (〔トラフ〕) の 〔東〕側では 上昇気流が 起きやすく、地上の 低気圧が 発達しやすい。', o: [['トラフ', 'リッジ', 'ジェット'], ['東', '西', '真下']] },
    { t: 'フェーン現象', s: '湿った 風が 山を こえて 〔風下〕側に ふき下りると、気温が 〔上がり〕、空気が 〔乾燥〕する。これを フェーン現象と いう。', o: [['風下', '風上', '山頂'], ['上がり', '下がり', '変わらず'], ['乾燥', '湿潤', '凍結']] },
    { t: '海陸風', s: '晴れた 日の 昼は 陸が 早く 温まるので 〔海〕から 陸へ 海風が 吹き、夜は 〔陸〕から 海へ 陸風が 吹く。', o: [['海', '陸', '山'], ['陸', '海', '空']] },
    { t: '放射冷却', s: '風が 弱く 〔晴れた〕 夜は 地面の 熱が 宇宙へ にげる 〔放射冷却〕で 朝の 気温が 下がり、〔霜〕や 霧が 発生しやすい。', o: [['晴れた', 'くもった', '雨の'], ['放射冷却', 'フェーン現象', '逆転層の 消滅'], ['霜', '雹', '雷']] },
    { t: '低気圧の 発達', s: '低気圧は 〔寒冷〕前線が 温暖前線に 追いついて 〔閉塞〕前線が できる ころ もっとも 発達し、中心気圧は 〔低く〕 なる。', o: [['寒冷', '温暖', '停滞'], ['閉塞', '停滞', '寒冷'], ['低く', '高く']] },
    { t: '等圧線と 風', s: '等圧線の 間隔が 〔せまい〕 ほど 気圧傾度力が 大きく、風が 〔強い〕。地上では 摩擦の ため 等圧線を ななめに 横切り 〔低気圧〕側へ 吹きこむ。', o: [['せまい', '広い'], ['強い', '弱い'], ['低気圧', '高気圧']] },
    { t: '寒冷前線の 雲', s: '寒冷前線の 近くでは 〔積乱雲〕が 発達し、〔せまい〕 範囲に 〔短い〕 時間 強い 雨が 降る。', o: [['積乱雲', '巻雲', '層雲'], ['せまい', '広い'], ['短い', '長い']] },
    { t: '温暖前線の 雲', s: '温暖前線の 前方では 〔乱層雲〕が 広がり、〔広い〕 範囲に 〔長い〕 時間 おだやかな 雨が 降る。', o: [['乱層雲', '積乱雲', '巻積雲'], ['広い', 'せまい'], ['長い', '短い']] },
    { t: '高気圧の 空気', s: '高気圧の 中心付近では 〔下降〕気流が あり、雲が 〔できにくい〕。北半球の 地上では 〔時計〕回りに 風が ふき出す。', o: [['下降', '上昇'], ['できにくい', 'できやすい'], ['時計', '反時計']] },
    { t: '低気圧の 空気', s: '低気圧の 中心付近では 〔上昇〕気流が あり、雲が 〔できやすい〕。北半球の 地上では 〔反時計〕回りに 風が ふきこむ。', o: [['上昇', '下降'], ['できやすい', 'できにくい'], ['反時計', '時計']] },
    { t: '夏型の 気圧配置', s: '夏は 〔太平洋〕高気圧に おおわれ、〔南高北低〕の 気圧配置に なり、〔南東〕の 季節風で むし暑い 日が 続く。', o: [['太平洋', 'シベリア', 'オホーツク海'], ['南高北低', '西高東低', '東高西低'], ['南東', '北西', '北東']] },
    { t: '春と 秋の 天気', s: '春や 秋は 〔移動性〕高気圧と 低気圧が 交互に 〔西〕から 〔東〕へ 通り、天気が 数日ごとに 変わる。', o: [['移動性', '太平洋', 'シベリア'], ['西', '東', '南'], ['東', '西', '北']] },
    { t: '雲の でき方', s: '空気が 上昇すると、まわりの 気圧が 〔低い〕ので 〔ふくらみ〕、温度が 下がる。〔露点〕より 低く なると 水滴が できて 雲に なる。', o: [['低い', '高い'], ['ふくらみ', 'ちぢみ'], ['露点', '沸点', '融点']] },
    { t: '気温と 湿度', s: '気温が 上がると 飽和水蒸気量は 〔大きく〕 なる。空気中の 水蒸気の 量が 同じなら、湿度は 〔低く〕 なる。', o: [['大きく', '小さく'], ['低く', '高く']] },
    { t: '線状降水帯', s: '発達した 〔積乱雲〕が 次々に 発生して 〔列〕に なり、〔同じ〕 場所に 強い 雨が 何時間も 続く。', o: [['積乱雲', '巻雲', '層雲'], ['列', '輪', '点'], ['同じ', 'ちがう']] },
    { t: '台風の 発生', s: '台風は 海水の 温度が 高い 〔熱帯〕の 海で 生まれる。中心付近の 最大風速が およそ 〔17〕m/s 以上に なった 熱帯低気圧を 台風と いう。', o: [['熱帯', '寒帯', '温帯'], ['17', '5', '50']] },
    { t: '偏西風', s: '日本の 上空では 〔西〕から 〔東〕へ 偏西風が 吹く。その 中で 特に 強い 流れを 〔ジェット気流〕と いう。', o: [['西', '東', '北'], ['東', '西', '南'], ['ジェット気流', '海風', '貿易風']] },
    { t: '気圧と 高さ', s: '1気圧は 約 〔1013〕hPa。高い ところほど、上に ある 空気が 少ないので 気圧は 〔低く〕 なる。', o: [['1013', '850', '500'], ['低く', '高く']] },
  ];
  function genDesc() {
    const d = Fresh.pick('wl:desc', DESC, x => x.t), blanks = d.s.match(/〔[^〕]+〕/g).map(x => x.slice(1, -1));
    return { desc: true, title: d.t, s: d.s, blanks: blanks, opts: d.o.map(o => shuffle(o)), step: 0, miss: 0 };
  }

  // ---------- 高層天気図 ----------
  // 500hPa 高度 Z = 南ほど 高い 基本場 + 偏西風の 波 (トラフ・リッジ)。トラフ = 波の 谷 (高度が 低い 側へ 張り出す)
  function upperField() {
    const lam = rnd(230, 290), ph = rnd(0, lam), A = rnd(80, 120), yc = rnd(170, 230);
    const env = y => Math.exp(-Math.pow((y - yc) / 170, 2));
    const Z = (x, y) => 5300 + y / 450 * 600 + A * Math.sin(2 * Math.PI * (x - ph) / lam) * env(y);
    const T5 = (x, y) => -46 + y / 450 * 38 + 7 * Math.sin(2 * Math.PI * (x - ph - lam * 0.05) / lam) * env(y);
    const T8 = (x, y) => -22 + y / 450 * 40 + 6 * Math.sin(2 * Math.PI * (x - ph - lam * 0.05) / lam) * env(y);
    const axes = (off) => { const r = []; for (let k = -1; k < 4; k++) { const xa = ph + lam * off + k * lam; if (xa > 20 && xa < WXMAP.W - 20) r.push(xa); } return r; };
    return { Z: Z, T5: T5, T8: T8, tr: axes(0.75), rd: axes(0.25), yc: yc, lam: lam };
  }
  const axisPts = (xa, yc) => [[xa + 18, yc - 120], [xa + 6, yc - 50], [xa, yc], [xa + 6, yc + 50], [xa + 18, yc + 110]];
  function genUpper() {
    const t = pick(['trough', 'east', 'cold', 'snow']);
    for (let tries = 0; tries < 120; tries++) {
      const u = upperField();
      const z500 = { f: u.Z }, t500 = { f: u.T5 }, t850 = { f: u.T8 };
      if (t === 'trough') {
        const xt = u.tr.find(x => x > 80 && x < WXMAP.W - 80), xr = u.rd.find(x => x > 60 && x < WXMAP.W - 60); if (xt == null || xr == null) continue;
        const cand = [{ x: xt, y: u.yc, k: 't' }, { x: xr, y: u.yc, k: 'r' }, { x: (xt + xr) / 2, y: u.yc - 80, k: 'o' }, { x: (xt + xr) / 2, y: u.yc + 90, k: 'o' }];
        if (cand.some(c => c.y < 30 || c.y > WXMAP.H - 30 || c.x < 30 || c.x > WXMAP.W - 30)) continue;
        const L = ['A', 'B', 'C', 'D'], sh = shuffle(cand); sh.forEach((c, i) => c.label = L[i]);
        const ans = sh.find(c => c.k === 't').label;
        return mk('500hPa 天気図。等高度線 (60mごと) が 南へ 大きく たれさがった 「<b>トラフ (気圧の 谷)</b>」は A〜D の どこ?', mapSVG({ sp: z500, step: 60, bold: 300, lab: 120, marks: sh }), [ans].concat(L.filter(x => x !== ans)), '<b>' + ans + '</b>。等高度線が <b>南 (高度の 高い 側) へ U字に 張り出す</b> ところが トラフ。北へ もり上がる ところは <b>リッジ (気圧の 尾根)</b>。', true);
      }
      if (t === 'east') {
        const tr = u.tr.filter(x => x > 60 && x < WXMAP.W - 60).map(x => ({ pts: axisPts(x, u.yc) }));
        if (!tr.length) continue;
        return mk('500hPa の トラフ (紫の 破線) に 対して、地上の 低気圧が 発達しやすいのは どちら側?', mapSVG({ sp: z500, step: 60, bold: 300, lab: 120, troughs: tr }), ['トラフの 東側 (前面)', 'トラフの 西側 (後面)', 'トラフの 真下だけ', 'リッジの 西側'], '<b>トラフの 東側 (前面)</b> では 上空で 空気が 発散し 上昇気流が 強まる。地上の 低気圧は トラフの 前面で 発達しやすい。', true);
      }
      if (t === 'cold') {
        const pts = [];
        for (let k = 0; k < 300 && pts.length < 4; k++) { const x = rnd(50, WXMAP.W - 50), y = rnd(50, WXMAP.H - 50); if (pts.every(q => Math.hypot(q.x - x, q.y - y) > 70)) pts.push({ x: x, y: y, T: u.T5(x, y) }); }
        if (pts.length < 4) continue;
        const cold = pts.filter(q => q.T <= -31), warm = pts.filter(q => q.T >= -27);
        if (cold.length !== 1 || warm.length !== 3) continue;
        const L = ['A', 'B', 'C', 'D']; pts.forEach((q, i) => q.label = L[i]);
        const ans = cold[0].label;
        return mk('500hPa の 等温線 (赤い 破線、太い 青線が −30℃)。<b>−30℃ 以下の 強い 寒気</b> が 入って いるのは?', mapSVG({ sp: z500, step: 60, bold: 300, lab: 300, sp2: t500, step2: 3, hl2: -30, marks: pts }), [ans].concat(L.filter(x => x !== ans)), '<b>' + ans + '</b>。上空 約5500mが −30℃ 以下だと 地上との 温度差が 大きく <b>大気が 不安定</b> に → 冬は 大雪、夏は 雷雨の おそれ。', true);
      }
      if (t === 'snow') {
        const ids = shuffle(['sapporo', 'sendai', 'niigata', 'kanazawa', 'tokyo', 'osaka', 'hiroshima', 'fukuoka', 'kagoshima']);
        const sn = ids.filter(i => u.T8(cx(i), cy(i)) <= -8), wm = ids.filter(i => u.T8(cx(i), cy(i)) >= -2);
        if (!sn.length || wm.length < 3) continue;
        const ch = [sn[0]].concat(wm.slice(0, 3)), ans = CITY[sn[0]][0];
        return mk('850hPa (上空 約1500m) の 等温線。<b>太い 青線が −6℃</b>。地上で <b>雪</b> に なる 可能性が いちばん 高い 都市は?', mapSVG({ sp: { f: u.Z }, noIso: true, sp2: t850, step2: 3, hl2: -6, dots: ch.map(i => ({ x: cx(i), y: cy(i), name: CITY[i][0] })) }), [ans].concat(wm.slice(0, 3).map(i => CITY[i][0])), '<b>' + ans + '</b>。850hPa で <b>−6℃ 以下</b> (太い 青線より 北側) は、地上で 雨ではなく 雪に なる めやす。', true);
      }
    }
    return genDesc();
  }


  // ---------- 🧮 計算 ドリル (数値を 毎回 変えて 自動生成) ----------
  const SAT = { 0: 4.8, 5: 6.8, 10: 9.4, 15: 12.8, 20: 17.3, 25: 23.0, 30: 30.4 };   // 飽和水蒸気量 g/m³
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const fmt = v => (Math.round(v * 10) / 10).toString();
  function numOpts(ans, deltas, unit) {   // 正解 + 近い 誤答 3つ (重複なし)
    const set = [ans]; shuffle(deltas).forEach(d => { const v = Math.round((ans + d) * 10) / 10; if (set.length < 4 && set.indexOf(v) < 0) set.push(v); });
    let k = 1; while (set.length < 4) { const v = ans + k * (deltas[0] || 1) * 2; if (set.indexOf(v) < 0) set.push(v); k++; }
    return set.map(v => fmt(v) + unit);
  }
  const satTable = ts => '<table class="wl-ctab"><tr><th>気温 (℃)</th>' + ts.map(t => '<td>' + t + '</td>').join('') + '</tr><tr><th>飽和水蒸気量 (g/m³)</th>' + ts.map(t => '<td>' + SAT[t] + '</td>').join('') + '</tr></table>';
  function genCalc() {
    const t = pick(['dry', 'dry2', 'foehn', 'lcl', 'rh', 'dew', 'pres', 'kt', 'env', 'utc', 'rain', 'shitsu', 'typh', 'geo']);
    if (t === 'dry') { const T = ri(15, 32), h = ri(5, 25) * 100, a = T - h / 100;
      return mk('地上で ' + T + '℃の 乾いた 空気を ' + h + 'm 持ち上げると、気温は 何℃に なる?<br><small>(乾燥断熱減率は 1℃/100m と する)</small>', null, numOpts(a, [5, -5, h / 200, 2, -2, h / 100], '℃'), '<b>' + T + ' − ' + h + '÷100 = ' + a + '℃</b><br>乾いた 空気は 100m 上がるごとに 約1℃ 下がる。'); }
    if (t === 'dry2') { const T = ri(-10, 5), h = ri(5, 20) * 100, a = T + h / 100;
      return mk('高さ ' + h + 'm で ' + T + '℃の 乾いた 空気が 地上まで 下りて くると、何℃に なる?<br><small>(乾燥断熱減率 1℃/100m)</small>', null, numOpts(a, [-h / 50, -5, 5, h / 200, -h / 200], '℃'), '<b>' + T + ' + ' + h + '÷100 = ' + a + '℃</b><br>下降する 空気は 圧縮されて 暖まる (断熱圧縮)。'); }
    if (t === 'foehn') { const T = ri(15, 25), Z = ri(3, 10) * 100, H = Z + ri(4, 20) * 100, a = T + (H - Z) * 0.005;
      return mk('気温 ' + T + '℃の 空気が 山を 越える。風上側では 高さ ' + Z + 'm で 雲が でき、山頂 (' + H + 'm) まで 雨を 降らせた。山を 越えた 空気が 風下の 地上 (高さ 0m) に 下りた ときの 気温は?<br><small>(乾燥断熱減率 1℃/100m、湿潤断熱減率 0.5℃/100m)</small>', null, numOpts(a, [-(H - Z) * 0.005, (H - Z) * 0.005, 2, -2, 1, 5], '℃'),
        '<b>雲底 ' + Z + 'm: ' + T + '−' + Z / 100 + ' = ' + fmt(T - Z / 100) + '℃ → 山頂: ' + fmt(T - Z / 100) + '−' + fmt((H - Z) * 0.005) + ' = ' + fmt(T - Z / 100 - (H - Z) * 0.005) + '℃ → 風下: +' + H / 100 + ' = ' + fmt(a) + '℃</b><br>雲の 中では 潜熱が 出て 下がり方が 小さい。下りる ときは 乾燥断熱で 暖まるので、風上より ' + fmt(a - T) + '℃ 高く なる (フェーン現象)。'); }
    if (t === 'lcl') { const T = ri(18, 32), d = ri(2, 12), Td = T - d, a = d * 125;
      return mk('地上の 気温 ' + T + '℃、露点温度 ' + Td + '℃の 空気を 持ち上げると、およそ 何m で 雲が でき始める?<br><small>(気温と 露点の 差 1℃ あたり 約125m)</small>', null, numOpts(a, [-125, 125, -250, 250, d * 25], 'm'), '<b>(' + T + ' − ' + Td + ') × 125 = ' + a + 'm</b><br>上昇すると 気温は 約1℃/100m、露点は 約0.2℃/100m 下がり、その 差は 100m で 0.8℃ 縮む → 1℃の 差が 縮むのに 約125m。'); }
    if (t === 'rh') { const T = pick([10, 15, 20, 25, 30]), pct = pick([40, 50, 60, 70, 80]), v = Math.round(SAT[T] * pct / 10) / 10, a = Math.round(v / SAT[T] * 100);
      return mk('気温 ' + T + '℃の 空気 1m³ に 水蒸気が ' + v + 'g ふくまれて いる。相対湿度は 約何%?' + satTable([10, 15, 20, 25, 30]), null, numOpts(a, [10, -10, 20, -20, 5], '%'), '<b>' + v + ' ÷ ' + SAT[T] + ' × 100 ≒ ' + a + '%</b><br>相対湿度 = 実際の 水蒸気量 ÷ 飽和水蒸気量 × 100。', true); }
    if (t === 'dew') { const Td = pick([5, 10, 15, 20]), T = Td + pick([5, 10]), v = SAT[Td];
      return mk('気温 ' + T + '℃の 空気 1m³ に 水蒸気が ' + v + 'g ふくまれて いる。この 空気の 露点温度は?' + satTable([0, 5, 10, 15, 20, 25, 30]), null, [Td, Td + 5, Td - 5, Td + 10].map(x => x + '℃'), '<b>' + v + 'g/m³ が 飽和に なるのは ' + Td + '℃</b><br>空気を 冷やして いき、ふくんで いる 水蒸気量が 飽和水蒸気量と 等しく なる 温度が 露点。', true); }
    if (t === 'pres') { const P = ri(1000, 1025), h = ri(1, 5) * 100, a = P - h / 10;
      return mk('ふもとの 気圧が ' + P + 'hPa の とき、高さ ' + h + 'm の 山の 上の 気圧は 約何hPa?<br><small>(地上付近では 10m 上がるごとに 約1hPa 下がる)</small>', null, numOpts(a, [h / 10, -h / 10, h / 20, -5, 5], 'hPa'), '<b>' + P + ' − ' + h + '÷10 = ' + a + 'hPa</b><br>だから 山の 上では お菓子の 袋が ふくらむ。'); }
    if (t === 'kt') { const k = ri(2, 14) * 5, a = k / 2;
      return mk('天気図に 「' + k + 'ノット」と 書かれた 風は、約 何m/s?<br><small>(1ノット ≒ 0.5m/s)</small>', null, numOpts(a, [a, -a / 2, 5, -5, k / 4], 'm/s'), '<b>' + k + ' × 0.5 ≒ ' + a + 'm/s</b><br>1ノット = 1時間に 1海里 (1852m) 進む 速さ = 約0.51m/s。'); }
    if (t === 'env') { const T = ri(15, 30), h = ri(1, 6) * 1000, a = Math.round((T - h * 0.0065) * 10) / 10;
      return mk('地上の 気温が ' + T + '℃の とき、高さ ' + h + 'm の 気温は 約何℃?<br><small>(対流圏の 平均の 気温減率 0.65℃/100m)</small>', null, numOpts(a, [h * 0.0035, -h * 0.0035, 5, -5, h / 1000], '℃'), '<b>' + T + ' − ' + h + '÷100 × 0.65 = ' + fmt(a) + '℃</b><br>富士山 (3776m) の 山頂は ふもとより 約25℃ 低い。'); }
    if (t === 'utc') { const u = pick([0, 3, 6, 9, 12, 15, 18, 21]), j = (u + 9) % 24, nx = u + 9 >= 24;
      return mk('天気図に 「' + String(u).padStart(2, '0') + 'UTC」と ある。日本時間では 何時?', null, [j + '時' + (nx ? ' (翌日)' : ''), ((u + 15) % 24) + '時', u + '時', ((u + 3) % 24) + '時'], '<b>' + u + ' + 9 = ' + (u + 9) + (nx ? ' → 翌日の ' + j : '') + '時</b><br>日本時間 (JST) = UTC + 9時間。'); }
    if (t === 'rain') { const mm = pick([10, 20, 30, 50, 80]), m2 = pick([1, 10, 100]), a = mm * m2;
      return mk(m2 + 'm² の 地面に ' + mm + 'mm の 雨が 降った。雨水は 何リットル?<br><small>(1m² に 1mm = 1リットル)</small>', null, numOpts(a, [a * 9, -a / 2, a, a * 99], 'L'), '<b>' + m2 + ' × ' + mm + ' = ' + a + 'L</b><br>1m × 1m × 0.001m = 0.001m³ = 1L。'); }
    if (t === 'shitsu') { const T = ri(-5, 15), d = pick([1, 2, 3, 6, 10, 15]), Td = T - d;
      return mk('850hPa の 気温が ' + T + '℃、露点温度が ' + Td + '℃。湿数は? また 雲が ありそう?', null, [d + '℃ — ' + (d <= 3 ? '湿っていて 雲が ありそう' : '乾いていて 雲は なさそう'), d + '℃ — ' + (d <= 3 ? '乾いていて 雲は なさそう' : '湿っていて 雲が ありそう'), (d + 4) + '℃ — 湿っていて 雲が ありそう', (d * 2) + '℃ — 乾いていて 雲は なさそう'], '<b>湿数 = 気温 − 露点 = ' + T + ' − (' + Td + ') = ' + d + '℃</b><br>湿数 3℃ 以下は 湿った 区域 (雲が ある ことが 多い) の 目安。', true); }
    if (t === 'typh') { const v = pick([15, 20, 25, 30, 40]), hr = pick([6, 12, 24]), a = v * hr;
      return mk('時速 ' + v + 'km で 北へ 進む 台風は、' + hr + '時間後に 約何km 北へ 進む?', null, numOpts(a, [a / 2, -a / 2, v, a], 'km'), '<b>' + v + ' × ' + hr + ' = ' + a + 'km</b><br>東京〜大阪 (約400km) と くらべると 速さの 感覚が つかめる。'); }
    const w = ri(5, 15);
    return mk('等圧線の 間隔が 半分に せまく なると、地衡風の 風速は? (今は ' + w + 'm/s)', null, [(w * 2) + 'm/s (2倍)', Math.round(w / 2 * 10) / 10 + 'm/s (半分)', w + 'm/s (変わらない)', (w * 4) + 'm/s (4倍)'], '<b>' + w * 2 + 'm/s</b><br>地衡風の 風速は 気圧傾度 (等圧線の 混み具合) に 比例する。間隔が 半分 → 傾度 2倍 → 風速 2倍。', true);
  }
  const GEN = { calc: genCalc, sym: genSym, iso: genIso, front: genFront, season: genSeason, fcst: genFcst, upper: genUpper, desc: genDesc };
  // ---------- 学科 一般知識 (data/wx-gakka.js の 問題 バンク) ----------
  function gakkaMenu() {
    const d = data(), G = (typeof WX_GAKKA !== 'undefined') ? WX_GAKKA : { cats: [], q: [] }, gk = d.gk || {};
    const best = k => gk[k] != null ? '<i>最高 ' + gk[k] + ' / 10</i>' : '';
    let h = '<div class="wl-top"><button class="wl-back" id="wlQuit">← もどる</button><b>📘 学科 ドリル</b><span>' + G.q.length + '問</span></div>';
    h += '<div class="wl-card"><p class="wl-gk-intro">気象予報士試験の 学科は 「一般知識」と 「専門知識」の 2つ。分野ごとに 10問ずつ 練習しよう。まずは ランダムで 腕だめし!</p>';
    [['ippan', '一般知識', '大気の しくみ・法律'], ['senmon', '専門知識', '観測・数値予報・解析・防災情報']].forEach(([g, nm, sub]) => {
      const cs = G.cats.filter(c => (c[3] || 'ippan') === g); if (!cs.length) return;
      const n = G.q.filter(q => cs.some(c => c[0] === q[0])).length;
      h += '<h3 class="wl-gk-h">' + nm + ' <small>' + sub + '</small></h3>';
      h += '<button class="wl-gk all" data-c="all-' + g + '"><span>🎲</span><b>' + nm + ' ランダム 10問</b><small>' + n + '問から</small>' + best('all-' + g) + '</button><div class="wl-gks">';
      cs.forEach(([id, ic, cn]) => { const k = G.q.filter(q => q[0] === id).length; h += '<button class="wl-gk" data-c="' + id + '"><span>' + ic + '</span><b>' + cn + '</b><small>' + k + '問</small>' + best(id) + '</button>'; });
      h += '</div>';
    });
    h += '</div>';
    frame(h);
    $('wlQuit').onclick = () => { sfx('click'); home(); };
    $('wlArea').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { sfx('click'); gakkaStart(b.dataset.c); });
  }
  function gakkaStart(cat) {
    const G = WX_GAKKA, grp = c => { const x = G.cats.find(k => k[0] === c); return x ? (x[3] || 'ippan') : 'ippan'; };
    const pool = Fresh.take('wl:gk', G.q.filter(q => cat.indexOf('all-') === 0 ? grp(q[0]) === cat.slice(4) : q[0] === cat), 10, q => q[1]);
    const cn = c => { const x = G.cats.find(k => k[0] === c); return x ? x[1] + ' ' + x[2] : ''; };
    const items = pool.map(q => mk('<small class="wl-gk-cat">' + esc(cn(q[0])) + '</small><br>' + esc(q[1]), null, q.slice(2, 6).map(esc), '<b>' + esc(q[2]) + '</b><br>' + esc(q[6])));
    items.forEach(it => it.txt = true);
    run = { mod: 'gakka', cat: cat, items: items, i: 0, ok: 0 }; ask();
  }
  function start(mod) { const items = [], key = x => x.desc ? x.title : x.q + (x.map || '') + x.opts.slice().sort().join(); for (let i = 0; i < 10; i++) items.push(Fresh.gen(GEN[mod], key)); run = { mod: mod, items: items, i: 0, ok: 0 }; ask(); }
  function head() { const m = MODS.find(x => x.id === run.mod); return '<div class="wl-top"><button class="wl-back" id="wlQuit">✕ やめる</button><b>' + m.icon + ' ' + m.name + '</b><span>' + (run.i + 1) + ' / ' + run.items.length + '</span></div><div class="wl-bar"><i style="width:' + Math.round(run.i / run.items.length * 100) + '%"></i></div>'; }
  function ask() {
    const it = run.items[run.i]; if (!it) return result();
    if (it.desc) return askDesc(it);
    let h = head() + '<div class="wl-card"><div class="wl-q">' + it.q + '</div>' + (it.map ? '<div class="wl-mapbox' + (it.wide ? ' wide' : '') + '">' + it.map + '</div>' : '');
    h += '<div class="wl-opts' + (it.txt ? ' txt' : '') + '">'; it.opts.forEach((o, j) => { h += '<button class="wl-opt" data-j="' + j + '">' + o + '</button>'; }); h += '</div><div id="wlFb"></div></div>';
    frame(h);
    $('wlQuit').onclick = () => { sfx('click'); home(); };
    $('wlArea').querySelectorAll('.wl-opt').forEach(b => b.onclick = () => answer(+b.dataset.j));
  }
  function answer(j) {
    const it = run.items[run.i]; if (it.done) return; it.done = true;
    const ok = j === it.ans; if (ok) run.ok++;
    $('wlArea').querySelectorAll('.wl-opt').forEach((b, x) => { b.disabled = true; if (x === it.ans) b.classList.add('ok'); else if (x === j) b.classList.add('ng'); });
    sfx(ok ? 'correct' : 'wrong');
    fb(ok, it.exp);
  }
  function fb(ok, exp) {
    $('wlFb').innerHTML = '<div class="wl-fb ' + (ok ? 'ok' : 'ng') + '"><b>' + (ok ? '⭕ 正解!' : '❌ ざんねん') + '</b><div>' + exp + '</div><button class="wl-next" id="wlNext">' + (run.i + 1 < run.items.length ? '次へ →' : '結果を 見る') + '</button></div>';
    $('wlNext').onclick = () => { sfx('click'); run.i++; ask(); };
    const n = $('wlNext'); if (n.scrollIntoView) n.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function askDesc(it) {
    const parts = it.s.split(/〔[^〕]+〕/);
    let sent = '';
    parts.forEach((p, k) => { sent += esc(p); if (k < it.blanks.length) sent += k < it.step ? '<span class="wl-fill ok">' + esc(it.blanks[k]) + '</span>' : k === it.step ? '<span class="wl-fill cur">？</span>' : '<span class="wl-fill">　　</span>'; });
    let h = head() + '<div class="wl-card"><div class="wl-q">📝 <b>' + esc(it.title) + '</b> — 空らんに 入る ことばを 順に えらんで 文を 完成させよう。</div><div class="wl-desc">' + sent + '</div>';
    if (it.step < it.blanks.length) { h += '<div class="wl-opts">'; it.opts[it.step].forEach(o => { h += '<button class="wl-opt" data-v="' + esc(o) + '">' + esc(o) + '</button>'; }); h += '</div>'; }
    h += '<div id="wlFb"></div></div>';
    frame(h);
    $('wlQuit').onclick = () => { sfx('click'); home(); };
    $('wlArea').querySelectorAll('.wl-opt').forEach(b => b.onclick = () => {
      if (b.dataset.v === it.blanks[it.step]) { sfx('click'); it.step++; if (it.step >= it.blanks.length) { const ok = it.miss === 0; if (ok) run.ok++; sfx(ok ? 'correct' : 'wrong'); askDesc(it); fb(ok, ok ? '完ぺきな 解答文! 予報士試験の 記述でも この 言い方が 使える。' : 'まちがえた 空らんが ' + it.miss + 'こ あった。完成した 文を もう一度 読んで おこう。'); } else askDesc(it); }
      else { it.miss++; b.disabled = true; b.classList.add('ng'); sfx('wrong'); }
    });
  }
  function result() {
    const d = data(), n = run.items.length;
    d.best[run.mod] = Math.max(d.best[run.mod] || 0, run.ok); d.plays = (d.plays || 0) + 1;
    if (run.mod === 'gakka') { d.gk = d.gk || {}; d.gk[run.cat] = Math.max(d.gk[run.cat] || 0, run.ok); }
    save();
    const m = MODS.find(x => x.id === run.mod);
    const msg = run.ok === n ? '💮 完ぺき! 予報士の たまご 認定!' : run.ok >= 8 ? '🌤 すばらしい! 天気図が 読めて きた。' : run.ok >= 5 ? '⛅ いい 調子。解説を 読んで もう一度!' : '🌧 ここから レベルアップ!';
    frame('<div class="wl-top"><b>' + m.icon + ' ' + m.name + '</b></div><div class="wl-card wl-res"><div class="wl-score"><b>' + run.ok + '</b><span>/ ' + n + '</span></div><p>' + msg + '</p><div class="wl-rbtns"><button class="wl-go" id="wlAgain">もう一度</button><button class="wl-back2" id="wlHome">メニューへ</button></div></div>');
    $('wlAgain').onclick = () => { sfx('click'); run.mod === 'gakka' ? gakkaStart(run.cat) : start(run.mod); };
    $('wlHome').onclick = () => { sfx('click'); run.mod === 'gakka' ? gakkaMenu() : home(); };
  }

  // ---------- きょうの 本物の 天気図 (Open-Meteo の 海面気圧 予報値から 作図) ----------
  // 東経105〜160・北緯20〜55 を 2.5度ごと (23×15 = 345地点) の 海面気圧を 取得 → 双一次補間 → 等圧線。高・低は 格子の 極値。
  // 地点の 天気記号と 風は 主要 8都市の 天気コード・風向・風速。データは 3時間 キャッシュ (端末の localStorage)。
  const LG = { lon0: 105, lon1: 160, lat0: 20, lat1: 55, d: 2.5 };
  const LIVE_CITIES = ['sapporo', 'sendai', 'niigata', 'tokyo', 'osaka', 'fukuoka', 'kagoshima', 'naha'];
  const OM = 'https://api.open-meteo.com/v1/forecast';
  let liveD = null, liveT = 'today';
  function liveGrid() { const lons = [], lats = []; for (let la = LG.lat0; la <= LG.lat1 + 1e-6; la += LG.d) for (let lo = LG.lon0; lo <= LG.lon1 + 1e-6; lo += LG.d) { lons.push(lo); lats.push(la); } return { lons: lons, lats: lats, nx: Math.round((LG.lon1 - LG.lon0) / LG.d) + 1, ny: Math.round((LG.lat1 - LG.lat0) / LG.d) + 1 }; }
  async function omJSON(params) { const q = Object.keys(params).map(k => k + '=' + encodeURIComponent(params[k])).join('&'); const r = await fetch(OM + '?' + q); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }
  async function liveFetch() {
    const key = 'haru-wxlab-live', now = Date.now();
    try { const c = JSON.parse(localStorage.getItem(key) || 'null'); if (c && now - c.at < 3 * 3600e3 && c.p && c.p.length) return c; } catch (e) {}
    const g = liveGrid(), chunk = 105, P = [];
    for (let i = 0; i < g.lons.length; i += chunk) {
      const j = await omJSON({ latitude: g.lats.slice(i, i + chunk).map(v => v.toFixed(2)).join(','), longitude: g.lons.slice(i, i + chunk).map(v => v.toFixed(2)).join(','), hourly: 'pressure_msl', forecast_days: 2, timezone: 'Asia/Tokyo', cell_selection: 'nearest' });
      (Array.isArray(j) ? j : [j]).forEach(o => P.push(o.hourly.pressure_msl));
    }
    const cs = await omJSON({ latitude: LIVE_CITIES.map(i => CITY[i][2]).join(','), longitude: LIVE_CITIES.map(i => CITY[i][1]).join(','), hourly: 'weather_code,wind_speed_10m,wind_direction_10m,temperature_2m', wind_speed_unit: 'ms', forecast_days: 2, timezone: 'Asia/Tokyo' });
    const C = (Array.isArray(cs) ? cs : [cs]).map(o => o.hourly);
    const t0 = (Array.isArray(cs) ? cs[0] : cs).hourly.time;
    const d = { at: now, p: P, c: C, time: t0 };
    try { localStorage.setItem(key, JSON.stringify(d)); } catch (e) {}
    return d;
  }
  function liveIdx(d, which) { if (which === 'today') return 9; if (which === 'tomorrow') return 33; const h = new Date(Date.now() + 9 * 3600e3).getUTCHours(); return Math.min(47, h); }
  function liveField(d, idx) {
    const g = liveGrid(), V = d.p.map(a => a[idx]);
    const at = (i, j) => V[j * g.nx + i];
    const f = (x, y) => {
      const lon = x / (S * WXMAP.K) + WXMAP.L0, lat = WXMAP.T0 - y / S;
      let fi = (lon - LG.lon0) / LG.d, fj = (lat - LG.lat0) / LG.d;
      fi = Math.max(0, Math.min(g.nx - 1.001, fi)); fj = Math.max(0, Math.min(g.ny - 1.001, fj));
      const i = Math.floor(fi), j = Math.floor(fj), u = fi - i, v = fj - j;
      return at(i, j) * (1 - u) * (1 - v) + at(i + 1, j) * u * (1 - v) + at(i, j + 1) * (1 - u) * v + at(i + 1, j + 1) * u * v;
    };
    // 高・低: 5×5 近傍で 極値、周りとの 差 2hPa 以上
    const cen = [];
    for (let j = 1; j < g.ny - 1; j++) for (let i = 1; i < g.nx - 1; i++) {
      const p = at(i, j); let mx = true, mn = true, sum = 0, n = 0;
      for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
        const ii = i + a, jj = j + b; if ((!a && !b) || ii < 0 || jj < 0 || ii >= g.nx || jj >= g.ny) continue;
        const q = at(ii, jj); if (q >= p) mx = false; if (q <= p) mn = false; sum += q; n++;
      }
      const dm = p - sum / n;
      if ((mx && (dm >= 1.5 || p >= 1024)) || (mn && (-dm >= 1.5 || p <= 1000))) cen.push({ x: Math.round(X(LG.lon0 + i * LG.d)), y: Math.round(Y(LG.lat0 + j * LG.d)), t: mx ? 'H' : 'L' });
    }
    return { sp: { f: f }, centers: cen };
  }
  function wmoSym(c) { if (c === 0) return 'kaisei'; if (c <= 2) return 'hare'; if (c === 3) return 'kumori'; if (c === 45 || c === 48) return 'kiri'; if (c >= 95) return 'kaminari'; if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'yuki'; if (c >= 51) return 'ame'; return 'kumori'; }
  const BEAU = [0.3, 1.6, 3.4, 5.5, 8, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7];
  const beaufort = ms => { let f = 0; while (f < 12 && ms >= BEAU[f]) f++; return f; };
  function liveStations(d, idx) { return LIVE_CITIES.map((id, k) => { const h = d.c[k]; if (!h) return null; const ws = h.wind_speed_10m[idx]; return { x: cx(id), y: cy(id), wx: wmoSym(h.weather_code[idx]), d: Math.round(h.wind_direction_10m[idx] / 45) % 8, f: beaufort(ws), name: CITY[id][0], ws: ws, t: h.temperature_2m[idx], id: id }; }).filter(Boolean); }
  const LIVE_VIEW = () => [Math.round(X(LG.lon0)), Math.round(Y(LG.lat1)), Math.round(X(LG.lon1) - X(LG.lon0)), Math.round(Y(LG.lat0) - Y(LG.lat1))];
  function live() {
    frame('<div class="wl-top"><button class="wl-back" id="wlQuit">← もどる</button><b>📡 きょうの 本物の 天気図</b></div><div class="wl-card"><p class="wl-q">気象データを 読みこみ中…</p></div>');
    $('wlQuit').onclick = () => { sfx('click'); home(); };
    liveFetch().then(d => { liveD = d; drawLive(); }).catch(() => {
      if (!$('wlArea')) return;
      $('wlArea').querySelector('.wl-card').innerHTML = '<p class="wl-q">⚠️ 気象データを 読みこめませんでした。インターネットに つながって いるか 確かめて、もう一度 ためして ね。</p><button class="wl-go" id="wlRetry">もう一度</button>';
      $('wlRetry').onclick = () => { sfx('click'); live(); };
    });
  }
  function drawLive() {
    const d = liveD, idx = liveIdx(d, liveT), fl = liveField(d, idx), st = liveStations(d, idx);
    const tm = (d.time[idx] || '').replace('T', ' ');
    let h = '<div class="wl-top"><button class="wl-back" id="wlQuit">← もどる</button><b>📡 きょうの 本物の 天気図</b></div><div class="wl-card">';
    h += '<div class="wl-tools">' + [['today', 'きょう 9時'], ['now', 'いま'], ['tomorrow', 'あす 9時 (予想)']].map(([k, n]) => '<button data-lt="' + k + '" class="' + (liveT === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div>';
    h += '<div class="wl-mapbox wide">' + mapSVG({ sp: fl.sp, centers: fl.centers, stations: st, view: LIVE_VIEW() }) + '</div>';
    h += '<p class="wl-cap">' + esc(tm) + ' (日本時間) の 海面気圧 · 等圧線 4hPaごと · 前線は 表示して いません</p>';
    // 本物の データで 読み取り クイズ (答えは データから 決まる)
    const qs = liveQuiz(d, idx, fl, st);
    h += '<div class="wl-live-q"><h3>🔎 この 天気図を 読もう</h3>' + qs.map((q, k) => '<div class="wl-lq" data-k="' + k + '"><p>' + q.q + '</p><div class="wl-opts">' + q.opts.map((o, j) => '<button class="wl-opt" data-j="' + j + '">' + esc(o) + '</button>').join('') + '</div><div class="wl-lfb"></div></div>').join('') + '</div>';
    h += '<div class="wl-rbtns"><button class="wl-go" id="wlToChal">☀️ この 天気図で あすの 天気を 予報する</button></div>';
    h += '<p class="wl-foot">データ: Open-Meteo (各国気象機関の 数値予報) · 東経105〜160度・北緯20〜55度を 2.5度ごとに 取得して 作図。正式な 天気図は 気象庁 「天気図」の ページで 見られる。</p></div>';
    frame(h);
    $('wlQuit').onclick = () => { sfx('click'); home(); };
    $('wlArea').querySelectorAll('[data-lt]').forEach(b => b.onclick = () => { sfx('click'); liveT = b.dataset.lt; drawLive(); });
    $('wlToChal').onclick = () => { sfx('click'); if (typeof WeatherChallenge !== 'undefined') WeatherChallenge.open(); };
    $('wlArea').querySelectorAll('.wl-lq').forEach(box => {
      const q = qs[+box.dataset.k];
      box.querySelectorAll('.wl-opt').forEach(b => b.onclick = () => {
        if (box.dataset.done) return; box.dataset.done = 1; const ok = +b.dataset.j === q.ans;
        box.querySelectorAll('.wl-opt').forEach((x, j) => { x.disabled = true; if (j === q.ans) x.classList.add('ok'); else if (x === b) x.classList.add('ng'); });
        sfx(ok ? 'correct' : 'wrong');
        box.querySelector('.wl-lfb').innerHTML = '<div class="wl-fb ' + (ok ? 'ok' : 'ng') + '">' + (ok ? '⭕ ' : '❌ ') + q.exp + '</div>';
      });
    });
  }
  function liveQuiz(d, idx, fl, st) {
    const out = [], P0 = (x, y) => fl.sp.f(x, y), mkq = (q, opts, exp) => { const o = shuffle(opts.map((x, i) => i)); return { q: q, opts: o.map(i => opts[i]), ans: o.indexOf(0), exp: exp }; };
    // ① 東京の 気圧
    const pt = P0(cx('tokyo'), cy('tokyo')), r = Math.round(pt);
    out.push(mkq('東京の 海面気圧は 約 何hPa?', [r + 'hPa', (r + 6) + 'hPa', (r - 6) + 'hPa', (r + 12) + 'hPa'], '東京は 約 <b>' + r + 'hPa</b> (データ ' + pt.toFixed(1) + 'hPa)。近くの 等圧線の 数字から 読み取ろう。'));
    // ② いちばん 風が 強い 都市 (風速)
    const s4 = shuffle(st).slice(0, 4), mx = s4.slice().sort((a, b) => b.ws - a.ws);
    if (mx[0].ws - mx[1].ws >= 1) out.push(mkq('次の 4都市で、風が いちばん 強いのは?', [mx[0].name].concat(mx.slice(1).map(s => s.name)), '<b>' + mx[0].name + '</b> (' + mx[0].ws.toFixed(1) + 'm/s、風力' + beaufort(mx[0].ws) + ')。天気図では 矢羽根の 数が 多い ほど 強い。' + s4.map(s => s.name + ' ' + s.ws.toFixed(1)).join(' / ') + ' m/s'));
    // ③ 東京の 気圧の 変化 (きょう9時 → あす9時) → 天気の 傾向
    const ft = liveField(d, 33).sp.f(cx('tokyo'), cy('tokyo')), f0 = liveField(d, 9).sp.f(cx('tokyo'), cy('tokyo')), df = ft - f0;
    if (Math.abs(df) >= 2) {
      const down = df < 0;
      out.push(mkq('東京の 気圧は きょう9時から あす9時に かけて ' + (down ? '下がる' : '上がる') + ' 予想 (' + (df > 0 ? '+' : '') + df.toFixed(1) + 'hPa)。天気は どう なりそう?', [down ? 'くずれる (下り坂)' : '回復する (上り坂)', down ? '回復する (上り坂)' : 'くずれる (下り坂)', '気圧と 天気は 関係ない'], down ? '気圧が 下がるのは 低気圧や 前線が 近づく サイン → 天気は <b>下り坂</b> の ことが 多い。' : '気圧が 上がるのは 高気圧が 近づく サイン → 天気は <b>回復</b> に 向かう ことが 多い。'));
    }
    // ④ 高・低の 数
    const nh = fl.centers.filter(c => c.t === 'H').length, nl = fl.centers.filter(c => c.t === 'L').length;
    if (nh + nl > 0) out.push(mkq('この 天気図に 「高」と 「低」は いくつ ある?', ['高' + nh + '・低' + nl, '高' + (nh + 1) + '・低' + nl, '高' + nh + '・低' + (nl + 1), '高' + Math.max(0, nh - 1) + '・低' + (nl + 2)], '<b>高' + nh + '・低' + nl + '</b>。周りより 気圧が 高い ところが 「高」、低い ところが 「低」。'));
    return out;
  }

  // ---------- 天気図ラボ (自由研究) ----------
  let labSp = null, labTool = 'H';
  function lab() {
    if (!labSp) labSp = { base: 1012, c: [{ x: X(115), y: Y(44), a: 18, s: 80, t: 'H' }, { x: X(140), y: Y(40), a: -20, s: 45, t: 'L' }] };
    let h = '<div class="wl-top"><button class="wl-back" id="wlQuit">← もどる</button><b>🧪 天気図ラボ</b></div>';
    h += '<div class="wl-card"><p class="wl-q">地図を タップして 高気圧・低気圧を 置いて みよう。等圧線と 風 (矢印) が どう 変わるかな? 等圧線が こむと 矢印が 長く (風が 強く) なるよ。</p>';
    h += '<div class="wl-tools"><button data-t="H" class="' + (labTool === 'H' ? 'on' : '') + '">🔵 高気圧を 置く</button><button data-t="L" class="' + (labTool === 'L' ? 'on' : '') + '">🔴 低気圧を 置く</button><button data-t="X" class="' + (labTool === 'X' ? 'on' : '') + '">✕ 消す</button><button id="wlReset">リセット</button></div>';
    h += '<div class="wl-mapbox wide" id="wlLabMap"></div><div class="wl-labinfo" id="wlInfo">地図の 上で 指を 動かすと、その 場所の 気圧と 風が わかるよ。</div></div>';
    frame(h);
    $('wlQuit').onclick = () => { sfx('click'); home(); };
    $('wlArea').querySelectorAll('.wl-tools [data-t]').forEach(b => b.onclick = () => { labTool = b.dataset.t; $('wlArea').querySelectorAll('.wl-tools [data-t]').forEach(x => x.classList.toggle('on', x === b)); });
    $('wlReset').onclick = () => { labSp = null; lab(); };
    drawLab();
  }
  function drawLab() {
    const box = $('wlLabMap'); if (!box) return;
    let arrows = '';
    for (let y = 30; y < WXMAP.H; y += 40) for (let x = 30; x < WXMAP.W; x += 40) {
      const w = wind(labSp, x, y), L = Math.min(26, 6 + w.m * 60);
      if (w.m < 0.01) continue;
      const ex = x + w.vx * L, ey = y + w.vy * L, a = Math.atan2(w.vy, w.vx);
      arrows += '<line x1="' + x + '" y1="' + y + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="#1c6ea4" stroke-width="1.6"/><path d="M' + ex.toFixed(1) + ',' + ey.toFixed(1) + 'L' + (ex - 6 * Math.cos(a - 0.45)).toFixed(1) + ',' + (ey - 6 * Math.sin(a - 0.45)).toFixed(1) + 'L' + (ex - 6 * Math.cos(a + 0.45)).toFixed(1) + ',' + (ey - 6 * Math.sin(a + 0.45)).toFixed(1) + 'Z" fill="#1c6ea4"/>';
    }
    box.innerHTML = mapSVG({ sp: labSp, centers: centersOf(labSp) }).replace('</svg>', arrows + '</svg>');
    const svg = box.querySelector('svg');
    const toMap = ev => { const r = svg.getBoundingClientRect(), t = ev.touches ? ev.touches[0] : ev; return [(t.clientX - r.left) / r.width * WXMAP.W, (t.clientY - r.top) / r.height * WXMAP.H]; };
    svg.onclick = ev => {
      const [x, y] = toMap(ev);
      if (labTool === 'X') { let bi = -1, bd = 40; labSp.c.forEach((c, i) => { const d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; bi = i; } }); if (bi >= 0) labSp.c.splice(bi, 1); }
      else { if (labSp.c.length >= 6) labSp.c.shift(); labSp.c.push(labTool === 'H' ? { x: x, y: y, a: 16, s: 70, t: 'H' } : { x: x, y: y, a: -22, s: 42, t: 'L' }); }
      sfx('click'); drawLab();
    };
    svg.onpointermove = ev => {
      const [x, y] = toMap(ev), w = wind(labSp, x, y), p = P(labSp, x, y), f = Math.min(12, Math.round(w.m * 40));
      $('wlInfo').innerHTML = '気圧 <b>' + p.toFixed(0) + 'hPa</b> ・ 風 <b>' + DIR8[fromDir8(w)] + 'の 風</b> ・ 強さ (風力の めやす) <b>' + f + '</b>';
    };
  }

  function report() { const d = data(); const rows = MODS.filter(m => d.best[m.id] != null); if (!rows.length) return ''; return '<table class="pr-tbl"><thead><tr><th>モジュール</th><th>最高点</th></tr></thead><tbody>' + rows.map(m => '<tr><th>' + m.icon + ' ' + m.name + '</th><td>' + d.best[m.id] + ' / 10</td></tr>').join('') + '</tbody></table>'; }
  function stats() { const d = data(); const v = MODS.map(m => d.best[m.id]).filter(x => x != null); return { done: v.length, sum: v.reduce((a, b) => a + b, 0) }; }
  return { open: open, live: live, stats: stats, report: report, _liveField: liveField, _gen: GEN, _P: P, _wind: wind, _pattern: pattern, _mapSVG: mapSVG };
})();

;
/* == engine/scilab.js == */
/* engine/scilab.js — 理科 実験室 (さわって 確かめる シミュレーター + 実験ノート)
 * 物理: 電気回路・凸レンズ・光の 屈折・ふりこ・斜面と エネルギー・電磁誘導
 * 化学: 化学変化と 質量・中和と pH   生物: 植物の 蒸散
 * 地学: 流水と 堆積・露点と 湿度・月の 満ち欠け・太陽の 日周運動
 * 各実験 = 実験ノート (目的・器具・予想 → 記録表・グラフ → 考察) + ミッション 3つ
 * 保存: State.v2.scilab = { done: {'実験:番号':1}, note: {実験: {p, rows, c}}, nb: {実験:1} }
 * 画面: pageSciLab (#slArea)。Dependencies: State, saveState, showPage, sfx, escapeHtml
 */
const SciLab = (function () {
  const $ = id => document.getElementById(id), esc = s => escapeHtml(String(s));
  const r2 = v => Math.round(v * 100) / 100, r1 = v => Math.round(v * 10) / 10;
  const D2R = Math.PI / 180;
  function data() { if (!State.v2) State.v2 = {}; const d = State.v2.scilab || (State.v2.scilab = {}); d.done = d.done || {}; d.note = d.note || {}; d.nb = d.nb || {}; return d; }
  function save() { try { saveState(); } catch (e) {} }
  let raf = null; const timers = [];
  function stopAnim() { if (raf) cancelAnimationFrame(raf); raf = null; while (timers.length) clearTimeout(timers.pop()); }
  const later = (f, ms) => { timers.push(setTimeout(f, ms)); };

  const EXPS = [
    { id: 'circuit', g: '物理', icon: '🔋', name: '電気回路', sub: '直列・並列で 電流と 電圧は どう 変わる?', lv: '中2' },
    { id: 'lens', g: '物理', icon: '🔍', name: '凸レンズ', sub: '物体を 動かして 像の でき方を 見よう', lv: '中1' },
    { id: 'refract', g: '物理', icon: '🔦', name: '光の 屈折', sub: '空気と 水・ガラスの 境目で 光は どう 曲がる?', lv: '中1' },
    { id: 'pend', g: '物理', icon: '🕰️', name: 'ふりこ', sub: 'ストップウォッチで 10往復を はかろう', lv: '小5' },
    { id: 'slope', g: '物理', icon: '🎢', name: '斜面と エネルギー', sub: '小球を 転がして 木片を 動かそう', lv: '中3' },
    { id: 'chem', g: '化学', icon: '⚗️', name: '化学変化と 質量', sub: '金属を 加熱すると 重く なる? 質量保存の 法則', lv: '中2' },
    { id: 'induct', g: '物理', icon: '🧲', name: '電磁誘導', sub: '磁石を コイルに 出し入れして 電流を 作ろう', lv: '中2' },
    { id: 'neut', g: '化学', icon: '🧪', name: '中和と pH', sub: 'BTB液の 色を 見ながら 塩酸を 中和しよう', lv: '中3' },
    { id: 'transp', g: '生物', icon: '🌿', name: '植物の 蒸散', sub: '葉の 表・裏、どこから 水が 出ていく?', lv: '中1' },
    { id: 'sedi', g: '地学', icon: '🪨', name: '流水と 堆積', sub: '粒の 大きさと しずむ 速さ・地層の でき方', lv: '中1' },
    { id: 'dew', g: '地学', icon: '💧', name: '露点と 湿度', sub: 'コップに 水てきが つく 温度から 湿度を 求めよう', lv: '中2' },
    { id: 'moon', g: '地学', icon: '🌙', name: '月の 満ち欠け', sub: '月・地球・太陽の 位置と 見え方', lv: '中3' },
    { id: 'sky', g: '地学', icon: '☀️', name: '太陽の 日周運動', sub: '透明半球に 太陽の 位置を 記録しよう', lv: '中3' },
  ];
  const MISS = {
    circuit: ['直列つなぎで 回路の 電流を ちょうど 0.2A に しよう', '並列つなぎで 全体の 電流を 1A 以上に しよう', '直列つなぎで 抵抗①に かかる 電圧を ちょうど 3V に しよう'],
    lens: ['実物と 同じ 大きさの 実像を 作ろう', '像が できない (光が 平行に なる) 位置に 物体を 置こう', '虫めがねの ように、大きな 虚像を 作ろう'],
    refract: ['空気から 水へ、入射角 0° で 光を 当てよう (曲がる?)', '水から 空気へ 進む 光で 全反射を 起こそう', 'ガラスに 入る 光の 屈折角を ちょうど 30° (±0.5°) に しよう'],
    pend: ['周期 (1往復の 時間) を 2.0秒 に 近づけよう (±0.05秒)', '長さを 変えずに おもりの 重さだけ 変えて、周期を くらべよう', '長さ 0.25m と 1.00m の 両方で 周期を はかろう'],
    slope: ['木片を ちょうど 16cm 動かそう', '高さを 変えずに 角度だけ 変えて 2回 転がそう (速さは?)', '小球の 運動エネルギーが 0.2J を こえる 条件で 転がそう'],
    chem: ['銅 1.2g を 完全に 酸化させよう (質量が 変わらなく なるまで)', 'マグネシウムに 結びつく 酸素を ちょうど 0.4g に しよう', '質量保存: ふたを したまま 反応させて 質量を はかろう'],
    induct: ['検流計の 針を 右に 10目盛り 以上 ふらせよう', '針を 左に ふらせる 方法を 2通り 見つけよう', '巻数 200回・いちばん 速く 動かして 最大の 電流を 作ろう'],
    neut: ['BTB液を ちょうど 緑 (中性・pH 7) に しよう', 'こさ 2倍の 塩酸を ちょうど 中和しよう', '水よう液を アルカリ性 (青) に しよう'],
    transp: ['明るい 所で 6時間 たった 結果を 見よう', '暗い 所で 4時間 以上 — 蒸散は どう なる?', '風を 当てて、A の 水を 4mL 以上 へらそう'],
    sedi: ['泥が しずむ 時間を はかろう', '4種類 すべての 粒の しずむ 時間を はかろう', '土砂を 3回 流しこんで 地層を 作ろう'],
    dew: ['教室の 露点を はかろう', '湿度 80% 以上の 部屋を 見つけよう', '3つの 部屋で 湿度を 求めよう'],
    moon: ['満月の 位置に 月を 動かそう', '上弦の 月に しよう (夕方、南の 空に 見える 半月)', '三日月に しよう (夕方、西の 空に 見える)'],
    sky: ['東京で 夏至の 日の 南中高度を はかろう', '同じ 日に 太陽の 位置を 5回 以上 透明半球に 記録しよう', '一日中 太陽が しずまない「白夜」を 起こそう'],
  };

  // ================= 実験ノート (共通) =================
  // cols: [key, 見出し, 表示関数?] / gx,gy: グラフの 軸 / grp: 線で つなぐ グループ / need: 考察に 必要な 記録数
  const NB = {
    circuit: { aim: '電圧・抵抗と 電流の 関係を 調べる', tools: ['電源装置', '抵抗器 2こ', '電流計', '電圧計', 'スイッチ', '導線'],
      pre: { q: '電圧を 同じに して、全体の 抵抗を 2倍に すると 電流は?', o: ['2倍に なる', '変わらない', '半分に なる'], a: 2 },
      cols: [['m', 'つなぎ方'], ['V', '電圧 V'], ['R', '全体の 抵抗 Ω'], ['I', '電流 A']], gx: 'V', gy: 'I', grp: 'R', xl: '電圧 (V)', yl: '電流 (A)', gl: v => v + 'Ω', need: 3,
      tip: '抵抗を 同じに したまま 電圧を 変えて 3回 以上 記録すると、きれいな グラフに なるよ',
      con: { q: '抵抗が 同じとき、電圧と 電流の グラフは 原点を 通る 直線に なった。わかる ことは?', o: ['電流は 電圧に 比例する', '電流は 電圧に 反比例する', '電流と 電圧は 関係ない'], a: 0, why: '原点を 通る 直線 = 比例。これが オームの 法則 (V = R × I)。直線の かたむきが 急なほど 抵抗が 小さい。' } },
    lens: { aim: '物体の 位置と、像の 位置・大きさの 関係を 調べる', tools: ['光学台', '凸レンズ', '物体 (矢印の 光源)', 'スクリーン', 'ものさし'],
      pre: { q: '物体を レンズに 近づけていくと、スクリーンに できる 実像は?', o: ['小さく なり、レンズに 近づく', '大きく なり、レンズから 遠ざかる', '変わらない'], a: 1 },
      cols: [['a', '物体の 位置 cm'], ['f', '焦点距離 cm'], ['b', '像の 位置 cm', (v, r) => r.kind === '実像' ? v : '—'], ['m', '倍率'], ['kind', '像']], gx: 'a', gy: 'b', grp: 'f', xl: '物体の 位置 (cm)', yl: '像の 位置 (cm)', gl: v => 'f=' + v, need: 3, onlyPos: true,
      tip: '焦点距離を 同じに して、物体の 位置を 遠く → 近く と 変えて 記録しよう',
      con: { q: '記録から、物体が 焦点に 近づくほど 実像は どう なる?', o: ['レンズから 遠く、大きく なる', 'レンズに 近く、小さく なる', 'いつも 同じ 位置に できる'], a: 0, why: '物体が 焦点距離の 2倍の 位置で 同じ 大きさ。それより 近づくと 像は 遠く 大きく なり、焦点の 上で 像は できなく なる。' } },
    refract: { aim: '光が 空気と 水・ガラスの 境目で どう 曲がるかを 調べる', tools: ['光源装置 (レーザー)', '半円形 ガラス / 水そう', '円形 分度器', '記録用紙'],
      pre: { q: '空気から 水に ななめに 光が 入るとき、屈折角は 入射角より?', o: ['大きく なる', '小さく なる', '同じ'], a: 1 },
      cols: [['dir', '向き'], ['i', '入射角 °'], ['r', '屈折角 °', v => v == null ? '全反射' : v]], gx: 'i', gy: 'r', grp: 'dir', xl: '入射角 (°)', yl: '屈折角 (°)', gl: v => v, need: 3, xr: [0, 90], yr: [0, 90], xt: 6, yt: 6,
      tip: '同じ 向き・同じ 物質で 入射角を 3つ 以上 変えて 記録しよう',
      con: { q: '水から 空気へ 進む 光で、入射角を どんどん 大きく すると 何が 起こる?', o: ['光が 空気中に 出られず、すべて 反射する', '光が 消えて しまう', '屈折角が 0° に なる'], a: 0, why: '水 → 空気 では 屈折角の 方が 大きい。屈折角が 90° に なる 入射角 (臨界角、水で 約 49°) を こえると 全反射。光ファイバーは この しくみ。' } },
    pend: { aim: 'ふりこの 周期 (1往復の 時間) は 何で 決まるかを 調べる', tools: ['糸', 'おもり (50〜200g)', 'スタンド', 'ストップウォッチ', '分度器', 'ものさし'],
      pre: { q: 'おもりを 重く すると、ふりこの 周期は?', o: ['長く なる', '短く なる', '変わらない'], a: 2 },
      cols: [['L', '長さ m'], ['A', 'ふれはば °'], ['M', '重さ g'], ['t10', '10往復 秒', v => v.toFixed(2)], ['T', '周期 秒', v => v.toFixed(2)]], gx: 'L', gy: 'T', xl: 'ふりこの 長さ (m)', yl: '周期 (秒)', need: 4, xr: [0, 2], yr: [0, 3], yt: 6,
      tip: 'まず ⏱ で 10往復を はかってから 記録。1往復だと 誤差が 大きいので 10往復を 10で わるよ',
      con: { q: '長さと 周期の グラフから わかる ことは?', o: ['長さを 4倍に すると 周期は 2倍に なる', '周期は 長さに 比例する (2倍で 2倍)', '長さと 周期は 関係ない'], a: 0, why: '周期 ≒ 2 × √長さ。長さ 0.25m → 約 1秒、1m → 約 2秒。重さ・ふれはばを 変えても 周期は ほぼ 同じ (ふりこの 等時性)。' } },
    slope: { aim: '小球の 高さ・質量と、木片を 動かす はたらき (エネルギー) の 関係を 調べる', tools: ['斜面 (レール)', '小球 (50〜200g)', '木片', 'ものさし', '速さ測定器'],
      pre: { q: '小球を 置く 高さを 2倍に すると、木片の 移動距離は?', o: ['2倍に なる', '4倍に なる', '変わらない'], a: 0 },
      cols: [['h', '高さ m'], ['th', '角度 °'], ['m', '質量 g'], ['v', '速さ m/s'], ['d', '移動距離 cm']], gx: 'h', gy: 'd', grp: 'm', xl: '小球の 高さ (m)', yl: '木片の 移動距離 (cm)', gl: v => v + 'g', need: 3, xr: [0, 0.5],
      tip: '質量を 同じに して 高さを 変えて 転がそう。転がしてから 記録できるよ',
      con: { q: 'グラフから、小球が もつ 位置エネルギーは 何に 比例する?', o: ['高さと 質量', '斜面の 角度', '高さの 2乗'], a: 0, why: '移動距離は 高さにも 質量にも 比例 → 位置エネルギー = 質量 × 重力 × 高さ。角度を 変えても 同じ 高さなら 斜面の 下での 速さは 同じ (力学的エネルギーの 保存)。' } },
    chem: { aim: '金属を 加熱すると 質量は どう 変わるか (結びつく 酸素の 割合) を 調べる', tools: ['ステンレス皿', 'ガスバーナー', '三脚と 金あみ', '電子てんびん', '銅 / マグネシウムの 粉末', '薬さじ'],
      pre: { q: '銅の 粉末を 空気中で 加熱すると、質量は?', o: ['ふえる', 'へる', '変わらない'], a: 0 },
      cols: [['met', '金属'], ['m0', '金属 g'], ['m1', '加熱後 g'], ['o', '酸素 g']], gx: 'm0', gy: 'o', grp: 'met', xl: '金属の 質量 (g)', yl: '結びついた 酸素 (g)', gl: v => v, need: 3, xr: [0, 2.5],
      tip: '質量が 変わらなく なるまで 加熱してから 記録。同じ 金属で 質量を 変えて 3回 以上',
      con: { q: '銅と、それに 結びついた 酸素の 質量の 比は?', o: ['銅 : 酸素 = 4 : 1', '銅 : 酸素 = 1 : 1', '銅 : 酸素 = 3 : 2'], a: 0, why: '銅 1.2g → 酸化銅 1.5g (酸素 0.3g) で 4 : 1。マグネシウムは 3 : 2 (0.6g に 0.4g)。結びつく 質量の 比は 物質ごとに 決まって いる (定比例の 法則)。' } },
    induct: { aim: 'コイルの 中の 磁界を 変化させて、流れる 電流 (誘導電流) の 大きさ・向きを 調べる', tools: ['コイル (50〜200回巻き)', '棒磁石', '検流計', '導線'],
      pre: { q: '磁石を コイルに 速く 入れると、流れる 電流は?', o: ['大きく なる', '小さく なる', '変わらない'], a: 0 },
      cols: [['pole', '磁極'], ['act', '動かし方'], ['n', '巻数 回'], ['sp', '速さ'], ['D', '針の ふれ', v => (v > 0 ? '右 ' : v < 0 ? '左 ' : '') + Math.abs(v)]], gx: 'sp', gy: 'a', grp: 'n', xl: '磁石の 速さ (1〜5)', yl: '針の ふれ (目盛り)', gl: v => v + '回巻き', need: 3, xr: [0, 5], yr: [0, 20],
      tip: '巻数を 同じに して 速さを 変えたり、速さを 同じに して 巻数を 変えたり して 記録しよう',
      con: { q: '記録から、誘導電流を 大きく する 方法は?', o: ['磁石を 速く 動かす・コイルの 巻数を ふやす', '磁石を ゆっくり 動かす', 'コイルの 巻数を へらす'], a: 0, why: 'コイルの 中の 磁界が 変化すると 電流が 流れる (電磁誘導)。変化が 速いほど・巻数が 多いほど・磁石が 強いほど 大きい。入れると ぬくで、N極と S極で 向きが 逆。磁石を 止めると 電流は 0。発電機の しくみ。' } },
    neut: { aim: '塩酸に 水酸化ナトリウム水溶液を 加えた ときの 性質 (pH) の 変化を 調べる', tools: ['ビーカー', 'うすい 塩酸 10mL', 'うすい 水酸化ナトリウム水溶液', 'こまごめピペット', 'BTB液', 'pHメーター', 'ガラス棒'],
      pre: { q: '塩酸に 水酸化ナトリウム水溶液を 少しずつ 加えていくと、BTB液の 色は?', o: ['黄 → 緑 → 青', '青 → 緑 → 黄', '変わらない'], a: 0 },
      cols: [['c', '塩酸の こさ'], ['v', '加えた量 mL'], ['pH', 'pH'], ['col', 'BTBの 色']], gx: 'v', gy: 'pH', grp: 'c', xl: '加えた 水酸化ナトリウム水溶液 (mL)', yl: 'pH', gl: v => '塩酸 ' + v, need: 4, xr: [0, 30], yr: [0, 14], xt: 6, yt: 7,
      tip: '少しずつ 加えながら 何回も 記録すると、中和の グラフ (pHが 急に 変わる) が 見えるよ',
      con: { q: '塩酸の こさを 2倍に すると、中和に 必要な 水酸化ナトリウム水溶液の 量は?', o: ['2倍に なる', '半分に なる', '同じ'], a: 0, why: '中和: H⁺ + OH⁻ → H₂O。塩酸の H⁺ が 2倍なら、打ち消す OH⁻ も 2倍 必要。中和で 水と 塩 (塩化ナトリウム NaCl) が できる。中和点の 近くで pH は 急に 変わる。' } },
    transp: { aim: '植物の 葉の どこから、どんな ときに 水が 出ていくか (蒸散) を 調べる', tools: ['同じ ような 枝 4本', '試験管 4本', '水と 油', 'ワセリン', 'ものさし (目盛り)'],
      pre: { q: '葉の 表と 裏、どちらから 多く 水が 出ていく?', o: ['表', '裏', 'どちらも 同じ'], a: 1 },
      cols: [['t', '時間'], ['cond', '条件'], ['tube', '枝'], ['w', '減った 水 mL']], gx: 't', gy: 'w', grp: 'tube', xl: '時間 (時間)', yl: '減った 水 (mL)', gl: v => v, need: 8, xr: [0, 8], cap: 24, xt: 8,
      tip: '同じ 条件で 時間を 2回 以上 変えて 記録 (1回で A〜D の 4本 ぶん 記録される)',
      con: { q: '葉の 裏から 出ていった 水の 量を 求める 式は?', o: ['A − C', 'A − B', 'C − D'], a: 0, why: 'A (何も ぬらない) − C (裏に ワセリン) = 裏から 出た 量 (B − D でも 同じ)。気孔は 葉の 裏に 多い ので 裏から 多く 出る。明るい・風が ある・あたたかい と さかん、暗いと 気孔が 閉じて へる。油は 水面からの 蒸発を ふせぐ ため。' } },
    sedi: { aim: '粒の 大きさと しずむ 速さ、地層が できる 順番を 調べる', tools: ['水を 入れた メスシリンダー (50cm)', 'れき・砂・泥', 'ストップウォッチ', '水そう', '土砂'],
      pre: { q: '大きな 粒と 小さな 粒を 同時に 水に 入れると、先に 底に つくのは?', o: ['大きな 粒', '小さな 粒', '同時'], a: 0 },
      cols: [['g', '粒'], ['mm', '大きさ mm'], ['sec', 'しずむ 時間 秒'], ['v', '速さ cm/秒']], gx: 'mm', gy: 'v', xl: '粒の 大きさ (mm)', yl: 'しずむ 速さ (cm/秒)', need: 4, xr: [0, 4], yr: [0, 40], xt: 4, yt: 4,
      tip: '4種類の 粒を それぞれ 落として、底に つくまでの 時間を はかろう',
      con: { q: '1回 流しこんだ 土砂で できる 地層は、下から 順に?', o: ['れき → 砂 → 泥', '泥 → 砂 → れき', 'まざって 区別 できない'], a: 0, why: '大きく 重い 粒ほど 速く しずむ → 下が あらく 上が 細かい。川が 海に 出ると、河口の 近くに れき、少し 沖に 砂、遠くに 泥が つもる。地層の 粒の 大きさで、当時 海が 深かったか 浅かったかが わかる。' } },
    dew: { aim: 'コップの 表面に 水てきが つく 温度 (露点) から、部屋の 湿度を 求める', tools: ['金属製の コップ', 'くみおきの 水', '氷水', '温度計 2本', 'ガラス棒'],
      pre: { q: '冷たい 水を 入れた コップの 外側に 水てきが つくのは なぜ?', o: ['空気中の 水蒸気が 冷やされて 水に なるから', 'コップの 水が しみ出るから', '氷が とけたから'], a: 0 },
      cols: [['room', '部屋'], ['T', '室温 ℃'], ['dp', '露点 ℃'], ['a', '水蒸気量 g/m³'], ['sat', '飽和水蒸気量'], ['hum', '湿度 %']], gx: 'T', gy: 'a', grp: 'room', xl: '気温 (℃)', yl: '水蒸気量 (g/m³)', gl: v => v, need: 3, xr: [0, 35], yr: [0, 40], xt: 7, yt: 4,
      curve: t => satVap(t), curveL: '飽和水蒸気量',
      tip: '部屋を えらび、氷水で コップの 水を 少しずつ 冷やして、くもり始めた 温度を 記録しよう',
      con: { q: '露点が 室温に 近い 部屋ほど、湿度は?', o: ['高い', '低い', '関係ない'], a: 0, why: '湿度 (%) = 空気 1m³ 中の 水蒸気量 ÷ その 気温の 飽和水蒸気量 × 100。露点の 飽和水蒸気量 = 今 ふくまれて いる 水蒸気量。露点と 室温が 近い = 飽和に 近い = 湿度が 高い。雲は 上昇した 空気が 露点まで 冷えて できる。' } },
    moon: { aim: '月の 位置と 満ち欠けの 関係を 調べる (モデル実験)', tools: ['ボール (月)', '電灯 (太陽)', '自分の 頭 (地球)', '暗い 部屋'],
      pre: { q: '満月に 見えるのは、月が どこに あるとき?', o: ['太陽と 同じ 方向', '地球を はさんで 太陽の 反対側', '太陽から 見て 直角の 方向'], a: 1 },
      cols: [['d', '月齢 日'], ['name', '形'], ['k', '光る 割合 %']], gx: 'd', gy: 'k', xl: '月齢 (日)', yl: '光って 見える 割合 (%)', need: 5, xr: [0, 30], yr: [0, 100], xt: 6,
      tip: '月齢を 少しずつ 変えて 5回 以上 記録すると、グラフが 山の 形に なるよ',
      con: { q: 'グラフから、月が 同じ 形に もどるまで 約 何日?', o: ['約 7日', '約 15日', '約 29.5日', '約 365日'], a: 2, why: '新月 → 満月 が 約 15日、満月 → 新月 が 約 15日。合わせて 約 29.5日 (ひと月の 語源)。' } },
    sky: { aim: '太陽の 1日の 動きと、季節・場所による ちがいを 調べる', tools: ['透明半球', '画用紙', 'サインペン', '方位磁針'],
      pre: { q: '夏至の 日、東京で 太陽が いちばん 高く なる ときの 高度は?', o: ['約 55°', '約 78°', '約 31°'], a: 1 },
      cols: [['place', '場所'], ['season', '季節'], ['t', '時刻', v => hm(v)], ['alt', '高度 °'], ['dir', '方位']], gx: 't', gy: 'alt', grp: 'key', xl: '時刻 (時)', yl: '太陽の 高度 (°)', gl: v => v, need: 5, xr: [0, 24], yr: [0, 90], xt: 6, yt: 6,
      tip: '同じ 場所・季節で 時刻を 変えて 記録 = 透明半球に 点を 打つ ことと 同じ',
      con: { q: '透明半球に 1時間ごとに 打った 点の 間かくが どこも 同じだった。わかる ことは?', o: ['太陽は 一定の 速さで 動いて 見える (地球の 自転)', '太陽は 昼に 速く 動く', '太陽は 止まって いて 雲が 動く'], a: 0, why: '地球が 1時間に 15° ずつ 自転 → 太陽は 1時間に 15° ずつ 東から 西へ 動いて 見える (日周運動)。点を のばすと 日の出・日の入りの 位置が わかる。' } },
  };
  function note(exp) { const d = data(); return d.note[exp] || (d.note[exp] = { p: null, rows: [], c: null }); }
  function toast(msg) { const t = $('slToast'); if (!t) return; t.textContent = msg; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 1700); }
  function nbTop(exp) {
    const s = NB[exp], n = note(exp);
    let h = '<div class="sl-nb"><div class="sl-nb-row"><b>🎯 目的</b><span>' + esc(s.aim) + '</span></div><div class="sl-nb-row"><b>🧰 器具</b><span class="sl-tools">' + s.tools.map(t => '<i>' + esc(t) + '</i>').join('') + '</span></div>';
    h += '<div class="sl-nb-pre"><b>🤔 予想</b> ' + esc(s.pre.q) + '<div class="sl-opts" id="slPre">' + s.pre.o.map((o, i) => '<button data-p="' + i + '" class="' + (n.p === i ? 'on' : '') + '">' + esc(o) + '</button>').join('') + '</div></div></div>';
    return h;
  }
  const recBtn = () => '<div class="sl-recrow"><button class="sl-recbtn" id="slRecBtn">📋 記録する</button><span id="slRecMsg"></span></div>';
  function bindNB(exp, cur) {
    const s = NB[exp];
    $('slPre').querySelectorAll('[data-p]').forEach(b => b.onclick = () => { sfx('click'); note(exp).p = +b.dataset.p; save(); $('slPre').querySelectorAll('[data-p]').forEach(x => x.classList.toggle('on', x === b)); renderRec(exp); checkNote(exp); });
    const msg = (t, ok) => { const m = $('slRecMsg'); if (m) { m.textContent = t; m.className = ok ? 'ok' : 'ng'; } };
    $('slRecBtn').onclick = () => {
      const n = note(exp);
      if (n.p == null) { msg('まず 上で 予想を えらぼう'); sfx('select'); return; }
      const r = cur(); if (!r || typeof r === 'string') { msg(r || 'まだ 記録 できないよ'); sfx('select'); return; }
      const add = Array.isArray(r) ? r : [r], had = n.rows.map(x => JSON.stringify(x)); if (add.every(x => had.indexOf(JSON.stringify(x)) >= 0)) { msg('同じ 条件は もう 記録したよ'); return; }
      add.forEach(x => n.rows.push(x)); while (n.rows.length > (s.cap || 14)) n.rows.shift(); save(); sfx('click'); msg('記録した! (' + n.rows.length + '件)', 1); renderRec(exp); checkNote(exp); if (s.onRec) s.onRec(n.rows);
    };
    renderRec(exp);
  }
  function renderRec(exp) {
    const el = $('slNbRec'); if (!el) return; const s = NB[exp], n = note(exp);
    let h = '<b class="sl-h">📋 記録表</b>';
    if (!n.rows.length) h += '<p class="sl-empty">' + esc(s.tip) + '</p>';
    else {
      h += '<div class="sl-tblw"><table class="sl-tbl"><tr><th>#</th>' + s.cols.map(c => '<th>' + esc(c[1]) + '</th>').join('') + '</tr>';
      n.rows.forEach((r, i) => { h += '<tr><td>' + (i + 1) + '</td>' + s.cols.map(c => '<td>' + esc(c[2] ? c[2](r[c[0]], r) : r[c[0]]) + '</td>').join('') + '</tr>'; });
      h += '</table></div><button class="sl-clear" id="slClr">記録を けす</button>';
    }
    h += '<b class="sl-h">📈 グラフ</b>' + graph(n.rows, s);
    h += '<b class="sl-h">🧠 考察</b>';
    if (n.rows.length < s.need) h += '<p class="sl-empty">あと ' + (s.need - n.rows.length) + '件 記録すると 考察できるよ</p>';
    else {
      h += '<p class="sl-q">' + esc(s.con.q) + '</p><div class="sl-opts" id="slCon">' + s.con.o.map((o, i) => '<button data-c="' + i + '" class="' + (n.c === i ? (i === s.con.a ? 'ok' : 'ng') : '') + '">' + esc(o) + '</button>').join('') + '</div>';
      if (n.c === s.con.a) h += '<div class="sl-why">⭕ ' + esc(s.con.why) + (n.p != null ? '<br><small>あなたの 予想「' + esc(s.pre.o[n.p]) + '」は ' + (n.p === s.pre.a ? '当たり! 🎯' : 'はずれ — 実験で 確かめたから わかった ことだね 👍') + '</small>' : '') + '</div>';
    }
    if (data().nb[exp]) h += '<div class="sl-nbdone">📒 実験ノート 完成!</div>';
    el.innerHTML = h;
    const clr = $('slClr'); if (clr) clr.onclick = () => { sfx('click'); n.rows = []; n.c = null; save(); renderRec(exp); if (exp === 'sky' && RUN._skyUpd) RUN._skyUpd(); };
    const con = $('slCon'); if (con) con.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const c = +b.dataset.c; n.c = c; save(); sfx(c === s.con.a ? 'correct' : 'wrong'); renderRec(exp); checkNote(exp); });
  }
  function checkNote(exp) {
    const s = NB[exp], n = note(exp), d = data();
    if (d.nb[exp] || n.p == null || n.rows.length < s.need || n.c !== s.con.a) return;
    d.nb[exp] = 1; save(); sfx('correct'); Power.clear('scilab', (($('pageSciLab') || {}).dataset || {}).fd); toast('📒 実験ノート 完成!'); renderRec(exp);
  }
  function nice(v) { if (!(v > 0)) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
  const COLS = ['#d0382a', '#2e6fb8', '#2f8a4f', '#b0742a', '#7a4ab0', '#1a8a8a'];
  function graph(rows, s) {
    const pts = rows.filter(r => typeof r[s.gx] === 'number' && typeof r[s.gy] === 'number' && (!s.onlyPos || r[s.gy] > 0));
    const W = 340, H = 210, x0 = 46, y0 = 172, gw = 276, gh = 150;
    const xmax = s.xr ? s.xr[1] : nice(Math.max(...pts.map(p => p[s.gx]), 0) * 1.1), ymax = s.yr ? s.yr[1] : nice(Math.max(...pts.map(p => p[s.gy]), 0) * 1.1);
    const xmin = s.xr ? s.xr[0] : 0, X = v => x0 + (Math.min(xmax, v) - xmin) / (xmax - xmin) * gw, Y = v => y0 - Math.max(0, Math.min(ymax, v)) / ymax * gh, fx = v => Math.round(v * 100) / 100;
    let g = '<rect width="' + W + '" height="' + H + '" fill="#fff"/>';
    const NX = s.xt || 5, NY = s.yt || 5;
    for (let i = 0; i <= Math.max(NX, NY); i++) { const xv = i <= NX ? xmin + (xmax - xmin) * i / NX : null, yv = i <= NY ? ymax * i / NY : null; if (xv != null) g += '<line x1="' + X(xv) + '" y1="' + y0 + '" x2="' + X(xv) + '" y2="' + (y0 - gh) + '" stroke="#e8edf2"/><text x="' + X(xv) + '" y="' + (y0 + 14) + '" font-size="10" text-anchor="middle" fill="#5a6a7a">' + fx(xv) + '</text>';
      if (yv != null) g += '<line x1="' + x0 + '" y1="' + Y(yv) + '" x2="' + (x0 + gw) + '" y2="' + Y(yv) + '" stroke="#e8edf2"/><text x="' + (x0 - 5) + '" y="' + (Y(yv) + 3) + '" font-size="10" text-anchor="end" fill="#5a6a7a">' + fx(yv) + '</text>'; }
    g += '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + (x0 + gw) + '" y2="' + y0 + '" stroke="#3a3a4a" stroke-width="1.5"/><line x1="' + x0 + '" y1="' + y0 + '" x2="' + x0 + '" y2="' + (y0 - gh) + '" stroke="#3a3a4a" stroke-width="1.5"/>';
    g += '<text x="' + (x0 + gw / 2) + '" y="' + (H - 4) + '" font-size="11" text-anchor="middle" fill="#26323d">' + esc(s.xl) + '</text><text x="12" y="' + (y0 - gh / 2) + '" font-size="11" text-anchor="middle" fill="#26323d" transform="rotate(-90 12 ' + (y0 - gh / 2) + ')">' + esc(s.yl) + '</text>';
    if (s.curve) { let d = ''; for (let i = 0; i <= 60; i++) { const xv = (s.xr ? s.xr[0] : 0) + (xmax - (s.xr ? s.xr[0] : 0)) * i / 60, yv = s.curve(xv); d += (i ? 'L' : 'M') + X(xv).toFixed(1) + ',' + Y(yv).toFixed(1); } g += '<path d="' + d + '" fill="none" stroke="#7a9ab8" stroke-width="2" stroke-dasharray="5 3"/>' + (s.curveL ? '<text x="' + (x0 + gw - 4) + '" y="' + (Y(s.curve(xmax)) + 14) + '" font-size="10" text-anchor="end" fill="#5a7a98">' + esc(s.curveL) + '</text>' : ''); }
    if (!pts.length) g += '<text x="' + (x0 + gw / 2) + '" y="' + (y0 - gh / 2) + '" font-size="12" text-anchor="middle" fill="#9aa8b5">記録すると ここに 点が 打たれるよ</text>';
    const groups = {}; pts.forEach(p => { const k = s.grp ? String(p[s.grp]) : '_'; (groups[k] = groups[k] || []).push(p); });
    const keys = Object.keys(groups); let leg = '';
    keys.forEach((k, gi) => { const c = COLS[gi % COLS.length], ps = groups[k].slice().sort((a, b) => a[s.gx] - b[s.gx]);
      if (ps.length > 1) g += '<polyline points="' + ps.map(p => X(p[s.gx]).toFixed(1) + ',' + Y(p[s.gy]).toFixed(1)).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="1.6" opacity=".55"/>';
      ps.forEach(p => { g += '<circle cx="' + X(p[s.gx]).toFixed(1) + '" cy="' + Y(p[s.gy]).toFixed(1) + '" r="4" fill="' + c + '" stroke="#fff" stroke-width="1.2"/>'; });
      if (s.grp && s.gl) leg += '<span><i style="background:' + c + '"></i>' + esc(s.gl(k)) + '</span>'; });
    return '<div class="sl-graph"><svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + g + '</svg>' + (leg ? '<div class="sl-leg">' + leg + '</div>' : '') + '</div>';
  }

  // ================= 共通 UI =================
  function done(exp, i) { const d = data(); return !!d.done[exp + ':' + i]; }
  function mark(exp, i) { const d = data(); const k = exp + ':' + i; if (d.done[k]) return; d.done[k] = 1; save(); sfx('correct'); const el = document.querySelector('[data-mi="' + i + '"]'); if (el) { el.classList.add('ok'); el.querySelector('i').textContent = '✅'; } toast('🎉 ミッション 達成!'); }
  function missions(exp) { return '<div class="sl-miss"><b>🎯 ミッション</b>' + MISS[exp].map((m, i) => '<div class="sl-mi' + (done(exp, i) ? ' ok' : '') + '" data-mi="' + i + '"><i>' + (done(exp, i) ? '✅' : '⬜') + '</i>' + esc(m) + '</div>').join('') + '</div><div class="sl-toast" id="slToast"></div>'; }
  function frame(h) { stopAnim(); $('slArea').innerHTML = h; const p = $('pageSciLab'); if (p) p.scrollTop = 0; }
  function head(e) { return '<div class="sl-top"><button class="sl-back" id="slHome">← 実験室</button><b>' + e.icon + ' ' + e.name + '</b><em>' + e.lv + '</em></div>'; }
  const law = body => '<details class="sl-law"><summary>📘 わかった こと (まとめ)</summary>' + body + '</details>';
  // 実験ページの 組み立て: ノート上 → 実験 → 記録 → ミッション → まとめ
  function page(id, body, lawHtml) { const e = EXPS.find(x => x.id === id), pg = $('pageSciLab'); if (pg) pg.dataset.fd = { 物理: 'phys', 化学: 'chem', 生物: 'bio', 地学: 'earth' }[e.g] || ''; frame(head(e) + nbTop(id) + '<div class="sl-card2"><b class="sl-h">🧪 実験</b>' + body + recBtn() + '</div><div class="sl-nb2" id="slNbRec"></div>' + missions(id) + '<button class="sl-exam" id="slExam"><span>📝</span><b>この 実験の 入試問題に ちょうせん</b><small>数字が 毎回 変わる ・ くわしい 解き方つき</small></button>' + law(lawHtml)); bindHome(); $('slExam').onclick = () => { sfx('click'); stopAnim(); Pack.need(['juken'], () => { showPage('pageJuken'); Juken.go('jx:' + id); }); }; }
  const slider = (id, label, min, max, step, val, unit) => '<label class="sl-sl"><span>' + label + ' <b id="' + id + 'V">' + val + '</b>' + unit + '</span><input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></label>';
  const seg = (attr, opts, on) => '<div class="sl-seg">' + opts.map(o => '<button data-' + attr + '="' + o[0] + '"' + (o[0] === on ? ' class="on"' : '') + '>' + o[1] + '</button>').join('') + '</div>';
  function bindSeg(attr, f) { $('slArea').querySelectorAll('[data-' + attr + ']').forEach(b => b.onclick = () => { sfx('click'); $('slArea').querySelectorAll('[data-' + attr + ']').forEach(x => x.classList.toggle('on', x === b)); f(b.dataset[attr]); }); }

  function home() {
    const d = data();
    let h = '<div class="sl-hero"><div class="sl-kicker">さわって 確かめる</div><h1>理科 実験室</h1><p>予想 → 実験 → 記録 → グラフ → 考察。本物の 理科室と 同じ 手順で、教科書の 「法則」を 自分の 手で 見つけよう。どの 実験にも 入試問題が ついて いるよ。</p>' +
      '<div class="sl-steps"><span>🤔 予想</span>›<span>🧪 実験</span>›<span>📋 記録</span>›<span>📈 グラフ</span>›<span>🧠 考察</span></div></div>';
    ['物理', '化学', '生物', '地学'].forEach(g => {
      h += '<h2 class="sl-g">' + ({ 物理: '⚡ 物理', 化学: '⚗️ 化学', 生物: '🌱 生物', 地学: '🌏 地学' })[g] + '</h2><div class="sl-cards">';
      EXPS.filter(e => e.g === g).forEach(e => { const n = MISS[e.id].filter((m, i) => d.done[e.id + ':' + i]).length; h += '<button class="sl-card" data-e="' + e.id + '"><span class="sl-ci">' + e.icon + '</span><b>' + e.name + '</b><small>' + e.sub + '</small><em>' + e.lv + '</em><i>ミッション ' + n + ' / 3' + (d.nb[e.id] ? ' · 📒 ノート完成' : '') + '</i></button>'; });
      h += '</div>';
    });
    frame(h);
    $('slArea').querySelectorAll('[data-e]').forEach(b => b.onclick = () => { sfx('click'); RUN[b.dataset.e](); });
  }
  function bindHome() { $('slHome').onclick = () => { sfx('click'); home(); }; }

  // ================= ① 電気回路 =================
  function circuit() {
    let mode = 'series', last = null;
    page('circuit', seg('m', [['series', '直列つなぎ'], ['parallel', '並列つなぎ']], 'series') + '<div class="sl-fig" id="slFig"></div><div class="sl-read" id="slRead"></div>' +
      slider('slV', '電源の 電圧', 1.5, 9, 1.5, 6, ' V') + slider('slR1', '抵抗①', 5, 30, 5, 10, ' Ω') + slider('slR2', '抵抗②', 5, 30, 5, 20, ' Ω'),
      '<p><b>オームの 法則</b>: 電圧 V = 抵抗 R × 電流 I</p><p><b>直列</b>: 電流は どこでも 同じ。電圧は 抵抗の 大きさに 比例して 分かれる。全体の 抵抗 = R₁ + R₂</p><p><b>並列</b>: どの 抵抗にも 電源と 同じ 電圧。電流は 分かれて、全体の 電流 = I₁ + I₂。全体の 抵抗は どちらの 抵抗よりも 小さい。</p><p><b>電力</b> (W) = 電圧 × 電流。明るさは 電力で 決まる。</p>');
    const upd = () => {
      const V = +$('slV').value, R1 = +$('slR1').value, R2 = +$('slR2').value; $('slVV').textContent = V; $('slR1V').textContent = R1; $('slR2V').textContent = R2;
      let I, I1, I2, V1, V2, R;
      if (mode === 'series') { R = R1 + R2; I = V / R; I1 = I2 = I; V1 = I * R1; V2 = I * R2; } else { I1 = V / R1; I2 = V / R2; I = I1 + I2; R = V / I; V1 = V2 = V; }
      last = { m: mode === 'series' ? '直列' : '並列', V: V, R: r2(R), I: r2(I) };
      $('slFig').innerHTML = circSVG(mode, V, R1, R2, I, I1, I2, V1, V2);
      $('slRead').innerHTML = '<span>全体の 電流 <b>' + r2(I) + ' A</b></span><span>①の 電圧 <b>' + r2(V1) + ' V</b></span><span>②の 電圧 <b>' + r2(V2) + ' V</b></span><span>全体の 抵抗 <b>' + r2(R) + ' Ω</b></span>' + (mode === 'parallel' ? '<span>①の 電流 <b>' + r2(I1) + ' A</b></span><span>②の 電流 <b>' + r2(I2) + ' A</b></span>' : '') + '<span>電力 <b>' + r2(V * I) + ' W</b></span>';
      if (mode === 'series' && Math.abs(I - 0.2) < 1e-9) mark('circuit', 0);
      if (mode === 'parallel' && I >= 1 - 1e-9) mark('circuit', 1);
      if (mode === 'series' && Math.abs(V1 - 3) < 1e-9) mark('circuit', 2);
    };
    ['slV', 'slR1', 'slR2'].forEach(id => $(id).oninput = upd);
    bindSeg('m', m => { mode = m; upd(); });
    bindNB('circuit', () => last); upd();
  }
  function circSVG(mode, V, R1, R2, I, I1, I2, V1, V2) {
    const flow = (d, cur) => cur > 0 ? '<path d="' + d + '" fill="none" stroke="#f2b632" stroke-width="3" stroke-dasharray="3 13" stroke-linecap="round" style="animation:slFlow ' + Math.max(0.25, 1.6 / cur).toFixed(2) + 's linear infinite"/>' : '';
    const wire = d => '<path d="' + d + '" fill="none" stroke="#3a3a4a" stroke-width="3" stroke-linejoin="round"/>';
    const bulb = (x, y, P, lab, vlab) => { const g = Math.min(1, P / 3); return '<circle cx="' + x + '" cy="' + y + '" r="' + (14 + g * 14) + '" fill="rgba(255,214,90,' + (0.15 + g * 0.55).toFixed(2) + ')"/><rect x="' + (x - 20) + '" y="' + (y - 10) + '" width="40" height="20" rx="3" fill="#fff" stroke="#3a3a4a" stroke-width="2.5"/><text x="' + x + '" y="' + (y + 5) + '" font-size="12" text-anchor="middle" font-weight="700" fill="#2a2a3a">' + lab + '</text><text x="' + x + '" y="' + (y - 18) + '" font-size="11" text-anchor="middle" fill="#2e5fa8">' + vlab + '</text>'; };
    const bat = (x, y) => '<rect x="' + (x - 22) + '" y="' + (y - 14) + '" width="44" height="28" fill="#f4f1e6"/><line x1="' + (x - 6) + '" y1="' + (y - 16) + '" x2="' + (x - 6) + '" y2="' + (y + 16) + '" stroke="#3a3a4a" stroke-width="3"/><line x1="' + (x + 6) + '" y1="' + (y - 9) + '" x2="' + (x + 6) + '" y2="' + (y + 9) + '" stroke="#3a3a4a" stroke-width="5"/><text x="' + x + '" y="' + (y + 32) + '" font-size="13" text-anchor="middle" font-weight="700" fill="#d0382a">' + V + ' V</text>';
    const am = (x, y, cur) => '<circle cx="' + x + '" cy="' + y + '" r="15" fill="#fff" stroke="#3a3a4a" stroke-width="2.5"/><text x="' + x + '" y="' + (y + 5) + '" font-size="13" text-anchor="middle" font-weight="700">A</text><text x="' + (x + 20) + '" y="' + (y + 5) + '" font-size="13" font-weight="700" fill="#2f8a4f">' + r2(cur) + 'A</text>';
    let s = '';
    if (mode === 'series') { const d = 'M60,150 L60,40 L320,40 L320,150 L60,150'; s += wire(d) + flow(d, I) + bulb(140, 40, V1 * I, R1 + 'Ω', r2(V1) + 'V') + bulb(240, 40, V2 * I, R2 + 'Ω', r2(V2) + 'V') + bat(190, 150) + am(320, 95, I); }
    else { const d0 = 'M60,170 L60,30 L320,30 L320,170 L60,170'; s += wire(d0) + wire('M120,30 L120,110 L260,110 L260,30') + flow('M60,170 L60,30 L120,30', I) + flow('M120,30 L120,110', I1) + flow('M260,30 L260,110', I2) + flow('M120,110 L260,110 L260,30 L320,30 L320,170 L60,170', I) +
      bulb(120, 70, V1 * I1, R1 + 'Ω', '') + bulb(260, 70, V2 * I2, R2 + 'Ω', '') + '<text x="150" y="74" font-size="11" fill="#2f8a4f" font-weight="700">' + r2(I1) + 'A</text><text x="200" y="74" font-size="11" fill="#2f8a4f" font-weight="700" text-anchor="end">' + r2(I2) + 'A</text>' + bat(190, 170) + am(320, 100, I); }
    return '<svg viewBox="0 0 380 210" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + s + '<text x="190" y="206" font-size="10" text-anchor="middle" fill="#8a8a9a">黄色い 点 = 電流の 流れ (速いほど 電流が 大きい) ・ 明るさ = 電力</text></svg>';
  }

  // ================= ② 凸レンズ =================
  function lens() {
    let last = null;
    page('lens', '<div class="sl-fig" id="slFig"></div><div class="sl-read" id="slRead"></div>' + slider('slA', '物体の 位置 (レンズからの 距離)', 4, 40, 1, 30, ' cm') + slider('slF', '焦点距離', 6, 14, 1, 10, ' cm'),
      '<p>物体が <b>焦点距離の 2倍より 遠い</b> → 実物より 小さい 倒立の 実像。<b>ちょうど 2倍</b> → 同じ 大きさ。<b>2倍と 焦点の 間</b> → 大きい 実像。</p><p><b>焦点の 上</b> → 像は できない。<b>焦点より 内側</b> → スクリーンには 映らないが、レンズを のぞくと 大きな 正立の 虚像 (虫めがね)。</p><p>作図の 3本の 光: ① 軸に 平行 → 反対側の 焦点を 通る ② レンズの 中心 → まっすぐ ③ 手前の 焦点を 通る → 軸に 平行</p><p>カメラ = 遠くの 物体 → 小さい 実像。プロジェクター = 焦点の 近く → 大きい 実像。</p>');
    const upd = () => { const a = +$('slA').value, f = +$('slF').value; $('slAV').textContent = a; $('slFV').textContent = f;
      const r = lensSVG(a, f); $('slFig').innerHTML = r.svg; $('slRead').innerHTML = r.read;
      if (a === f) last = { a: a, f: f, b: 0, m: '—', kind: 'できない' };
      else { const b = a * f / (a - f), m = Math.abs(b / a); last = { a: a, f: f, b: r1(b), m: r2(m), kind: b > 0 ? '実像' : '虚像' }; }
      if (a === 2 * f) mark('lens', 0); if (a === f) mark('lens', 1); if (a < f && f / (f - a) >= 2) mark('lens', 2); };
    $('slA').oninput = upd; $('slF').oninput = upd; bindNB('lens', () => last); upd();
  }
  function lensSVG(a, f) {
    const W = 380, H = 220, cx = 190, ay = 115, sc = 4, h0 = 30, X = d => cx + d * sc, ox = X(-a);
    const L = (x1, y1, x2, y2, c, w, d) => '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + c + '" stroke-width="' + (w || 1.8) + '"' + (d ? ' stroke-dasharray="5 4"' : '') + '/>';
    const arrow = (x, top, c, d) => L(x, ay, x, top, c, 3, d) + '<polygon points="' + x + ',' + (top + (top < ay ? -6 : 6)) + ' ' + (x - 6) + ',' + (top + (top < ay ? 6 : -6)) + ' ' + (x + 6) + ',' + (top + (top < ay ? 6 : -6)) + '" fill="' + c + '"/>';
    let s = '<rect width="' + W + '" height="' + H + '" fill="#fbfaf5"/>' + L(0, ay, W, ay, '#9a9aa8', 1.2) + '<ellipse cx="' + cx + '" cy="' + ay + '" rx="8" ry="80" fill="rgba(160,205,240,.45)" stroke="#5a8ab8" stroke-width="2"/>';
    [-2, -1, 1, 2].forEach(k => { const x = X(k * f); s += '<circle cx="' + x + '" cy="' + ay + '" r="3.5" fill="#2a2a3a"/><text x="' + x + '" y="' + (ay + 18) + '" font-size="11" text-anchor="middle" fill="#2a2a3a">' + (Math.abs(k) === 1 ? 'F' : '2F') + '</text>'; });
    s += arrow(ox, ay - h0, '#d0382a');
    const yTop = ay - h0, red = '#e8902a';
    let read;
    if (a === f) {
      s += L(ox, yTop, cx, yTop, red) + L(cx, yTop, W, yTop + (W - cx) * h0 / (f * sc), red) + L(ox, yTop, W, yTop + (W - ox) * (h0 / (a * sc)), red);
      read = '<span><b>像は できない</b> (屈折した 光が 平行に なり、交わらない)</span>';
    } else {
      const b = a * f / (a - f), m = b / a, ix = X(b), iyTop = ay + h0 * m, fpx = X(f);
      s += L(ox, yTop, cx, yTop, red);
      if (b > 0) { s += L(cx, yTop, Math.min(W, ix + 60), yTop + (Math.min(W, ix + 60) - cx) * (iyTop - yTop) / (ix - cx), red); s += L(ox, yTop, Math.min(W, ix + 60), yTop + (Math.min(W, ix + 60) - ox) * (iyTop - yTop) / (ix - ox), red); s += arrow(ix, iyTop, '#2f8a4f') + '<text x="' + ix + '" y="' + (Math.max(iyTop, ay) + 30) + '" font-size="12" text-anchor="middle" font-weight="700" fill="#2f8a4f">実像</text>'; }
      else { const vy = ay - h0 * (-m), ext = (x0, y0, x1, y1, xe) => y0 + (xe - x0) * (y1 - y0) / (x1 - x0);
        s += L(cx, yTop, W, ext(cx, yTop, fpx, ay, W), red) + L(cx, yTop, ix, vy, red, 1.2, 1);
        s += L(ox, yTop, W, ext(ox, yTop, cx, ay, W), red) + L(ox, yTop, ix, vy, red, 1.2, 1);
        s += arrow(ix, vy, '#7a4ab0', 1) + '<text x="' + ix + '" y="' + (vy - 12) + '" font-size="12" text-anchor="middle" font-weight="700" fill="#7a4ab0">虚像</text>'; }
      const bigger = Math.abs(m) > 1.001 ? '大きい' : Math.abs(m) < 0.999 ? '小さい' : '同じ 大きさ';
      read = b > 0 ? '<span>像の 位置 <b>レンズの 右 ' + r1(b) + ' cm</b></span><span>大きさ <b>' + r2(Math.abs(m)) + ' 倍 (' + bigger + ')</b></span><span><b>倒立の 実像</b> (スクリーンに 映る)</span>'
        : '<span>像の 位置 <b>レンズの 左 ' + r1(-b) + ' cm</b></span><span>大きさ <b>' + r2(Math.abs(m)) + ' 倍 (' + bigger + ')</b></span><span><b>正立の 虚像</b> (レンズを のぞくと 見える)</span>';
    }
    return { svg: '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + s + '<text x="' + ox + '" y="' + (ay - h0 - 12) + '" font-size="11" text-anchor="middle" fill="#d0382a" font-weight="700">物体</text></svg>', read: read };
  }

  // ================= ③ 光の 屈折 =================
  const MATS = { water: ['水', 1.33], glass: ['ガラス', 1.5], dia: ['ダイヤモンド', 2.42] };
  function snell(i, n1, n2) { const s = n1 / n2 * Math.sin(i * D2R); return s > 1 ? null : Math.asin(s) / D2R; }
  function refract() {
    let dir = 'in', mat = 'water', last = null;
    page('refract', seg('dir', [['in', '空気 → 物質'], ['out', '物質 → 空気']], 'in') + seg('mat', [['water', '💧 水'], ['glass', '🔷 ガラス'], ['dia', '💎 ダイヤ']], 'water') +
      '<div class="sl-fig" id="slFig"></div><div class="sl-read" id="slRead"></div>' + slider('slI', '入射角 (境目に 垂直な 線から)', 0, 85, 1, 40, '°'),
      '<p>光は 物質の 境目で 折れ曲がる (<b>屈折</b>)。角度は 境目に 垂直な 線 (法線) から はかる。</p><p><b>空気 → 水・ガラス</b>: 屈折角 &lt; 入射角 (法線に 近づく)。<b>水・ガラス → 空気</b>: 屈折角 &gt; 入射角 (境目に 近づく)。</p><p>水 → 空気で 入射角が 臨界角 (水 約 49°、ガラス 約 42°、ダイヤ 約 24°) を こえると <b>全反射</b>。ダイヤが きらきら 光るのは 臨界角が 小さく 全反射しやすいから。</p><p>身近な 例: 水そうの 底が 浅く 見える、ストローが 折れて 見える、光ファイバー。</p>');
    const upd = () => { const i = +$('slI').value; $('slIV').textContent = i; const nm = MATS[mat];
      const n1 = dir === 'in' ? 1 : nm[1], n2 = dir === 'in' ? nm[1] : 1, r = snell(i, n1, n2), crit = n1 > n2 ? Math.asin(n2 / n1) / D2R : null;
      $('slFig').innerHTML = refractSVG(i, r, dir, nm[0], n1, n2);
      $('slRead').innerHTML = '<span>入射角 <b>' + i + '°</b></span><span>' + (r == null ? '<b style="color:#d0382a">全反射</b> (光が 出られない)' : '屈折角 <b>' + r1(r) + '°</b>') + '</span><span>反射角 <b>' + i + '°</b></span>' + (crit ? '<span>臨界角 <b>' + r1(crit) + '°</b></span>' : '') + '<span>屈折率 ' + nm[0] + ' <b>' + nm[1] + '</b></span>';
      last = { dir: dir === 'in' ? '空気→' + nm[0] : nm[0] + '→空気', i: i, r: r == null ? null : r1(r) };
      if (dir === 'in' && mat === 'water' && i === 0) mark('refract', 0);
      if (dir === 'out' && r == null) mark('refract', 1);
      if (mat === 'glass' && r != null && Math.abs(r - 30) <= 0.5) mark('refract', 2); };
    $('slI').oninput = upd; bindSeg('dir', v => { dir = v; upd(); }); bindSeg('mat', v => { mat = v; upd(); });
    bindNB('refract', () => last); upd();
  }
  function refractSVG(i, r, dir, mname, n1, n2) {
    const W = 380, H = 260, cx = 190, cy = 130, R = 115, up = dir === 'in' ? '空気' : mname, dn = dir === 'in' ? mname : '空気';
    const tint = n => n > 2 ? 'rgba(190,210,235,.6)' : n > 1.4 ? 'rgba(170,215,230,.55)' : n > 1.1 ? 'rgba(120,180,230,.4)' : 'rgba(255,255,255,0)';
    const sx = cx - (R + 30) * Math.sin(i * D2R), sy = cy - (R + 30) * Math.cos(i * D2R);
    let s = '<rect width="' + W + '" height="' + H + '" fill="#fbfaf5"/><rect x="0" y="0" width="' + W + '" height="' + cy + '" fill="' + tint(n1) + '"/><rect x="0" y="' + cy + '" width="' + W + '" height="' + (H - cy) + '" fill="' + tint(n2) + '"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="#c9c4b8" stroke-dasharray="3 4"/>';
    for (let a = 0; a < 360; a += 10) { const k = a % 30 ? 5 : 9; s += '<line x1="' + (cx + R * Math.cos(a * D2R)).toFixed(1) + '" y1="' + (cy + R * Math.sin(a * D2R)).toFixed(1) + '" x2="' + (cx + (R - k) * Math.cos(a * D2R)).toFixed(1) + '" y2="' + (cy + (R - k) * Math.sin(a * D2R)).toFixed(1) + '" stroke="#b8b2a4"/>'; }
    s += '<line x1="0" y1="' + cy + '" x2="' + W + '" y2="' + cy + '" stroke="#4a6a8a" stroke-width="2"/><line x1="' + cx + '" y1="10" x2="' + cx + '" y2="' + (H - 10) + '" stroke="#7a7a8a" stroke-dasharray="6 4"/>';
    s += '<text x="8" y="20" font-size="13" font-weight="700" fill="#2e5f8a">' + up + '</text><text x="8" y="' + (H - 10) + '" font-size="13" font-weight="700" fill="#2e5f8a">' + dn + '</text><text x="' + (cx + 4) + '" y="22" font-size="10" fill="#7a7a8a">法線</text>';
    s += '<line x1="' + sx.toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + cx + '" y2="' + cy + '" stroke="#e8302a" stroke-width="3.5"/>';
    s += '<rect x="' + (sx - 11).toFixed(1) + '" y="' + (sy - 6).toFixed(1) + '" width="22" height="12" rx="2" fill="#3a3a4a" transform="rotate(' + (90 - i) + ' ' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ')"/>';
    const rx = cx + (R + 10) * Math.sin(i * D2R), ry = cy - (R + 10) * Math.cos(i * D2R);
    s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + rx.toFixed(1) + '" y2="' + ry.toFixed(1) + '" stroke="#e8302a" stroke-width="' + (r == null ? 3.5 : 1.3) + '" opacity="' + (r == null ? 1 : 0.4) + '"/>';
    if (i > 0) { const p1 = [cx - 34 * Math.sin(i * D2R), cy - 34 * Math.cos(i * D2R)], lp = [cx - 50 * Math.sin(i / 2 * D2R), cy - 50 * Math.cos(i / 2 * D2R)];
      s += '<path d="M' + cx + ',' + (cy - 34) + ' A34,34 0 0 0 ' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1) + '" fill="none" stroke="#d0382a" stroke-width="1.8"/><text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 4).toFixed(1) + '" font-size="11" font-weight="700" text-anchor="middle" fill="#d0382a">' + i + '°</text>'; }
    if (r != null) { const ex = cx + (R + 30) * Math.sin(r * D2R), ey = cy + (R + 30) * Math.cos(r * D2R); s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="#e8302a" stroke-width="3.5"/>';
      if (r > 0.5) { const q1 = [cx + 40 * Math.sin(r * D2R), cy + 40 * Math.cos(r * D2R)], lp = [cx + 56 * Math.sin(r / 2 * D2R), cy + 56 * Math.cos(r / 2 * D2R)]; s += '<path d="M' + cx + ',' + (cy + 40) + ' A40,40 0 0 0 ' + q1[0].toFixed(1) + ',' + q1[1].toFixed(1) + '" fill="none" stroke="#2f8a4f" stroke-width="1.8"/><text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 4).toFixed(1) + '" font-size="11" font-weight="700" text-anchor="middle" fill="#2f8a4f">' + r1(r) + '°</text>'; } }
    else s += '<text x="' + (cx + 10) + '" y="' + (cy + 40) + '" font-size="13" font-weight="700" fill="#d0382a">全反射! 光は ' + dn + 'へ 出られない</text>';
    s += '<text x="' + (W - 6) + '" y="' + (H - 10) + '" font-size="10" text-anchor="end" fill="#7a7a8a">赤 = 入射角 ・ 緑 = 屈折角 ・ うすい 線 = 反射</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + s + '</svg>';
  }

  // ================= ④ ふりこ =================
  function pend() {
    const st = { seenL: {}, massAt: {} }; let meas = null, timing = false;
    page('pend', '<div class="sl-fig sl-pend"><canvas id="slCv" width="380" height="250"></canvas></div><div class="sl-read" id="slRead"></div>' +
      '<div class="sl-sw"><span class="sl-swd" id="slSw">0.00</span><button class="sl-act" id="slSwBtn">⏱ 10往復を はかる</button></div>' +
      slider('slL', 'ふりこの 長さ', 0.25, 2, 0.05, 1, ' m') + slider('slAmp', 'ふれはば', 5, 30, 5, 15, '°') + slider('slM', 'おもりの 重さ', 50, 200, 50, 100, ' g'),
      '<p>ふりこが 1往復する 時間 (周期) は <b>ふりこの 長さだけで 決まる</b>。おもりの 重さや ふれはば (小さい とき) を 変えても 変わらない (ふりこの 等時性 — ガリレオが 発見)。</p><p>長さを <b>4倍</b> に すると 周期は <b>2倍</b>。周期 ≒ 2 × √長さ (m) 秒 (地球上)。</p><p><b>10往復を はかる 理由</b>: ストップウォッチを おす タイミングの ずれ (0.1〜0.2秒) を 10で わって 小さく できる。</p><p>長さは 支点から おもりの <b>中心</b> まで。</p>');
    const cv = $('slCv'), ctx = cv.getContext('2d'), t0 = performance.now();
    const T = () => 2 * Math.PI * Math.sqrt(+$('slL').value / 9.8);
    const cond = () => $('slL').value + '|' + $('slAmp').value + '|' + $('slM').value;
    const upd = () => { const L = +$('slL').value, A = +$('slAmp').value, M = +$('slM').value; $('slLV').textContent = L.toFixed(2); $('slAmpV').textContent = A; $('slMV').textContent = M;
      const per = T(); $('slRead').innerHTML = '<span>周期 (1往復) <b>' + per.toFixed(2) + ' 秒</b></span><span>10往復 <b>' + (per * 10).toFixed(1) + ' 秒</b></span><span>1分間に <b>' + (60 / per).toFixed(1) + ' 往復</b></span>';
      if (meas && meas.c !== cond()) { meas = null; $('slSw').textContent = '0.00'; }
      if (Math.abs(per - 2) <= 0.05) mark('pend', 0);
      const key = L.toFixed(2); st.massAt[key] = st.massAt[key] || {}; st.massAt[key][M] = 1; if (Object.keys(st.massAt[key]).length >= 2) mark('pend', 1);
      st.seenL[key] = 1; if (st.seenL['0.25'] && st.seenL['1.00']) mark('pend', 2); };
    ['slL', 'slAmp', 'slM'].forEach(id => $(id).oninput = upd); upd();
    $('slSwBtn').onclick = () => {   // 10往復 (5倍速で 表示)。人の 反応の ずれ ±0.15秒
      if (timing) return; timing = true; sfx('click'); const per = T(), total = per * 10, err = (Math.random() - 0.5) * 0.3, c = cond(), start = performance.now(), btn = $('slSwBtn'); btn.disabled = true; btn.textContent = '計測中… (5倍速)';
      const tick = () => { if (!document.body.contains(btn)) { timing = false; return; } const el = (performance.now() - start) / 1000 * 5;
        if (el >= total) { const t10 = Math.round((total + err) * 100) / 100; $('slSw').textContent = t10.toFixed(2); meas = { c: c, t10: t10 }; timing = false; btn.disabled = false; btn.textContent = '⏱ もう 一度 はかる'; sfx('correct'); return; }
        $('slSw').textContent = el.toFixed(2); later(tick, 40); };
      tick();
    };
    bindNB('pend', () => meas && meas.c === cond() ? { L: +(+$('slL').value).toFixed(2), A: +$('slAmp').value, M: +$('slM').value, t10: meas.t10, T: r2(meas.t10 / 10) } : '⏱ で 10往復を はかってから 記録しよう');
    const draw = now => {
      if (!document.body.contains(cv)) { raf = null; return; }
      const L = +$('slL').value, A = +$('slAmp').value * D2R, M = +$('slM').value, per = T(), th = A * Math.cos(2 * Math.PI * ((now - t0) / 1000) / per);
      const px = 190, py = 18, len = 20 + L * 105, bx = px + len * Math.sin(th), by = py + len * Math.cos(th), br = 7 + M / 25;
      ctx.clearRect(0, 0, 380, 250); ctx.fillStyle = '#5a4a3a'; ctx.fillRect(110, 8, 160, 10);
      ctx.strokeStyle = '#c9c4b8'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + len + 20); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#2a2a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
      ctx.fillStyle = '#d9822b'; ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#8a4a1a'; ctx.stroke();
      ctx.fillStyle = '#2e5fa8'; ctx.font = 'bold 12px sans-serif'; ctx.fillText(L.toFixed(2) + ' m', px + 8, py + len / 2);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
  }

  // ================= ⑤ 斜面と エネルギー =================
  const G = 9.8, CM = 2.5;   // 木片の ものさし: 1cm = 2.5px
  function slopeCalc(h, th, m) { const v = Math.sqrt(2 * G * h), L = h / Math.sin(th * D2R), t = Math.sqrt(2 * L / (G * Math.sin(th * D2R))), d = 0.4 * m * h, E = m / 1000 * G * h; return { v: v, L: L, t: t, d: d, E: E }; }
  function slope() {
    let res = null, running = false; const angAt = {};
    page('slope', '<div class="sl-fig sl-pend"><canvas id="slCv" width="380" height="240"></canvas></div><div class="sl-read" id="slRead"></div>' +
      '<div class="sl-sw"><button class="sl-act" id="slRun">▶ 小球を 転がす</button></div>' +
      slider('slH', '小球を はなす 高さ', 0.1, 0.5, 0.05, 0.2, ' m') + slider('slTh', '斜面の 角度', 15, 45, 5, 30, '°') + slider('slMs', '小球の 質量', 50, 200, 50, 100, ' g'),
      '<p><b>位置エネルギー</b> = 質量 × 重力 (9.8) × 高さ。高い 所に ある 物ほど、重い 物ほど 大きい。</p><p>転がる 間に 位置エネルギーが <b>運動エネルギー</b> に 変わる。(摩擦が なければ) 合計は 一定 = <b>力学的エネルギーの 保存</b>。</p><p>斜面の 下での 速さは <b>高さだけで 決まる</b> (角度・質量に よらない)。角度が 急だと 早く 着くが、速さは 同じ。</p><p>木片の 移動距離 ∝ 小球の エネルギー → 高さにも 質量にも 比例。</p>');
    const cv = $('slCv'), ctx = cv.getContext('2d');
    const P = () => ({ h: +$('slH').value, th: +$('slTh').value, m: +$('slMs').value });
    const geo = p => { const bx = 210, by = 200, run = 150, top = by - run * Math.tan(p.th * D2R), f = p.h / 0.5; return { bx: bx, by: by, run: run, top: top, sx: bx - run * f, sy: by - (by - top) * f }; };
    function scene(p, ballX, ballY, blockX, pe, ke) {
      const g = geo(p); ctx.clearRect(0, 0, 380, 240); ctx.fillStyle = '#fbfaf5'; ctx.fillRect(0, 0, 380, 240);
      ctx.fillStyle = '#d9c8a8'; ctx.beginPath(); ctx.moveTo(g.bx - g.run, g.by); ctx.lineTo(g.bx - g.run, g.top); ctx.lineTo(g.bx, g.by); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = '#5a4a3a'; ctx.beginPath(); ctx.moveTo(0, g.by); ctx.lineTo(380, g.by); ctx.stroke();
      ctx.fillStyle = '#6a7a8a'; ctx.font = '9px sans-serif';
      for (let cm = 0; cm <= 50; cm += 2) { const x = 250 + cm * CM; if (x > 378) break; ctx.fillRect(x, g.by + 2, 1, cm % 10 ? 4 : 8); if (cm % 10 === 0) ctx.fillText(cm, x - 3, g.by + 20); }
      ctx.fillText('cm', 362, g.by + 32);
      ctx.setLineDash([3, 3]); ctx.strokeStyle = '#2e6fb8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(g.sx, g.sy); ctx.lineTo(20, g.sy); ctx.moveTo(20, g.sy); ctx.lineTo(20, g.by); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#2e6fb8'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('h=' + p.h.toFixed(2) + 'm', 24, (g.sy + g.by) / 2);
      ctx.fillStyle = '#26323d'; ctx.font = '10px sans-serif'; ctx.fillText(p.th + '°', g.bx - 34, g.by - 5);
      ctx.fillStyle = '#b08a5a'; ctx.fillRect(blockX, g.by - 18, 30, 18); ctx.strokeStyle = '#6a4a2a'; ctx.strokeRect(blockX, g.by - 18, 30, 18); ctx.fillStyle = '#fff'; ctx.font = '9px sans-serif'; ctx.fillText('木片', blockX + 6, g.by - 6);
      const br = 5 + p.m / 40; ctx.fillStyle = '#6a7a8a'; ctx.beginPath(); ctx.arc(ballX, ballY - br, br, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#2a3a4a'; ctx.stroke();
      const full = p.m / 1000 * G * 0.5, h0 = 70; ctx.fillStyle = '#26323d'; ctx.font = 'bold 10px sans-serif'; ctx.fillText('エネルギー', 290, 16);
      [['位置', pe, '#2e6fb8'], ['運動', ke, '#d0382a']].forEach((q, i) => { const x = 286 + i * 44, hh = h0 * Math.max(0, q[1]) / full; ctx.fillStyle = '#eef2f6'; ctx.fillRect(x, 24, 26, h0); ctx.fillStyle = q[2]; ctx.fillRect(x, 24 + h0 - hh, 26, hh); ctx.fillStyle = '#26323d'; ctx.font = '10px sans-serif'; ctx.fillText(q[0], x + 2, 108); });
    }
    const idle = () => { const p = P(), g = geo(p); scene(p, g.sx + 6, g.sy + 3, 250, p.m / 1000 * G * p.h, 0); };
    const show = () => { const p = P(), c = slopeCalc(p.h, p.th, p.m); $('slHV').textContent = p.h.toFixed(2); $('slThV').textContent = p.th; $('slMsV').textContent = p.m;
      $('slRead').innerHTML = res && res.k === JSON.stringify(p) ? '<span>斜面の 下での 速さ <b>' + r2(c.v) + ' m/s</b></span><span>下りる 時間 <b>' + r2(c.t) + ' 秒</b></span><span>木片の 移動距離 <b>' + r1(c.d) + ' cm</b></span><span>位置エネルギー <b>' + r2(c.E) + ' J</b></span>' : '<span>▶ を おして 転がそう</span><span>はじめの 位置エネルギー <b>' + r2(c.E) + ' J</b></span>';
      if (!running) idle(); };
    ['slH', 'slTh', 'slMs'].forEach(id => $(id).oninput = show);
    $('slRun').onclick = () => {
      if (running) return; running = true; sfx('click'); const p = P(), c = slopeCalc(p.h, p.th, p.m), g = geo(p), slow = 1.6, start = performance.now(), Et = p.m / 1000 * G * p.h;
      const tFloor = 0.5 / c.v, dpx = c.d * CM;
      const step = now => {
        if (!document.body.contains(cv)) { raf = null; running = false; return; }
        const t = (now - start) / 1000 / slow;
        if (t < c.t) { const fr = (0.5 * G * Math.sin(p.th * D2R) * t * t) / c.L, x = g.sx + (g.bx - g.sx) * fr, y = g.sy + (g.by - g.sy) * fr, pe = p.m / 1000 * G * p.h * (1 - fr); scene(p, x + 6, y + 3, 250, pe, Et - pe); }
        else if (t < c.t + tFloor) scene(p, g.bx + 38 * (t - c.t) / tFloor, g.by, 250, 0, Et);
        else { const u = Math.min(1, (t - c.t - tFloor) / 0.7), e = 1 - (1 - u) * (1 - u); scene(p, 248, g.by, 250 + dpx * e, 0, Et * (1 - e));
          if (u >= 1) { running = false; raf = null; res = { k: JSON.stringify(p) }; const hk = p.h.toFixed(2); angAt[hk] = angAt[hk] || {}; angAt[hk][p.th] = 1; sfx('correct'); show(); scene(p, 248, g.by, 250 + dpx, 0, 0);
            if (Math.abs(c.d - 16) < 1e-6) mark('slope', 0); if (Object.keys(angAt[hk]).length >= 2) mark('slope', 1); if (c.E > 0.2) mark('slope', 2); return; } }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    bindNB('slope', () => { const p = P(); if (!res || res.k !== JSON.stringify(p)) return '▶ で 転がしてから 記録しよう'; const c = slopeCalc(p.h, p.th, p.m); return { h: +p.h.toFixed(2), th: p.th, m: p.m, v: r2(c.v), d: r1(c.d) }; });
    show();
  }

  // ================= ⑥ 化学変化と 質量 =================
  const METAL = { cu: { n: '銅', r: 0.25, c0: [181, 101, 58], c1: [42, 37, 34], ox: '酸化銅 (黒)' }, mg: { n: 'マグネシウム', r: 2 / 3, c0: [200, 204, 210], c1: [246, 246, 240], ox: '酸化マグネシウム (白)' } };
  function chemMass(met, m0, k) { return m0 * (1 + METAL[met].r * (1 - Math.pow(0.25, k))); }
  function chem() {
    let mode = 'ox', met = 'cu', k = 0, hist = [], heating = false, cons = 0;
    page('chem', seg('cm', [['ox', '🔥 金属の 酸化'], ['cons', '⚖️ 質量保存']], 'ox') + '<div id="slChemBox"></div>',
      '<p>金属を 加熱すると 空気中の <b>酸素と 結びつき (酸化)</b>、結びついた 酸素の 分だけ 質量が ふえる。何回か 加熱すると 全部 結びつき、質量は それ以上 ふえない。</p><p><b>銅 : 酸素 = 4 : 1</b> (2Cu + O₂ → 2CuO、黒色)。<b>マグネシウム : 酸素 = 3 : 2</b> (2Mg + O₂ → 2MgO、白色、強い 光を 出す)。</p><p><b>質量保存の 法則</b>: 化学変化の 前後で 物質全体の 質量は 変わらない。ふたを 開けると 気体 (二酸化炭素) が にげるので 軽く なる。</p><p>NaHCO₃ + HCl → NaCl + H₂O + CO₂</p>');
    const box = () => $('slChemBox'), m0 = () => +$('slM0').value;
    const constant = () => k >= 2 && Math.abs(hist[hist.length - 1] - hist[hist.length - 2]) < 0.005;
    function oxUI() {
      box().innerHTML = seg('met', [['cu', '銅'], ['mg', 'マグネシウム']], met) + '<div class="sl-fig" id="slFig"></div><div class="sl-read" id="slRead"></div><div class="sl-sw"><button class="sl-act" id="slHeat">🔥 加熱する (1回)</button><button class="sl-act ghost" id="slReset">新しい 粉末に する</button></div>' + slider('slM0', '金属の 粉末の 質量', 0.4, 2.0, 0.2, 1.2, ' g') + '<div id="slHist"></div>';
      bindSeg('met', v => { met = v; reset(); });
      $('slM0').oninput = reset; $('slReset').onclick = () => { sfx('click'); reset(); };
      $('slHeat').onclick = () => { if (heating) return; heating = true; sfx('click'); drawOx(true); later(() => { k++; hist.push(r2(chemMass(met, m0(), k))); heating = false; drawOx(false); checkOx(); }, 900); };
      reset();
    }
    function reset() { $('slM0V').textContent = m0().toFixed(1); k = 0; hist = [r2(m0())]; heating = false; drawOx(false); }
    function drawOx(fire) {
      const M = METAL[met], fr = 1 - Math.pow(0.25, k), col = M.c0.map((c, i) => Math.round(c + (M.c1[i] - c) * fr)), mass = hist[hist.length - 1];
      let s = '<rect width="380" height="200" fill="#fbfaf5"/>';
      s += '<line x1="70" y1="150" x2="50" y2="196" stroke="#6a6a7a" stroke-width="4"/><line x1="150" y1="150" x2="170" y2="196" stroke="#6a6a7a" stroke-width="4"/><rect x="56" y="140" width="108" height="10" fill="#8a8a9a"/><path d="M60,140 l100,0" stroke="#c9c9d4" stroke-width="2" stroke-dasharray="2 2"/>';
      s += '<path d="M68,138 Q110,120 152,138 Z" fill="#c9ccd2" stroke="#7a7a8a"/><ellipse cx="110" cy="133" rx="30" ry="5" fill="rgb(' + col.join(',') + ')"/>';
      s += '<rect x="100" y="166" width="20" height="32" fill="#4a5a6a"/>' + (fire ? '<path class="sl-flame" d="M110,164 C94,152 104,140 110,150 C112,138 124,152 110,164 Z" fill="#3a8ae8" opacity=".85"/><path class="sl-flame" d="M110,164 C102,156 106,149 110,153 C112,148 118,155 110,164 Z" fill="#9ad0ff"/>' + (met === 'mg' && k === 0 ? '<circle cx="110" cy="128" r="22" fill="rgba(255,255,255,.9)"/>' : '') : '');
      s += '<text x="110" y="112" font-size="11" text-anchor="middle" fill="#26323d">' + (k === 0 ? M.n + ' (加熱前)' : fr > 0.99 ? M.ox : M.n + ' → ' + M.ox) + '</text>';
      s += '<rect x="226" y="96" width="130" height="80" rx="8" fill="#e8ebef" stroke="#8a8a9a"/><rect x="240" y="140" width="102" height="26" rx="4" fill="#1d2a22"/><text x="336" y="159" font-size="17" text-anchor="end" fill="#7aff9a" font-family="monospace">' + mass.toFixed(2) + ' g</text><text x="291" y="128" font-size="10" text-anchor="middle" fill="#5a6a7a">電子てんびん</text><rect x="246" y="86" width="90" height="10" rx="2" fill="#b8bec6"/>';
      s += '<text x="190" y="20" font-size="11" text-anchor="middle" fill="#7a7a8a">加熱 → 冷ます → はかる (皿の 質量は 引いて ある)</text>';
      $('slFig').innerHTML = '<svg viewBox="0 0 380 200" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + s + '</svg>';
      $('slRead').innerHTML = '<span>加熱 <b>' + k + ' 回</b></span><span>質量 <b>' + mass.toFixed(2) + ' g</b></span><span>結びついた 酸素 <b>' + (mass - m0()).toFixed(2) + ' g</b></span>' + (constant() ? '<span style="color:#2f8a4f"><b>✔ 質量が 変わらなく なった</b></span>' : k ? '<span>まだ 質量が ふえて いる…</span>' : '');
      const top = m0() * (1 + M.r) * 1.08, bw = 26; let hb = '<svg viewBox="0 0 340 120" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif"><text x="4" y="12" font-size="10" fill="#26323d">加熱 回数と 質量</text><line x1="30" y1="100" x2="336" y2="100" stroke="#3a3a4a"/>';
      hist.slice(-9).forEach((v, j) => { const i = Math.max(0, hist.length - 9) + j, hh = v / top * 80, x = 36 + j * (bw + 7); hb += '<rect x="' + x + '" y="' + (100 - hh) + '" width="' + bw + '" height="' + hh + '" fill="' + (i ? '#e8902a' : '#9aa8b5') + '"/><text x="' + (x + bw / 2) + '" y="' + (96 - hh) + '" font-size="8.5" text-anchor="middle">' + v.toFixed(2) + '</text><text x="' + (x + bw / 2) + '" y="112" font-size="9" text-anchor="middle" fill="#5a6a7a">' + i + '回</text>'; });
      $('slHist').innerHTML = '<div class="sl-fig">' + hb + '</svg></div>';
    }
    function checkOx() { if (!constant()) return; const mass = hist[hist.length - 1]; if (met === 'cu' && Math.abs(m0() - 1.2) < 1e-9) mark('chem', 0); if (met === 'mg' && Math.abs(mass - m0() - 0.4) < 0.006) mark('chem', 1); }
    function consUI() {
      box().innerHTML = '<div class="sl-fig" id="slFig"></div><div class="sl-read" id="slRead"></div><div class="sl-sw"><button class="sl-act" id="slTilt">容器を かたむけて 反応させる</button><button class="sl-act ghost" id="slOpen">ふたを 開ける</button><button class="sl-act ghost" id="slAgain">はじめから</button></div>';
      $('slTilt').onclick = () => { if (cons) return; sfx('click'); cons = 1; drawCons(); mark('chem', 2); };
      $('slOpen').onclick = () => { if (cons !== 1) return; sfx('click'); cons = 2; drawCons(); };
      $('slAgain').onclick = () => { sfx('click'); cons = 0; drawCons(); };
      drawCons();
    }
    function drawCons() {
      const mass = cons === 2 ? 79.56 : 80.00;
      let s = '<rect width="380" height="210" fill="#fbfaf5"/><rect x="40" y="160" width="190" height="34" rx="6" fill="#e8ebef" stroke="#8a8a9a"/><rect x="120" y="168" width="96" height="20" rx="3" fill="#1d2a22"/><text x="210" y="183" font-size="15" text-anchor="end" fill="#7aff9a" font-family="monospace">' + mass.toFixed(2) + ' g</text>';
      s += '<path d="M90,158 L90,70 Q90,58 104,52 L104,40 L136,40 L136,52 Q150,58 150,70 L150,158 Z" fill="rgba(200,230,245,.55)" stroke="#5a8ab8" stroke-width="2"/>';
      s += cons === 2 ? '<rect x="150" y="26" width="34" height="12" rx="3" fill="#d0382a" transform="rotate(25 167 32)"/>' : '<rect x="102" y="30" width="36" height="12" rx="3" fill="#d0382a"/>';
      s += '<path d="M92,158 L92,128 L148,128 L148,158 Z" fill="rgba(240,240,250,.9)"/><text x="120" y="148" font-size="9" text-anchor="middle" fill="#5a6a7a">うすい 塩酸</text>';
      s += cons ? '' : '<g transform="rotate(-12 120 110)"><rect x="112" y="80" width="14" height="44" rx="6" fill="rgba(255,255,255,.95)" stroke="#8a8a9a"/><rect x="113" y="104" width="12" height="18" rx="5" fill="#f6f2e2"/></g><text x="156" y="98" font-size="9" fill="#5a6a7a">← 炭酸水素ナトリウム</text>';
      if (cons === 1) for (let i = 0; i < 14; i++) s += '<circle class="sl-bub" style="animation-delay:' + (i * 0.17).toFixed(2) + 's" cx="' + (98 + (i * 37) % 48) + '" cy="150" r="' + (2 + i % 3) + '" fill="none" stroke="#5a8ab8"/>';
      if (cons === 2) s += '<text x="190" y="20" font-size="11" fill="#7a7a8a">シュッ… 二酸化炭素が にげた</text>';
      s += '<text x="250" y="70" font-size="12" fill="#26323d" font-weight="700">' + ['① 反応前', '② ふたを したまま', '③ ふたを 開けた'][cons] + '</text>';
      s += '<text x="250" y="92" font-size="11" fill="#26323d">' + ['80.00 g', '80.00 g → 変わらない!', '79.56 g (0.44g へった)'][cons] + '</text>';
      $('slFig').innerHTML = '<svg viewBox="0 0 380 210" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + s + '</svg>';
      $('slRead').innerHTML = ['<span>反応前の 質量 <b>80.00 g</b></span><span>ペットボトルの 中で 試験管を かたむけると 反応する</span>', '<span>反応後 <b>80.00 g</b></span><span>あわ (二酸化炭素) が 出たが、容器の 中に ある → <b>質量は 変わらない</b></span>', '<span>ふたを 開けた後 <b>79.56 g</b></span><span>にげた 二酸化炭素の 質量 <b>0.44 g</b></span>'][cons];
    }
    bindSeg('cm', v => { mode = v; v === 'ox' ? oxUI() : consUI(); });
    bindNB('chem', () => { if (mode !== 'ox') return '記録表は「金属の 酸化」で 使うよ'; if (!constant()) return k ? 'まだ 質量が 変わって いる。もう一度 加熱しよう' : '🔥 で 加熱してから 記録しよう'; const m1 = hist[hist.length - 1]; return { met: METAL[met].n, m0: r2(m0()), m1: r2(m1), o: r2(m1 - m0()) }; });
    oxUI();
  }

  // ================= ⑦ 月の 満ち欠け =================
  const PHASES = [[0, '新月'], [3, '三日月'], [7.4, '上弦の 月'], [11, '十日夜の 月 (ふくらんで いく)'], [14.8, '満月'], [18.5, '欠けて いく 月'], [22.1, '下弦の 月'], [26, '明け方の 細い 月']];
  function phaseName(d) { let best = PHASES[0]; PHASES.forEach(p => { if (Math.abs(p[0] - d) < Math.abs(best[0] - d)) best = p; }); if (d > 27.5) best = PHASES[0]; return best[1]; }
  function moon() {
    let last = null;
    page('moon', '<div class="sl-moonrow"><div class="sl-fig" id="slTop"></div><div class="sl-fig" id="slView"></div></div><div class="sl-read" id="slRead"></div>' + slider('slD', '月齢 (新月からの 日数)', 0, 29.5, 0.5, 3, ' 日'),
      '<p>月は 太陽の 光を 反射して 光る。いつも <b>太陽の 方が 半分 光って</b> いて、地球から 見える 光った 部分の 形が 変わる。</p><p>新月 → 三日月 (夕方 西) → 上弦 (夕方 南、右半分) → 満月 (真夜中 南) → 下弦 (明け方 南、左半分) → 新月。約 29.5日で 一周。</p><p>満月の とき、太陽・地球・月が 一直線に 並ぶと <b>月食</b>。新月の ときに 並ぶと <b>日食</b>。</p><p>月は 毎日 約 50分ずつ おそく のぼる。</p>');
    const upd = () => { const d = +$('slD').value; $('slDV').textContent = d; const th = d / 29.53 * 2 * Math.PI;
      $('slTop').innerHTML = topSVG(th); $('slView').innerHTML = viewSVG(th);
      const k = (1 - Math.cos(th)) / 2, when = d < 1 || d > 28.5 ? '見えない (太陽と 同じ 方向)' : d < 5 ? '夕方、西の 空に 低く' : d < 10 ? '夕方、南の 空' : d < 13 ? '夜の はじめ、南東〜南' : d < 17 ? '真夜中、南の 空 (夕方に 東から のぼる)' : d < 20 ? '夜半すぎ〜明け方' : d < 25 ? '明け方、南の 空' : '明け方、東の 空に 低く';
      $('slRead').innerHTML = '<span><b>' + phaseName(d) + '</b></span><span>光って 見える 割合 <b>' + Math.round(k * 100) + '%</b></span><span>見える ころ <b>' + when + '</b></span>';
      last = { d: d, name: phaseName(d), k: Math.round(k * 100) };
      if (Math.abs(d - 14.8) <= 0.5) mark('moon', 0); if (Math.abs(d - 7.4) <= 0.5) mark('moon', 1); if (d >= 2.5 && d <= 3.5) mark('moon', 2); };
    $('slD').oninput = upd; bindNB('moon', () => last); upd();
  }
  function topSVG(th) {
    const cx = 120, cy = 110, R = 72, ang = Math.PI + th, mx = cx + R * Math.cos(ang), my = cy + R * Math.sin(ang) * -1;
    let s = '<rect width="240" height="220" fill="#101a33"/>';
    for (let i = 0; i < 5; i++) s += '<line x1="0" y1="' + (40 + i * 35) + '" x2="26" y2="' + (40 + i * 35) + '" stroke="#ffd84a" stroke-width="1.5"/><polygon points="30,' + (40 + i * 35) + ' 24,' + (36 + i * 35) + ' 24,' + (44 + i * 35) + '" fill="#ffd84a"/>';
    s += '<text x="6" y="22" font-size="11" fill="#ffd84a">☀ 太陽の 光</text><circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="#4a5a7a" stroke-dasharray="4 4"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="15" fill="#2e6fb8"/><path d="M' + cx + ',' + (cy - 15) + ' A15,15 0 0 1 ' + cx + ',' + (cy + 15) + ' Z" fill="rgba(0,0,0,.45)"/><text x="' + cx + '" y="' + (cy + 30) + '" font-size="10" text-anchor="middle" fill="#9ab4e0">地球</text>';
    s += '<circle cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" r="10" fill="#e8e4d4"/><path d="M' + mx.toFixed(1) + ',' + (my - 10).toFixed(1) + ' A10,10 0 0 1 ' + mx.toFixed(1) + ',' + (my + 10).toFixed(1) + ' Z" fill="#3a3a48"/>';
    s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + mx.toFixed(1) + '" y2="' + my.toFixed(1) + '" stroke="#7fe0a0" stroke-width="1" stroke-dasharray="2 3"/><text x="232" y="212" font-size="10" text-anchor="end" fill="#9ab4e0">北極の 上から 見た 図 (反時計回り)</text>';
    return '<svg viewBox="0 0 240 220" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + s + '</svg>';
  }
  function viewSVG(th) {
    const cx = 80, cy = 95, r = 55, c = Math.cos(th), waxing = Math.sin(th) >= 0, rx = Math.abs(c) * r, lit = waxing ? 1 : 0;
    const d = 'M' + cx + ',' + (cy - r) + ' A' + r + ',' + r + ' 0 0 ' + lit + ' ' + cx + ',' + (cy + r) + ' A' + rx.toFixed(1) + ',' + r + ' 0 0 ' + ((c > 0) === waxing ? 0 : 1) + ' ' + cx + ',' + (cy - r) + ' Z';
    const s = '<rect width="160" height="220" fill="#101a33"/><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#2c3346"/><path d="' + d + '" fill="#f3eccb"/><text x="80" y="176" font-size="11" text-anchor="middle" fill="#9ab4e0">地球から 見た 月</text><text x="80" y="194" font-size="10" text-anchor="middle" fill="#6a7a9a">(日本から 見た 向き)</text>';
    return '<svg viewBox="0 0 160 220" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + s + '</svg>';
  }

  // ================= ⑧ 太陽の 日周運動 =================
  const PLACES = [['sapporo', '札幌', 43.1], ['tokyo', '東京', 35.7], ['naha', '那覇', 26.2], ['sing', 'シンガポール', 1.3], ['sydney', 'シドニー', -33.9], ['tromso', 'トロムソ (ノルウェー)', 69.6], ['pole', '北極点', 89.9]];
  const SEASONS = [['spring', '春分', 0], ['summer', '夏至', 23.4], ['autumn', '秋分', 0], ['winter', '冬至', -23.4]];
  function sunPos(lat, dec, t) { const H = (t - 12) * 15 * D2R, f = lat * D2R, d = dec * D2R;
    const sa = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H), a = Math.asin(Math.max(-1, Math.min(1, sa)));
    const az = Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.cos(H) * Math.sin(f)); return { alt: a / D2R, az: (az / D2R + 360) % 360 }; }
  function dirName(az) { return ['北', '北北東', '北東', '東北東', '東', '東南東', '南東', '南南東', '南', '南南西', '南西', '西南西', '西', '西北西', '北西', '北北西'][Math.round(az / 22.5) % 16]; }
  function dayInfo(lat, dec) { const x = -Math.tan(lat * D2R) * Math.tan(dec * D2R); if (x <= -1) return { polar: 'day' }; if (x >= 1) return { polar: 'night' }; const H0 = Math.acos(x) / D2R / 15; return { rise: 12 - H0, set: 12 + H0, len: 2 * H0 }; }
  function hm(h) { const m = Math.round(((h % 24) + 24) % 24 * 60); return Math.floor(m / 60) % 24 + ':' + String(m % 60).padStart(2, '0'); }
  function sky() {
    let pl = 'tokyo', se = 'summer', last = null;
    page('sky', '<label class="sl-sel">場所 <select id="slPl">' + PLACES.map(p => '<option value="' + p[0] + '"' + (p[0] === pl ? ' selected' : '') + '>' + p[1] + ' (' + (p[2] >= 0 ? '北緯 ' : '南緯 ') + Math.round(Math.abs(p[2]) * 10) / 10 + '°)</option>').join('') + '</select></label>' +
      seg('se', SEASONS.map(s => [s[0], s[1]]), se) + '<div class="sl-fig" id="slFig"></div><div class="sl-read" id="slRead"></div>' + slider('slT', '時刻 (太陽の 時刻・南中 = 12時)', 0, 24, 0.5, 12, ' 時'),
      '<p>太陽は 東から のぼり、南の 空で いちばん 高く なり (<b>南中</b>)、西に しずむ。地球が 西から 東へ <b>自転</b> して いる ため (日周運動、1時間に 15°)。</p><p><b>南中高度</b> = 90° − 緯度 + 赤緯 (夏至 +23.4°、春分・秋分 0°、冬至 −23.4°)。東京: 夏至 約 78°、春分 約 54°、冬至 約 31°。</p><p>夏は 太陽の 通り道が 北に よって 長く なり、昼が 長い。地軸が 23.4° かたむいて 公転して いるから 季節が ある。</p><p>北極圏の 夏は 一日中 しずまない <b>白夜</b>、冬は のぼらない <b>極夜</b>。南半球では 太陽は <b>北の 空</b> を 通り、6月が 冬。</p>');
    const P = () => PLACES.find(p => p[0] === pl), S = () => SEASONS.find(s => s[0] === se);
    const upd = () => { const t = +$('slT').value; $('slTV').textContent = hm(t); const p = P(), s = S(), sp = sunPos(p[2], s[2], t), di = dayInfo(p[2], s[2]), culm = 90 - Math.abs(p[2] - s[2]);
      const key = p[1] + '・' + s[1], rows = note('sky').rows.filter(r => r.key === key);
      $('slFig').innerHTML = skySVG(p[2], s[2], t, rows);
      $('slRead').innerHTML = '<span>太陽の 高度 <b>' + r1(sp.alt) + '°</b>' + (sp.alt < 0 ? ' (しずんで いる)' : '') + '</span><span>方位 <b>' + dirName(sp.az) + '</b></span><span>南中高度 <b>' + r1(culm) + '°</b>' + (p[2] < s[2] ? ' (北の 空)' : '') + '</span>' +
        (di.polar ? '<span><b>' + (di.polar === 'day' ? '白夜 — 一日中 しずまない' : '極夜 — 一日中 のぼらない') + '</b></span>' : '<span>日の出 <b>' + hm(di.rise) + '</b> 日の入り <b>' + hm(di.set) + '</b></span><span>昼の 長さ <b>' + r1(di.len) + ' 時間</b></span>');
      last = sp.alt <= 0 ? '太陽が しずんで いる 時刻は 透明半球に 記録 できないよ' : { place: p[1].replace(/ \(.*\)/, ''), season: s[1], t: t, alt: r1(sp.alt), dir: dirName(sp.az), key: key };
      if (pl === 'tokyo' && se === 'summer' && t === 12) mark('sky', 0);
      if (rows.length >= 5) mark('sky', 1);
      if ((t === 0 || t === 24) && sp.alt > 0) mark('sky', 2); };
    RUN._skyUpd = upd;
    $('slT').oninput = upd; $('slPl').onchange = () => { pl = $('slPl').value; sfx('click'); upd(); }; bindSeg('se', v => { se = v; upd(); });
    bindNB('sky', () => last);
    const rb = $('slRecBtn'), orig = rb.onclick; rb.onclick = () => { orig(); upd(); };
    upd();
  }
  function skySVG(lat, dec, t, rows) {
    const W = 380, H = 250, cx = 190, cy = 178, R = 140, ep = 22 * D2R;
    const prj = (alt, az) => { const a = alt * D2R, z = az * D2R, e = Math.cos(a) * Math.sin(z), n = Math.cos(a) * Math.cos(z), u = Math.sin(a); return [cx + R * e, cy - R * (u * Math.cos(ep) + n * Math.sin(ep))]; };
    let s = '<rect width="' + W + '" height="' + H + '" fill="#eef5fb"/><rect y="' + cy + '" width="' + W + '" height="' + (H - cy) + '" fill="#e2d8c0"/>';
    s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + R + '" ry="' + (R * Math.sin(ep)).toFixed(1) + '" fill="#f4eedc" stroke="#9a8a6a" stroke-width="1.5"/>';
    s += '<path d="M' + (cx - R) + ',' + cy + ' A' + R + ',' + R + ' 0 0 1 ' + (cx + R) + ',' + cy + '" fill="rgba(255,255,255,.35)" stroke="#8aa8c8" stroke-width="1.5"/>';
    let mer = ''; for (let a = 0; a <= 180; a += 5) { const q = a <= 90 ? prj(a, 180) : prj(180 - a, 0); mer += (a ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1); } s += '<path d="' + mer + '" fill="none" stroke="#b8c8d8" stroke-dasharray="3 3"/>';
    [['南', 180, 0, 16, 'middle'], ['北', 0, 0, -5, 'middle'], ['東', 90, 7, 4, 'start'], ['西', 270, -7, 4, 'end']].forEach(d => { const q = prj(0, d[1]); s += '<text x="' + (q[0] + d[2]).toFixed(1) + '" y="' + (q[1] + d[3]).toFixed(1) + '" font-size="13" font-weight="700" text-anchor="' + d[4] + '" fill="#5a4a2a">' + d[0] + '</text>'; });
    let up = '', dn = '', pen = null;
    for (let h = 0; h <= 24.001; h += 0.25) { const sp = sunPos(lat, dec, h), q = prj(sp.alt, sp.az), above = sp.alt >= 0, cmd = (pen === above ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1); if (above) up += cmd; else dn += cmd; pen = above; }
    s += '<path d="' + dn + '" fill="none" stroke="#c8b898" stroke-width="1.2" stroke-dasharray="2 4"/><path d="' + up + '" fill="none" stroke="#e8902a" stroke-width="2.2"/>';
    rows.forEach(r => { const sp = sunPos(lat, dec, r.t), q = prj(sp.alt, sp.az); s += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="4" fill="#26323d"/><text x="' + (q[0] + 6).toFixed(1) + '" y="' + (q[1] - 5).toFixed(1) + '" font-size="9" fill="#26323d">' + hm(r.t) + '</text>'; });
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#2e6fb8"/><text x="' + (cx + 6) + '" y="' + (cy + 12) + '" font-size="9" fill="#2e6fb8">観測者</text>';
    const sp = sunPos(lat, dec, t), q = prj(sp.alt, sp.az);
    if (sp.alt >= 0) s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" stroke="#e8902a" stroke-dasharray="3 3"/><circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="10" fill="#ffc53a" stroke="#e8902a" stroke-width="2"/>';
    else s += '<text x="' + cx + '" y="44" font-size="13" text-anchor="middle" fill="#5a6a7a">🌙 太陽は 地平線の 下</text>';
    s += '<text x="6" y="16" font-size="10" fill="#5a6a7a">透明半球 (南側の ななめ上から 見た 図) ・ ● = 記録した 点</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + s + '</svg>';
  }

  // ================= ⑨ 電磁誘導 =================
  function inductD(pole, act, n, sp) { const sign = (pole === 'N' ? 1 : -1) * (act === 'in' ? 1 : -1); return sign * Math.min(20, Math.round(n / 50 * sp)); }
  function induct() {
    let pole = 'N', pos = 0, moving = false, last = null; const leftWays = {};
    page('induct', seg('pole', [['N', 'N極を コイルに 向ける'], ['S', 'S極を コイルに 向ける']], 'N') + '<div class="sl-fig"><svg id="slInd" viewBox="0 0 380 230" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif"></svg></div><div class="sl-read" id="slRead"></div>' +
      '<div class="sl-sw"><button class="sl-act" id="slIn">▶ コイルに 入れる</button><button class="sl-act" id="slOut">◀ コイルから ぬく</button></div>' +
      slider('slN', 'コイルの 巻数', 50, 200, 50, 100, ' 回') + slider('slSp', '磁石を 動かす 速さ', 1, 5, 1, 3, ''),
      '<p>コイルの 中の <b>磁界が 変化</b> すると、コイルに 電圧が 生じて 電流が 流れる (<b>電磁誘導</b>、流れる 電流を 誘導電流 と いう)。</p><p>電流を 大きく するには: ① 磁石を <b>速く</b> 動かす ② コイルの <b>巻数を 多く</b> ③ <b>強い</b> 磁石。</p><p>向き: 入れる ↔ ぬく で 逆、N極 ↔ S極 で 逆。磁石を 止めると 電流は 流れない。</p><p>発電機・IH・非接触 充電 (スマホ・交通系ICカード) は 電磁誘導を 使って いる。</p>');
    const svg = $('slInd');
    const draw = (mx, D) => {
      const n = +$('slN').value, turns = 4 + n / 25; let s = '<rect width="380" height="230" fill="#fbfaf5"/>';
      // コイル
      s += '<rect x="196" y="58" width="120" height="44" rx="6" fill="#f0e2c8" stroke="#b08a5a"/>';
      let wind = ''; for (let i = 0; i < turns; i++) { const x = 200 + i * (112 / turns); wind += '<path d="M' + x.toFixed(1) + ',54 A5,26 0 0 1 ' + x.toFixed(1) + ',106" fill="none" stroke="#c87a2a" stroke-width="2"/>'; }
      s += '<text x="256" y="48" font-size="11" text-anchor="middle" fill="#7a5a2a">コイル ' + n + '回巻き</text>';
      // 導線と 検流計
      s += '<path d="M200,106 L200,170 L230,170 M316,106 L316,170 L286,170" fill="none" stroke="#3a3a4a" stroke-width="2.5"/>';
      s += '<path d="M228,190 A30,30 0 0 1 288,190 Z" fill="#fff" stroke="#3a3a4a" stroke-width="2"/>';
      for (let k = -20; k <= 20; k += 5) { const a = (k / 20) * 70 * D2R; s += '<line x1="' + (258 + 24 * Math.sin(a)).toFixed(1) + '" y1="' + (190 - 24 * Math.cos(a)).toFixed(1) + '" x2="' + (258 + 28 * Math.sin(a)).toFixed(1) + '" y2="' + (190 - 28 * Math.cos(a)).toFixed(1) + '" stroke="#3a3a4a"/>'; }
      const na = (D / 20) * 70 * D2R; s += '<line x1="258" y1="190" x2="' + (258 + 26 * Math.sin(na)).toFixed(1) + '" y2="' + (190 - 26 * Math.cos(na)).toFixed(1) + '" stroke="#d0382a" stroke-width="2.5"/><circle cx="258" cy="190" r="3" fill="#3a3a4a"/><text x="258" y="206" font-size="10" text-anchor="middle">検流計</text><text x="226" y="186" font-size="9">左</text><text x="284" y="186" font-size="9">右</text>';
      // 磁石
      const fr = pole === 'N' ? ['#d0382a', '#2e6fb8'] : ['#2e6fb8', '#d0382a'], lab = pole === 'N' ? ['N', 'S'] : ['S', 'N'];
      s += '<rect x="' + (mx - 40) + '" y="68" width="40" height="24" fill="' + fr[0] + '"/><rect x="' + (mx - 80) + '" y="68" width="40" height="24" fill="' + fr[1] + '"/><text x="' + (mx - 20) + '" y="85" font-size="14" fill="#fff" text-anchor="middle" font-weight="700">' + lab[0] + '</text><text x="' + (mx - 60) + '" y="85" font-size="14" fill="#fff" text-anchor="middle" font-weight="700">' + lab[1] + '</text>';
      s += wind;
      if (D) s += '<text x="190" y="24" font-size="13" text-anchor="middle" font-weight="700" fill="#d0382a">電流が 流れた! 針が ' + (D > 0 ? '右' : '左') + 'へ ' + Math.abs(D) + ' 目盛り</text>';
      svg.innerHTML = s;
    };
    const X0 = 140, X1 = 300, show = () => { $('slNV').textContent = $('slN').value; $('slSpV').textContent = $('slSp').value; draw(pos ? X1 : X0, 0);
      $('slRead').innerHTML = last ? '<span>前回: ' + esc(last.pole + '・' + last.act) + ' → 針 <b>' + (last.D > 0 ? '右 ' : '左 ') + Math.abs(last.D) + '</b></span>' : '<span>磁石を 動かすと 針が ふれるよ (止まって いる ときは 0)</span>'; };
    const move = act => {
      if (moving) return; if ((act === 'in') === !!pos) { $('slRead').innerHTML = '<span>' + (act === 'in' ? 'もう コイルの 中に 入って いるよ。ぬいてから 入れよう' : 'まだ コイルの 外だよ。まず 入れよう') + '</span>'; return; }
      moving = true; sfx('click'); const n = +$('slN').value, sp = +$('slSp').value, D = inductD(pole, act, n, sp), dur = 1400 / sp, t0 = performance.now();
      const step = now => { if (!document.body.contains(svg)) { raf = null; moving = false; return; } const u = Math.min(1, (now - t0) / dur), x = act === 'in' ? X0 + (X1 - X0) * u : X1 - (X1 - X0) * u;
        draw(x, u < 1 ? D * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.5 : 0); if (u < 1) { raf = requestAnimationFrame(step); return; }
        raf = null; moving = false; pos = act === 'in' ? 1 : 0; last = { pole: pole + '極', act: act === 'in' ? '入れる' : 'ぬく', n: n, sp: sp, D: D, a: Math.abs(D) }; show(); draw(pos ? X1 : X0, 0);
        svg.insertAdjacentHTML('beforeend', '<text x="190" y="24" font-size="13" text-anchor="middle" font-weight="700" fill="#d0382a">針が ' + (D > 0 ? '右' : '左') + 'へ ' + Math.abs(D) + ' 目盛り ふれて、0 に もどった</text>');
        if (D >= 10) mark('induct', 0); if (D < 0) { leftWays[pole + act] = 1; if (Object.keys(leftWays).length >= 2) mark('induct', 1); } if (Math.abs(D) === 20 && n === 200) mark('induct', 2); };
      raf = requestAnimationFrame(step);
    };
    $('slIn').onclick = () => move('in'); $('slOut').onclick = () => move('out');
    $('slN').oninput = show; $('slSp').oninput = show; bindSeg('pole', v => { pole = v; pos = 0; show(); });
    bindNB('induct', () => last || '磁石を 動かしてから 記録しよう'); show();
  }

  // ================= ⑩ 中和と pH =================
  function neutPH(c, v10) { const nH = c * 10 - v10 / 10, vol = 10 + v10 / 10; if (Math.abs(nH) < 1e-9) return 7; return nH > 0 ? -Math.log10(0.1 * nH / vol) : 14 + Math.log10(0.1 * -nH / vol); }
  function btb(pH) { const Y = [222, 196, 40], G = [70, 170, 90], B = [50, 110, 200]; const mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t)); const c = pH < 6 ? Y : pH < 6.8 ? mix(Y, G, (pH - 6) / 0.8) : pH <= 7.2 ? G : pH < 7.8 ? mix(G, B, (pH - 7.2) / 0.6) : B; return { rgb: 'rgb(' + c.join(',') + ')', name: pH < 6.5 ? '黄' : pH <= 7.5 ? '緑' : '青', prop: pH < 6.5 ? '酸性' : pH <= 7.5 ? '中性' : 'アルカリ性' }; }
  function neut() {
    let c = 1, v10 = 0;
    page('neut', seg('c', [['1', '塩酸 ふつうの こさ'], ['2', '塩酸 2倍の こさ']], '1') + '<div class="sl-fig" id="slFig"></div><div class="sl-read" id="slRead"></div>' +
      '<div class="sl-sw"><button class="sl-act" data-add="20">+2 mL</button><button class="sl-act" data-add="10">+1 mL</button><button class="sl-act" data-add="2">+0.2 mL (少し)</button><button class="sl-act ghost" id="slNR">はじめから</button></div>',
      '<p><b>酸性</b>: H⁺ (水素イオン) を 出す — BTB液 <b>黄</b>、pH 7 より 小さい。<b>アルカリ性</b>: OH⁻ (水酸化物イオン) を 出す — BTB液 <b>青</b>、pH 7 より 大きい。<b>中性</b>: 緑、pH 7。</p><p><b>中和</b>: H⁺ + OH⁻ → H₂O。酸と アルカリが たがいの 性質を 打ち消し合う。同時に <b>塩</b> (えん) が できる: HCl + NaOH → NaCl + H₂O。</p><p>中和点の 近くでは、少し 加えただけで pH が 大きく 変わる。</p><p>身近な 例: 胃薬 (胃酸を 中和)、酸性の 土に 石灰を まく、虫さされ。</p>');
    const upd = () => { const pH = neutPH(c, v10), b = btb(pH), v = v10 / 10;
      $('slFig').innerHTML = neutSVG(c, v10, pH, b);
      $('slRead').innerHTML = '<span>加えた 量 <b>' + v.toFixed(1) + ' mL</b></span><span>pH <b>' + pH.toFixed(1) + '</b></span><span>BTB液 <b style="color:' + b.rgb + '">' + b.name + '</b> (' + b.prop + ')</span>';
      if (c === 1 && Math.abs(pH - 7) < 1e-9) mark('neut', 0); if (c === 2 && Math.abs(pH - 7) < 1e-9) mark('neut', 1); if (pH > 7.5) mark('neut', 2); };
    $('slArea').querySelectorAll('[data-add]').forEach(bt => bt.onclick = () => { if (v10 >= 300) return; sfx('click'); v10 = Math.min(300, v10 + +bt.dataset.add); upd(); });
    $('slNR').onclick = () => { sfx('click'); v10 = 0; upd(); };
    bindSeg('c', v => { c = +v; v10 = 0; upd(); });
    bindNB('neut', () => { const pH = neutPH(c, v10); return { c: c + '倍', v: v10 / 10, pH: r1(pH), col: btb(pH).name }; }); upd();
  }
  function neutSVG(c, v10, pH, b) {
    const v = v10 / 10, nH = Math.max(0, Math.round(c * 10 - v)), nOH = Math.max(0, Math.round(v - c * 10)), nNa = Math.round(v), nCl = c * 10, nW = Math.min(c * 10, Math.round(v));
    let s = '<rect width="380" height="230" fill="#fbfaf5"/>';
    // こまごめピペット
    s += '<rect x="96" y="14" width="10" height="56" rx="3" fill="rgba(200,220,240,.7)" stroke="#7a8a9a"/><ellipse cx="101" cy="14" rx="9" ry="7" fill="#d0382a"/><path d="M98,70 L101,82 L104,70 Z" fill="rgba(200,220,240,.9)" stroke="#7a8a9a"/><text x="112" y="40" font-size="10" fill="#5a6a7a">水酸化ナトリウム水溶液</text>';
    // ビーカー
    const lv = 190 - 40 - v * 1.6; s += '<path d="M48,90 L48,196 Q48,206 58,206 L144,206 Q154,206 154,196 L154,90" fill="none" stroke="#7a8a9a" stroke-width="2.5"/><path d="M50,' + lv.toFixed(1) + ' L152,' + lv.toFixed(1) + ' L152,196 Q152,204 144,204 L58,204 Q50,204 50,196 Z" fill="' + b.rgb + '" opacity=".8"/>';
    s += '<text x="101" y="222" font-size="10" text-anchor="middle" fill="#5a6a7a">塩酸 10mL + BTB液</text>';
    // pHメーター
    s += '<rect x="168" y="150" width="62" height="40" rx="6" fill="#e8ebef" stroke="#8a8a9a"/><rect x="174" y="158" width="50" height="22" rx="3" fill="#1d2a22"/><text x="220" y="174" font-size="14" text-anchor="end" fill="#7aff9a" font-family="monospace">' + pH.toFixed(1) + '</text><text x="199" y="200" font-size="9" text-anchor="middle" fill="#5a6a7a">pHメーター</text><path d="M168,160 Q150,150 140,130" fill="none" stroke="#3a3a4a" stroke-width="1.5"/>';
    // イオンの モデル
    s += '<rect x="242" y="14" width="130" height="200" rx="10" fill="#fff" stroke="#d8e2ea"/><text x="307" y="30" font-size="10" text-anchor="middle" fill="#26323d" font-weight="700">ビーカーの 中の イオン (モデル)</text>';
    const items = []; for (let i = 0; i < nH; i++) items.push(['H⁺', '#d0382a']); for (let i = 0; i < nOH; i++) items.push(['OH⁻', '#2e6fb8']); for (let i = 0; i < nCl; i++) items.push(['Cl⁻', '#2f8a4f']); for (let i = 0; i < nNa; i++) items.push(['Na⁺', '#b0742a']); for (let i = 0; i < nW; i++) items.push(['H₂O', '#9aa8b5']);
    const per = Math.ceil(Math.sqrt(items.length / 1.35)) || 1, cw = 120 / per, ch = Math.min(22, 160 / Math.ceil(items.length / per || 1)), fs = Math.max(6, Math.min(10, cw / 2.4));
    items.forEach((it, i) => { const x = 250 + (i % per) * cw + cw / 2, y = 44 + Math.floor(i / per) * ch + ch / 2; s += '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + fs.toFixed(1) + '" text-anchor="middle" font-weight="700" fill="' + it[1] + '">' + it[0] + '</text>'; });
    s += '<text x="307" y="208" font-size="8.5" text-anchor="middle" fill="#5a6a7a">H⁺ ' + nH + ' · OH⁻ ' + nOH + ' · 水 ' + nW + '</text>';
    return '<svg viewBox="0 0 380 230" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + s + '</svg>';
  }

  // ================= ⑪ 植物の 蒸散 =================
  const TUBES = [['A', '何も ぬらない', 1, 1], ['B', '葉の 表に ワセリン', 0, 1], ['C', '葉の 裏に ワセリン', 1, 0], ['D', '葉を すべて とる', -1, -1]];
  function transpRate(tube, light, wind) { const tb = TUBES.find(x => x[0] === tube), f = (light ? 1 : 0.25) * (wind ? 1.6 : 1); return ((tb[2] === 1 ? 0.2 : 0) + (tb[3] === 1 ? 0.6 : 0) + 0.05) * f; }
  function transp() {
    let light = 1, wind = 0;
    page('transp', seg('lt', [['1', '☀ 明るい 所'], ['0', '🌑 暗い 所']], '1') + seg('wd', [['0', '風 なし'], ['1', '🌬 扇風機の 風']], '0') + '<div class="sl-fig" id="slFig"></div><div class="sl-read" id="slRead"></div>' + slider('slTm', '時間', 0, 8, 1, 0, ' 時間'),
      '<p><b>蒸散</b>: 植物の 体の 中の 水が 水蒸気に なって 出ていく こと。おもに 葉の <b>気孔</b> (2つの 孔辺細胞に かこまれた すきま) から。</p><p>気孔は ふつう 葉の <b>裏</b> に 多い → 裏からの 蒸散が 多い。</p><p>明るい・風が ある・あたたかい・かわいて いる と さかん。暗いと 気孔が 閉じて へる。</p><p>蒸散の はたらき: 根から 水を 吸い上げる 力に なる・体温を 下げる。水面に 油を うかべるのは、水面からの 蒸発を 防ぐ ため。</p>');
    const cond = () => (light ? '明るい' : '暗い') + (wind ? '・風' : '');
    const upd = () => { const t = +$('slTm').value; $('slTmV').textContent = t; const w = TUBES.map(tb => r2(transpRate(tb[0], light, wind) * t));
      $('slFig').innerHTML = transpSVG(w, light, wind);
      $('slRead').innerHTML = TUBES.map((tb, i) => '<span>' + tb[0] + ' <b>' + w[i].toFixed(2) + ' mL</b></span>').join('') + '<span>条件 <b>' + cond() + '</b></span>';
      if (light && !wind && t === 6) mark('transp', 0); if (!light && t >= 4) mark('transp', 1); if (wind && w[0] >= 4) mark('transp', 2); };
    $('slTm').oninput = upd; bindSeg('lt', v => { light = +v; upd(); }); bindSeg('wd', v => { wind = +v; upd(); });
    bindNB('transp', () => { const t = +$('slTm').value; if (!t) return '時間を すすめてから 記録しよう'; return TUBES.map(tb => ({ t: t, cond: cond(), tube: tb[0], w: r2(transpRate(tb[0], light, wind) * t) })); }); upd();
  }
  function transpSVG(w, light, wind) {
    let s = '<rect width="380" height="240" fill="' + (light ? '#fbfaf5' : '#3a4256') + '"/>';
    if (light) s += '<circle cx="356" cy="22" r="14" fill="#ffd84a"/>'; if (wind) s += '<text x="8" y="22" font-size="16">🌬</text><path d="M30,16 q20,-6 40,0 M30,24 q20,6 40,0" stroke="#7a9ab8" fill="none"/>';
    TUBES.forEach((tb, i) => { const x = 50 + i * 88, top = 108, lv = top + 14 + Math.min(80, w[i] * 12);
      // 枝と 葉
      s += '<line x1="' + x + '" y1="' + (top + 20) + '" x2="' + x + '" y2="40" stroke="#5a7a3a" stroke-width="3"/>';
      if (tb[2] !== -1) [[-1, 54], [1, 66], [-1, 80]].forEach(l => { const lx = x + l[0] * 18, ly = l[1]; s += '<ellipse cx="' + lx + '" cy="' + ly + '" rx="16" ry="7" fill="#5aa04a" transform="rotate(' + (l[0] * -20) + ' ' + lx + ' ' + ly + ')"/>' + (tb[2] === 0 ? '<ellipse cx="' + lx + '" cy="' + (ly - 1) + '" rx="13" ry="3.5" fill="rgba(255,255,255,.75)" transform="rotate(' + (l[0] * -20) + ' ' + lx + ' ' + ly + ')"/>' : '') + (tb[3] === 0 ? '<ellipse cx="' + lx + '" cy="' + (ly + 2.5) + '" rx="13" ry="3" fill="rgba(255,255,255,.75)" stroke="#c8c8c8" stroke-width=".5" transform="rotate(' + (l[0] * -20) + ' ' + lx + ' ' + ly + ')"/>' : ''); });
      // 試験管
      s += '<rect x="' + (x - 14) + '" y="' + top + '" width="28" height="104" rx="12" fill="rgba(220,235,245,.5)" stroke="#7a8a9a" stroke-width="1.5"/><rect x="' + (x - 12.5) + '" y="' + lv.toFixed(1) + '" width="25" height="' + (top + 102 - lv).toFixed(1) + '" rx="10" fill="rgba(110,170,230,.6)"/><rect x="' + (x - 12.5) + '" y="' + (lv - 3).toFixed(1) + '" width="25" height="3" fill="#e8c84a"/>';
      for (let k = 0; k <= 7; k++) s += '<line x1="' + (x + 9) + '" y1="' + (top + 14 + k * 12) + '" x2="' + (x + 14) + '" y2="' + (top + 14 + k * 12) + '" stroke="#7a8a9a" stroke-width=".8"/>';
      s += '<line x1="' + (x - 18) + '" y1="' + (top + 14) + '" x2="' + (x + 18) + '" y2="' + (top + 14) + '" stroke="#d0382a" stroke-dasharray="2 2"/>';
      s += '<text x="' + x + '" y="228" font-size="13" font-weight="700" text-anchor="middle" fill="' + (light ? '#26323d' : '#e8eef6') + '">' + tb[0] + '</text><text x="' + x + '" y="102" font-size="8.5" text-anchor="middle" fill="' + (light ? '#5a6a7a' : '#c8d2de') + '">' + tb[1].replace('葉の ', '') + '</text>'; });
    s += '<text x="' + (wind ? 80 : 8) + '" y="14" font-size="9" fill="' + (light ? '#7a7a8a' : '#c8d2de') + '">赤い 点線 = はじめの 水面 ・ 黄 = 油の 層 ・ 白 = ワセリン</text>';
    return '<svg viewBox="0 0 380 240" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + s + '</svg>';
  }

  // ================= ⑫ 流水と 堆積 =================
  const GRAINS = [['reki', 'れき', 4, 30, '#8a7a6a', 7], ['sa', 'あらい 砂', 1, 10, '#c8a86a', 4], ['fs', '細かい 砂', 0.25, 3, '#d8c48e', 2.5], ['doro', '泥', 0.05, 0.2, '#8a6a4a', 1.5]];
  function sedi() {
    let gi = 'reki', falling = false, last = null, layers = 0; const measured = {};
    page('sedi', seg('sm', [['fall', '⏱ しずむ 速さ'], ['pour', '🏞 地層を 作る']], 'fall') + '<div id="slSedBox"></div>',
      '<p>流れる 水の はたらき: <b>しん食</b> (けずる)・<b>運ぱん</b> (運ぶ)・<b>たい積</b> (つもらせる)。流れが ゆるやかに なると つもる。</p><p>大きく 重い 粒ほど 速く しずむ。1回の 流れで つもった 層は <b>下が あらく、上が 細かい</b>。</p><p>粒の 大きさ: れき (2mm 以上) > 砂 (1/16〜2mm) > 泥 (1/16mm 以下)。河口の 近くに れき・砂、沖の 深い 所に 泥。</p><p>地層を 見れば、そこが むかし 浅い 海だったか 深い 海だったかが わかる。</p>');
    const box = () => $('slSedBox');
    function fallUI() {
      box().innerHTML = seg('gr', GRAINS.map(g => [g[0], g[1]]), gi) + '<div class="sl-fig" id="slFig"></div><div class="sl-read" id="slRead"></div><div class="sl-sw"><span class="sl-swd" id="slSw">0.0</span><button class="sl-act" id="slDrop">▼ 粒を 落とす</button></div>';
      bindSeg('gr', v => { gi = v; drawFall(-1); });
      $('slDrop').onclick = drop; drawFall(-1);
    }
    function drawFall(y) {
      const g = GRAINS.find(x => x[0] === gi); let s = '<rect width="380" height="240" fill="#fbfaf5"/><rect x="150" y="20" width="60" height="206" rx="6" fill="rgba(160,200,235,.45)" stroke="#7a8a9a" stroke-width="2"/>';
      for (let k = 0; k <= 50; k += 5) { const yy = 30 + k * 3.8; s += '<line x1="210" y1="' + yy + '" x2="' + (k % 10 ? 216 : 222) + '" y2="' + yy + '" stroke="#5a6a7a"/>' + (k % 10 ? '' : '<text x="226" y="' + (yy + 3) + '" font-size="9" fill="#5a6a7a">' + k + 'cm</text>'); }
      if (y >= 0) s += '<circle cx="180" cy="' + (30 + y * 3.8).toFixed(1) + '" r="' + g[5] + '" fill="' + g[4] + '"/>';
      s += '<text x="20" y="40" font-size="12" font-weight="700" fill="#26323d">' + g[1] + '</text><text x="20" y="58" font-size="11" fill="#5a6a7a">大きさ 約 ' + g[2] + ' mm</text><circle cx="40" cy="84" r="' + g[5] * 1.6 + '" fill="' + g[4] + '"/>';
      $('slFig').innerHTML = '<svg viewBox="0 0 380 240" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + s + '</svg>';
      if (y < 0) $('slRead').innerHTML = last && last.g === g[1] ? '<span>しずむ 時間 <b>' + last.sec + ' 秒</b></span><span>速さ <b>' + last.v + ' cm/秒</b></span>' : '<span>▼ で 落とすと 50cm しずむまでの 時間を はかるよ</span>';
    }
    function drop() {
      if (falling) return; falling = true; sfx('click'); const g = GRAINS.find(x => x[0] === gi), total = 50 / g[3], ff = total > 20 ? total / 6 : 1, t0 = performance.now(), btn = $('slDrop'); btn.disabled = true;
      if (ff > 1) btn.textContent = '早送り ×' + Math.round(ff);
      const step = now => { if (!document.body.contains(btn)) { raf = null; falling = false; return; } const el = (now - t0) / 1000 * ff;
        if (el >= total) { raf = null; falling = false; btn.disabled = false; btn.textContent = '▼ 粒を 落とす'; const sec = r1(total * (1 + (Math.random() - 0.5) * 0.04)); last = { g: g[1], mm: g[2], sec: sec, v: r2(50 / sec) }; $('slSw').textContent = sec.toFixed(1); drawFall(-1); sfx('correct');
          measured[gi] = 1; if (gi === 'doro') mark('sedi', 0); if (Object.keys(measured).length >= 4) mark('sedi', 1); return; }
        $('slSw').textContent = el.toFixed(1); drawFall(el / total * 50); raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    let pouring = false;
    function pourUI() {
      box().innerHTML = '<div class="sl-fig" id="slFig"></div><div class="sl-read" id="slRead"></div><div class="sl-sw"><button class="sl-act" id="slPour">🪣 土砂を 流しこむ</button><button class="sl-act ghost" id="slPR">水そうを 空に する</button></div>';
      $('slPour').onclick = () => { if (pouring || layers >= 4) return; pouring = true; sfx('click'); const t0 = performance.now();
        const step = now => { if (!document.getElementById('slPour')) { raf = null; pouring = false; return; } const u = Math.min(1, (now - t0) / 2200); drawPour(u); if (u < 1) { raf = requestAnimationFrame(step); return; }
          raf = null; pouring = false; layers++; drawPour(-1); if (layers >= 3) mark('sedi', 2); };
        raf = requestAnimationFrame(step); };
      $('slPR').onclick = () => { sfx('click'); layers = 0; drawPour(-1); };
      drawPour(-1);
    }
    function drawPour(u) {
      let s = '<rect width="380" height="240" fill="#fbfaf5"/><rect x="40" y="40" width="300" height="186" fill="rgba(160,200,235,.35)" stroke="#7a8a9a" stroke-width="2"/>';
      const H = [10, 14, 12], bands = [['#8a7a6a', 'れき'], ['#d0b47a', '砂'], ['#8a6a4a', '泥']]; let y = 224;
      const drawSet = (k, frac) => { bands.forEach((b, j) => { const h = H[j] * Math.max(0, Math.min(1, frac * 3 - j)); if (h <= 0) return; y -= h; s += '<rect x="42" y="' + y.toFixed(1) + '" width="296" height="' + h.toFixed(1) + '" fill="' + b[0] + '"/>'; if (j === 0) for (let i = 0; i < 26; i++) s += '<circle cx="' + (48 + i * 11.3) + '" cy="' + (y + h / 2).toFixed(1) + '" r="' + (h / 3).toFixed(1) + '" fill="#6a5a4a"/>'; }); };
      for (let k = 0; k < layers; k++) drawSet(k, 1);
      if (u >= 0) { drawSet(layers, u); for (let i = 0; i < 40; i++) { const g = GRAINS[i % 4], px = 60 + (i * 53) % 270, py = 50 + ((u * 600 * g[3] / 10 + i * 13) % (y - 52)); s += '<circle cx="' + px + '" cy="' + py.toFixed(1) + '" r="' + g[5] * 0.6 + '" fill="' + g[4] + '" opacity="' + (1 - u * 0.6).toFixed(2) + '"/>'; } s += '<path d="M190,10 L190,40" stroke="#8a6a4a" stroke-width="6" opacity="' + (1 - u).toFixed(2) + '"/>'; }
      s += '<text x="346" y="222" font-size="9" fill="#5a6a7a">下</text><text x="346" y="50" font-size="9" fill="#5a6a7a">上</text>';
      $('slFig').innerHTML = '<svg viewBox="0 0 380 240" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + s + '</svg>';
      $('slRead').innerHTML = '<span>流しこんだ 回数 <b>' + layers + ' 回</b></span><span>1回ごとに 下から <b>れき → 砂 → 泥</b></span>' + (layers >= 4 ? '<span>水そうが いっぱい!</span>' : '');
    }
    bindSeg('sm', v => { v === 'fall' ? fallUI() : pourUI(); });
    bindNB('sedi', () => last ? { g: last.g, mm: last.mm, sec: last.sec, v: last.v } : '⏱ しずむ 速さ で 粒を 落としてから 記録しよう');
    fallUI();
  }

  // ================= ⑬ 露点と 湿度 =================
  function satVap(t) { const e = 6.1078 * Math.pow(10, 7.5 * t / (t + 237.3)); return 217 * e / (t + 273.15); }
  function dewPoint(a) { let lo = -20, hi = 40; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (satVap(m) < a) lo = m; else hi = m; } return (lo + hi) / 2; }
  const ROOMS = [['class', '🏫 教室', 20, 60], ['bath', '🛁 おふろ場', 26, 90], ['winter', '❄ 冬の 暖房の 部屋', 18, 35], ['summer', '🌞 夏の 午後の 部屋', 32, 70], ['ac', '🌀 エアコンの 部屋', 25, 40]];
  function dew() {
    let room = 'class', cup = 20, cooling = false; const rec = {};
    page('dew', '<label class="sl-sel">部屋 <select id="slRm">' + ROOMS.map(r => '<option value="' + r[0] + '">' + r[1] + '</option>').join('') + '</select></label><div class="sl-fig" id="slFig"></div><div class="sl-read" id="slRead"></div>' +
      '<div class="sl-sw"><button class="sl-act" id="slIce">🧊 氷水を 少し 入れて かきまぜる</button><button class="sl-act ghost" id="slDR">くみおきの 水に もどす</button></div>',
      '<p><b>飽和水蒸気量</b>: 空気 1m³ が ふくむ ことの できる 水蒸気の 最大量。気温が 高いほど 大きい (20℃ で 17.3g、30℃ で 30.4g)。</p><p><b>露点</b>: 空気を 冷やした とき、水蒸気が 水てきに 変わり始める 温度。露点の 飽和水蒸気量 = 今 空気に ふくまれて いる 水蒸気量。</p><p><b>湿度 (%)</b> = 水蒸気量 ÷ 飽和水蒸気量 × 100</p><p>コップに 金属を 使うのは 熱を よく 伝え、水温 = 表面の 空気の 温度に なる ため。くみおきの 水を 使うのは 室温と 同じ 温度から 始める ため。上昇気流で 空気が 露点まで 冷えると <b>雲</b> が できる。</p>');
    const R = () => ROOMS.find(r => r[0] === room);
    const info = () => { const r = R(), a = satVap(r[2]) * r[3] / 100, dp = dewPoint(a); return { r: r, a: a, dp: dp }; };
    const upd = () => { const o = info(), fog = cup <= o.dp + 1e-9;
      $('slFig').innerHTML = dewSVG(o.r[2], cup, fog);
      $('slRead').innerHTML = '<span>室温 <b>' + o.r[2] + ' ℃</b></span><span>コップの 水温 <b>' + cup + ' ℃</b></span><span>' + (fog ? '<b style="color:#2e6fb8">💧 表面が くもった!</b>' : 'まだ くもらない') + '</span>' + (rec[room] ? '<span>露点 <b>' + rec[room] + ' ℃</b> → 湿度 <b>' + Math.round(satVap(rec[room]) / satVap(o.r[2]) * 100) + ' %</b></span>' : '');
      if (fog && rec[room] == null) { rec[room] = cup; sfx('correct'); upd(); if (room === 'class') mark('dew', 0); if (Math.round(satVap(cup) / satVap(o.r[2]) * 100) >= 80) mark('dew', 1); if (Object.keys(rec).length >= 3) mark('dew', 2); } };
    const reset = () => { cup = R()[2]; upd(); };
    $('slRm').onchange = () => { room = $('slRm').value; sfx('click'); reset(); };
    $('slIce').onclick = () => { if (cooling || cup <= 0) return; cooling = true; sfx('click'); later(() => { cup -= 1; cooling = false; upd(); }, 350); };
    $('slDR').onclick = () => { sfx('click'); reset(); };
    bindNB('dew', () => { const o = info(); if (rec[room] == null) return 'コップが くもるまで 冷やしてから 記録しよう'; const dp = rec[room], a = r1(satVap(dp)), sat = r1(satVap(o.r[2])); return { room: o.r[1].replace(/^\S+ /, ''), T: o.r[2], dp: dp, a: a, sat: sat, hum: Math.round(a / sat * 100) }; });
    reset();
  }
  function dewSVG(T, cup, fog) {
    let s = '<rect width="380" height="230" fill="#fbfaf5"/>';
    s += '<path d="M120,60 L130,200 Q131,210 141,210 L219,210 Q229,210 230,200 L240,60 Z" fill="#c9ced6" stroke="#7a8a9a" stroke-width="2"/><path d="M123,96 L131,200 Q132,206 141,206 L219,206 Q228,206 229,200 L237,96 Z" fill="rgba(110,170,230,.55)"/>';
    s += '<rect x="196" y="18" width="8" height="150" rx="4" fill="#fff" stroke="#8a8a9a"/><circle cx="200" cy="172" r="8" fill="#d0382a"/><rect x="198" y="' + (140 - cup * 3.4).toFixed(1) + '" width="4" height="' + (32 + cup * 3.4).toFixed(1) + '" fill="#d0382a"/>';
    for (let k = 0; k <= 35; k += 5) s += '<line x1="204" y1="' + (164 - k * 3.4) + '" x2="208" y2="' + (164 - k * 3.4) + '" stroke="#5a6a7a"/><text x="210" y="' + (167 - k * 3.4) + '" font-size="8" fill="#5a6a7a">' + k + '</text>';
    s += '<line x1="160" y1="40" x2="165" y2="190" stroke="#8a8a9a" stroke-width="3"/><text x="150" y="36" font-size="9" fill="#5a6a7a">ガラス棒</text>';
    if (fog) { s += '<path d="M120,60 L130,200 Q131,210 141,210 L219,210 Q229,210 230,200 L240,60 Z" fill="rgba(255,255,255,.45)"/>'; for (let i = 0; i < 26; i++) { const yy = 70 + (i * 37) % 130, side = i % 2, xx = side ? 236 - (yy - 60) * 0.07 - 2 : 124 + (yy - 60) * 0.07 + 2; s += '<ellipse cx="' + xx.toFixed(1) + '" cy="' + yy + '" rx="2.2" ry="3" fill="rgba(120,170,220,.85)"/>'; } }
    if (cup < T) for (let i = 0; i < Math.min(6, T - cup); i++) s += '<rect x="' + (140 + i * 13) + '" y="' + (100 + (i % 2) * 6) + '" width="10" height="10" rx="2" fill="rgba(235,245,255,.9)" stroke="#aac"/>';
    s += '<text x="20" y="40" font-size="12" font-weight="700" fill="#26323d">室温 ' + T + ' ℃</text><text x="20" y="58" font-size="11" fill="#5a6a7a">金属製の コップ</text><text x="270" y="120" font-size="12" font-weight="700" fill="#d0382a">水温 ' + cup + ' ℃</text>';
    if (fog) s += '<text x="270" y="142" font-size="12" font-weight="700" fill="#2e6fb8">くもった!</text><text x="270" y="160" font-size="10" fill="#2e6fb8">この 温度 = 露点</text>';
    return '<svg viewBox="0 0 380 230" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">' + s + '</svg>';
  }

  const RUN = { circuit: circuit, lens: lens, refract: refract, pend: pend, slope: slope, chem: chem, moon: moon, sky: sky, induct: induct, neut: neut, transp: transp, sedi: sedi, dew: dew };
  function open() { showPage('pageSciLab'); home(); }
  function stats() { const d = data(); return { done: Object.keys(d.done).filter(k => MISS[k.split(':')[0]]).length, total: EXPS.length * 3, notes: Object.keys(d.nb).length }; }
  const api = { EXPS: EXPS, MISS: MISS, NB: NB, RUN: RUN, $: $, r1: r1, r2: r2, page: page, seg: seg, bindSeg: bindSeg, slider: slider, bindNB: bindNB, mark: mark, later: later, snd: k => sfx(k) };
  return { api: api, count: () => EXPS.length, openExp: id => { showPage('pageSciLab'); RUN[id] ? RUN[id]() : home(); }, open: open, stats: stats, stop: stopAnim, _lens: lensSVG, _circ: circSVG, _sun: sunPos, _snell: snell, _chem: chemMass, _slope: slopeCalc, _ph: neutPH, _dew: dewPoint, _sat: satVap, _ind: inductD };
})();

;
/* == engine/scilab2.js == */
/* engine/scilab2.js — 理科 実験室 第2弾: 中学入試に よく 出る 12実験 (SciLab.api に 足す)
 * 物理: てこ・ばね・浮力・かっ車・電磁石   化学: 水の すがた・もののとけ方・気体の 発生・ものの 燃え方   生物: 発芽・だ液   地学: 地震
 * 数値は 入試で 使われる モデル (浮力 = おしのけた 液の 重さ、P波 6km/秒・S波 3km/秒、石灰石 2.5g と 塩酸 50cm³ が ちょうど など)
 */
(function () {
  const A = SciLab.api, { EXPS, MISS, NB, RUN, $, r1, r2, page, seg, bindSeg, slider, bindNB, mark, later, snd } = A;
  const W = 380, svg = (h, s) => '<svg viewBox="0 0 ' + W + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif"><rect width="' + W + '" height="' + h + '" fill="#fbfaf5"/>' + s + '</svg>';
  const T = (x, y, s, o) => '<text x="' + x + '" y="' + y + '" font-size="' + ((o && o.s) || 11) + '" text-anchor="' + ((o && o.a) || 'middle') + '" fill="' + ((o && o.c) || '#26323d') + '" font-weight="' + ((o && o.w) || 700) + '">' + s + '</text>';
  const L = (x1, y1, x2, y2, c, w, d) => '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + (c || '#3a3a4a') + '" stroke-width="' + (w || 2) + '"' + (d ? ' stroke-dasharray="' + d + '"' : '') + '/>';
  const B = (x, y, w, h, f, st, rx) => '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + (rx == null ? 3 : rx) + '" fill="' + f + '" stroke="' + (st || 'none') + '"/>';
  const sp = (k, v) => '<span>' + k + ' <b>' + v + '</b></span>', read = a => { $('slRead').innerHTML = a.join(''); }, fig = s => { $('slFig').innerHTML = s; }, FR = '<div class="sl-fig" id="slFig"></div><div class="sl-read" id="slRead"></div>';
  const val = id => { const v = +$(id).value; $(id + 'V').textContent = v; return v; }, on = (ids, f) => ids.forEach(i => { $(i).oninput = f; });
  // before: 同じ グループの この 実験の 前に 入れる (なければ 最後)
  const add = (e, miss, nb, run) => { EXPS.push(e); MISS[e.id] = miss; NB[e.id] = nb; RUN[e.id] = run; };

  // ───── てこ ─────
  add({ id: 'lever', g: '物理', icon: '⚖️', name: 'てこの つり合い', sub: '支点からの きょりと 重さの きまりを 見つけよう', lv: '小6' },
    ['左の 4番に 30g。右の 6番で つり合わせよう', '左の 6番に 20g。右の 3番で つり合わせよう', '左を 3番 40g の まま、右の 重さと 位置を 変えて 3通り つり合わせよう'],
    { aim: '実験用てこが 水平に つり合う ときの きまりを 調べる', tools: ['実験用てこ', 'おもり (1こ 10g)', '記録用紙'],
      pre: { q: '左右の うでの 長さが ちがう ところに おもりを つるして つり合わせる。支点から 遠い ほうの おもりは?', o: ['重く する', '軽く する', '同じ 重さに する'], a: 1 },
      cols: [['a', '左 番'], ['w', '左 g'], ['m', '左 重さ×きょり'], ['b', '右 番'], ['v', '右 g'], ['n', '右 重さ×きょり']], gx: 'b', gy: 'v', grp: 'm', xl: '右の きょり (番)', yl: '右の 重さ (g)', gl: v => '左 ' + v, need: 3, xr: [0, 6], yr: [0, 120], xt: 6, yt: 6,
      tip: '左を 3番 40g に 固定して、右の 位置を 1・2・3・4・6番と 変えて つり合う 重さを さがそう',
      con: { q: '左を 変えない とき、つり合う 右の「きょり」と「重さ」の 関係は?', o: ['比例 (2倍なら 2倍)', '反比例 (2倍なら 半分)', '関係ない'], a: 1, why: 'つり合う とき 左の 重さ × きょり = 右の 重さ × きょり。左が 120 の ままなら、右は きょり 2 で 60g、3 で 40g、6 で 20g。かけた 答えが いつも 120 → 反比例。' } },
    () => {
      page('lever', FR + slider('slA', '左の 位置', 1, 6, 1, 3, ' 番') + slider('slP', '左の 重さ', 10, 60, 10, 40, ' g') + slider('slB', '右の 位置', 1, 6, 1, 2, ' 番') + slider('slQ', '右の 重さ', 10, 120, 10, 30, ' g'),
        '<p><b>てこの きまり</b>: 左の 重さ × 支点からの きょり = 右の 重さ × 支点からの きょり (この かけ算を <b>モーメント</b> と いう)。</p><p>おもりが いくつも ある ときは、左回りの 合計 = 右回りの 合計。</p><p><b>棒を ささえる 力</b>: 上向きの 力の 合計 = 下向きの 力の 合計。支点に かかる 力も わすれずに。</p><p>身近な 例: はさみ (支点が 中)・せんぬき (作用点が 中)・ピンセット (力点が 中)。</p>');
      const set = new Set(); let last = null;
      const upd = () => { const a = val('slA'), w = val('slP'), b = val('slB'), v = val('slQ'), m = a * w, n = b * v, th = Math.max(-14, Math.min(14, (n - m) / 14)), ok = m === n; last = { a: a, w: w, m: m, b: b, v: v, n: n };
        const cx = 190, cy = 60, R = Math.PI / 180, P = (d, y) => [cx + d * Math.cos(th * R) - y * Math.sin(th * R), cy + d * Math.sin(th * R) + y * Math.cos(th * R)], hang = (d, g, c) => { const p = P(d, 0), k = g / 10; let s = L(p[0], p[1], p[0], p[1] + 14, '#7a7a8a', 1.5); for (let i = 0; i < k; i++) s += B(p[0] - 11, p[1] + 14 + i * 9.6, 22, 9, c, '#5a4a2a', 2); return s + T(p[0], p[1] + 28 + k * 9.6, g + 'g', { s: 12 }); };
        let s = '<path d="M176,206 L204,206 L194,62 L186,62 Z" fill="#8a9ab0"/>' + B(150, 204, 80, 10, '#6a7a90') + '<g transform="rotate(' + r2(th) + ' ' + cx + ' ' + cy + ')">' + B(24, 52, 332, 16, '#e8d2a0', '#a07a3a', 4) + [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].map(k => T(cx + k * 26, 64, Math.abs(k), { s: 11, c: '#6a4a1a' })).join('') + '</g>' + '<circle cx="190" cy="60" r="7" fill="#d0382a"/>' + hang(-a * 26, w, '#e0a040') + hang(b * 26, v, '#5a9ad0') + T(190, 30, ok ? '⭕ つり合った!' : n > m ? '右に かたむく ↘' : '↙ 左に かたむく', { s: 15, c: ok ? '#2f8a4f' : '#d0382a' });
        fig(svg(220, s)); read([sp('左', w + 'g × ' + a + ' = ' + m), sp('右', v + 'g × ' + b + ' = ' + n), '<span><b style="color:' + (ok ? '#2f8a4f' : '#d0382a') + '">' + (ok ? 'つり合って いる' : 'つり合って いない') + '</b></span>']);
        if (ok && a === 4 && w === 30 && b === 6) mark('lever', 0); if (ok && a === 6 && w === 20 && b === 3) mark('lever', 1); if (ok && a === 3 && w === 40) { set.add(b); if (set.size >= 3) mark('lever', 2); } };
      on(['slA', 'slP', 'slB', 'slQ'], upd); bindNB('lever', () => (last.m === last.n ? last : 'つり合った ときだけ 記録できるよ')); upd();
    });

  // ───── ばね ─────
  add({ id: 'spring', g: '物理', icon: '🪀', name: 'ばねの のび', sub: '直列・並列で のび方は どう 変わる?', lv: '小6' },
    ['1本の ばねを ちょうど 5cm のばそう', '直列 2本で、全体の のびを 12cm に しよう', '並列 2本で、1本の とき 30g と 同じ のびに しよう'],
    { aim: 'おもりの 重さと ばねの のびの 関係、つなぎ方に よる ちがいを 調べる', tools: ['ばね 2本 (自然の 長さ 10cm・10g で 1cm のびる)', 'おもり', 'ものさし', 'スタンド'],
      pre: { q: '同じ ばね 2本を 並列に して 同じ おもりを つるすと、のびは 1本の ときの?', o: ['2倍', '同じ', '半分'], a: 2 },
      cols: [['m', 'つなぎ方'], ['w', '重さ g'], ['e', '1本の のび cm'], ['t', '全体の のび cm']], gx: 'w', gy: 't', grp: 'm', xl: 'おもりの 重さ (g)', yl: '全体の のび (cm)', gl: v => v, need: 5, xr: [0, 100], yr: [0, 20], yt: 4,
      tip: 'つなぎ方を 1つ 決めて 重さを 変え、つぎに つなぎ方を 変えて くらべよう',
      con: { q: 'グラフから わかる ことは?', o: ['のびは 重さに 比例し、直列は 2倍・並列は 半分に なる', 'のびは 重さに 関係ない', '直列も 並列も 同じ のびに なる'], a: 0, why: 'ばねの のびは 重さに 比例 (フックの 法則)。直列では どちらの ばねにも 全部の 重さが かかる → 全体の のびは 2倍。並列では 重さを 半分ずつ 分ける → のびは 半分。' } },
    () => {
      let mode = '1本', last = null; page('spring', seg('m', [['1本', '1本'], ['直列', '直列 2本'], ['並列', '並列 2本']], '1本') + FR + slider('slW', 'おもり', 0, 100, 10, 20, ' g'),
        '<p><b>のび = 重さに 比例</b>。ばねの 長さ = 自然の 長さ + のび。問題が「長さ」を 聞いて いるか「のび」を 聞いて いるか、必ず 確かめる。</p><p><b>直列</b>: どの ばねにも 同じ 重さ。<b>並列</b>: 重さを 本数で 分ける。</p><p>ばねを 半分の 長さに 切ると、のびも 半分に なる (かたく なる)。</p>');
      const upd = () => { const w = val('slW'), e = w / 10 / (mode === '並列' ? 2 : 1), t = mode === '直列' ? e * 2 : e; last = { m: mode, w: w, e: e, t: t }; const k = 5.4;
        const coil = (x, y, len) => { let d = 'M' + x + ',' + y + ' l0,6'; const n = 9, st = (len - 12) / n; for (let i = 0; i < n; i++) d += ' l' + (i % 2 ? -18 : i ? 18 : 9) + ',' + r2(st); return '<path d="' + d + ' L' + x + ',' + r1(y + len) + '" fill="none" stroke="#5a7a9a" stroke-width="2.4" stroke-linejoin="round"/>'; };
        let s = B(60, 8, 190, 9, '#8a6a4a'), bot; const y0 = 17, len = (10 + e) * k;
        if (mode === '1本') { s += coil(150, y0, len); bot = y0 + len; } else if (mode === '直列') { const q = 0.62; s += coil(150, y0, len * q) + '<circle cx="150" cy="' + r1(y0 + len * q) + '" r="3" fill="#d0382a"/>' + coil(150, y0 + len * q, len * q); bot = y0 + len * q * 2; } else { s += coil(120, y0, len) + coil(180, y0, len) + L(116, y0 + len, 184, y0 + len, '#6a4a2a', 5); bot = y0 + len; }
        const h = 10 + w * .34; s += w ? L(150, bot, 150, bot + 8, '#5a5a6a', 1.5) + B(150 - h * .7, bot + 8, h * 1.4, h, '#e0a040', '#8a5a1a') + T(150, bot + 12 + h / 2, w + 'g', { s: 11 }) : ''; s += T(300, 60, '1本の のび', { c: '#5a6a7a' }) + T(300, 80, r1(e) + ' cm', { s: 17, c: '#2e6fb8' }) + T(300, 112, '全体の のび', { c: '#5a6a7a' }) + T(300, 132, r1(t) + ' cm', { s: 17, c: '#d0382a' }) + T(300, 164, 'ばね 1本の 長さ', { c: '#5a6a7a' }) + T(300, 184, r1(10 + e) + ' cm', { s: 15 });
        fig(svg(232, s)); read([sp('重さ', w + ' g'), sp('1本に かかる 重さ', w / (mode === '並列' ? 2 : 1) + ' g'), sp('全体の のび', r1(t) + ' cm')]); if (mode === '1本' && w === 50) mark('spring', 0); if (mode === '直列' && w === 60) mark('spring', 1); if (mode === '並列' && w === 60) mark('spring', 2); };
      on(['slW'], upd); bindSeg('m', v => { mode = v; upd(); }); bindNB('spring', () => (last.w ? last : 'おもりを つるしてから 記録しよう')); upd();
    });

  // ───── 浮力 ─────
  const LQ = { w: ['水', 1, 'rgba(110,170,230,.5)'], s: ['こい 食塩水', 1.2, 'rgba(150,190,200,.65)'], e: ['アルコール', .8, 'rgba(200,190,240,.5)'] }, OB = { al: ['アルミニウム', 270, '#c2cad4'], fe: ['鉄', 790, '#8a8f98'], wd: ['木', 60, '#c89858'] };
  add({ id: 'buoy', g: '物理', icon: '🛟', name: '浮力', sub: '水に しずめると ばねばかりは 何g に なる?', lv: '小6' },
    ['アルミニウムを 水に 半分 (50cm³) しずめて 浮力を はかろう', '木を 水に 入れて、うく 位置を 見つけよう', 'こい 食塩水で、120g の 浮力を 出そう'],
    { aim: '物を 液体に しずめた ときの 浮力の 大きさが 何で 決まるかを 調べる', tools: ['ばねばかり', '同じ 形の 物体 (100cm³)', 'ビーカー', '水・食塩水・アルコール'],
      pre: { q: '同じ 大きさの 鉄と アルミニウムを 全部 水に しずめる。浮力が 大きいのは?', o: ['鉄', 'アルミニウム', '同じ'], a: 2 },
      cols: [['o', '物体'], ['q', '液体'], ['v', 'しずめた 体積 cm³'], ['r', 'ばねばかり g'], ['f', '浮力 g']], gx: 'v', gy: 'f', grp: 'q', xl: 'しずめた 体積 (cm³)', yl: '浮力 (g)', gl: v => v, need: 4, xr: [0, 100], yr: [0, 120], yt: 6,
      tip: '水で 体積を 3つ、つぎに 液体を 変えて くらべよう。鉄と アルミニウムも くらべてね',
      con: { q: '浮力の 大きさは 何に 等しい?', o: ['おしのけた 液体の 重さ', '物体の 重さ', 'しずめた 深さ'], a: 0, why: '浮力 = 物体が おしのけた 液体の 重さ = しずめた 体積 × 液体の 1cm³の 重さ (アルキメデスの 原理)。水なら 100cm³ で 100g。物体が 鉄でも アルミでも 同じ。全部 しずんだ あとは、深く しても 変わらない。' } },
    () => {
      let q = 'w', o = 'al', last = null; page('buoy', seg('o', [['al', 'アルミ 270g'], ['fe', '鉄 790g'], ['wd', '木 60g']], 'al') + seg('q', [['w', '💧 水'], ['s', '🧂 食塩水'], ['e', 'アルコール']], 'w') + FR + slider('slV', '下げる (しずめる 体積)', 0, 130, 10, 0, ' cm³'),
        '<p><b>浮力 (g) = しずんだ 部分の 体積 (cm³) × 液体 1cm³の 重さ (g)</b></p><p>ばねばかりの 目もり = 物体の 重さ − 浮力。</p><p><b>うく とき</b>: 浮力 = 物体の 重さ。だから 60g の 木は 水なら 60cm³ だけ しずむ。食塩水なら 60 ÷ 1.2 = 50cm³。</p><p><b>台ばかり</b>の 目もりは、つるした まま しずめると 浮力の 分だけ ふえる。</p>');
      const upd = () => { const d = val('slV'), ob = OB[o], lq = LQ[q], fl = ob[1] / lq[1], v = Math.min(100, d, fl), f = r1(v * lq[1]), rd = r1(Math.max(0, ob[1] - f)), afl = fl < 100 && d >= fl; last = { o: ob[0], q: lq[0], v: r1(v), r: rd, f: f };
        const lv = 108, top = lv - 60 + Math.min(d, afl ? fl : 130) * .6, X = 100; let s = B(X - 10, 6, 20, 34, '#fff', '#5a6a7a', 4) + T(X + 16, 28, rd + ' g', { s: 16, a: 'start', c: '#d0382a' }) + L(X, 40, X, top, '#5a6a7a', 1.6, afl ? '3 3' : ''); s += '<path d="M40,84 L40,212 L160,212 L160,84" fill="none" stroke="#7a8a9a" stroke-width="2.5"/>' + B(X - 20, top, 40, 60, ob[2], '#4a4a5a', 3) + '<rect x="41" y="' + lv + '" width="118" height="103" fill="' + lq[2] + '"/>' + T(X, 206, lq[0], { c: '#2e5f8a' });
        const bx = 262, bar = (x, h, c, t, n) => B(x - 22, 196 - h, 44, h, c) + T(x, 190 - h, n, { s: 12 }) + T(x, 210, t, { s: 10 }), k = 120 / Math.max(ob[1], 120); s += bar(bx - 48, ob[1] * k, '#b8bec8', '物体の 重さ', ob[1] + 'g') + bar(bx + 6, f * k, '#5a9ad0', '浮力', f + 'g') + bar(bx + 60, rd * k, '#e07a5a', 'はかり', rd + 'g') + (afl ? T(262, 30, '🛟 ういた! 浮力 = 重さ', { s: 13, c: '#2f8a4f' }) : '');
        fig(svg(222, s)); read([sp('しずんだ 体積', r1(v) + ' cm³'), sp('浮力', f + ' g'), sp('ばねばかり', rd + ' g')]); if (o === 'al' && q === 'w' && v === 50) mark('buoy', 0); if (o === 'wd' && q === 'w' && afl) mark('buoy', 1); if (q === 's' && f === 120) mark('buoy', 2); };
      on(['slV'], upd); bindSeg('o', v => { o = v; upd(); }); bindSeg('q', v => { q = v; upd(); }); bindNB('buoy', () => (last.v ? last : '液体に しずめてから 記録しよう')); upd();
    });

  // ───── かっ車 ─────
  const PU = { a: ['定かっ車', 1], b: ['動かっ車', 2], c: ['動かっ車 2つ', 4] };
  add({ id: 'pulley', g: '物理', icon: '🏗️', name: 'かっ車', sub: '力は 半分、ひく 長さは? 仕事の 原理', lv: '小6' },
    ['動かっ車で 400g の 荷物を 20cm 持ち上げよう', 'おもり 400g を ちょうど 100g の 力で 持ち上げよう', '定かっ車で 力と 長さを 確かめよう (20cm 以上 上げる)'],
    { aim: 'かっ車の 使い方と、ひく 力・ひく 長さの 関係を 調べる', tools: ['定かっ車', '動かっ車 (軽い もの)', 'ひも', 'ばねばかり', '荷物'],
      pre: { q: '動かっ車を 1つ 使うと、ひもを ひく 長さは 荷物が 上がる 高さの?', o: ['半分', '同じ', '2倍'], a: 2 },
      cols: [['m', 'かっ車'], ['w', '荷物 g'], ['F', 'ひく 力 g'], ['h', '上がった 高さ cm'], ['l', 'ひいた 長さ cm'], ['j', '力 × 長さ']], gx: 'l', gy: 'F', grp: 'w', xl: 'ひいた 長さ (cm)', yl: 'ひく 力 (g)', gl: v => v + 'g', need: 3, xr: [0, 120], yr: [0, 800], xt: 6, yt: 4,
      tip: '荷物の 重さと 上げる 高さを 同じに して、3種類の かっ車を くらべよう',
      con: { q: '同じ 荷物を 同じ 高さまで 上げた とき、「力 × ひいた 長さ」は?', o: ['どの かっ車でも 同じ', '定かっ車が いちばん 小さい', '動かっ車が いちばん 小さい'], a: 0, why: '力が 半分に なると、ひく 長さは 2倍。かけた 答え (仕事) は 変わらない = 仕事の 原理。荷物を ささえて いる ひもの 本数を 数えると、力 = 重さ ÷ 本数、長さ = 高さ × 本数。' } },
    () => {
      let k = 'a', last = null; page('pulley', seg('k', [['a', '定かっ車'], ['b', '動かっ車'], ['c', '動かっ車 2つ']], 'a') + FR + slider('slW', '荷物', 200, 800, 200, 400, ' g') + slider('slH', '上げる 高さ', 0, 30, 5, 0, ' cm'),
        '<p><b>定かっ車</b>: 力の 向きだけ 変わる。力も 長さも 同じ。<b>動かっ車</b>: 荷物を 2本の ひもで ささえる → 力は 半分、長さは 2倍。</p><p>かっ車に 重さが ある ときは (荷物 + 動かっ車) ÷ 本数。</p><p><b>輪じく</b>も てこの 仲間: 半径 × 力 が つり合う。</p>');
      const upd = () => { const w = val('slW'), h = val('slH'), n = PU[k][1], F = w / n, l = h * n; last = { m: PU[k][0], w: w, F: F, h: h, l: l, j: F * l }; const pu = (x, y, c) => '<circle cx="' + x + '" cy="' + y + '" r="16" fill="' + (c || '#dfe6ee') + '" stroke="#5a6a7a" stroke-width="2.5"/><circle cx="' + x + '" cy="' + y + '" r="3" fill="#3a3a4a"/>', up = h * 2.2, R = '#c8553d';
        let s = B(30, 6, 250, 9, '#8a6a4a'); const load = (x, y) => L(x, y - 14, x, y, '#5a5a6a', 2) + B(x - 24, y, 48, 34, '#e0a040', '#8a5a1a') + T(x, y + 21, w + 'g', { s: 12 }), hand = (x, y) => T(x, y + 14, '✋', { s: 22 }) + T(x, y + 36, F + 'g', { s: 14, c: '#d0382a' });
        if (n === 1) { const y = 150 - up; s += L(150, 15, 150, 40, '#5a6a7a') + pu(150, 46) + L(134, 46, 134, y - 14, R) + load(134, y) + L(166, 46, 166, 80 + up * .9, R) + hand(166, 80 + up * .9); }
        else if (n === 2) { const y = 132 - up; s += L(74, 15, 74, y, R) + pu(90, y) + L(106, y, 106, 46, R) + L(122, 15, 122, 40, '#5a6a7a') + pu(122, 46) + L(138, 46, 138, 78 + up * 1.2, R) + hand(138, 78 + up * 1.2) + load(90, y + 30); }
        else { const y = 132 - up; s += L(64, 15, 64, y, R) + pu(80, y) + L(96, y, 96, 46, R) + pu(112, 46) + L(128, 46, 128, y, R) + pu(144, y) + L(160, y, 160, 46, R) + pu(176, 46) + L(192, 46, 192, 74 + up * 1.3, R) + hand(192, 74 + up * 1.3) + L(80, y + 16, 144, y + 16, '#5a5a6a', 4) + load(112, y + 32) + L(112, 15, 112, 30, '#5a6a7a') + L(176, 15, 176, 30, '#5a6a7a'); }
        s += T(310, 60, 'ささえる ひも', { c: '#5a6a7a' }) + T(310, 82, n + ' 本', { s: 18, c: R }) + T(310, 114, 'ひいた 長さ', { c: '#5a6a7a' }) + T(310, 136, l + ' cm', { s: 18, c: '#2e6fb8' }); fig(svg(226, s)); read([sp('ひく 力', F + ' g'), sp('ひいた 長さ', l + ' cm'), sp('力 × 長さ', F * l)]);
        if (k === 'b' && w === 400 && h === 20) mark('pulley', 0); if (w === 400 && F === 100 && h > 0) mark('pulley', 1); if (k === 'a' && h >= 20) mark('pulley', 2); };
      on(['slW', 'slH'], upd); bindSeg('k', v => { k = v; upd(); }); bindNB('pulley', () => (last.h ? last : '荷物を 持ち上げてから 記録しよう')); upd();
    });

  // ───── 電磁石 ─────
  add({ id: 'emag', g: '物理', icon: '🧷', name: '電磁石', sub: 'まき数・電流・鉄しんで 強さは どう 変わる?', lv: '小5' },
    ['クリップを 20こ 以上 つけよう', '鉄しんを ぬいて 強さを くらべよう', '電池 2こ 直列と 並列を くらべよう'],
    { aim: '電磁石の 強さが 何で 決まるかを 調べる', tools: ['エナメル線の コイル (100回・200回)', '鉄しん', 'かん電池 1〜3こ', '電流計', 'クリップ'],
      pre: { q: '電池を 2こ 並列に つなぐと、電池 1この ときと くらべて 電磁石は?', o: ['強く なる', 'ほとんど 同じ', '弱く なる'], a: 1 },
      cols: [['n', 'まき数 回'], ['b', '電池'], ['c', '鉄しん'], ['I', '電流 A'], ['k', 'クリップ こ']], gx: 'I', gy: 'k', grp: 'n', xl: '電流 (A)', yl: 'クリップの 数', gl: v => v + '回', need: 4, xr: [0, 3], yr: [0, 40], xt: 6, yt: 4,
      tip: '調べる 条件を 1つだけ 変えよう。まず まき数を 同じに して 電池の 数を 変える',
      con: { q: '「まき数」と 強さの 関係を 調べる とき、同じに して おく ものは?', o: ['まき数', '電流と 鉄しん', '何も そろえなくて よい'], a: 1, why: '調べたい 条件だけを 変えて、ほかは そろえる (対照実験)。電磁石は 電流が 大きいほど・まき数が 多いほど 強い。電池の 向きを 逆に すると N極と S極が 入れかわる。' } },
    () => {
      let n = 100, b = '1', c = 1, last = null; const seen = {}; page('emag', seg('n', [['100', '100回まき'], ['200', '200回まき']], '100') + seg('b', [['1', '電池 1こ'], ['2s', '2こ 直列'], ['3s', '3こ 直列'], ['2p', '2こ 並列']], '1') + seg('c', [['1', '鉄しん あり'], ['0', '鉄しん なし']], '1') + FR,
        '<p><b>強く する 方法</b>: ① 電流を 大きく する (電池を 直列に ふやす) ② まき数を ふやす ③ 鉄しんを 入れる。</p><p>まき数を くらべる ときは、エナメル線の <b>全体の 長さ</b>を 同じに する (線が 長いと 電流が へる から)。</p><p><b>極の 向き</b>: 電流の 向きに 右手の 4本の 指を 合わせると、親指の 向きが N極。</p>');
      const upd = () => { const I = { 1: 1, '2s': 2, '3s': 3, '2p': 1 }[b], k = Math.round(I * n / 100 * 6 * (c ? 1 : .08)), bt = { 1: '1こ', '2s': '2こ 直列', '3s': '3こ 直列', '2p': '2こ 並列' }[b]; last = { n: n, b: bt, c: c ? 'あり' : 'なし', I: I, k: k };
        let s = c ? B(92, 62, 190, 20, '#8a8f98', '#5a5f68', 4) : B(112, 64, 150, 16, '#f4efe4', '#c8b898', 4); const m = n === 200 ? 26 : 13; for (let i = 0; i < m; i++) { const x = 118 + i * (138 / m); s += '<path d="M' + r1(x) + ',56 q5,16 0,32" fill="none" stroke="#c86a2a" stroke-width="' + (n === 200 ? 3 : 4) + '"/>'; } s += '<path d="M118,56 L118,24 L30,24 L30,60 M256,56 L256,14 L20,14 L20,60" fill="none" stroke="#c86a2a" stroke-width="2"/>'; const nb = b === '1' ? 1 : +b[0]; for (let i = 0; i < nb; i++) { const p = b === '2p'; s += B(p ? 8 + i * 22 : 12, p ? 60 : 60 + i * 34, p ? 18 : 26, 32, '#3a7a4a', '#22502c', 3) + B(p ? 8 + i * 22 : 12, p ? 60 : 60 + i * 34, p ? 18 : 26, 8, '#d8b040'); }
        const vis = Math.min(40, k); for (let i = 0; i < vis; i++) { const sd = i % 2, row = Math.floor(i / 2), x = (sd ? 282 : 92) + ((row % 4) - 1.5) * 13, y = 88 + Math.floor(row / 4) * 21; s += '<path d="M' + r1(x) + ',' + y + ' v14 a3.4,3.4 0 0 0 6.8,0 v-11 a2.3,2.3 0 0 0 -4.6,0 v9" fill="none" stroke="#5a7ab0" stroke-width="1.7"/>'; } s += T(92, 50, c ? 'N' : '', { s: 15, c: '#d0382a' }) + T(284, 50, c ? 'S' : '', { s: 15, c: '#2e6fb8' }) + T(190, 130, 'クリップ ' + k + ' こ', { s: 17 }) + T(190, 152, '電流 ' + I + ' A', { s: 13, c: '#2f8a4f' });
        fig(svg(206, s)); read([sp('電流', I + ' A'), sp('まき数', n + '回'), sp('クリップ', k + 'こ')]); seen[b] = 1; if (k >= 20) mark('emag', 0); if (!c) mark('emag', 1); if (seen['2s'] && seen['2p']) mark('emag', 2); };
      bindSeg('n', v => { n = +v; upd(); }); bindSeg('b', v => { b = v; upd(); }); bindSeg('c', v => { c = +v; upd(); }); bindNB('emag', () => last); upd();
    });

  // ───── 水の すがた ─────
  const CP = 2000;   // 1分間に あたえる 熱 (cal)
  function waterT(m, t) { let q = CP * t; const a = m * .5 * 20, b = m * 80, c = m * 100; if (q < a) return [-20 + q / (m * .5), '氷']; q -= a; if (q < b) return [0, '氷 + 水', q / b]; q -= b; if (q < c) return [q / m, '水']; return [100, '水 + 水蒸気 (ふっとう)']; }
  add({ id: 'heat', g: '化学', icon: '🧊', name: '水の すがたと 温度', sub: '−20℃の 氷を あたため続けると グラフは?', lv: '小4' },
    ['0℃の まま 温度が 上がらない 時間を 見つけよう', '100℃で ふっとう させよう', '氷を 200g に して、とけ終わる 時間を くらべよう'],
    { aim: '氷を 一定の 強さで 熱した ときの 温度と すがたの 変化を 調べる', tools: ['くだいた 氷', 'ビーカー', '温度計', 'ヒーター (1分に 2000カロリー)', 'ふっとう石'],
      pre: { q: '氷が とけて いる 間、温度は?', o: ['どんどん 上がる', '0℃の まま 変わらない', '下がる'], a: 1 },
      cols: [['m', '氷 g'], ['t', '時間 分'], ['T', '温度 ℃'], ['s', 'すがた']], gx: 't', gy: 'T', grp: 'm', xl: '熱した 時間 (分)', yl: '温度 (℃)', gl: v => v + 'g', need: 6, xr: [0, 20], yr: [0, 100], xt: 5,
      tip: '1分ごとに 記録しよう。温度が 変わらない ところに 注目!',
      con: { q: '氷が とけて いる 間 温度が 上がらないのは なぜ?', o: ['熱が 氷を 水に 変える ために 使われる から', 'ヒーターが 止まる から', '氷が 熱を はね返す から'], a: 0, why: '0℃の 氷 1g を 0℃の 水に 変えるには 約 80 カロリーが 必要。その 間 温度は 変わらない (融点 0℃)。100℃でも 同じ ことが 起こる (沸点)。水が 氷に なると 体積は 約 1.1倍、水蒸気に なると 約 1700倍。' } },
    () => {
      let m = 100, last = null; page('heat', seg('m', [['100', '氷 100g'], ['200', '氷 200g']], '100') + FR + slider('slT', '熱した 時間', 0, 20, .5, 0, ' 分'),
        '<p><b>固体 → 液体</b>: 融解 (0℃)。<b>液体 → 気体</b>: 沸騰 (100℃)・蒸発 (何℃でも 表面から)。</p><p><b>熱量 (カロリー) = 水の 重さ (g) × 上がった 温度 (℃)</b>。</p><p>ビーカーの 水から 出る あわは <b>水蒸気</b>。湯気は 水蒸気が 冷えて できた <b>小さな 水の つぶ</b> (液体)。</p>');
      const upd = () => { const t = val('slT'), a = waterT(m, t), tp = r1(a[0]); last = { m: m, t: t, T: tp, s: a[1] }; const h = m === 200 ? 80 : 50, mix = a[2] || 0, ice = a[1] === '氷' ? 1 : a[1] === '氷 + 水' ? 1 - mix : 0;
        let s = '<path d="M40,50 L40,170 L150,170 L150,50" fill="none" stroke="#7a8a9a" stroke-width="2.5"/>' + B(41, 169 - h, 108, h, ice === 1 ? 'rgba(210,232,248,.5)' : 'rgba(110,170,230,.55)', '', 0); for (let i = 0; i < Math.round(ice * (m / 100) * 8); i++) s += B(48 + (i % 4) * 25, 150 - Math.floor(i / 4) * 20 - (ice < 1 ? 10 : 0), 18, 16, 'rgba(240,250,255,.95)', '#9ac', 4); if (tp >= 100) for (let i = 0; i < 9; i++) s += '<circle cx="' + (54 + i * 11) + '" cy="' + (130 + (i * 17) % 32) + '" r="' + (3 + i % 3 * 2) + '" fill="rgba(255,255,255,.8)" stroke="#8ab"/>'; if (tp >= 100) s += T(95, 40, '♨️', { s: 24 });
        s += B(30, 176, 130, 12, '#6a5a5a') + T(95, 206, '🔥 1分に 2000カロリー', { s: 10, c: '#a0502a' }); const X = v => 200 + v / 20 * 160, Y = v => 160 - (v + 20) / 120 * 130; s += B(200, 30, 160, 130, '#fff', '#d8e2ea', 0) + L(200, Y(0), 360, Y(0), '#9ac', 1, '3 3') + L(200, Y(100), 360, Y(100), '#e8a080', 1, '3 3') + T(194, Y(0) + 4, '0', { a: 'end', s: 9 }) + T(194, Y(100) + 4, '100', { a: 'end', s: 9 }) + T(280, 176, '時間 (0〜20分)', { s: 10 }); let d = ''; for (let u = 0; u <= t + 1e-9; u += .25) d += (d ? 'L' : 'M') + r1(X(u)) + ',' + r1(Y(waterT(m, u)[0])); s += '<path d="' + d + '" fill="none" stroke="#d0382a" stroke-width="2.5"/><circle cx="' + r1(X(t)) + '" cy="' + r1(Y(a[0])) + '" r="4.5" fill="#d0382a"/>' + T(280, 22, tp + ' ℃', { s: 17, c: '#d0382a' });
        fig(svg(214, s)); read([sp('温度', tp + ' ℃'), sp('すがた', a[1]), sp('時間', t + ' 分')]); if (a[1] === '氷 + 水') mark('heat', 0); if (tp >= 100) mark('heat', 1); if (m === 200 && a[1] === '水') mark('heat', 2); };
      on(['slT'], upd); bindSeg('m', v => { m = +v; upd(); }); bindNB('heat', () => last); upd();
    });

  // ───── もののとけ方 ─────
  const SO = { salt: ['食塩', [35.5, 36, 36.5, 37, 38], '#7a8a9a'], bor: ['ホウ酸', [3, 5, 9, 15, 24], '#2e6fb8'], kno: ['硝酸カリウム', [13.3, 31.6, 63.9, 109.2, 168.8], '#b0742a'] };
  add({ id: 'solub', g: '化学', icon: '🧂', name: 'ものの とけ方', sub: 'あたためて とかし、冷やすと 結しょうが 出る', lv: '小5' },
    ['80℃の 水 100g に ホウ酸を とけるだけ とかそう (24g)', 'ホウ酸 25g の 水を 冷やして、結しょうを 15g 以上 出そう', '食塩 35g を 80℃から 0℃に 冷やしても ほとんど 出ない ことを 確かめよう'],
    { aim: '水の 温度と、とける 量 (溶解度) の 関係を 調べる', tools: ['ビーカー', '電子てんびん', '湯せん・氷水', '温度計', 'ろうと・ろ紙'],
      pre: { q: '水の 温度を 上げると、食塩の とける 量は?', o: ['大きく ふえる', 'ほとんど 変わらない', 'へる'], a: 1 },
      cols: [['k', 'とかす 物'], ['w', '水 g'], ['T', '温度 ℃'], ['x', 'とける 限度 g'], ['p', '結しょう g']], gx: 'T', gy: 'x', grp: 'k', xl: '温度 (℃)', yl: 'とける 限度 (g)', gl: v => v, need: 5, xr: [0, 80], yr: [0, 200], xt: 4, yt: 4,
      tip: '水 100g の まま、同じ 物で 温度を 5つ 記録 → 別の 物でも やって みよう',
      con: { q: 'あたたかい 水よう液を 冷やして 結しょうを 取り出す 方法 (再結晶) が 向かない ものは?', o: ['食塩', 'ホウ酸', '硝酸カリウム'], a: 0, why: '食塩は 温度を 変えても とける 量が ほとんど 変わらない → 冷やしても 出ない。水を じょう発させて 取り出す。とける 量は 水の 量に 比例する (水が 2倍なら 2倍)。' } },
    () => {
      let k = 'bor', w = 100, last = null, hot = 0; page('solub', seg('k', [['bor', 'ホウ酸'], ['salt', '食塩'], ['kno', '硝酸カリウム']], 'bor') + seg('w', [['50', '水 50g'], ['100', '水 100g'], ['200', '水 200g']], '100') + FR + slider('slG', '入れる 量', 0, 180, 1, 10, ' g') + slider('slT', '水の 温度', 0, 80, 20, 20, ' ℃'),
        '<p><b>溶解度</b>: 水 100g に とける 限度の 重さ。限度まで とけた 液 = <b>飽和水よう液</b>。</p><p><b>出て くる 結しょう = 入れた 量 − 冷やした 温度での 限度</b>。水が 100g で ない ときは、まず 限度を 水の 量に 合わせて 直す。</p><p><b>こさ (%)</b> = とけた 物 ÷ (水 + とけた 物) × 100。分母は 水だけでは ない!</p><p>水の 重さ + とかした 物の 重さ = 水よう液の 重さ (とけて 見えなく なっても 重さは なくならない)。</p>');
      const upd = () => { const g = val('slG'), t = val('slT'), x = r1(SO[k][1][t / 20] * w / 100), ds = Math.min(g, x), p = r1(g - ds); last = { k: SO[k][0], w: w, T: t, x: x, p: p }; if (t === 80 && !p) hot = k + g + w; const h = 40 + w * .35; let s = '<path d="M46,40 L46,186 L166,186 L166,40" fill="none" stroke="#7a8a9a" stroke-width="2.5"/>' + B(47, 185 - h, 118, h, 'rgba(' + (t > 50 ? '230,160,130' : t > 10 ? '150,190,225' : '130,180,235') + ',.45)', '', 0); const n = Math.min(60, Math.ceil(p / 2)); for (let i = 0; i < n; i++) s += '<rect x="' + (52 + (i * 13) % 108) + '" y="' + (178 - Math.floor(i / 9) * 7) + '" width="7" height="7" fill="#fff" stroke="' + SO[k][2] + '" transform="rotate(' + (i * 31 % 60) + ' ' + (55 + (i * 13) % 108) + ' ' + (181 - Math.floor(i / 9) * 7) + ')"/>';
        s += T(106, 32, t + ' ℃', { s: 16, c: t > 50 ? '#d0382a' : '#2e6fb8' }) + T(106, 204, p > 0 ? '結しょう ' + p + 'g' : 'すべて とけて いる', { s: 13, c: p > 0 ? '#b0502a' : '#2f8a4f' }); const X = v => 214 + v / 80 * 146, Y = v => 170 - Math.min(1, v / (k === 'kno' ? 180 : 40)) * 130; s += B(214, 40, 146, 130, '#fff', '#d8e2ea', 0) + '<path d="' + SO[k][1].map((v, i) => (i ? 'L' : 'M') + r1(X(i * 20)) + ',' + r1(Y(v))).join('') + '" fill="none" stroke="' + SO[k][2] + '" stroke-width="2.5"/><circle cx="' + r1(X(t)) + '" cy="' + r1(Y(SO[k][1][t / 20])) + '" r="4.5" fill="#d0382a"/>' + T(287, 186, '温度 0〜80℃', { s: 10 }) + T(287, 34, '水 100g に とける 量', { s: 10 }) + T(X(t) + (t > 50 ? -8 : 8), Y(SO[k][1][t / 20]) - 8, SO[k][1][t / 20] + 'g', { s: 11, a: t > 50 ? 'end' : 'start', c: '#d0382a' });
        fig(svg(212, s)); read([sp('この 水に とける 限度', x + ' g'), sp('とけた', r1(ds) + ' g'), sp('結しょう', p + ' g'), sp('こさ', r1(ds / (w + ds) * 100) + ' %')]); if (k === 'bor' && t === 80 && w === 100 && g === 24) mark('solub', 0); if (k === 'bor' && g === 25 && p >= 15) mark('solub', 1); if (k === 'salt' && g === 35 && t === 0 && hot === k + g + w) mark('solub', 2); };
      on(['slG', 'slT'], upd); bindSeg('k', v => { k = v; upd(); }); bindSeg('w', v => { w = +v; upd(); }); bindNB('solub', () => last); upd();
    });

  // ───── 気体の 発生 ─────
  add({ id: 'gas', g: '化学', icon: '🫧', name: '気体の 発生', sub: '石灰石と 塩酸 — 過不足なく 反応する 量は?', lv: '小6' },
    ['塩酸 50cm³ と ちょうど 反応する 石灰石の 重さを 見つけよう', '気体を 1200cm³ 出そう', '石灰石が とけ残る 条件を 作ろう'],
    { aim: '石灰石の 重さと、発生する 二酸化炭素の 体積の 関係を 調べる', tools: ['石灰石', 'うすい 塩酸', '三角フラスコ', 'ガラス管', '水そうと メスシリンダー (水上置換)'],
      pre: { q: '塩酸の 量を 変えずに 石灰石を どんどん ふやすと、気体は?', o: ['ずっと ふえる', 'とちゅうから ふえなく なる', 'へって いく'], a: 1 },
      cols: [['a', '塩酸 cm³'], ['m', '石灰石 g'], ['v', '気体 cm³'], ['l', 'あまった もの']], gx: 'm', gy: 'v', grp: 'a', xl: '石灰石 (g)', yl: '二酸化炭素 (cm³)', gl: v => '塩酸 ' + v + 'cm³', need: 5, xr: [0, 6], yr: [0, 1500], xt: 6,
      tip: '塩酸 50cm³ の まま、石灰石を 1g・2g・3g・4g… と ふやして 記録しよう',
      con: { q: 'グラフが 折れ曲がった 点は 何を 表す?', o: ['石灰石と 塩酸が ちょうど 反応した 点', '石灰石が なくなった 点', '気体が 水に とけた 点'], a: 0, why: '折れ曲がりより 左 = 塩酸が あまる (気体は 石灰石に 比例)。右 = 石灰石が あまる (気体は 塩酸の 量で 決まり、もう ふえない)。塩酸を 2倍に すると、折れ曲がる 点も 2倍に なる。' } },
    () => {
      let last = null; page('gas', FR + slider('slA', 'うすい 塩酸', 25, 125, 25, 50, ' cm³') + slider('slM', '石灰石', .5, 6, .5, 1, ' g'),
        '<p><b>石灰石 + 塩酸 → 二酸化炭素</b>。石灰水を 白く にごらせる。空気より 重く、水に 少し とける。集め方は 下方置換か 水上置換。</p><p><b>酸素</b>: 二酸化マンガン + 過酸化水素水 (オキシドール)。二酸化マンガンは 変化しない (しょくばい)。<b>水素</b>: 鉄・アルミニウム・亜鉛 + 塩酸。いちばん 軽い。<b>アンモニア</b>: 水に とても よく とける → 上方置換。</p><p><b>計算の こつ</b>: まず「ちょうど 反応する 組」を 見つけ、どちらが <b>足りない</b> かで 気体の 量を 決める。</p>');
      const upd = () => { const a = val('slA'), m = val('slM'), mx = a / 20, u = Math.min(m, mx), v = Math.round(u * 240), lf = m > mx + 1e-9 ? '石灰石 ' + r1(m - mx) + 'g' : m < mx - 1e-9 ? '塩酸' : 'なし (ちょうど)'; last = { a: a, m: m, v: v, l: lf };
        let s = '<path d="M66,60 L66,92 L34,160 Q30,172 42,172 L118,172 Q130,172 126,160 L94,92 L94,60 Z" fill="rgba(220,235,245,.5)" stroke="#7a8a9a" stroke-width="2.2"/>' + '<path d="M' + r1(38 + (125 - a) * .06) + ',' + r1(168 - a * .28) + ' L' + r1(122 - (125 - a) * .06) + ',' + r1(168 - a * .28) + ' L125,164 Q126,170 118,170 L42,170 Q33,170 35,164 Z" fill="rgba(240,220,140,.55)"/>'; for (let i = 0; i < Math.ceil(m); i++) s += '<path d="M' + (48 + i * 12) + ',168 l4,-9 l7,2 l1,7 z" fill="' + (i >= Math.floor(u) && m > mx ? '#b8b0a0' : '#ddd6c8') + '" stroke="#8a8070"/>'; for (let i = 0; i < Math.min(14, v / 70); i++) s += '<circle cx="' + (50 + i * 37 % 62) + '" cy="' + (160 - i * 23 % 40) + '" r="' + (2 + i % 3) + '" fill="#fff" stroke="#9ab"/>';
        s += B(62, 50, 36, 12, '#a0522d') + '<path d="M80,50 L80,28 L210,28 L210,190 L250,190 L250,176" fill="none" stroke="#7a8a9a" stroke-width="4"/>' + B(196, 150, 160, 54, 'rgba(110,170,230,.35)', '#7a8a9a', 4); const H = 150, f = v / 1500 * H; s += B(238, 22, 60, H, 'rgba(110,170,230,.35)', '#7a8a9a', 6) + B(239, 22, 58, f, '#fffdf5', '', 5); for (let i = 0; i <= 5; i++) s += L(288, 22 + i * 30, 298, 22 + i * 30, '#5a6a7a', 1) + T(303, 26 + i * 30, i * 300, { s: 9, a: 'start', w: 400 }); s += T(268, 30 + Math.max(10, f / 2), v + ' cm³', { s: 13, c: '#d0382a' }) + T(80, 192, '塩酸 ' + a + 'cm³ + 石灰石 ' + m + 'g', { s: 10 });
        fig(svg(210, s)); read([sp('二酸化炭素', v + ' cm³'), sp('あまった もの', lf)]); if (a === 50 && m === 2.5) mark('gas', 0); if (v === 1200) mark('gas', 1); if (m > mx) mark('gas', 2); };
      on(['slA', 'slM'], upd); bindNB('gas', () => last); upd();
    });

  // ───── ものの 燃え方 ─────
  add({ id: 'burn', g: '化学', icon: '🕯️', name: 'ものの 燃え方', sub: 'ふたを すると 何秒で 消える? 酸素は なくなる?', lv: '小6' },
    ['ふたを して 火が 消えるまで 待とう', 'びんを 大きく して、燃える 時間を くらべよう', '上にも 下にも すき間を あけて、燃え続けさせよう'],
    { aim: 'ろうそくが 燃え続ける 条件と、空気の 変化を 調べる', tools: ['集気びん (300・600・1200cm³)', 'ろうそく', 'ふた', '気体検知管', '石灰水', 'ねん土'],
      pre: { q: 'ふたを した びんの 中で 火が 消えた あと、酸素は?', o: ['まったく なくなる', '少し へるが 残って いる', 'ふえる'], a: 1 },
      cols: [['v', 'びん cm³'], ['t', '時間 秒'], ['o', '酸素 %'], ['c', '二酸化炭素 %'], ['f', '火']], gx: 't', gy: 'o', grp: 'v', xl: '時間 (秒)', yl: '酸素 (%)', gl: v => v + 'cm³', need: 5, xr: [0, 60], yr: [0, 25], xt: 6,
      tip: '「ふたを する」で 時間を 進めながら 記録しよう',
      con: { q: '燃えた 後の 空気を 石灰水と ふると?', o: ['白く にごる (二酸化炭素が ふえた)', '変わらない', '青く なる'], a: 0, why: 'ろうそくが 燃えると 酸素が 使われ (約 21% → 約 17%)、二酸化炭素が ふえる (約 0.04% → 約 3%)。ちっ素は 変わらない。酸素が まだ 残って いても、うすく なると 火は 消える。燃え続けるには 新しい 空気が 入れかわる 通り道が 必要。' } },
    () => {
      let v = 300, g = 'none', last = null; page('burn', seg('v', [['300', '小 300cm³'], ['600', '中 600cm³'], ['1200', '大 1200cm³']], '300') + seg('g', [['none', 'すき間 なし'], ['top', '上だけ'], ['bot', '下だけ'], ['both', '上と 下']], 'none') + FR + slider('slT', '時間', 0, 60, 5, 0, ' 秒'),
        '<p>燃える ために 必要な もの: ① 燃える 物 ② <b>酸素</b> ③ 発火点より 高い 温度。1つ なくなると 消える。</p><p>あたたかい 空気は 上へ → 下から 新しい 空気が 入り、上から 出る (上下に すき間が あると よく 燃える)。</p><p>ろうそくの ほのお: <b>外えん</b> (いちばん 熱い)・<b>内えん</b> (すすで 明るい)・<b>えん心</b> (気体の ろう)。</p><p>鉄や マグネシウムが 燃えても 二酸化炭素は <b>出ない</b>。</p>');
      const upd = () => { const t = val('slT'), life = { none: v / 30, top: v / 24, bot: v / 26, both: 1e9 }[g], x = g === 'both' ? .12 : Math.min(1, t / life), alive = t < life, o = r1(21 - 4 * (t ? x : 0)), c = r1(.04 + 3 * (t ? x : 0)); last = { v: v, t: t, o: o, c: c, f: alive ? '燃えて いる' : '消えた' };
        const bw = { 300: 60, 600: 80, 1200: 104 }[v], bh = { 300: 90, 600: 118, 1200: 146 }[v], x0 = 110 - bw / 2, y0 = 190 - bh, gb = g === 'bot' || g === 'both', gt = g === 'top' || g === 'both'; let s = '<path d="M' + x0 + ',' + (190 - (gb ? 12 : 0)) + ' L' + x0 + ',' + y0 + ' M' + (x0 + bw) + ',' + y0 + ' L' + (x0 + bw) + ',' + (190 - (gb ? 12 : 0)) + '" stroke="#7a8a9a" stroke-width="3" fill="none"/>' + B(x0 + (gt ? bw * .45 : -4), y0 - 7, gt ? bw * .6 : bw + 8, 7, '#a08a6a') + B(30, 190, 160, 10, '#b08a5a') + B(104, 158, 12, 32, '#fff6e0', '#c8b080'); s += alive ? '<path d="M110,' + (156 - 22) + ' q11,14 0,24 q-11,-10 0,-24" fill="#ffb02a" stroke="#e0732a"/>' + (g === 'both' ? '<path d="M' + (x0 - 22) + ',184 q18,2 26,-4 M110,' + (y0 + 26) + ' q-4,-24 -14,-40" stroke="#5a9ad0" stroke-width="2.5" fill="none" stroke-dasharray="5 3"/>' + T(x0 - 26, 176, '空気', { s: 10, c: '#2e6fb8' }) : '') : '<path d="M110,154 q-8,-12 2,-22 q8,-10 -2,-24" stroke="#9a9aa0" stroke-width="2" fill="none"/>';
        const by = (y, l, p, m, cl) => T(214, y + 4, l, { a: 'start', s: 11 }) + B(214, y + 10, 140, 13, '#e8edf2') + B(214, y + 10, 140 * p / m, 13, cl) + T(356, y + 4, p + '%', { a: 'end', s: 13, c: cl }); s += by(46, '酸素', o, 25, '#2e6fb8') + by(92, '二酸化炭素', c, 25, '#d0382a') + by(138, 'ちっ素など', r1(100 - o - c), 100, '#7a8a9a') + T(110, 20, alive ? '🔥 燃えて いる' : '💨 消えた', { s: 15, c: alive ? '#e0732a' : '#5a6a7a' });
        fig(svg(208, s)); read([sp('時間', t + ' 秒'), sp('酸素', o + ' %'), sp('二酸化炭素', c + ' %')]); if (g === 'none' && !alive) mark('burn', 0); if (g === 'none' && v > 300 && !alive) mark('burn', 1); if (g === 'both' && t >= 60) mark('burn', 2); };
      on(['slT'], upd); bindSeg('v', x => { v = +x; upd(); }); bindSeg('g', x => { g = x; upd(); }); bindNB('burn', () => (g === 'both' ? 'すき間を へらして くらべよう' : last)); upd();
    });

  // ───── 発芽 ─────
  add({ id: 'germ', g: '生物', icon: '🌱', name: '種子の 発芽', sub: '条件を 1つだけ 変えて くらべる 対照実験', lv: '小5' },
    ['「水」が 必要か 調べる 実験を 作ろう (水だけ ちがう 2つ)', '「空気」が 必要か 調べる 実験を 作ろう', '「光」は 必要? 光だけ 変えて 確かめよう'],
    { aim: 'インゲンマメの 発芽に 必要な 条件を、対照実験で 調べる', tools: ['インゲンマメ 20つぶずつ', 'だっし綿', 'カップ', '冷蔵庫・箱', '水'],
      pre: { q: '発芽に 必要で ない ものは?', o: ['水', '空気', '肥料'], a: 2 },
      cols: [['c', 'カップ'], ['w', '水'], ['a', '空気'], ['T', '温度 ℃'], ['l', '光'], ['r', '発芽した %']], gx: 'T', gy: 'r', grp: 'c', xl: '温度 (℃)', yl: '発芽した 割合 (%)', gl: v => v, need: 4, xr: [0, 40], yr: [0, 100], xt: 4, cap: 20,
      tip: 'A と B で ちがう 条件は 1つだけ! 2つ 以上 変えると、どれが 原因か わからない',
      con: { q: 'A (水 あり・光 あり) と B (水 なし・光 なし) を くらべて「水が 必要」と 言える?', o: ['言える', '言えない (2つ 変えて いる)', 'A だけ 見れば 言える'], a: 1, why: '調べたい 条件だけを 変えて、ほかは すべて そろえる。これが 対照実験。発芽の 3条件は 水・空気・適当な 温度。光と 肥料は 発芽には いらないが、その 後の 成長には 必要。養分は 子葉 (でんぷん) から もらう。' } },
    () => {
      const S = { A: { w: 1, a: 1, T: 25, l: 1 }, B: { w: 0, a: 1, T: 25, l: 1 } }; let day = 0; const TP = { 5: 0, 15: 60, 25: 95, 35: 55 }, rate = c => (c.w && c.a ? TP[c.T] : 0);
      const ctl = k => '<div class="sl-cup"><b>カップ ' + k + '</b>' + [['w', '💧 水'], ['a', '💨 空気'], ['l', '☀ 光']].map(x => '<button data-c="' + k + x[0] + '">' + x[1] + '</button>').join('') + '<button data-c="' + k + 'T">🌡 <span></span>℃</button></div>';
      page('germ', '<div class="sl-cups">' + ctl('A') + ctl('B') + '</div>' + FR + '<div class="sl-sw"><button class="sl-act" id="slGo">⏩ 7日 すすめる</button><button class="sl-act ghost" id="slRe">まき直す</button></div>',
        '<p><b>発芽の 3条件</b>: 水・空気・適当な 温度。水に しずめると 空気が 足りず 発芽しない。冷蔵庫では 温度が 低くて 発芽しない。</p><p>冷蔵庫の 中は 暗い → くらべる 方にも <b>箱を かぶせて 暗く する</b> (光の 条件を そろえる)。</p><p><b>有はい乳種子</b>: イネ・トウモロコシ・カキ (養分は はい乳)。<b>無はい乳種子</b>: インゲンマメ・ヒマワリ・アサガオ (養分は 子葉)。</p>');
      const upd = () => { ['A', 'B'].forEach(k => ['w', 'a', 'l', 'T'].forEach(z => { const b = document.querySelector('[data-c="' + k + z + '"]'); if (z === 'T') b.querySelector('span').textContent = S[k].T; else b.className = S[k][z] ? 'on' : ''; }));
        const cup = (k, x) => { const c = S[k], r = rate(c), n = Math.round(r / 100 * 6); let s = B(x, 26, 160, 160, c.l ? '#fffbe6' : '#4a5064', '#d8d2c0', 10) + T(x + 80, 44, k, { s: 16, c: c.l ? '#26323d' : '#fff' }); s += '<path d="M' + (x + 24) + ',100 L' + (x + 34) + ',172 L' + (x + 126) + ',172 L' + (x + 136) + ',100" fill="rgba(255,255,255,.5)" stroke="#8a9aaa" stroke-width="2"/>'; if (c.w) s += c.a ? B(x + 32, 152, 96, 20, 'rgba(110,170,230,.5)', '', 2) : '<path d="M' + (x + 26) + ',112 L' + (x + 34) + ',171 L' + (x + 126) + ',171 L' + (x + 134) + ',112 Z" fill="rgba(110,170,230,.55)"/>'; s += B(x + 34, 146, 92, 12, '#fff', '#dde', 5); for (let i = 0; i < 6; i++) { const X = x + 42 + i * 15; if (day && i < n) s += '<path d="M' + X + ',146 q-3,-14 0,-' + (20 + i % 3 * 5) + '" stroke="#5aa04a" stroke-width="2.5" fill="none"/><ellipse cx="' + (X - 5) + '" cy="' + (124 - i % 3 * 5) + '" rx="6" ry="3.5" fill="' + (c.l ? '#6ab84a' : '#d8dc7a') + '"/><ellipse cx="' + (X + 5) + '" cy="' + (124 - i % 3 * 5) + '" rx="6" ry="3.5" fill="' + (c.l ? '#6ab84a' : '#d8dc7a') + '"/>'; s += '<ellipse cx="' + X + '" cy="146" rx="5.5" ry="3.8" fill="#e8d0a8" stroke="#a8804a"/>'; } return s + T(x + 80, 62, (c.l ? '☀' : '🌑') + ' ' + c.T + '℃' + (day ? ' ・ ' + r + '%' : ''), { s: 12, c: c.l ? '#5a6a7a' : '#dfe6f2' }); };
        const df = ['w', 'a', 'l', 'T'].filter(z => S.A[z] !== S.B[z]), nm = { w: '水', a: '空気', l: '光', T: '温度' }; fig(svg(196, cup('A', 16) + cup('B', 204))); read(['<span>ちがう 条件 <b style="color:' + (df.length === 1 ? '#2f8a4f' : '#d0382a') + '">' + (df.length ? df.map(z => nm[z]).join('・') : 'なし') + '</b>' + (df.length === 1 ? ' ⭕ 対照実験' : df.length > 1 ? ' ⚠ 変えすぎ' : '') + '</span>'].concat(day ? [sp('A', rate(S.A) + '%'), sp('B', rate(S.B) + '%')] : []));
        if (day && df.length === 1) { if (df[0] === 'w') mark('germ', 0); if (df[0] === 'a') mark('germ', 1); if (df[0] === 'l') mark('germ', 2); } };
      document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const k = b.dataset.c[0], z = b.dataset.c[1]; snd('click'); if (z === 'T') S[k].T = { 5: 15, 15: 25, 25: 35, 35: 5 }[S[k].T]; else S[k][z] = S[k][z] ? 0 : 1; day = 0; upd(); });
      $('slGo').onclick = () => { snd('click'); day = 7; upd(); }; $('slRe').onclick = () => { snd('click'); day = 0; upd(); };
      const y = v => (v ? 'あり' : 'なし'); bindNB('germ', () => (day ? ['A', 'B'].map(k => ({ c: k, w: y(S[k].w), a: y(S[k].a), T: S[k].T, l: y(S[k].l), r: rate(S[k]) })) : '7日 すすめてから 記録しよう')); upd();
    });

  // ───── だ液 ─────
  const SK = { 0: 0, 20: .06, 40: .3, 60: .02, 80: 0 };
  function starch(kind, T, t) { const k = kind === 'w' ? 0 : kind === 'c' ? SK[40] : kind === 'h' ? 0 : SK[T]; return Math.round(100 * Math.exp(-k * t)); }
  add({ id: 'saliva', g: '生物', icon: '👅', name: 'だ液の はたらき', sub: 'でんぷんは いつ 消える? 温度の ひみつ', lv: '小6' },
    ['40℃で でんぷんを ほとんど なくそう (10% 以下)', '水だけの 試験管と くらべよう', '80℃に した だ液を 40℃に もどして みよう (はたらく?)'],
    { aim: 'だ液が でんぷんを 変える はたらきと、温度の 関係を 調べる', tools: ['でんぷん液', 'だ液を ふくませた 綿ぼう', '試験管', 'ビーカーの お湯・氷水', 'ヨウ素液'],
      pre: { q: 'だ液が いちばん よく はたらく 温度は?', o: ['0℃', '体温くらい (約 40℃)', '80℃'], a: 1 },
      cols: [['k', '試験管'], ['T', '温度 ℃'], ['t', '時間 分'], ['s', '残った でんぷん %'], ['c', 'ヨウ素液']], gx: 't', gy: 's', grp: 'g', xl: '時間 (分)', yl: '残った でんぷん (%)', gl: v => v, need: 5, xr: [0, 20], yr: [0, 100], xt: 4,
      tip: '40℃で 時間を 変えて 記録 → 温度や 試験管を 変えて くらべよう',
      con: { q: '一度 80℃に した だ液を 40℃に もどしても はたらかなかった。わかる ことは?', o: ['高い 温度で 酵素が こわれ、もとに もどらない', '40℃が 低すぎる', 'でんぷんが なくなって いた'], a: 0, why: 'だ液の 消化酵素 (アミラーゼ) は 体温くらいで よく はたらく。0℃では 休んで いる だけで、40℃に もどすと はたらく。80℃に すると こわれて 二度と はたらかない。水だけの 試験管は「だ液の はたらき」だと 言う ための 対照。' } },
    () => {
      let k = 's', last = null; page('saliva', seg('k', [['s', 'だ液'], ['w', '水だけ'], ['c', '0℃ → 40℃'], ['h', '80℃ → 40℃']], 's') + FR + slider('slT', '温度', 0, 80, 20, 40, ' ℃') + slider('slM', '時間', 0, 20, 2, 0, ' 分'),
        '<p><b>でんぷん</b> → (だ液の アミラーゼ) → 麦芽糖 → (小腸) → ブドウ糖。<b>たんぱく質</b> → (胃の ペプシン・すい液) → アミノ酸。<b>しぼう</b> → (すい液の リパーゼ。たん汁が 助ける) → しぼう酸と モノグリセリド。</p><p><b>ヨウ素液</b>: でんぷんが あると 青むらさき色。なければ 茶色 (うすい 黄色) の まま。</p><p>たん汁は 消化酵素を <b>ふくまない</b> (しぼうを 細かく する だけ)。入試で よく 問われる!</p>');
      const NM = { s: 'だ液', w: '水だけ', c: '0→40℃の だ液', h: '80→40℃の だ液' };
      const upd = () => { const fx = k === 'c' || k === 'h'; if (fx) $('slT').value = 40; $('slT').disabled = fx; const T0 = val('slT'), t = val('slM'), s0 = starch(k, T0, t), cl = s0 > 60 ? 'こい 青むらさき' : s0 > 10 ? 'うすい 青むらさき' : '茶色 (反応なし)', p = s0 / 100, rgb = 'rgb(' + [200, 150, 70].map((a, i) => Math.round(a + ([52, 40, 120][i] - a) * Math.min(1, p * 1.5))).join(',') + ')'; last = { k: NM[k], T: T0, t: t, s: s0, c: cl.split(' ')[0] === '茶色' ? '茶色' : cl, g: NM[k] + ' ' + T0 + '℃' };
        const tube = (x, f, l) => '<path d="M' + (x - 18) + ',40 L' + (x - 18) + ',140 Q' + x + ',172 ' + (x + 18) + ',140 L' + (x + 18) + ',40" fill="rgba(230,240,248,.6)" stroke="#7a8a9a" stroke-width="2"/><path d="M' + (x - 17) + ',76 L' + (x - 17) + ',139 Q' + x + ',170 ' + (x + 17) + ',139 L' + (x + 17) + ',76 Z" fill="' + f + '"/>' + T(x, 188, l, { s: 10 }); let s = tube(70, 'rgba(240,240,235,.95)', 'でんぷん + ' + (k === 'w' ? '水' : 'だ液')) + T(125, 108, '→', { s: 20 }) + tube(180, rgb, 'ヨウ素液を 入れると'); for (let i = 0; i < Math.round(p * 14); i++) s += '<circle cx="' + (58 + i * 11 % 26) + '" cy="' + (86 + i * 17 % 56) + '" r="3" fill="#b8b090"/>'; s += B(236, 60, 124, 16, '#e8edf2') + B(236, 60, 124 * p, 16, '#5a48a0') + T(298, 50, '残った でんぷん ' + s0 + '%', { s: 12 }) + T(298, 104, cl, { s: 13, c: '#5a48a0' }) + T(298, 130, (fx ? '前: ' + (k === 'c' ? '0℃' : '80℃') + ' → 今 40℃' : T0 + '℃') + ' ・ ' + t + '分', { s: 12, c: '#5a6a7a' });
        fig(svg(198, s)); read([sp('試験管', NM[k]), sp('温度', T0 + ' ℃'), sp('でんぷん', s0 + ' %')]); if (k === 's' && T0 === 40 && s0 <= 10) mark('saliva', 0); if (k === 'w' && t >= 10) mark('saliva', 1); if (k === 'h' && t >= 10) mark('saliva', 2); };
      on(['slT', 'slM'], upd); bindSeg('k', v => { k = v; upd(); }); bindNB('saliva', () => (last.t ? last : '時間を すすめてから 記録しよう')); upd();
    });

  // ───── 地震 ─────
  add({ id: 'quake', g: '地学', icon: '🌋', name: '地震の ゆれ', sub: 'P波と S波の 差で 震源までの きょりが わかる', lv: '小6' },
    ['初期微動が 10秒 続く 地点を 見つけよう', '震源から 180km の 地点で ゆれを 記録しよう', '3つの 地点で 記録して、きょりとの 関係を 見つけよう'],
    { aim: '震源からの きょりと、初期微動が 続く 時間の 関係を 調べる', tools: ['地震計 (ふりこの おもりは 動かない)', '記録用紙', '時計', '地図'],
      pre: { q: '震源から 遠く なるほど、はじめの 小さな ゆれ (初期微動) が 続く 時間は?', o: ['長く なる', '短く なる', '変わらない'], a: 0 },
      cols: [['d', 'きょり km'], ['p', 'P波 着 秒後'], ['s', 'S波 着 秒後'], ['z', '初期微動 秒']], gx: 'd', gy: 'z', xl: '震源からの きょり (km)', yl: '初期微動の 時間 (秒)', need: 4, xr: [0, 240], yr: [0, 40], xt: 4, yt: 4,
      tip: 'きょりを 変えて 4つ 以上 記録しよう',
      con: { q: 'グラフから わかる ことは?', o: ['初期微動の 時間は きょりに 比例する', '初期微動の 時間は いつも 同じ', '遠いほど ゆれが 大きい'], a: 0, why: 'P波 (速い) と S波 (おそい) の 着く 時間の 差が 初期微動の 時間。きょりが 2倍なら 差も 2倍 → 比例。だから 差を はかれば 震源までの きょりが わかる。緊急地震速報は、先に 着く P波を とらえて S波が 来る 前に 知らせる しくみ。' } },
    () => {
      const seen = new Set(); let last = null; page('quake', FR + slider('slD', '震源からの きょり', 30, 240, 30, 120, ' km'),
        '<p><b>P波</b> (この 実験では 毎秒 6km): 小さな ゆれ = 初期微動。<b>S波</b> (毎秒 3km): 大きな ゆれ = 主要動。</p><p><b>震度</b>: その 場所の ゆれの 強さ (0〜7 の 10階級)。<b>マグニチュード</b>: 地震 そのものの 大きさ。1 ふえると エネルギーは 約 32倍、2 ふえると 1000倍。</p><p>計算: 速さ = 2地点の きょりの 差 ÷ 着いた 時こくの 差。地震が 起きた 時こくは グラフを のばして 求める。</p>');
      const upd = () => { const d = val('slD'), p = d / 6, sT = d / 3, z = r1(sT - p); last = { d: d, p: p, s: sT, z: z }; const X = t => 24 + t / 90 * 340; let pth = 'M24,150'; for (let t = 0; t <= 90; t += .25) { const am = t < p ? .6 : t < sT ? 6 : 34 * Math.exp(-(t - sT) / 14) * Math.max(.4, 1.1 - d / 400); pth += 'L' + r1(X(t)) + ',' + r1(150 + Math.sin(t * 7.3) * am * (.75 + .25 * Math.sin(t * 2.1))); }
        let s = B(24, 104, 340, 92, '#fff', '#d8e2ea', 0) + '<path d="' + pth + '" fill="none" stroke="#3a3a4a" stroke-width="1.2"/>' + L(X(p), 100, X(p), 196, '#2e6fb8', 1.8, '4 3') + L(X(sT), 100, X(sT), 196, '#d0382a', 1.8, '4 3') + T(X(p), 96, 'P ' + p + '秒', { s: 11, c: '#2e6fb8', a: p < 8 ? 'start' : 'middle' }) + T(X(sT) + 2, d < 60 ? 84 : 96, 'S ' + sT + '秒', { s: 11, c: '#d0382a', a: 'start' }) + B(X(p), 200, X(sT) - X(p), 7, '#e8b040') + T((X(p) + X(sT)) / 2 + (d < 90 ? 20 : 0), 220, '初期微動 ' + z + '秒', { s: 11, c: '#8a5a10' }); for (let t = 0; t <= 90; t += 15) s += T(X(t), 190, t, { s: 8, w: 400, c: '#7a8a9a' });
        const hx = 40, ox = hx + d / 240 * 290; s += L(24, 62, 364, 62, '#8a6a4a', 3) + T(hx, 56, '💥', { s: 20 }) + T(hx, 78, '震源', { s: 10 }) + T(ox, 56, '🏠', { s: 20 }) + L(hx + 12, 26, ox, 26, '#5a6a7a', 1.4) + T((hx + ox) / 2 + 6, 20, d + ' km', { s: 13 });
        fig(svg(228, s)); read([sp('P波', p + ' 秒後'), sp('S波', sT + ' 秒後'), sp('初期微動', z + ' 秒')]); if (z === 10) mark('quake', 0); if (d === 180) mark('quake', 1); };
      on(['slD'], upd); bindNB('quake', () => { seen.add(last.d); if (seen.size >= 3) mark('quake', 2); return last; }); upd();
    });
  A._fn = { waterT: waterT, starch: starch, SO: SO };
})();

;
/* == engine/lab.js == */
/* engine/lab.js — 新コンテンツ③ ラボ探偵 v2 (物理·化学·生物の 仮想実験)
 * 流れ: 事件ファイル (証拠と 証言) → 実験室で 全員の 証言を 再現して 検証 → 推理 (法則 → 計算 → 矛盾) → 犯人の 指名
 * 「証拠の 数値」と「証言どおりに 実験した 数値」を 比べて、うそや 犯人を 見ぬく。
 * 画面: pageLab (#labArea). 保存: State.v2.lab = { cleared: {caseId: stars} }
 * 絵: assets/img/lab/… が あれば 使い、なければ 絵文字で 代用 (docs/GEMINI_ART_REQUEST.md)
 * Dependencies: State, saveState, showPage, sfx, escapeHtml, CHAR_IMAGES
 */
const LabDetective = (function () {
  const KORARIN = 'assets/img/chars/spirits/korarin_greet_01.webp';
  const KORADON = 'assets/img/chars/spirits/koradon_idle_01.webp';
  const IMG = 'assets/img/lab/';
  let cur = null, raf = 0;
  function area() { return document.getElementById('labArea'); }
  function esc(s) { return escapeHtml(String(s)); }
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function data() { if (!State.v2) State.v2 = {}; const d = State.v2.lab || (State.v2.lab = {}); d.cleared = d.cleared || {}; return d; }
  function save() { try { saveState(); } catch (e) {} }
  function ttsEn(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = 0.85; speechSynthesis.speak(u); } catch (e) {} }
  function sayEn(t) { try { speechSynthesis.cancel(); } catch (e) {} if (typeof VoicePack !== 'undefined' && VoicePack.play(t, 'N', 1, null, () => ttsEn(t))) return; ttsEn(t); }
  function stop() { cancelAnimationFrame(raf); raf = 0; try { speechSynthesis.cancel(); } catch (e) {} if (typeof VoicePack !== 'undefined') VoicePack.stop(); }
  function art(src, fb, cls) { return '<span class="art-w ' + (cls || '') + '"><img class="art-main" src="' + src + '" alt="" onload="this.parentNode.classList.add(\'ok\')" onerror="this.remove()"><span class="art-fb">' + (fb || '') + '</span></span>'; }
  const near = (a, b) => Math.abs(+a - +b) < 1e-6;

  // ================= 物理モデル =================
  const G = 9.8;
  function period(L, deg) { const th = deg * Math.PI / 180; return 2 * Math.PI * Math.sqrt(L / G) * (1 + th * th / 16); }
  const T0 = period(1.0, 5);
  function dayLagMin(L, deg) { return 86400 * (1 - T0 / period(L, deg)) / 60; }   // +なら 遅れる
  function circuit(bn, ln) {
    const V = bn === '2s' ? 3 : 1.5, Rt = ln === '2s' ? 10 : ln === '2p' ? 2.5 : 5, I = V / Rt, Ib = ln === '2p' ? I / 2 : I, Ibat = bn === '2p' ? I / 2 : I;
    return { V: V, I: I, bright: (Ib * Ib * 5) / 0.45, life: 0.3 / Ibat };
  }
  const SOL = { salt: { n: '食塩', t: [35.7, 35.8, 36.3, 37.1, 38.0] }, alum: { n: 'ミョウバン', t: [5.7, 11.4, 23.8, 57.4, 321.6] }, kno3: { n: '硝酸カリウム', t: [13.3, 31.6, 63.9, 109, 169] } };
  function solub(k, T) { const t = SOL[k].t, i = Math.min(3, Math.floor(T / 20)), f = (T - i * 20) / 20; return t[i] + (t[i + 1] - t[i]) * f; }
  function dissolve(sub, W, Gm, T1, T2) {
    const m1 = solub(sub, T1) * W / 100, m2 = solub(sub, T2) * W / 100, left1 = Math.max(0, Gm - m1), dis = Gm - left1;
    return { m1: m1, m2: m2, left1: left1, cry: Math.max(0, dis - m2) };
  }
  const LIGHT = { sun: ['日なた', 1], half: ['半日かげ', 0.6], dark: ['黒い シート', 0.15] };
  const WATER = { daily: ['毎日', 1], d3: ['3日に1回', 0.85], w7: ['1週間に1回', 0.5] };
  const TEMP = { t25: ['25℃', 1], t20: ['20℃', 0.9], t10: ['10℃', 0.35] };
  function grow(p) {
    const f = LIGHT[p.l][1] * WATER[p.w][1] * TEMP[p.t][1];
    return { h: 2 + 14 * f + (p.l === 'dark' ? 14 : 0), pale: p.l === 'dark', wilt: p.w === 'w7', stem: p.l === 'dark' ? 'ひょろひょろ' : 'しっかり' };
  }
  const SPRING = { normal: ['普通の ばね', 1], soft: ['やわらかい ばね', 1.2], hard: ['かたい ばね', 0.8] };
  function scale(sp, z, w) { return w * SPRING[sp][1] + z; }
  function frac(x) { if (x >= 0.99 && x <= 1.01) return '同じ (1倍)'; if (x < 1) return '1/' + Math.round(1 / x); return Math.round(x * 10) / 10 + '倍'; }

  // ================= 事件 =================
  const CASES = [
    { id: 'pendulum', icon: '🕰', name: '遅れる 時計塔', field: '物理 · ふりこ', level: '★★',
      story: '町の 時計塔の ふりこ時計が、整備の あとから 毎日 遅れるように なった。整備の 記録には 4人の 名前。だれかが うそを ついている…?',
      evidence: ['時計は <b>1日に 約14分</b> 遅れる (3日間 毎日 同じ)', '整備前の ふりこ: ひもの 長さ <b>1.00m</b>・おもり <b>200g</b>・ふれはば <b>5°</b>', 'ふりこの 時計は「ふりこが 1往復するたびに 針が 進む」仕組み'],
      suspects: [
        { id: 'a', face: '👷', name: '整備士 アキラ', says: 'おもりを 200g から 400g の ものに 取りかえた だけだよ。', test: c => near(c.M, 400) && near(c.L, 1) && near(c.A, 5), how: 'おもり 400g・長さ 1.00m・ふれはば 5°' },
        { id: 'b', face: '🧑‍🔧', name: '助手 ベン', says: '古い ひもを 新品に 交換した。長さは 1cm しか 変わってないよ。', test: c => near(c.L, 1.01) && near(c.A, 5), how: '長さ 1.01m・ふれはば 5°' },
        { id: 'c', face: '👩‍🏫', name: '見学の 先生 チカ', says: 'ふれはばを 5° から 10° に 大きくして 生徒に 見せました。', test: c => near(c.L, 1) && near(c.A, 10), how: '長さ 1.00m・ふれはば 10°' },
        { id: 'd', face: '🧓', name: '時計番 ドロ', says: '針を 正しい 時刻に 合わせ直した だけじゃ。ふりこには 触っとらん。', test: null } ],
      sim: 'pendulum',
      qs: [
        { q: 'ふりこの 1往復の 時間を 一番 大きく 変えるのは?', o: ['ひもの 長さ', 'おもりの 重さ', 'ふれはば (5°〜10°の 範囲)'], hint: '長さ・重さ・ふれはばを 1つずつ 変えて、1往復の 時間を 比べてみよう。' },
        { q: 'ベンの 言うとおり ひもが 1cm 長く なったら、時計は 1日に 約何分 遅れる?', o: ['約7分', '約1分', '約14分', '遅れない'], hint: '長さ 1.01m・ふれはば 5° で 実験して「1日の ずれ」を 見よう。' },
        { q: '証拠の「1日に 約14分 遅れる」に なるのは、ひもが 何cm 長く なったとき?', o: ['2cm', '1cm', '5cm', '14cm'], hint: '長さを 1.01m、1.02m、1.03m… と 変えて 1日の ずれを 比べよう。' } ],
      culprit: 'b',
      reveal: 'ベンは「1cm しか 変わってない」と 言ったが、実際には ひもが <b>2cm</b> 長く なっていた。1cm なら 1日 約7分、2cm なら 約14分 遅れる。数値が 証拠と 合わない 証言は うそ!',
      vocab: [['pendulum', 'ふりこ'], ['period', '周期 (1往復の 時間)'], ['length', '長さ'], ['evidence', '証拠'], ['measure', 'はかる']],
      summary: 'ふりこの 周期は ほぼ「ひもの 長さ」だけで 決まる (おもりの 重さには 関係なし。ふれはばは 大きくすると ほんの 少しだけ 長くなる)。長さが 1% 長くなると 周期は 約0.5% 長くなり、1日 (86400秒) では 約7分の 遅れに なる。' },
    { id: 'circuit', icon: '💡', name: '暗く なった 看板', field: '物理 · 電気回路', level: '★★',
      story: '商店街の 看板の 豆電球が 暗く なった。ところが 電池は なかなか 切れない。配線を 触った 4人の 証言を、回路を 組んで 1つずつ 確かめよう。',
      evidence: ['看板の 豆電球 1個の 明るさが 前の <b>1/4</b> に なった', '電池の もちが 前の <b>4倍</b> に なった (1か月 たっても 切れない)', '前の 回路: 電池 1個・豆電球 1個'],
      suspects: [
        { id: 'a', face: '🧑‍💼', name: '店長 ダイ', says: '電池を 2個 並列に つないで 長持ちするように した。', test: c => c.bn === '2p' && c.ln === '1', how: '電池 2個 並列・豆電球 1個' },
        { id: 'b', face: '🧑‍🎤', name: 'アルバイト エミ', says: '豆電球を 2個 直列に つないで 飾りを 増やしたの。電池は 1個の まま。', test: c => c.bn === '1' && c.ln === '2s', how: '電池 1個・豆電球 2個 直列' },
        { id: 'c', face: '👨‍🔬', name: '電気屋 フジ', says: '電池を 2個 直列に して パワーアップしたよ。', test: c => c.bn === '2s' && c.ln === '1', how: '電池 2個 直列・豆電球 1個' },
        { id: 'd', face: '🧑‍🏭', name: '配線係 ゲン', says: '電池を 並列に して、豆電球も 2個 直列に した。', test: c => c.bn === '2p' && c.ln === '2s', how: '電池 2個 並列・豆電球 2個 直列' } ],
      sim: 'circuit',
      qs: [
        { q: '豆電球を 2個 直列に すると、1個の 明るさは?', o: ['1/4 に なる', '1/2 に なる', '変わらない', '2倍に なる'], hint: '電池 1個のまま、豆電球 1個 と 2個 直列 を 比べよう。' },
        { q: '電池を 2個 並列に すると?', o: ['明るさは 同じで、電池が 長持ちする', '明るさが 2倍に なる', '暗く なる', '電池が 早く なくなる'], hint: '豆電球 1個のまま、電池 1個 と 2個 並列 を 比べよう。' },
        { q: '証拠 (明るさ 1/4・もち 4倍) と ぴったり 合う つなぎ方は?', o: ['電池 2個 並列 + 豆電球 2個 直列', '電池 1個 + 豆電球 2個 直列', '電池 2個 並列 + 豆電球 1個', '電池 2個 直列 + 豆電球 2個 直列'], hint: '明るさだけで なく「電池の もち」も 証拠と 比べよう。エミの つなぎ方は もち 何倍?' } ],
      culprit: 'd',
      reveal: 'エミの つなぎ方でも 明るさは 1/4 に なるが、電池の もちは 2倍。<b>明るさ 1/4 と もち 4倍</b> の 両方が 合うのは、ゲンの「電池 並列 + 豆電球 直列」だけ。証拠は 1つでなく 全部 比べよう!',
      vocab: [['circuit', '回路'], ['series', '直列'], ['parallel', '並列'], ['current', '電流'], ['brightness', '明るさ']],
      summary: '豆電球を 直列に すると 抵抗が 2倍で 電流が 半分 → 1個の 明るさは 1/4 (明るさは 電流の 2乗に 比例)。電池を 並列に すると 電圧は 同じで、2個で 電流を 分けあうので 長持ち。電流が 半分 × 2個で 分担 → もちは 4倍。' },
    { id: 'dissolve', icon: '🧂', name: '理科室の 白い 結晶', field: '化学 · もののとけ方', level: '★★★',
      story: '理科室の 名前の ない ビーカーの 底に 白い 結晶が できていた。粉を とかしたと 言う 3人の 証言は 本当か? 結晶の 重さが 決め手だ。',
      evidence: ['ビーカーの 水は <b>100g</b>。ゴミ箱に <b>50g 入りの 空ぶくろ</b>', 'メモ「60℃で <b>全部 とけた</b>」', '一晩で <b>20℃</b> まで 冷えて、結晶が <b>約18g</b> 出ていた'],
      suspects: [
        { id: 'a', face: '🧑‍🍳', name: '料理部 ハナ', says: 'わたしは 食塩 30g を 60℃の 水に とかした。冷えても 結晶は 出なかったよ。', test: c => c.sub === 'salt' && near(c.G, 30) && near(c.W, 100) && near(c.T1, 60) && near(c.T2, 20), how: '食塩 30g・水 100g・60℃→20℃' },
        { id: 'b', face: '🧑‍🎨', name: '美術部 イツキ', says: 'ミョウバン 20g で 結晶作りの 練習を した。少し 結晶が できたかな。', test: c => c.sub === 'alum' && near(c.G, 20) && near(c.W, 100) && near(c.T1, 60) && near(c.T2, 20), how: 'ミョウバン 20g・水 100g・60℃→20℃' },
        { id: 'c', face: '🧑‍🌾', name: '園芸部 ジュン', says: '肥料の 硝酸カリウムを 30g だけ とかした。結晶なんて できないはず。', test: c => c.sub === 'kno3' && near(c.G, 30) && near(c.W, 100) && near(c.T1, 60) && near(c.T2, 20), how: '硝酸カリウム 30g・水 100g・60℃→20℃' } ],
      sim: 'dissolve',
      qs: [
        { q: '60℃の 水 100g に 50g が 全部 とけるのは?', o: ['ミョウバンと 硝酸カリウム', '食塩だけ', '3つとも', '硝酸カリウムだけ'], hint: '3つの 物質で 50g・60℃ を ためそう。「とけ残り」が 出るのは どれ?' },
        { q: '50g を 60℃で とかして 20℃に 冷やしたとき、結晶が 約18g 出るのは?', o: ['硝酸カリウム', 'ミョウバン', '食塩', 'どれも 出ない'], hint: '50g・60℃→20℃ で 3つ 比べよう。' },
        { q: 'ジュンの 言うとおり 硝酸カリウム 30g なら、20℃で 結晶は?', o: ['出ない (20℃でも 31.6g まで とける)', '約18g 出る', '約30g 出る', '約11g 出る'], hint: 'ジュンの 証言どおりに 実験してみよう。' } ],
      culprit: 'c',
      reveal: '証拠は「50g の ふくろ」と「結晶 約18g」。これに 合うのは <b>硝酸カリウム 50g</b> だけ (20℃で とけるのは 31.6g → 50 − 31.6 = 18.4g)。ジュンは 本当は 50g を とかしたのに「30g だけ」と うそを ついた!',
      vocab: [['dissolve', 'とける'], ['solution', '水よう液'], ['crystal', '結晶'], ['solubility', '溶解度 (とける 量)'], ['cool', '冷やす']],
      summary: 'とける 量 (溶解度) は 物質と 温度で 決まる。食塩は 温度が 変わっても ほとんど 同じ。ミョウバンや 硝酸カリウムは 温度が 高いほど たくさん とけ、冷やすと とけきれない 分が 結晶に なる (再結晶)。出てくる 結晶 = とけていた 量 − 冷えた 温度で とける 量。' },
    { id: 'plant', icon: '🌱', name: '育たない 苗', field: '生物 · 植物の 成長', level: '★★★',
      story: '温室の トマトの 苗が ひょろひょろで 色も うすく、葉まで しおれている。管理係 3人の 証言を「対照実験」で 1つずつ 確かめよう。原因は 1つとは 限らない…!',
      evidence: ['苗が <b>ひょろ長く</b> 伸びて、葉の 色が <b>うすい</b>', '葉が <b>しおれて</b> 下を 向いている', '前の 温室: 日なた・水やり 毎日・25℃'],
      suspects: [
        { id: 'a', face: '👩‍🌾', name: '水やり係 ミサキ', says: '節約の ために、水やりを 1週間に 1回に 減らしました。', test: c => c.diff === 'w' && c.vals.includes('daily') && c.vals.includes('w7'), how: '水だけを「毎日」と「1週間に1回」で 比べる' },
        { id: 'b', face: '🧔', name: '温度係 ゴロウ', says: '暖房の 温度を 25℃から 20℃に 下げたよ。', test: c => c.diff === 't' && c.vals.includes('t25') && c.vals.includes('t20'), how: '温度だけを「25℃」と「20℃」で 比べる' },
        { id: 'c', face: '🕵', name: '清掃係 ヨル', says: '日差しが まぶしいので、窓に 黒い シートを はりました。', test: c => c.diff === 'l' && c.vals.includes('sun') && c.vals.includes('dark'), how: '光だけを「日なた」と「黒い シート」で 比べる' } ],
      sim: 'plant',
      qs: [
        { q: '原因を 確かめる 正しい 比べ方は?', o: ['変える 条件を 1つだけに して、他は 同じに する', '条件を 全部 変えて 比べる', '1つの 鉢だけで 育てる', '毎回 違う 種類の 植物を 使う'], hint: '2つの 鉢で 条件が 2つ 以上 違うと、どれが 原因か 分からない。' },
        { q: '苗が ひょろ長く、葉の 色が うすく なる 原因は?', o: ['光が 足りない', '水が 足りない', '温度が 20℃', '肥料が 多すぎる'], hint: '光だけを 変えた 対照実験の 結果を 見よう。' },
        { q: '葉が しおれる 原因は?', o: ['水が 足りない', '光が 足りない', '温度が 20℃', 'シートが 黒い'], hint: '水だけを 変えた 対照実験の 結果を 見よう。' } ],
      culprit: ['a', 'c'],
      reveal: '原因は 2つ! ひょろ長く 色が うすいのは ヨルの 黒い シート (光不足)、しおれは ミサキの 水やり 減らし (水不足)。ゴロウの 20℃は 少し 小さく なる だけで、どちらの 症状も 出ない。',
      vocab: [['photosynthesis', '光合成'], ['variable', '条件 (変数)'], ['control', '対照 (比べる 基準)'], ['wilt', 'しおれる'], ['cause', '原因']],
      summary: '原因を 調べる ときは「変える 条件を 1つだけ」に する (対照実験)。光が 足りないと 光合成が できず、光を 求めて ひょろ長く 伸び、葉の 色が うすく なる (もやしと 同じ)。水が 足りないと 葉が しおれる。症状が 2つ あれば 原因も 2つ かもしれない。' },
    { id: 'spring', icon: '⚖', name: 'ばねばかりの いかさま', field: '物理 · ばねと 比例', level: '★★★',
      story: '八百屋の ばねばかりで はかった 野菜が、家で はかると 軽い! お客さんの 苦情で 調査開始。ばねばかりを 触った 3人の 証言を、グラフで 確かめよう。',
      evidence: ['何も のせない とき: <b>0kg</b> を 指す', '1kg の 分銅: <b>1.2kg</b> を 指す', '2kg の 分銅: <b>2.4kg</b> を 指す'],
      suspects: [
        { id: 'a', face: '🧑‍🌾', name: '店主 マサ', says: 'ばねが 古く なったから、やわらかい ばねに 取りかえた。目盛りは そのまま。', test: c => c.sp === 'soft' && near(c.z, 0) && c.w >= 1, how: 'やわらかい ばね・0点 そのまま で 1kg 以上を はかる' },
        { id: 'b', face: '👩‍💼', name: '店員 リコ', says: '掃除の ときに、目盛りの 板が 0.2kg 分 下に ずれちゃったかも。', test: c => c.sp === 'normal' && near(c.z, 0.2) && c.w >= 1, how: '普通の ばね・0点を 0.2kg ずらして 1kg 以上を はかる' },
        { id: 'c', face: '🧑‍🦱', name: '常連客 トオル', says: '店主が かたい ばねに 取りかえるのを 見たよ。', test: c => c.sp === 'hard' && near(c.z, 0) && c.w >= 1, how: 'かたい ばね・0点 そのまま で 1kg 以上を はかる' } ],
      sim: 'spring',
      qs: [
        { q: 'ばねの のびと 重さの 関係は?', o: ['重さが 2倍に なると のびも 2倍 (比例)', '重さに 関係なく 同じだけ のびる', '重さが 2倍でも のびは 1.2倍', '重いほど のびなく なる'], hint: '同じ ばねで 1kg・2kg・3kg を はかって 比べよう。' },
        { q: 'リコの 言うとおり 0点が 0.2kg ずれたら、2kg の 分銅は 何kg を 指す?', o: ['2.2kg', '2.4kg', '2.0kg', '1.8kg'], hint: '普通の ばね・0点 0.2kg ずらし で 2kg を はかろう。' },
        { q: '証拠 (0kg→0、1kg→1.2、2kg→2.4) と 合うのは?', o: ['やわらかい ばね (どの 重さも 1.2倍)', '0点の ずれ (どの 重さも +0.2kg)', 'かたい ばね (どの 重さも 0.8倍)', '普通の ばね'], hint: '0kg の とき 0 を 指すか、2kg の とき 2.4 に なるかを グラフで 比べよう。' } ],
      culprit: 'a',
      reveal: '0点が ずれただけなら 何も のせなくても 0.2kg を 指し、2kg は 2.2kg に なる。証拠は 0→0、2kg→2.4kg = <b>どの 重さも 1.2倍</b>。これは やわらかい ばねに 取りかえた とき だけ! トオルの 目撃は 見まちがいだった。',
      vocab: [['spring', 'ばね'], ['proportional', '比例'], ['scale', 'はかり'], ['weight', '重さ'], ['graph', 'グラフ']],
      summary: 'ばねの のびは 乗せた 重さに 比例する (フックの 法則)。やわらかい ばねは 同じ 重さで よく のびるので、目盛りが そのままだと どの 重さも 同じ 倍率で 重く 出る。0点の ずれは どの 重さにも 同じ 量を 足す。グラフに すると「傾きの 違い」と「切片の 違い」に なる。' },
  ];

  // ================= 一覧 =================
  function list() {
    stop();
    const d = data();
    let h = '<div class="lb-hero"><div><div class="lb-kicker">ハル&リオの</div><h1 class="lb-h1">ラボ探偵</h1><p>証言どおりに 実験して、証拠の 数値と 比べよう。合わない 証言は うそだ!</p></div>' + art(IMG + 'hero.webp', '<img src="' + KORARIN + '" alt="">', 'lb-hero-art') + '</div><div class="lb-cases">';
    CASES.forEach((c, i) => {
      const s = d.cleared[c.id] || 0;
      h += '<button class="lb-case" data-i="' + i + '">' + art(IMG + 'case_' + c.id + '.webp', '<span class="lb-case-i">' + c.icon + '</span>', 'lb-case-art') + '<span><b>' + (i + 1) + '. ' + esc(c.name) + '</b><small>' + esc(c.field) + ' ・ 難しさ ' + c.level + '</small><span class="lb-stars">' + (s ? '★'.repeat(s) + '☆'.repeat(3 - s) : '未解決') + '</span></span></button>';
    });
    h += '</div><div class="lb-note">🔬 捜査の 手順: ① 事件ファイルで 証拠を 読む → ② 実験室で <b>全員の 証言を 再現</b> → ③ 推理 (法則 → 計算 → 証拠と 比べる) → ④ 犯人を 指名</div>';
    area().innerHTML = h;
    area().querySelectorAll('[data-i]').forEach(b => b.onclick = () => { sfx('click'); startCase(CASES[+b.dataset.i]); });
  }
  function head(t) { inLab = false; return '<div class="lb-head"><button class="lb-back" id="lbBack">← 事件一覧</button><div class="lb-title">' + t + '</div></div>'; }
  function bindHead() { const b = document.getElementById('lbBack'); if (b) b.onclick = () => { sfx('click'); list(); }; }
  function susPic(c, s) { return art(IMG + 'sus_' + c.id + '_' + s.id + '.webp', '<span class="lb-face">' + s.face + '</span>', 'lb-sp'); }
  const needTest = c => c.suspects.filter(s => s.test);
  const allVerified = () => needTest(cur.c).every(s => cur.ver[s.id]);

  function startCase(c) { cur = { c: c, notes: [], miss: 0, ver: {}, q: 0 }; caseView(); }
  function testimony(c, compact) {
    let h = '<div class="lb-sus">';
    c.suspects.forEach(s => {
      const v = !s.test ? '<span class="lb-chk na">実験 不要</span>' : cur.ver[s.id] ? '<span class="lb-chk ok">✅ 再現した: ' + cur.ver[s.id] + '</span>' : '<span class="lb-chk">⬜ 未検証 — ' + esc(s.how) + '</span>';
      h += '<div class="lb-su' + (compact ? ' sm' : '') + '">' + susPic(c, s) + '<div><b>' + esc(s.name) + '</b><p>「' + esc(s.says) + '」</p>' + v + '</div></div>';
    });
    return h + '</div>';
  }
  function evidenceBox(c) { return '<div class="lb-box lb-evi"><div class="lb-h2">🔎 証拠</div><ul>' + c.evidence.map(e => '<li>' + e + '</li>').join('') + '</ul></div>'; }
  let inLab = false;   // 実験室 → 戻る → 事件の ページ (engine/back-nav.js)
  function caseView() {
    stop();
    const c = cur.c;
    let h = head(c.icon + ' ' + esc(c.name));
    h += art(IMG + 'case_' + c.id + '.webp', '', 'lb-scene');
    h += '<div class="lb-box lb-talk"><img src="' + CHAR_IMAGES.haru + '" alt="" class="lb-haru"><div><b>ハル</b><p>' + esc(c.story) + '</p></div></div>';
    h += evidenceBox(c);
    h += '<div class="lb-h2">🗣 証言 (全員 実験で 確かめよう)</div>' + testimony(c);
    h += '<button class="lb-primary" id="lbExp">🔬 実験室へ</button>';
    if (allVerified()) h += '<button class="lb-secondary" id="lbSolve2">🕵 推理する</button>';
    area().innerHTML = h; bindHead();
    document.getElementById('lbExp').onclick = () => { sfx('click'); labView(); };
    const s2 = document.getElementById('lbSolve2'); if (s2) s2.onclick = () => { sfx('click'); solveView(); };
  }

  // ================= 実験室 =================
  function labView() {
    stop();
    const c = cur.c;
    let h = head('🔬 実験室 — ' + esc(c.name));
    h += '<button class="lb-tool" id="lbFile">📁 事件ファイル (証拠・証言) を 見る</button>';
    h += '<div class="lb-box" id="lbSim"></div>';
    h += '<div class="lb-box"><div class="lb-h2">🧾 証言の 検証</div><div id="lbVer"></div></div>';
    h += '<div class="lb-box"><div class="lb-h2">📓 実験ノート</div><div id="lbNotes" class="lb-notes"></div></div>';
    h += '<button class="lb-primary" id="lbSolve">🕵 推理する</button><div id="lbGate"></div>';
    area().innerHTML = h; inLab = true; bindHead();
    ({ pendulum: simPendulum, circuit: simCircuit, dissolve: simDissolve, plant: simPlant, spring: simSpring })[c.sim](document.getElementById('lbSim'));
    renderNotes(); renderVer();
    document.getElementById('lbFile').onclick = () => { sfx('click'); caseView(); };
    document.getElementById('lbSolve').onclick = () => {
      if (!allVerified()) { sfx('select'); document.getElementById('lbGate').innerHTML = '<div class="lb-warn">⚠ コラリン:「まだ 再現していない 証言が あるよ! 全員の 証言どおりに 実験してから 推理しよう。」</div>'; return; }
      sfx('click'); solveView();
    };
  }
  function renderVer() {
    const el = document.getElementById('lbVer'); if (!el) return;
    el.innerHTML = cur.c.suspects.map(s => '<div class="lb-vr">' + (!s.test ? '➖' : cur.ver[s.id] ? '✅' : '⬜') + ' <b>' + esc(s.name) + '</b> <span class="lb-small">' + (!s.test ? '(実験 不要)' : cur.ver[s.id] ? '→ ' + cur.ver[s.id] : esc(s.how)) + '</span></div>').join('');
  }
  // 実験 1回ごとに 呼ぶ: ノートに 書き、証言と 同じ 条件なら 検証済みに する
  function record(text, cfg, short) {
    cur.notes.push(text); if (cur.notes.length > 14) cur.notes.shift();
    let hit = '';
    cur.c.suspects.forEach(s => { if (s.test && s.test(cfg) && !cur.ver[s.id]) { cur.ver[s.id] = short; hit += s.name + ' '; } });
    renderNotes(); renderVer();
    if (hit) { sfx('unlock'); const o = document.getElementById('lbGate'); if (o) o.innerHTML = '<div class="lb-okmsg">✅ ' + esc(hit) + 'の 証言を 再現した!</div>'; }
  }
  function renderNotes() { const el = document.getElementById('lbNotes'); if (el) el.innerHTML = cur.notes.length ? cur.notes.map(n => '<div>• ' + n + '</div>').join('') : '<span class="lb-small">まだ 記録が ない。実験すると ここに 記録されるよ。</span>'; }
  function slider(id, label, min, max, step, val, unit) { return '<label class="lb-sl">' + label + ' <b id="' + id + 'V">' + val + '</b>' + unit + '<input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></label>'; }

  // ---- ① ふりこ ----
  function simPendulum(box) {
    box.innerHTML = '<div class="lb-h2">🕰 ふりこ 実験装置</div><svg viewBox="0 0 300 230" class="lb-svg"><line x1="40" y1="14" x2="260" y2="14" stroke="#7a6a50" stroke-width="5"/><line id="lbStr" x1="150" y1="14" x2="150" y2="150" stroke="#444" stroke-width="2"/><circle id="lbBob" cx="150" cy="150" r="12" fill="#c0392b"/></svg>' +
      slider('pL', 'ひもの 長さ', 0.9, 1.1, 0.01, '1.00', 'm') + slider('pM', 'おもりの 重さ', 100, 800, 100, 200, 'g') + slider('pA', 'ふれはば', 5, 25, 5, 5, '°') +
      '<button class="lb-secondary" id="pRun">⏱ 100往復の 時間を はかる</button><div id="pOut" class="lb-out"></div>';
    const L = document.getElementById('pL'), M = document.getElementById('pM'), A = document.getElementById('pA');
    const upd = () => { document.getElementById('pLV').textContent = (+L.value).toFixed(2); document.getElementById('pMV').textContent = M.value; document.getElementById('pAV').textContent = A.value; };
    [L, M, A].forEach(x => x.oninput = upd);
    const t0 = performance.now();
    const draw = now => {
      const len = +L.value, T = period(len, +A.value), th = (+A.value) * 2 * Math.PI / 180 * Math.cos(2 * Math.PI * ((now - t0) / 1000) / T);
      const px = 30 + (len - 0.85) * 500, x = 150 + px * Math.sin(th), y = 14 + px * Math.cos(th);
      const s = document.getElementById('lbStr'), b = document.getElementById('lbBob'); if (!s) return;
      s.setAttribute('x2', x); s.setAttribute('y2', y); b.setAttribute('cx', x); b.setAttribute('cy', y); b.setAttribute('r', 6 + (+M.value) / 70);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    document.getElementById('pRun').onclick = () => {
      sfx('click');
      const len = +(+L.value).toFixed(2), a = +A.value, m = +M.value, T = period(len, a), lag = dayLagMin(len, a);
      const lagTxt = Math.abs(lag) < 0.05 ? 'ずれない' : '約' + Math.abs(lag).toFixed(1) + '分 ' + (lag > 0 ? '遅れる' : '進む');
      document.getElementById('pOut').innerHTML = '⏱ 100往復: <b>' + (100 * T).toFixed(1) + '秒</b> → 1往復 <b>' + T.toFixed(3) + '秒</b><br>🕰 この ふりこの 時計は 1日に <b>' + lagTxt + '</b> <span class="lb-small">(整備前 1往復 ' + T0.toFixed(3) + '秒 と 比べて)</span>';
      record('長さ ' + len.toFixed(2) + 'm ・ ' + m + 'g ・ ' + a + '° → 1往復 ' + T.toFixed(3) + '秒 ・ 1日 ' + lagTxt, { L: len, M: m, A: a }, '1日 ' + lagTxt);
    };
  }

  // ---- ② 電気回路 ----
  function simCircuit(box) {
    box.innerHTML = '<div class="lb-h2">💡 回路 実験ボード</div><div id="cDraw"></div>' +
      '<div class="lb-opts"><div><b>電池</b><button class="lb-opt on" data-k="bn" data-v="1">1個</button><button class="lb-opt" data-k="bn" data-v="2s">2個 直列</button><button class="lb-opt" data-k="bn" data-v="2p">2個 並列</button></div>' +
      '<div><b>豆電球</b><button class="lb-opt on" data-k="ln" data-v="1">1個</button><button class="lb-opt" data-k="ln" data-v="2s">2個 直列</button><button class="lb-opt" data-k="ln" data-v="2p">2個 並列</button></div></div>' +
      '<button class="lb-secondary" id="cRun">🔌 スイッチ ON (明るさと 電池の もちを はかる)</button><div id="cOut" class="lb-out"></div>';
    const cfg = { bn: '1', ln: '1' };
    const draw = on => {
      const r = circuit(cfg.bn, cfg.ln), glow = on ? Math.min(1, 0.12 + r.bright * 0.45) : 0.06, n = cfg.ln === '1' ? 1 : 2, nb = cfg.bn === '1' ? 1 : 2;
      let s = '<svg viewBox="0 0 300 150" class="lb-svg"><rect x="20" y="20" width="260" height="110" rx="10" fill="none" stroke="#555" stroke-width="3"/>';
      if (cfg.bn === '2p') s += '<line x1="34" y1="60" x2="34" y2="94" stroke="#555" stroke-width="3"/><line x1="74" y1="60" x2="74" y2="94" stroke="#555" stroke-width="3"/>';
      for (let i = 0; i < nb; i++) { const x = cfg.bn === '2p' ? 40 : 40 + i * 34, y = cfg.bn === '2p' ? 60 + i * 34 : 130; s += '<rect x="' + x + '" y="' + (y - 10) + '" width="28" height="20" rx="3" fill="#e5b33a" stroke="#555"/><text x="' + (x + 14) + '" y="' + (y + 4) + '" font-size="10" text-anchor="middle">1.5V</text>'; }
      if (cfg.ln === '2p') s += '<line x1="200" y1="20" x2="200" y2="95" stroke="#555" stroke-width="3"/><line x1="160" y1="20" x2="160" y2="95" stroke="#555" stroke-width="3"/><line x1="160" y1="95" x2="200" y2="95" stroke="#555" stroke-width="3"/>';
      for (let i = 0; i < n; i++) { const x = cfg.ln === '2p' ? 180 : 170 + i * 50, y = cfg.ln === '2p' ? 45 + i * 50 : 20; s += '<circle cx="' + x + '" cy="' + y + '" r="16" fill="rgba(255,220,80,' + glow + ')" stroke="#666" stroke-width="2"/><circle cx="' + x + '" cy="' + y + '" r="' + (6 + glow * 26) + '" fill="rgba(255,230,120,' + (glow * 0.45) + ')"/>'; }
      return s + '</svg>';
    };
    const upd = on => { document.getElementById('cDraw').innerHTML = draw(on); };
    upd(false);
    box.querySelectorAll('.lb-opt').forEach(b => b.onclick = () => { sfx('click'); cfg[b.dataset.k] = b.dataset.v; box.querySelectorAll('.lb-opt[data-k="' + b.dataset.k + '"]').forEach(x => x.classList.toggle('on', x === b)); upd(false); document.getElementById('cOut').innerHTML = ''; });
    const NM = { '1': '1個', '2s': '2個 直列', '2p': '2個 並列' };
    document.getElementById('cRun').onclick = () => {
      sfx('click'); upd(true); const r = circuit(cfg.bn, cfg.ln);
      document.getElementById('cOut').innerHTML = '電圧 ' + r.V + 'V ・ 電流 ' + r.I.toFixed(2) + 'A<br>💡 豆電球 1個の 明るさ: <b>' + frac(r.bright) + '</b> ・ 🔋 電池の もち: <b>' + frac(r.life) + '</b> <span class="lb-small">(電池1個・豆電球1個 と 比べて)</span>';
      record('電池 ' + NM[cfg.bn] + ' ・ 豆電球 ' + NM[cfg.ln] + ' → 明るさ ' + frac(r.bright) + ' ・ もち ' + frac(r.life), { bn: cfg.bn, ln: cfg.ln }, '明るさ ' + frac(r.bright) + '・もち ' + frac(r.life));
    };
  }

  // ---- ③ もののとけ方 ----
  function simDissolve(box) {
    box.innerHTML = '<div class="lb-h2">🧪 とかして 冷やす 実験</div>' +
      '<div class="lb-opts"><div><b>物質</b><button class="lb-opt on" data-s="salt">食塩</button><button class="lb-opt" data-s="alum">ミョウバン</button><button class="lb-opt" data-s="kno3">硝酸カリウム</button></div></div>' +
      slider('dW', '水の 量', 50, 200, 50, 100, 'g') + slider('dG', 'とかす 量', 5, 60, 5, 30, 'g') + slider('dT1', 'とかす ときの 温度', 0, 80, 10, 60, '℃') + slider('dT2', '冷やした あとの 温度', 0, 80, 10, 20, '℃') +
      '<button class="lb-secondary" id="dRun">🔥 とかして → ❄ 冷やす</button><div id="dOut" class="lb-out"></div><svg viewBox="0 0 300 74" class="lb-svg" id="dGraph"></svg>';
    let sub = 'salt';
    box.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sfx('click'); sub = b.dataset.s; box.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('on', x === b)); graph(); });
    ['dW', 'dG', 'dT1', 'dT2'].forEach(id => document.getElementById(id).oninput = () => { document.getElementById(id + 'V').textContent = document.getElementById(id).value; });
    const graph = () => {
      let s = '<text x="4" y="10" font-size="9" fill="#555">' + SOL[sub].n + ' が 100g の 水に とける 量 (g)</text>';
      SOL[sub].t.forEach((v, i) => { const hh = Math.min(48, v / 1.3); s += '<rect x="' + (20 + i * 55) + '" y="' + (62 - hh) + '" width="34" height="' + hh + '" fill="#7fb3d5"/><text x="' + (37 + i * 55) + '" y="' + (58 - hh) + '" font-size="9" text-anchor="middle">' + v + '</text><text x="' + (37 + i * 55) + '" y="72" font-size="8" text-anchor="middle">' + (i * 20) + '℃</text>'; });
      document.getElementById('dGraph').innerHTML = s;
    };
    graph();
    document.getElementById('dRun').onclick = () => {
      sfx('click');
      const W = +document.getElementById('dW').value, Gm = +document.getElementById('dG').value, T1 = +document.getElementById('dT1').value, T2 = +document.getElementById('dT2').value;
      const r = dissolve(sub, W, Gm, T1, T2);
      let out = T1 + '℃・水' + W + 'g に とける 最大量 ' + r.m1.toFixed(1) + 'g → ' + (r.left1 > 0.05 ? '<b>' + r.left1.toFixed(1) + 'g とけ残った</b>' : '<b>ぜんぶ とけた</b>') + '<br>';
      out += T2 + '℃に 冷やすと とける 最大量 ' + r.m2.toFixed(1) + 'g → ' + (r.cry > 0.05 ? '<b>結晶が ' + r.cry.toFixed(1) + 'g 出てきた ❄</b>' : '<b>結晶は 出なかった</b>');
      document.getElementById('dOut').innerHTML = out;
      const res = (r.cry > 0.05 ? '結晶 ' + r.cry.toFixed(1) + 'g' : '結晶なし') + (r.left1 > 0.05 ? ' (とけ残り ' + r.left1.toFixed(1) + 'g)' : '');
      record(SOL[sub].n + ' ' + Gm + 'g / 水' + W + 'g / ' + T1 + '℃→' + T2 + '℃ : ' + res, { sub: sub, W: W, G: Gm, T1: T1, T2: T2 }, res);
    };
  }

  // ---- ④ 植物の 成長 (2つの 鉢で 対照実験) ----
  function simPlant(box) {
    const pots = [{ l: 'sun', w: 'daily', t: 't25' }, { l: 'sun', w: 'daily', t: 't25' }];
    const sel = (i, k, M) => '<div><b>' + ({ l: '光', w: '水', t: '温度' })[k] + '</b>' + Object.keys(M).map(v => '<button class="lb-opt' + (pots[i][k] === v ? ' on' : '') + '" data-p="' + i + '" data-k="' + k + '" data-v="' + v + '">' + M[v][0] + '</button>').join('') + '</div>';
    const leaf = (x, y, r) => '<ellipse cx="' + x + '" cy="' + y + '" rx="10" ry="4.5" fill="' + (r.pale ? '#c9df85' : '#4caf50') + '" transform="rotate(' + (r.wilt ? 45 : -15) + ' ' + x + ' ' + y + ')"/>';
    const render = () => {
      let h = '<div class="lb-h2">🌱 2つの 鉢で 比べる (14日間)</div><div class="lb-pots">';
      [0, 1].forEach(i => { h += '<div class="lb-pot"><div class="lb-pot-h">鉢 ' + 'AB'[i] + '</div>' + sel(i, 'l', LIGHT) + sel(i, 'w', WATER) + sel(i, 't', TEMP) + '</div>'; });
      h += '</div><button class="lb-secondary" id="gRun">📆 14日間 育てる</button><div id="gOut" class="lb-out"></div>';
      box.innerHTML = h;
      box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { sfx('click'); pots[+b.dataset.p][b.dataset.k] = b.dataset.v; render(); });
      document.getElementById('gRun').onclick = () => {
        sfx('click');
        const diff = ['l', 'w', 't'].filter(k => pots[0][k] !== pots[1][k]);
        const g = pots.map(grow);
        let o = '<svg viewBox="0 0 300 130" class="lb-svg">';
        g.forEach((r, i) => { const x = 80 + i * 140, hh = r.h * 3.4, top = 104 - hh; o += '<rect x="' + (x - 22) + '" y="104" width="44" height="22" fill="#b5651d"/><path d="M' + x + ' 104 Q' + (x + (r.wilt ? 10 : 2)) + ' ' + (104 - hh / 2) + ' ' + (x + (r.wilt ? 14 : 0)) + ' ' + top + '" stroke="' + (r.pale ? '#b9d36a' : '#3c8d2f') + '" stroke-width="' + (r.pale ? 2 : 5) + '" fill="none"/>' + leaf(x - 9, top + 8, r) + leaf(x + 9 + (r.wilt ? 12 : 0), top + 14, r) + leaf(x - 9, top + hh * 0.5, r) + '<text x="' + x + '" y="12" font-size="11" text-anchor="middle">鉢' + 'AB'[i] + ' ' + r.h.toFixed(1) + 'cm</text>'; });
        o += '</svg>';
        const D = r => '高さ <b>' + r.h.toFixed(1) + 'cm</b> ・ くき ' + r.stem + ' ・ 葉 ' + (r.pale ? 'うすい 黄緑' : '緑') + (r.wilt ? ' ・ <b>しおれている</b>' : '');
        g.forEach((r, i) => { o += '<div>鉢' + 'AB'[i] + ': ' + D(r) + '</div>'; });
        if (diff.length !== 1) o += '<div class="lb-warn">⚠ コラリン:「' + (diff.length ? '条件が ' + diff.length + 'つ 違うよ! どれが 原因か 分からない。変える 条件は 1つだけに しよう (対照実験)。' : '2つとも 同じ 条件だよ。1つだけ 変えて 比べよう。') + '」</div>';
        document.getElementById('gOut').innerHTML = o;
        const P = p => LIGHT[p.l][0] + '/' + WATER[p.w][0] + '/' + TEMP[p.t][0];
        const sym = r => (r.pale ? 'ひょろ・色うすい' : '') + (r.wilt ? (r.pale ? '・' : '') + 'しおれ' : '') || '元気';
        const k = diff[0], vals = diff.length === 1 ? [pots[0][k], pots[1][k]] : [];
        record('A(' + P(pots[0]) + ') ' + g[0].h.toFixed(1) + 'cm ' + sym(g[0]) + ' ⇔ B(' + P(pots[1]) + ') ' + g[1].h.toFixed(1) + 'cm ' + sym(g[1]) + (diff.length === 1 ? ' ✅ 対照実験' : ' ⚠ 条件 ' + diff.length + 'つ 違い'),
          { diff: diff.length === 1 ? k : null, vals: vals }, diff.length === 1 ? sym(g[0]) + ' ⇔ ' + sym(g[1]) : '');
      };
    };
    render();
  }

  // ---- ⑤ ばねばかり (グラフで 比べる) ----
  function simSpring(box) {
    const pts = [];
    box.innerHTML = '<div class="lb-h2">⚖ ばねばかり 実験台</div>' +
      '<div class="lb-opts"><div><b>ばね</b>' + Object.keys(SPRING).map((k, i) => '<button class="lb-opt' + (i ? '' : ' on') + '" data-k="sp" data-v="' + k + '">' + SPRING[k][0] + '</button>').join('') + '</div>' +
      '<div><b>0点</b><button class="lb-opt on" data-k="z" data-v="0">そのまま</button><button class="lb-opt" data-k="z" data-v="0.2">0.2kg 下に ずらす</button></div></div>' +
      slider('sW', '乗せる 分銅', 0, 3, 0.5, 1, 'kg') + '<button class="lb-secondary" id="sRun">⚖ はかる</button><div id="sOut" class="lb-out"></div><div id="sGraph"></div>';
    const cfg = { sp: 'normal', z: '0' };
    const COL = { normal: '#3a7bc8', soft: '#d35400', hard: '#27ae60' };
    const graph = () => {
      const X = w => 34 + w * 80, Y = v => 150 - v * 36;
      let s = '<svg viewBox="0 0 300 170" class="lb-svg"><line x1="34" y1="150" x2="290" y2="150" stroke="#888"/><line x1="34" y1="150" x2="34" y2="8" stroke="#888"/>';
      for (let i = 0; i <= 3; i++) s += '<text x="' + X(i) + '" y="164" font-size="9" text-anchor="middle">' + i + 'kg</text><text x="28" y="' + (Y(i) + 3) + '" font-size="9" text-anchor="end">' + i + '</text><line x1="34" y1="' + Y(i) + '" x2="290" y2="' + Y(i) + '" stroke="#e5e5e5"/>';
      s += '<text x="290" y="146" font-size="8" text-anchor="end" fill="#666">本当の 重さ →</text><text x="38" y="14" font-size="8" fill="#666">↑ 目盛り</text>';
      [[0, 0], [1, 1.2], [2, 2.4]].forEach(p => { s += '<text x="' + X(p[0]) + '" y="' + (Y(p[1]) + 5) + '" font-size="15" text-anchor="middle" fill="#222">★</text>'; });
      pts.forEach(p => { s += '<circle cx="' + X(p.w) + '" cy="' + Y(p.v) + '" r="4.5" fill="' + COL[p.sp] + '" stroke="#fff"' + (p.z ? ' stroke-dasharray="2 1" stroke-width="2"' : '') + '/>'; });
      s += '</svg><div class="lb-small">★ = 証拠 (お店の ばねばかり) ・ <span style="color:' + COL.normal + '">●ふつう</span> <span style="color:' + COL.soft + '">●やわらかい</span> <span style="color:' + COL.hard + '">●かたい</span> (0点ずらしは 点線の ふち)</div>';
      document.getElementById('sGraph').innerHTML = s;
    };
    graph();
    box.querySelectorAll('.lb-opt').forEach(b => b.onclick = () => { sfx('click'); cfg[b.dataset.k] = b.dataset.v; box.querySelectorAll('.lb-opt[data-k="' + b.dataset.k + '"]').forEach(x => x.classList.toggle('on', x === b)); });
    document.getElementById('sW').oninput = () => { document.getElementById('sWV').textContent = document.getElementById('sW').value; };
    document.getElementById('sRun').onclick = () => {
      sfx('click');
      const w = +document.getElementById('sW').value, z = +cfg.z, v = scale(cfg.sp, z, w);
      pts.push({ w: w, v: v, sp: cfg.sp, z: z }); if (pts.length > 24) pts.shift(); graph();
      document.getElementById('sOut').innerHTML = SPRING[cfg.sp][0] + (z ? ' (0点 0.2kg ずらし)' : '') + ' に ' + w + 'kg → 目盛りは <b>' + v.toFixed(1) + 'kg</b>';
      record(SPRING[cfg.sp][0] + (z ? '+0点ずらし' : '') + ' : ' + w + 'kg → ' + v.toFixed(1) + 'kg', { sp: cfg.sp, z: z, w: w }, w + 'kg→' + v.toFixed(1) + 'kg');
    };
  }

  // ================= 推理 =================
  function solveView() {
    stop();
    const c = cur.c;
    if (cur.q < c.qs.length) return questionView();
    culpritView();
  }
  function notesBox() { return '<details class="lb-box lb-nd"><summary>📓 実験ノートを 見る (' + cur.notes.length + ')</summary><div class="lb-notes">' + cur.notes.map(n => '<div>• ' + n + '</div>').join('') + '</div></details>'; }
  function questionView() {
    const c = cur.c, Q = c.qs[cur.q];
    let h = head('🕵 推理 ' + (cur.q + 1) + ' / ' + (c.qs.length + 1) + ' — ' + esc(c.name));
    h += '<div class="lb-steps">' + c.qs.map((_, i) => '<span class="' + (i < cur.q ? 'done' : i === cur.q ? 'now' : '') + '">Q' + (i + 1) + '</span>').join('') + '<span>犯人</span></div>';
    h += evidenceBox(c) + notesBox();
    h += '<div class="lb-box"><div class="lb-h2">Q' + (cur.q + 1) + '. ' + esc(Q.q) + '</div><div class="lb-reasons">';
    shuffle(Q.o.map((t, i) => [t, i])).forEach(([t, i]) => { h += '<button class="lb-rs" data-r="' + i + '">' + esc(t) + '</button>'; });
    h += '</div><div id="lbFb"></div></div><button class="lb-secondary" id="lbBackLab">🔬 実験室に もどって 確かめる</button>';
    area().innerHTML = h; bindHead();
    document.getElementById('lbBackLab').onclick = () => { sfx('click'); labView(); };
    area().querySelectorAll('[data-r]').forEach(x => x.onclick = () => {
      if (+x.dataset.r !== 0) { sfx('wrong'); cur.miss++; x.classList.add('ng'); x.disabled = true; document.getElementById('lbFb').innerHTML = '<div class="lb-warn">💡 コラリン:「' + esc(Q.hint) + '」</div>'; return; }
      sfx('correct'); x.classList.add('ok'); area().querySelectorAll('[data-r]').forEach(b => b.disabled = true);
      setTimeout(() => { cur.q++; solveView(); }, 650);
    });
  }
  function culpritView() {
    const c = cur.c, multi = Array.isArray(c.culprit);
    let h = head('🕵 推理 ' + (c.qs.length + 1) + ' / ' + (c.qs.length + 1) + ' — ' + esc(c.name));
    h += '<div class="lb-steps">' + c.qs.map((_, i) => '<span class="done">Q' + (i + 1) + '</span>').join('') + '<span class="now">犯人</span></div>';
    h += evidenceBox(c) + notesBox();
    h += '<div class="lb-box"><div class="lb-h2">' + (multi ? '最後の 推理: 原因を 作った 人を <b>全員</b> 選ぼう' : '最後の 推理: 犯人は だれ?') + '</div><div class="lb-pick">';
    c.suspects.forEach(s => { h += '<button class="lb-pk" data-s="' + s.id + '">' + susPic(c, s) + '<span>' + esc(s.name) + '</span></button>'; });
    h += '</div>' + (multi ? '<button class="lb-primary" id="lbDecide">この 人たちで 決定</button>' : '') + '<div id="lbFb"></div></div>';
    area().innerHTML = h; bindHead();
    const picked = {};
    const judge = ids => {
      const ans = [].concat(c.culprit).sort().join(), got = ids.sort().join();
      if (ans === got) { sfx('correct'); return setTimeout(clear, 500); }
      sfx('wrong'); cur.miss++;
      document.getElementById('lbFb').innerHTML = '<div class="lb-warn">✗ 違うようだ… 証拠の 数値と、それぞれの 証言を 再現した 結果を もう一度 比べよう。' + (multi ? ' (症状は 2つ あるよ)' : '') + '</div>';
    };
    area().querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
      sfx('click');
      if (multi) { picked[b.dataset.s] = !picked[b.dataset.s]; b.classList.toggle('sel', picked[b.dataset.s]); return; }
      if (b.dataset.s !== c.culprit) { b.classList.add('ng'); b.disabled = true; }
      judge([b.dataset.s]);
    });
    const dc = document.getElementById('lbDecide');
    if (dc) dc.onclick = () => judge(Object.keys(picked).filter(k => picked[k]));
  }
  function clear() {
    const c = cur.c, stars = cur.miss === 0 ? 3 : cur.miss <= 2 ? 2 : 1;
    const d = data(); d.cleared[c.id] = Math.max(d.cleared[c.id] || 0, stars); save(); Power.clear('lab', 'chem');
    let h = head('🎉 事件解決 — ' + esc(c.name));
    const culs = [].concat(c.culprit).map(id => c.suspects.find(s => s.id === id));
    h += '<div class="lb-box lb-center"><div class="lb-big">🎉</div><div class="lb-culs">' + culs.map(s => '<div>' + susPic(c, s) + '<b>' + esc(s.name) + '</b></div>').join('') + '</div><p>' + (culs.length > 1 ? '原因を 作ったのは この ' + culs.length + '人!' : '犯人は <b>' + esc(culs[0].name) + '</b>!') + '</p><div class="lb-stars big">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</div><p class="lb-small">まちがい ' + cur.miss + '回 ・ 実験 ' + cur.notes.length + '回</p></div>';
    h += '<div class="lb-box lb-talk"><img src="' + KORADON + '" alt=""><div><b>コラドンの 種あかし</b><p>' + c.reveal + '</p></div></div>';
    h += '<div class="lb-box lb-talk"><img src="' + KORARIN + '" alt=""><div><b>コラリンの まとめ</b><p>' + esc(c.summary) + '</p></div></div>';
    h += '<div class="lb-box"><div class="lb-h2">🔤 実験の 英語カード (タップで 発音)</div><div class="lb-vocab">';
    c.vocab.forEach(v => { h += '<button class="lb-vc" data-en="' + esc(v[0]) + '"><b>' + esc(v[0]) + '</b><small>' + esc(v[1]) + '</small></button>'; });
    h += '</div></div><button class="lb-primary" id="lbList">事件一覧へ</button>';
    area().innerHTML = h; bindHead();
    area().querySelectorAll('[data-en]').forEach(b => b.onclick = () => sayEn(b.dataset.en));
    document.getElementById('lbList').onclick = () => { sfx('click'); list(); };
  }

  function open() { BackNav.rule('pageLab', () => (inLab && cur ? caseView : null)); showPage('pageLab'); list(); const p = document.getElementById('pageLab'); if (p) p.scrollTop = 0; }
  return { open: open, stop: stop, _speechTexts: () => CASES.flatMap(c => c.vocab.map(v => ['N', v[0]])), _cases: CASES, _solub: solub, _period: period, _lag: dayLagMin, _circuit: circuit, _dissolve: dissolve, _cur: () => cur };
})();

;
