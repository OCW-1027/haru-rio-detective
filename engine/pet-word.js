/* engine/pet-word.js — ことばの 森: コラドンたちに 英語を 教えて、英単語を たくさん 覚える (engine/pet.js から よばれる)
 * やり方の もと: ① 日を あけて 思い出す (英検 道場と 同じ 記録 State.v2.eiken.srs) ② えらぶ だけで なく つづりを 自分で 出す ③ 先生に なって 教える ④ 文の 中で 見る ⑤ 1回 3〜4分を 1日 3回
 * 1回 = 新しい 5語 (カード → 4択 → 少し あとに つづりか 文の 穴うめ) + 復習 7語 + 先生タイム 3問。まちがえた 単語は 少し あとに もう一度
 * 保存 State.v2.pet.wd = { r: { d, n 回数, w 正解した 数 }, t 前に やった 時刻, l: 最近 教えた ことば ['級:単語'], tc 教えた 回数, h: { 日: 正解した 数 }, s1・s2: もらった ごほうびの 段, best }
 */
const PetWord = function (X) {
  const { C, D, cur, save, snd, say, view, over, home, top, art, love, clamp, shuffle, rnd, esc, page, foodOf, sprite } = X;
  const $ = id => document.getElementById(id), today = () => Study.today(), POS = { v: '動詞', n: '名詞', a: '形容詞・副詞', i: '熟語' }, LVN = { g2: '2級', p1: '準1級' }, GOAL = 3;
  const SEEN = [[50, 'ことばの たね'], [100, 'ことばの め'], [200, 'ことばの なえ'], [350, 'ことばの わか木'], [500, 'ことばの 木'], [750, 'ことばの 大きな 木'], [1000, 'ことばの 森'], [1322, '2級の 森の ぬし'], [1700, 'ことばの たんけん家'], [2433, '英単語 マスター']], MAST = [10, 30, 60, 100, 200, 300, 500, 700, 1000, 1322, 1800, 2433];
  function W() { const d = D(), w = d.wd || (d.wd = {}); if (!w.r || w.r.d !== today()) w.r = { d: today(), n: 0, w: 0 }; w.l = w.l || []; w.h = w.h || {}; w.tc = w.tc || 0; w.s1 = w.s1 || 0; w.s2 = w.s2 || 0; w.t = w.t || 0; return w; }
  const E = () => { if (!State.v2) State.v2 = {}; return State.v2.eiken || (State.v2.eiken = {}); }, lv = () => (E().lv === 'p1' ? 'p1' : 'g2');
  const need = f => Pack.need('eiken', f);
  const total = () => { const s = E().srs || {}; let a = 0, b = 0; for (const k in s) { a++; if (s[k][0] >= 4) b++; } return { seen: a, mas: b }; };
  // 声: 先に 作った 音声が あれば それ、なければ ブラウザの 声
  function voice(t, slow) {
    try {
      const tts = () => { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = slow ? .7 : .9; speechSynthesis.speak(u); };
      if (typeof VoicePack === 'undefined' || !VoicePack.play(t, 'N', slow ? .75 : 1, null, tts)) tts();
    } catch (e) {}
  }
  const hush = () => { try { VoicePack.stop(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} };

  // ───── 例文: 英検 大問1 の 文から さがす ─────
  let EX = null;
  function exOf(en) {
    if (!EX) { EX = new Map(); [typeof EIKEN_G2_PART1 !== 'undefined' ? EIKEN_G2_PART1 : [], typeof EIKEN_P1_PART1 !== 'undefined' ? EIKEN_P1_PART1 : []].forEach(S => S.forEach(q => { const a = q.options[q.answer].toLowerCase(); if (!EX.has(a)) EX.set(a, q); })); }
    const e = en.toLowerCase(), z = e.slice(-1), k = [e, e + 's', e + 'es', e + 'd', e + 'ed', e + 'ing', e.replace(/e$/, 'ing'), e.replace(/y$/, 'ies'), e.replace(/y$/, 'ied'), e + z + 'ed', e + z + 'ing'].find(x => EX.has(x));
    return k ? EX.get(k) : null;
  }
  const full = q => q.q.replace('( )', q.options[q.answer]);
  const exHtml = (en) => { const q = exOf(en); return q ? '<div class="pw-ex"><button data-v="' + esc(full(q)) + '" aria-label="例文を 聞く">🔊</button><p class="no-furi">' + esc(q.q).replace('( )', '<b>' + esc(q.options[q.answer]) + '</b>') + '</p><small>' + esc(q.ja) + '</small></div>' : ''; };
  const bindV = r => r.querySelectorAll('[data-v]').forEach(b => b.onclick = e => { e.stopPropagation(); voice(b.dataset.v); });
  const dots = b => '<i class="pw-dots">' + [0, 1, 2, 3].map(k => (k < b ? '●' : '○')).join('') + '</i>';
  const box = w => ((E().srs || {})[w.lv + ':' + w.en] || [0])[0];

  // ───── ことばの 木: 覚えた 数だけ 葉が ふえる ─────
  function tree() {
    const t = total(), n = Math.min(110, Math.ceil(t.seen / 10)), m = Math.min(24, Math.floor(t.mas / 25)), k = .45 + Math.min(1, t.seen / 700) * .55; let g = '';
    for (let i = 0; i < n; i++) { const a = i * 2.39996, r = Math.sqrt((i + .5) / Math.max(12, n)) * 88; g += '<ellipse cx="' + (160 + Math.cos(a) * r * 1.25).toFixed(1) + '" cy="' + (92 + Math.sin(a) * r * .82).toFixed(1) + '" rx="13" ry="9" transform="rotate(' + (i * 47 % 180) + ' ' + (160 + Math.cos(a) * r * 1.25).toFixed(1) + ' ' + (92 + Math.sin(a) * r * .82).toFixed(1) + ')" fill="' + ['#6fb75f', '#8ac96f', '#5aa552', '#a3d67e'][i % 4] + '"/>'; }
    for (let i = 0; i < m; i++) { const a = i * 2.39996 + 1, r = Math.sqrt((i + .5) / 24) * 80; g += '<circle cx="' + (160 + Math.cos(a) * r * 1.2).toFixed(1) + '" cy="' + (94 + Math.sin(a) * r * .8).toFixed(1) + '" r="7.5" fill="' + ['#e0483a', '#f0a030', '#8a5ac0'][i % 3] + '" stroke="#fff" stroke-width="1.5"/>'; }
    return '<svg class="pw-tree" viewBox="0 0 320 220" role="img" aria-label="ことばの 木"><rect width="320" height="220" rx="18" fill="#dff1fb"/><path d="M0 186Q80 172 160 184T320 182V202Q320 220 302 220H18Q0 220 0 202Z" fill="#a9d389"/><g transform="translate(' + (160 - 160 * k).toFixed(1) + ' ' + (190 - 190 * k).toFixed(1) + ') scale(' + k.toFixed(2) + ')"><path d="M150 192Q156 140 148 96M160 192Q160 130 160 70M168 192Q166 140 176 100M158 140Q130 122 108 104M162 130Q190 116 214 100" fill="none" stroke="#8a5f3a" stroke-width="11" stroke-linecap="round"/>' + g + '</g></svg>';
  }
  function hist() {
    const w = W(), L = []; for (let i = 6; i >= 0; i--) { const t = new Date(Date.now() - i * 864e5); L.push([['日', '月', '火', '水', '木', '金', '土'][t.getDay()], w.h[today0(t)] || 0]); } const mx = Math.max(30, ...L.map(x => x[1]));
    return '<div class="pw-hist">' + L.map((x, i) => '<div class="' + (i === 6 ? 'on' : '') + '"><b>' + (x[1] || '') + '</b><i style="height:' + Math.max(3, Math.round(x[1] / mx * 62)) + 'px"></i><span>' + x[0] + '</span></div>').join('') + '</div>';
  }
  const today0 = t => Study.today(t);
  const rank = n => { let r = 'ことばの ひろば'; SEEN.forEach(s => { if (n >= s[0]) r = s[1]; }); return r; };

  function word() { need(word1); }
  function word1() {
    hush(); const w = W(), t = total(), p = cur(), L = lv(), vs = Eiken._vocabStats(L), nx = SEEN.find(s => s[0] > t.seen), left = Math.max(0, GOAL - w.r.n);
    if (!p) return home();
    view(top('🌳 ことばの 森') + '<div class="pw-hero">' + tree() + '<div class="pw-pet">' + art(p, { mood: 'open' }, 96) + '</div><div class="pw-rank"><b>' + rank(t.seen) + '</b><small>' + (nx ? 'あと ' + (nx[0] - t.seen) + '語で「' + nx[1] + '」' : '全部 制覇!') + '</small></div></div>' +
      '<div class="pw-num"><span><b>' + t.seen + '</b>出会った ことば</span><span><b>' + t.mas + '</b>覚えた ことば</span><span><b>' + w.tc + '</b>教えた 回数</span></div>' +
      '<div class="pt-card pw-today"><div class="pt-h">きょうの ことば <small>1回 3〜4分</small></div><div class="pw-stamps">' + [0, 1, 2].map(i => '<span class="' + (w.r.n > i ? 'on' : '') + '">' + (w.r.n > i ? '🍇' : i + 1) + '</span>').join('') + (w.r.n > GOAL ? '<em>+' + (w.r.n - GOAL) + '</em>' : '') + '</div><p>' + (left ? '朝・夕方・夜 のように <b>時間を あけて</b> 3回 やると、いちばん よく 覚えられるよ。' : '🎉 きょうの 3回 たっせい! もっと やっても いいよ。') + '</p>' +
      '<div class="jk-seg">' + ['g2', 'p1'].map(k => '<button data-lv="' + k + '" class="' + (k === L ? 'on' : '') + '">' + LVN[k] + '</button>').join('') + '</div><p class="pw-due">🔁 復習 <b>' + vs.due + '</b>語 ・ 🆕 まだの 単語 <b>' + vs.fresh + '</b>語</p><button class="pt-btn big" id="pwGo">' + esc(p.nm) + 'に 教える</button></div>' +
      '<div class="jk-list"><button class="jk-row" id="pwBal"><span>🎈</span><span><b>ことば バルーン</b><small>60秒で 何語 わかる? 習った 単語の スピード 復習</small><em>🏆 ' + (w.best || 0) + '</em></span><i>›</i></button><button class="jk-row" id="pwLs"><span>📒</span><span><b>教えた ことば</b><small>さいきんの 単語を 聞き直す</small></span><i>›</i></button></div>' +
      '<div class="pt-card"><div class="pt-h">この 1週間 <small>正解した 単語の 数</small></div>' + hist() + '</div><div class="pt-card"><div class="pt-h">ごほうび</div><p>1回ごとに 食べ物 1つと コイン +15 (1日 3回まで)。前から 2時間 あけると さらに +10。</p><p>「覚えた ことば」が ' + (MAST.find(m => m > t.mas) || 'ぜんぶ') + '語に なると コイン +100 と 🎫 受験票。</p></div>', r => {
      $('pwGo').onclick = () => { snd('click'); start(); }; $('pwBal').onclick = () => { snd('click'); balloon(); }; $('pwLs').onclick = () => { snd('click'); list(); };
      r.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { snd('click'); Eiken._setLv(b.dataset.lv); const y = page().scrollTop; word1(); page().scrollTop = y; });
    });
  }
  const find = k => { const i = k.indexOf(':'), l = k.slice(0, i), e = k.slice(i + 1), w = Eiken._wordList(l).find(x => x.en === e); return w ? Object.assign({ lv: l }, w) : null; };
  function list() {
    const L = W().l.slice().reverse().map(find).filter(Boolean);
    view(top('📒 教えた ことば', 'word') + (L.length ? '<p class="pt-note">タッチすると 声が 聞ける。●が 4つで「覚えた」。</p><div class="pw-list">' + L.map(w => '<button data-v="' + esc(w.en) + '"><b class="no-furi">' + esc(w.en) + '</b><span>' + esc(w.ja) + '</span>' + dots(box(w)) + '</button>').join('') + '</div>' : '<div class="pt-empty"><span>📒</span><p>まだ ないよ。まずは 1回 教えて みよう。</p></div>'), bindV);
  }

  // ───── 1回分 ─────
  let R = null;
  function start() {
    const L = lv(), P = Eiken._wordPick(L), mk = w => Object.assign({ lv: L }, w); R = { nw: P.nw.map(mk), q: [], i: 0, ok: 0, ng: [], all: [], t0: Date.now(), up: 0 };
    const rv = P.rv.map(mk); R.all = R.nw.concat(rv);
    // 新しい 単語は 2回: はじめは 意味、少し あとに 自分で 出す
    R.q = shuffle(R.nw.map(w => ({ w: w, k: 'en' })).concat(rv.map(w => ({ w: w, k: kind(w) })))).concat(shuffle(R.nw.map(w => ({ w: w, k: exOf(w.en) && rnd(2) ? 'ex' : 'sp' }))));
    if (!R.q.length) return word1();
    if (R.nw.length) learn(0); else ask();
  }
  function kind(w) { const b = box(w), K = b <= 1 ? ['en', 'ear', 'ja'] : ['ear', 'ja', 'sp', 'sp']; if (exOf(w.en)) K.push('ex', 'ex'); return K[rnd(K.length)]; }
  const bar = () => '<div class="pw-bar"><i style="width:' + Math.round(R.i / R.q.length * 100) + '%"></i></div>';
  function learn(i) {
    if (i >= R.nw.length) return ask();
    const w = R.nw[i], p = cur();
    view(top('🆕 新しい ことば ' + (i + 1) + '/' + R.nw.length, 'word') + '<div class="pw-card"><small>' + POS[w.pos] + '</small><h2 class="no-furi">' + esc(w.en) + '</h2><button class="pw-say" data-v="' + esc(w.en) + '" aria-label="もう一度 聞く">🔊</button><p class="pw-ja">' + esc(w.ja) + '</p>' + exHtml(w.en) + '</div><div class="pw-row"><div class="pw-mini">' + art(p, { mood: 'wow' }, 84) + '</div><p>声に 出して <b>3回</b> 言って みよう!<br>言えたら、つぎへ。</p></div><button class="pt-btn big" id="pwN">言えた! →</button>', r => { bindV(r); $('pwN').onclick = () => { snd('click'); learn(i + 1); }; voice(w.en); });
  }
  const pool = w => { const A = Eiken._wordList(w.lv).filter(x => x.en !== w.en && x.ja !== w.ja), B = A.filter(x => x.pos === w.pos); return shuffle(B.length >= 3 ? B : A); };
  // つづりの タイル: 熟語は 単語ごと、長い 単語は 2〜3文字ずつ
  function tiles(en) {
    if (/ /.test(en)) return en.split(' ').map((x, i) => (i ? ' ' : '') + x);
    if (en.length <= 9) return en.split(''); const o = [], n = Math.ceil(en.length / 7); for (let i = 0; i < en.length; i += n) o.push(en.slice(i, i + n)); return o;
  }
  function ask() {
    if (R.i >= R.q.length) return teach();
    const it = R.q[R.i], w = it.w, k = it.k, H = { en: '意味は どれ?', ear: '聞こえた ことばの 意味は?', ja: '英語で 言うと?', ex: '文に 入るのは?', sp: 'つづりを ならべよう' };
    let h = top('ことば ' + (R.i + 1) + '/' + R.q.length, 'word') + bar() + '<div class="pw-card q"><small>' + H[k] + '</small>', opts = null;
    if (k === 'en') h += '<h2 class="no-furi">' + esc(w.en) + '</h2><button class="pw-say" data-v="' + esc(w.en) + '" aria-label="聞く">🔊</button>';
    if (k === 'ear') h += '<button class="pw-say xl" data-v="' + esc(w.en) + '" aria-label="もう一度 聞く">🎧</button>';
    if (k === 'ja' || k === 'sp') h += '<p class="pw-ja">' + esc(w.ja) + '</p>';
    if (k === 'ex') { const q = exOf(w.en); h += '<p class="pw-sen no-furi">' + esc(q.q).replace('( )', '<u>　　　</u>') + '</p><p class="pw-jas">' + esc(q.ja) + '</p>'; opts = shuffle(q.options.map((o, i) => [o, i === q.answer])); }
    h += '</div>';
    if (k === 'sp') { h += '<div class="pw-ans no-furi" id="pwAns"></div><div class="pw-tiles no-furi" id="pwTl"></div><div class="pw-tool"><button id="pwBk">⌫ 1つ もどす</button><button id="pwHt">💡 ヒント</button></div>'; }
    else { if (!opts) { const f = k === 'ja' ? 'en' : 'ja', O = [], S = new Set([w[f]]); pool(w).forEach(x => { if (O.length < 3 && !S.has(x[f])) { S.add(x[f]); O.push(x); } }); opts = shuffle([[w[f], true]].concat(O.map(x => [x[f], false]))); } h += '<div class="jk-opts' + (k === 'ja' || k === 'ex' ? ' no-furi' : '') + '">' + opts.map((o, i) => '<button class="jk-opt" data-i="' + i + '">' + esc(o[0]) + '</button>').join('') + '</div>'; }
    h += '<div id="pwFb"></div>';
    view(h, r => {
      bindV(r); if (k === 'en' || k === 'ear') voice(w.en); let done = false;
      const fin = ok => { if (done) return; done = true; answer(it, ok); };
      if (k === 'sp') spell(w, fin); else r.querySelectorAll('.jk-opt').forEach(b => b.onclick = () => { if (done) return; const ok = opts[+b.dataset.i][1]; r.querySelectorAll('.jk-opt').forEach((x, i) => { x.disabled = true; if (opts[i][1]) x.classList.add('ok'); }); if (!ok) b.classList.add('ng'); fin(ok); });
    });
  }
  function spell(w, fin) {
    const T = tiles(w.en); let S = shuffle(T.map((x, i) => [x, i])); if (T.length > 2) for (let i = 0; i < 9 && S.map(x => x[0]).join('') === w.en; i++) S = shuffle(S); let A = [], hint = 0, miss = 0;
    const draw = () => { const s = A.map(i => S[i][0]).join(''); $('pwAns').innerHTML = s ? esc(s) : '<i>ここに ならぶよ</i>'; $('pwTl').innerHTML = S.map((x, i) => '<button data-t="' + i + '"' + (A.indexOf(i) >= 0 ? ' disabled' : '') + '>' + esc(x[0].trim()) + '</button>').join(''); $('pwTl').querySelectorAll('button').forEach(b => b.onclick = () => add(+b.dataset.t)); return s; };
    const lock = c => { $('pwAns').classList.add(c); document.querySelectorAll('.pw-tool button, #pwTl button').forEach(b => { b.disabled = true; }); };
    const add = i => {
      if (A.indexOf(i) >= 0) return; snd('select'); A.push(i); const s = draw(); if (A.length < S.length) return;
      if (s === w.en) { lock('ok'); return fin(hint < 2 && !miss); }
      miss++; snd('wrong'); $('pwAns').classList.add('ng'); if (miss >= 2) { lock('ng'); return fin(false); }
      setTimeout(() => { const e = $('pwAns'); if (!e) return; e.classList.remove('ng'); let k = 0; while (k < A.length && w.en.indexOf(A.slice(0, k + 1).map(j => S[j][0]).join('')) === 0) k++; A = A.slice(0, k); draw(); }, 650);   // 合って いる ところまで のこす
    };
    $('pwBk').onclick = () => { snd('click'); A.pop(); draw(); };
    $('pwHt').onclick = () => { snd('click'); hint++; voice(w.en, true); let k = 0; while (k < A.length && w.en.indexOf(A.slice(0, k + 1).map(j => S[j][0]).join('')) === 0) k++; A = A.slice(0, k); const s = A.map(j => S[j][0]).join(''), n = S.findIndex((x, j) => A.indexOf(j) < 0 && w.en.indexOf(s + x[0]) === 0); if (n >= 0) add(n); };
    draw();
  }
  function count(ok) { const w = W(); if (ok) { w.r.w++; w.h[today()] = (w.h[today()] || 0) + 1; const K = Object.keys(w.h).sort(); while (K.length > 60) delete w.h[K.shift()]; C.word(); } try { Study.log('eiken', ok, 'vocab'); } catch (e) {} }
  function answer(it, ok) {
    const w = it.w, b0 = box(w); snd(ok ? 'correct' : 'wrong'); Eiken._wordMark(w.lv, w.en, ok); count(ok); if (ok) R.ok++; if (box(w) > b0) R.up++;
    if (!ok) { if (!R.ng.some(x => x.en === w.en)) R.ng.push(w); const n = R.q.filter(x => x.w === w && x.re).length; if (n < 2) R.q.splice(Math.min(R.q.length, R.i + 4 + rnd(2)), 0, { w: w, k: n ? 'en' : rnd(2) ? 'en' : 'ja', re: 1 }); }
    save(); const p = cur();
    $('pwFb').innerHTML = '<div class="pw-fb ' + (ok ? 'ok' : 'ng') + '"><div class="pw-mini">' + art(p, { mood: ok ? 'happy' : 'ok' }, 72) + '</div><div><b>' + (ok ? ['すごい!', 'そのとおり!', 'かっこいい!', 'ばっちり!'][rnd(4)] : 'いっしょに 覚えよう') + '</b><p><button class="pw-s2" data-v="' + esc(w.en) + '" aria-label="聞く">🔊</button><b class="no-furi">' + esc(w.en) + '</b> = ' + esc(w.ja) + '</p></div></div>' + (it.k === 'ex' ? '' : exHtml(w.en)) + '<button class="pt-btn big" id="pwN">つぎへ →</button>';
    bindV($('pwFb')); if (it.k !== 'en' && it.k !== 'ear') voice(w.en);
    $('pwN').onclick = () => { snd('click'); R.i++; ask(); }; $('pwN').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  // ───── 先生タイム: なかまの 答えが 合って いるか 見て あげる ─────
  function teach() {
    const T = R.ng.concat(shuffle(R.all.filter(w => R.ng.indexOf(w) < 0))).slice(0, 3); let i = 0, good = 0;
    const step = () => {
      if (i >= T.length) return result(good, T.length);
      const w = T[i], P = pool(w), right = rnd(2) === 0, g = right ? w : P[0], p = cur();
      view(top('🧑‍🏫 先生タイム ' + (i + 1) + '/' + T.length, 'word') + '<div class="pw-tch"><div class="pw-bub">「<b class="no-furi">' + esc(w.en) + '</b>」は<br>「<b>' + esc(g.ja) + '</b>」と いう 意味 だよね?</div><div>' + art(p, { mood: 'open' }, 150) + '</div></div><div class="pw-yn"><button data-a="1">⭕ そうだよ</button><button data-a="0">❌ ちがうよ</button></div><div id="pwFb"></div>', r => {
        voice(w.en); r.querySelectorAll('.pw-yn button').forEach(b => b.onclick = () => {
          const say1 = b.dataset.a === '1'; r.querySelectorAll('.pw-yn button').forEach(x => { x.disabled = true; }); b.classList.add('on');
          if (right || say1) return end(say1 === right);
          // 「ちがうよ」 → 正しい 意味を 教える
          snd('select'); const O = shuffle([w].concat(P.slice(0, 1), P.slice(1).filter(x => x.ja !== P[0].ja).slice(0, 1))); $('pwFb').innerHTML = '<p class="pt-note">じゃあ、本当の 意味は?</p><div class="jk-opts">' + O.map((o, j) => '<button class="jk-opt" data-j="' + j + '">' + esc(o.ja) + '</button>').join('') + '</div>';
          $('pwFb').querySelectorAll('.jk-opt').forEach(x => x.onclick = () => { const ok = O[+x.dataset.j] === w; $('pwFb').querySelectorAll('.jk-opt').forEach((y, j) => { y.disabled = true; if (O[j] === w) y.classList.add('ok'); }); if (!ok) x.classList.add('ng'); end(ok, true); });
        });
        const end = (ok, keep) => {
          if (ok) { good++; snd('correct'); } else { snd('wrong'); Eiken._wordMark(w.lv, w.en, false); } count(ok); W().tc++; save();
          const d = document.createElement('div'); d.innerHTML = '<div class="pw-fb ' + (ok ? 'ok' : 'ng') + '"><div class="pw-mini">' + art(p, { mood: ok ? 'happy' : 'wow' }, 72) + '</div><div><b>' + (ok ? (right ? 'やった! 合ってた!' : 'なるほど! 覚えた!') : 'あれれ? いっしょに 見て みよう') + '</b><p><b class="no-furi">' + esc(w.en) + '</b> = ' + esc(w.ja) + '</p></div></div><button class="pt-btn big" id="pwN">つぎへ →</button>'; if (!keep) $('pwFb').innerHTML = ''; $('pwFb').appendChild(d);
          $('pwN').onclick = () => { snd('click'); i++; step(); }; $('pwN').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        };
      });
    };
    step();
  }
  // 段の ごほうび (出会った 数・覚えた 数)
  function steps() {
    const w = W(), t = total(), o = []; let g = 0;
    while (w.s1 < SEEN.length && t.seen >= SEEN[w.s1][0]) { const s = SEEN[w.s1++]; o.push('🌳 出会った ことば ' + s[0] + '語! 「' + s[1] + '」に なった'); g += 50; }
    while (w.s2 < MAST.length && t.mas >= MAST[w.s2]) { o.push('🏅 覚えた ことば ' + MAST[w.s2++] + '語! 🎫 受験票 +1'); g += 100; D().tk = (D().tk || 0) + 1; }
    if (g) C.add(g, true); return { o: o.slice(-4), g: g };
  }
  function result(good, tn) {
    const w = W(), p = cur(), gap = w.t && Date.now() - w.t >= 2 * 36e5; w.r.n++; w.t = Date.now(); const T = [];
    R.all.forEach(x => { const k = x.lv + ':' + x.en; w.l = w.l.filter(y => y !== k); w.l.push(k); }); w.l = w.l.slice(-60);
    if (w.r.n <= GOAL) { const f = PET.food[rnd(PET.food.length)]; D().food[f[0]] = (D().food[f[0]] || 0) + 1; C.add(15, true); T.push(f[1] + ' ' + f[2], '🪙 +15'); if (gap) { C.add(10, true); T.push('⏰ 時間を あけた +10'); } }
    if (w.r.n === GOAL) { C.add(30, true); T.push('🎉 3回 たっせい +30'); X.care.diary(p.nm + 'に 英語を 3回 教えた。'); }
    if (p.st) { p.joy = clamp(p.joy + 12); X.grow._.up(p, { in: 1 }); love(2); T.push('💡 かしこさ +1'); }
    const s = steps(); save(); snd(s.g ? 'resolved' : 'chime'); if (s.g) try { if (typeof triggerConfetti === 'function') triggerConfetti(); } catch (e) {}
    const n = R.q.length, t = total(), pick = R.nw[0] || R.all[0], min = Math.max(1, Math.round((Date.now() - R.t0) / 6e4));
    view(top('🌳 ことばの 森', 'word') + '<div class="pw-tch res"><div class="pw-bub">「<b class="no-furi">' + esc(pick.en) + '!</b>」<br>もう 言えるよ。ありがとう、先生!</div><div>' + art(p, { mood: 'happy' }, 160) + '</div></div>' +
      '<div class="pw-num"><span><b>' + R.ok + '/' + n + '</b>正解</span><span><b>' + good + '/' + tn + '</b>先生タイム</span><span><b>' + min + '分</b>かかった 時間</span></div>' + s.o.map(x => '<p class="pt-new">' + x + '</p>').join('') +
      '<p class="pt-gain">' + T.map(x => '<span style="--c:#7a4fc0">' + x + '</span>').join('') + (s.g ? '<span style="--c:#d0423a">🪙 +' + s.g + '</span>' : '') + '</p><div class="pt-card"><div class="pt-h">この 回の ことば <small>●が 4つで「覚えた」</small></div><div class="pw-list">' + R.all.map(x => '<button data-v="' + esc(x.en) + '" class="' + (R.ng.indexOf(x) >= 0 ? 'ng' : '') + '"><b class="no-furi">' + esc(x.en) + '</b><span>' + esc(x.ja) + '</span>' + dots(box(x)) + '</button>').join('') + '</div></div>' +
      '<button class="pt-btn big" id="pwEn">おうちへ</button><button class="pt-btn sub" id="pwAg">もう 1回</button><p class="pt-note">' + (w.r.n < GOAL ? '少し 休んで、2時間 くらい あとに もう 1回 やると 効果が 高いよ。' : 'きょうは ここまでで じゅうぶん。つづきは あした!') + '<br>出会った ことば <b>' + t.seen + '</b> ・ 覚えた ことば <b>' + t.mas + '</b></p>', r => { bindV(r); $('pwEn').onclick = () => { snd('click'); home(); }; $('pwAg').onclick = () => { snd('click'); start(); }; });
  }

  // ───── ことば バルーン: 60秒の スピード 復習 ─────
  function balloon() { need(bal1); }
  function bal1() {
    const L = lv(), S = E().srs || {}, A = Eiken._wordList(L), known = A.filter(w => S[L + ':' + w.en]), src = known.length >= 12 ? known : known.concat(shuffle(A.filter(w => !S[L + ':' + w.en])).slice(0, 12 - known.length));
    const Q = Fresh.order('wbal:' + L, src, w => w.en, null).map(w => Object.assign({ lv: L }, w)); let i = 0, sc = 0, life = 3, combo = 0, tm = 60, raf = 0, on = true, last = 0, B = [], q = null, wait = 0; const miss = [], done = [], CO = ['#ef6f6c', '#f2a541', '#4aa8d8', '#6fb75f', '#9b6fc8'];
    view(top('🎈 ことば バルーン', 'word') + '<div class="pw-hud no-furi"><span id="pbS">⭐ 0</span><span id="pbT">⏱ 60</span><span id="pbL">💛💛💛</span></div><div class="pw-ask" id="pbQ"></div><div class="pw-sky" id="pbF"></div>');
    X.setGame({ stop: () => { on = false; cancelAnimationFrame(raf); }, _t: { q: () => q, end: () => fin() } });
    const F = $('pbF'), hud = () => { $('pbS').textContent = '⭐ ' + sc; $('pbT').textContent = '⏱ ' + Math.max(0, Math.ceil(tm)); $('pbL').textContent = '💛'.repeat(Math.max(0, life)) || '—'; };
    const next = () => {
      const w = Q[i++ % Q.length], toEn = sc >= 8 && rnd(3) === 0, f = toEn ? 'en' : 'ja', S2 = new Set([w[f]]), O = [w]; pool(w).forEach(x => { if (O.length < 4 && !S2.has(x[f])) { S2.add(x[f]); O.push(x); } }); q = w; Fresh.mark('wbal:' + L, [w.en]);
      $('pbQ').innerHTML = toEn ? '<span>' + esc(w.ja) + '</span>' : '<span class="no-furi">' + esc(w.en) + '</span>'; if (!toEn) voice(w.en);
      F.innerHTML = ''; B = shuffle(O).map((x, j) => { const e = document.createElement('button'); e.className = 'pw-bal' + (toEn ? ' no-furi' : ''); e.style.left = (j % 2 ? 52 : 3) + '%'; e.style.setProperty('--c', CO[(j + i) % 5]); e.textContent = x[f]; F.appendChild(e); const o = { e: e, x: x, y: F.clientHeight - 214 + (j > 1 ? 106 : 0) + rnd(8), v: 44 + Math.min(70, sc * 2.2) }; e.onpointerdown = ev => { ev.preventDefault(); tap(o); }; e.onclick = () => tap(o); return o; }); wait = 0;
    };
    const mark = (w, ok) => { Eiken._wordMark(w.lv, w.en, ok); count(ok); save(); done.push(w); if (!ok && !miss.some(x => x.en === w.en)) miss.push(w); };
    const tap = o => { if (!on || wait) return; if (o.x === q) { combo++; sc += combo >= 5 ? 2 : 1; tm = Math.min(60, tm + .6); snd('clue'); mark(q, true); o.e.classList.add('pop'); wait = .32; } else { combo = 0; life--; snd('wrong'); mark(q, false); o.e.classList.add('bad'); show(); } hud(); };
    const show = () => { B.forEach(b => { b.e.classList.add(b.x === q ? 'ans' : 'fade'); if (b.x === q) b.e.style.transform = 'translateY(' + Math.max(12, Math.min(b.y, F.clientHeight - 130)) + 'px)'; }); wait = 1.6; };
    const fin = () => {
      if (!on) return; on = false; cancelAnimationFrame(raf); const w = W(), nb = sc > (w.best || 0); if (nb) w.best = sc; const p = cur(); if (p.st) { p.joy = clamp(p.joy + 15); love(2); } const s = steps(); save(); snd(nb ? 'resolved' : 'chime');
      over('<div class="pt-mini">' + art(p, { mood: 'happy' }, 120) + '</div><h3>' + sc + '点!' + (nb ? ' 🏆 新記録' : '') + '</h3><p>' + done.length + '語 復習した</p>' + s.o.map(x => '<p class="pt-new">' + x + '</p>').join('') + (miss.length ? '<div class="pw-list sm">' + miss.slice(0, 6).map(x => '<button data-v="' + esc(x.en) + '"><b class="no-furi">' + esc(x.en) + '</b><span>' + esc(x.ja) + '</span></button>').join('') + '</div>' : '') + '<button class="pt-btn" id="pbA">もう一回</button><button class="pt-btn sub" id="pbE">もどる</button>', (o, c) => { bindV(o); $('pbA').onclick = () => { c(); bal1(); }; $('pbE').onclick = () => { snd('click'); c(); word1(); }; });
    };
    const loop = t => {
      if (!on) return; if (!page().classList.contains('active') || !$('pbF')) { on = false; return; } const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; tm -= dt;
      if (wait) { wait -= dt; if (wait <= 0) { if (life <= 0 || tm <= 0) return fin(); next(); } } else { let top_ = -1e9; B.forEach(b => { b.y -= b.v * dt; b.e.style.transform = 'translateY(' + b.y.toFixed(1) + 'px)'; top_ = Math.max(top_, b.y); }); const a = B.find(b => b.x === q); if (a.y < -92) { combo = 0; life--; snd('wrong'); mark(q, false); show(); hud(); } else if (tm <= 0) return fin(); }
      $('pbT').textContent = '⏱ ' + Math.max(0, Math.ceil(tm)); raf = requestAnimationFrame(loop);
    };
    hud(); next(); raf = requestAnimationFrame(loop);
  }

  // へやで: 習った ことばを 言う
  function chat() { const w = W(); if (!w.l.length || !Pack.ready('eiken')) return ''; const x = find(w.l[Math.max(0, w.l.length - 1 - rnd(Math.min(24, w.l.length)))]); if (!x) return ''; return ['“' + x.en + '!” は「' + x.ja + '」だよね!', '「' + x.ja + '」は えいごで “' + x.en + '”!', 'きょう 言えるように なったよ。“' + x.en + '”!'][rnd(3)]; }
  const btn = () => { const w = W(); return '<button class="pt-fruit wd" data-pg="word"><span>🌳</span><b>ことばの 森 <small>きょう ' + w.r.n + '/' + GOAL + '回 ・ ' + w.r.w + '語 正解</small></b><i>›</i></button>'; };
  return { pages: { word: word, wbal: balloon }, btn: btn, chat: chat, stop: hush, W: W, _: { tiles: tiles, exOf: exOf, R: () => R, total: total, steps: steps, start: () => need(start), SEEN: SEEN, MAST: MAST } };
};
