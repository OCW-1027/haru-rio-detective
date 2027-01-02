/* engine/coin.js — 知の コインと 毎日の 3ミッション (コラドンと なかまたち · engine/pet.js の 土台)
 * すべての コーナーの 正解は Study.log → Coin.hit(area, ok) に 集まる。4教科 道場の 復習は Coin.review()。
 * 保存 State.v2.pet = { coin, life(これまでの 合計), fr: { math, sci, jp, soc, eng, free } (まだ あげて いない 実), days: { 'YYYY-MM-DD': { e(かせいだ 数), ar: {教科: 正解数}, m: [[k, goal, n, done]], b(全部 ボーナス) } }, trip, cur, … }
 * むずかしさ d.lvl: 1 ふつう (どの 問題でも 10問)・2 難関 (難関中の 問題だけ 数える + 大問 + 進化の 試験)・3 最難関。保護者レポートで 変える。d.tk = 受験票 (大問の ミッションで もらう)
 * 実は ミッションを やりとげた ときだけ もらえる (1日 さいだい 3つ)。コインでは 買えない。
 */
const Coin = (function () {
  const GRP = { math: ['math', 'mathw', 'indian'], sci: ['science', 'lab', 'weather'], eng: ['eiken', 'english'], jp: ['jp', 'kanken', 'lit'], soc: ['soc', 'geo', 'hist', 'money', 'biz', 'chase'] };
  const FR = { math: ['🫐', 'さんすうの 実', '算数', '#3a7ad0'], sci: ['🥝', 'りかの 実', '理科', '#3f9a4a'], jp: ['🍒', 'こくごの 実', '国語', '#d0453a'], soc: ['🍊', 'しゃかいの 実', '社会', '#e0822a'], eng: ['🍇', 'えいごの 実', '英語', '#7a4fc0'], free: ['🌈', 'にじの 実', 'すきな 教科', '#d05aa0'] };
  const ALL_BONUS = 40, ONE_BONUS = 20, FULL = 50;   // FULL: 同じ 教科で この 数を こえたら コインは 半分
  const LV = { 1: ['ふつう', 10, 10, 10, 0, 20], 2: ['難関', 10, 15, 20, 6, 30], 3: ['最難関', 20, 20, 30, 12, 45] };   // [名前, 難問 (算・理), 復習, 英語, 大問の 小問, 英単語]
  const lvl = () => { const d = D(); return LV[d.lvl] ? d.lvl : 2; };
  const today = () => Study.today();
  const grpOf = a => Object.keys(GRP).find(g => GRP[g].indexOf(a) >= 0) || 'etc';
  function D() {
    if (!State.v2) State.v2 = {}; const d = State.v2.pet || (State.v2.pet = {});
    if (typeof d.coin !== 'number') { d.coin = 100; d.life = 0; }
    d.fr = d.fr || {}; Object.keys(FR).forEach(k => { d.fr[k] = d.fr[k] || 0; }); d.days = d.days || {}; if (d.tk == null) d.tk = 1;   // 受験票 1まいめは プレゼント
    return d;
  }
  const save = () => { try { saveState(); } catch (e) {} };
  const dayNo = () => { const t = new Date(); return Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5); };
  // 算数と 理科の うち、さいきん 30日の 正答率が 低い 方 (3日に 1回は もう 一方)
  function weakOf() {
    const s = Study.summary(30).sum, acc = g => { let n = 0, ok = 0; GRP[g].forEach(a => { if (s[a]) { n += s[a][0]; ok += s[a][1]; } }); return n >= 20 ? ok / n : null; };
    const a = acc('math'), b = acc('sci'), k = dayNo();
    if (a == null || b == null) return k % 2 ? 'math' : 'sci';
    const w = a <= b ? 'math' : 'sci'; return k % 3 === 2 ? (w === 'math' ? 'sci' : 'math') : w;
  }
  function make(v) { const L = LV[v], w = weakOf(), x = ['eng', 'jp', 'eng', 'soc'][dayNo() % 4]; const wd = ['word', L[5], 0, 0]; return v === 1 ? [[w, 10, 0, 0], ['review', 10, 0, 0], [x, 10, 0, 0], wd] : [['h' + w, L[1], 0, 0], ['review', L[2], 0, 0], x === 'eng' ? ['eng', L[3], 0, 0] : ['h' + x, L[1] + 2, 0, 0], ['dm', L[4], 0, 0], wd]; }
  function day() {
    const d = D(), t = today(), v = lvl(); let o = d.days[t];
    if (o && (o.v || 1) !== v && !o.b && o.m.every(m => !m[2] && !m[3])) o.m = make(v), o.v = v;   // まだ 始めて いない 日は 新しい むずかしさに 直す
    if (o && !o.b && !o.m.some(m => m[0] === 'word')) o.m.push(['word', o.lt ? 3 : LV[v][5], 0, 0]);   // 英単語 ミッションが なかった 日の 記録に 足す
    if (!o) {
      o = d.days[t] = { e: 0, ar: {}, m: make(v), b: 0, v: v };
      const ks = Object.keys(d.days).sort(); while (ks.length > 90) delete d.days[ks.shift()];
    }
    return o;
  }
  const M = {
    math: { t: '算数 10問 正解', s: '算数コーナー・計算・ラダー など', go: () => juken('cday:ms') },
    sci: { t: '理科 10問 正解', s: '理科コーナー・実験室・天気 など', go: () => juken('rday') },
    jp: { t: '国語 10問 正解', s: 'うっかり チェック・ことば・漢検 など', go: () => juken('cday:kk') },
    soc: { t: '社会 10問 正解', s: '地理・歴史・公民・世界の 国 など', go: () => juken('cday:so') },
    eng: { t: '英語 10問 正解', s: '英検 道場・Season 3 など', go: () => Eiken.open() },
    hmath: { t: '難関 算数 10問 正解', s: '「難関中 算数」の 問題だけ 数える', go: () => juken('cday:nm') },
    hsci: { t: '難関 理科 10問 正解', s: '「難関中 理科」の 問題だけ 数える', go: () => juken('cday:ns') },
    hjp: { t: '難関 国語 10問 正解', s: '「難関中 国語」の 問題だけ 数える', go: () => juken('cday:nj') },
    hsoc: { t: '難関 社会 10問 正解', s: '「難関中 社会」の 問題だけ 数える', go: () => juken('cday:no') },
    dm: { t: '大問の 小問 10問 正解', s: '(1)(2)(3)… が つながる 入試の 形。進化の 試験の 受験票が もらえる', go: () => juken('dmq:' + (dayNo() % 2 ? 'nm' : 'ns') + '.*') },
    word: { t: '英単語 10問 正解', s: '「ことばの 森」で なかまに 教えよう (英検 道場の 単語も 数える)', go: () => Pack.need(['pet', 'eiken'], () => Pet.open(D().cur ? 'word' : 'home')) },
    review: { t: '復習 10問 正解', s: 'まちがえた 問題に もう一度。復習が ない日は うっかり チェック', go: () => Pack.need('juken', () => Juken.open(Juken._due() ? 'mix' : 'kc')) },
  };
  const juken = v => Pack.need('juken', () => Juken.open(v));
  const TK = ['🎫', '受験票', '進化の 試験', '#c0504a'];
  const fruitOf = k => (k === 'review' ? 'free' : k === 'word' ? 'eng' : k[0] === 'h' ? k.slice(1) : k), prize = k => (k === 'dm' ? TK : FR[fruitOf(k)]);
  const title = m => M[m[0]].t.replace('10問', m[1] + '問');

  // ───── 右下の 小さな お知らせ ─────
  let pill = null, pt = 0, sum = 0;
  function show(n, f) { if (!n || !document.body) return; if (!pill) { pill = document.createElement('div'); pill.className = 'coin-pill no-furi'; document.body.appendChild(pill); } sum += n; pill.innerHTML = '🪙 <b>+' + sum + '</b>' + (f ? '<small>' + f + '</small>' : ''); pill.classList.add('show'); clearTimeout(pt); pt = setTimeout(() => { pill.classList.remove('show'); sum = 0; }, 1600); }
  let q = 0;
  function toast(icon, a, b, soft) { if (soft && q > 0) return; const el = document.createElement('div'); el.className = 'bg-toast coin-toast'; el.innerHTML = '<span class="bg-ti">' + icon + '</span><span><small>' + a + '</small><b>' + b + '</b></span>'; const w = q * 2700; q++; setTimeout(() => { document.body.appendChild(el); try { sfx('unlock'); } catch (e) {} setTimeout(() => el.classList.add('show'), 30); setTimeout(() => { el.classList.remove('show'); q--; setTimeout(() => el.remove(), 500); }, 2400); }, 500 + w); }

  function add(n, quiet, f) { const d = D(); n = Math.round(n); if (!n) return; d.coin += n; if (n > 0) { d.life += n; day().e += n; if (!quiet) show(n, f); } }
  function spend(n) { const d = D(); if (d.coin < n) return false; d.coin -= n; save(); return true; }
  function step(k, c) {
    const o = day();
    o.m.forEach(m => {
      if (m[0] !== k || m[3]) return;
      m[2] = Math.min(m[1], m[2] + c);
      if (m[2] >= m[1]) { m[3] = 1; const f = prize(m[0]), B = m[0] === 'dm' || m[0][0] === 'h' ? ONE_BONUS * 2 : ONE_BONUS; if (m[0] === 'dm') D().tk = (D().tk || 0) + 1; else D().fr[fruitOf(m[0])]++; add(B, true); toast(f[0], 'ミッション クリア! コイン +' + B, f[1] + 'を 1つ もらった'); }
    });
    if (!o.b && o.m.every(m => m[3])) { o.b = 1; add(ALL_BONUS, true); toast('🎉', '今日の ミッション 全部 クリア!', 'ボーナス コイン +' + ALL_BONUS); }
  }
  // 1問ごとに 呼ばれる (Study.log から)
  function hit(area, ok, sub) {
    if (!area) return; let fn = ''; try { fn = Power.hit(area, ok, sub); } catch (e) {}   // 受験力・おみやげ (engine/power.js)
    if (!ok) return;
    const g = grpOf(area), o = day(), d = D(); o.ar[g] = (o.ar[g] || 0) + 1;
    const base = g === 'math' || g === 'sci' ? 2 : 1; add(o.ar[g] > FULL ? (base === 2 ? 1 : o.ar[g] % 2) : base, false, fn);
    step(g, 1);
    if (d.cur) { if (d.yr == null) d.yr = 3; d.yc = (d.yc || 0) + 1; if (d.yc >= 5) { d.yc = 0; d.yr = Math.min(10, d.yr + 1); } }   // れんしゅうの やる気
    if (d.gard) d.gard.forEach(g => { if (g.n < g.need) { g.n++; if (g.n === g.need) toast('🌾', 'はたけの 作物が みのった!', 'しゅうかくして あげよう'); } });
    if (d.trip && d.trip.n < d.trip.need) { d.trip.n++; if (d.trip.n === d.trip.need) toast('🛬', 'おでかけから 帰って きた!', 'おうちで むかえて あげよう'); }
  }
  // 難関中の 問題・大問の 正解 (engine/juken-plus.js から): コイン +2 と 難関ミッション
  function hard(k) { if (k !== 'dm') add(2); step(k === 'dm' ? 'dm' : 'h' + k, 1); }
  const word = () => step('word', 1);   // 英単語の 正解 (ことばの 森・英検 道場の 単語)
  // 復習の 正解: was = 前に まちがえた 問題を 直せた → コイン +1 (合わせて 3)
  function review(was) { if (was) { add(2, true); try { Power.again(); } catch (e) {} } step('review', 1); }
  // いそがしい日: のこりの ミッションを 3問に (週に 2回まで)
  function week() { const d = D(), n = dayNo(), w = Math.floor((n + 3) / 7); if (!d.lt || d.lt[0] !== w) d.lt = [w, 0]; return d.lt; }
  function light() { const L = week(), o = day(); if (L[1] >= 2 || o.lt) return false; L[1]++; o.lt = 1; o.m.forEach(m => { if (!m[3]) m[1] = 3; }); o.m.forEach(m => { if (!m[3] && m[2] >= 3) { m[2] = 2; step(m[0], 1); } }); save(); return true; }
  const streak = () => { const d = D().days, ok = t => { const o = d[Study.today(t)]; return !!(o && o.m.some(m => m[3])); }, t = new Date(); let n = 0; if (!ok(t)) t.setDate(t.getDate() - 1); while (ok(t)) { n++; t.setDate(t.getDate() - 1); } return n; };
  const fruits = () => { const f = D().fr; return Object.keys(FR).reduce((a, k) => a + f[k], 0); };
  function missionHtml() { return day().m.map((m, i) => { const f = prize(m[0]), p = Math.round(m[2] / m[1] * 100); return '<button class="cm-row' + (m[3] ? ' done' : '') + '" data-cm="' + i + '" style="--c:' + f[3] + '"><span class="cm-f">' + f[0] + '</span><span class="cm-t"><b>' + title(m) + '</b><small>' + (m[3] ? 'クリア! ' + f[1] + ' ゲット' : M[m[0]].s) + '</small><i class="cm-b"><i style="width:' + p + '%"></i></i></span><em>' + (m[3] ? '✅' : m[2] + '/' + m[1]) + '</em></button>'; }).join(''); }
  function bindMissions(root) { root.querySelectorAll('[data-cm]').forEach(b => b.onclick = () => { sfx('click'); M[day().m[+b.dataset.cm][0]].go(); }); }
  return { D: D, add: add, spend: spend, hit: hit, hard: hard, word: word, lvl: lvl, LV: LV, review: review, day: day, light: light, lightLeft: () => 2 - week()[1], streak: streak, fruits: fruits, FR: FR, M: M, title: title, missionHtml: missionHtml, bindMissions: bindMissions, toast: toast, save: save, grpOf: grpOf, dayNo: dayNo };
})();
