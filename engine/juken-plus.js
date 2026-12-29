/* engine/juken-plus.js — 4教科 道場の 追加 コーナー (Juken.api を 使う)
 *   コース: ms 算数 (SANSU 数字が 毎回 変わる) / so 社会 (SHAKAI) / kk 国語 (KOKUGO ことば + 読解 + うっかり チェック)
 *   画面: c:コース / cu:コース.単元 / cq:コース.単元[.型] / cday / cweak / cdiag / cchal / ky (読解 一覧) / ky1:番号 / kc (うっかり) / why (まちがいノート)
 *   保存: State.v2.juken.c[コース] = { rec: {'単元:型か番号': [box, due, ok, ng]}, g, gmax, diag: {t, u: {単元: [ok, ng]}}, chal, rd: {読解id: 最高%} }
 */
(function () {
  const A = Juken.api, { D, save, snd, esc, rnd, shuffle, show, head, setArea, quiz, go, nSeg, bindN, mark, fig, sayBtn, EXTRA, LIST, SUBJ, WHY, page, $, rank } = A;
  const C = {
    ms: { subj: 'math', icon: '🧮', name: '中学受験 算数', data: () => (typeof SANSU !== 'undefined' ? SANSU : { F: {}, U: [] }), cat: 'math', col: '#2a6a9a', gen: 1 },
    so: { subj: 'soc', icon: '🏛️', name: '中学受験 社会', data: () => (typeof SHAKAI !== 'undefined' ? SHAKAI : { F: {}, U: [] }), cat: 'soc', col: '#b0602a' },
    kk: { subj: 'jp', icon: '📖', name: '中学受験 国語', data: () => (typeof KOKUGO !== 'undefined' ? KOKUGO : { F: {}, U: [] }), cat: 'jp', col: '#c0504a' },
  };
  const S = id => { const c = D().c, o = c[id] || (c[id] = {}); o.rec = o.rec || {}; if (!o.g) o.g = 4; if (!o.gmax) o.gmax = 4; return o; };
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
    if (!c.gen) { const q = u.q[o.i]; return { q: q[0], opts: q[1], exp: q[2], tag: tag === false ? '' : T, cat: c.cat, onAns: ok => mark(o.k, ok, S(id).rec) }; }
    const t = u.t[o.i], m = t[1](), w = (m.w || []).filter(x => x[0] !== m.a && x[0] >= 0);
    return { q: m.q, opts: m.opts || opts4(m.a, m.u, w), num: m.opts ? null : m.a, unit: m.u, svg: m.svg, steps: m.s, diag: w, tag: T + ' ・ ' + t[0], cat: c.cat, re: () => item(id, o), onAns: ok => mark(o.k, ok, S(id).rec) };
  }
  const stat = (id, u) => { let ok = 0, ng = 0, mas = 0; const R = S(id).rec, K = keys(id, u); K.forEach(k => { const r = R[u.id + ':' + k]; if (r) { ok += r[2]; ng += r[3]; if (r[0] >= 3) mas++; } }); return { ok: ok, ng: ng, mas: mas, tot: K.length }; };
  const inR = (id, u) => u.g <= S(id).gmax;
  const due = id => { const R = S(id).rec, now = Date.now(); return all(id).filter(o => { const r = R[o.k]; return r && r[1] <= now && r[3] > 0 && r[0] < 3; }); };
  EXTRA._mix = () => { const o = [], now = Date.now(); Object.keys(C).forEach(id => { const R = S(id).rec; all(id).forEach(x => { const r = R[x.k]; if (r && r[1] <= now) o.push({ x: () => item(id, x), ng: r[3] }); }); }); return o; };

  // ───── コースの 入口 ─────
  function chart(id) {
    const F = C[id].data().F, st = {}; Object.keys(F).forEach(f => st[f] = [0, 0]);
    UU(id).forEach(u => { const s = stat(id, u); st[u.f][0] += s.ok; st[u.f][1] += s.ng; });
    const p = f => (st[f][0] + st[f][1] ? Math.round(st[f][0] / (st[f][0] + st[f][1]) * 100) : null), ks = Object.keys(F), weak = ks.filter(f => st[f][0] + st[f][1] >= 5).sort((a, b) => p(a) - p(b))[0];
    return '<div class="jk-card"><div class="jk-ft">分野ごとの 正答率</div><div class="jk-bars">' + ks.map(f => '<div class="jk-bar"><span class="jk-bl">' + F[f][0] + ' ' + F[f][1] + '</span><span class="jk-bt"><i style="width:' + Math.max(1, p(f) || 0) + '%;background:' + F[f][2] + '"></i></span><span class="jk-bv">' + (p(f) == null ? '—' : p(f) + '<small>%</small>') + '</span></div>').join('') + '</div><p class="jk-cap">' + (weak ? '今いちばん 低いのは <b style="color:' + F[weak][2] + '">' + F[weak][1] + '</b>。「今日の 問題」では ここから 多めに 出ます。' : '「実力しんだん」か 「今日の 問題」を すると、弱い 分野が 分かります。') + '</p></div>';
  }
  function home(id) {
    const c = C[id]; setArea(id === 'so' ? 'soc' : id === 'ms' ? 'math' : 'jp'); const s = S(id), U = UU(id), F = c.data().F, n = due(id).length, gs = [4, 5, 6].filter(g => U.some(u => u.g === g)), G = gs.indexOf(s.g) < 0 ? gs[0] : s.g;
    let h = head(c.icon + ' ' + c.name, U.length + '単元 · ' + (c.gen ? all(id).length + 'の 型 (数字が 毎回 変わる)' : all(id).length + '問'), 'subj:' + c.subj) + (id === 'kk' ? kkTop() : '') + chart(id);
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
    show(h, bindN);
  }
  function unitQ(a) {
    const [id, uid, k] = a.split('.'), u = uOf(id, uid), c = C[id]; let L = all(id, x => x === u), n = num(); if (k) L = L.filter(o => o.i === k);
    const it = []; if (c.gen) { const Z = shuffle(rank(L, S(id).rec)); for (let i = 0; i < n; i++) it.push(item(id, Z[i % Z.length])); } else shuffle(rank(L, S(id).rec).slice(0, n)).forEach(o => it.push(item(id, o, false)));
    quiz({ title: u.icon + ' ' + u.name, back: 'cu:' + id + '.' + uid, items: c.gen && !k ? shuffle(it) : it, again: () => unitQ(a) });
  }
  function daily(id) {
    const n = num(), R = S(id).rec, now = Date.now(), L = all(id, u => inR(id, u)), acc = f => { let ok = 0, ng = 0; UU(id).forEach(u => { if (u.f === f) { const s = stat(id, u); ok += s.ok; ng += s.ng; } }); return ok + ng ? ok / (ok + ng) : 0.5; }, ac = {}; Object.keys(C[id].data().F).forEach(f => ac[f] = acc(f));
    const bad = shuffle(L.filter(o => R[o.k] && R[o.k][3] > 0 && R[o.k][1] <= now)), fresh = shuffle(L.filter(o => !R[o.k])).sort((a, b) => ac[a.u.f] - ac[b.u.f]), old = shuffle(L.filter(o => R[o.k] && R[o.k][3] === 0 && R[o.k][1] <= now)), sel = bad.slice(0, Math.ceil(n * 0.5));
    [fresh.slice(0, Math.ceil(n * 0.6)), old, bad, fresh, shuffle(L)].forEach(M => M.forEach(o => { if (sel.length < n && sel.indexOf(o) < 0) sel.push(o); }));
    if (C[id].gen) while (sel.length < n && L.length) sel.push(L[rnd(L.length)]);
    quiz({ title: '📅 今日の ' + sel.length + '問', back: 'c:' + id, items: shuffle(sel).map(o => item(id, o)), again: () => daily(id) });
  }
  function weak(id) {
    const L = shuffle(due(id)).slice(0, num());
    if (!L.length) return show(head('🔁 苦手 復習', '', 'c:' + id) + '<div class="jk-card jk-res"><div class="jk-big">✨</div><p>いま 復習する ものは ありません。<br>まちがえた 問題は 1日後・3日後・7日後に もどって きます。</p></div><button class="jk-primary" data-go="cday:' + id + '">今日の 問題へ</button>');
    quiz({ title: '🔁 苦手 復習', rv: 1, back: 'c:' + id, items: L.map(o => item(id, o)), again: () => weak(id) });
  }
  // 実力しんだん: はんいの 全単元から 出して、低い 単元を 見つける
  function diag(id) {
    const s = S(id), L = UU(id).filter(u => inR(id, u)), per = L.length > 18 ? 1 : 2, res = {}, it = [];
    L.forEach(u => shuffle(all(id, x => x === u)).slice(0, per).forEach(o => { const m = item(id, o), f = m.onAns; m.re = null; m.onAns = ok => { f(ok); const r = res[u.id] || (res[u.id] = [0, 0]); r[ok ? 0 : 1]++; }; it.push(m); }));
    const run = () => quiz({ title: '🩺 実力しんだん', back: 'c:' + id, items: shuffle(it), again: () => diag(id), onDone: () => { s.diag = { t: Date.now(), u: res }; save(); setTimeout(() => go('cres:' + id), 0); } });
    show(head('🩺 実力しんだん', C[id].name, 'c:' + id) + '<div class="jk-card jk-intro"><p>はんい (' + (s.gmax === 4 ? '4年' : s.gmax + '年まで') + ') の ' + L.length + '単元から 合わせて <b>' + it.length + '問</b>。時間の 目安は ' + Math.ceil(it.length * (C[id].gen ? 1.5 : 0.4)) + '分。</p><p>終わると、弱い 単元が 順番に 出て、そのまま 練習できます。分からない ときは 考えこまずに 答えて だいじょうぶ。</p></div><button class="jk-primary" id="jkGo">はじめる</button>' + (s.diag ? '<button class="jk-secondary" data-go="cres:' + id + '">前回の 結果を 見る</button>' : ''), () => { $('jkGo').onclick = () => { snd('click'); run(); }; });
  }
  function diagRes(id) {
    const s = S(id).diag; if (!s) return diag(id);
    const L = Object.keys(s.u).map(k => ({ u: uOf(id, k), r: s.u[k] })).filter(x => x.u), bad = L.filter(x => x.r[1]).sort((a, b) => a.r[0] / (a.r[0] + a.r[1]) - b.r[0] / (b.r[0] + b.r[1])), good = L.filter(x => !x.r[1]), ok = L.reduce((a, x) => a + x.r[0], 0), n = L.reduce((a, x) => a + x.r[0] + x.r[1], 0);
    show(head('🩺 しんだんの 結果', new Date(s.t).toLocaleDateString('ja-JP'), 'c:' + id) + '<div class="jk-card jk-res"><p><b>' + n + '問中 ' + ok + '問 正解</b></p></div>' + (bad.length ? '<div class="jk-fh">ここを 練習しよう</div><div class="jk-list">' + bad.map(x => '<button class="jk-row" data-go="cu:' + id + '.' + x.u.id + '"><span>' + x.u.icon + '</span><span><b>' + x.u.name + '</b><small>⭕ ' + x.r[0] + ' ・ ❌ ' + x.r[1] + '</small></span><i>›</i></button>').join('') + '</div>' : '') + (good.length ? '<div class="jk-fh">できて いる 単元</div><p class="jk-note">' + good.map(x => x.u.icon + x.u.name).join('・') + '</p>' : '') + '<button class="jk-secondary" data-go="cdiag:' + id + '">もう一度 しんだん</button>');
  }
  function chal(id) {
    const s = S(id), L = shuffle(all(id, u => inR(id, u))), it = []; for (let i = 0; i < 10; i++) { const m = item(id, L[i % L.length]); m.re = null; it.push(m); }
    quiz({ title: '⏱ TZ チャレンジ', back: 'c:' + id, sec: 90, items: it, again: () => chal(id), onDone: ok => { if (ok * 10 > (s.chal || 0)) s.chal = ok * 10; }, resNote: ok => ok * 10 + '点 (最高 ' + Math.max(ok * 10, s.chal || 0) + '点)' });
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
    setArea('jp'); const G = KOKUGO.C, s = S('kk'), it = []; let run = 0; const n = Math.min(20, num()), ks = shuffle(Object.keys(G));
    for (let i = 0; i < n; i++) { const m = G[ks[i % ks.length]](), f = ks[i % ks.length]; it.push({ q: m.q, opts: m.opts, svg: m.svg, exp: m.exp, diag: null, tag: '👀 うっかり チェック', cat: 'jp', re: () => { const x = G[f](); return { q: x.q, opts: x.opts, svg: x.svg, exp: x.exp, tag: '👀 うっかり チェック', cat: 'jp' }; }, onAns: ok => { run = ok ? run + 1 : 0; if (run > (s.kc || 0)) s.kc = run; } }); }
    quiz({ title: '👀 うっかり チェック', rv: 1, back: 'c:kk', items: it, again: careful, resNote: ok => '最高 ' + (s.kc || 0) + '問 連続。まちがえた ときは「問題文の どの ことばを 見のがしたか」を 声に 出して 言おう。' });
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
          s.done = true; s.ok = ok && !s.try && !s.warn; snd(ok ? 'correct' : 'wrong'); ev.target.style.display = 'none'; if (inp) inp.disabled = true;
          const it = { q: '「' + y.t + '」 ' + q.q, opts: [q.ex || q.o.slice(0, need).join(' / ')], tag: y.icon + ' 読解', cat: 'jp' }; A.tally(it, ok);
          el.querySelectorAll('.jk-opt').forEach(b => { b.disabled = true; const j = +b.dataset.j; if (j < need) b.classList.add('ok'); else if (s.sel.indexOf(j) >= 0) b.classList.add('ng'); });
          fb.innerHTML = '<div class="jk-fb ' + (ok ? 'ok' : 'ng') + '"><b>' + (ok ? '⭕ 正解!' : '❌ 正解は 「' + esc(it.opts[0]) + '」') + '</b>' + (msg ? '<p class="jk-dg">🔍 ' + msg + '</p>' : '') + (q.e ? '<p>💡 ' + esc(q.e) + '</p>' : '') + '</div>' + (ok ? '' : A.whyHtml()); if (!ok) A.bindWhy(fb, it); save();
          if (st.every(x => x.done)) { const n = st.filter(x => x.ok).length, p = Math.round(n / st.length * 100), o = S('kk'); o.rd = o.rd || {}; if (o.rd[y.id] == null || p > o.rd[y.id]) o.rd[y.id] = p; save(); $('jkYend').innerHTML = '<div class="jk-card jk-res"><div class="jk-big">' + (p === 100 ? '🏆' : p >= 60 ? '🎉' : '💪') + '</div><p><b>1回目で 正解 ' + n + ' / ' + st.length + '</b></p></div><button class="jk-primary" data-go="ky">ほかの 文章へ</button>'; A.bind($('jkYend')); }
        };
      });
    });
  }

  Object.assign(EXTRA, { c: home, cu: unit, cq: unitQ, cday: daily, cweak: weak, cdiag: diag, cres: diagRes, cchal: chal, why: why, kc: careful, ky: yList, ky1: yRead });
  Object.keys(C).forEach(id => { if (!UU(id).length) return; LIST['c:' + id] = 1; const n = all(id).length; SUBJ[C[id].subj].mine.push(['c:' + id, C[id].icon, C[id].name, id === 'ms' ? UU(id).length + '単元 · ' + n + 'の 型 · 数字が 毎回 変わる · まちがいの 理由も 分かる' : id === 'so' ? UU(id).length + '単元 · ' + n + '問 · 地理・歴史・公民 · 弱点 さがし' : 'うっかり チェック・読解 ' + KOKUGO.Y.length + '本・ことばの きまり ' + n + '問']); });
  LIST.ky = 1; if (typeof KOKUGO !== 'undefined') SUBJ.jp.note = '';
  Juken._c = { C: C, item: item, all: all, S: S, exErr: exErr };
})();
