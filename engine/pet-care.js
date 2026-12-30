/* engine/pet-care.js — コラドンと なかまたち の お世話 (engine/pet.js から よばれる)
 * 年れい・体重・トイレ・歯みがき・しつけ・よびだし・びょうきと 薬・ようす・ほいくえん・てがみ・ともだち (合言葉)・はたけ・日記・写真・行事・4つの ゲーム
 * やさしい 決まり: びょうきは 薬で かならず なおる。悪く ならない・いなく ならない・長く 休んだ ときは びょうきに ならない・薬は 無料。
 * 足す もの: cur { w 体重, th 歯の よごれ, sit しつけ, wcs トイレの 上手さ, wc もじもじ(時刻), eatn, ill { k, n }, illd, per せいかく, snk { d, n }, cd, bd } ・ d.call { d, n, t, x } ・ d.care(ほいくえんに あずけた 時刻) ・ d.mail[] ・ d.pal{} ・ d.guest[] ・ d.gard[] ・ d.diary[] ・ d.photo[] ・ d.sea{}
 */
const PetCare = function (X) {
  const { C, D, cur, save, snd, say, view, over, home, top, art, spOf, palSp, roomBg, furnHtml, pop, anim, face, love, clamp, pick, shuffle, rnd, esc, note, endGame, setGame, page, go, foodOf, ask, stageName, STN, FORM } = X;
  const $ = id => document.getElementById(id), IDEAL = [0, 8, 16, 26, 36], today = () => Study.today(), DAY = 864e5;
  const days = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / DAY);
  const age = p => Math.max(0, days(p.born, today()));
  const isSnack = id => PET.snack.indexOf(id) >= 0;
  function fix(p) { if (!p) return p; if (typeof p.w !== 'number') p.w = IDEAL[p.st] || 5; ['th', 'sit', 'wcs', 'wc', 'eatn', 'illd'].forEach(k => { p[k] = p[k] || 0; }); p.snk = p.snk || { d: '', n: 0 }; if (p.st >= 2 && !p.per) p.per = perOf(p); return p; }
  function DD() { const d = D(); ['mail', 'guest', 'gard', 'diary', 'photo'].forEach(k => { d[k] = d[k] || []; }); d.pal = d.pal || {}; d.sea = d.sea || {}; d.call = d.call || { d: '', n: 0, t: 0, x: null }; return d; }
  function perOf(p) { const K = Object.keys(p.f), t = K.slice().sort((a, b) => p.f[b] - p.f[a])[0], L = p.f[t] ? [t, t] : []; if (p.sit >= 20) L.push('good', 'good'); if (p.lv >= 40) L.push('love'); L.push('slow', 'fun'); return pick(L); }
  function diary(t) { const d = DD(); d.diary.push({ d: today(), t: t }); if (d.diary.length > 150) d.diary.splice(0, d.diary.length - 150); }
  const body = p => { const r = p.w / (IDEAL[p.st] || 8); return r > 1.35 ? 'ぽんぽこ' : r > 1.15 ? 'すこし ぽってり' : r < .85 ? 'ほっそり' : 'ちょうど いい'; };
  const night = () => { const h = new Date().getHours(); return h >= 21 || h < 6; };

  // ───── 時間が たった とき (home から)。h = たった 時間 ─────
  function tick(h) {
    const d = DD(), p = fix(d.cur); if (!p || !p.st) return;
    if (p.wc && h > .05) { p.wc = 0; if (p.wcs < 5) p.poo = Math.min(3, p.poo + 1); }
    if (p.wcs >= 5 && p.poo > 1 && h > 1) p.poo = 1;                       // 一人で トイレに 行ける
    if (h > 1 && night() && !p.sl) { p.sl = 1; }                           // 夜は 自分で ねる
    else if (h > 6 && !night() && p.sl) { p.sl = 0; p.joy = clamp(p.joy + 10); }
    if (p.cd !== today()) {
      const first = !p.cd; p.cd = today(); const g = IDEAL[p.st]; if (!first) p.w += p.w > g ? -Math.min(3, p.w - g) : Math.min(2, g - p.w);
      if (!first && !p.ill && h < 48) { if (p.th >= 5) sick('tooth'); else if (age(p) - p.illd >= 5 && Math.random() < .16) sick('cold'); }
      post(d);
    }
    if (!d.call.x && !p.ill && !p.sl) maybeCall(d, p);
  }
  function sick(k) { const p = cur(); p.ill = { k: k, n: k === 'cold' ? 2 : 1 }; p.illd = age(p); diary(p.nm + 'が ' + PET.ill[k][1] + 'に なった。'); }
  function maybeCall(d, p) { const c = d.call; if (c.d !== today()) { c.d = today(); c.n = 0; } if (p.st < 2 || c.n >= 4 || Date.now() - c.t < 6e5) return; if (Math.random() < .55) { c.n++; c.t = Date.now(); const g = Math.random() < .5; c.x = { g: g ? 1 : 0, i: rnd((g ? PET.good : PET.wag).length) }; } }
  function post(d) {
    if (d.mailD && days(d.mailD, today()) < 2) return; d.mailD = today(); const old = d.old.length && Math.random() < .45 ? pick(d.old) : null; let m;
    if (old) m = { fr: old.nm, o: old.id, t: pick(PET.mailOld), g: { c: 15 } }; else { const i = (d.mailN || 0) % PET.mail.length, e = PET.mail[i]; d.mailN = i + 1; m = { fr: e[0], t: e[1], g: e[2] }; }
    m.d = today(); d.mail.unshift(m); if (d.mail.length > 40) d.mail.length = 40;
  }

  // いま いちばん 気に なる こと → よびだしの ふだ: [ボタン, 絵, 文]
  function need() {
    const d = DD(), p = fix(d.cur); if (!p || !p.st) return null;
    if (p.ill) return ['med', PET.ill[p.ill.k][0], PET.ill[p.ill.k][1] + ' みたい。薬を あげよう'];
    if (p.sl) return null;
    if (p.wc) return ['toilet', '💦', 'もじもじ… トイレに 行きたい みたい'];
    if (d.call.x) return ['call', '❗', p.nm + 'が よんで いるよ'];
    if (p.hun < 30) return ['food', '🍙', 'おなかが すいて いるよ'];
    if (p.poo) return ['toilet', '💩', 'うんちを ながそう'];
    if (p.cln < 30) return ['bath', '🛁', 'おふろに 入りたいな'];
    if (p.th >= 3) return ['brush', '🪥', '歯を みがこう'];
    if (p.joy < 30) return ['play', '⚽', 'あそびたいな'];
    if (night()) return ['sleep', '🌙', 'もう おそい 時間。ねむそう だよ'];
    return null;
  }
  const dots = () => { const d = DD(), n = need(), o = {}; if (n) o[n[0]] = '!'; const m = d.mail.filter(x => !x.r).length, g = d.gard.filter(x => x.n >= x.need).length; if (m) o.mail = m; if (g) o.gard = g; return o; };

  // ───── ごはんの あと ─────
  function ate(id) {
    const p = fix(cur()), sn = isSnack(id), mx = Math.round(IDEAL[p.st] * 1.6); p.w = Math.min(mx, p.w + (sn ? 2 : 1)); p.eatn++; if (sn) { p.th++; if (p.snk.d !== today()) p.snk = { d: today(), n: 0 }; p.snk.n++; if (p.snk.n === 7 && !p.ill) sick('tummy'); }
    if (p.eatn >= 2 && !p.wc && !p.ill) { p.eatn = 0; p.wc = Date.now(); }
  }
  const played = () => { const p = fix(cur()); p.w = Math.max(Math.round(IDEAL[p.st] * .8), p.w - 2); const d = DD(); if (!d.call.x) maybeCall(d, p); };

  // ───── お世話の ボタン ─────
  function toilet() {
    const p = fix(cur()); if (p.sl) return say('むにゃ… (おこしてから にしよう)');
    if (p.wc) { p.wc = 0; p.wcs++; p.w = Math.max(4, p.w - 1); p.joy = clamp(p.joy + 6); love(2); save(); snd('unlock'); pop('🚽', 3); anim('jump'); refresh(); say(p.wcs === 5 ? 'もう 一人で トイレに 行けるよ! すごいでしょ!' : 'すっきり! トイレで できたよ!', 'happy'); if (p.wcs === 5) diary(p.nm + 'は 一人で トイレに 行ける ように なった!'); return; }
    if (p.poo) { p.poo = 0; p.cln = clamp(p.cln + 12); love(1); save(); snd('clue'); const r = $('ptRoom'); r.querySelectorAll('[data-poo]').forEach(b => { b.classList.add('gone'); setTimeout(() => b.remove(), 300); }); pop('🌊', 6); refresh(); return say('ざぶーん! きれいに なった!', 'happy'); }
    say('いまは だいじょうぶ!', 'ok');
  }
  function brush() {
    const p = fix(cur()); if (p.sl) return say('むにゃ… (おこしてから にしよう)'); if (p.st < 1) return; let n = 8;
    over('<h3>🪥 はみがき</h3><div class="pt-teeth" id="ptTe">' + art(p, { mood: 'wow' }, 210) + '</div><p id="ptTt">ばいきんを タッチして おとそう!</p><button class="pt-btn sub" data-x>やめる</button>', (o, c) => {
      const T = o.querySelector('#ptTe'); for (let i = 0; i < n; i++) { const b = document.createElement('button'); b.className = 'pt-germ'; b.textContent = pick(['🦠', '🍬', '🦠']); b.style.left = 16 + (i % 4) * 20 + rnd(7) + '%'; b.style.top = 22 + Math.floor(i / 4) * 34 + rnd(12) + '%'; b.style.animationDelay = -rnd(20) / 10 + 's'; b.setAttribute('aria-label', 'ばいきん'); b.onclick = () => { b.remove(); snd('select'); if (--n) return; p.th = 0; p.joy = clamp(p.joy + 5); p.cln = clamp(p.cln + 5); love(2); save(); snd('chime'); T.innerHTML = art(p, { mood: 'open' }, 210) + '<span class="pt-spk">✨</span>'; o.querySelector('#ptTt').innerHTML = 'ぴかぴか! おやつの あとは はみがき。'; const x = o.querySelector('[data-x]'); x.textContent = 'おわり'; x.classList.remove('sub'); x.onclick = () => { snd('click'); c(); home(); }; }; T.appendChild(b); }
    });
  }
  function med() {
    const p = fix(cur()); if (!p.ill) return say('元気いっぱい! 薬は いらないよ。', 'open'); const I = PET.ill[p.ill.k];
    over('<div class="pt-mini">' + art(p, { mood: 'sad' }, 140) + '</div><h3>' + I[0] + ' ' + I[1] + '</h3><p>' + I[2] + '</p><button class="pt-btn" id="ptMd">💊 薬を あげる' + (p.ill.n > 1 ? ' <small>(あと ' + p.ill.n + '回)</small>' : '') + '</button><button class="pt-btn sub" data-x>あとで</button><p class="pt-note">本物の 薬は、かならず おうちの 人と いっしょに。</p>', (o, c) => { $('ptMd').onclick = () => { snd('clue'); p.ill.n--; c(); if (p.ill.n > 0) { save(); home(); return setTimeout(() => { pop('💊', 3); say('にがい… でも がんばる! もう 1回で なおりそう。', 'eat'); }, 80); } p.ill = null; if (I[1] === '虫歯') p.th = 0; p.joy = clamp(p.joy + 20); love(4); diary(p.nm + 'は 薬を のんで 元気に なった。'); save(); home(); setTimeout(() => { snd('resolved'); pop('💖', 6); anim('jump'); say('なおった! ありがとう! 💡 ' + I[3], 'happy', 6500); }, 80); }; });
  }
  function call() {
    const d = DD(), p = fix(cur()), x = d.call.x; if (!x) return home(); const t = (x.g ? PET.good : PET.wag)[x.i];
    over('<div class="pt-mini">' + art(p, { mood: x.g ? 'open' : 'wow' }, 140) + '</div><h3>' + esc(p.nm) + 'が…</h3><p>' + esc(t) + '</p><div class="pt-3"><button data-a="good"><span>👏</span>ほめる</button><button data-a="wag"><span>☝️</span>やさしく ちゅうい</button><button data-a="hug"><span>🤗</span>だっこ する</button></div>', (o, c) => o.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const a = b.dataset.a, ok = a === (x.g ? 'good' : 'wag'); d.call.x = null; if (ok) p.sit = clamp(p.sit + 10); p.joy = clamp(p.joy + (ok ? 10 : a === 'hug' ? 8 : 2)); love(ok ? 3 : 1); save(); snd(ok ? 'unlock' : 'click');
      const M = ok ? (x.g ? 'えへへ! また やるね!' : 'ごめんなさい。つぎから 気を つける!') : a === 'hug' ? 'ぎゅー! あったかい。' : x.g ? 'えっ、だめ だった? (いい ことを した ときは ほめて あげよう)' : 'ほめられた? もっと やろう! (こまった ときは やさしく ちゅうい しよう)';
      o.querySelector('.pt-box').innerHTML = '<div class="pt-mini">' + art(p, { mood: ok || a === 'hug' ? 'happy' : 'ok' }, 140) + '</div><p>「' + esc(M) + '」</p><p class="pt-note">' + (ok ? '🎓 しつけ +10　' : '') + '💛 ごきげん アップ</p><button class="pt-btn">とじる</button>'; o.querySelector('.pt-btn').onclick = () => { snd('click'); c(); home(); };
    }));
  }
  function refresh() { X.bars(); const e = $('ptCall'); if (e) e.outerHTML = callHtml(); bindCall(); const o = dots(); document.querySelectorAll('#petArea [data-act]').forEach(b => { const v = o[b.dataset.act]; let i = b.querySelector('i'); if (i) i.remove(); if (v) { i = document.createElement('i'); i.className = 'pt-dot'; i.textContent = v; b.appendChild(i); } }); }
  const callHtml = () => { const n = need(); return n ? '<button class="pt-call" id="ptCall" data-need="' + n[0] + '"><span>' + n[1] + '</span><b>' + esc(n[2]) + '</b><i>›</i></button>' : '<div id="ptCall"></div>'; };
  function bindCall() { const e = $('ptCall'); if (e && e.dataset.need) e.onclick = () => X.act(e.dataset.need); }

  // ───── ようす ─────
  const hearts = v => { const n = Math.round(v / 20); return '<span class="pt-ht no-furi">' + '❤️'.repeat(n) + '<u>' + '🤍'.repeat(5 - n) + '</u></span>'; };
  function stat() {
    const p = fix(cur()), P = PET.pers[p.per]; const L = p.like.filter(x => p.kn[x] === 2), row = (a, b) => '<tr><td>' + a + '</td><td>' + b + '</td></tr>';
    view(top('📋 ようす') + '<div class="pt-mini">' + art(p, { mood: p.ill ? 'sad' : 'open' }, 150) + '</div><h2 class="pt-hn">' + esc(p.nm) + '</h2><div class="pt-card"><table class="jk-tbl pt-tb">' +
      row('🎂 年れい', age(p) + 'さい <small>1日で 1さい</small>') + row('🌱 せいちょう', STN[p.st] + (p.st === 4 ? ' · ' + FORM[p.form].n : '')) + row('⚖️ 体重', p.w + 'g <small>' + body(p) + '</small>') + row('💫 せいかく', P ? P[0] + ' <small>' + P[1] + '</small>' : 'こどもに なると わかるよ') + row('🍙 おなか', hearts(p.hun)) + row('💛 ごきげん', hearts(p.joy)) + row('🫧 きれい', hearts(p.cln)) + row('🎓 しつけ', hearts(p.sit)) + row('🚽 トイレ', p.wcs >= 5 ? '一人で できる' : 'れんしゅう中 ' + p.wcs + '/5') + row('🩺 けんこう', p.ill ? PET.ill[p.ill.k][0] + ' ' + PET.ill[p.ill.k][1] : p.th >= 3 ? '歯みがきが まだ' : '元気!') + row('❤️ すきな もの', L.length ? L.map(x => foodOf(x)[1]).join(' ') + (L.length < 4 ? ' <small>あと ' + (4 - L.length) + 'つ</small>' : '') : 'まだ わからない') + row('👪 家族', p.pa ? esc(p.pa.join(' と ')) + ' の 子' : p.gen + '代目') + '</table></div><p class="pt-note">体重は ごはんで ふえて、あそぶと へるよ。</p><button class="pt-btn sub" data-pg="nurse">🏫 ほいくえんに あずける</button>');
  }

  // ───── ほいくえん ─────
  function nurse() {
    const d = DD(), p = fix(cur());
    if (d.care) return back(); if (d.trip) return note('おでかけから 帰って きてからに しよう。');
    view(top('🏫 精霊の ほいくえん', 'stat') + '<div class="pt-card pt-intro"><div class="pt-duo sm">' + PetArt.draw({ sp: palSp(PET.pals[10]), st: 4, form: 'jp+sci', mood: 'open' }, 130) + art(p, { mood: 'ok' }, 120) + '</div><p>テストや 旅行で いそがしい ときは、ヒナ先生が あずかって くれるよ。</p><p>あずけて いる 間は おなかも へらないし、びょうきにも ならない。</p><p>お金は かかりません。いつでも むかえに 来てね。</p></div><button class="pt-btn" id="ptNu">おねがいします</button>', () => { $('ptNu').onclick = () => { d.care = Date.now(); p.wc = 0; d.call.x = null; if (p.sl) p.sl = 0; diary(p.nm + 'を ほいくえんに あずけた。'); save(); snd('chime'); home(); }; });
  }
  function back() { const d = DD(), p = fix(cur()), h = (Date.now() - d.care) / 36e5; d.care = 0; p.t = Date.now(); if (h > 1) { p.hun = Math.max(p.hun, 85); p.cln = Math.max(p.cln, 90); p.joy = Math.max(p.joy, 85); p.poo = 0; p.th = 0; if (p.ill) p.ill = null; } save(); snd('resolved'); home(); setTimeout(() => { pop('💗', 6); anim('jump'); say(h > 1 ? pick(['おむかえ ありがとう! お昼寝 いっぱい したよ。', 'ただいま! つみきで お城を 作ったんだ。', 'おかえり! 今日の きゅうしょくは カレーだったよ。', 'ただいま! 新しい うたを 習ったよ。']) : 'もう おむかえ? はやかったね!', 'happy', 5000); }, 80); }

  // ───── てがみ ─────
  function mail() {
    const d = DD(); view(top('📮 てがみ') + (d.mail.length ? '<div class="jk-list">' + d.mail.map((m, i) => '<button class="jk-row' + (m.r ? '' : ' new') + '" data-m="' + i + '"><span>' + (m.r ? '📖' : '💌') + '</span><span><b>' + esc(m.fr) + 'より</b><small>' + m.d.slice(5).replace('-', '/') + (m.r ? '' : ' · まだ 読んで いない') + '</small></span><i>›</i></button>').join('') + '</div>' : '<div class="pt-empty"><span>📭</span><p>まだ てがみは ないよ。<br>なかまの 精霊から ときどき とどくよ。</p></div>'), r => r.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
      const m = d.mail[+b.dataset.m], nw = !m.r, a = PET.pals.find(x => x[0] === m.fr), o = m.o && d.old.find(x => x.id === m.o); m.r = 1; snd('clue'); if (nw) { if (m.g.c) C.add(m.g.c); if (m.g.f) d.food[m.g.f] = (d.food[m.g.f] || 0) + 1; save(); }
      over('<div class="pt-mini">' + (o ? PetArt.draw({ sp: spOf(o), st: 4, form: o.form, eq: o.eq || {}, mood: 'happy' }, 130) : a ? PetArt.draw({ sp: palSp(a), st: 4, form: a[5], mood: 'open' }, 130) : '') + '</div><div class="pt-let"><p>' + esc(m.t) + '</p><b>' + esc(m.fr) + 'より</b></div>' + (nw ? '<p class="pt-note">🎁 ' + (m.g.c ? 'コイン +' + m.g.c : foodOf(m.g.f)[1] + ' ' + foodOf(m.g.f)[2]) + ' が 入って いた!</p>' : '') + '<button class="pt-btn" id="ptMc">とじる</button>', (ov, c) => { $('ptMc').onclick = () => { snd('click'); c(); mail(); }; });
    }));
  }

  // ───── ともだち ─────
  const palN = d => Math.min(PET.pals.length, 3 + Object.values(d.pal).filter(x => x.h >= 3).length);
  function pals() {
    const d = DD(), p = cur(), n = palN(d); if (p.st < 2) return view(top('👫 ともだち') + '<div class="pt-empty"><span>🍼</span><p>もう 少し 大きく なったら、ともだちと あそべるよ。</p></div>');
    view(top('👫 ともだち') + '<div class="pt-goods fm">' + PET.pals.map((a, i) => { const q = d.pal[a[0]] || { h: 0 }; return i < n ? '<button data-p="' + i + '"><span class="pt-pic">' + PetArt.draw({ sp: palSp(a), st: 4, form: a[5], mood: 'open' }, 110) + '</span><b>' + a[0] + '</b><small class="no-furi">' + '❤️'.repeat(q.h) + '🤍'.repeat(5 - q.h) + '</small></button>' : '<div class="lock"><span class="pt-pic">' + PetArt.draw({ sp: palSp(a), st: 4, form: a[5] }, 110) + '</span><b>？？？</b><small>もうすぐ 会える</small></div>'; }).join('') + '</div><p class="pt-note">だれかと ❤️3つに なると、新しい ともだちを しょうかいして もらえるよ。❤️5つで プレゼント!</p><button class="pt-btn sub" data-pg="code">📡 本物の 友だちの 精霊を よぶ (合言葉)</button>', r => r.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { snd('click'); pal(+b.dataset.p); }));
  }
  const duo = (sp, st, form, eq, m) => '<div class="pt-room sm">' + roomBg(D().room) + furnHtml() + '<div class="pt-two"><div>' + art(cur(), { mood: m || 'open' }) + '</div><div>' + PetArt.draw({ sp: sp, st: st, form: form, eq: eq || {}, mood: m || 'open' }) + '</div></div></div>';
  function pal(i) {
    const d = DD(), p = cur(), a = PET.pals[i], q = d.pal[a[0]] = d.pal[a[0]] || { h: 0 };
    view(top('👫 ' + a[0], 'pals') + duo(palSp(a), 4, a[5]) + '<div class="pt-card pt-talk"><b>' + a[0] + ' <span class="no-furi">' + '❤️'.repeat(q.h) + '🤍'.repeat(5 - q.h) + '</span></b><p id="ptPt">「' + a[6] + '」</p></div><div class="pt-3 out"><button data-k="play"><span>🎈</span>いっしょに あそぶ</button><button data-k="gift"><span>🎁</span>プレゼント</button><button data-k="quiz"><span>❓</span>クイズ</button></div>', r => r.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k, done = q[k] === today(), up = t => { if (!done) { q[k] = today(); if (q.h < 5) { q.h++; if (q.h === 3 && palN(d) > 3) t += '<br>✨ 新しい ともだちを しょうかいして くれた!'; if (q.h === 5) { const g = shuffle(PET.furn.filter(f => !d.item[f[0]] && f[3] <= 200))[0]; if (g) { d.item[g[0]] = 1; t += '<br>🎁 なかよしの しるしに「' + g[1] + ' ' + g[2] + '」を もらった!'; } else { C.add(60); t += '<br>🎁 コイン +60!'; } diary(a[0] + 'と しんゆうに なった!'); } } } p.joy = clamp(p.joy + 10); save(); snd('chime'); const y = page().scrollTop; pal(i); page().scrollTop = y; $('ptPt').innerHTML = t; };
      if (k === 'play') return up(pick(PET.scene).replace('{a}', esc(p.nm)).replace('{b}', a[0]));
      if (k === 'gift') { const O = PET.food.filter(f => d.food[f[0]] || d.coin >= f[3]).slice().sort((x, y) => (d.food[y[0]] || 0) - (d.food[x[0]] || 0)).slice(0, 9); snd('click'); return over('<h3>' + a[0] + 'に 何を あげる?</h3><div class="pt-foods">' + O.map(f => '<button data-g="' + f[0] + '"><span>' + f[1] + '</span><b>' + f[2] + '</b><small>' + (d.food[f[0]] ? '×' + d.food[f[0]] : '🪙 ' + f[3]) + '</small></button>').join('') + '</div><button class="pt-btn sub" data-x>やめる</button>', (o, c) => o.querySelectorAll('[data-g]').forEach(x => x.onclick = () => { const f = foodOf(x.dataset.g); if (d.food[f[0]]) d.food[f[0]]--; else if (!C.spend(f[3])) return; c(); up('「わあ、' + f[1] + ' ' + f[2] + '! ありがとう!」'); })); }
      const Q = pick(PET.trip); snd('click'); ask(Q.q[0], Q.q[1], Q.fact, ok => up(ok ? '「せいかい! さすが!」' : '「おしい! いっしょに 覚えよう」'));
    }));
  }

  // 合言葉: 姿だけを 7文字に する (名前や 記録は 入らない)
  const AL = '123456789ABCDEFGHJKMNPQRSTUVWXYZ', PT = ['', 'heart', 'dot', 'stripe', 'star'], MK = ['#ffffff', '#ffd84a', '#ff8a4a', '#7a3a12', '#5a9ed8', '#fff1d8', '#ffe07a'], FK = Object.keys(FORM), HK = ['', ...Object.keys(PetArt.I).filter(k => PetArt.I[k].hat)].slice(0, 32), HU = Array.from({ length: 32 }, (_, i) => i * 11.25);
  const hue = c => { const r = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), a = Math.max(...r), b = Math.min(...r), d = a - b; if (d < .03) return 0; const h = a === r[0] ? ((r[1] - r[2]) / d + 6) % 6 : a === r[1] ? (r[2] - r[0]) / d + 2 : (r[0] - r[1]) / d + 4; return h * 60; };
  const col = (h, l) => { const L = [.6, .7, .78, .88][l], s = .75, f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (L - s * Math.min(L, 1 - L) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
  const sum = s => { let k = 7; for (const c of s) k = (k * 31 + +c + 1) % 251; return k; };
  function enc(p) {
    const s = spOf(p), kd = ['kd', 'kr', 'sr'].indexOf(p.kd) + 1, b = s.body || '#ffb65c', v = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16) / 255), l = (Math.max(...v) + Math.min(...v)) / 2, bits = [[kd, 2], [Math.round(hue(b) / 11.25) % 32, 5], [l < .65 ? 0 : l < .74 ? 1 : l < .83 ? 2 : 3, 2], [Math.max(0, p.st - 1), 2], [Math.max(0, FK.indexOf(p.form)), 5], [Math.max(0, HK.indexOf(p.eq.hat || '')), 5], [Math.max(0, PT.indexOf(s.pat || '')), 3], [s.dir === -1 ? 1 : 0, 1], [Math.max(0, MK.indexOf(s.mark)), 2 + 0]].map(x => Math.min(x[0], 2 ** x[1] - 1).toString(2).padStart(x[1], '0')).join('');
    const t = bits + sum(bits).toString(2).padStart(8, '0'); let o = ''; for (let i = 0; i < 35; i += 5) o += AL[parseInt(t.slice(i, i + 5), 2)]; return o;
  }
  function dec(c) {
    c = String(c).toUpperCase().normalize('NFKC').replace(/[^0-9A-Z]/g, '').replace(/[0O]/g, 'Q').replace(/[IL]/g, '1'); if (c.length !== 7) return null; let t = ''; for (const x of c) { const i = AL.indexOf(x); if (i < 0) return null; t += i.toString(2).padStart(5, '0'); }
    const b = t.slice(0, 27); if (sum(b) !== parseInt(t.slice(27), 2)) return null; let i = 0; const g = n => { const v = parseInt(b.slice(i, i + n), 2); i += n; return v; }; const kd = g(2), h = g(5), l = g(2), st = g(2) + 1, f = FK[g(5)], ha = HK[g(5)] || '', pt = PT[g(3)] || '', dir = g(1) ? -1 : 1, mk = MK[g(2)]; if (st === 4 && !f) return null;
    return { sp: kd ? PetArt.SP[['kd', 'kr', 'sr'][kd - 1]] : Object.assign(PetArt.tone(col(HU[h], l)), { mark: mk, dir: dir, pat: pt }), st: st, form: st === 4 ? f : '', eq: ha && st >= 2 ? { hat: ha } : {} };
  }
  function code() {
    const d = DD(), p = cur(), me = enc(p);
    view(top('📡 合言葉', 'pals') + '<div class="pt-card pt-intro"><p><b>' + esc(p.nm) + '</b>の 合言葉</p><div class="pt-code no-furi">' + me + '</div><p class="pt-note">友だちの タブレットで この 7文字を 入れると、' + esc(p.nm) + 'が あそびに 行くよ。入って いるのは 見た目だけ。名前や 勉強の 記録は 入って いません。</p></div><div class="pt-card pt-intro"><p>友だちの 合言葉を 入れる</p><input class="jk-ex no-furi" id="ptCo" maxlength="9" autocomplete="off" autocapitalize="characters" placeholder="7文字"><button class="pt-btn" id="ptCg">よぶ</button></div>' + (d.guest.length ? '<div class="pt-h">あそびに 来た 精霊</div><div class="pt-goods fm">' + d.guest.map((g, i) => { const q = dec(g.c); return q ? '<button data-g="' + i + '"><span class="pt-pic">' + PetArt.draw(Object.assign({ mood: 'open' }, q), 110) + '</span><b>' + esc(g.nm) + '</b></button>' : ''; }).join('') + '</div>' : ''), r => {
      const visit = (g, q) => { p.joy = clamp(p.joy + 15); save(); snd('chime'); view(top('🎉 ' + esc(g.nm) + 'が 来た!', 'code') + duo(q.sp, q.st, q.form, q.eq, 'happy') + '<div class="pt-card pt-talk"><p>' + pick(PET.scene).replace('{a}', esc(p.nm)).replace('{b}', esc(g.nm)) + '</p></div><button class="pt-btn" data-pg="home">また 来てね!</button>'); };
      $('ptCg').onclick = () => { const v = $('ptCo').value, q = dec(v); if (!q) { snd('wrong'); return note('合言葉が ちがう みたい。もう一度 たしかめてね。'); } const c = v.toUpperCase().normalize('NFKC').replace(/[^0-9A-Z]/g, ''); snd('click'); over('<div class="pt-mini">' + PetArt.draw(Object.assign({ mood: 'happy' }, q), 150) + '</div><h3>この子の 名前は?</h3><input class="jk-ex" id="ptGn" maxlength="10" placeholder="友だちに 聞いて みよう"><button class="pt-btn" id="ptGk">あそぶ</button>', (o, cl) => { $('ptGk').onclick = () => { const g = { c: c, nm: $('ptGn').value.trim().slice(0, 10) || 'おきゃくさん', d: today() }; d.guest = d.guest.filter(x => x.c !== c); d.guest.unshift(g); if (d.guest.length > 20) d.guest.length = 20; diary(g.nm + 'が あそびに 来た。'); cl(); visit(g, q); }; }); };
      r.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const g = d.guest[+b.dataset.g]; visit(g, dec(g.c)); });
    });
  }

  // ───── はたけ ─────
  function gard() {
    const d = DD(), nm = id => (PET.crop.find(c => c[0] === id) || [])[2] || foodOf(id)[2], pic = g => { const r = g.n / g.need; return r >= 1 ? foodOf(g.f)[1] : r >= .66 ? '🌼' : r >= .33 ? '🌿' : '🌱'; };
    view(top('🌾 はたけ') + '<div class="pt-gard">' + [0, 1, 2].map(i => { const g = d.gard.find(x => x.i === i); if (!g) return '<button data-n="' + i + '" class="emp"><span>＋</span><b>たねを まく</b></button>'; const ok = g.n >= g.need, w = g.w === today(); return '<div class="' + (ok ? 'ok' : '') + '"><span>' + pic(g) + '</span><b>' + nm(g.f) + '</b>' + (ok ? '<button class="pt-btn" data-h="' + i + '">しゅうかく!</button>' : '<i class="cm-b"><i style="width:' + g.n / g.need * 100 + '%"></i></i><small>あと ' + (g.need - g.n) + '問 正解</small><button class="pt-btn sub" data-w="' + i + '"' + (w ? ' disabled' : '') + '>' + (w ? '💧 また あした' : '💧 水を やる') + '</button>') + '</div>'; }).join('') + '</div><p class="pt-note">作物は 問題に <b>正解した 数だけ</b> 育つよ。水を やると 2問ぶん 進む (1日 1回)。しゅうかくすると 3つ もらえる。</p><p class="pt-note">これまでの しゅうかく: <b>' + (d.harv || 0) + '回</b></p>', r => {
      r.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { snd('click'); over('<h3>何を 育てる?</h3><div class="pt-foods">' + PET.crop.map(c => { const f = foodOf(c[0]), pr = Math.max(2, Math.round(f[3] * .8)); return '<button data-c="' + c[0] + '" class="' + (d.coin < pr ? 'no' : '') + '"><span>' + f[1] + '</span><b>' + nm(c[0]) + '</b><small>🪙 ' + pr + ' · ' + c[1] + '問</small></button>'; }).join('') + '</div><button class="pt-btn sub" data-x>やめる</button>', (o, c) => o.querySelectorAll('[data-c]').forEach(x => x.onclick = () => { const e = PET.crop.find(z => z[0] === x.dataset.c), pr = Math.max(2, Math.round(foodOf(e[0])[3] * .8)); if (!C.spend(pr)) { snd('wrong'); return; } d.gard.push({ i: +b.dataset.n, f: e[0], n: 0, need: e[1], w: '' }); save(); snd('unlock'); c(); gard(); })); });
      r.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const g = d.gard.find(x => x.i === +b.dataset.w); g.w = today(); g.n = Math.min(g.need, g.n + 2); save(); snd('clue'); gard(); });
      r.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const i = +b.dataset.h, g = d.gard.find(x => x.i === i), f = foodOf(g.f); d.gard = d.gard.filter(x => x !== g); d.food[g.f] = (d.food[g.f] || 0) + 3; d.harv = (d.harv || 0) + 1; diary(nm(g.f) + 'を しゅうかくした!'); save(); snd('resolved'); over('<div class="pt-pic big">' + f[1] + f[1] + f[1] + '</div><h3>' + nm(g.f) + 'が とれた!</h3><p><b>' + f[1] + ' ' + f[2] + '</b>を 3つ 手に 入れた。</p><p>💡 ' + f[6] + '</p><button class="pt-btn" id="ptHv">やったね!</button>', (o, c) => { $('ptHv').onclick = () => { snd('click'); c(); gard(); }; }); });
    });
  }

  // ───── 写真と 日記 ─────
  function shoot() { const d = DD(), p = cur(), r = $('ptRoom'); snd('clue'); const f = document.createElement('div'); f.className = 'pt-flash'; r.appendChild(f); setTimeout(() => f.remove(), 500); d.photo.unshift({ d: today(), nm: p.nm, r: d.room, fu: d.furn.slice(), kd: p.kd, sp: p.sp, st: p.st, form: p.form, eq: Object.assign({}, p.eq), m: pick(['happy', 'open', 'wow']) }); if (d.photo.length > 24) d.photo.length = 24; save(); face('happy', 1500); say('はい、チーズ! 📷 アルバムに 入れたよ。'); }
  const shot = q => '<span class="pt-shot">' + roomBg(q.r) + furnHtml(q.fu) + '<span>' + PetArt.draw({ sp: spOf(q), st: q.st, form: q.st === 4 ? q.form : '', eq: q.st >= 2 ? q.eq : {}, mood: q.m }) + '</span></span>';
  function albumTab(t) {
    const d = DD(); if (t === 'photo') return d.photo.length ? '<div class="pt-phs">' + d.photo.map((q, i) => '<button data-ph="' + i + '">' + shot(q) + '<b>' + esc(q.nm) + '</b><small>' + q.d.replace(/-/g, '/') + '</small></button>').join('') + '</div>' : '<div class="pt-empty"><span>📷</span><p>おうちの 右下の カメラで 写真を とれるよ。</p></div>';
    const g = {}; d.diary.slice().reverse().forEach(x => { (g[x.d] = g[x.d] || []).push(x.t); }); return d.diary.length ? '<div class="pt-dia">' + Object.keys(g).map(k => '<div><b>' + (+k.slice(5, 7)) + '月 ' + (+k.slice(8)) + '日</b>' + g[k].map(x => '<p>' + esc(x) + '</p>').join('') + '</div>').join('') + '</div>' : '<div class="pt-empty"><span>📒</span><p>できごとが ここに 書かれて いくよ。</p></div>';
  }
  function bindAlbum(r) { r.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { const d = DD(), i = +b.dataset.ph, q = d.photo[i]; snd('click'); over(shot(q).replace('pt-shot', 'pt-shot big') + '<h3>' + esc(q.nm) + ' <small>' + STN[q.st] + '</small></h3><button class="pt-btn" data-x>とじる</button><button class="pt-lk" id="ptDel">この 写真を けす</button>', (o, c) => { $('ptDel').onclick = () => { d.photo.splice(i, 1); save(); c(); go('album:photo'); }; }); }); }

  // ───── 行事と 誕生日 (その日の できごとの あと) ─────
  const seaNow = () => { const n = new Date(), k = (n.getMonth() + 1) * 100 + n.getDate(); return PET.season.find(s => k >= s[1] && k <= s[2]); };
  function special() {
    const d = DD(), p = fix(cur()), s = seaNow(), y = new Date().getFullYear(), a = age(p); if (!p || !p.st || p.sl) return false; let h, g;
    if (s && d.sea[s[0]] !== y) { d.sea[s[0]] = y; g = s[6]; h = '<div class="pt-gar">' + s[4] + '</div><div class="pt-mini">' + art(p, { mood: 'happy' }, 150) + '</div><h3>' + s[3] + '</h3><p>' + esc(s[5]).replace(/\{n\}/g, esc(p.nm)) + '</p>'; diary(s[3] + 'を いっしょに すごした。'); }
    else if ([7, 14, 30, 50, 100, 200, 365].filter(x => a >= x).pop() > (p.bd || 0)) { p.bd = [7, 14, 30, 50, 100, 200, 365].filter(x => a >= x).pop(); g = { c: 30, f: 'castella' }; h = '<div class="pt-gar">🎈🎂🎈🎁🎈🎂</div><div class="pt-mini">' + art(p, { mood: 'happy' }, 150) + '</div><h3>' + esc(p.nm) + ' ' + p.bd + 'さい おめでとう!</h3><p>生まれて から ' + p.bd + '日。いつも ありがとう!</p>'; diary(p.nm + 'が ' + p.bd + 'さいに なった!'); }
    else return false;
    if (g.c) C.add(g.c); if (g.f) d.food[g.f] = (d.food[g.f] || 0) + 1; p.joy = clamp(p.joy + 15); save(); snd('resolved'); over(h + '<p class="pt-note">🎁 コイン +' + g.c + (g.f ? '　' + foodOf(g.f)[1] + ' ' + foodOf(g.f)[2] : '') + '</p><button class="pt-btn" id="ptSp">わーい!</button>', (o, c) => { $('ptSp').onclick = () => { snd('click'); c(); home(); }; }); return true;
  }

  // ───── ゲーム: 3回 まちがえたら おわり ─────
  const GAMES = { hilo: ['🔢', '大きい? 小さい?', 'つぎの 数は いまより 大きい? 小さい?'], janken: ['✊', 'じゃんけん ぽん', '勝った 数を きそおう。'], side: ['👉', 'あっち むいて', 'どっちを 向くか 当てよう。'], jump: ['🪢', 'なわとび', 'なわが 下に 来たら ジャンプ!'] };
  function game(id) {
    const p = cur(), G = GAMES[id]; if (id === 'jump') return rope(); let sc = 0, life = 3, lock = false, alive = true, v = 1 + rnd(9), T = 0; const wait = (f, m) => { T = setTimeout(() => alive && f(), m); };
    const B = { hilo: [['u', '⬆️', '大きい'], ['d', '⬇️', '小さい']], janken: [['0', '✊', 'グー'], ['1', '✌️', 'チョキ'], ['2', '✋', 'パー']], side: [['l', '👈', '左'], ['r', '👉', '右']] }[id];
    view(top(G[0] + ' ' + G[1], 'play') + '<div class="pt-gm"><div class="pt-gs"><b id="ptGs"></b><b id="ptGl" class="no-furi"></b></div><div class="pt-gp" id="ptGp">' + art(p, { mood: 'open' }, 190) + '</div><div class="pt-gb no-furi" id="ptGb"></div><p id="ptGt"></p><div class="pt-3 out n' + B.length + '">' + B.map(b => '<button data-g="' + b[0] + '"><span>' + b[1] + '</span>' + b[2] + '</button>').join('') + '</div></div>');
    setGame({ stop: () => { alive = false; clearTimeout(T); }, _s: () => ({ v: v, lock: lock, sc: sc, life: life }) });
    const hud = () => { $('ptGs').textContent = '⭐ ' + sc; $('ptGl').textContent = '💛'.repeat(life) + '🤍'.repeat(3 - life); }, ask1 = () => { lock = false; hud(); if (id === 'hilo') { $('ptGb').textContent = v; $('ptGt').innerHTML = 'つぎに 出る のは 1〜9の どれか。<br>' + v + 'より 大きい 数は <b>' + (9 - v) + 'つ</b>、小さい 数は <b>' + (v - 1) + 'つ</b>。'; } else { $('ptGb').textContent = '？'; $('ptGt').textContent = id === 'side' ? 'どっちを 向く?' : 'じゃんけん…'; } };
    const res = (ok, t, m) => { if (ok === 1) { sc++; snd('clue'); } else if (ok === 0) { life--; snd('wrong'); } $('ptGt').textContent = t; $('ptGp').innerHTML = art(p, { mood: m }, 190); hud(); wait(() => { if (life <= 0) { setGame(null); alive = false; return endGame(id, sc); } $('ptGp').innerHTML = art(p, { mood: 'open' }, 190); ask1(); }, 1250); };
    document.querySelectorAll('.pt-gm [data-g]').forEach(b => b.onclick = () => {
      if (lock || !alive) return; lock = true; const k = b.dataset.g;
      if (id === 'hilo') { let n; do n = 1 + rnd(9); while (n === v); const ok = (n > v) === (k === 'u') ? 1 : 0, o = v; v = n; $('ptGb').textContent = o + ' → ' + n; return res(ok, ok ? 'せいかい!' : 'ざんねん!', ok ? 'happy' : 'sad'); }
      if (id === 'janken') { const c = rnd(3), r = (c - k + 3) % 3; $('ptGb').textContent = '✊✌️✋'.match(/✊|✌️|✋/g)[c]; return res(r === 0 ? 2 : r === 1 ? 1 : 0, r === 0 ? 'あいこ! もう一回!' : r === 1 ? 'きみの かち!' : p.nm + 'の かち!', r === 1 ? 'sad' : 'happy'); }
      const c = pick(['l', 'r']); $('ptGb').textContent = c === 'l' ? '👈' : '👉'; $('ptGp').className = 'pt-gp ' + c; res(c === k ? 1 : 0, c === k ? 'あたり!' : 'はずれ!', c === k ? 'happy' : 'ok'); setTimeout(() => { const e = $('ptGp'); if (e) e.className = 'pt-gp'; }, 1000);
    }); ask1();
  }
  function rope() {
    view(top('🪢 なわとび', 'play') + '<canvas id="ptCv" class="pt-cv" width="360" height="420"></canvas><p class="pt-note" style="text-align:center">画面を タッチすると ジャンプ!</p>');
    const cv = $('ptCv'), x = cv.getContext('2d'); let on = true, raf = 0, last = 0, a = -Math.PI / 2, y = 0, vy = 0, sc = 0, im = null, go1 = false, hit = 0; X.sprite(i => { im = i; });
    const stop = () => { on = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); }, tap = () => { go1 = true; if (y === 0) { vy = -430; snd('select'); } }, key = e => { if (e.key === ' ') { tap(); e.preventDefault(); } }; document.addEventListener('keydown', key); cv.onpointerdown = e => { e.preventDefault(); tap(); }; setGame({ stop: stop, _s: () => ({ sc: sc, a: a, y: y, hit: hit }), _tap: tap });
    const line = f => { const c = Math.sin(a) * 175; x.strokeStyle = f ? '#c8553d' : '#e0907a'; x.lineWidth = f ? 7 : 5; x.beginPath(); x.moveTo(24, 215); x.quadraticCurveTo(180, 215 + c * 1.9, 336, 215); x.stroke(); };
    const loop = t => {
      if (!on) return; if (!page().classList.contains('active')) return stop(); const dt = Math.min(.04, (t - last) / 1000 || 0); last = t; const V = go1 ? 3.9 + Math.min(3.2, sc * .11) : 0, o = a; a += V * dt;
      if (y < 0 || vy < 0) { vy += 1500 * dt; y = Math.min(0, y + vy * dt); if (y === 0) vy = 0; }
      const PI2 = Math.PI / 2, k = Math.floor((a - PI2) / (2 * Math.PI)); if (Math.floor((o - PI2) / (2 * Math.PI)) < k) { if (y > -14) { hit = 1; snd('wrong'); stop(); setTimeout(() => { if (page().classList.contains('active') && $('ptCv')) endGame('jump', sc); }, 500); } else { sc++; snd('clue'); } }
      const s = x.createLinearGradient(0, 0, 0, 420); s.addColorStop(0, '#ffe9c4'); s.addColorStop(1, '#fffaf0'); x.fillStyle = s; x.fillRect(0, 0, 360, 420); x.fillStyle = '#c9d98a'; x.fillRect(0, 368, 360, 52); const fr = Math.cos(a) > 0; if (!fr) line(false); x.fillStyle = 'rgba(0,0,0,.12)'; x.beginPath(); x.ellipse(180, 380, 60 + y * .2, 9, 0, 0, 7); x.fill(); if (im) x.drawImage(im, 180 - 78, 380 - 168 + y, 156, 168); if (fr) line(true); x.fillStyle = '#8a5a2a'; [24, 336].forEach(b => { x.beginPath(); x.arc(b, 215, 9, 0, 7); x.fill(); }); x.fillStyle = '#4a3410'; x.font = '26px sans-serif'; x.textAlign = 'center'; x.fillText(sc + '回', 180, 40); if (!go1) { x.font = '19px sans-serif'; x.fillText('タッチで スタート!', 180, 170); }
      if (on) raf = requestAnimationFrame(loop);
    }; raf = requestAnimationFrame(loop);
  }
  return { fix: fix, tick: tick, need: need, dots: dots, ate: ate, played: played, callHtml: callHtml, bindCall: bindCall, refresh: refresh, special: special, seaNow: seaNow, shoot: shoot, albumTab: albumTab, bindAlbum: bindAlbum, diary: diary, back: back, age: age, perOf: perOf, isSnack: isSnack, GAMES: GAMES, game: game, act: { toilet: toilet, brush: brush, med: med, call: call }, pages: { stat: stat, nurse: nurse, mail: mail, pals: pals, code: code, gard: gard }, _: { enc: enc, dec: dec, sick: sick, DD: DD, post: post, maybeCall: maybeCall } };
};
