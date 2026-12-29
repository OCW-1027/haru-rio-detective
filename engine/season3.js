/* engine/season3.js — メインストーリー シーズン3「The Missing Word」(画面も 問題も すべて 英語)
 * 流れ: 6都市の 事件 = 会話 → 3つの 手がかり (読む 2・聞く 1、各3問) → 理科・社会 コーナー (2問) → 推理 (だれ・証拠・書きかえられた 語) → 解決 → 語いクイズ・レポート
 *       カード 6枚の 頭文字 LISTEN → 最終決戦「Catch the Lie」(エコーの 文から うその 1語を さがす)
 * むずかしい 語は 点線つき。タップすると 意味 (日本語) と 発音。語は SRS (1・3・7・14日) で 復習。
 * 画面: pageS3 (#s3Area)。保存: State.v2.s3 = { seen, cur: {事件: {sp: {i: [正解, 問題数]}}}, done: {事件: [正解, 問題数, 星]}, w: {語: [箱, 期日, 正, 誤]}, lie, fin, rate, auto, rep }
 * Dependencies: State, saveState, showPage, sfx, S3 (data/season3.js), VoicePack, CHAR_IMAGES, SCENE_IMAGES, MainStory, Hub
 */
const Season3 = (function () {
  const $ = id => document.getElementById(id), area = () => $('s3Area');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const snd = t => { try { sfx(t); } catch (e) {} }, save = () => { try { saveState(); } catch (e) {} };
  const D = () => { if (!State.v2) State.v2 = {}; const d = State.v2.s3 || (State.v2.s3 = {}); ['seen', 'cur', 'done', 'w', 'rep'].forEach(k => { d[k] = d[k] || {}; }); d.fin = d.fin || {}; if (!d.rate) d.rate = 1; if (d.auto == null) d.auto = 1; return d; };
  const C = id => S3.cases.find(c => c.id === id);
  const doneN = () => S3.cases.filter(c => D().done[c.id]).length;
  const open_ = i => i === 0 || !!D().done[S3.cases[i - 1].id] || !!D().done[S3.cases[i].id];
  const top = () => { const p = $('pageS3'); if (p) p.scrollTop = 0; };

  // ───── 声 ─────
  const ROLE = { haru: 'H', rio: 'R', kd: 'D', kr: 'K', shiro: 'S', echo: 'E', nar: 'N' };
  const NAME = { haru: 'Haru', rio: 'Rio', kd: 'Koradon', kr: 'Korarin', shiro: 'Shiro', echo: 'The Echo', nar: '' };
  let say_ = 0;
  function hush() { say_++; try { VoicePack.stop(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} }
  function say(text, role, end) {
    hush(); const me = say_, fin = () => { if (me === say_ && end) end(); };
    const tts = () => { if (me !== say_) return; try { const u = new SpeechSynthesisUtterance(text); u.lang = /^B/.test(role) ? 'en-GB' : 'en-US'; u.rate = D().rate; const v = speechSynthesis.getVoices().find(x => x.lang === u.lang); if (v) u.voice = v; u.onend = u.onerror = fin; speechSynthesis.speak(u); } catch (e) { fin(); } };
    try { if (VoicePack.play(text, role, D().rate, fin, tts)) return; } catch (e) {} tts();
  }

  // ───── 語の 意味 (タップ) ─────
  function wordRe(words) { const f = []; words.forEach(w => { const [p, ja, x] = w.split('|'); [p].concat(x ? x.split(',') : []).forEach(z => f.push([z, p, ja])); }); f.sort((a, b) => b[0].length - a[0].length); return f; }
  function gloss(text, words) {
    if (!words) return esc(text);
    const F = wordRe(words), re = new RegExp('\\b(' + F.map(f => f[0].replace(/[-]/g, '\\-')).join('|') + ')(s|es|ed|d|ing|ly)?\\b', 'gi');
    return esc(text).replace(re, (m, a) => { const f = F.find(x => x[0].toLowerCase() === a.toLowerCase()); return f ? '<u class="s3-w" data-w="' + esc(f[1]) + '" data-ja="' + esc(f[2]) + '">' + m + '</u>' : m; });
  }
  let tipT = 0;
  function tip(w, ja) {
    let t = $('s3Tip'); if (!t) { t = document.createElement('div'); t.id = 's3Tip'; t.className = 's3-tip'; $('pageS3').appendChild(t); }
    t.innerHTML = '<b>' + esc(w) + '</b><span>' + esc(ja) + '</span><button aria-label="listen">🔊</button>'; t.classList.add('show');
    t.querySelector('button').onclick = e => { e.stopPropagation(); say(w, 'W'); };
    const r = D().w; if (!r[w]) { r[w] = [0, 0, 0, 0]; save(); }
    clearTimeout(tipT); tipT = setTimeout(() => t.classList.remove('show'), 5000);
  }
  function bindWords(r) { r.querySelectorAll('.s3-w').forEach(u => u.onclick = e => { e.stopPropagation(); tip(u.dataset.w, u.dataset.ja); }); }
  function show(h, bind) { const r = area(), tp = $('s3Tip'); if (tp) tp.classList.remove('show'); r.innerHTML = h; bindWords(r); r.querySelectorAll('[data-home]').forEach(b => b.onclick = () => { snd('click'); home(); }); r.querySelectorAll('[data-case]').forEach(b => b.onclick = () => { snd('click'); caseHub(b.dataset.case); }); if (bind) bind(r); }
  const head = (t, back) => '<div class="ms-head"><button class="ms-back" ' + (back ? 'data-case="' + back + '">← Case' : 'data-home="1">← Map') + '</button><div class="ms-title">' + t + '</div></div>';

  // ───── 立ち絵・会話 ─────
  const SP = 'assets/img/chars/spirits/', EX = 'assets/img/chars/expr/';
  const ECHO = '<svg viewBox="0 0 120 130" class="s3-echo"><defs><radialGradient id="s3g"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#bfe0ff"/><stop offset="1" stop-color="#7aa0e8" stop-opacity=".2"/></radialGradient></defs>' + [54, 44, 34].map((r, i) => '<circle cx="60" cy="62" r="' + r + '" fill="none" stroke="#9ac0ff" stroke-width="2" opacity="' + (0.35 + i * 0.2) + '" class="s3-ring" style="animation-delay:' + i * 0.35 + 's"/>').join('') + '<circle cx="60" cy="62" r="27" fill="url(#s3g)"/><ellipse cx="51" cy="60" rx="3.4" ry="5" fill="#2a3a6a"/><ellipse cx="69" cy="60" rx="3.4" ry="5" fill="#2a3a6a"/><path d="M52,72 Q60,77 68,72" fill="none" stroke="#2a3a6a" stroke-width="2.4" stroke-linecap="round"/></svg>';
  function face(who, pose, c) {
    if (who === 'haru') return '<img src="' + EX + 'haru_' + (pose || 'happy') + '.webp" alt="">';
    if (who === 'rio') return '<img src="' + EX + 'rio_' + (pose || 'calm') + '.webp" alt="">';
    if (who === 'kd') return '<img src="' + SP + 'koradon_' + (pose || 'idle2') + '.webp" alt="">';
    if (who === 'kr') return '<img src="' + SP + 'korarin_' + (pose || 'idle2') + '.webp" alt="">';
    if (who === 'shiro') return '<img src="' + SP + 'blank_friend.webp" alt="">';
    if (who === 'echo') return ECHO;
    if (c && c.people[who]) return '<img class="card" src="' + c.people[who].img + '" alt="">';
    return '';
  }
  function talk(lines, title, bg, c, done, words) {
    let i = 0; top();
    const next = () => { snd('click'); i++; if (i >= lines.length) { hush(); done(); } else draw(); };
    const draw = () => {
      const [who, pose, text] = lines[i], role = ROLE[who] || c.people[who].v, nm = NAME[who] != null ? NAME[who] : c.people[who].n;
      let h = '<div class="ms-head"><button class="ms-back" data-home="1">← Map</button><div class="ms-title">' + esc(title) + '</div><button class="ms-skip" id="s3Skip">Skip ▶▶</button></div>';
      h += '<div class="s3-stage' + (who === 'echo' ? ' night' : '') + '"><div class="s3-bg" style="background-image:url(\'' + bg + '\')"></div><div class="s3-face ' + (['haru', 'rio'].indexOf(who) >= 0 ? 'left' : who === 'nar' ? 'none' : 'right') + '">' + face(who, pose, c) + '</div></div>';
      h += '<div class="s3-box' + (who === 'nar' ? ' nar' : '') + '" id="s3Next">' + (nm ? '<b>' + esc(nm) + (c && c.people[who] ? '<i>' + esc(c.people[who].job) + '</i>' : '') + '</b>' : '') + '<p>' + gloss(text, words) + '</p><small>' + (i + 1) + ' / ' + lines.length + '</small></div>';
      h += '<div class="s3-ctl"><button id="s3Say">🔊 Listen again</button><button id="s3Auto" class="' + (D().auto ? 'on' : '') + '">Voice ' + (D().auto ? 'ON' : 'OFF') + '</button><button class="go" id="s3Go">Next ▶</button></div>';
      show(h, () => {
        $('s3Next').onclick = next; $('s3Go').onclick = next;
        $('s3Skip').onclick = () => { snd('click'); hush(); done(); };
        $('s3Say').onclick = () => say(text, role);
        $('s3Auto').onclick = () => { D().auto = D().auto ? 0 : 1; save(); if (!D().auto) hush(); $('s3Auto').textContent = 'Voice ' + (D().auto ? 'ON' : 'OFF'); $('s3Auto').classList.toggle('on', !!D().auto); };
      });
      if (D().auto) say(text, role); else hush();
    };
    draw();
  }

  // ───── 地図 (ホーム) ─────
  const stars = n => '<span class="s3-stars">' + [1, 2, 3].map(k => k <= n ? '★' : '☆').join('') + '</span>';
  const LIB = () => SCENE_IMAGES.library;
  function tabs() { return '<div class="ms-seasons s3"><button class="ms-season" data-season="1">Season 1</button><button class="ms-season" data-season="2">Season 2</button><button class="ms-season on">🌍 Season 3</button></div>'; }
  function home(flash) {
    hush(); const d = D(), n = doneN(), due = dueWords().length;
    if (!d.seen.pro) { d.seen.pro = 1; save(); return talk(S3.prologue, 'Prologue', LIB(), null, () => home(), PRO_W); }
    let h = tabs() + '<div class="s3-hero"><div><div class="ms-kicker">Main Story · Season 3 · All in English</div><h1>The Missing Word</h1><div class="ms-bar"><div style="width:' + n / 6 * 100 + '%"></div></div><small>Cases solved ' + n + ' / 6</small></div>' + (d.fin.won ? ECHO : '<img src="' + SP + 'blank_friend.webp" alt="">') + '</div>';
    if (flash) h += '<div class="ms-flash">' + flash + '</div>';
    h += '<div class="s3-map">';
    S3.cases.forEach((c, i) => {
      const ok = open_(i), dn = d.done[c.id], cu = d.cur[c.id];
      h += '<button class="s3-city' + (ok ? '' : ' lock') + (dn ? ' done' : '') + '" data-i="' + i + '" style="--c:' + c.col + '"><span class="s3-ci" style="background-image:url(\'' + c.img + '\')"></span><span class="s3-ct"><small>Case ' + (i + 1) + ' · ' + c.city + '</small><b>' + c.icon + ' ' + esc(c.title) + '</b><em>' + (dn ? stars(dn[2]) : !ok ? '🔒 Solve Case ' + i + ' first' : cu ? '▶ Continue (' + Object.keys(cu.sp || {}).length + ' / 4)' : '▶ ' + esc(c.sub)) + '</em></span></button>';
    });
    h += '</div><button class="ms-boss s3' + (n === 6 ? '' : ' off') + '" id="s3Fin">' + ECHO + '<span><b>' + (d.fin.won ? '🏆 The Echo is your friend' : 'Final Case: The World Library') + '</b><small>' + (n === 6 ? (d.fin.won ? 'Play the final again' : 'Six cards. One secret word. Are you ready?') : 'Solve all six cases to open this door. (' + n + ' / 6)') + '</small></span></button>';
    h += '<div class="s3-row"><button id="s3Words"><span>🔤</span><b>Word Room</b><small>' + (due ? due + ' to review today' : Object.keys(d.w).length + ' words collected') + '</small></button><button id="s3Lie"><span>🕵️</span><b>Catch the Lie</b><small>' + (d.lie ? 'Best ' + d.lie + ' / 10' : 'Find the one false word') + '</small></button><button id="s3Cards"><span>🃏</span><b>Silver Cards</b><small>' + n + ' / 6</small></button><button id="s3Pro"><span>📜</span><b>Prologue</b><small>Watch it again</small></button></div>';
    show(h, r => {
      r.querySelectorAll('[data-season]').forEach(b => b.onclick = () => { snd('click'); hush(); MainStory.open(+b.dataset.season); });
      r.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (!open_(i)) { snd('wrong'); return home('🔒 Solve Case ' + i + ' first. Every case gives you a card that you will need later.'); } snd('click'); startCase(S3.cases[i].id); });
      $('s3Fin').onclick = () => { if (doneN() < 6) { snd('wrong'); return home('🔒 The door is locked. You have ' + doneN() + ' of the 6 silver cards.'); } snd('click'); password(); };
      $('s3Words').onclick = () => { snd('click'); wordRoom(); }; $('s3Lie').onclick = () => { snd('click'); lies(false); };
      $('s3Cards').onclick = () => { snd('click'); cards(); }; $('s3Pro').onclick = () => { snd('click'); talk(S3.prologue, 'Prologue', LIB(), null, () => home(), PRO_W); };
    });
  }
  const PRO_W = ['envelope|ふうとう', 'detective|探偵|detectives', 'steal|ぬすむ|stealing', 'erase|消す|erasing', 'replace|置きかえる|replacing', 'letter|手紙', 'whole|まるごとの'];
  const FIN_W = ['password|合言葉', 'aloud|声に 出して', 'pleasant|気持ちの よい', 'notice|気づく|noticed', 'difference|ちがい', 'prove|証明する', 'false|うその', 'trick|だます', 'repeat|くり返す', 'blank|白紙の', 'quietly|しずかに', 'smooth|なめらかな', 'chance|チャンス・機会'];
  function cards() {
    let h = head('🃏 Silver Cards') + '<p class="s3-lead">Put the cards in order. Look carefully at the first letters.</p>';
    S3.cases.forEach((c, i) => { const g = D().done[c.id]; h += '<div class="s3-card' + (g ? '' : ' lock') + '"><span>' + (i + 1) + '</span><p>' + (g ? '<b>' + c.card[0] + '</b>' + esc(c.card.slice(1)) : '? ? ?') + '</p><small>' + c.city + '</small></div>'; });
    show(h); top();
  }

  // ───── 事件 ─────
  function startCase(id) {
    const c = C(id), d = D(); d.cur[id] = d.cur[id] || { sp: {} };
    if (!d.seen[id]) { d.seen[id] = 1; save(); return talk(c.intro, 'Case ' + (S3.cases.indexOf(c) + 1) + ': ' + c.title, c.img, c, () => caseHub(id), c.words); }
    caseHub(id);
  }
  const STEP = c => c.spots.map((s, i) => ({ k: i, icon: s.kind === 'listen' ? '🎧' : s.table ? '📊' : '📖', t: s.title, s: s.type + ' · 3 questions' })).concat([{ k: 'sci', icon: '🔬', t: c.sci.t, s: 'Science corner · 2 questions' }]);
  function caseHub(id) {
    hush(); const c = C(id), d = D(), cu = d.cur[id] || (d.cur[id] = { sp: {} }), all = [0, 1, 2, 'sci'].every(k => cu.sp[k]);
    let h = head('Case ' + (S3.cases.indexOf(c) + 1) + ' · ' + c.city) + '<div class="s3-banner" style="background-image:url(\'' + c.img + '\')"><b>' + c.icon + ' ' + esc(c.title) + '</b></div>';
    h += '<h3 class="s3-h">1. Collect the clues</h3><div class="s3-steps">';
    STEP(c).forEach(s => { const r = cu.sp[s.k]; h += '<button data-s="' + s.k + '" class="' + (r ? 'ok' : '') + '"><span>' + s.icon + '</span><span><b>' + esc(s.t) + '</b><small>' + (r ? '✅ ' + r[0] + ' / ' + r[1] + ' correct' : s.s) + '</small></span><i>›</i></button>'; });
    h += '</div>';
    const cl = c.spots.map((s, i) => cu.sp[i] ? '<li>' + gloss(s.clue, c.words) + '</li>' : '').join('');
    if (cl) h += '<div class="s3-notebook"><b>🗒 Detective\'s notebook</b><ul>' + cl + '</ul></div>';
    h += '<h3 class="s3-h">2. Solve the case</h3><button class="ms-pri' + (all ? '' : ' s3-off') + '" id="s3Ded">🕵️ ' + (all ? 'I know the answer!' : 'Collect all the clues first (' + Object.keys(cu.sp).length + ' / 4)') + '</button>';
    h += '<h3 class="s3-h">People</h3><div class="s3-ppl">' + Object.keys(c.people).map(k => '<div><img src="' + c.people[k].img + '" alt=""><b>' + esc(c.people[k].n) + '</b><small>' + esc(c.people[k].job) + '</small></div>').join('') + '</div><div class="ms-row"><button class="ms-sec" id="s3Intro">▶ Watch the opening</button><button class="ms-sec" id="s3CW">🔤 Case words (' + c.words.length + ')</button></div>';
    show(h, r => {
      r.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { snd('click'); spot(id, b.dataset.s === 'sci' ? 'sci' : +b.dataset.s); });
      $('s3Ded').onclick = () => { if (!all) return snd('wrong'); snd('click'); deduce(id); };
      $('s3Intro').onclick = () => { snd('click'); talk(c.intro, c.title, c.img, c, () => caseHub(id), c.words); };
      $('s3CW').onclick = () => { snd('click'); wordList(c); };
    }); top();
  }

  // 読む・聞く・理科 (本文 + 問題を 1ページに)
  function spot(id, k) {
    hush(); const c = C(id), s = k === 'sci' ? { kind: 'sci', type: 'Science corner', title: c.sci.t, text: c.sci.txt, q: c.sci.q } : c.spots[k], L = s.kind === 'listen', role = L ? c.people[s.who].v : 'N';
    const qs = s.q.map(q => { const o = q[1].split('|'); return { q: q[0], o: shuffle(o), a: o[0], e: q[2] }; });
    let h = head((L ? '🎧 ' : k === 'sci' ? '🔬 ' : '📖 ') + esc(s.type), id);
    const body = s.text.map((p, i) => '<p data-p="' + i + '">' + gloss(p, c.words) + '</p>').join('');
    const table = s.table ? '<table class="s3-tbl">' + s.table.map((r, i) => '<tr>' + r.map(x => i ? '<td>' + esc(x) + '</td>' : '<th>' + esc(x) + '</th>').join('') + '</tr>').join('') + '</table>' : '';
    const rates = '<span class="s3-rate">' + [0.8, 1, 1.2].map(v => '<button data-r="' + v + '" class="' + (D().rate === v ? 'on' : '') + '">×' + v + '</button>').join('') + '</span>';
    if (L) h += '<div class="s3-listen"><img src="' + c.people[s.who].img + '" alt=""><div><b>' + esc(s.title) + '</b><small id="s3Pg">Listen first. The script appears after you answer.</small><div class="s3-pl"><button id="s3Prev">⏮</button><button id="s3Play" class="big">▶ Play</button><button id="s3Re">🔁</button></div>' + rates + '</div></div><div class="s3-doc" id="s3Doc" hidden><b>Script</b>' + body + '</div>';
    else h += '<div class="s3-doc ' + (k === 'sci' ? 'sci' : '') + '"><b>' + esc(s.title) + '</b>' + body + table + '</div><div class="s3-pl2"><button id="s3Prev">⏮</button><button id="s3Play" class="big">▶ Read aloud</button><button id="s3Re">🔁</button>' + rates + '</div>';
    h += '<div class="s3-qs">' + qs.map((q, i) => '<div class="s3-q" data-q="' + i + '"><b>Q' + (i + 1) + '. ' + esc(q.q) + '</b>' + q.o.map((o, j) => '<button data-o="' + j + '">' + 'ABCD'[j] + '. ' + esc(o) + '</button>').join('') + '<div class="s3-fb"></div></div>').join('') + '</div><div id="s3End"></div>';
    show(h, r => {
      // プレーヤー: 段落ごと
      let pi = 0, on = false; const lab = L ? '▶ Play' : '▶ Read aloud';
      const mark = () => { r.querySelectorAll('[data-p]').forEach(p => p.classList.toggle('now', on && +p.dataset.p === pi)); $('s3Play').textContent = on ? '⏸ Pause' : pi > 0 ? '▶ Resume' : lab; if (L && $('s3Pg')) $('s3Pg').textContent = on || pi ? 'Part ' + (pi + 1) + ' of ' + s.text.length : 'Listen first. The script appears after you answer.'; };
      const go = () => { on = true; mark(); say(s.text[pi], role, () => { if (!$('s3Play')) return; if (pi < s.text.length - 1) { pi++; go(); } else { on = false; pi = 0; mark(); $('s3Play').textContent = '▶ Play again'; } }); };
      $('s3Play').onclick = () => { if (on) { on = false; hush(); mark(); } else go(); };
      $('s3Re').onclick = () => { pi = 0; go(); }; $('s3Prev').onclick = () => { pi = Math.max(0, pi - 1); go(); };
      r.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const v = +b.dataset.r; try { VoicePack.rescale(v / D().rate); } catch (e) {} D().rate = v; save(); r.querySelectorAll('[data-r]').forEach(x => x.classList.toggle('on', x === b)); });
      let ok = 0, n = 0;
      r.querySelectorAll('.s3-q').forEach(box => {
        const q = qs[+box.dataset.q];
        box.querySelectorAll('button').forEach(b => b.onclick = () => {
          if (box.classList.contains('fin')) return; box.classList.add('fin'); n++;
          const good = q.o[+b.dataset.o] === q.a; if (good) ok++; snd(good ? 'correct' : 'wrong');
          box.querySelectorAll('button').forEach(x => { x.disabled = true; if (q.o[+x.dataset.o] === q.a) x.classList.add('ok'); else if (x === b) x.classList.add('ng'); });
          box.querySelector('.s3-fb').innerHTML = '<p class="' + (good ? 'ok' : 'ng') + '"><b>' + (good ? '⭕ Correct!' : '❌ Not quite.') + '</b> ' + esc(q.e) + '</p>';
          if (n === qs.length) end();
        });
      });
      const end = () => {
        const cu = D().cur[id], old = cu.sp[k]; cu.sp[k] = old && old[0] > ok ? old : [ok, qs.length]; save();
        if (L) { $('s3Doc').hidden = false; }
        $('s3End').innerHTML = (k === 'sci' ? '' : '<div class="s3-clue"><b>🔎 New clue!</b><p>' + esc(s.clue) + '</p></div>') + (L ? '<p class="s3-lead">Now read the script above while you listen once more.</p>' : '') + '<button class="ms-pri" id="s3Ok">Back to the case ▶</button>';
        $('s3Ok').onclick = () => { snd('click'); caseHub(id); }; $('s3End').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
    }); top();
  }

  // ───── 推理: だれ → 証拠 → 書きかえられた 語 ─────
  const tok = s => s.split(' ');
  const bare = w => w.replace(/[^A-Za-z0-9' -]/g, '').toLowerCase();
  function deduce(id) {
    const c = C(id); let miss = 0; top();
    const bar = n => '<div class="s3-3"><span class="' + (n > 0 ? 'on' : '') + '">Who?</span><span class="' + (n > 1 ? 'on' : '') + '">Proof</span><span class="' + (n > 2 ? 'on' : '') + '">The word</span></div>';
    const note = '<details class="s3-notebook"><summary>🗒 Detective\'s notebook</summary><ul>' + c.spots.map(s => '<li>' + gloss(s.clue, c.words) + '</li>').join('') + '</ul></details>';
    const who = () => show(head('🕵️ Solve the case', id) + bar(1) + '<p class="s3-lead"><b>Who made the mistake?</b> Remember, this person may not be a bad person.</p><div class="s3-sus">' + Object.keys(c.people).map(k => '<button data-k="' + k + '"><img src="' + c.people[k].img + '" alt=""><b>' + esc(c.people[k].n) + '</b><small>' + esc(c.people[k].job) + '</small></button>').join('') + '</div><div id="s3Fb"></div>' + note, r => r.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      if (b.dataset.k === c.who) { snd('correct'); proof(); } else { miss++; snd('wrong'); b.classList.add('ng'); b.disabled = true; $('s3Fb').innerHTML = '<div class="s3-fb2"><b>Hmm, think again.</b> ' + esc(c.whoExp[b.dataset.k]) + '</div>'; }
    }));
    const proof = () => { top(); const E = shuffle(c.ev), P = c.people[c.who]; show(head('🕵️ Solve the case', id) + bar(2) + '<div class="s3-who"><img src="' + P.img + '" alt=""><p><b>' + esc(P.n) + '</b><br>Choose <b>two</b> facts that prove it.</p></div><div class="s3-ev">' + E.map((e, i) => '<button data-e="' + i + '">' + esc(e[0]) + '</button>').join('') + '</div><div id="s3Fb"></div><button class="ms-pri" id="s3Chk">Check</button>' + note, r => {
      const sel = new Set(); r.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { snd('click'); const i = +b.dataset.e; if (sel.has(i)) sel.delete(i); else { if (sel.size === 2) return; sel.add(i); } b.classList.toggle('on', sel.has(i)); });
      $('s3Chk').onclick = () => { if (sel.size < 2) { $('s3Fb').innerHTML = '<div class="s3-fb2">Choose two facts.</div>'; return; } const bad = [...sel].filter(i => !E[i][1]); if (!bad.length) { snd('correct'); word(); } else { miss++; snd('wrong'); $('s3Fb').innerHTML = '<div class="s3-fb2"><b>Not enough.</b> "' + esc(E[bad[0]][0]) + '" may be interesting, but it does not prove anything.</div>'; } };
    }); };
    const word = () => { top(); const W = c.word, T = []; const bw = bare(W.bad); { const a = tok(W.s); for (let i = 0; i < a.length; i++) { if (bw.indexOf(' ') > 0 && i < a.length - 1 && bare(a[i] + ' ' + a[i + 1]) === bw) { T.push(a[i] + ' ' + a[i + 1]); i++; } else T.push(a[i]); } }
      show(head('🕵️ Solve the case', id) + bar(3) + '<p class="s3-lead"><b>The Echo changed one word here.</b> Tap the word that is wrong.</p><div class="s3-sent">' + T.map((t, i) => '<button data-t="' + i + '">' + esc(t) + '</button>').join(' ') + '</div><div id="s3Fb"></div>', r => r.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
        if (bare(T[+b.dataset.t]) !== bw) { miss++; snd('wrong'); b.classList.add('ng'); b.disabled = true; $('s3Fb').innerHTML = '<div class="s3-fb2">That word is fine. Which word caused the trouble?</div>'; return; }
        snd('click'); r.querySelectorAll('[data-t]').forEach(x => { x.disabled = true; }); b.classList.add('hit');
        $('s3Fb').innerHTML = '<p class="s3-lead"><b>Yes! What was the real word?</b></p><div class="s3-opt4">' + shuffle(W.opts.split('|')).map(o => '<button data-g="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div><div id="s3Fb2"></div>';
        r.querySelectorAll('[data-g]').forEach(g => g.onclick = () => { if (g.dataset.g !== W.good) { miss++; snd('wrong'); g.classList.add('ng'); g.disabled = true; return; } snd('unlock'); r.querySelectorAll('[data-g]').forEach(x => { x.disabled = true; }); g.classList.add('ok'); b.textContent = W.good + (/[.,:]$/.test(b.textContent) ? b.textContent.slice(-1) : ''); b.classList.add('fix');
          $('s3Fb2').innerHTML = '<div class="s3-clue"><b>✨ Case solved!</b><p>' + esc(W.exp) + '</p></div><button class="ms-pri" id="s3Ok">Watch the ending ▶</button>'; $('s3Ok').onclick = () => { snd('click'); talk(c.outro, c.title, c.img, c, () => finish(id, miss), c.words); }; $('s3Fb2').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
      })); };
    who();
  }
  function finish(id, miss) {
    const c = C(id), d = D(), sp = d.cur[id].sp; let ok = 0, n = 0; Object.keys(sp).forEach(k => { ok += sp[k][0]; n += sp[k][1]; });
    ok += Math.max(0, 3 - miss); n += 3; const p = ok / n, st = p >= 0.9 ? 3 : p >= 0.7 ? 2 : 1, old = d.done[id], first = !old;
    if (!old || p > old[0] / old[1]) d.done[id] = [ok, n, st];
    c.words.forEach(w => { const k = w.split('|')[0]; if (!d.w[k]) d.w[k] = [0, 0, 0, 0]; }); save();
    if (first) { try { if (typeof triggerConfetti === 'function') triggerConfetti(); } catch (e) {} }
    const i = S3.cases.indexOf(c), nx = S3.cases[i + 1];
    let h = head('Case closed') + '<div class="s3-res"><div class="s3-big">' + stars(st) + '</div><b>' + ok + ' / ' + n + ' points</b><p>' + esc(c.title) + '</p></div>';
    h += '<div class="s3-card"><span>' + (i + 1) + '</span><p><b>' + c.card[0] + '</b>' + esc(c.card.slice(1)) + '</p><small>Silver card</small></div><div class="ms-boxw"><div class="ms-lesson">💡 Detective\'s lesson<br><b>' + esc(c.lesson) + '</b></div></div>';
    h += '<button class="ms-pri" id="s3WQ">🔤 Word quiz: learn the ' + c.words.length + ' words of this case</button><button class="ms-pri sub" id="s3Rep">✍️ Write the case report</button>' + (nx ? '<button class="ms-pri sub" id="s3Nx">▶ Next case: ' + nx.city + '</button>' : '<button class="ms-pri sub" data-home="1">▶ Go to the final case</button>');
    show(h, () => { $('s3WQ').onclick = () => { snd('click'); wordQuiz(c.words, id); }; $('s3Rep').onclick = () => { snd('click'); report(id); }; if (nx) $('s3Nx').onclick = () => { snd('click'); startCase(nx.id); }; }); top();
  }

  // ───── 作文: 事件の レポート ─────
  function report(id) {
    const c = C(id), R = c.report, d = D();
    show(head('✍️ Case report', id) + '<div class="ms-boxw"><b>' + esc(R.p) + '</b><p class="s3-lead">Try to use these words: ' + R.k.map(k => '<code data-k="' + k + '">' + k + '</code>').join(' ') + '</p><textarea id="s3Tx" rows="6" placeholder="Write in English..." autocapitalize="sentences" spellcheck="true">' + esc(d.rep[id] || '') + '</textarea><small id="s3Cnt"></small></div><button class="ms-pri" id="s3Done">Compare with a model answer</button><div id="s3Mod"></div>', r => {
      const t = $('s3Tx'), up = () => { const v = t.value.trim(), n = v ? v.split(/\s+/).length : 0; $('s3Cnt').textContent = n + ' words' + (n && n < 20 ? ' — try to write 20 or more' : ''); r.querySelectorAll('code').forEach(x => x.classList.toggle('on', new RegExp('\\b' + x.dataset.k, 'i').test(v))); };
      t.oninput = () => { up(); d.rep[id] = t.value.slice(0, 1500); }; t.onblur = save; up();
      $('s3Done').onclick = () => { snd('click'); save(); const v = t.value.trim(); $('s3Mod').innerHTML = '<div class="s3-clue"><b>Model answer</b><p>' + esc(R.m) + '</p></div><div class="ms-boxw"><b>Check your report</b><ul class="s3-chk"><li>Does it say <b>who</b> did <b>what</b>?</li><li>Does it explain <b>why</b> (because / so / therefore)?</li><li>Are the verbs in the past tense?</li><li>Does every sentence start with a capital letter and end with a period?</li></ul>' + (v ? '' : '<p>Write your own version first, then compare!</p>') + '</div>'; };
    }); top();
  }

  // ───── 語い (SRS) ─────
  const BOX = [0, 1, 3, 7, 14];
  const allWords = () => S3.cases.filter((c, i) => D().seen[c.id]).reduce((a, c) => a.concat(c.words), []).concat(PRO_W);
  const dueIn = n => { const t = new Date(); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() + n); return t.getTime(); };
  function dueWords() { const w = D().w, now = Date.now(); return allWords().filter(x => { const r = w[x.split('|')[0]]; return r && r[1] <= now && (r[2] || r[3]); }); }
  function wordList(c) { show(head('🔤 Case words', c.id) + '<div class="s3-wl">' + c.words.map(w => { const [e, j] = w.split('|'), r = D().w[e]; return '<button data-e="' + esc(e) + '"><b>' + esc(e) + '</b><span>' + esc(j) + '</span><i>' + (r ? '●'.repeat(Math.min(4, r[0])) + '○'.repeat(4 - Math.min(4, r[0])) : '○○○○') + '</i></button>'; }).join('') + '</div><button class="ms-pri" id="s3WQ">Start the word quiz</button>', r => { r.querySelectorAll('[data-e]').forEach(b => b.onclick = () => say(b.dataset.e, 'W')); $('s3WQ').onclick = () => { snd('click'); wordQuiz(c.words, c.id); }; }); top(); }
  function wordRoom() {
    const all = allWords(), w = D().w, m = all.filter(x => (w[x.split('|')[0]] || [0])[0] >= 3).length, due = dueWords();
    show(head('🔤 Word Room') + '<div class="s3-res"><b>' + m + ' / ' + all.length + ' words learned</b><p>' + (due.length ? due.length + ' words are waiting for review.' : 'Words come back after 1, 3, 7, and 14 days.') + '</p></div><button class="ms-pri" id="s3Rv">' + (due.length ? '🔁 Review today\'s words' : '🎲 Practice 10 words') + '</button>' + S3.cases.filter(c => D().seen[c.id]).map(c => '<button class="ms-pri sub" data-c="' + c.id + '">' + c.icon + ' ' + c.city + ' (' + c.words.length + ')</button>').join(''), r => {
      $('s3Rv').onclick = () => { snd('click'); const rank = shuffle(all).sort((a, b) => (w[a.split('|')[0]] || [0])[0] - (w[b.split('|')[0]] || [0])[0]); wordQuiz((due.length ? shuffle(due) : rank).slice(0, 10)); };
      r.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { snd('click'); wordList(C(b.dataset.c)); });
    }); top();
  }
  function wordQuiz(list, back) {
    const pool = allWords().map(x => x.split('|')), L = shuffle(list).map(x => x.split('|')); let i = 0, ok = 0; const ng = [];
    const step = () => {
      if (i >= L.length) { save(); return show(head('🔤 Word quiz', back) + '<div class="s3-res"><div class="s3-big">' + (ok === L.length ? '🏆' : ok >= L.length * 0.7 ? '🎉' : '💪') + '</div><b>' + ok + ' / ' + L.length + '</b></div>' + (ng.length ? '<div class="ms-boxw"><b>Review these</b><ul class="s3-chk">' + ng.map(w => '<li><b>' + esc(w[0]) + '</b> — ' + esc(w[1]) + '</li>').join('') + '</ul></div>' : '') + '<button class="ms-pri" id="s3Ag">Try again</button><button class="ms-pri sub" id="s3Bk">Back</button>', () => { $('s3Ag').onclick = () => { snd('click'); wordQuiz(list, back); }; $('s3Bk').onclick = () => { snd('click'); back ? caseHub(back) : wordRoom(); }; }); }
      const w = L[i], t = Math.random(), mode = t < 0.45 ? 'ej' : t < 0.75 ? 'je' : 'au', other = shuffle(pool.filter(x => x[0] !== w[0] && x[1] !== w[1])).slice(0, 3), O = shuffle([w].concat(other)), je = mode === 'je';
      show(head('🔤 Word quiz ' + (i + 1) + ' / ' + L.length, back) + '<div class="s3-wq"><b>' + (mode === 'au' ? '🎧 Listen and choose the meaning' : je ? esc(w[1]) : esc(w[0])) + '</b>' + (je ? '' : '<button id="s3Au">🔊</button>') + '</div><div class="s3-opt4 col">' + O.map((o, k) => '<button data-o="' + k + '">' + esc(je ? o[0] : o[1]) + '</button>').join('') + '</div><div id="s3Fb"></div>', r => {
        if (!je) { $('s3Au').onclick = () => say(w[0], 'W'); say(w[0], 'W'); }
        r.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
          const good = O[+b.dataset.o] === w, rec = D().w[w[0]] || (D().w[w[0]] = [0, 0, 0, 0]); snd(good ? 'correct' : 'wrong');
          if (good) { ok++; if (rec[1] <= Date.now()) rec[0] = Math.min(4, rec[0] + 1); rec[1] = Math.max(rec[1], dueIn(BOX[rec[0]])); rec[2]++; } else { ng.push(w); rec[0] = Math.max(0, rec[0] - 1); rec[1] = Date.now(); rec[3]++; } save();
          r.querySelectorAll('[data-o]').forEach((x, k) => { x.disabled = true; if (O[k] === w) x.classList.add('ok'); else if (x === b) x.classList.add('ng'); });
          if (je) say(w[0], 'W');
          $('s3Fb').innerHTML = '<div class="s3-fb2 ' + (good ? 'ok' : '') + '"><b>' + esc(w[0]) + '</b> — ' + esc(w[1]) + '</div><button class="ms-pri" id="s3N">Next ▶</button>'; $('s3N').onclick = () => { snd('click'); i++; step(); };
        });
      }); top();
    };
    step();
  }

  // ───── Catch the Lie ─────
  function lies(final) {
    hush(); const seen = D().seen, names = { london: 3, paris: 3, nairobi: 4, cairo: 4, amsterdam: 4, reykjavik: 5 };   // 出す 順は データの 並び (事件ごと)
    let pool = S3.lies; if (!final) { let n = 0; S3.cases.forEach(c => { if (seen[c.id]) n += names[c.id]; }); if (n < 6) n = 6; pool = doneN() === 6 ? S3.lies : S3.lies.slice(0, n).concat(S3.lies.slice(23, 25)); }
    const L = shuffle(pool).slice(0, Math.min(10, pool.length)); let i = 0, ok = 0, life = 3; const ng = [];
    const step = () => {
      if (final && life <= 0) return talk(S3.finalLose, 'The Echo', LIB(), null, () => home('Read the case files again and come back. You can do it!'), FIN_W);
      if (i >= L.length) return final ? win() : result();
      const [s, bad, good, why] = L[i], T = tok(s);
      show(head(final ? '🌀 The Echo — ' + (i + 1) + ' / ' + L.length : '🕵️ Catch the Lie ' + (i + 1) + ' / ' + L.length) + '<div class="s3-lie">' + ECHO + (final ? '<div class="s3-life">' + '❤️'.repeat(life) + '🤍'.repeat(3 - life) + '</div>' : '') + '<button id="s3Au">🔊 Listen</button></div><p class="s3-lead"><b>One word is false. Tap it!</b></p><div class="s3-sent">' + T.map((t, k) => '<button data-t="' + k + '">' + esc(t) + '</button>').join(' ') + '</div><div id="s3Fb"></div>', r => {
        $('s3Au').onclick = () => say(s, 'E'); if (D().auto) say(s, 'E');
        r.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
          const hit = bare(T[+b.dataset.t]) === bare(bad); snd(hit ? 'correct' : 'wrong'); if (hit) ok++; else { life--; ng.push(L[i]); }
          r.querySelectorAll('[data-t]').forEach((x, k) => { x.disabled = true; if (bare(T[k]) === bare(bad)) x.classList.add('hit'); else if (x === b) x.classList.add('ng'); });
          $('s3Fb').innerHTML = '<div class="s3-fb2 ' + (hit ? 'ok' : '') + '"><b>' + (hit ? '⭕ You caught it!' : '❌ The Echo tricked you.') + '</b><br><s>' + esc(bad) + '</s> → <b>' + esc(good) + '</b><br>' + esc(why) + '</div><button class="ms-pri" id="s3N">Next ▶</button>'; $('s3N').onclick = () => { snd('click'); i++; step(); }; $('s3Fb').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }); top();
    };
    const result = () => { if (ok > (D().lie || 0)) D().lie = ok; save(); show(head('🕵️ Catch the Lie') + '<div class="s3-res"><div class="s3-big">' + (ok === L.length ? '🏆' : '🔎') + '</div><b>' + ok + ' / ' + L.length + '</b></div>' + (ng.length ? '<div class="ms-boxw"><b>Remember</b><ul class="s3-chk">' + ng.map(x => '<li><s>' + esc(x[1]) + '</s> → <b>' + esc(x[2]) + '</b> — ' + esc(x[3]) + '</li>').join('') + '</ul></div>' : '') + '<button class="ms-pri" id="s3Ag">Try again</button>', () => { $('s3Ag').onclick = () => { snd('click'); lies(false); }; }); top(); };
    const win = () => { const f = D().fin; f.won = 1; f.best = Math.max(f.best || 0, ok); save(); try { if (typeof triggerConfetti === 'function') triggerConfetti(); } catch (e) {} snd('unlock'); talk(S3.finalWin, 'The Last Page', LIB(), null, () => home('🏆 You solved Season 3 — all in English! The Echo is reading aloud again.'), FIN_W); };
    step();
  }
  function password() {
    const go = () => talk(S3.finalIntro, 'The World Library', LIB(), null, () => { D().fin.tries = (D().fin.tries || 0) + 1; save(); lies(true); }, FIN_W);
    if (D().seen.pw) return go();
    show(head('🚪 The Locked Door') + '<p class="s3-lead">The door has six empty spaces. Look at your six cards. What is the secret word?</p>' + S3.cases.map((c, i) => '<div class="s3-card"><span>' + (i + 1) + '</span><p>' + esc(c.card) + '</p></div>').join('') + '<div class="s3-pw"><input id="s3Pw" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="_ _ _ _ _ _"><button class="ms-pri" id="s3PwGo">Open</button></div><div id="s3Fb"></div>', () => {
      let n = 0; const t = () => { if ($('s3Pw').value.trim().toUpperCase() === 'LISTEN') { D().seen.pw = 1; save(); snd('unlock'); go(); } else { n++; snd('wrong'); $('s3Fb').innerHTML = '<div class="s3-fb2">' + (n < 2 ? 'The door does not move. Look at the beginning of each card.' : 'Hint: Put the first letters together: L, I, S...') + '</div>'; } };
      $('s3PwGo').onclick = t; $('s3Pw').onkeydown = e => { if (e.key === 'Enter') t(); };
    }); top();
  }

  function open(id) { showPage('pageS3'); top(); if (id && C(id)) startCase(id); else home(); }
  function stop() { hush(); const t = $('s3Tip'); if (t) t.classList.remove('show'); }
  try { const pg = $('pageS3'); if (pg) new MutationObserver(() => { if (!pg.classList.contains('active')) stop(); }).observe(pg, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  return { open: open, stop: stop, _home: home, _spot: spot, _hub: caseHub, _ded: deduce, _lies: lies };
})();
