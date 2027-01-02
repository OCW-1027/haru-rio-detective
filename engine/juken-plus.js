/* engine/juken-plus.js — 4教科 道場の 追加 コーナー (Juken.api を 使う)
 *   コース: ms 算数 (SANSU 数字が 毎回 変わる) / so 社会 (SHAKAI) / kk 国語 (KOKUGO ことば + 読解 + うっかり チェック)
 *   画面: c:コース / cu:コース.単元 / cq:コース.単元[.型] / cday / cweak / cdiag / cchal / ky (読解 一覧) / ky1:番号 / kc (うっかり) / why (まちがいノート)
 *   保存: State.v2.juken.c[コース] = { rec: {'単元:型か番号': [box, due, ok, ng]}, g, gmax, diag: {t, u: {単元: [ok, ng]}}, chal, rd: {読解id: 最高%} }
 */
(function () {
  const A = Juken.api, { D, save, snd, esc, rnd, shuffle, show, head, setArea, quiz, go, nSeg, bindN, mark, fig, sayBtn, EXTRA, LIST, SUBJ, WHY, page, $, mixq } = A;
  const C = {
    ms: { subj: 'math', icon: '🧮', name: '中学受験 算数', data: () => (typeof SANSU !== 'undefined' ? SANSU : { F: {}, U: [] }), cat: 'math', col: '#2a6a9a', gen: 1 },
    so: { subj: 'soc', icon: '🏛️', name: '中学受験 社会', data: () => (typeof SHAKAI !== 'undefined' ? SHAKAI : { F: {}, U: [] }), cat: 'soc', col: '#b0602a' },
    jk: { subj: 'sci', icon: '🧪', name: '理科 実験・計算の 入試問題', data: () => (typeof JIKKEN !== 'undefined' ? JIKKEN : { F: {}, U: [] }), cat: 'sci', col: '#3a8a6a', gen: 1 },
    kk: { subj: 'jp', icon: '📖', name: '中学受験 国語', data: () => (typeof KOKUGO !== 'undefined' ? KOKUGO : { F: {}, U: [] }), cat: 'jp', col: '#c0504a' },
    // 難関中 チャレンジ (nk: 毎日の ミッションと 進化の 試験に 数える)
    nm: { subj: 'math', icon: '🏔️', name: '難関中 算数', data: () => (typeof NKM !== 'undefined' ? NKM : { F: {}, U: [] }), cat: 'math', col: '#7a2a5a', gen: 1, nk: 'math' },
    ns: { subj: 'sci', icon: '🏔️', name: '難関中 理科', data: () => (typeof NKS !== 'undefined' ? NKS : { F: {}, U: [] }), cat: 'sci', col: '#7a2a5a', gen: 1, nk: 'sci' },
    nj: { subj: 'jp', icon: '🏔️', name: '難関中 国語', data: () => (typeof NKJ !== 'undefined' ? NKJ : { F: {}, U: [] }), cat: 'jp', col: '#7a2a5a', nk: 'jp' },
    no: { subj: 'soc', icon: '🏔️', name: '難関中 社会', data: () => (typeof NKO !== 'undefined' ? NKO : { F: {}, U: [] }), cat: 'soc', col: '#7a2a5a', nk: 'soc' },
  };
  const S = id => { const c = D().c, o = c[id] || (c[id] = {}); o.rec = o.rec || {}; if (!o.g) o.g = 4; if (!o.gmax) o.gmax = C[id].nk ? 5 : 4; return o; };
  const AREA = { math: 'math', sci: 'science', jp: 'jp', soc: 'soc' }, isM = id => C[id].subj === 'math';
  const hard = (id, ok) => { if (ok && C[id].nk) try { Coin.hard(C[id].nk); } catch (e) {} };   // 難関の 正解 → ミッション (engine/coin.js)
  const UU = id => C[id].data().U, uOf = (id, u) => UU(id).find(x => x.id === u);
  const keys = (id, u) => (C[id].gen ? Object.keys(u.t) : u.q.map((q, i) => String(i)));
  const all = (id, f) => { const o = []; UU(id).forEach(u => { if (!f || f(u)) keys(id, u).forEach(k => o.push({ u: u, i: k, k: u.id + ':' + k })); }); return o; };
  const num = () => Math.min(D().n, 50);
  const r3 = v => Math.round(v * 1000) / 1000;
  function opts4(a, u, w) {   // 答え + よくある まちがい + 近い 数
    const s = [a]; (w || []).forEach(x => { if (s.length < 4 && x[0] > 0 && s.indexOf(x[0]) < 0) s.push(x[0]); });
    const st = Number.isInteger(a) ? Math.max(1, Math.round(a * 0.2)) : r3(a * 0.2) || 0.1; let k = 1;
    while (s.length < 4) { const v = r3(a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * st); if (v >= 0 && s.indexOf(v) < 0) s.push(v); k++; }
    return s.map(v => v + (u || ''));
  }
  function item(id, o, tag) {
    const c = C[id], u = o.u, T = u.icon + ' ' + u.name;
    if (!c.gen) { const q = u.q[o.i]; return { q: q[0], opts: q[1], exp: q[2], fd: u.f, nk: c.nk, wt: c.nk ? 2 : 1, tag: tag === false ? '' : T, cat: c.cat, onAns: ok => { mark(o.k, ok, S(id).rec); hard(id, ok); } }; }
    const t = u.t[o.i], m = Fresh.gen(t[1]), w = (m.w || []).filter(x => x[0] !== m.a && x[0] >= 0);
    return { fd: u.f, nk: c.nk, wt: c.nk ? 2 : 1, q: m.q, opts: m.opts || opts4(m.a, m.u, w), num: m.opts ? null : m.a, unit: m.u, svg: m.svg, steps: m.s, diag: w, tag: T + ' ・ ' + t[0], cat: c.cat, re: () => item(id, o), onAns: ok => { mark(o.k, ok, S(id).rec); hard(id, ok); } };
  }
  const stat = (id, u) => { let ok = 0, ng = 0, mas = 0; const R = S(id).rec, K = keys(id, u); K.forEach(k => { const r = R[u.id + ':' + k]; if (r) { ok += r[2]; ng += r[3]; if (r[0] >= 3) mas++; } }); return { ok: ok, ng: ng, mas: mas, tot: K.length }; };
  const inR = (id, u) => u.g <= S(id).gmax;
  const due = id => { const R = S(id).rec, now = Date.now(); return all(id).filter(o => { const r = R[o.k]; return r && r[1] <= now && r[3] > 0 && r[0] < 3; }); };
  EXTRA._mix = () => { const o = [], now = Date.now(); Object.keys(C).forEach(id => { const R = S(id).rec; all(id).forEach(x => { const r = R[x.k]; if (r && r[1] <= now) o.push({ x: () => item(id, x), s: C[id].cat, k: id + x.k, ng: r[3] }); }); }); return o; };

  // ───── コースの 入口 ─────
  function chart(id) {
    const F = C[id].data().F, st = {}; Object.keys(F).forEach(f => st[f] = [0, 0]);
    UU(id).forEach(u => { const s = stat(id, u); st[u.f][0] += s.ok; st[u.f][1] += s.ng; });
    const p = f => (st[f][0] + st[f][1] ? Math.round(st[f][0] / (st[f][0] + st[f][1]) * 100) : null), ks = Object.keys(F), weak = ks.filter(f => st[f][0] + st[f][1] >= 5).sort((a, b) => p(a) - p(b))[0];
    return '<div class="jk-card"><div class="jk-ft">分野ごとの 正答率</div><div class="jk-bars">' + ks.map(f => '<div class="jk-bar"><span class="jk-bl">' + F[f][0] + ' ' + F[f][1] + '</span><span class="jk-bt"><i style="width:' + Math.max(1, p(f) || 0) + '%;background:' + F[f][2] + '"></i></span><span class="jk-bv">' + (p(f) == null ? '—' : p(f) + '<small>%</small>') + '</span></div>').join('') + '</div><p class="jk-cap">' + (weak ? '今いちばん 低いのは <b style="color:' + F[weak][2] + '">' + F[weak][1] + '</b>。「今日の 問題」では ここから 多めに 出ます。' : '「実力しんだん」か 「今日の 問題」を すると、弱い 分野が 分かります。') + '</p></div>';
  }
  function home(id) {
    const c = C[id]; setArea(AREA[C[id].cat]); const s = S(id), U = UU(id), F = c.data().F, n = due(id).length, gs = [4, 5, 6].filter(g => U.some(u => u.g === g)), G = gs.indexOf(s.g) < 0 ? gs[0] : s.g;
    let h = head(c.icon + ' ' + c.name, U.length + '単元 · ' + (c.gen ? all(id).length + 'の 型 (数字が 毎回 変わる)' : all(id).length + '問'), 'subj:' + c.subj) + (id === 'kk' ? kkTop() : '') + dmTop(id) + chart(id);
    h += '<div class="jk-card"><div class="jk-ft">「今日の 問題」の はんい</div><div class="jk-seg">' + gs.map(g => '<button data-gm="' + g + '" class="' + (s.gmax === g ? 'on' : '') + '">' + (g === 4 ? '4年' : g + '年まで') + '</button>').join('') + '</div>' + (c.gen ? '<div class="jk-seg jk-nseg"><span>答え方</span><button data-inp="key" class="' + (D().inp !== 'sel' ? 'on' : '') + '">数字を 打つ (本番)</button><button data-inp="sel" class="' + (D().inp === 'sel' ? 'on' : '') + '">4つから 選ぶ</button></div>' : '') + nSeg() + '</div>';
    h += '<div class="jk-two"><button class="jk-tool hot" data-go="cday:' + id + '"><span>📅</span><b>今日の 問題</b><small>苦手 → 低い 分野 → 新しい もの</small></button><button class="jk-tool" data-go="cdiag:' + id + '"><span>🩺</span><b>実力しんだん</b><small>' + (s.diag ? '前回 ' + new Date(s.diag.t).toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' }) + ' · 結果から 弱点へ' : '全単元を 少しずつ → 弱点 さがし') + '</small></button></div>';
    h += '<div class="jk-two"><button class="jk-tool" data-go="cweak:' + id + '"><span>🔁</span><b>苦手 復習</b><small>' + (n ? n + (c.gen ? '型' : '問') + ' 待って いる' : 'いまは 0') + '</small></button>' + (c.gen ? '<button class="jk-tool" data-go="cchal:' + id + '"><span>⏱</span><b>TZ チャレンジ</b><small>10問 · 1問 90秒 · 最高 ' + (s.chal || 0) + '点</small></button>' : '<button class="jk-tool" data-go="why"><span>📒</span><b>まちがいノート</b><small>なぜ まちがえたか</small></button>') + '</div>';
    if (gs.length > 1) h += '<div class="jk-seg jk-gseg">' + gs.map(g => '<button data-g="' + g + '" class="' + (G === g ? 'on' : '') + '">' + g + '年<small>' + U.filter(u => u.g === g).length + '単元</small></button>').join('') + '</div>';
    Object.keys(F).forEach(f => {
      const L = U.filter(u => u.f === f && u.g === G); if (!L.length) return;
      h += '<div class="jk-fh" style="color:' + F[f][2] + '">' + F[f][0] + ' ' + F[f][1] + '</div><div class="jk-units">' + L.map(u => { const t = stat(id, u), p = t.ok + t.ng ? Math.round(t.ok / (t.ok + t.ng) * 100) : null; return '<button class="jk-unit" style="--c:' + F[f][2] + '" data-go="cu:' + id + '.' + u.id + '"><span>' + u.icon + '</span><b>' + u.name + '</b><span class="jk-mini"><i style="width:' + t.mas / t.tot * 100 + '%"></i></span><small>' + (p == null ? 'まだ' : '正答 ' + p + '%') + ' · 覚えた ' + t.mas + '/' + t.tot + '</small></button>'; }).join('') + '</div>';
    });
    show(h, r => {
      bindN(r);
      r.querySelectorAll('[data-gm]').forEach(b => b.onclick = () => { snd('click'); s.gmax = +b.dataset.gm; save(); r.querySelectorAll('[data-gm]').forEach(x => x.classList.toggle('on', x === b)); });
      r.querySelectorAll('[data-inp]').forEach(b => b.onclick = () => { snd('click'); D().inp = b.dataset.inp; save(); r.querySelectorAll('[data-inp]').forEach(x => x.classList.toggle('on', x === b)); });
      r.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { snd('click'); s.g = +b.dataset.g; save(); const p = page(), y = p.scrollTop; home(id); p.scrollTop = y; });
    });
  }
  function unit(a) {
    const [id, uid] = a.split('.'), c = C[id], u = uOf(id, uid) || UU(id)[0], F = c.data().F[u.f], s = stat(id, u), R = S(id).rec;
    let h = head(u.icon + ' ' + u.name, F[0] + ' ' + F[1] + ' · 覚えた ' + s.mas + '/' + s.tot, 'c:' + id);
    h += '<div class="jk-card jk-lesson" data-text="' + esc(u.name + '。' + u.pts.join(' ')) + '"><div class="jk-lh"><span class="jk-lv" style="background:' + F[2] + '">要点</span><b>' + (c.gen ? '解き方の 型' : 'まず ここを 読もう') + '</b>' + sayBtn + '</div><ul class="jk-pts">' + u.pts.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' + (u.fig ? fig(u.fig) : '') + (u.trap ? '<p class="jk-trap">⚠️ よく ある まちがい: ' + esc(u.trap) + '</p>' : '') + '</div>';
    h += nSeg();
    if (c.gen) {
      const k = Object.keys(u.t)[0], m = u.t[k][1]();
      h += '<div class="jk-card"><div class="jk-ft">例題 · ' + u.t[k][0] + '</div><div class="jk-qt sm">' + esc(m.q).replace(/\n/g, '<br>') + '</div>' + (m.svg || '') + '<details class="jk-det"><summary>とき方を 見る</summary><ol class="jk-stepl">' + m.s.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol><p><b>答え ' + esc(m.opts ? m.opts[0] : m.a + m.u) + '</b></p></details></div>';
      h += '<button class="jk-primary" data-go="cq:' + a + '">📝 全部の 型を まぜて</button><div class="jk-fh">型を 1つずつ</div><div class="jk-list">' + Object.keys(u.t).map(k => { const r = R[u.id + ':' + k]; return '<button class="jk-row" data-go="cq:' + a + '.' + k + '"><span>' + (r && r[0] >= 3 ? '✅' : r && r[3] ? '🔁' : '▫️') + '</span><span><b>' + u.t[k][0] + '</b><small>' + (r ? '⭕ ' + r[2] + ' ・ ❌ ' + r[3] : 'まだ') + '</small></span><i>›</i></button>'; }).join('') + '</div>';
    } else h += '<button class="jk-primary" data-go="cq:' + a + '">📝 一問一答 (全 ' + u.q.length + '問 · 苦手と 新しい 問題から)</button>';
    if (id === 'jk') h += '<button class="jk-secondary" id="jkLab">🧪 実験室で 自分の 手で 確かめる</button>';
    show(h, r => { bindN(r); const b = $('jkLab'); if (b) b.onclick = () => { snd('click'); Pack.need(['lab'], () => SciLab.openExp(u.id)); }; });
  }
  // 型を 1まわりずつ シャッフルして n こ (同じ 型が 続かない)
  function cyc(L, n) { const o = []; while (L.length && o.length < n) { const Z = shuffle(L); if (L.length > 1 && o.length && Z[0] === o[o.length - 1]) Z.push(Z.shift()); Z.forEach(x => { if (o.length < n) o.push(x); }); } return o; }
  function unitQ(a) {
    const [id, uid, k] = a.split('.'), u = uOf(id, uid), c = C[id]; let L = all(id, x => x === u), n = num(); if (k) L = L.filter(o => o.i === k);
    const it = []; if (c.gen) cyc(L, n).forEach(o => it.push(item(id, o))); else mixq('jc:' + id, L, S(id).rec, n).forEach(o => it.push(item(id, o, false)));
    quiz({ title: u.icon + ' ' + u.name, back: 'cu:' + id + '.' + uid, items: it, again: () => unitQ(a) });
  }
  function daily(id) {
    const n = num(), L = all(id, u => inR(id, u)), acc = f => { let ok = 0, ng = 0; UU(id).forEach(u => { if (u.f === f) { const s = stat(id, u); ok += s.ok; ng += s.ng; } }); return ok + ng ? ok / (ok + ng) : 0.5; }, ac = {}; Object.keys(C[id].data().F).forEach(f => ac[f] = acc(f));
    const sel = mixq('jc:' + id, L, S(id).rec, n, o => ac[o.u.f]); if (C[id].gen) sel.push(...cyc(L, n - sel.length));
    quiz({ title: '📅 今日の ' + sel.length + '問', back: 'c:' + id, items: sel.map(o => item(id, o)), again: () => daily(id) });
  }
  function weak(id) {
    const L = Fresh.take('jc:' + id, due(id), num(), o => o.k);
    if (!L.length) return show(head('🔁 苦手 復習', '', 'c:' + id) + '<div class="jk-card jk-res"><div class="jk-big">✨</div><p>いま 復習する ものは ありません。<br>まちがえた 問題は 1日後・3日後・7日後に もどって きます。</p></div><button class="jk-primary" data-go="cday:' + id + '">今日の 問題へ</button>');
    quiz({ title: '🔁 苦手 復習', rv: 1, back: 'c:' + id, items: L.map(o => item(id, o)), again: () => weak(id) });
  }
  // 実力しんだん: はんいの 全単元から 出して、低い 単元を 見つける
  function diag(id) {
    const s = S(id), L = UU(id).filter(u => inR(id, u)), per = L.length > 18 ? 1 : 2, res = {}, it = [];
    L.forEach(u => Fresh.take('jc:' + id, all(id, x => x === u), per, o => o.k).forEach(o => { const m = item(id, o), f = m.onAns; m.re = null; m.onAns = ok => { f(ok); const r = res[u.id] || (res[u.id] = [0, 0]); r[ok ? 0 : 1]++; }; it.push(m); }));
    const run = () => quiz({ title: '🩺 実力しんだん', back: 'c:' + id, items: shuffle(it), again: () => diag(id), onDone: () => { s.diag = { t: Date.now(), u: res }; save(); setTimeout(() => go('cres:' + id), 0); } });
    show(head('🩺 実力しんだん', C[id].name, 'c:' + id) + '<div class="jk-card jk-intro"><p>はんい (' + (s.gmax === 4 ? '4年' : s.gmax + '年まで') + ') の ' + L.length + '単元から 合わせて <b>' + it.length + '問</b>。時間の 目安は ' + Math.ceil(it.length * (C[id].gen ? 1.5 : 0.4)) + '分。</p><p>終わると、弱い 単元が 順番に 出て、そのまま 練習できます。分からない ときは 考えこまずに 答えて だいじょうぶ。</p></div><button class="jk-primary" id="jkGo">はじめる</button>' + (s.diag ? '<button class="jk-secondary" data-go="cres:' + id + '">前回の 結果を 見る</button>' : ''), () => { $('jkGo').onclick = () => { snd('click'); run(); }; });
  }
  function diagRes(id) {
    const s = S(id).diag; if (!s) return diag(id);
    const L = Object.keys(s.u).map(k => ({ u: uOf(id, k), r: s.u[k] })).filter(x => x.u), bad = L.filter(x => x.r[1]).sort((a, b) => a.r[0] / (a.r[0] + a.r[1]) - b.r[0] / (b.r[0] + b.r[1])), good = L.filter(x => !x.r[1]), ok = L.reduce((a, x) => a + x.r[0], 0), n = L.reduce((a, x) => a + x.r[0] + x.r[1], 0);
    show(head('🩺 しんだんの 結果', new Date(s.t).toLocaleDateString('ja-JP'), 'c:' + id) + '<div class="jk-card jk-res"><p><b>' + n + '問中 ' + ok + '問 正解</b></p></div>' + (bad.length ? '<div class="jk-fh">ここを 練習しよう</div><div class="jk-list">' + bad.map(x => '<button class="jk-row" data-go="cu:' + id + '.' + x.u.id + '"><span>' + x.u.icon + '</span><span><b>' + x.u.name + '</b><small>⭕ ' + x.r[0] + ' ・ ❌ ' + x.r[1] + '</small></span><i>›</i></button>').join('') + '</div>' : '') + (good.length ? '<div class="jk-fh">できて いる 単元</div><p class="jk-note">' + good.map(x => x.u.icon + x.u.name).join('・') + '</p>' : '') + '<button class="jk-secondary" data-go="cdiag:' + id + '">もう一度 しんだん</button>');
  }
  function chal(id) {
    const s = S(id), L = Fresh.take('jc:' + id, all(id, u => inR(id, u)), 10, o => o.k), it = []; for (let i = 0; i < 10; i++) { const m = item(id, L[i % L.length]); m.re = null; it.push(m); }
    quiz({ title: '⏱ TZ チャレンジ', back: 'c:' + id, sec: 90, items: it, again: () => chal(id), onDone: ok => { if (ok * 10 > (s.chal || 0)) s.chal = ok * 10; }, resNote: ok => ok * 10 + '点 (最高 ' + Math.max(ok * 10, s.chal || 0) + '点)' });
  }

  // ───── 大問 (1つの 場面に (1)(2)(3)…) ─────
  const DM = id => (typeof DAIMON !== 'undefined' && (C[id].nk ? (DAIMON[{ nm: 'ms', ns: 'jk' }[id]] || []).filter(d => d.nk) : DAIMON[id])) || [], tbl = t => (t ? '<div class="jk-tw"><table class="jk-tbl">' + t.map((r, i) => '<tr>' + r.map((x, j) => (i === 0 || j === 0 ? '<th>' : '<td>') + esc(x) + (i === 0 || j === 0 ? '</th>' : '</td>')).join('') + '</tr>').join('') + '</table></div>' : '');
  const stemHtml = m => '<div class="jk-ft">📄 場面</div><p>' + esc(m.stem).replace(/\n/g, '<br>') + '</p>' + tbl(m.tbl) + (m.svg || '');
  function dmItems(id, d) {
    const m = Fresh.gen(d.make, x => x.stem), st = stemHtml(m);
    return m.parts.map((p, i) => ({ fd: d.f, wt: 2, q: p.q, opts: p.opts || opts4(p.a, p.u, p.w), num: p.opts ? null : p.a, unit: p.u, steps: p.s, diag: p.w || [], stem: st, stemT: i ? '' : m.stem + ' ', tag: d.icon + ' ' + d.name, cat: C[id].cat, d: d, onAns: ok => { mark('dm:' + d.id + ':' + i, ok, S(id).rec); if (ok) try { Coin.hard('dm'); if (C[id].nk) Coin.hard(C[id].nk); } catch (e) {} } }));
  }
  const dmStat = (id, d) => { const R = S(id).rec; let ok = 0, n = 0; for (let i = 0; i < 4; i++) { const r = R['dm:' + d.id + ':' + i]; if (r) { ok += r[2]; n += r[2] + r[3]; } } return n ? Math.round(ok / n * 100) : null; };
  function dmTop(id) { const n = DM(id).length; if (!n) return ''; const m = (S(id).mock || []).slice(-1)[0]; return '<button class="jk-big" style="--c:' + C[id].col + '" data-go="dm:' + id + '"><span class="jk-bi">📚</span><span><b>大問に ちょうせん</b><small>1つの 場面に (1)(2)(3)… が つながる 入試の 形 · ' + n + 'テーマ · 数字は 毎回 変わる</small></span></button><button class="jk-big" style="--c:#c0504a" data-go="mock:' + id + '"><span class="jk-bi">⏰</span><span><b>実戦 もぎテスト</b><small>' + (isM(id) ? '小問 10 + 大問 3 · ' + MIN(id) + '分' : '物理・化学・生物・地学の 大問 4つ · ' + MIN(id) + '分') + ' · 100点 満点' + (m ? ' · 前回 ' + m[1] + '点' : '') + '</small></span></button>'; }
  function dmList(id) {
    const F = C[id].data().F, L = DM(id); let h = head('📚 大問に ちょうせん', C[id].name, 'c:' + id) + '<button class="jk-primary" data-go="dmq:' + id + '.*">🎲 おまかせで 3題</button>';
    Object.keys(F).forEach(f => { const G = L.filter(d => d.f === f); if (G.length) h += '<div class="jk-fh" style="color:' + F[f][2] + '">' + F[f][0] + ' ' + F[f][1] + '</div><div class="jk-list">' + G.map(d => { const p = dmStat(id, d); return '<button class="jk-row" data-go="dmq:' + id + '.' + d.id + '"><span>' + d.icon + '</span><span><b>' + d.name + '</b><small>' + d.g + '年〜 · ' + (p == null ? 'まだ' : '正答 ' + p + '%') + '</small></span><i>›</i></button>'; }).join('') + '</div>'; }); show(h, bindN);
  }
  function dmQuiz(a) { const [id, k] = a.split('.'), L = DM(id), low = d => { const p = dmStat(id, d); return p != null && p < 70; }, P = k === '*' ? Fresh.mix('dm:' + id, [[L.filter(low), .34], [L.filter(d => !low(d)), .67]], 3, d => d.id) : [L.find(d => d.id === k) || L[0]]; let it = []; P.forEach(d => { it = it.concat(dmItems(id, d)); }); quiz({ title: P.length > 1 ? '📚 大問 3題' : P[0].icon + ' ' + P[0].name, back: 'dm:' + id, items: it, again: () => dmQuiz(a) }); }

  // ───── 実戦 もぎテスト: 紙の テストと 同じ (全部 見える・時間を はかる・答えは 最後) ─────
  let mt = 0; const MIN = id => ({ ms: 40, nm: 50, ns: 40 }[id] || 30);
  function mock(id) {
    clearInterval(mt); const s = S(id), H = s.mock || [], min = MIN(id), line = H.length > 1 ? (() => { const P = H.slice(-10), X = i => 30 + i * 280 / (P.length - 1), Y = v => 110 - v * .9; return '<svg viewBox="0 0 330 130" class="jk-svg">' + [0, 50, 100].map(v => '<line x1="30" y1="' + Y(v) + '" x2="312" y2="' + Y(v) + '" stroke="#dde5ec"/><text x="24" y="' + (Y(v) + 4) + '" font-size="10" text-anchor="end" fill="#7a8a9a">' + v + '</text>').join('') + '<polyline points="' + P.map((p, i) => X(i) + ',' + Y(p[1])).join(' ') + '" fill="none" stroke="#c0504a" stroke-width="2.5"/>' + P.map((p, i) => '<circle cx="' + X(i) + '" cy="' + Y(p[1]) + '" r="4" fill="#c0504a"/><text x="' + X(i) + '" y="' + (Y(p[1]) - 8) + '" font-size="11" text-anchor="middle" fill="#7a2a24" font-weight="700">' + p[1] + '</text>').join('') + '</svg>'; })() : '';
    show(head('⏰ 実戦 もぎテスト', C[id].name, 'c:' + id) + '<div class="jk-card jk-intro"><p>' + (isM(id) ? '小問 <b>10問</b> (1問 5点) + 大問 <b>3題</b> (50点)。' : '物理・化学・生物・地学から 大問が <b>1題ずつ</b>。合わせて 100点。') + '時間は <b>' + min + '分</b>。</p><p>本番と 同じで、答え合わせは 最後に まとめて します。先に 全体を 見て、できる 問題から 解こう。計算は 紙に 書いてね。</p></div>' + nGrade(id) + (line ? '<div class="jk-card"><div class="jk-ft">これまでの 点数</div>' + line + '</div>' : '') + '<button class="jk-primary" id="jkMs">はじめる</button>', r => { bindGrade(r, id); $('jkMs').onclick = () => { snd('click'); mockRun(id, min); }; });
  }
  const nGrade = id => '<div class="jk-card"><div class="jk-ft">出る はんい</div><div class="jk-seg">' + [4, 5, 6].filter(g => UU(id).some(u => u.g === g)).map(g => '<button data-gm="' + g + '" class="' + (S(id).gmax === g ? 'on' : '') + '">' + (g === 4 ? '4年' : g + '年まで') + '</button>').join('') + '</div></div>';
  const bindGrade = (r, id) => r.querySelectorAll('[data-gm]').forEach(b => b.onclick = () => { snd('click'); S(id).gmax = +b.dataset.gm; save(); r.querySelectorAll('[data-gm]').forEach(x => x.classList.toggle('on', x === b)); });
  function mockMake(id) {
    const g = S(id).gmax, near = L => { for (let k = g; k <= 6; k++) { const Z = L.filter(d => d.g <= k); if (Z.length) return Z; } return L; }, G = []; if (isM(id)) { const L = Fresh.order('jc:' + id, all(id, u => u.g <= g), o => o.k), us = {}, P = []; L.forEach(o => { if (P.length < 10 && !us[o.u.id]) { us[o.u.id] = 1; P.push(o); } }); Fresh.mark('jc:' + id, P, o => o.k); G.push({ t: '小問', it: P.map(o => item(id, o)), pt: 5 }); let Z = near(DM(id)); for (let k = g; Z.length < 3 && k <= 6; k++) Z = DM(id).filter(d => d.g <= k); Fresh.take('dm:' + id, Z, 3, d => d.id).forEach(d => G.push({ t: d.icon + ' ' + d.name, it: dmItems(id, d) })); } else Object.keys(C[id].data().F).forEach(f => { const d = Fresh.pick('dm:' + id, near(DM(id).filter(x => x.f === f)), x => x.id); if (d) G.push({ t: d.icon + ' ' + d.name, it: dmItems(id, d) }); });
    // 配点: 合計 ちょうど 100点
    const big = G.filter(x => !x.pt), n = big.reduce((a, x) => a + x.it.length, 0), rest = isM(id) ? 50 : 100, base = Math.floor(rest / n); let ex = rest - base * n; big.slice().reverse().forEach(x => x.it.slice().reverse().forEach(q => { q.pt = base + (ex > 0 ? 1 : 0); if (ex > 0) ex--; })); G.forEach(x => { if (x.pt) x.it.forEach(q => { q.pt = x.pt; }); }); return G;
  }
  function mockRun(id, min) {
    const G = mockMake(id), Q = [], t0 = Date.now(), end = t0 + min * 6e4; let fin = false; const c = C[id]; setArea(AREA[c.cat]);
    let h = head('⏰ もぎテスト', c.name, 'mock:' + id) + '<div class="jk-clock"><b id="jkCl"></b><span id="jkCn"></span></div>';
    G.forEach((g, gi) => { h += '<div class="jk-fh">' + (gi + 1) + '　' + g.t + (g.pt ? ' (各 ' + g.pt + '点)' : '') + '</div>' + (g.it[0].stem ? '<div class="jk-card jk-stem in">' + g.it[0].stem + '</div>' : ''); g.it.forEach((q, i) => { const n = Q.length; Q.push(q); q.ord = q.num == null ? shuffle(q.opts.map((o, k) => k)) : null; h += '<div class="jk-card jk-mq" data-n="' + n + '"><div class="jk-qt sm">' + (q.stem ? '' : '(' + (i + 1) + ') ') + esc(q.q).replace(/\n/g, '<br>') + (g.pt ? '' : ' <small class="jk-pt">' + q.pt + '点</small>') + '</div>' + (q.svg || '') + (q.num != null ? '<div class="jk-mi"><input inputmode="decimal" autocomplete="off" data-in="' + n + '" aria-label="答え"><span>' + esc(q.unit || '') + '</span></div>' : '<div class="jk-opts">' + q.ord.map(k => '<button class="jk-opt" data-k="' + k + '">' + esc(q.opts[k]) + '</button>').join('') + '</div>') + '<div class="jk-mfb"></div></div>'; }); });
    const A2 = {}; h += '<button class="jk-primary" id="jkMe">提出する</button>';
    show(h, r => {
      const cnt = () => { $('jkCn').textContent = Object.keys(A2).length + ' / ' + Q.length + '問 書いた'; };
      r.querySelectorAll('.jk-mq').forEach(b => { const n = +b.dataset.n, inp = b.querySelector('input'); if (inp) inp.oninput = () => { const v = inp.value.normalize('NFKC').replace(/[^0-9.]/g, ''); if (v !== inp.value) inp.value = v; if (v === '' || v === '.') delete A2[n]; else A2[n] = parseFloat(v); cnt(); }; b.querySelectorAll('.jk-opt').forEach(o => o.onclick = () => { if (fin) return; snd('click'); A2[n] = +o.dataset.k; b.querySelectorAll('.jk-opt').forEach(x => x.classList.toggle('pick', x === o)); cnt(); }); });
      const done = () => {
        if (fin) return; fin = true; clearInterval(mt); let pts = 0; const by = G.map(() => [0, 0]); let k = 0;
        G.forEach((g, gi) => g.it.forEach(q => { const n = k++, v = A2[n], ok = v != null && (q.num != null ? Math.abs(v - q.num) < 1e-6 : v === 0), b = r.querySelector('.jk-mq[data-n="' + n + '"]'); by[gi][1] += q.pt; if (ok) { pts += q.pt; by[gi][0] += q.pt; } if (q.onAns) q.onAns(ok); A.tally(q, ok); try { Power.at(q.fd, 2); Study.log(AREA[c.cat], ok); } catch (e) {} const dg = !ok && v != null && q.num != null && q.diag && q.diag.find(w => Math.abs(w[0] - v) < 1e-6); b.classList.add(ok ? 'ok' : 'ng'); const inp = b.querySelector('input'); if (inp) inp.disabled = true; b.querySelectorAll('.jk-opt').forEach(o => { o.disabled = true; if (+o.dataset.k === 0) o.classList.add('ok'); else if (+o.dataset.k === v) o.classList.add('ng'); }); b.querySelector('.jk-mfb').innerHTML = '<div class="jk-fb ' + (ok ? 'ok' : 'ng') + '"><b>' + (ok ? '⭕ 正解' : '❌ 答え 「' + esc(q.num != null ? q.num + (q.unit || '') : q.opts[0]) + '」') + '</b>' + (dg ? '<p class="jk-dg">🔍 ' + esc(dg[1]) + '</p>' : '') + '<details class="jk-det"' + (ok ? '' : ' open') + '><summary>とき方</summary><ol class="jk-stepl">' + (q.steps || []).map(x => '<li>' + esc(x) + '</li>').join('') + '</ol></details></div>' + (ok ? '' : A.whyHtml()); if (!ok) A.bindWhy(b, q); }));
        const s = S(id), H = s.mock || (s.mock = []), best = Math.max(0, ...H.map(x => x[1])), used = Math.min(min, Math.max(1, Math.round((Date.now() - t0) / 6e4))); H.push([Date.now(), pts, used]); if (H.length > 30) H.shift(); if (Object.keys(A2).length >= Q.length / 2) { try { Coin.add(30); } catch (e) {} } save(); snd('resolved');
        const w = by.map((x, i) => [i, x[0] / x[1]]).sort((a, b) => a[1] - b[1])[0], bx = document.createElement('div'); bx.innerHTML = '<div class="jk-card jk-res"><div class="jk-big">' + (pts >= 80 ? '🏆' : pts >= 60 ? '🎉' : '💪') + '</div><p class="jk-score"><b>' + pts + '</b> / 100点</p><p>' + used + '分 で 提出' + (H.length > 1 ? ' · これまでの 最高 ' + Math.max(best, pts) + '点' : '') + '</p><div class="jk-bars">' + G.map((g, i) => '<div class="jk-bar"><span class="jk-bl">' + g.t + '</span><span class="jk-bt"><i style="width:' + Math.max(1, by[i][0] / by[i][1] * 100) + '%;background:' + c.col + '"></i></span><span class="jk-bv">' + by[i][0] + '<small>/' + by[i][1] + '</small></span></div>').join('') + '</div><p class="jk-note">' + (w[1] < 1 ? '次は「' + G[w[0]].t + '」を もう一度。下に すべての とき方が あります。' : '満点! すばらしい!') + '</p></div>';
        const cl = r.querySelector('.jk-clock'); cl.replaceWith(bx); const e = $('jkMe'); e.textContent = 'もう一度 (別の 問題)'; e.onclick = () => { snd('click'); mock(id); }; page().scrollTop = 0;
      };
      let warn = 0; $('jkMe').onclick = () => { const l = Q.length - Object.keys(A2).length; if (l && !warn) { warn = 1; $('jkMe').textContent = 'まだ ' + l + '問 空いて いる。それでも 提出する?'; return; } done(); };
      const tick = () => { if (!page().classList.contains('active') || !document.body.contains(r) || !$('jkCl')) return clearInterval(mt); const s = Math.max(0, Math.round((end - Date.now()) / 1000)); $('jkCl').textContent = '⏱ ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); r.querySelector('.jk-clock').classList.toggle('hot', s < 300); if (!s) done(); }; clearInterval(mt); mt = setInterval(tick, 1000); tick(); cnt();
    });
  }

  // ───── まちがいノート ─────
  let whyDays = 7;
  const SN = { jp: ['📖', '国語', '#c0504a'], math: ['🔢', '算数', '#2a6a9a'], soc: ['🗾', '社会', '#b0602a'], sci: ['🔬', '理科', '#4a9a4a'] };
  const ADV = {
    calc: ['計算・書きまちがいが いちばん 多い', '答えを 書く 前に「たしかめ算」を 1回。筆算の けたを そろえて 書く。暗算を やめて、とちゅうの 式を 残す。'],
    read: ['読みまちがいが いちばん 多い', '「何を 答えるか」に 線を 引いてから 解く。「あまらない」「正しくない」「すべて」「単位」に まるを つける。国語の「うっかり チェック」が 練習に なります。'],
    unk: ['「考え方が 分からない」が いちばん 多い', 'その 単元の「要点」と 例題に もどる。とき方を 見た あと、見ないで もう 1回 自分で 書く。3回 つづけて できたら 次の 日に もう一度。'],
  };
  function why() {
    setArea(''); const d = D(), from = Date.now() - whyDays * 864e5, L = d.why.filter(e => e.t >= from), n = w => L.filter(e => e.w === w).length, mx = Math.max(1, ...WHY.map(w => n(w[0]))), top = WHY.map(w => w[0]).sort((a, b) => n(b) - n(a))[0];
    let h = head('📒 まちがいノート', 'まちがいを 3つに 分けて 直す', 'home') + '<div class="jk-seg" style="margin-bottom:12px">' + [7, 30, 365].map(x => '<button data-d="' + x + '" class="' + (whyDays === x ? 'on' : '') + '">' + (x === 365 ? '全部' : x + '日間') + '</button>').join('') + '</div>';
    if (!L.length) h += '<div class="jk-card jk-res"><div class="jk-big">📒</div><p>まだ 記録が ありません。<br>問題を まちがえた とき、「✏️ 計算」「👀 読みまちがい」「❓ 分からない」の どれかを おすと、ここに たまります。</p></div>';
    else {
      h += '<div class="jk-card"><div class="jk-ft">まちがいの 理由 (' + L.length + '件)</div><div class="jk-bars">' + WHY.map((w, i) => '<div class="jk-bar"><span class="jk-bl">' + w[1] + ' ' + w[2] + '</span><span class="jk-bt"><i style="width:' + Math.max(1, n(w[0]) / mx * 100) + '%;background:' + ['#e0a02a', '#c0504a', '#7a6ab0'][i] + '"></i></span><span class="jk-bv">' + n(w[0]) + '<small>件</small></span></div>').join('') + '</div></div>';
      h += '<div class="jk-card jk-tip"><span>💡</span><div><b>' + ADV[top][0] + '</b><p>' + ADV[top][1] + '</p></div></div>';
      h += '<div class="jk-card"><table class="jk-tbl"><tr><th></th>' + WHY.map(w => '<th>' + w[1] + '</th>').join('') + '</tr>' + Object.keys(SN).map(c => '<tr><td>' + SN[c][0] + ' ' + SN[c][1] + '</td>' + WHY.map(w => '<td>' + (L.filter(e => e.c === c && e.w === w[0]).length || '·') + '</td>').join('') + '</tr>').join('') + '</table></div>';
    }
    const T = d.day, ks = Object.keys(T).slice(-7);
    if (ks.length) h += '<div class="jk-card"><div class="jk-ft">この 1週間に 解いた 数 (正解 / 全部)</div><table class="jk-tbl"><tr><th>日</th>' + Object.keys(SN).map(c => '<th>' + SN[c][1] + '</th>').join('') + '</tr>' + ks.map(k => '<tr><td>' + k.slice(5).replace('-', '/') + '</td>' + Object.keys(SN).map(c => { const r = T[k][c]; return '<td>' + (r ? r[0] + ' / ' + (r[0] + r[1]) : '·') + '</td>'; }).join('') + '</tr>').join('') + '</table></div>';
    if (L.length) h += '<div class="jk-card"><div class="jk-ft">さいきんの まちがい</div>' + L.slice(-30).reverse().map(e => '<div class="jk-wr"><b>' + (WHY.find(w => w[0] === e.w) || WHY[0])[1] + ' ' + esc(e.g) + '</b>' + esc(e.q) + '<span>→ ' + esc(e.a) + '</span></div>').join('') + '</div>';
    show(h, r => r.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { snd('click'); whyDays = +b.dataset.d; why(); }));
  }

  // ───── 国語: うっかり チェック と 読解 ─────
  function kkTop() {
    if (typeof KOKUGO === 'undefined') return '';
    const s = S('kk'), rd = s.rd || {}, n = Object.keys(rd).length;
    return '<button class="jk-big" style="--c:#c0504a" data-go="kc"><span class="jk-bi">👀</span><span><b>うっかり チェック</b><small>「正しくない もの」「2つ」「左から」… 問題文の 条件を 1つも 見のがさない 練習 · 毎回 新しい 問題 · 最高 ' + (s.kc || 0) + '問 連続</small></span></button><button class="jk-big" style="--c:#8a4a7a" data-go="ky"><span class="jk-bi">📜</span><span><b>読解 (物語・説明文)</b><small>' + KOKUGO.Y.length + '本 · ぬき出しは 字数と 1字ずつの ちがいまで 見る · ' + n + '本 完了</small></span></button>';
  }
  function careful() {
    setArea('jp'); const s = S('kk'), it = kcItems(Math.min(20, num()));
    quiz({ title: '👀 うっかり チェック', rv: 1, back: 'c:kk', items: it, again: careful, resNote: ok => '最高 ' + (s.kc || 0) + '問 連続。まちがえた ときは「問題文の どの ことばを 見のがしたか」を 声に 出して 言おう。' });
  }
  function kcItems(n) {
    const G = KOKUGO.C, s = S('kk'), it = []; let run = 0; const ks = shuffle(Object.keys(G));
    for (let i = 0; i < n; i++) { const m = Fresh.gen(G[ks[i % ks.length]]), f = ks[i % ks.length]; it.push({ q: m.q, opts: m.opts, svg: m.svg, exp: m.exp, diag: null, tag: '👀 うっかり チェック', fd: 'yomi', cat: 'jp', re: () => { const x = Fresh.gen(G[f]); return { q: x.q, opts: x.opts, svg: x.svg, exp: x.exp, tag: '👀 うっかり チェック', fd: 'yomi', cat: 'jp' }; }, onAns: ok => { run = ok ? run + 1 : 0; if (run > (s.kc || 0)) s.kc = run; } }); }
    return it;
  }
  function yList() {
    setArea('jp'); const rd = S('kk').rd || {};
    show(head('📜 読解', '設問の「条件」を 先に 見る 練習つき', 'c:kk') + '<div class="jk-card jk-intro"><p><b>やり方</b>: ① 先に 設問を 読む → ② 「何を・何字で・どこから」に 気を つける → ③ 本文を 読む → ④ 答える。</p></div><div class="jk-list">' + KOKUGO.Y.map((y, i) => '<button class="jk-row" data-go="ky1:' + i + '"><span>' + y.icon + '</span><span><b>' + esc(y.t) + '</b><small>' + y.k + ' · ' + y.g + '年〜 · ' + y.q.length + '問' + (rd[y.id] != null ? ' · 最高 ' + rd[y.id] + '%' : '') + '</small></span><i>›</i></button>').join('') + '</div>');
  }
  const circ = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];
  // ぬき出しの 答えを くらべて、まちがい方を 言葉に する
  function exErr(v, a) {
    if (!v) return 'まだ 書いて いません。';
    const n = [...v].length, m = [...a].length;
    if (n !== m) return n + '字 書いて います。設問は ' + m + '字です。字数を 数えよう (「、」「。」も 1字)。';
    const d = [...a].map((c, i) => (c !== [...v][i] ? i : -1)).filter(i => i >= 0);
    return d.length <= 2 ? '場所は 合って いる! でも ' + d.map(i => (i + 1) + '字目').join('と ') + 'が 本文と ちがう。ぬき出しは 1字も 変えない。' : '字数は 合って いるが、場所が ちがう。設問の 前後を もう一度 読もう。';
  }
  function yRead(i) {
    setArea('jp'); const y = KOKUGO.Y[+i] || KOKUGO.Y[0], st = y.q.map(() => ({ sel: [], done: false, ok: false, v: '' }));
    let h = head(y.icon + ' ' + esc(y.t), y.k + ' · 先に 設問を 見よう', 'ky');
    h += '<div class="jk-card jk-first"><div class="jk-ft">先に 見る: 設問で 聞かれて いる こと</div>' + y.q.map((q, k) => '<p>' + circ[k] + ' ' + esc(q.q) + '</p>').join('') + '</div>';
    h += '<div class="jk-card jk-pas" data-text="' + esc(y.p.join('')) + '">' + sayBtn + y.p.map((p, k) => '<p><i>' + (k + 1) + '</i>' + esc(p).replace(/\{(.+?)\}/g, '<u>$1</u>') + '</p>').join('') + '</div>';
    y.q.forEach((q, k) => {
      h += '<div class="jk-card jk-yq" data-k="' + k + '"><div class="jk-qt sm">' + circ[k] + ' ' + esc(q.q) + '</div>';
      if (q.ex) h += '<input class="jk-ex" maxlength="60" placeholder="ここに 書く" autocomplete="off"><small class="jk-cnt">0字</small>';
      else h += '<div class="jk-opts">' + shuffle(q.o.map((t, j) => j)).map(j => '<button class="jk-opt" data-j="' + j + '">' + esc(q.o[j]) + '</button>').join('') + '</div>';
      h += '<button class="jk-secondary sm" data-chk="' + k + '">答え合わせ</button><div class="jk-yfb"></div></div>';
    });
    show(h + '<div id="jkYend"></div>', r => {
      r.querySelectorAll('.jk-yq').forEach(el => {
        const k = +el.dataset.k, q = y.q[k], s = st[k], need = q.a || 1, fb = el.querySelector('.jk-yfb'), inp = el.querySelector('.jk-ex');
        if (inp) inp.oninput = () => { el.querySelector('.jk-cnt').textContent = [...inp.value.replace(/\s/g, '')].length + '字'; };
        el.querySelectorAll('.jk-opt').forEach(b => b.onclick = () => { if (s.done) return; snd('click'); const j = +b.dataset.j, p = s.sel.indexOf(j); if (p >= 0) s.sel.splice(p, 1); else { if (need === 1) s.sel = []; s.sel.push(j); } el.querySelectorAll('.jk-opt').forEach(x => x.classList.toggle('pick', s.sel.indexOf(+x.dataset.j) >= 0)); });
        el.querySelector('[data-chk]').onclick = ev => {
          if (s.done) return; let ok, msg = '';
          if (q.ex) { const v = inp.value.replace(/\s/g, '').replace(/[「」]/g, m => (q.ex.indexOf(m) >= 0 ? m : '')); ok = v === q.ex; if (!v) { fb.innerHTML = '<p class="jk-dg">' + exErr(v, q.ex) + '</p>'; return; } if (!ok && !s.try) { s.try = 1; fb.innerHTML = '<div class="jk-fb ng"><p class="jk-dg">🔍 ' + exErr(v, q.ex) + ' もう 1回 だけ 直せます。</p></div>'; return; } if (!ok) msg = exErr(v, q.ex); }
          else {
            if (!s.sel.length) { fb.innerHTML = '<p class="jk-dg">まず えらんで ください。</p>'; return; }
            if (s.sel.length !== need && !s.warn) { s.warn = 1; fb.innerHTML = '<div class="jk-fb ng"><p class="jk-dg">👀 設問を もう一度。「' + need + 'つ」えらぶ 問題です。いま ' + s.sel.length + 'つ えらんで います。</p></div>'; return; }
            ok = s.sel.length === need && s.sel.every(j => j < need);
          }
          s.done = true; s.ok = ok && !s.try && !s.warn; Power.at('yomi', 2); snd(ok ? 'correct' : 'wrong'); ev.target.style.display = 'none'; if (inp) inp.disabled = true;
          const it = { q: '「' + y.t + '」 ' + q.q, opts: [q.ex || q.o.slice(0, need).join(' / ')], tag: y.icon + ' 読解', cat: 'jp' }; A.tally(it, ok);
          el.querySelectorAll('.jk-opt').forEach(b => { b.disabled = true; const j = +b.dataset.j; if (j < need) b.classList.add('ok'); else if (s.sel.indexOf(j) >= 0) b.classList.add('ng'); });
          fb.innerHTML = '<div class="jk-fb ' + (ok ? 'ok' : 'ng') + '"><b>' + (ok ? '⭕ 正解!' : '❌ 正解は 「' + esc(it.opts[0]) + '」') + '</b>' + (msg ? '<p class="jk-dg">🔍 ' + msg + '</p>' : '') + (q.e ? '<p>💡 ' + esc(q.e) + '</p>' : '') + '</div>' + (ok ? '' : A.whyHtml()); if (!ok) A.bindWhy(fb, it); save();
          if (st.every(x => x.done)) { const n = st.filter(x => x.ok).length, p = Math.round(n / st.length * 100), o = S('kk'); o.rd = o.rd || {}; if (o.rd[y.id] == null || p > o.rd[y.id]) o.rd[y.id] = p; save(); $('jkYend').innerHTML = '<div class="jk-card jk-res"><div class="jk-big">' + (p === 100 ? '🏆' : p >= 60 ? '🎉' : '💪') + '</div><p><b>1回目で 正解 ' + n + ' / ' + st.length + '</b></p></div><button class="jk-primary" data-go="ky">ほかの 文章へ</button>'; A.bind($('jkYend')); }
        };
      });
    });
  }

  // ───── 難関中 チャレンジの 入口 (4教科) ─────
  function nkHome() {
    setArea(''); const L = ['nm', 'ns', 'nj', 'no'];
    show(head('🏔️ 難関中 チャレンジ', '入試で 差が つく 問題だけを 集めた 山のぼり', 'home') + '<div class="jk-card jk-intro"><p>1問に <b>3分</b> 考えて よい。すぐに 分からなくても、図や 表を かいて ためして みよう。まちがえた 型は、数字を かえて もう一度 出ます。</p></div>' + L.map(id => { const U = UU(id), t = U.reduce((a, u) => { const s = stat(id, u); return [a[0] + s.ok, a[1] + s.ng, a[2] + s.mas, a[3] + s.tot]; }, [0, 0, 0, 0]); return '<button class="jk-big" style="--c:' + C[id].col + '" data-go="c:' + id + '"><span class="jk-bi">' + { nm: '🧮', ns: '🧪', nj: '📖', no: '🗾' }[id] + '</span><span><b>' + C[id].name + '</b><small>' + U.length + '単元 · ' + t[3] + (C[id].gen ? 'の 型 + 大問 ' + DM(id).length : '問') + ' · 覚えた ' + t[2] + (t[0] + t[1] ? ' · 正答 ' + Math.round(t[0] / (t[0] + t[1]) * 100) + '%' : '') + '</small></span></button>'; }).join(''));
  }

  Object.assign(EXTRA, { dm: dmList, dmq: dmQuiz, nk: nkHome, mock: mock, jx: id => unit('jk.' + id), c: home, cu: unit, cq: unitQ, cday: daily, cweak: weak, cdiag: diag, cres: diagRes, cchal: chal, why: why, kc: careful, ky: yList, ky1: yRead });
  Object.keys(C).forEach(id => { if (!UU(id).length) return; LIST['c:' + id] = 1; const n = all(id).length; if (C[id].nk) return SUBJ[C[id].subj].mine.push(['c:' + id, C[id].icon, C[id].name, UU(id).length + '単元 · ' + n + (C[id].gen ? 'の 型 + 大問 ' + DM(id).length + ' · 灘・開成などの 入試で よく 出る 考え方 · 数字が 毎回 変わる' : '問 · 難関中の 入試レベル') + ' · 🎯 ミッションに 数える']); SUBJ[C[id].subj].mine.push(['c:' + id, C[id].icon, C[id].name, id === 'jk' ? '実験 ' + UU(id).length + ' · ' + n + 'の 型 + 大問 ' + DM(id).length + ' · もぎテスト · 数字が 毎回 変わる' : id === 'ms' ? UU(id).length + '単元 · ' + n + 'の 型 + 大問 ' + DM(id).length + ' · もぎテスト · 数字が 毎回 変わる · まちがいの 理由も 分かる' : id === 'so' ? UU(id).length + '単元 · ' + n + '問 · 地理・歴史・公民 · 弱点 さがし' : 'うっかり チェック・読解 ' + KOKUGO.Y.length + '本・ことばの きまり ' + n + '問']); });
  LIST.ky = 1; if (typeof KOKUGO !== 'undefined') SUBJ.jp.note = '';
  LIST.nk = 1; Juken._c = { stat: stat, UU: UU, DM: DM, mockMake: mockMake, dmItems: dmItems, C: C, item: item, all: all, S: S, kcItems: kcItems, exErr: exErr };
})();
