/* engine/juken.js — 4教科 道場 (国語・算数・社会・理科) の 入口 と、新しい 2つの コーナー
 *   ① 社会「日本の 農林水産業」(data/agri-data.js: AGRI) — 地図・グラフ・図かん・読み上げ・クイズ・地図クイズ
 *   ② 理科「中学受験 理科 4〜6年」(data/rika4-data.js: R4 + rika4-more.js 追加問題 + rika56-data.js 5・6年 + rika56-gen.js 計算) — 要点・図・一問一答・計算 練習 (無限 出題)・苦手 復習・分野チャート・TZ チャレンジ
 * 画面: pageJuken (#jkArea)。保存: State.v2.juken = { agri: {seen, quiz, map, rec}, r4: {rec, gen, chal, g: 見ている 学年, gmax: 今日の 問題の はんい}, lv, n: 1回の 問題数 }
 * Dependencies: State, saveState, showPage, sfx, JPMAP, AGRI, R4 (なくても 入口は 動く)
 */
const Juken = (function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const area = () => $('jkArea');
  const page = () => $('pageJuken');
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const DAY = 864e5;
  function D() {
    if (!State.v2) State.v2 = {};
    const d = State.v2.juken || (State.v2.juken = {});
    d.agri = d.agri || {}; d.agri.seen = d.agri.seen || {}; d.agri.quiz = d.agri.quiz || {}; d.agri.map = d.agri.map || {}; d.agri.rec = d.agri.rec || {};
    d.r4 = d.r4 || {}; d.r4.rec = d.r4.rec || {}; d.r4.gen = d.r4.gen || {}; d.r4.chal = d.r4.chal || 0;
    d.c = d.c || {}; d.why = d.why || []; d.day = d.day || {}; if (!d.lv) d.lv = 'all'; if (!d.n) d.n = 10; if (!d.r4.g) d.r4.g = 4; if (!d.r4.gmax) d.r4.gmax = 4;
    return d;
  }
  function save() { try { saveState(); } catch (e) {} }
  function snd(t) { try { sfx(t); } catch (e) {} }
  function setArea(a) { const p = page(); if (p) p.dataset.area = a || ''; }
  function dueIn(n) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d.getTime(); }

  // ───── 画面の 切りかえ (← は 1つ 前へ、一覧に もどったら 見ていた 位置へ) ─────
  const SCR = {}; let cur = 'home';
  let fixed = false;
  const EXTRA = {};   // juken-plus.js が 足す 画面
  const LIST = { home: 1, 'subj:jp': 1, 'subj:math': 1, 'subj:soc': 1, 'subj:sci': 1, agri: 1, r4: 1 };
  function go(v) {
    stopTalk(); stopTimer(); stopPad();
    const p = page(); if (p && LIST[cur]) SCR[cur] = p.scrollTop;
    cur = v; if (typeof BackNav !== 'undefined') BackNav.route('pageJuken', v);
    const [k, a] = v.split(':');
    const R = { home: home, subj: subj, agri: agriHome, ach: agriCh, amap: agriMap, atest: agriTest, r4: r4Home, ru: r4Unit, rq: r4UnitQuiz, rg: r4Gen, rday: r4Daily, rchal: r4Chal, rtips: r4Tips, rweak: r4Weak, mix: mixReview, agraph: agriGraph, aweak: agriWeak };
    (R[k] || EXTRA[k] || home)(a);
    if (p) { const y = LIST[v] ? (SCR[v] || 0) : 0; p.scrollTop = y; requestAnimationFrame(() => { p.scrollTop = y; }); }
  }
  function head(title, sub, back) {
    return '<div class="jk-head">' + (back ? '<button class="jk-back" data-go="' + back + '">←</button>' : '') + '<div><div class="jk-title">' + title + '</div>' + (sub ? '<div class="jk-sub">' + sub + '</div>' : '') + '</div></div>';
  }
  function bind(root) {
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { snd('click'); go(b.dataset.go); });
    root.querySelectorAll('[data-say]').forEach(b => b.onclick = e => { e.stopPropagation(); const t = b.closest('[data-text]'); talk(t ? t.dataset.text : b.dataset.say, b); });
    root.querySelectorAll('[data-ext]').forEach(b => b.onclick = () => { snd('click'); stopTalk(); try { EXT[b.dataset.ext].go(); } catch (e) { console.warn(e); } });
  }
  // 1回の 問題数 (10・20・30・全部)
  const nSeg = () => '<div class="jk-seg jk-nseg"><span>1回の 問題数</span>' + [10, 20, 30, 999].map(n => '<button data-n="' + n + '" class="' + (D().n === n ? 'on' : '') + '">' + (n === 999 ? '全部' : n + '問') + '</button>').join('') + '</div>';
  const bindN = r => r.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { snd('click'); D().n = +b.dataset.n; save(); r.querySelectorAll('[data-n]').forEach(x => x.classList.toggle('on', x === b)); });
  function show(html, after) { const r = area(); r.innerHTML = html; bind(r); if (after) after(r); }

  // ───── 読み上げ (日本語 音声) ─────
  let talkBtn = null;
  function cleanTalk(t) {
    return String(t).replace(/【発展】/g, 'はってん。').replace(/→/g, '、そして、').replace(/×/g, 'かける').replace(/÷/g, 'わる').replace(/=/g, 'イコール')
      .replace(/[〜~]/g, 'から').replace(/(\d)%/g, '$1パーセント').replace(/km²/g, '平方キロメートル').replace(/CO₂/g, '二酸化炭素')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/([^\x00-\x7F])\s+(?=[^\x00-\x7F])/g, '$1');
  }
  function talk(text, btn) {
    const same = btn && btn === talkBtn; stopTalk(); if (same) return;
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(cleanTalk(text));
    u.lang = 'ja-JP'; u.rate = 1.0;
    try { if (State.jaVoice) u.voice = State.jaVoice; } catch (e) {}
    talkBtn = btn || null; if (btn) btn.classList.add('on');
    u.onend = u.onerror = () => { if (btn) btn.classList.remove('on'); if (talkBtn === btn) talkBtn = null; };
    try { speechSynthesis.speak(u); } catch (e) {}
  }
  function stopTalk() { try { speechSynthesis.cancel(); } catch (e) {} if (talkBtn) talkBtn.classList.remove('on'); talkBtn = null; }
  const sayBtn = '<button class="jk-say" data-say="1" title="読み上げ">🔊</button>';

  // ───── 4教科の 入口 ─────
  const EXT = {
    kanken: { icon: '🈴', name: '漢検道場', sub: '漢字の 読み書き・熟語・ことわざ', go: () => Kanken.open() },
    lit: { icon: '🎭', name: '文学・芸術 事件ファイル', sub: '名作と 作者を 推理で', go: () => Hub.openList('lit', '🎭 文学·芸術') },
    news2: { icon: '🗞️', name: 'ニュース探偵', sub: '事実と 意見・グラフの わな (読解)', go: () => NewsDetective.open() },
    court: { icon: '⚖️', name: 'こども裁判所', sub: '証言の むじゅんを 見ぬく (論理)', go: () => KidsCourt.open() },
    code: { icon: '🔐', name: '暗号解読局', sub: '暗号・数列・うそつきパズル', go: () => CodeLab.open() },
    elem: { icon: '🎒', name: '小学 算数 ラダー', sub: '4年〜6年 · 図つき 解説', go: () => MathWorld.open('elem') },
    indian: { icon: '🇮🇳', name: 'インド式 計算道場', sub: '計算の ワザ', go: () => IndianMath.open() },
    mathworld: { icon: '🌏', name: '世界の 算数道場', sub: '中学・高校 数学ラダー', go: () => MathWorld.open() },
    mathLearn: { icon: '📐', name: '算数 試験対策', sub: '公式・図解・過去問', go: () => openMathLearn() },
    mathCase: { icon: '🔢', name: '算数・数学 事件ファイル', sub: '推理で 解く', go: () => Hub.openList('math', '🔢 算数·数学') },
    japan: { icon: '🗾', name: '日本列島ミステリー紀行', sub: '47都道府県 (地理)', go: () => JapanTrip.open() },
    time: { icon: '⏳', name: 'タイムトラベル探偵', sub: '縄文〜令和 (歴史)', go: () => TimeTravel.open() },
    wq: { icon: '🌐', name: '世界の 国 クイズ', sub: '国・首都・国旗', go: () => WorldQuiz.open() },
    scilad: { icon: '🔬', name: '理科・社会 ラダー', sub: '中学 歴史・地理・公民 / 理科 計算', go: () => MathWorld.open('sci') },
    socCase: { icon: '🏛', name: '社会科総合 事件ファイル', sub: '推理で 解く', go: () => Hub.openList('soc', '🏛 社会科総合') },
    heritage: { icon: '🌍', name: '世界遺産の旅', sub: '事件ファイル', go: () => Hub.openList('world', '🌍 世界遺産の旅') },
    scilab: { icon: '🧪', name: '理科 実験室', sub: '25の 実験 + 入試問題 · 予想→記録→グラフ→考察', go: () => SciLab.open() },
    wxlab: { icon: '🗺️', name: '天気図 実技道場', sub: '前線・高層天気図', go: () => WxLab.open() },
    labd: { icon: '🔎', name: 'ラボ探偵', sub: '実験で トリックを 見ぬけ', go: () => LabDetective.open() },
    sciCase: { icon: '🔬', name: '科学探偵 事件ファイル', sub: '推理で 解く', go: () => Hub.openList('science', '🔬 科学探偵') },
  };
  const SUBJ = {
    jp: { icon: '📖', name: '国語', col: '#c0504a', mine: [], ext: ['kanken', 'lit', 'news2', 'court', 'code'], note: '読解・ことばの きまり・記述の 道場は つぎに 作る 予定です。' },
    math: { icon: '🔢', name: '算数', col: '#2a6a9a', mine: [], ext: ['elem', 'indian', 'mathworld', 'mathLearn', 'mathCase', 'code'] },
    soc: { icon: '🗾', name: '社会', col: '#b0602a', mine: [['agri', '🌾', '日本の 農林水産業', '米・野菜・くだもの・畜産・水産・林業 + 自給率・世界の 農業 (小4〜中3)']], ext: ['japan', 'time', 'wq', 'scilad', 'socCase', 'heritage', 'court', 'news2'] },
    sci: { icon: '🔬', name: '理科', col: '#4a9a4a', mine: [['r4', '🎓', '中学受験 理科 4〜6年', '49単元 · 690問 + 計算は 無限 · 苦手 復習・TZ チャレンジ']], ext: ['scilab', 'wxlab', 'labd', 'scilad', 'sciCase'] },
  };
  function home() {
    setArea('');
    let h = '<div class="jk-hero"><div class="jk-kicker">中学受験 4教科</div><h1>4教科 道場</h1><p>国語・算数・社会・理科 ごとに、この アプリの 学習を まとめました。🆕 は 新しい コーナー です。</p></div><div class="jk-subjs">';
    Object.keys(SUBJ).forEach(k => {
      const s = SUBJ[k];
      h += '<button class="jk-subj" style="--c:' + s.col + '" data-go="subj:' + k + '"><span class="jk-si">' + s.icon + '</span><b>' + s.name + '</b><small>' + (s.mine.length ? '🆕 ' + s.mine.map(m => m[2]).join('・') : (s.ext.length + 'の コーナー')) + '</small></button>';
    });
    const due = mixList().length;
    h += '</div><button class="jk-big" style="--c:#7a4a9a" data-go="mix"><span class="jk-bi">🔁</span><span><b>きょうの 復習 (4教科 まぜて)</b><small>' + (due ? due + '問が 待って いるよ。まちがえた 問題から 出ます' : '解いた 問題が 1日・3日・7日・14日後に もどって きます') + '</small></span></button>' + (EXTRA.nk ? '<button class="jk-big" style="--c:#7a2a5a" data-go="nk"><span class="jk-bi">🏔️</span><span><b>難関中 チャレンジ</b><small>4教科の 難問 · コラドンたちの ミッションと 進化の 試験に 出ます</small></span></button>' : '') + (EXTRA.why ? '<button class="jk-big" style="--c:#c0504a" data-go="why"><span class="jk-bi">📒</span><span><b>まちがいノート</b><small>' + (D().why.length ? D().why.length + '件 · 計算ミス・読みまちがい・分からない を 分けて 見る' : 'まちがえた ときに 理由を おすと、ここに たまります') + '</small></span></button>' : '') + nSeg();
    show(h, bindN);
  }
  function subj(k) {
    const s = SUBJ[k] || SUBJ.soc; setArea(k === 'sci' ? 'science' : k === 'soc' ? 'soc' : '');
    let h = head(s.icon + ' ' + s.name, '', 'home');
    s.mine.forEach(m => { h += '<button class="jk-big" style="--c:' + s.col + '" data-go="' + m[0] + '"><span class="jk-bi">' + m[1] + '</span><span><em>🆕 NEW</em><b>' + m[2] + '</b><small>' + m[3] + '</small></span></button>'; });
    h += '<div class="jk-list">';
    s.ext.forEach(id => { const e = EXT[id]; if (e) h += '<button class="jk-row" data-ext="' + id + '"><span>' + e.icon + '</span><span><b>' + e.name + '</b><small>' + e.sub + '</small></span><i>›</i></button>'; });
    h += '</div>' + (s.note ? '<p class="jk-note">' + s.note + '</p>' : '') + '<p class="jk-note">ほかの コーナーから ← 事務所 で もどると 事務所の 画面に なります。</p>';
    show(h);
  }

  // ───── グラフ・図 (SVG) ─────
  function niceMax(v) { const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
  function figWrap(title, body, src) { return '<div class="jk-fig">' + (title ? '<div class="jk-ft">' + esc(title) + '</div>' : '') + body + (src ? '<div class="jk-src">資料: ' + esc(src) + '</div>' : '') + '</div>'; }
  function barChart(f) {
    const max = Math.max.apply(null, f.items.map(i => i[1]));
    let h = '<div class="jk-bars">';
    f.items.forEach((it, i) => {
      h += '<div class="jk-bar"><span class="jk-bl">' + esc(it[0]).replace(/\n/g, '<br>') + '</span><span class="jk-bt"><i style="width:' + Math.max(2, it[1] / max * 100) + '%;background:' + (it[2] || '#5a9a7a') + ';animation-delay:' + (i * 0.06) + 's"></i></span><span class="jk-bv">' + it[1] + '<small>' + esc(f.unit || '') + '</small></span></div>';
    });
    return figWrap(f.title, h + '</div>', f.src);
  }
  function lineChart(f) {
    const W = 340, H = 210, L = 36, T = 16, B = 26, R = Math.min(96, 30 + (f.s.length > 1 ? Math.max.apply(null, f.s.map(s => s.n.length)) * 12 : 0));
    const all = [].concat.apply([], f.s.map(s => s.v));
    const mn = Math.min(0, Math.min.apply(null, all)), mx = niceMax(Math.max.apply(null, all) - mn) + mn;
    const X = i => L + (W - L - R) * (f.x.length === 1 ? 0.5 : i / (f.x.length - 1));
    const Y = v => T + (H - T - B) * (1 - (v - mn) / (mx - mn));
    let g = '';
    for (let k = 0; k <= 4; k++) { const v = mn + (mx - mn) * k / 4, y = Y(v); g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="#e5e0d4"/><text x="' + (L - 4) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="#7a8088">' + (Math.round(v * 10) / 10) + '</text>'; }
    f.x.forEach((x, i) => { g += '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" fill="#5a6068">' + esc(x) + '</text>'; });
    const ends = f.s.map(s => ({ s: s, y: Y(s.v[s.v.length - 1]) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 13) ends[i].y = ends[i - 1].y + 13;
    f.s.forEach(s => {
      g += '<polyline fill="none" stroke="' + s.c + '" stroke-width="3" stroke-linejoin="round" points="' + s.v.map((v, i) => X(i) + ',' + Y(v)).join(' ') + '" class="jk-draw"/>';
      s.v.forEach((v, i) => { g += '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="3.5" fill="#fff" stroke="' + s.c + '" stroke-width="2"/>'; });
      const lv = s.v[s.v.length - 1], ly = ends.find(e => e.s === s).y;
      g += '<text x="' + (X(s.v.length - 1) + 7) + '" y="' + (ly + 4) + '" font-size="11" font-weight="700" fill="' + s.c + '">' + lv + (f.s.length > 1 ? ' ' + esc(s.n) : '') + '</text>';
    });
    g += '<text x="' + (L - 4) + '" y="10" text-anchor="end" font-size="10" fill="#7a8088">(' + esc(f.unit) + ')</text>';
    const leg = f.s.length > 1 ? '<div class="jk-leg">' + f.s.map(s => '<span><i style="background:' + s.c + '"></i>' + esc(s.n) + '</span>').join('') + '</div>' : '';
    return figWrap(f.title, leg + '<svg viewBox="0 0 ' + W + ' ' + H + '" class="jk-svg">' + g + '</svg>', f.src);
  }
  function pieChart(f) {
    let a0 = -Math.PI / 2, g = ''; const tot = f.items.reduce((s, i) => s + i[1], 0), cx = 80, cy = 80, r = 64, ri = 34;
    f.items.forEach(it => {
      const a1 = a0 + it[1] / tot * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0;
      const p = (rr, a) => (cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1);
      g += '<path d="M' + p(r, a0) + 'A' + r + ',' + r + ' 0 ' + big + ' 1 ' + p(r, a1) + 'L' + p(ri, a1) + 'A' + ri + ',' + ri + ' 0 ' + big + ' 0 ' + p(ri, a0) + 'Z" fill="' + it[2] + '" stroke="#fff" stroke-width="2"/>';
      a0 = a1;
    });
    g += '<text x="80" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="#333">' + esc(f.items[0][0]) + '</text><text x="80" y="94" text-anchor="middle" font-size="15" font-weight="700" fill="' + f.items[0][2] + '">' + f.items[0][1] + '%</text>';
    const leg = '<div class="jk-pleg">' + f.items.map(i => '<span><i style="background:' + i[2] + '"></i>' + esc(i[0]) + ' <b>' + i[1] + '%</b></span>').join('') + '</div>';
    return figWrap(f.title, '<div class="jk-pie"><svg viewBox="0 0 160 160">' + g + '</svg>' + leg + '</div>', f.src || 'およその 割合');
  }
  // 日本地図
  function mapSvg(o) {
    o = o || {}; const M = typeof JPMAP !== 'undefined' ? JPMAP : null; if (!M) return '<p class="jk-note">(地図データが ありません)</p>';
    let g = '<rect x="' + M.INSET[0] + '" y="' + M.INSET[1] + '" width="' + M.INSET[2] + '" height="' + M.INSET[3] + '" fill="none" stroke="#c8c0b0" stroke-dasharray="4 3"/>';
    Object.keys(M.P).forEach(k => { g += '<path d="' + M.P[k] + '" data-jis="' + k + '" fill="' + ((o.fill && o.fill[k]) || o.base || '#e9e4d6') + '" stroke="#fff" stroke-width="1.2"' + (o.click ? ' class="jk-pref"' : '') + '/>'; });
    if (o.extra) g += o.extra;
    if (o.labels) Object.keys(o.labels).forEach(k => { const c = M.C[k]; if (!c) return; const L = o.labels[k]; g += '<g class="jk-mlab"><circle cx="' + c[0] + '" cy="' + c[1] + '" r="22" fill="' + (L.c || '#333') + '" stroke="#fff" stroke-width="3"/><text x="' + c[0] + '" y="' + (c[1] + 9) + '" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">' + L.n + '</text></g>'; });
    return '<svg viewBox="0 0 ' + M.W + ' ' + M.H + '" class="jk-map">' + g + '</svg>';
  }
  const RANKC = ['#b8322a', '#d4603a', '#e08a4a', '#e8ae6a', '#f0cc90'];
  function rankFig(f) {
    const fill = {}, labels = {};
    f.items.forEach((it, i) => { fill[it[0]] = RANKC[i]; labels[it[0]] = { n: i + 1, c: RANKC[i] === '#f0cc90' ? '#c09040' : RANKC[i], t: it[1] }; });
    const bars = { title: '', unit: f.unit, items: f.items.map((it, i) => [(i + 1) + '位 ' + it[1], it[2], RANKC[i]]) };
    return figWrap(f.title, '<div class="jk-rank">' + mapSvg({ fill: fill, labels: labels }) + barChart(bars).replace('<div class="jk-fig">', '<div class="jk-fig in">') + '</div>', f.src);
  }
  // 海流
  function currentsFig() {
    const ar = (d, c, id) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="9" stroke-linecap="round" marker-end="url(#' + id + ')" opacity=".85" class="jk-flow"/>';
    const defs = '<defs><marker id="mr" markerWidth="5" markerHeight="5" refX="2.5" refY="2.5" orient="auto"><path d="M0,0L5,2.5L0,5Z" fill="#d0503a"/></marker><marker id="mb" markerWidth="5" markerHeight="5" refX="2.5" refY="2.5" orient="auto"><path d="M0,0L5,2.5L0,5Z" fill="#2a6ad0"/></marker></defs>';
    const t = (x, y, s, c) => '<text x="' + x + '" y="' + y + '" font-size="20" font-weight="800" fill="' + c + '" stroke="#fff" stroke-width="5" paint-order="stroke">' + s + '</text>';
    const ex = defs + ar('M30,655 C80,625 120,585 175,548 S260,528 300,505 S360,470 400,452 S470,410 560,360', '#d0503a', 'mr') + ar('M18,580 C10,520 30,470 80,440 S180,380 235,372 S258,318 300,288 S352,250 362,215 S375,180 385,165', '#d0503a', 'mr') + ar('M640,120 C600,180 540,220 500,260 S480,320 478,350', '#2a6ad0', 'mb') + ar('M300,30 C270,120 240,200 200,290', '#2a6ad0', 'mb') +
      '<ellipse cx="505" cy="335" rx="40" ry="26" fill="#ffd84a" opacity=".55"/>' + t(470, 395, '潮目', '#8a6a00') + t(300, 560, '黒潮 (日本海流)', '#d0503a') + t(40, 400, '対馬海流', '#d0503a') + t(520, 205, '親潮 (千島海流)', '#2a6ad0') + t(215, 185, 'リマン海流', '#2a6ad0') + t(560, 455, '太平洋', '#4a7aa0') + t(205, 270, '日本海', '#4a7aa0');
    return figWrap('日本の まわりの 海流と 潮目', mapSvg({ base: '#efe8d4', extra: ex }) + '<div class="jk-leg"><span><i style="background:#d0503a"></i>暖流</span><span><i style="background:#2a6ad0"></i>寒流</span><span><i style="background:#ffd84a"></i>潮目 (よい 漁場)</span></div>', '');
  }
  function zonesFig() {
    const t = (x, y, s, o) => '<text x="' + x + '" y="' + y + '" font-size="' + ((o && o.s) || 11) + '" text-anchor="' + ((o && o.a) || 'middle') + '" fill="' + ((o && o.c) || '#2a3a4a') + '" font-weight="' + ((o && o.w) || 600) + '">' + s + '</text>';
    let g = '<rect x="0" y="40" width="360" height="160" fill="#cfe6f5"/><path d="M0,40 L36,40 L36,200 L0,200Z" fill="#b89a6a"/><path d="M36,62 L150,74 L190,160 L360,172 L360,200 L36,200Z" fill="#8fb0c8"/>';
    g += '<line x1="62" y1="20" x2="62" y2="200" stroke="#6a7a8a" stroke-dasharray="4 3"/><line x1="262" y1="20" x2="262" y2="200" stroke="#d0503a" stroke-dasharray="5 3" stroke-width="2"/>';
    g += t(62, 16, '領海 12海里', { s: 9.5 }) + t(262, 16, '200海里 (約370km)', { s: 9.5, c: '#d0503a' }) + t(18, 34, '陸', { s: 10 });
    g += '<text x="48" y="38" font-size="20">🚤</text><text x="150" y="38" font-size="24">🚢</text><text x="300" y="38" font-size="28">🛳</text>';
    g += t(50, 58, '沿岸', { w: 800, c: '#2a7a3a', s: 12 }) + t(165, 58, '沖合', { w: 800, c: '#1d4f86', s: 12 }) + t(312, 58, '遠洋', { w: 800, c: '#b0322a', s: 12 });
    g += t(95, 92, '大陸棚 (深さ 200m くらいまで)', { s: 9.5, c: '#fff' }) + t(290, 190, '深い 海', { s: 10, c: '#fff' });
    g += t(95, 120, '日帰り・定置網', { s: 9.5 }) + t(200, 120, '数日・いわし・さば', { s: 9.5 }) + t(312, 120, '数か月・まぐろ', { s: 9.5 });
    return figWrap('漁業の 種類 (海の 断面図)', '<svg viewBox="0 0 360 200" class="jk-svg">' + g + '</svg>', '');
  }
  function cycleFig() {
    const EV = [[4, '🚜', '田おこし'], [5, '🌱', '代かき・田植え'], [6, '💧', '水の 管理・草とり'], [7, '☀', '中干し'], [8, '🌾', '穂が 出る'], [9, '✂', '稲かり'], [10, '🏭', 'だっこく・かんそう'], [1, '❄', '土づくり・計画']];
    const cx = 170, cy = 170, r = 118; let g = '<circle cx="170" cy="170" r="140" fill="#f6f1df"/><circle cx="170" cy="170" r="' + r + '" fill="none" stroke="#d9c98a" stroke-width="16"/>';
    for (let m = 1; m <= 12; m++) { const a = (m - 1) / 12 * Math.PI * 2 - Math.PI / 2; g += '<text x="' + (cx + 82 * Math.cos(a)) + '" y="' + (cy + 82 * Math.sin(a) + 4) + '" text-anchor="middle" font-size="11" fill="#8a7a4a">' + m + '月</text>'; }
    EV.forEach(e => { const a = (e[0] - 1) / 12 * Math.PI * 2 - Math.PI / 2, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); g += '<circle cx="' + x + '" cy="' + y + '" r="17" fill="#fff" stroke="#c9a227" stroke-width="2.5"/><text x="' + x + '" y="' + (y + 7) + '" text-anchor="middle" font-size="18">' + e[1] + '</text>'; });
    g += '<text x="170" y="166" text-anchor="middle" font-size="16" font-weight="800" fill="#7a5a1a">米づくりの</text><text x="170" y="186" text-anchor="middle" font-size="16" font-weight="800" fill="#7a5a1a">1年</text>';
    const list = '<div class="jk-steps sm">' + EV.map(e => '<span><b>' + e[0] + '月</b> ' + e[1] + ' ' + e[2] + '</span>').join('') + '</div>';
    return figWrap('', '<svg viewBox="0 0 340 340" class="jk-svg sq">' + g + '</svg>' + list, '');
  }
  function seasonFig() {
    const rows = [['促成栽培', '高知・宮崎の ピーマン', [11, 12, 1, 2, 3, 4, 5, 6], '#d0503a'], ['ふつう (露地)', '多くの 産地', [6, 7, 8, 9], '#8aa0a8'], ['抑制栽培', '長野の レタス', [6, 7, 8, 9, 10], '#2a6a9a']];
    let h = '<div class="jk-season"><div class="jk-sr hd"><span></span>' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => '<i>' + m + '</i>').join('') + '</div>';
    rows.forEach(r => { h += '<div class="jk-sr"><span><b>' + r[0] + '</b><small>' + r[1] + '</small></span>' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => '<i' + (r[2].indexOf(m) >= 0 ? ' style="background:' + r[3] + '"' : '') + '></i>').join('') + '</div>'; });
    h += '</div><p class="jk-cap">色の ついた 月に たくさん 出荷。ほかの 産地が 少ない 時期に 出すと 高く 売れる。</p>';
    return figWrap('いつ 出荷する? (出荷の 多い 月)', h, '');
  }
  function forestFig() {
    const S = [['🌱', '植林', '1年目', 14], ['🌿', '下草がり', '〜10年', 20], ['🌲', '枝打ち', '10〜20年', 28], ['🪓', '間伐', '15〜40年', 34], ['🌳', '伐採', '50年〜', 42]];
    return figWrap('森を 育てる 50年', '<div class="jk-forest">' + S.map((s, i) => '<div><span style="font-size:' + s[3] + 'px">' + s[0] + '</span><b>' + s[1] + '</b><small>' + s[2] + '</small></div>' + (i < S.length - 1 ? '<em>›</em>' : '')).join('') + '</div><p class="jk-cap">切った あとは また 植える (再造林) → 森が くり返し 使える。</p>', '');
  }
  function stepsFig(f) { return figWrap(f.title || '', '<div class="jk-flowc">' + f.items.map((s, i) => '<div><span>' + s[0] + '</span><b>' + esc(s[1]) + '</b><small>' + esc(s[2]) + '</small></div>' + (i < f.items.length - 1 ? '<em>›</em>' : '')).join('') + '</div>', ''); }
  function iconsFig(f) { return figWrap(f.title || '', '<div class="jk-icons">' + f.items.map(s => '<div><span>' + s[0] + '</span><b>' + esc(s[1]) + '</b><small>' + esc(s[2]) + '</small></div>').join('') + '</div>', ''); }
  function tableFig(title, head, rows, cols) {
    return figWrap(title, '<table class="jk-tbl"><tr>' + head.map(x => '<th>' + x + '</th>').join('') + '</tr>' + rows.map(r => '<tr>' + r.map((c, i) => '<td' + (cols && cols[i] ? ' style="' + cols[i] + '"' : '') + '>' + c + '</td>').join('') + '</tr>').join('') + '</table>', '');
  }
  function fig(f) {
    if (!f) return '';
    if (typeof f === 'string') return R4FIG[f] ? R4FIG[f]() : '';
    switch (f.type) {
      case 'rank': return rankFig(f); case 'bar': return barChart(f); case 'line': return lineChart(f); case 'pie': return pieChart(f);
      case 'steps': return stepsFig(f); case 'icons': return iconsFig(f); case 'cycle': return cycleFig(); case 'season': return seasonFig();
      case 'zones': return zonesFig(); case 'currents': return currentsFig(); case 'forest': return forestFig();
    }
    return '';
  }

  // ───── 共通 クイズ ─────
  // items: [{ q, opts:[正解, …], exp, key?, fig?, onAns?(ok) }]
  let QZ = null, timer = null;
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function quiz(cfg) {
    QZ = { cfg: cfg, i: 0, ok: 0, wrong: [] };
    qStep();
  }
  function qStep() {
    stopTimer();
    const Z = QZ, cfg = Z.cfg;
    if (Z.i >= cfg.items.length) return qDone();
    const it = cfg.items[Z.i], order = shuffle(it.opts.map((o, k) => k));
    let h = head(cfg.title, (Z.i + 1) + ' / ' + cfg.items.length + (cfg.sec ? ' ・ ⏱ <b id="jkT">' + cfg.sec + '</b>秒' : ''), cfg.back);
    h += '<div class="jk-prog"><i style="width:' + (Z.i / cfg.items.length * 100) + '%"></i></div>';
    h += (it.stem ? '<div class="jk-card jk-stem">' + it.stem + '</div>' : '') + '<div class="jk-card jk-q" data-text="' + esc((it.stemT || '') + it.q) + '">' + (it.tag ? '<div class="jk-tag">' + it.tag + '</div>' : '') + '<div class="jk-qt">' + esc(it.q).replace(/\n/g, '<br>') + '</div>' + sayBtn + (it.svg || '') + '</div><div class="jk-opts">';
    const key = it.num != null && !cfg.sec && D().inp !== 'sel';
    if (key) h += padHtml(it.unit); else order.forEach(k => { h += '<button class="jk-opt" data-k="' + k + '">' + esc(it.opts[k]) + '</button>'; });
    const hn = (cfg.hint || 0) - (Z.hu || 0), hc = it.steps && it.steps.length > 1; h += '</div>' + (cfg.hint && (hc || !key) ? '<button class="jk-hint" id="jkHi"' + (hn > 0 ? '' : ' disabled') + '>💡 ' + esc(cfg.hintBy || 'なかま') + 'の ひらめき <small>のこり ' + hn + '回</small></button><div id="jkHt"></div>' : '') + '<div id="jkFb"></div>';
    show(h, r => {
      let done = false; const t0 = Date.now();
      const hi = $('jkHi'); if (hi) hi.onclick = () => { if (done) return; snd('clue'); Z.hu = (Z.hu || 0) + 1; hi.disabled = true; hi.querySelector('small').textContent = 'のこり ' + (cfg.hint - Z.hu) + '回'; if (hc) $('jkHt').innerHTML = '<div class="jk-card jk-tip"><span>💡</span><div><b>さいしょの 一歩</b><p>' + esc(it.steps[0]) + '</p></div></div>'; else { const b = [...r.querySelectorAll('.jk-opt')].filter(x => x.dataset.k !== '0')[0]; if (b) { b.disabled = true; b.classList.add('off'); } $('jkHt').innerHTML = '<p class="jk-note">「これは ちがうと 思う!」 1つ 消えたよ。</p>'; } };
      const answer = (k, typed) => {
        if (done) return; done = true; stopTimer(); stopTalk(); stopPad();
        const ok = k === 0;
        r.querySelectorAll('.jk-opt').forEach(b => { b.disabled = true; if (+b.dataset.k === 0) b.classList.add('ok'); else if (+b.dataset.k === k) b.classList.add('ng'); });
        r.querySelectorAll('.jk-pad button').forEach(b => { b.disabled = true; });
        setArea({ math: 'math', soc: 'soc', jp: 'jp', sci: 'science' }[catOf(it)]);   // 学習記録と コインは 問題ごとの 教科で
        try { Power.at(it.fd || { math: 'word', soc: 'geo', jp: 'goi', sci: 'phys' }[catOf(it)], it.wt); } catch (e) {}   // 受験力の 分野 (engine/power.js)
        snd(ok ? 'correct' : 'wrong');
        if (ok) Z.ok++; else Z.wrong.push(it);
        fixed = false; if (it.onAns) it.onAns(ok); tally(it, ok);
        if (ok && (fixed || cfg.rv)) Coin.review(fixed);
        // まちがいの 理由が 分かる 答え → 教える。同じ 型を 数字を かえて もう一度 (1回だけ)
        const val = typed != null ? typed : k > 0 ? parseFloat(it.opts[k]) : null, dg = !ok && it.diag && val != null ? it.diag.find(w => Math.abs(w[0] - val) < 1e-6) : null;
        let more = '';
        if (!ok && it.re && !it.isRe) { const n = it.re(); n.isRe = 1; n.tag = '🔂 数字を かえて もう一度 · ' + (n.tag || ''); cfg.items.splice(Math.min(Z.i + 3, cfg.items.length), 0, n); more = '<p class="jk-re">🔂 同じ 型の 問題が、数字を かえて もう一度 出ます。</p>'; }
        save();
        const steps = it.steps ? '<ol class="jk-stepl">' + it.steps.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>' : '', an = esc(it.opts[0]);
        $('jkFb').innerHTML = '<div class="jk-fb ' + (ok ? 'ok' : 'ng') + '"><b>' + (ok ? '⭕ 正解!' : k < 0 && typed == null ? '⏱ 時間切れ… 正解は 「' + an + '」' : '❌ 正解は 「' + an + '」') + '</b>' + (dg ? '<p class="jk-dg">🔍 ' + esc(dg[1]) + '</p>' : '') + (it.exp ? '<p>💡 ' + esc(it.exp) + '</p>' : '') + steps + more + '</div>' + (ok ? '' : whyHtml()) + '<button class="jk-primary" id="jkNext">' + (Z.i + 1 < cfg.items.length ? '次へ →' : '結果を 見る') + '</button>';
        if (!ok) bindWhy($('jkFb'), it, Date.now() - t0);
        $('jkNext').onclick = () => { snd('click'); Z.i++; qStep(); };
        $('jkFb').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
      r.querySelectorAll('.jk-opt').forEach(b => b.onclick = () => answer(+b.dataset.k));
      if (key) bindPad(r, v => answer(Math.abs(v - it.num) < 1e-6 ? 0 : -1, v));
      if (cfg.sec) { let s = cfg.sec; timer = setInterval(() => { s--; const t = $('jkT'); if (t) t.textContent = s; if (s <= 0) answer(-1); }, 1000); }
    });
  }
  // ───── 数字を 打って 答える (本番と 同じ) ─────
  let padKey = null;
  function stopPad() { if (padKey) { document.removeEventListener('keydown', padKey); padKey = null; } }
  function padHtml(u) { return '<div class="jk-pad"><div class="jk-pin"><b id="jkIn"></b><span>' + esc(u || '') + '</span></div>' + ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', '⌫'].map(c => '<button data-p="' + c + '">' + c + '</button>').join('') + '<button class="go" data-p="ok">決定</button></div>'; }
  function bindPad(r, done) {
    stopPad(); let v = ''; const out = $('jkIn');
    const put = c => {
      if (c === 'ok') { if (v === '' || v === '.') return; return done(parseFloat(v)); }
      if (c === '⌫') v = v.slice(0, -1); else if (c === '.') { if (v.indexOf('.') < 0) v = (v || '0') + '.'; } else if (v.replace('.', '').length < 9) v = v === '0' ? c : v + c;
      out.textContent = v;
    };
    r.querySelectorAll('[data-p]').forEach(b => b.onclick = () => put(b.dataset.p));
    padKey = e => { if (!page().classList.contains('active') || !$('jkIn')) return stopPad(); const k = e.key; if (/^[0-9.]$/.test(k)) put(k); else if (k === 'Backspace') put('⌫'); else if (k === 'Enter') put('ok'); else return; e.preventDefault(); };
    document.addEventListener('keydown', padKey);
  }
  // ───── まちがいの 理由 ─────
  const WHY = [['calc', '✏️', '計算・書きまちがい'], ['read', '👀', '問題を 読みまちがえた'], ['unk', '❓', '考え方が 分からない']];
  const catOf = it => it.cat || (it.tag && /農|グラフ/.test(it.tag) ? 'soc' : 'sci');
  function whyHtml() { return '<div class="jk-why"><p>どうして まちがえた? (おすと まちがいノートに 入る)</p>' + WHY.map(w => '<button data-w="' + w[0] + '">' + w[1] + ' ' + w[2] + '</button>').join('') + '</div>'; }
  function bindWhy(root, it) {
    root.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
      snd('click'); const L = D().why, last = L[L.length - 1], t = Date.now(), e = { t: t, w: b.dataset.w, c: catOf(it), g: String(it.tag || '').replace(/^🔂[^·]*· /, '').slice(0, 30), q: String(it.q).slice(0, 90), a: String(it.opts ? it.opts[0] : '') };
      if (last && last.q === e.q && t - last.t < 6e5) L[L.length - 1] = e; else { L.push(e); Coin.add(1); }
      if (L.length > 300) L.splice(0, L.length - 300);
      root.querySelectorAll('[data-w]').forEach(x => x.classList.toggle('on', x === b)); save();
    });
  }
  // 日ごとの 正解・まちがいの 数 (教科ごと)
  function tally(it, ok) { const d = new Date(), k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(), T = D().day, o = T[k] || (T[k] = {}), c = catOf(it), r = o[c] || (o[c] = [0, 0]); r[ok ? 0 : 1]++; const ks = Object.keys(T); if (ks.length > 60) delete T[ks[0]]; }
  function qDone() {
    const Z = QZ, cfg = Z.cfg, n = cfg.items.length, pct = Math.round(Z.ok / n * 100);
    if (cfg.onDone) cfg.onDone(Z.ok, n);
    save();
    let h = head(cfg.title, '結果', cfg.back) + '<div class="jk-card jk-res"><div class="jk-big">' + (pct === 100 ? '🏆' : pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '💪') + '</div><p><b>' + n + '問中 ' + Z.ok + '問 正解 (' + pct + '%)</b></p>' + (cfg.resNote ? '<p class="jk-note">' + cfg.resNote(Z.ok, n) + '</p>' : '') + '</div>';
    if (Z.wrong.length) h += '<div class="jk-card"><div class="jk-ft">まちがえた 問題 (苦手 復習に 入りました)</div>' + Z.wrong.map(w => '<div class="jk-wr"><b>' + esc(w.q).replace(/\n/g, ' ') + '</b><span>→ ' + esc(w.opts[0]) + '</span></div>').join('') + '</div>';
    h += '<button class="jk-primary" id="jkAgain">もう一度</button><button class="jk-secondary jk-bk">もどる</button>';
    show(h, () => { $('jkAgain').onclick = () => { snd('click'); cfg.again ? cfg.again() : quiz(cfg); }; });
  }

  // ═════════════ 社会: 日本の 農林水産業 ═════════════
  const AG = () => (typeof AGRI !== 'undefined' ? AGRI : { ch: [], mapq: [] });
  const hasLv = c => D().lv === 'all' || c.lv === '小4' || c.lv === '小5';
  function agriHome() {
    setArea('soc');
    const d = D().agri, A = AG();
    let h = head('🌾 日本の 農林水産業', '小4〜中3 · 地図・グラフ・読み上げ・クイズ', 'subj:soc');
    h += '<div class="jk-card jk-intro"><p>米・野菜・くだもの・畜産・水産・林業を、地図と グラフで 見て、🔊 で 聞いて、クイズで 確かめよう。「中学まで」に すると 【発展】の 枝 (歴史・世界・貿易) も 出ます。</p><div class="jk-seg"><button data-lv="sho" class="' + (D().lv === 'sho' ? 'on' : '') + '">小学生</button><button data-lv="all" class="' + (D().lv === 'all' ? 'on' : '') + '">中学まで (発展つき)</button></div></div>';
    h += '<div class="jk-grid">';
    A.ch.forEach(c => {
      const cards = c.cards.filter(hasLv), seen = cards.filter(k => d.seen[c.id + ':' + k.t]).length, best = d.quiz[c.id];
      h += '<button class="jk-ch" style="--c:' + c.col + '" data-go="ach:' + c.id + '"><span class="jk-ci">' + c.icon + '</span><b>' + c.name + '</b><small>' + c.sub + '</small><span class="jk-mini"><i style="width:' + (cards.length ? seen / cards.length * 100 : 0) + '%"></i></span><em>' + seen + '/' + cards.length + (best != null ? ' · クイズ ' + best + '%' : '') + '</em></button>';
    });
    h += '</div><div class="jk-two"><button class="jk-tool" data-go="amap"><span>🗾</span><b>地図クイズ</b><small>産地を 地図で タップ · ' + Object.keys(d.map).filter(k => d.map[k][0] > 0).length + '/' + A.mapq.length + '</small></button><button class="jk-tool" data-go="atest"><span>📝</span><b>総合テスト</b><small>全部の 章から (' + A.ch.reduce((n, c) => n + c.quiz.length, 0) + '問)</small></button></div>';
    const wk = agriList().filter(o => isDue(d.rec, o.k) && d.rec[o.k][3] > 0).length;
    h += '<div class="jk-two"><button class="jk-tool" data-go="agraph"><span>📊</span><b>グラフを 読む</b><small>差・合計・何倍・いちばん 変わった 時期 (毎回 新しい 問題)</small></button><button class="jk-tool" data-go="aweak"><span>🔁</span><b>苦手 復習</b><small>' + (wk ? wk + '問 待って いる' : 'いまは 0問') + '</small></button></div>' + nSeg();
    show(h, r => { bindN(r); r.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { snd('click'); D().lv = b.dataset.lv; save(); agriHome(); }); });
  }
  function agriCh(id) {
    setArea('soc');
    const A = AG(), c = A.ch.find(x => x.id === id) || A.ch[0], d = D().agri;
    const cards = c.cards.filter(hasLv);
    let h = head(c.icon + ' ' + c.name, c.sub, 'agri');
    h += '<div class="jk-row2"><button class="jk-secondary sm" id="jkAll">🔊 全部 読む</button><button class="jk-primary sm" id="jkChQ">📝 この 章の クイズ (' + c.quiz.filter(q => D().lv === 'all' || q[0].indexOf('【発展】') < 0).length + '問)</button></div>';
    cards.forEach((k, i) => {
      const adv = k.lv === '中学' || k.lv === '中3';
      h += '<div class="jk-card jk-lesson' + (adv ? ' adv' : '') + '" data-text="' + esc(k.t + '。' + k.txt.join(' ')) + '" data-key="' + esc(c.id + ':' + k.t) + '"><div class="jk-lh"><span class="jk-lv">' + (adv ? '🌿 発展 ' : '') + k.lv + '</span><b>' + (i + 1) + '. ' + esc(k.t.replace('【発展】', '')) + '</b>' + sayBtn + '</div>' + k.txt.map(p => '<p>' + esc(p) + '</p>').join('') + fig(k.fig) + '</div>';
    });
    const idx = A.ch.indexOf(c), nx = A.ch[idx + 1];
    h += nSeg() + '<button class="jk-primary" id="jkChQ2">📝 クイズで 確かめる</button>' + (nx ? '<button class="jk-secondary" data-go="ach:' + nx.id + '">次の 章: ' + nx.icon + ' ' + nx.name + ' →</button>' : '');
    show(h, r => {
      // 見た カードを 記録 (画面に 入ったら)
      const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const k = e.target.dataset.key; if (k && !d.seen[k]) { d.seen[k] = 1; save(); } } }), { threshold: 0.5 }) : null;
      r.querySelectorAll('.jk-lesson').forEach(el => { if (io) io.observe(el); else d.seen[el.dataset.key] = 1; });
      bindN(r);
      const startQ = () => { snd('click'); agriQuiz(c); };
      $('jkChQ').onclick = startQ; $('jkChQ2').onclick = startQ;
      $('jkAll').onclick = e => talk(cards.map(k => k.t + '。' + k.txt.join(' ')).join(' '), e.currentTarget);
    });
  }
  // 記録つきの 問題 (章id:番号)。R = 記録の 表
  function agriList() { const out = []; AG().ch.forEach(c => c.quiz.forEach((q, i) => { if (D().lv === 'all' || q[0].indexOf('【発展】') < 0) out.push({ c: c, i: i, k: c.id + ':' + i }); })); return out; }
  function agriItems(list, tag) { return list.map(o => { const q = o.c.quiz[o.i]; return { q: q[0], opts: q[1], exp: q[2], tag: tag ? o.c.icon + ' ' + o.c.name : '', onAns: ok => mark(o.k, ok, D().agri.rec) }; }); }
  // 出す 順: まちがえて 復習の 日が 来た → まだ 解いて いない → 忘れかけ → 覚えた
  // まだの 問題 5割・苦手 3割・復習の 日が 来た 問題 2割。直前の セットの 問題は 後回し (engine/fresh.js)
  function mixq(id, list, R, n, w) {
    const now = Date.now(), k = o => o.k, due = o => R[o.k] && R[o.k][1] <= now;
    return Fresh.mix(id, [[list.filter(o => !R[o.k]), .5, w], [list.filter(o => due(o) && R[o.k][3] > 0), .3], [list.filter(o => due(o) && R[o.k][3] === 0), .2], [list.filter(o => R[o.k] && !due(o)), 0]], Math.min(n, list.length), k, Math.min(n, 20));
  }
  const isDue = (R, k) => { const r = R[k]; return !!r && r[1] <= Date.now(); };
  function agriWeak() {
    const R = D().agri.rec, L = agriList().filter(o => isDue(R, o.k) && R[o.k][3] > 0);
    if (!L.length) return show(head('🔁 苦手 復習 (農林水産業)', '', 'agri') + '<div class="jk-card jk-res"><div class="jk-big">✨</div><p>いま 復習する 問題は ありません。</p></div><button class="jk-primary" data-go="atest">総合テストへ</button>');
    quiz({ title: '🔁 苦手 復習 (農林水産業)', rv: 1, back: 'agri', items: agriItems(Fresh.take('jk:ag', L, D().n, o => o.k), true), again: agriWeak });
  }
  // グラフを 読む 問題 (章の グラフから 自動で 作る → 何回でも 新しい)
  function graphItem() {
    const F = []; AG().ch.forEach(c => c.cards.forEach(k => { const f = k.fig; if (!f || !hasLv(k)) return; if (f.type === 'line') F.push([c, f]); else if ((f.type === 'rank' || f.type === 'bar' || f.type === 'pie') && f.items.length >= 4) F.push([c, f]); }));
    const [c, f] = pick(F), u = f.unit || '%', out = o => Object.assign({ svg: fig(f), tag: '📊 グラフを 読む · ' + c.name }, o), t2 = v => Math.round(v * 10) / 10;
    if (f.type === 'line') {
      const s = pick(f.s), n = f.x.length, a = rnd(n - 1), b = a + 1 + rnd(n - a - 1), d = t2(s.v[b] - s.v[a]), nm = f.s.length > 1 ? '「' + s.n + '」は ' : '';
      if (d === 0) return graphItem();
      if (rnd(2)) return out({ q: nm + f.x[a] + ' から ' + f.x[b] + ' までに どう かわった?', opts: numOpts(Math.abs(d), '', [Math.abs(d) * 2, s.v[b], s.v[a]]).map(v => v + u + (d > 0 ? ' ふえた・上がった' : ' へった・下がった')).slice(0, 3).concat([Math.abs(d) + u + (d > 0 ? ' へった・下がった' : ' ふえた・上がった')]), steps: [f.x[b] + ': ' + s.v[b] + u + '、' + f.x[a] + ': ' + s.v[a] + u, 'ちがい = ' + Math.abs(d) + u] });
      let mi = 0; for (let i = 1; i < n; i++) if (Math.abs(s.v[i] - s.v[i - 1]) > Math.abs(s.v[mi + 1] - s.v[mi])) mi = i - 1;
      const difs = s.v.slice(1).map((v, i) => Math.abs(v - s.v[i])); if (difs.filter(x => Math.abs(x - difs[mi]) < 1e-9).length > 1 || n < 5) return graphItem();
      const L = i => f.x[i] + ' → ' + f.x[i + 1];
      return out({ q: nm + 'となり合う 時期で、いちばん 大きく かわった のは?', opts: [L(mi)].concat(shuffle([...Array(n - 1).keys()].filter(i => i !== mi)).slice(0, 3).map(L)), steps: ['線の かたむきが いちばん 急な ところを さがす', L(mi) + ': ' + t2(difs[mi]) + u] });
    }
    const I = f.items.map(i => f.type === 'rank' ? [i[1], i[2]] : [String(i[0]).replace(/\n/g, ' '), i[1]]).filter(i => i[0] !== 'その他'), t = rnd(3);
    if (I.length < 3) return graphItem();
    if (t === 0 && I[0][1] < 1e6) { const [a, b] = shuffle(I).slice(0, 2).sort((x, y) => y[1] - x[1]), d = t2(a[1] - b[1]); if (d <= 0) return graphItem(); return out({ q: '「' + a[0] + '」と 「' + b[0] + '」の 差は?', opts: numOpts(d, u, [t2(a[1] + b[1]), b[1], t2(d * 2)]), steps: [a[1] + ' − ' + b[1] + ' = ' + d + u] }); }
    if (t === 1) { const s = t2(I[0][1] + I[1][1]); return out({ q: '「' + I[0][0] + '」と 「' + I[1][0] + '」を 合わせると?', opts: numOpts(s, u, [t2(I[0][1] - I[1][1]), t2(s + I[2][1]), I[0][1]]), steps: [I[0][1] + ' + ' + I[1][1] + ' = ' + s + u] }); }
    const P = []; I.forEach(a => I.forEach(b => { const r = a[1] / b[1]; if (b[1] > 0 && r >= 1.8 && Math.abs(r - Math.round(r)) <= 0.12 * Math.round(r) && Math.round(r) <= 30) P.push([a, b, Math.round(r)]); }));
    if (!P.length) return graphItem();
    const [a, b, r] = pick(P); return out({ q: '「' + a[0] + '」は 「' + b[0] + '」の およそ 何倍?', opts: numOpts(r, '倍', [r + 1, r * 2, r + 3]), steps: [a[1] + ' ÷ ' + b[1] + ' = ' + t2(a[1] / b[1]) + ' → 約 ' + r + '倍'] });
  }
  function agriGraph() { setArea('soc'); const items = []; for (let i = 0; i < Math.min(20, D().n); i++) items.push(Fresh.gen(graphItem, q => q.q + q.tag)); quiz({ title: '📊 グラフを 読む', back: 'agri', items: items, again: agriGraph }); }
  function agriQuiz(c) {
    const L = agriList().filter(o => o.c === c), items = agriItems(mixq('jk:ag', L, D().agri.rec, D().n));
    quiz({ title: c.icon + ' ' + c.name + ' クイズ', back: 'ach:' + c.id, again: () => agriQuiz(c), items: items, onDone: (ok, n) => { const d = D().agri, p = Math.round(ok / n * 100); if (d.quiz[c.id] == null || p > d.quiz[c.id]) d.quiz[c.id] = p; } });
  }
  function agriTest() {
    quiz({ title: '📝 農林水産業 総合テスト', back: 'agri', items: agriItems(mixq('jk:ag', agriList(), D().agri.rec, D().n === 999 ? 50 : D().n), true), again: agriTest });
  }
  function agriMap() {
    setArea('soc');
    const A = AG(), d = D().agri;
const mr = i => d.map[i] || [0, 0], ix = A.mapq.map((q, i) => i), order = Fresh.mix('jk:map', [[ix.filter(i => !d.map[i]), .6], [ix.filter(i => mr(i)[1] >= Math.max(1, mr(i)[0])), .3], [ix.filter(i => mr(i)[0] > mr(i)[1]), .1]], 10);
    let n = 0, ok = 0; const N = Math.min(10, order.length);
    const step = () => {
      if (n >= N) {
        show(head('🗾 地図クイズ', '結果', 'agri') + '<div class="jk-card jk-res"><div class="jk-big">' + (ok === N ? '🏆' : ok >= 7 ? '🎉' : '💪') + '</div><p><b>' + N + '問中 ' + ok + '問 正解</b></p></div><button class="jk-primary" data-go="amap">もう一度</button><button class="jk-secondary" data-go="agri">もどる</button>');
        return;
      }
      const qi = order[n], q = A.mapq[qi];
      show(head('🗾 地図クイズ', (n + 1) + ' / ' + N + ' ・ 正解 ' + ok, 'agri') + '<div class="jk-card jk-q" data-text="' + esc(q[0]) + '"><div class="jk-qt">' + esc(q[0]) + '</div>' + sayBtn + '<p class="jk-note">地図の 都道府県を タップしよう (左上の 枠は 沖縄)</p></div><div class="jk-card jk-mapq">' + mapSvg({ click: true }) + '</div><div id="jkFb"></div>', r => {
        let done = false;
        r.querySelectorAll('.jk-pref').forEach(p => p.onclick = () => {
          if (done) return; done = true;
          const k = +p.dataset.jis, good = q[1].indexOf(k) >= 0, M = JPMAP;
          q[1].forEach(j => { const e = r.querySelector('.jk-pref[data-jis="' + j + '"]'); if (e) e.setAttribute('fill', '#3a9a5a'); });
          if (!good) p.setAttribute('fill', '#d0503a');
          snd(good ? 'correct' : 'wrong'); if (good) ok++;
          const rec = d.map[qi] || [0, 0]; rec[good ? 0 : 1]++; d.map[qi] = rec; save();
          $('jkFb').innerHTML = '<div class="jk-fb ' + (good ? 'ok' : 'ng') + '"><b>' + (good ? '⭕ 正解!' : '❌ 正解は ' + q[1].map(j => M.N[j]).join('・')) + (good ? '' : ' (タップ: ' + M.N[k] + ')') + '</b><p>💡 ' + esc(q[2]) + '</p></div><button class="jk-primary" id="jkNext">次へ →</button>';
          $('jkNext').onclick = () => { snd('click'); n++; step(); };
          $('jkFb').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      });
    };
    step();
  }

  // ═════════════ 理科: 中学受験 理科 4年 ═════════════
  const RR = () => (typeof R4 !== 'undefined' ? R4 : { U: [], F: {}, TIPS: [] });
  const BOX = [0, 1, 3, 7, 14];     // 正解 回数ごとの 次の 復習 (日)
  function rec(k) { return D().r4.rec[k]; }
  function mark(k, ok, tbl) {
    const R = tbl || D().r4.rec, r = R[k] || [0, 0, 0, 0];   // [box, due, ok, ng]
    fixed = ok && r[3] > 0 && r[0] < 3 && r[1] <= Date.now();   // 前に まちがえた 問題を 直せた → コイン・復習ミッション
    if (ok) { r[0] = Math.min(r[0] + 1, BOX.length - 1); r[1] = dueIn(BOX[r[0]]); r[2]++; }
    else { r[0] = 0; r[1] = Date.now(); r[3]++; }
    R[k] = r;
  }
  function unitStat(u) { let ok = 0, ng = 0, mas = 0; u.q.forEach((q, i) => { const r = rec(u.id + ':' + i); if (r) { ok += r[2]; ng += r[3]; if (r[0] >= 3) mas++; } }); const g = D().r4.gen[u.gen] || [0, 0]; return { ok: ok + g[0], ng: ng + g[1], mas: mas, tot: u.q.length }; }
  const gr = u => u.g || 4;
  const inRange = u => gr(u) <= D().r4.gmax;
  function fieldStat() {
    const o = {}; Object.keys(RR().F).forEach(f => o[f] = [0, 0]);
    RR().U.forEach(u => { const s = unitStat(u); o[u.f][0] += s.ok; o[u.f][1] += s.ng; });
    return o;
  }
  function radar() {
    const F = RR().F, st = fieldStat(), keys = ['bio', 'earth', 'chem', 'phys'], cx = 140, cy = 112, R = 78;
    const ang = i => -Math.PI / 2 + i * Math.PI / 2;
    let g = '';
    [0.25, 0.5, 0.75, 1].forEach(s => { g += '<polygon points="' + keys.map((k, i) => (cx + R * s * Math.cos(ang(i))) + ',' + (cy + R * s * Math.sin(ang(i)))).join(' ') + '" fill="none" stroke="#e0dccf"/>'; });
    const val = k => { const s = st[k]; return s[0] + s[1] ? s[0] / (s[0] + s[1]) : 0; };
    g += '<polygon points="' + keys.map((k, i) => (cx + R * Math.max(0.04, val(k)) * Math.cos(ang(i))) + ',' + (cy + R * Math.max(0.04, val(k)) * Math.sin(ang(i)))).join(' ') + '" fill="rgba(74,154,74,.25)" stroke="#3a8a4a" stroke-width="2.5"/>';
    keys.forEach((k, i) => {
      const x = cx + (R + 24) * Math.cos(ang(i)), y = cy + (R + 18) * Math.sin(ang(i)), s = st[k], p = s[0] + s[1] ? Math.round(val(k) * 100) + '%' : '—';
      g += '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="13" font-weight="800" fill="' + F[k][2] + '">' + F[k][0] + F[k][1] + '</text><text x="' + x + '" y="' + (y + 15) + '" text-anchor="middle" font-size="12" fill="#555">' + p + '</text>';
    });
    const weak = keys.filter(k => st[k][0] + st[k][1] >= 5).sort((a, b) => val(a) - val(b))[0];
    return '<div class="jk-radar"><svg viewBox="0 0 280 232">' + g + '</svg><div><b>分野チャート</b><p>' + (weak ? '今いちばん 低いのは <b style="color:' + F[weak][2] + '">' + F[weak][1] + '</b>。この 分野から やろう!' : 'まず 「今日の 10問」で 記録を つけよう。正答率が 分野ごとに 出ます。') + '</p></div></div>';
  }
  function dueKeys() {
    const now = Date.now(), out = [];
    RR().U.forEach(u => u.q.forEach((q, i) => { const k = u.id + ':' + i, r = rec(k); if (r && r[1] <= now && r[3] > 0) out.push(k); }));
    return out;
  }
  function r4Home() {
    setArea('science');
    const R = RR(), d = D().r4, due = dueKeys().length, G = d.g, nq = R.U.reduce((a, u) => a + u.q.length, 0);
    let h = head('🎓 中学受験 理科', '4〜6年 · ' + R.U.length + '単元 · 一問一答 ' + nq + '問 + 計算 ' + Object.keys(GEN).length + '種 (無限)', 'subj:sci') + radar();
    h += '<div class="jk-card"><div class="jk-ft">「今日の 問題」と 「TZ チャレンジ」の はんい</div><div class="jk-seg">' + [[4, '4年'], [5, '5年まで'], [6, '6年まで']].map(x => '<button data-gm="' + x[0] + '" class="' + (d.gmax === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>' + nSeg() + '</div>';
    h += '<div class="jk-two"><button class="jk-tool hot" data-go="rday"><span>📅</span><b>今日の 問題</b><small>苦手 → 低い 分野 → 新しい 問題 の 順</small></button><button class="jk-tool" data-go="rchal"><span>⏱</span><b>TZ チャレンジ</b><small>計算 10問 · 1問 60秒 · 最高 ' + (d.chal || 0) + '点</small></button></div>';
    h += '<div class="jk-two"><button class="jk-tool" data-go="rweak"><span>🔁</span><b>苦手 復習</b><small>' + (due ? due + '問 待って いる' : 'いまは 0問') + '</small></button><button class="jk-tool" data-go="rtips"><span>💡</span><b>理科が 伸びる コツ</b><small>8つの 勉強法</small></button></div>';
    h += '<div class="jk-seg jk-gseg">' + [4, 5, 6].map(g => '<button data-g="' + g + '" class="' + (G === g ? 'on' : '') + '">' + g + '年<small>' + R.U.filter(u => gr(u) === g).length + '単元</small></button>').join('') + '</div>';
    ['phys', 'chem', 'bio', 'earth'].forEach(f => {
      const F = R.F[f], L = R.U.filter(u => u.f === f && gr(u) === G); if (!L.length) return;
      h += '<div class="jk-fh" style="color:' + F[2] + '">' + F[0] + ' ' + F[1] + '</div><div class="jk-units">';
      L.forEach(u => { const s = unitStat(u), p = s.ok + s.ng ? Math.round(s.ok / (s.ok + s.ng) * 100) : null; h += '<button class="jk-unit" style="--c:' + F[2] + '" data-go="ru:' + u.id + '"><span>' + u.icon + '</span><b>' + u.name + '</b>' + (u.gen ? '<em>計算</em>' : '') + '<span class="jk-mini"><i style="width:' + (s.mas / s.tot * 100) + '%"></i></span><small>' + (p == null ? 'まだ' : '正答 ' + p + '%') + ' · 覚えた ' + s.mas + '/' + s.tot + '</small></button>'; });
      h += '</div>';
    });
    show(h, r => {
      bindN(r);
      r.querySelectorAll('[data-gm]').forEach(b => b.onclick = () => { snd('click'); d.gmax = +b.dataset.gm; save(); r.querySelectorAll('[data-gm]').forEach(x => x.classList.toggle('on', x === b)); });
      r.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { snd('click'); d.g = +b.dataset.g; save(); const p = page(), y = p.scrollTop; r4Home(); p.scrollTop = y; });
    });
  }
  const LAB = { elec: ['circuit', '電気回路'], light: ['lens', '凸レンズ'], moon: ['moon', '月の 満ち欠け'], sun: ['sky', '太陽の 日周運動'], river: ['sedi', '流水と 堆積'], land: ['sedi', '流水と 堆積'], soln: ['neut', '中和と pH'], plant: ['transp', '植物の 蒸散'], water: ['dew', '露点と 湿度'] };
  function r4Unit(id) {
    setArea('science');
    const R = RR(), u = R.U.find(x => x.id === id) || R.U[0], F = R.F[u.f], s = unitStat(u);
    let h = head(u.icon + ' ' + u.name, F[0] + ' ' + F[1] + ' · 覚えた ' + s.mas + '/' + s.tot, 'r4');
    h += '<div class="jk-card jk-lesson" data-text="' + esc(u.name + '。' + u.pts.join(' ')) + '"><div class="jk-lh"><span class="jk-lv" style="background:' + F[2] + '">要点</span><b>まず ここを 読もう</b>' + sayBtn + '</div><ul class="jk-pts">' + u.pts.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' + (u.fig ? fig(u.fig) : fig56(u.id)) + '</div>';
    const adv = u.q.filter(q => q[0].indexOf('【応用】') === 0).length;
    h += nSeg() + '<button class="jk-primary" data-go="rq:' + u.id + '">📝 一問一答 (全 ' + u.q.length + '問 · 苦手と 新しい 問題から)</button>' + (adv ? '<button class="jk-primary alt" data-go="rq:' + u.id + '!">🔥 応用だけ (' + adv + '問)</button>' : '');
    if (u.gen) h += '<button class="jk-primary alt" data-go="rg:' + u.gen + '">🧮 計算 れんしゅう (何回でも 新しい 問題)</button>';
    if (LAB[u.id]) h += '<button class="jk-secondary" id="jkLab">🧪 理科 実験室で ためす: ' + LAB[u.id][1] + '</button>';
    show(h, r => { bindN(r); const b = $('jkLab'); if (b) b.onclick = () => { snd('click'); Pack.need('lab', () => { SciLab.open(); setTimeout(() => { const c = document.querySelector('#slArea [data-e="' + LAB[u.id][0] + '"]'); if (c) c.click(); }, 60); }); }; });
  }
  function r4Items(list) { return list.map(o => { const q = o.u.q[o.i]; return { q: q[0], opts: q[1], exp: q[2], fd: o.u.f, tag: o.u.icon + ' ' + o.u.name, onAns: ok => mark(o.u.id + ':' + o.i, ok) }; }); }
  function r4UnitQuiz(id) {
    const hard = /!$/.test(id), uid = id.replace('!', ''), u = RR().U.find(x => x.id === uid);
    let L = u.q.map((q, i) => ({ u: u, i: i, k: u.id + ':' + i })); if (hard) L = L.filter(o => u.q[o.i][0].indexOf('【応用】') === 0);
    quiz({ title: u.icon + ' ' + u.name + (hard ? ' 応用' : ''), back: 'ru:' + uid, items: r4Items(mixq('jk:r4', L, D().r4.rec, D().n)), again: () => r4UnitQuiz(id) });
  }
  function r4Daily() {
    const N = D().n === 999 ? 50 : D().n, all = []; RR().U.filter(inRange).forEach(u => u.q.forEach((q, i) => all.push({ u: u, i: i, k: u.id + ':' + i })));
    const st = fieldStat(), fv = f => { const s = st[f]; return s[0] + s[1] ? s[0] / (s[0] + s[1]) : 0.5; };
    const sel = mixq('jk:r4', all, D().r4.rec, N, o => fv(o.u.f));   // 正答率の 低い 分野の 新しい 問題を 出やすく
    quiz({ title: '📅 今日の ' + sel.length + '問', back: 'r4', items: r4Items(sel), again: r4Daily });
  }
  // 4教科の ごちゃまぜ 復習: 理科 + 社会 で、復習の 日が 来た 問題 (まちがえた もの 優先)
  function mixList() {
    const A = agriList().filter(o => isDue(D().agri.rec, o.k)).map(o => ({ a: o, k: 'a' + o.k, ng: D().agri.rec[o.k][3] })), B = [];
    RR().U.forEach(u => u.q.forEach((q, i) => { const k = u.id + ':' + i, r = rec(k); if (r && r[1] <= Date.now()) B.push({ r: { u: u, i: i, k: k }, k: k, ng: r[3] }); }));
    return A.concat(B, EXTRA._mix ? EXTRA._mix() : []);
  }
  function mixReview() {
    setArea(''); const L = mixList();
    if (!L.length) return show(head('🔁 きょうの 復習', '', 'home') + '<div class="jk-card jk-res"><div class="jk-big">✨</div><p>いま 復習する 問題は ありません。<br>解いた 問題は、1日後 → 3日後 → 7日後 → 14日後 に ここへ もどって きます。まちがえた 問題は すぐに 出ます。</p></div><button class="jk-primary" data-go="rday">理科の 今日の 問題へ</button><button class="jk-secondary" data-go="atest">社会の 総合テストへ</button>');
    // 教科ごとに 同じ 数ずつ (足りない 教科の 分は ほかから)
    const N = D().n === 999 ? 50 : D().n, by = {}, P = []; L.forEach(o => { const s = o.a ? 'soc' : o.r ? 'sci' : o.s; (by[s] = by[s] || []).push(o); });
    const S = shuffle(Object.keys(by)), c = {}; let m = 0; for (let go = 1; go && m < N;) { go = 0; S.forEach(s => { if (m < N && (c[s] || 0) < by[s].length) { c[s] = (c[s] || 0) + 1; m++; go = 1; } }); }
    S.forEach(s => { if (c[s]) P.push(...Fresh.mix('jk:mix', [[by[s].filter(o => o.ng > 0), .6], [by[s].filter(o => !o.ng), .4]], c[s], o => o.k, N)); });
    quiz({ title: '🔁 きょうの 復習', rv: 1, back: 'home', items: shuffle(P).map(o => o.x ? o.x() : o.a ? agriItems([o.a], true)[0] : r4Items([o.r])[0]), again: mixReview });
  }
  function r4Weak() {
    const keys = dueKeys(); if (!keys.length) { show(head('🔁 苦手 復習', '', 'r4') + '<div class="jk-card jk-res"><div class="jk-big">✨</div><p>いま 復習する 問題は ありません。<br>まちがえた 問題は 1日後・3日後・7日後に ここに 出てきます。</p></div><button class="jk-primary" data-go="rday">今日の 10問へ</button>'); return; }
    const U = RR().U, list = Fresh.take('jk:r4', keys, D().n === 999 ? 50 : D().n).map(k => { const [id, i] = k.split(':'); return { u: U.find(x => x.id === id), i: +i }; });
    quiz({ title: '🔁 苦手 復習', rv: 1, back: 'r4', items: r4Items(list), again: r4Weak });
  }
  function r4Tips() {
    setArea('science');
    let h = head('💡 理科が 伸びる コツ', 'TZ クラスで 点を とるために', 'r4');
    RR().TIPS.forEach(t => { h += '<div class="jk-card jk-tip" data-text="' + esc(t[1] + '。' + t[2]) + '"><span>' + t[0] + '</span><div><b>' + esc(t[1]) + '</b><p>' + esc(t[2]) + '</p></div>' + sayBtn + '</div>'; });
    h += '<div class="jk-card"><div class="jk-ft">1週間の 使い方 (例)</div><table class="jk-tbl"><tr><th>日</th><th>やること (15分)</th></tr><tr><td>授業の 日</td><td>その 単元の 「要点」を 読む → 一問一答</td></tr><tr><td>次の 日</td><td>計算 単元は 「計算 れんしゅう」10問</td></tr><tr><td>毎日</td><td>「今日の 10問」(苦手が 自動で 出る)</td></tr><tr><td>テスト前</td><td>「TZ チャレンジ」+ 分野チャートで 低い 分野</td></tr></table></div>';
    show(h);
  }

  // ───── 計算 問題の 生成器 ─────
  const n1 = v => Math.round(v * 10) / 10;
  function numOpts(a, unit, cand) {
    const s = new Set([a]); (cand || []).forEach(c => { if (c > 0 && s.size < 4 && n1(c) !== a) s.add(n1(c)); });
    let k = 1; while (s.size < 4) { const c = n1(a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.max(1, Math.round(a * 0.25 * 10) / 10)); if (c > 0) s.add(c); k++; }
    return [...s].map(v => v + unit);
  }
  function beamSvg(L, Rr, ask) {   // L/Rr: [[重さ|'?', 距離]] 1目もり 10cm
    const W = 340, cx = 170, sc = 2.2; let g = '<rect x="20" y="58" width="300" height="8" rx="3" fill="#a07a4a"/><path d="M' + cx + ',66 L' + (cx - 14) + ',96 L' + (cx + 14) + ',96Z" fill="#6a5a4a"/>';
    for (let d = -60; d <= 60; d += 10) g += '<line x1="' + (cx + d * sc) + '" x2="' + (cx + d * sc) + '" y1="58" y2="66" stroke="#fff" stroke-width="1"/>';
    const hang = (w, d, side) => { const x = cx + side * d * sc; return '<line x1="' + x + '" x2="' + x + '" y1="66" y2="104" stroke="#555"/><rect x="' + (x - 18) + '" y="104" width="36" height="26" rx="4" fill="' + (w === '?' ? '#f0c040' : '#7a9ab8') + '"/><text x="' + x + '" y="122" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">' + (w === '?' ? '?' : w + 'g') + '</text><text x="' + x + '" y="50" text-anchor="middle" font-size="11" fill="#555">' + (d === '?' ? '?' : d + 'cm') + '</text>'; };
    L.forEach(x => g += hang(x[0], x[1] === '?' ? 30 : x[1], -1)); Rr.forEach(x => g += hang(x[0], x[1] === '?' ? 30 : x[1], 1));
    if (Rr.some(x => x[1] === '?')) { const x = Rr.find(z => z[1] === '?'); g += '<text x="' + (cx + 30 * sc) + '" y="50" text-anchor="middle" font-size="12" font-weight="800" fill="#d0503a">?cm</text>'; }
    g += '<text x="' + cx + '" y="112" text-anchor="middle" font-size="10" fill="#555">支点</text>';
    return '<svg viewBox="0 0 ' + W + ' 136" class="jk-svg">' + g + '</svg>';
  }
  function circuitSvg(b, l) {   // b: 1|'s'|'p' 電池  l: 1|'s'|'p' 豆電球
    const bat = (x, y) => '<line x1="' + x + '" y1="' + (y - 12) + '" x2="' + x + '" y2="' + (y + 12) + '" stroke="#333" stroke-width="2"/><line x1="' + (x + 6) + '" y1="' + (y - 6) + '" x2="' + (x + 6) + '" y2="' + (y + 6) + '" stroke="#333" stroke-width="4"/>';
    const bulb = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="10" fill="#fff6c0" stroke="#333" stroke-width="2"/><path d="M' + (x - 6) + ',' + (y - 6) + 'L' + (x + 6) + ',' + (y + 6) + 'M' + (x + 6) + ',' + (y - 6) + 'L' + (x - 6) + ',' + (y + 6) + '" stroke="#333" stroke-width="1.5"/>';
    let g = '<rect x="40" y="30" width="260" height="100" fill="none" stroke="#333" stroke-width="2" rx="4"/>';
    // 電池 (左辺)
    if (b === 1) g += '<rect x="34" y="66" width="12" height="28" fill="#fff"/>' + bat(37, 80);
    else if (b === 's') g += '<rect x="34" y="48" width="12" height="64" fill="#fff"/>' + bat(37, 62) + bat(37, 98);
    else g += '<rect x="34" y="66" width="12" height="28" fill="#fff"/>' + bat(37, 80) + '<path d="M40,58 L10,58 L10,102 L40,102" fill="none" stroke="#333" stroke-width="2"/><rect x="4" y="66" width="12" height="28" fill="#fff"/>' + bat(7, 80);
    // 豆電球 (右辺)
    if (l === 1) g += '<rect x="290" y="66" width="20" height="28" fill="#fff"/>' + bulb(300, 80);
    else if (l === 's') g += '<rect x="290" y="45" width="20" height="70" fill="#fff"/>' + bulb(300, 60) + bulb(300, 100);
    else g += '<rect x="290" y="66" width="20" height="28" fill="#fff"/>' + bulb(300, 80) + '<path d="M300,52 L330,52 L330,108 L300,108" fill="none" stroke="#333" stroke-width="2"/><rect x="320" y="66" width="20" height="28" fill="#fff"/>' + bulb(330, 80);
    return '<svg viewBox="0 0 345 160" class="jk-svg">' + g + '<text x="170" y="152" text-anchor="middle" font-size="11" fill="#555">左: 電池 ・ 右: 豆電球</text></svg>';
  }
  const SOL = { 食塩: [35.7, 35.8, 36.3, 37.1, 38.0], ミョウバン: [3.0, 5.9, 11.7, 24.8, 71.0], ホウ酸: [2.8, 4.9, 8.9, 14.9, 23.5] }, TEMP = [0, 20, 40, 60, 80];
  function solTable() { return '<table class="jk-tbl sm"><tr><th>水100g に 溶ける 量 (g)</th>' + TEMP.map(t => '<th>' + t + '℃</th>').join('') + '</tr>' + Object.keys(SOL).map(k => '<tr><td>' + k + '</td>' + SOL[k].map(v => '<td>' + v + '</td>').join('') + '</tr>').join('') + '</table>'; }
  const MOON = [['新月', 12], ['三日月', 15], ['上弦の月', 18], ['満月', 0], ['下弦の月', 6]];
  const hm = t => { t = ((t % 24) + 24) % 24; const H = Math.floor(t), M = Math.round((t - H) * 60); return (H < 12 ? '午前' : '午後') + (H % 12 === 0 && H !== 0 ? 12 : H % 12) + '時' + (M ? M + '分' : ''); };
  const GEN = {
    spring: { name: 'ばね', make() {
      const L0 = pick([8, 10, 12, 15, 20]), e = pick([0.5, 1, 1.5, 2, 3]), t = rnd(4);
      if (t === 0) { const w = pick([20, 30, 40, 50, 60, 80]); const a = n1(L0 + e * w / 10); return { q: '自然長 ' + L0 + 'cm、10g で ' + e + 'cm のびる ばね に ' + w + 'g の おもりを つるすと、全体の 長さは 何cm?', a: a, u: 'cm', c: [n1(e * w / 10), n1(L0 + e * w / 20), n1(L0 + e * w / 5)], steps: ['のび = ' + e + ' × (' + w + ' ÷ 10) = ' + n1(e * w / 10) + 'cm', '全長 = 自然長 + のび = ' + L0 + ' + ' + n1(e * w / 10) + ' = ' + a + 'cm'] }; }
      if (t === 1) { const w = pick([20, 30, 40, 60, 70]); const T = n1(L0 + e * w / 10); return { q: '自然長 ' + L0 + 'cm、10g で ' + e + 'cm のびる ばね。全体の 長さが ' + T + 'cm に なったとき、おもりは 何g?', a: w, u: 'g', c: [w * 2, w / 2, Math.round(T * 10 / e)], steps: ['のび = ' + T + ' − ' + L0 + ' = ' + n1(T - L0) + 'cm', '重さ = 10 × (' + n1(T - L0) + ' ÷ ' + e + ') = ' + w + 'g'] }; }
      if (t === 2) { const w = pick([20, 30, 40, 60]); const a = n1(2 * L0 + 2 * e * w / 10); return { q: '自然長 ' + L0 + 'cm、10g で ' + e + 'cm のびる ばね 2本を たてに つなぎ (直列)、' + w + 'g を つるした。全体の 長さは 何cm?', a: a, u: 'cm', c: [n1(L0 + e * w / 10), n1(2 * L0 + e * w / 10), n1(2 * L0 + e * w / 20)], steps: ['直列: どちらの ばねにも ' + w + 'g が かかる', '1本の のび = ' + n1(e * w / 10) + 'cm → 2本で ' + n1(2 * e * w / 10) + 'cm', '全長 = ' + L0 + ' × 2 + ' + n1(2 * e * w / 10) + ' = ' + a + 'cm'] }; }
      const w = pick([20, 40, 60, 80]); const a = n1(L0 + e * w / 20); return { q: '自然長 ' + L0 + 'cm、10g で ' + e + 'cm のびる ばね 2本を 横に ならべ (並列)、棒で ' + w + 'g を つるした。ばね 1本の 長さは 何cm?', a: a, u: 'cm', c: [n1(L0 + e * w / 10), n1(e * w / 20), n1(L0 + e * w / 5)], steps: ['並列: 1本に かかる 重さ = ' + w + ' ÷ 2 = ' + (w / 2) + 'g', 'のび = ' + e + ' × (' + (w / 2) + ' ÷ 10) = ' + n1(e * w / 20) + 'cm', '長さ = ' + L0 + ' + ' + n1(e * w / 20) + ' = ' + a + 'cm'] };
    } },
    lever: { name: '棒の つり合い', make() {
      const t = rnd(4), D = [10, 20, 30, 40, 50, 60];
      for (let tries = 0; tries < 50; tries++) {
        const w1 = pick([10, 20, 30, 40, 60]), d1 = pick(D), d2 = pick(D);
        if (t === 0) { const w2 = w1 * d1 / d2; if (w2 !== Math.round(w2) || d1 === d2) continue; return { q: '重さの ない 棒が 水平に つり合って いる。支点から 左 ' + d1 + 'cm に ' + w1 + 'g。右 ' + d2 + 'cm に つるした おもりは 何g?', a: w2, u: 'g', svg: beamSvg([[w1, d1]], [['?', d2]]), c: [w1, w1 * d2 / d1, w1 + 10], steps: ['左の 回す 力 = ' + w1 + ' × ' + d1 + ' = ' + (w1 * d1), '右 = □ × ' + d2 + ' → □ = ' + (w1 * d1) + ' ÷ ' + d2 + ' = ' + w2 + 'g'] }; }
        if (t === 1) { const w2 = pick([10, 20, 30, 40, 60]); const x = w1 * d1 / w2; if (x !== Math.round(x) || x > 60 || x === d1) continue; return { q: '支点から 左 ' + d1 + 'cm に ' + w1 + 'g。右に ' + w2 + 'g を つるして 水平に するには、支点から 右 何cm?', a: x, u: 'cm', svg: beamSvg([[w1, d1]], [[w2, '?']]), c: [d1, w2 * d1 / w1, x + 10], steps: ['左 = ' + w1 + ' × ' + d1 + ' = ' + (w1 * d1), '□ = ' + (w1 * d1) + ' ÷ ' + w2 + ' = ' + x + 'cm'] }; }
        if (t === 2) { const w3 = pick([10, 20, 30]), d3 = pick(D); if (d3 === d1) continue; const w2 = (w1 * d1 + w3 * d3) / d2; if (w2 !== Math.round(w2)) continue; return { q: '左に 2つ: ' + d1 + 'cm に ' + w1 + 'g と ' + d3 + 'cm に ' + w3 + 'g。右 ' + d2 + 'cm に 何g で つり合う?', a: w2, u: 'g', svg: beamSvg([[w1, d1], [w3, d3]], [['?', d2]]), c: [w1 + w3, (w1 * d1) / d2, w2 + 10], steps: ['左 = ' + w1 + '×' + d1 + ' + ' + w3 + '×' + d3 + ' = ' + (w1 * d1 + w3 * d3), '□ = ' + (w1 * d1 + w3 * d3) + ' ÷ ' + d2 + ' = ' + w2 + 'g'] }; }
        const w2 = w1 * d1 / d2; if (w2 !== Math.round(w2) || d1 === d2) continue; return { q: '重さの ない 棒。左 ' + d1 + 'cm に ' + w1 + 'g、右 ' + d2 + 'cm に ' + w2 + 'g で つり合って いる。支点 (糸) に かかる 力は 何g?', a: w1 + w2, u: 'g', svg: beamSvg([[w1, d1]], [[w2, d2]]), c: [Math.abs(w1 - w2) || 5, w1, w2 * 2], steps: ['支点には つるした おもりの 重さの 合計が かかる', w1 + ' + ' + w2 + ' = ' + (w1 + w2) + 'g'] };
      }
      return GEN.lever.make();
    } },
    bulb: { name: '豆電球の 明るさ', make() {
      const B = pick([1, 's', 'p']), L = pick([1, 's', 'p']); const V = B === 's' ? 2 : 1, I = L === 's' ? V / 2 : V;
      const nm = { 1: '1個', s: '2個 直列', p: '2個 並列' };
      const A = { 2: '2倍', 1: '1倍 (同じ)', 0.5: '半分' }[I];
      return { q: '電池 ' + nm[B] + '、豆電球 ' + nm[L] + ' の 回路。豆電球 1個に 流れる 電流は、電池1個・豆電球1個の ときの 何倍?', svg: circuitSvg(B, L), opts: [A].concat(['2倍', '1倍 (同じ)', '半分', '4倍'].filter(x => x !== A)).slice(0, 4),
        steps: ['電池: 直列なら 2倍の はたらき、並列なら 1個と 同じ → ×' + V, '豆電球: 直列 2個なら 1個あたり 半分、並列なら 1個と 同じ', '答え: ' + A] };
    } },
    dissolve: { name: 'ものの 溶け方', make() {
      const t = rnd(3), names = Object.keys(SOL);
      if (t === 0) { const k = pick(names), ti = rnd(5), W = pick([50, 150, 200]); const a = n1(SOL[k][ti] * W / 100); return { q: TEMP[ti] + '℃ の 水 ' + W + 'g に ' + k + 'は 最大 何g 溶ける? (表を 見よう)', svg: solTable(), a: a, u: 'g', c: [SOL[k][ti], n1(SOL[k][ti] * W / 50), n1(SOL[k][Math.min(4, ti + 1)] * W / 100)], steps: ['100g に ' + SOL[k][ti] + 'g', W + 'g なら ' + SOL[k][ti] + ' × ' + W + ' ÷ 100 = ' + a + 'g'] }; }
      if (t === 1) { const k = pick(['ミョウバン', 'ホウ酸']), t1 = 2 + rnd(3), t2 = rnd(t1), W = pick([100, 50, 200]); const a = n1((SOL[k][t1] - SOL[k][t2]) * W / 100); return { q: TEMP[t1] + '℃ の 水 ' + W + 'g に ' + k + 'を 溶けるだけ 溶かした。' + TEMP[t2] + '℃ まで 冷やすと、何g の 結晶が 出てくる?', svg: solTable(), a: a, u: 'g', c: [n1(SOL[k][t1] * W / 100), n1(SOL[k][t2] * W / 100), n1(SOL[k][t1] - SOL[k][t2])], steps: [TEMP[t1] + '℃ で 溶けて いる 量 = ' + SOL[k][t1] + ' × ' + W + ' ÷ 100 = ' + n1(SOL[k][t1] * W / 100) + 'g', TEMP[t2] + '℃ で 溶けられる 量 = ' + n1(SOL[k][t2] * W / 100) + 'g', '出てくる 結晶 = ' + a + 'g'] }; }
      const c = pick([5, 10, 20, 25]), x = pick([5, 10, 15, 20, 25, 30, 40, 50]), tot = x * 100 / c, w = tot - x; return { q: '水 ' + w + 'g に 食塩 ' + x + 'g を 溶かした 食塩水の こさは 何%?', a: c, u: '%', c: [n1(x / w * 100), c * 2, c + 5], steps: ['食塩水 全体 = ' + w + ' + ' + x + ' = ' + tot + 'g', 'こさ = ' + x + ' ÷ ' + tot + ' × 100 = ' + c + '%'] };
    } },
    moon: { name: '月の 見え方', make() {
      const t = rnd(3);
      if (t === 0) { const m = pick(MOON); return { q: m[0] + ' が 真南に 見える (南中) のは 何時ごろ?', opts: [hm(m[1])].concat(shuffle(MOON.filter(x => x !== m).map(x => hm(x[1])))).slice(0, 4), steps: ['新月 正午 → 上弦 午後6時 → 満月 午前0時 → 下弦 午前6時 (三日月は 午後3時ごろ)'] }; }
      if (t === 1) { const C = [['夕方 (午後6時ごろ)', '東', '満月'], ['夕方 (午後6時ごろ)', '南', '上弦の月'], ['夕方 (午後6時ごろ)', '西', '三日月'], ['真夜中 (午前0時)', '南', '満月'], ['明け方 (午前6時)', '南', '下弦の月'], ['明け方 (午前6時)', '西', '満月'], ['真夜中 (午前0時)', '東', '下弦の月']]; const c = pick(C); return { q: c[0] + '、' + c[1] + 'の 空に 見える 月は?', opts: [c[2]].concat(['満月', '上弦の月', '下弦の月', '三日月'].filter(x => x !== c[2])).slice(0, 4), steps: ['月の出は 南中の 約6時間前、月の入りは 約6時間後', '南中: 上弦 午後6時・満月 午前0時・下弦 午前6時'] }; }
      const s = pick([17, 18, 19, 20]), d = pick([2, 3, 4, 6]), a = s + 50 * d / 60; return { q: 'きょうの 月の出は ' + hm(s) + '。' + d + '日後の 月の出は 約何時?', opts: [hm(a), hm(s - 50 * d / 60), hm(s + d), hm(s)], steps: ['月の出は 1日に 約50分 おそく なる', '50 × ' + d + ' = ' + (50 * d) + '分 おそく → ' + hm(a)] };
    } },
    star: { name: '星の 動き', make() {
      const t = rnd(4);
      if (t === 0) { const hh = pick([2, 3, 4, 5, 6]); return { q: '午後8時に 南の 空に 見えた 星。' + hh + '時間後には 何度 西へ 動いて いる?', a: 15 * hh, u: '°', c: [30 * hh, 15, 15 * hh + 15], steps: ['1時間に 15° (360° ÷ 24時間)', '15 × ' + hh + ' = ' + 15 * hh + '°'] }; }
      if (t === 1) { const m = pick([1, 2, 3, 4]); return { q: '同じ 時こくに 見える 星は、' + m + 'か月後には 何度 西へ ずれて いる?', a: 30 * m, u: '°', c: [15 * m, 30, 30 * m + 15], steps: ['1か月で 約30° (1年で 360°)', '30 × ' + m + ' = ' + 30 * m + '°'] }; }
      if (t === 2) { const m = pick([1, 2, 3]), T = pick([21, 22, 23]); return { q: 'ある 星が ' + hm(T) + ' に 真南に 見えた。' + m + 'か月後、同じ 星が 真南に 見えるのは 何時ごろ?', opts: [hm(T - 2 * m), hm(T + 2 * m), hm(T - m), hm(T)], steps: ['1か月で 30° 西へ → 30 ÷ 15 = 2時間 早い 時こくに 同じ 位置', '2 × ' + m + ' = ' + 2 * m + '時間 早い → ' + hm(T - 2 * m)] }; }
      const deg = pick([30, 45, 60, 90]); return { q: '北の 空の 星は、北極星を 中心に ' + deg + '° 回るのに 何時間 かかる?', a: deg / 15, u: '時間', c: [deg / 30, deg / 15 + 1, deg / 10], steps: ['北の 空も 1時間に 15° (反時計回り)', deg + ' ÷ 15 = ' + deg / 15 + '時間'] };
    } },
    sound: { name: '音の 速さ', make() {
      const t = rnd(3), s = pick([2, 3, 4, 5, 6]);
      if (t === 0) return { q: 'いなずまが 光ってから ' + s + '秒後に 雷の 音が 聞こえた。雷までの 距離は 約何m? (音の 速さ 秒速340m)', a: 340 * s, u: 'm', c: [170 * s, 340 * (s + 1), 300 * s], steps: ['光は 一瞬で とどく', '距離 = 340 × ' + s + ' = ' + 340 * s + 'm'] };
      if (t === 1) return { q: 'がけに むかって 大きな 音を 出したら、' + s + '秒後に はね返った 音 (やまびこ) が 聞こえた。がけまでの 距離は 約何m? (秒速340m)', a: 170 * s, u: 'm', c: [340 * s, 170 * (s + 1), 340 * s * 2], steps: ['音は 行って 帰ってくる (往復)', '340 × ' + s + ' ÷ 2 = ' + 170 * s + 'm'] };
      const dm = 340 * s; return { q: dm + 'm はなれた 花火。光が 見えてから 音が 聞こえるまで 約何秒? (秒速340m)', a: s, u: '秒', c: [s * 2, s + 1, Math.max(1, s - 1)], steps: ['時間 = 距離 ÷ 速さ = ' + dm + ' ÷ 340 = ' + s + '秒'] };
    } },
  };
  if (typeof R56_GEN !== 'undefined') Object.assign(GEN, R56_GEN);
  function genItem(id) {
    const g = GEN[id], p = Fresh.gen(g.make);
    const opts = p.opts || numOpts(p.a, p.u, p.c);
    return { q: p.q, opts: opts, svg: p.svg, steps: p.steps, fd: ((RR().U.find(x => x.gen === id) || RR().U.find(x => x.id === id) || {}).f) || { dissolve: 'chem', gasc: 'chem', neutc: 'chem', burnc: 'chem', moon: 'earth', star: 'earth', quake: 'earth', humid: 'earth', photos: 'bio' }[id] || 'phys', tag: '🧮 ' + g.name, onAns: ok => { const r = D().r4.gen[id] || [0, 0]; r[ok ? 0 : 1]++; D().r4.gen[id] = r; } };
  }
  function r4Gen(id) {
    const items = []; for (let i = 0; i < Math.min(30, D().n); i++) items.push(genItem(id));
    const u = RR().U.find(x => x.gen === id);
    quiz({ title: '🧮 ' + GEN[id].name + ' 計算 れんしゅう', back: u ? 'ru:' + u.id : 'r4', items: items, again: () => r4Gen(id) });
  }
  function r4Chal() {
    const has = g => RR().U.some(u => u.gen === g && inRange(u)), ids = Fresh.take('jk:gen', Object.keys(GEN).filter(has), 10), items = []; for (let i = 0; i < 10; i++) items.push(genItem(ids[i % ids.length]));
    quiz({ title: '⏱ TZ チャレンジ', back: 'r4', sec: 60, items: shuffle(items), again: r4Chal,
      onDone: ok => { const s = ok * 10; if (s > (D().r4.chal || 0)) D().r4.chal = s; },
      resNote: ok => ok * 10 + '点 (最高 ' + Math.max(ok * 10, D().r4.chal || 0) + '点)。計算は 型を 覚えれば 速く なる!' });
  }

  // ───── 理科の 図 ─────
  const S = (w, h, g) => '<svg viewBox="0 0 ' + w + ' ' + h + '" class="jk-svg">' + g + '</svg>';
  const tx = (x, y, s, o) => '<text x="' + x + '" y="' + y + '" font-size="' + ((o && o.s) || 12) + '" text-anchor="' + ((o && o.a) || 'middle') + '" fill="' + ((o && o.c) || '#2a3a4a') + '" font-weight="' + ((o && o.w) || 600) + '">' + s + '</text>';
  const R4FIG = {
    mag: () => { let g = ''; [[-38, '#c4a'], [-22, '#c4a'], [22, '#c4a'], [38, '#c4a']].forEach(o => { g += '<path d="M110,90 C110,' + (90 + o[0] * 1.6) + ' 230,' + (90 + o[0] * 1.6) + ' 230,90" fill="none" stroke="#9aa" stroke-width="1.5" stroke-dasharray="4 3"/>'; }); g += '<rect x="110" y="76" width="60" height="28" fill="#d0503a"/><rect x="170" y="76" width="60" height="28" fill="#2a6ad0"/>' + tx(140, 96, 'N', { c: '#fff', s: 16, w: 800 }) + tx(200, 96, 'S', { c: '#fff', s: 16, w: 800 }) + tx(170, 168, '磁力線は N極から 出て S極へ (両はしが いちばん 強い)', { s: 11 }); g += '<circle cx="60" cy="90" r="22" fill="#fff" stroke="#555" stroke-width="2"/><path d="M60,72 L66,90 L54,90Z" fill="#d0503a"/><path d="M60,108 L66,90 L54,90Z" fill="#2a6ad0"/>' + tx(60, 62, '北', { s: 11 }); return figWrap('磁石の 極と 磁力線', S(340, 180, g)); },
    light: () => figWrap('反射の きまり', S(340, 170, '<rect x="40" y="130" width="260" height="10" fill="#9ab8d0"/>' + tx(170, 158, '鏡', { s: 11 }) + '<line x1="170" y1="20" x2="170" y2="130" stroke="#999" stroke-dasharray="4 3"/><line x1="70" y1="40" x2="170" y2="130" stroke="#e0a020" stroke-width="3"/><line x1="170" y1="130" x2="270" y2="40" stroke="#e0a020" stroke-width="3" marker-end="url(#al)"/><defs><marker id="al" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0L6,3L0,6Z" fill="#e0a020"/></marker></defs><path d="M170,95 A35,35 0 0,0 147,104" fill="none" stroke="#d0503a" stroke-width="2"/><path d="M170,95 A35,35 0 0,1 193,104" fill="none" stroke="#2a6ad0" stroke-width="2"/>' + tx(130, 90, '入射角', { c: '#d0503a', s: 11 }) + tx(212, 90, '反射角', { c: '#2a6ad0', s: 11 }) + tx(170, 14, '入射角 = 反射角', { w: 800 }))),
    elec: () => figWrap('直列と 並列 (豆電球)', '<div class="jk-two2">' + circuitSvg(1, 's') + circuitSvg(1, 'p') + '</div><p class="jk-cap">左: 豆電球 直列 (暗い・1個 外すと 全部 消える) ・ 右: 並列 (明るさ 同じ・1個 外しても つく)</p>'),
    spring: () => lineChart({ title: 'おもりの 重さと ばねの 長さ (自然長 10cm・10g で 2cm)', unit: 'cm', x: ['0g', '10g', '20g', '30g', '40g'], s: [{ n: '全長', c: '#8a4ab0', v: [10, 12, 14, 16, 18] }, { n: 'のび', c: '#e0a020', v: [0, 2, 4, 6, 8] }] }),
    lever: () => figWrap('てこの つり合い: 重さ × 距離 が 左右で 等しい', beamSvg([[30, 20]], [[20, 30]]) + '<p class="jk-cap">30g × 20cm = 600 ・ 20g × 30cm = 600 → つり合う</p>'),
    water: () => { const g = '<polyline points="30,170 70,130 130,130 170,70 260,70 300,30" fill="none" stroke="#2a6ad0" stroke-width="3"/><line x1="30" y1="130" x2="320" y2="130" stroke="#ccc" stroke-dasharray="3 3"/><line x1="30" y1="70" x2="320" y2="70" stroke="#ccc" stroke-dasharray="3 3"/>' + tx(22, 134, '0℃', { a: 'end', s: 11 }) + tx(22, 74, '100℃', { a: 'end', s: 11 }) + tx(100, 122, '氷が とける (0℃の まま)', { s: 10 }) + tx(215, 62, 'ふっとう (100℃の まま)', { s: 10 }) + tx(45, 165, '氷', { s: 11, c: '#5a8ab0' }) + tx(150, 115, '水', { s: 11, c: '#2a6ad0' }) + tx(300, 50, '水蒸気', { s: 11, c: '#888' }) + tx(170, 192, '熱した 時間 →', { s: 11 }); return figWrap('氷を 熱した ときの 温度', S(350, 200, '<g transform="translate(18,0)">' + g + '</g>')); },
    air: () => iconsFig({ title: 'とじこめて おすと…', items: [['🎈', '空気', 'ちぢむ・おし返す'], ['💧', '水', 'ちぢまない'], ['🔥', 'あたためると', '空気 > 水 > 金属 の 順に ふくらむ']] }),
    metal: () => iconsFig({ title: '熱の 伝わり方', items: [['🥄', '伝導', '金属: 熱した 所から 順に'], ['🌀', '対流', '水・空気: あたたまった 所が 上へ'], ['☀', '放射', '空間を こえて 直接']] }),
    dissolve: () => lineChart({ title: '溶解度 (水100g に 溶ける 量)', unit: 'g', x: ['0℃', '20℃', '40℃', '60℃', '80℃'], s: [{ n: '食塩', c: '#7a8a9a', v: SOL['食塩'] }, { n: 'ミョウバン', c: '#b0602a', v: SOL['ミョウバン'] }, { n: 'ホウ酸', c: '#4a9a4a', v: SOL['ホウ酸'] }], src: '理科年表などを もとに した 目安 (教材に よって 少し ちがう)' }),
    gas: () => tableFig('気体の 性質', ['気体', '作り方', '性質', '集め方'], [['酸素', '二酸化マンガン + 過酸化水素水', 'ものを 燃やす', '水上'], ['二酸化炭素', '石灰石 + うすい塩酸', '石灰水が 白く にごる・重い', '水上・下方'], ['水素', '亜鉛 + うすい塩酸', 'いちばん 軽い・燃える', '水上'], ['アンモニア', '塩化アンモニウム + 水酸化カルシウム', 'におい・水に よく 溶ける・アルカリ性', '上方'], ['ちっ素', '—', '空気の 約78%', '—']]),
    burn: () => figWrap('ろうそくの ほのお', S(340, 200, '<g transform="translate(-70,0)"><rect x="155" y="140" width="30" height="55" fill="#f4ecd8" stroke="#ccb"/><line x1="170" y1="140" x2="170" y2="128" stroke="#333" stroke-width="2"/><path d="M170,30 C200,70 205,110 170,132 C135,110 140,70 170,30Z" fill="#f8d46a" opacity=".55"/><path d="M170,48 C190,78 192,108 170,126 C148,108 150,78 170,48Z" fill="#ffe680"/><path d="M170,92 C180,104 180,118 170,126 C160,118 160,104 170,92Z" fill="#8ab0e0"/>' + '<line x1="200" y1="55" x2="250" y2="45" stroke="#999"/>' + tx(255, 48, '外炎 (いちばん 熱い)', { a: 'start', s: 11 }) + '<line x1="185" y1="85" x2="250" y2="85" stroke="#999"/>' + tx(255, 89, '内炎 (いちばん 明るい)', { a: 'start', s: 11 }) + '<line x1="172" y1="112" x2="250" y2="122" stroke="#999"/>' + tx(255, 126, '炎心 (ろうの 気体)', { a: 'start', s: 11 }) + '</g>')),
    soln: () => tableFig('水溶液の なかま分け', ['', '酸性', '中性', 'アルカリ性'], [['リトマス紙', '青 → 赤', 'かわらない', '赤 → 青'], ['BTB液', '<b style="color:#c9a000">黄</b>', '<b style="color:#3a9a3a">緑</b>', '<b style="color:#2a5ad0">青</b>'], ['例', '塩酸・炭酸水・酢', '食塩水・砂糖水', '石灰水・アンモニア水・重そう水']], [null, 'background:#fff3e0', 'background:#eef8ee', 'background:#e8f0ff']),
    insect: () => figWrap('こん虫の からだ', S(340, 170, '<ellipse cx="95" cy="85" rx="24" ry="20" fill="#7a5a3a"/><ellipse cx="160" cy="85" rx="34" ry="24" fill="#9a7a4a"/><ellipse cx="250" cy="85" rx="56" ry="28" fill="#b89a6a"/>' + [140, 160, 180].map(x => '<line x1="' + x + '" y1="100" x2="' + (x - 14) + '" y2="150" stroke="#5a4a3a" stroke-width="3"/><line x1="' + x + '" y1="70" x2="' + (x - 14) + '" y2="22" stroke="#5a4a3a" stroke-width="3"/>').join('') + '<path d="M80,70 L60,30 M88,68 L80,26" stroke="#5a4a3a" stroke-width="2.5" fill="none"/>' + tx(95, 90, '頭', { c: '#fff', w: 800 }) + tx(160, 90, 'むね', { c: '#fff', w: 800 }) + tx(250, 90, 'はら', { c: '#fff', w: 800 }) + tx(250, 140, 'あし 6本・はね 4枚は すべて むねに', { s: 11 }))),
    season: () => iconsFig({ title: '春の 生き物', items: [['🌼', 'タンポポ', 'ロゼット → 花 → 綿毛'], ['🐦', 'ツバメ', '南から くる 夏鳥'], ['🦋', 'モンシロチョウ', 'キャベツに たまご'], ['🐸', 'カエル', 'たまごを 産む']] }),
    growth: () => tableFig('発芽と 成長の 条件', ['条件', '発芽', '成長'], [['水', '⭕', '⭕'], ['空気', '⭕', '⭕'], ['適当な 温度', '⭕', '⭕'], ['日光', '✖ いらない', '⭕'], ['肥料', '✖ いらない', '⭕']]),
    plant: () => figWrap('花の つくり (外から)', S(340, 180, '<circle cx="110" cy="90" r="70" fill="#9ac87a"/><circle cx="110" cy="90" r="54" fill="#f6b0c8"/><circle cx="110" cy="90" r="34" fill="#f8e07a"/><circle cx="110" cy="90" r="16" fill="#6aa04a"/>' + tx(200, 40, '① がく', { a: 'start', c: '#3a7a2a' }) + tx(200, 70, '② 花びら', { a: 'start', c: '#c0507a' }) + tx(200, 100, '③ おしべ (花粉)', { a: 'start', c: '#a08000' }) + tx(200, 130, '④ めしべ', { a: 'start', c: '#3a7a2a' }) + tx(200, 150, '　子房 → 実', { a: 'start', c: '#3a7a2a', s: 11 }))),
    animal: () => tableFig('セキツイ動物の 5つの なかま', ['なかま', '呼吸', '生まれ方', '例'], [['魚類', 'えら', 'たまご (水中)', 'メダカ・サケ'], ['両生類', '子 えら / 親 肺・ひふ', 'たまご (水中・からなし)', 'カエル・イモリ'], ['は虫類', '肺', 'たまご (陸・から あり)', 'ヘビ・カメ・ヤモリ'], ['鳥類', '肺', 'たまご (から あり)', 'ハト・ペンギン'], ['ほ乳類', '肺', '子を 産む (乳で 育てる)', 'ヒト・クジラ・コウモリ']]),
    body: () => iconsFig({ title: 'うでの 曲げのばし', items: [['💪', '曲げる', '内側の 筋肉が ちぢむ'], ['🦾', 'のばす', '外側の 筋肉が ちぢむ'], ['🦴', '関節', '骨と 骨の つなぎ目'], ['🔗', 'けん', '筋肉を 骨に つなぐ']] }),
    river: () => figWrap('川の 曲がった 所', S(340, 190, '<path d="M20,40 C140,40 200,60 220,110 C240,160 300,170 330,170" fill="none" stroke="#7ab0e0" stroke-width="50"/><path d="M20,40 C140,40 200,60 220,110 C240,160 300,170 330,170" fill="none" stroke="#2a6ad0" stroke-width="3" stroke-dasharray="10 8" class="jk-flow"/>' + tx(270, 92, '外側: 流れ 速い・深い・がけ', { s: 11, c: '#b0322a' }) + tx(140, 120, '内側: 流れ おそい・浅い・川原', { s: 11, c: '#2a7a3a' }) + tx(60, 76, '→ 流れ', { s: 11, c: '#2a6ad0' }))),
    weather: () => lineChart({ title: '晴れの 日と くもりの 日の 気温 (例)', unit: '℃', x: ['6時', '9時', '12時', '14時', '16時', '18時'], s: [{ n: '晴れ', c: '#e0602a', v: [12, 16, 21, 23, 21, 17] }, { n: 'くもり', c: '#7a8a9a', v: [14, 15, 16, 17, 16, 15] }] }),
    sun: () => { const c = [170, 105]; let g = '<circle cx="170" cy="105" r="78" fill="#eef4dc" stroke="#b0c080"/>' + tx(170, 20, '北', { w: 800 }) + tx(170, 200, '南', { w: 800 }) + tx(262, 110, '東', { w: 800 }) + tx(78, 110, '西', { w: 800 }); const P = [['🌅', 235, 150, 'あさ', 105, 70], ['☀', 170, 172, '正午', 170, 82], ['🌇', 105, 150, 'ゆうがた', 235, 70]]; P.forEach(p => { g += '<text x="' + p[1] + '" y="' + p[2] + '" font-size="20" text-anchor="middle">' + p[0] + '</text>' + tx(p[1], p[2] + 16, p[3], { s: 10 }) + '<line x1="170" y1="105" x2="' + p[4] + '" y2="' + p[5] + '" stroke="#555" stroke-width="5" stroke-linecap="round" opacity=".55"/>'; }); g += '<circle cx="170" cy="105" r="5" fill="#333"/>'; return figWrap('太陽と かげの 向き (上から 見た 図)', S(340, 210, g) + '<p class="jk-cap">かげは 太陽の 反対側。あさ 西 → 正午 北 (いちばん 短い) → ゆうがた 東。</p>'); },
    star: () => iconsFig({ title: '星の 色と 温度・大三角', items: [['🔵', '青白', '温度が 高い (リゲル)'], ['⚪', '白', 'ベガ・シリウス'], ['🟡', '黄', '太陽'], ['🔴', '赤', '温度が 低い (ベテルギウス・アンタレス)'], ['🌌', '夏の 大三角', 'ベガ・アルタイル・デネブ'], ['❄', '冬の 大三角', 'ベテルギウス・シリウス・プロキオン']] }),
    starmove: () => { let g = '<circle cx="170" cy="105" r="80" fill="#1c2848"/>'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g += '<line x1="170" y1="105" x2="' + (170 + 80 * Math.cos(a)) + '" y2="' + (105 + 80 * Math.sin(a)) + '" stroke="#2c3a60"/>'; } g += '<path d="M230,105 A60,60 0 0,0 212,62" fill="none" stroke="#f0d060" stroke-width="3" marker-end="url(#as)"/><defs><marker id="as" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0L6,3L0,6Z" fill="#f0d060"/></marker></defs><circle cx="170" cy="105" r="5" fill="#fff"/>' + tx(170, 124, '北極星', { c: '#fff', s: 11 }) + tx(250, 80, '1時間に 15°', { c: '#f0d060', s: 11, a: 'start' }) + tx(170, 205, '北の 空: 反時計回り ・ 同じ 時こくなら 1か月で 30°', { s: 11 }); return figWrap('北の 空の 星の 動き', S(340, 212, g)); },
    moon: () => { let g = '<circle cx="170" cy="110" r="26" fill="#4a8ad0"/>' + tx(170, 115, '地球', { c: '#fff', s: 11, w: 800 }) + tx(336, 22, '← 太陽の 光 ☀', { a: 'end', s: 11, c: '#c08000' }); const P = [[0, '新月', '正午'], [-90, '上弦', '18時'], [180, '満月', '0時'], [90, '下弦', '6時']]; P.forEach(p => { const a = p[0] * Math.PI / 180, x = 170 + 78 * Math.cos(a), y = 110 + 78 * Math.sin(a); g += '<circle cx="' + x + '" cy="' + y + '" r="13" fill="#333"/><path d="M' + x + ',' + (y - 13) + ' A13,13 0 0,1 ' + x + ',' + (y + 13) + 'Z" fill="#ffe680"/>' + tx(x, y + (p[0] === 90 ? 30 : p[0] === -90 ? -20 : 30), p[1] + ' (南中 ' + p[2] + ')', { s: 10 }); }); return figWrap('月の 位置と 南中時こく (北極の 上から 見た 図)', S(340, 220, g) + '<p class="jk-cap">太陽に 向いた 半分が いつも 光る。地球から 見える 光った 部分の 形が 月の 形。</p>'); },
    land: () => figWrap('地層 (ふつうは 下ほど 古い)', S(340, 170, '<rect x="40" y="20" width="260" height="30" fill="#c8b890"/><rect x="40" y="50" width="260" height="30" fill="#e8d8a8"/><rect x="40" y="80" width="260" height="20" fill="#a0a0a0"/><rect x="40" y="100" width="260" height="30" fill="#d8c070"/><rect x="40" y="130" width="260" height="30" fill="#b89a70"/>' + tx(170, 40, 'でい岩 (どろ)', { s: 11 }) + tx(170, 70, '砂岩 (砂)', { s: 11 }) + tx(170, 94, '火山灰の 層 (つぶが 角ばる)', { s: 11, c: '#fff' }) + tx(170, 120, '砂岩', { s: 11 }) + tx(170, 150, 'れき岩 (れき・丸い つぶ)', { s: 11 }) + tx(320, 155, '古い', { a: 'end', s: 10 }) + tx(320, 30, '新しい', { a: 'end', s: 10 }))),
  };

  function open(v) { showPage('pageJuken'); go(v || 'home'); }
  function stop() { stopTalk(); stopTimer(); stopPad(); }
  function fig56(id) {
    const f = typeof R56_FIG !== 'undefined' && R56_FIG[id]; if (!f) return '';
    return f[0] === 'table' ? tableFig(f[1], f[2], f[3]) : fig(Object.assign({ type: f[0] }, f[1]));
  }
  function stats() { const d = D(); return { agriSeen: Object.keys(d.agri.seen).length, r4: Object.keys(d.r4.rec).length }; }
  try { const pg = page(); if (pg) new MutationObserver(() => { if (!pg.classList.contains('active')) stop(); }).observe(pg, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  return { open: open, stop: stop, stats: stats, go: go, _gen: GEN, _last: () => QZ && QZ.cfg.items[QZ.i], _due: () => mixList().length, _items: () => ({ agri: AG(), r4: RR() }),
    // juken-plus.js 用
    api: { D: D, save: save, snd: snd, esc: esc, pick: pick, rnd: rnd, shuffle: shuffle, show: show, head: head, setArea: setArea, bind: bind, quiz: quiz, go: go, nSeg: nSeg, bindN: bindN, numOpts: numOpts, r4Items: r4Items, mark: mark, fig: fig, figWrap: figWrap, tableFig: tableFig, talk: talk, sayBtn: sayBtn, EXTRA: EXTRA, LIST: LIST, SUBJ: SUBJ, EXT: EXT, WHY: WHY, page: page, $: $, mixq: mixq, whyHtml: whyHtml, bindWhy: bindWhy, tally: tally } };
})();
