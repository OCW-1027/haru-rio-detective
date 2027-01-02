/* engine/gate.js — 進化の 試験 (コラドンと なかまたち)。4教科 道場の 画面 (Juken.api) の 中で 動く。
 * 実が たまると 受けられる。1つの すがたに つき 受験票 (🎫 大問の ミッション) 1まい。落ちても 何も へらない: まちがえた 型を 直せば、すぐ もう一度 (数字は 新しい)。
 * 保存 State.v2.pet.cur: gt 合格した 試験 (2 こども・3 わかもの・4 おとな・5 旅立ち)、gp 受験票を 出した 試験、gx 直す 問題 [[コース, キー]] ・ State.v2.pet.exl [[時刻, 試験, 正解, 問題数, 合格]]
 */
(function () {
  const A = Juken.api, X = Juken._c, { show, head, quiz, go, snd, save, shuffle, setArea, EXTRA, $, esc } = A, NM = ['', '', 'こども', 'わかもの', 'おとな', '旅立ち'];
  // [算数, 理科, 国語, 社会, 算数の 大問, 理科の 大問, 合格の わりあい]
  const PLAN = { 2: { 2: [2, 2, 2, 2, 0, 0, .6], 3: [3, 3, 3, 3, 0, 0, .7], 4: [3, 3, 3, 3, 1, 1, .7], 5: [4, 4, 4, 4, 1, 1, .75] }, 3: { 2: [3, 3, 3, 3, 0, 0, .7], 3: [4, 4, 4, 4, 1, 1, .75], 4: [5, 5, 5, 5, 1, 1, .8], 5: [6, 6, 6, 6, 1, 1, .8] } };   // 4教科は いつも 同じ 数
  const pet = () => Coin.D().cur, tgt = p => Math.min(5, p.st + 1), plan = p => (PLAN[Coin.lvl()] || PLAN[2])[tgt(p)];
  function near(id, L, k) { const g = X.S(id).gmax; for (let i = g; i <= 6; i++) { const Z = L.filter(o => (o.u || o).g <= i); if (Z.length >= k) return Z; } return L; }
  // ちがう 単元から 1問ずつ。苦手な 型を 先に 入れる
  function take(id, n) {
    const L = Fresh.order('jc:' + id, near(id, X.all(id), n), q => q.k), R = X.S(id).rec, bad = o => { const r = R[o.k]; return r && r[3] > r[2]; }, us = {}, o = [], half = Math.ceil(n / 2);
    const add = (q, m) => { if (o.length < m && !us[q.u.id]) { us[q.u.id] = 1; o.push(q); } };
    L.filter(bad).forEach(q => add(q, half)); L.forEach(q => add(q, n)); L.forEach(q => { if (o.length < n && o.indexOf(q) < 0) o.push(q); });
    Fresh.mark('jc:' + id, o, q => q.k);
    return o.map(q => wrap(X.item(id, q), id, q.k));
  }
  let bad = [];
  function wrap(m, id, k) { const f = m.onAns; m.re = null; m.onAns = ok => { f(ok); if (!ok && !bad.some(b => b[0] === id && b[1] === k)) bad.push([id, k]); }; return m; }
  function dai(id) { const d = Fresh.pick('dm:' + id, near(id, X.DM(id), 1), x => x.id); return X.dmItems(id, d).map(m => wrap(m, id, 'dm:' + d.id)); }
  function make(p) { const P = plan(p); let o = []; ['nm', 'ns', 'nj', 'no'].forEach((id, i) => { if (P[i]) o = o.concat(take(id, P[i])); }); if (P[4]) o = o.concat(dai('nm')); if (P[5]) o = o.concat(dai('ns')); return o.concat(words(enN())); }
  // 英単語: ことばの 森・英検 道場で 出会った 単語から (20語 以上 出会って いる とき)
  const EN = { 2: 3, 3: 5 }, enN = () => { const s = ((State.v2 || {}).eiken || {}).srs || {}; return Object.keys(s).length >= 20 ? EN[Coin.lvl()] || 0 : 0; };
  function words(n) {
    if (!n || !Pack.ready('eiken')) return []; const S = State.v2.eiken.srs, A = Object.keys(S).map(k => { const i = k.indexOf(':'), l = k.slice(0, i), w = Eiken._wordList(l).find(x => x.en === k.slice(i + 1)); return w && { l: l, w: w }; }).filter(Boolean);
    return Fresh.take('gate:en', A, n, x => x.w.en).map((x, j) => { const w = x.w, f = j % 2 ? 'en' : 'ja', O = [w[f]]; shuffle(Eiken._wordList(x.l).filter(y => y.pos === w.pos)).forEach(y => { if (O.length < 4 && O.indexOf(y[f]) < 0 && y.ja !== w.ja && y.en !== w.en) O.push(y[f]); }); return { q: j % 2 ? '「' + w.ja + '」を 英語で 言うと?' : '「' + w.en + '」の 意味は?', opts: O, exp: w.en + ' = ' + w.ja, tag: '🔤 英単語', cat: 'english', onAns: ok => { Eiken._wordMark(x.l, w.en, ok); if (ok) Coin.word(); } }; });
  }
  const count = P => P[0] + P[1] + P[2] + P[3], art = (p, mood, z) => PetArt.draw({ sp: (p.kd !== 'mix' && PetArt.SP[p.kd]) || p.sp || PetArt.SP.kd, st: p.st, form: p.st === 4 ? p.form : '', eq: p.st >= 2 ? p.eq : {}, mood: mood }, z || 130);
  const toPet = () => Pack.need('pet', () => Pet.open());

  function gate() {
    const d = Coin.D(), p = pet(); setArea(''); bad = [];
    if (!p || !p.st) return show(head('📜 進化の 試験', '', 'home') + '<div class="jk-card jk-res"><p>まずは たまごを 育てよう。</p></div>');
    const g = tgt(p), nm = esc(p.nm), P = plan(p), need = p.st < 4 ? [1, 4, 11, 38][p.st] - p.n : 10 - (p.n - (p.adult || 38)), done = (p.gt || 0) >= g, paid = (p.gp || 0) >= g, tk = d.tk || 0, fix = (p.gx || []).length;
    let h = head('📜 ' + (g === 5 ? '旅立ちの 試験' : '進化の 試験 — ' + NM[g] + 'へ'), Coin.LV[Coin.lvl()][0] + ' コース', 'nk') + '<div class="jk-card jk-res"><div style="line-height:0">' + art(p, done ? 'happy' : 'open') + '</div>';
    if (Coin.lvl() === 1 || done) h += '<p><b>' + (done ? '合格 ずみ! ' : '「ふつう」コースでは 試験は ありません。') + '</b></p></div><button class="jk-primary" id="jkPet">' + nm + 'の ところへ</button>';
    else if (need > 0) h += '<p>「ちしきの 実」が あと <b>' + need + 'こ</b> たまると 受けられます。</p></div><button class="jk-primary" data-go="nk">🏔️ 難関中 チャレンジで 練習</button><button class="jk-secondary" id="jkPet">' + nm + 'の ところへ</button>';
    else {
      h += '<p>「見て いて! ぼくも がんばる!」</p></div><div class="jk-card"><div class="jk-ft">試験の 内容</div><table class="jk-tbl"><tr><td style="white-space:nowrap">問題</td><td>' + [['算数', P[0]], ['理科', P[1]], ['国語', P[2]], ['社会', P[3]]].filter(x => x[1]).map(x => x[0] + ' ' + x[1]).join('・') + (P[4] ? ' + 算数の 大問' : '') + (P[5] ? ' + 理科の 大問' : '') + (enN() ? ' + 英単語 ' + enN() : '') + '</td></tr><tr><td style="white-space:nowrap">合格</td><td><b>' + Math.round(P[6] * 100) + '%</b> 以上</td></tr><tr><td style="white-space:nowrap">時間</td><td>制限 なし。紙に 図や 式を 書いて よい</td></tr><tr><td style="white-space:nowrap">ひらめき</td><td>💡 ' + hint() + '回 (受験力の 合格力 10 ごとに 1回)</td></tr><tr><td style="white-space:nowrap">受験票</td><td>' + (paid ? 'この 試験の 分は もう 出した' : '🎫 1まい (いま ' + tk + 'まい)') + '</td></tr></table><p class="jk-note">落ちても、実も ' + nm + 'も そのまま。まちがえた 型を 直せば、すぐに もう一度 受けられます。</p></div>';
      if (fix) h += '<div class="jk-card jk-tip"><span>🔧</span><div><b>まず 直しを しよう (' + fix + '型)</b><p>前の 試験で まちがえた 型を、数字を かえて 練習します。終わると 試験を 受けられます。</p></div></div><button class="jk-primary" data-go="gfix">🔧 直しを 始める</button>';
      else if (!paid && tk < 1) h += '<div class="jk-card jk-tip"><span>🎫</span><div><b>受験票が ありません</b><p>毎日の「大問」の ミッションを やりとげると 1まい もらえます。</p></div></div><button class="jk-primary" data-go="dmq:nm.*">📚 大問に ちょうせん</button>';
      else h += '<button class="jk-primary" id="jkEx">📜 試験を 始める</button>';
      h += '<button class="jk-secondary" data-go="nk">🏔️ 先に 練習する</button>';
    }
    const E = (d.exl || []).slice(-6).reverse(); if (E.length) h += '<div class="jk-card"><div class="jk-ft">これまでの 試験</div><table class="jk-tbl">' + E.map(e => '<tr><td>' + new Date(e[0]).toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' }) + '</td><td>' + NM[e[1]] + '</td><td>' + e[2] + ' / ' + e[3] + '</td><td>' + (e[4] ? '🌸 合格' : '直し') + '</td></tr>').join('') + '</table></div>';
    show(h, () => { const a = $('jkPet'), b = $('jkEx'); if (a) a.onclick = () => { snd('click'); toPet(); }; if (b) b.onclick = () => { snd('chime'); if (!paid) { d.tk = tk - 1; p.gp = g; } save(); Pack.need('eiken', run); }; });
  }
  let last = null;
  function run() {
    const p = pet(), g = tgt(p), P = plan(p), it = make(p); bad = [];
    quiz({ hint: hint(), hintBy: p.nm, title: '📜 ' + (g === 5 ? '旅立ちの 試験' : NM[g] + 'への 試験'), back: 'gate', items: it, again: gate, onDone: (ok, n) => { const d = Coin.D(), q = pet(), pass = ok >= Math.ceil(n * P[6]); d.exl = (d.exl || []).concat([[Date.now(), g, ok, n, pass ? 1 : 0]]).slice(-40); if (q && q.id === p.id) { if (pass) { q.gt = g; q.gx = []; Coin.add(100); } else q.gx = bad.slice(0, 12); } last = { g: g, ok: ok, n: n, pass: pass, need: Math.ceil(n * P[6]), bad: bad.length }; save(); setTimeout(() => go('gres'), 0); } });
  }
  function result() {
    const p = pet(), L = last; if (!p || !L) return gate(); snd(L.pass ? 'resolved' : 'chime'); if (L.pass) try { if (typeof triggerConfetti === 'function') triggerConfetti(); } catch (e) {}
    show(head('📜 試験の 結果', '', 'gate') + '<div class="jk-card jk-res"><div class="jk-big">' + (L.pass ? '🌸' : '💪') + '</div><p class="jk-score"><b>' + L.ok + '</b> / ' + L.n + '問</p><p>合格は ' + L.need + '問 以上</p><div style="line-height:0">' + art(p, L.pass ? 'happy' : 'ok', 150) + '</div><p><b>' + (L.pass ? '合格! おめでとう!' : 'あと ' + (L.need - L.ok) + '問!') + '</b></p><p class="jk-note">' + (L.pass ? 'コイン +100。' + esc(p.nm) + 'が 待って いるよ。' : '「だいじょうぶ、いっしょに 直そう!」<br>まちがえた 型は ' + L.bad + 'つ。直すと もう一度 受けられます。') + '</p></div>' + (L.pass ? '<button class="jk-primary" id="jkPet">✨ ' + (L.g === 5 ? '旅立ちへ' : '進化を 見に 行く') + '</button>' : '<button class="jk-primary" data-go="gfix">🔧 直しを 始める</button><button class="jk-secondary" data-go="nk">あとで</button>'), () => { const a = $('jkPet'); if (a) a.onclick = () => { snd('click'); toPet(); }; });
  }
  // 直し: まちがえた 型を、数字を かえて もう一度。まちがえると 同じ 型が また 出る
  function fix() {
    const p = pet(), G = (p && p.gx) || []; if (!G.length) return gate(); let it = [];
    G.forEach(x => { const id = x[0], k = x[1]; if (k.slice(0, 3) === 'dm:') { const m = X.DM(id).find(z => z.id === k.slice(3)); if (m) it = it.concat(X.dmItems(id, m)); } else { const o = X.all(id).find(z => z.k === k); if (o) it.push(X.item(id, o)); } });
    if (!it.length) { p.gx = []; save(); return gate(); }
    quiz({ title: '🔧 試験の 直し', back: 'gate', items: it, again: gate, onDone: () => { const q = pet(); if (q) q.gx = []; save(); setTimeout(gate2, 0); } });
  }
  const hint = () => Math.min(5, Math.floor(Power.total() / 10));   // ひらめき: 合格力 10 ごとに 1回 (さいだい 5)
  function gate2() { go('gate'); }
  EXTRA.gate = gate; EXTRA.gres = result; EXTRA.gfix = fix;
  Juken._g = { make: make, PLAN: PLAN, count: count, take: take, dai: dai, words: words, art: art, toPet: toPet, hint: hint, bad: () => bad, clr: () => { bad = []; } };
})();
