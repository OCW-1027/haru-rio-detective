/* engine/school.js — 志望校の 入学試験 と 分野べつの 練習 (4教科 道場の 画面 Juken.api の 中で 動く)
 * 画面: pf:分野 (受験力の 分野だけを 集めた 10問 + 大問) / bal:教科 (今日の 10問) / sx:学校 (試験) / sres (結果) / sfix:学校 (直し)。学校の きまりは engine/power.js の SC、問題の 取り方は engine/gate.js と 同じ。
 */
(function () {
  const A = Juken.api, X = Juken._c, G = Juken._g, { show, head, quiz, go, snd, save, shuffle, setArea, EXTRA, $, esc, mixq, D } = A, W = Power, pet = () => Coin.D().cur, AR = { math: 'math', sci: 'science', jp: 'jp', soc: 'soc' };
  const CO = { math: ['ms', 'nm'], sci: ['jk', 'ns'], jp: ['kk', 'nj'], soc: ['so', 'no'] };

  // ───── 分野べつ: ふつうの 問題 + 難関中の 問題 + 大問 ─────
  function field(f) {
    const F = W.F[f]; if (!F || F[0] === 'eng') return go('home'); if (f === 'yomi') return yomi(); setArea(AR[F[0]]);
    const [a, b] = CO[F[0]], hard = Coin.lvl() > 1; let it = part(f, 10, hard ? 4 : 0);
    const M = ['math', 'sci'].indexOf(F[0]) >= 0 ? X.DM(hard ? b : a).filter(d => d.f === f) : []; if (M.length) { const id = hard ? b : a, d = Fresh.pick('dm:' + id, M, x => x.id); it = it.concat(X.dmItems(id, d)); }
    const v0 = W.lv(f); quiz({ title: F[1] + ' ' + F[2], back: W.F[f] && pet() ? 'pw' : 'home', items: it, again: () => field(f), resNote: () => '「' + F[2] + '」の 力 ' + v0 + ' → <b>' + W.lv(f) + '</b>' });
  }
  // 1つの 分野から n問 (うち 難関中 nb問)
  function part(f, n, nb) {
    if (f === 'yomi') return X.kcItems(n); const F = W.F[f], [a, b] = CO[F[0]], rng = id => { const g = X.S(id).gmax; for (let i = g; i <= 6; i++) { const L = X.all(id, u => u.f === f && u.g <= i); if (L.length) return L; } return X.all(id, u => u.f === f); };
    const get = (id, n) => { const L = rng(id); return L.length && n > 0 ? mixq('jc:' + id, L, X.S(id).rec, Math.min(n, X.C[id].gen ? n : L.length)).map(o => X.item(id, o)) : []; };
    let it = []; if (F[0] === 'sci') { const R = Juken._items().r4, g = D().r4.gmax || 4, L = []; R.U.forEach(u => { if (u.f === f && (u.g || 4) <= g) u.q.forEach((q, i) => L.push({ u: u, i: i, k: u.id + ':' + i })); }); it = A.r4Items(mixq('jk:r4', L, D().r4.rec, Math.min(L.length, Math.ceil((n - nb) / 2)))); }
    it = it.concat(get(a, n - nb - it.length)); it = it.concat(get(b, nb)); if (it.length < n) it = it.concat(get(a, n - it.length)); if (it.length < n) it = it.concat(get(b, n - it.length)); return shuffle(it);
  }
  // ───── 今日の 10問: 1つの 教科の すべての 分野から 同じ 数ずつ (毎日の ミッション)。難関コースは 半分 以上、最難関コースは 全部が 難関中の 問題 ─────
  function bal(sj) {
    if (!CO[sj]) return go('home'); setArea(AR[sj]); const K = shuffle(W.fOf(sj)), m = Coin.day().m.find(x => x[0] === sj || x[0] === 'h' + sj), n = Math.max(5, Math.min(16, m && !m[3] ? m[1] - m[2] : 10)), hard = Coin.lvl() > 1, low = K.slice().sort((a, b) => W.lv(a) - W.lv(b)), c = {};
    K.forEach(f => { c[f] = Math.floor(n / K.length); }); for (let i = 0; i < n % K.length; i++) c[low[i]]++;   // あまりは 低い 分野へ
    let it = []; K.forEach(f => { if (c[f]) it = it.concat(part(f, c[f], Coin.lvl() === 3 ? c[f] : hard ? Math.ceil(c[f] / 2) : 0)); });
    const cnt = q => { if (q.nk) return q; const f = q.onAns, r = q.re; q.onAns = ok => { if (f) f(ok); if (ok) Coin.subj(sj); }; if (r) q.re = () => cnt(r()); return q; }; it = shuffle(it.map(cnt));
    quiz({ title: W.SB[sj][2] + ' ' + W.SB[sj][0] + ' 今日の ' + it.length + '問', back: 'home', items: it, again: () => bal(sj), resNote: () => { const x = Coin.day().m.find(z => z[0] === sj || z[0] === 'h' + sj); return !x ? '' : x[3] ? '🎯 ' + W.SB[sj][0] + 'の ミッション クリア!' : '🎯 ミッションまで あと ' + (x[1] - x[2]) + '問 正解'; } });
  }
  function yomi() {
    setArea('jp'); show(head('🔍 読解・注意力', '受験力を のばす', 'pw') + '<button class="jk-big" style="--c:#c0504a" data-go="kc"><span class="jk-bi">👀</span><span><b>うっかり チェック</b><small>問題文の 条件を 1つも 見のがさない 練習</small></span></button><button class="jk-big" style="--c:#8a4a7a" data-go="ky"><span class="jk-bi">📜</span><span><b>読解 (物語・説明文)</b><small>文章を 読んで 答える。1問が 2倍の 力に なる</small></span></button><button class="jk-big" style="--c:#4a6a8a" id="jkNd"><span class="jk-bi">🗞️</span><span><b>ニュース探偵</b><small>グラフの わな・事実と 意見を 見分ける</small></span></button>', () => { $('jkNd').onclick = () => { snd('click'); NewsDetective.open(); }; });
  }
  const toPow = v => Pack.need('pet', () => Pet.open(v || 'pow'));
  EXTRA.pw = () => toPow('pow'); EXTRA.sch = id => toPow('sc1:' + id);

  // ───── 入学試験 ─────
  function words(n) {
    const S = ((State.v2 || {}).eiken || {}), L = S.srs ? G.words(n) : [], lv = S.lv === 'p1' ? 'p1' : 'g2', seen = {}; L.forEach(x => { seen[x.exp] = 1; });
    if (L.length < n) Fresh.take('sch:en', Eiken._wordList(lv), n - L.length, w => w.en).forEach(w => { if (seen[w.en + ' = ' + w.ja]) return; const O = [w.ja]; shuffle(Eiken._wordList(lv).filter(y => y.pos === w.pos)).forEach(y => { if (O.length < 4 && O.indexOf(y.ja) < 0 && y.en !== w.en) O.push(y.ja); }); L.push({ q: '「' + w.en + '」の 意味は?', opts: O, exp: w.en + ' = ' + w.ja, tag: '🔤 英単語', cat: 'english', onAns: ok => { Eiken._wordMark(lv, w.en, ok); if (ok) Coin.word(); } }); });
    L.forEach(x => { x.fd = 'voc'; }); return L;
  }
  function make(id) { const s = W.SC[id], P = s.plan; let o = []; s.set.forEach((c, i) => { if (P[i]) o = o.concat(G.take(c, P[i])); }); if (P[4]) o = o.concat(G.dai(s.set[0])); if (P[5]) o = o.concat(G.dai(s.set[1])); return P[6] ? o.concat(words(P[6])) : o; }
  let last = null;
  function exam(id) {
    const s = W.SC[id], p = pet(); if (!s || !p || p.st < 2) return toPow('sch'); if ((p.scs || {})[id] || !W.ready(id)) return toPow('sc1:' + id); if (((p.sx || {})[id] || []).length) return fix(id);
    Pack.need('eiken', () => {
      G.clr(); const it = make(id);
      quiz({ title: s.ic + ' ' + s.n + ' 入学試験', back: 'sch:' + id, items: it, hint: G.hint(), hintBy: p.nm, again: () => exam(id), onDone: (ok, n) => {
        const d = Coin.D(), q = pet(), nd = Math.ceil(n * s.pass), pass = ok >= nd; d.scl = (d.scl || []).concat([[Date.now(), id, ok, n, pass ? 1 : 0]]).slice(-30);
        if (q && q.id === p.id) { q.sx = q.sx || {}; if (pass) { q.scs = q.scs || {}; q.scs[id] = Study.today(); q.sc = id; q.scN = id; q.sx[id] = []; d.scs = d.scs || {}; d.scs[id] = (d.scs[id] || 0) + 1; d.item = d.item || {}; d.item.scap = 1; d.item['sb_' + id] = 1; q.eq = q.eq || {}; q.eq.neck = 'sb_' + id; Coin.add(s.coin, true); } else q.sx[id] = G.bad().slice(0, 12); }
        last = { id: id, ok: ok, n: n, nd: nd, pass: pass, bad: G.bad().length }; save(); setTimeout(() => go('sres'), 0);
      } });
    });
  }
  function result() {
    const L = last, p = pet(); if (!L || !p) return toPow('sch'); const s = W.SC[L.id]; snd(L.pass ? 'resolved' : 'chime'); if (L.pass) try { if (typeof triggerConfetti === 'function') triggerConfetti(); } catch (e) {}
    show(head(s.ic + ' 合格発表', s.n, 'sch:' + L.id) + '<div class="jk-card jk-res"><div class="jk-big">' + (L.pass ? '🌸' : '💪') + '</div><p class="jk-score"><b>' + L.ok + '</b> / ' + L.n + '問</p><p>合格は ' + L.nd + '問 以上</p><div style="line-height:0">' + G.art(p, L.pass ? 'happy' : 'ok', 150) + '</div><p><b>' + (L.pass ? '合格! おめでとう!' : 'あと ' + (L.nd - L.ok) + '問!') + '</b></p>' + (L.pass ? '' : '<p class="jk-note">「だいじょうぶ、いっしょに 直そう!」<br>' + (L.bad ? 'まちがえた 型は ' + L.bad + 'つ。直すと もう一度 受けられます。' : 'すぐに もう一度 受けられます。') + '</p>') + '</div>' + (L.pass ? '<button class="jk-primary" id="jkPet">🏫 入学式へ</button>' : L.bad ? '<button class="jk-primary" data-go="sfix:' + L.id + '">🔧 直しを 始める</button><button class="jk-secondary" data-go="sch:' + L.id + '">あとで</button>' : '<button class="jk-primary" data-go="sx:' + L.id + '">もう一度</button>'), () => { const a = $('jkPet'); if (a) a.onclick = () => { snd('click'); toPow('home'); }; });
  }
  function fix(id) {
    const p = pet(), L = ((p && p.sx) || {})[id] || []; let it = []; if (!L.length) return toPow('sc1:' + id);
    L.forEach(x => { const c = x[0], k = x[1]; if (k.slice(0, 3) === 'dm:') { const m = X.DM(c).find(z => z.id === k.slice(3)); if (m) it = it.concat(X.dmItems(c, m)); } else { const o = X.all(c).find(z => z.k === k); if (o) it.push(X.item(c, o)); } });
    const end = () => { const q = pet(); if (q && q.sx) q.sx[id] = []; save(); }; if (!it.length) { end(); return toPow('sc1:' + id); }
    quiz({ title: '🔧 ' + W.SC[id].n + 'の 直し', back: 'sch:' + id, items: it, again: () => toPow('sc1:' + id), onDone: () => { end(); setTimeout(() => toPow('sc1:' + id), 0); } });
  }
  EXTRA.pf = field; EXTRA.bal = bal; EXTRA.sx = exam; EXTRA.sres = result; EXTRA.sfix = fix;
  Juken._s = { make: make, field: field, part: part, last: () => last };
})();
