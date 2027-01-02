/* engine/season3.js — メインストーリー シーズン3「The Missing Word」(画面も 問題も すべて 英語)
 * Part 1「The Missing Word」(6事件・語が 1つ ちがう) → Part 2「The Wrong Number」(6事件・数字が 1つ ちがう、計算つき)。データ: season3.js / -deep.js / -part2.js / -part2b.js
 * 流れ: 1事件 = 会話 → 手がかり (読む 2・聞く 1、各3問) + Expert file (長文 1・講義 1、各4問) → 理科 コーナー → [Part 2] Number room (計算 4問) → 推理 (だれ・証拠・書きかえられた 語) → 解決 → 語いクイズ・レポート
 *       カード 6枚の 頭文字 LISTEN → 最終決戦「Catch the Lie」(エコーの 文から うその 1語を さがす)
 * むずかしい 語は 点線つき。タップすると 意味 (日本語) と 発音。語は SRS (1・3・7・14日) で 復習。
 * 画面: pageS3 (#s3Area)。保存: State.v2.s3 = { seen, cur: {事件: {sp: {i | 'sci' | 'calc': [正解, 問題数]}}}, cz: {'事件:番号': [箱, 期日, 正, 誤]}, hint: 語の 意味を 出すか, part, wl: 計算さがしの 最高, done: {事件: [正解, 問題数, 星]}, w: {語: [箱, 期日, 正, 誤]}, lie, fin, rate, auto, rep }
 * Dependencies: State, saveState, showPage, sfx, S3 (data/season3.js), VoicePack, CHAR_IMAGES, SCENE_IMAGES, MainStory, Hub
 */
const Season3 = (function () {
  const $ = id => document.getElementById(id), area = () => $('s3Area');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const snd = t => { try { sfx(t); } catch (e) {} }, save = () => { try { saveState(); } catch (e) {} };
  const D = () => { if (!State.v2) State.v2 = {}; const d = State.v2.s3 || (State.v2.s3 = {}); ['seen', 'cur', 'done', 'w', 'rep', 'cz', 'fin2'].forEach(k => { d[k] = d[k] || {}; }); d.fin = d.fin || {}; if (!d.rate) d.rate = 1; if (d.auto == null) d.auto = 1; if (d.hint == null) d.hint = 1; if (!d.part) d.part = 1; return d; };
  const C = id => S3.cases.find(c => c.id === id);
  const PT = p => S3.cases.filter(c => (c.part || 1) === p), partOf = c => c.part || 1;
  const doneN = p => PT(p || 1).filter(c => D().done[c.id]).length;
  const no = c => S3.cases.indexOf(c) + 1;
  const open_ = i => i === 0 || !!D().done[S3.cases[i].id] || (i === 6 ? !!D().fin.won : !!D().done[S3.cases[i - 1].id]);
  const keys = c => c.spots.map((s, i) => String(i)).concat(['sci'], c.calc ? ['calc'] : []);
  const top = () => { const p = $('pageS3'); if (p) p.scrollTop = 0; };

  // ───── 声 ─────
  const ROLE = { haru: 'H', rio: 'R', kd: 'D', kr: 'K', shiro: 'S', echo: 'E', tally: 'T', nar: 'N' };
  const NAME = { haru: 'Haru', rio: 'Rio', kd: 'Koradon', kr: 'Korarin', shiro: 'Shiro', echo: 'The Echo', tally: 'The Tally', nar: '' };
  let say_ = 0;
  function hush() { say_++; try { VoicePack.stop(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} }
  function say(text, role, end) {
    hush(); const me = say_, fin = () => { if (me === say_ && end) end(); };
    const tts = () => { if (me !== say_) return; try { const u = new SpeechSynthesisUtterance(text); u.lang = /^B/.test(role) ? 'en-GB' : 'en-US'; u.rate = D().rate; const v = speechSynthesis.getVoices().find(x => x.lang === u.lang); if (v) u.voice = v; u.onend = u.onerror = fin; speechSynthesis.speak(u); } catch (e) { fin(); } };
    try { if (VoicePack.play(text, role, D().rate, fin, tts)) return; } catch (e) {} tts();
  }

  // ───── 速さ (どの 画面でも。読んで いる 途中でも すぐ 変わる) ─────
  const RMIN = 0.5, RMAX = 1.4, SPD = [[0.6, '🐢', 'Very slow'], [0.75, '🚶', 'Slow'], [0.9, '🙂', 'Easy'], [1, '🎧', 'Normal'], [1.2, '🐇', 'Fast']];
  const rTxt = v => '×' + (Math.round(v * 100) / 100).toFixed(2).replace(/0$/, '');
  function setRate(v) { v = Math.round(Math.max(RMIN, Math.min(RMAX, v)) * 20) / 20; const o = D().rate; if (v === o) return; try { VoicePack.rescale(v / o); } catch (e) {} D().rate = v; save(); document.querySelectorAll('#pageS3 .s3-spd').forEach(spdPaint); const f = $('s3Fab'); if (f) f.querySelector('b').textContent = rTxt(v); }
  const spdBar = () => '<div class="s3-spd" role="group" aria-label="Speaking speed"><div class="s3-spd1"><button data-st="-0.05" aria-label="Slower">−</button><input type="range" min="' + RMIN + '" max="' + RMAX + '" step="0.05" value="' + D().rate + '" aria-label="Speed"><button data-st="0.05" aria-label="Faster">＋</button><output></output></div><div class="s3-spd2">' + SPD.map(p => '<button data-r="' + p[0] + '"><span>' + p[1] + '</span>' + p[2] + '</button>').join('') + '</div></div>';
  function spdPaint(e) { const v = D().rate; e.querySelector('input').value = v; e.querySelector('output').textContent = rTxt(v); e.querySelectorAll('[data-r]').forEach(b => b.classList.toggle('on', +b.dataset.r === v)); }
  function bindSpd(r) { r.querySelectorAll('.s3-spd').forEach(e => { spdPaint(e); e.querySelector('input').oninput = x => setRate(+x.target.value); e.querySelectorAll('[data-st]').forEach(b => b.onclick = () => setRate(D().rate + +b.dataset.st)); e.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { snd('click'); setRate(+b.dataset.r); }); }); }
  function fab() {
    const pg = $('pageS3'); if (!pg || $('s3Fab')) return; const f = document.createElement('div'); f.id = 's3Fab'; f.className = 's3-fab'; f.innerHTML = '<div class="s3-fabp" hidden><p>Speaking speed</p>' + spdBar() + '<button class="ms-pri sub" data-try>🔊 Try it</button></div><button class="s3-fabb" aria-label="Speaking speed">🐢 <b>' + rTxt(D().rate) + '</b></button>'; pg.appendChild(f); bindSpd(f);
    const p = f.querySelector('.s3-fabp'); f.querySelector('.s3-fabb').onclick = () => { snd('click'); p.hidden = !p.hidden; }; f.querySelector('[data-try]').onclick = () => { const w = S3.cases[0]; say(w.spots[0].text[0], 'N'); }; pg.addEventListener('click', e => { if (!f.contains(e.target)) p.hidden = true; });
  }

  // ───── 語の 意味 (タップ) ─────
  function wordRe(words) { const f = []; words.forEach(w => { const [p, ja, x] = w.split('|'); [p].concat(x ? x.split(',') : []).forEach(z => f.push([z, p, ja])); }); f.sort((a, b) => b[0].length - a[0].length); return f; }
  function gloss(text, words) {
    if (!words || !D().hint) return esc(text);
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
  function show(h, bind) { const r = area(), tp = $('s3Tip'); if (tp) tp.classList.remove('show'); r.innerHTML = h; fab(); bindSpd(r); bindWords(r); r.querySelectorAll('[data-home]').forEach(b => b.onclick = () => { snd('click'); home(); }); r.querySelectorAll('[data-case]').forEach(b => b.onclick = () => { snd('click'); caseHub(b.dataset.case); }); if (bind) bind(r); }
  const head = (t, back) => '<div class="ms-head"><button class="ms-back" ' + (back ? 'data-case="' + back + '">← Case' : 'data-home="1">← Map') + '</button><div class="ms-title">' + t + '</div></div>';

  // ───── 立ち絵・会話 ─────
  const SP = 'assets/img/chars/spirits/', EX = 'assets/img/chars/expr/';
  const ECHO = '<svg viewBox="0 0 120 130" class="s3-echo"><defs><radialGradient id="s3g"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#bfe0ff"/><stop offset="1" stop-color="#7aa0e8" stop-opacity=".2"/></radialGradient></defs>' + [54, 44, 34].map((r, i) => '<circle cx="60" cy="62" r="' + r + '" fill="none" stroke="#9ac0ff" stroke-width="2" opacity="' + (0.35 + i * 0.2) + '" class="s3-ring" style="animation-delay:' + i * 0.35 + 's"/>').join('') + '<circle cx="60" cy="62" r="27" fill="url(#s3g)"/><ellipse cx="51" cy="60" rx="3.4" ry="5" fill="#2a3a6a"/><ellipse cx="69" cy="60" rx="3.4" ry="5" fill="#2a3a6a"/><path d="M52,72 Q60,77 68,72" fill="none" stroke="#2a3a6a" stroke-width="2.4" stroke-linecap="round"/></svg>';
  const TALLY = '<svg viewBox="0 0 120 130" class="s3-echo"><rect x="22" y="112" width="76" height="8" rx="3" fill="#6a4a1a"/><rect x="16" y="26" width="88" height="88" rx="14" fill="#c8963a" stroke="#8a6020" stroke-width="3"/><rect x="26" y="36" width="68" height="22" rx="5" fill="#2a2018"/>' + ['0', '1', '1', '2'].map((n, i) => '<text x="' + (36 + i * 16) + '" y="53" font-size="16" font-weight="700" text-anchor="middle" fill="#ffd070" font-family="monospace">' + n + '</text>').join('') + '<circle cx="44" cy="78" r="9" fill="#fff4d8"/><circle cx="76" cy="78" r="9" fill="#fff4d8"/><circle cx="45" cy="79" r="4" fill="#3a2a10"/><circle cx="77" cy="79" r="4" fill="#3a2a10"/><path d="M50,98 Q60,103 70,98" fill="none" stroke="#5a3a10" stroke-width="3" stroke-linecap="round"/><g class="s3-gear"><circle cx="106" cy="66" r="9" fill="#a87828"/><rect x="104" y="44" width="4" height="22" rx="2" fill="#8a6020"/><circle cx="106" cy="44" r="5" fill="#d0503a"/></g><circle cx="26" cy="104" r="3" fill="#8a6020"/><circle cx="94" cy="104" r="3" fill="#8a6020"/></svg>';
  function face(who, pose, c) {
    if (who === 'haru') return '<img src="' + EX + 'haru_' + (pose || 'happy') + '.webp" alt="">';
    if (who === 'rio') return '<img src="' + EX + 'rio_' + (pose || 'calm') + '.webp" alt="">';
    if (who === 'kd') return '<img src="' + SP + 'koradon_' + (pose || 'idle2') + '.webp" alt="">';
    if (who === 'kr') return '<img src="' + SP + 'korarin_' + (pose || 'idle2') + '.webp" alt="">';
    if (who === 'shiro') return '<img src="' + SP + 'blank_friend.webp" alt="">';
    if (who === 'echo') return ECHO; if (who === 'tally') return TALLY;
    if (c && c.people[who]) return '<img class="card" src="' + c.people[who].img + '" alt="">';
    return '';
  }
  function talk(lines, title, bg, c, done, words) {
    let i = 0; top();
    const next = () => { snd('click'); i++; if (i >= lines.length) { hush(); done(); } else draw(); };
    const draw = () => {
      const [who, pose, text] = lines[i], role = ROLE[who] || c.people[who].v, nm = NAME[who] != null ? NAME[who] : c.people[who].n;
      let h = '<div class="ms-head"><button class="ms-back" data-home="1">← Map</button><div class="ms-title">' + esc(title) + '</div><button class="ms-skip" id="s3Skip">Skip ▶▶</button></div>';
      h += '<div class="s3-stage' + (who === 'echo' && title !== 'Prologue 2' || who === 'tally' ? ' night' : '') + '"><div class="s3-bg" style="background-image:url(\'' + bg + '\')"></div><div class="s3-face ' + (['haru', 'rio'].indexOf(who) >= 0 ? 'left' : who === 'nar' ? 'none' : 'right') + '">' + face(who, pose, c) + '</div></div>';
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
    hush(); const d = D(), due = dueWords().length, p = d.part, L = PT(p), n = doneN(p), fin = p === 2 ? d.fin2 : d.fin;
    if (!d.seen.pro) { d.seen.pro = 1; save(); return talk(S3.prologue, 'Prologue', LIB(), null, () => home(), PRO_W); }
    if (p === 2 && d.fin.won && !d.seen.pro2) { d.seen.pro2 = 1; save(); return talk(S3.p2.prologue, 'Prologue 2', LIB(), null, () => home(), PRO2_W); }
    const ex = exPool(), exDue = ex.filter(k => { const r = d.cz[k]; return r && r[1] <= Date.now(); }).length;
    let h = tabs() + '<div class="s3-hero' + (p === 2 ? ' p2' : '') + '"><div><div class="ms-kicker">Main Story · Season 3 · Part ' + p + '</div><h1>' + (p === 2 ? S3.p2.title : S3.title) + '</h1><div class="ms-bar"><div style="width:' + n / 6 * 100 + '%"></div></div><small>Cases solved ' + n + ' / 6</small></div>' + (p === 2 ? TALLY : d.fin.won ? ECHO : '<img src="' + SP + 'blank_friend.webp" alt="">') + '</div>';
    h += '<div class="s3-parts"><button data-part="1" class="' + (p === 1 ? 'on' : '') + '">Part 1 <small>One changed word</small></button><button data-part="2" class="' + (p === 2 ? 'on' : '') + '">' + (d.fin.won ? '' : '🔒 ') + 'Part 2 <small>One changed number</small></button></div>';
    if (flash) h += '<div class="ms-flash">' + flash + '</div>';
    h += '<div class="s3-map">';
    L.forEach(c => {
      const i = no(c) - 1, ok = open_(i), dn = d.done[c.id], cu = d.cur[c.id], all = keys(c), got = cu ? all.filter(k => cu.sp && cu.sp[k]).length : 0;
      h += '<button class="s3-city' + (ok ? '' : ' lock') + (dn ? ' done' : '') + '" data-i="' + i + '" style="--c:' + c.col + '"><span class="s3-ci" style="background-image:url(\'' + c.img + '\')"></span><span class="s3-ct"><small>Case ' + (i + 1) + ' · ' + c.city + '</small><b>' + c.icon + ' ' + esc(c.title) + '</b><em>' + (dn ? stars(dn[2]) + (got < all.length ? ' <i class="s3-new">Expert file ' + got + '/' + all.length + '</i>' : '') : !ok ? '🔒 ' + (i === 6 ? 'Finish Part 1 first' : 'Solve Case ' + i + ' first') : cu ? '▶ Continue (' + got + ' / ' + all.length + ')' : '▶ ' + esc(c.sub)) + '</em></span></button>';
    });
    h += '</div><button class="ms-boss s3' + (n === 6 ? '' : ' off') + '" id="s3Fin">' + (p === 2 ? TALLY : ECHO) + '<span><b>' + (fin.won ? (p === 2 ? '🏆 The Tally has six friends' : '🏆 The Echo is your friend') : p === 2 ? 'Final Case: The Brass Door' : 'Final Case: The World Library') + '</b><small>' + (n === 6 ? (fin.won ? 'Play the final again' : 'Six cards. One secret word. Are you ready?') : 'Solve all six cases to open this door. (' + n + ' / 6)') + '</small></span></button>';
    h += '<h3 class="s3-h">🏋️ Training</h3><div class="s3-row"><button id="s3Ex"><span>📝</span><b>Expert Vocabulary</b><small>' + (exDue ? exDue + ' to review today' : 'Fill in the blank · Pre-1 level · ' + ex.length + ' questions') + '</small></button><button id="s3Words"><span>🔤</span><b>Word Room</b><small>' + (due ? due + ' to review today' : Object.keys(d.w).length + ' words collected') + '</small></button><button id="s3Lie"><span>🕵️</span><b>Catch the Lie</b><small>' + (d.lie ? 'Best ' + d.lie + ' / 10' : 'Find the one false word') + '</small></button><button id="s3Wl"><span>🧮</span><b>Find the Wrong Line</b><small>' + (d.wl ? 'Best ' + d.wl + ' / 10' : 'Math mistakes, in English') + '</small></button><button id="s3Cards"><span>🃏</span><b>Cards</b><small>' + (doneN(1) + doneN(2)) + ' / 12</small></button><button id="s3Pro"><span>📜</span><b>Prologue</b><small>Watch it again</small></button></div>';
    h += '<button class="s3-hint" id="s3Hint">💡 Word hints (Japanese): <b>' + (d.hint ? 'ON' : 'OFF — hard mode') + '</b></button>';
    show(h, r => {
      r.querySelectorAll('[data-season]').forEach(b => b.onclick = () => { snd('click'); hush(); MainStory.open(+b.dataset.season); });
      r.querySelectorAll('[data-part]').forEach(b => b.onclick = () => { snd('click'); d.part = +b.dataset.part; save(); home(d.part === 2 && !d.fin.won ? '🔒 Part 2 opens when you meet the Echo at the end of Part 1.' : ''); });
      r.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (!open_(i)) { snd('wrong'); return home(i === 6 ? '🔒 Finish the final case of Part 1 first. The story continues from there.' : '🔒 Solve Case ' + i + ' first. Every case gives you a card that you will need later.'); } snd('click'); startCase(S3.cases[i].id); });
      $('s3Fin').onclick = () => { if (doneN(p) < 6) { snd('wrong'); return home('🔒 The door is locked. You have ' + doneN(p) + ' of the 6 cards.'); } snd('click'); password(p); };
      $('s3Words').onclick = () => { snd('click'); wordRoom(); }; $('s3Lie').onclick = () => { snd('click'); lies(false); }; $('s3Wl').onclick = () => { snd('click'); wrongLine(false); };
      $('s3Ex').onclick = () => { snd('click'); cloze(null); }; $('s3Hint').onclick = () => { snd('click'); d.hint = d.hint ? 0 : 1; save(); $('s3Hint').querySelector('b').textContent = d.hint ? 'ON' : 'OFF — hard mode'; };
      $('s3Cards').onclick = () => { snd('click'); cards(); }; $('s3Pro').onclick = () => { snd('click'); p === 2 && d.fin.won ? talk(S3.p2.prologue, 'Prologue 2', LIB(), null, () => home(), PRO2_W) : talk(S3.prologue, 'Prologue', LIB(), null, () => home(), PRO_W); };
    });
  }
  const PRO2_W = ['weigh|重さが ある|weighed', 'volume|体積', 'confuse|こんらんさせる', 'honest|正直な', 'calculate|計算する', 'suspect|容疑者|suspects', 'sharpen|とがらせる'];
  const FIN2_W = ['narrow|せまい', 'brass|しんちゅう', 'dial|文字ばん|dials', 'probability|確率', 'calculation|計算|calculations', 'punish|ばっする', 'careless|不注意な', 'method|方法', 'recognize|見覚えが ある', 'weakness|弱さ', 'correct|直す'];
  const PRO_W = ['envelope|ふうとう', 'detective|探偵|detectives', 'steal|ぬすむ|stealing', 'erase|消す|erasing', 'replace|置きかえる|replacing', 'letter|手紙', 'whole|まるごとの'];
  const FIN_W = ['password|合言葉', 'aloud|声に 出して', 'pleasant|気持ちの よい', 'notice|気づく|noticed', 'difference|ちがい', 'prove|証明する', 'false|うその', 'trick|だます', 'repeat|くり返す', 'blank|白紙の', 'quietly|しずかに', 'smooth|なめらかな', 'chance|チャンス・機会'];
  function cards() {
    let h = head('🃏 Your Cards') + '<p class="s3-lead">Read the cards in order. Look carefully at the first letters.</p>';
    [1, 2].forEach(p => { h += '<h3 class="s3-h">' + (p === 1 ? 'Silver cards' : 'Brass plates') + '</h3>'; PT(p).forEach((c, i) => { const g = D().done[c.id]; h += '<div class="s3-card' + (g ? '' : ' lock') + (p === 2 ? ' brass' : '') + '"><span>' + (i + 1) + '</span><p>' + (g ? '<b>' + c.card[0] + '</b>' + esc(c.card.slice(1)) : '? ? ?') + '</p><small>' + c.city + '</small></div>'; }); });
    show(h); top();
  }

  // ───── 事件 ─────
  function startCase(id) {
    const c = C(id), d = D(); d.cur[id] = d.cur[id] || { sp: {} };
    if (!d.seen[id]) { d.seen[id] = 1; save(); return talk(c.intro, 'Case ' + no(c) + ': ' + c.title, c.img, c, () => caseHub(id), c.words); }
    caseHub(id);
  }
  const STEP = c => c.spots.map((s, i) => ({ k: i, deep: s.deep, icon: s.kind === 'listen' ? '🎧' : s.table ? '📊' : '📖', t: s.title.replace('Lecture: ', ''), s: s.type + ' · ' + s.q.length + ' questions' })).concat([{ k: 'sci', icon: '🔬', t: c.sci.t, s: 'Science corner · ' + c.sci.q.length + ' questions' }], c.calc ? [{ k: 'calc', icon: '🧮', t: 'Number room', s: 'Math in English · ' + c.calc.length + ' problems' }] : []);
  function caseHub(id) {
    hush(); const c = C(id), d = D(), cu = d.cur[id] || (d.cur[id] = { sp: {} }), K = keys(c), got = K.filter(k => cu.sp[k]).length, all = got === K.length || !!d.done[id];
    let h = head('Case ' + no(c) + ' · ' + c.city) + '<div class="s3-banner" style="background-image:url(\'' + c.img + '\')"><b>' + c.icon + ' ' + esc(c.title) + '</b></div>';
    const row = s => { const r = cu.sp[s.k]; return '<button data-s="' + s.k + '" class="' + (r ? 'ok' : '') + (s.deep ? ' deep' : '') + '"><span>' + s.icon + '</span><span><b>' + esc(s.t) + '</b><small>' + (r ? '✅ ' + r[0] + ' / ' + r[1] + ' correct' : s.s) + '</small></span><i>›</i></button>'; }, S = STEP(c);
    h += '<h3 class="s3-h">1. Collect the clues</h3><div class="s3-steps">' + S.filter(s => !s.deep && typeof s.k === 'number').map(row).join('') + '</div>';
    h += '<h3 class="s3-h">2. Open the Expert file <small>Pre-1 level</small></h3><div class="s3-steps">' + S.filter(s => s.deep || typeof s.k !== 'number').map(row).join('') + '</div>';
    const cl = c.spots.map((s, i) => cu.sp[i] ? '<li>' + gloss(s.clue, c.words) + '</li>' : '').join('');
    if (cl) h += '<div class="s3-notebook"><b>🗒 Detective\'s notebook</b><ul>' + cl + '</ul></div>';
    h += '<h3 class="s3-h">3. Solve the case</h3><button class="ms-pri' + (all ? '' : ' s3-off') + '" id="s3Ded">🕵️ ' + (all ? 'I know the answer!' : 'Collect all the clues first (' + got + ' / ' + K.length + ')') + '</button>';
    const cz = (c.cz || []).filter((x, i) => (d.cz[id + ':' + i] || [0])[0] > 0).length;
    h += '<h3 class="s3-h">4. Train like an expert</h3><div class="s3-row"><button id="s3Cz"><span>📝</span><b>Fill in the blank</b><small>' + cz + ' / ' + (c.cz || []).length + ' learned</small></button><button id="s3CW"><span>🔤</span><b>Case words</b><small>' + c.words.length + ' words</small></button><button id="s3Sum"><span>🗜</span><b>Write a summary</b><small>60 to 70 words' + (d.rep[id + ':sum'] ? ' · ✏️' : '') + '</small></button><button id="s3Op"><span>💬</span><b>Give your opinion</b><small>120 to 150 words' + (d.rep[id + ':op'] ? ' · ✏️' : '') + '</small></button></div>';
    h += '<h3 class="s3-h">People</h3><div class="s3-ppl">' + Object.keys(c.people).map(k => '<div><img src="' + c.people[k].img + '" alt=""><b>' + esc(c.people[k].n) + '</b><small>' + esc(c.people[k].job) + '</small></div>').join('') + '</div><button class="ms-sec s3-wide" id="s3Intro">▶ Watch the opening again</button>';
    show(h, r => {
      r.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { snd('click'); const k = b.dataset.s; k === 'calc' ? calcRoom(id) : spot(id, k === 'sci' ? 'sci' : +k); });
      $('s3Ded').onclick = () => { if (!all) return snd('wrong'); snd('click'); deduce(id); };
      $('s3Intro').onclick = () => { snd('click'); talk(c.intro, c.title, c.img, c, () => caseHub(id), c.words); };
      $('s3CW').onclick = () => { snd('click'); wordList(c); }; $('s3Cz').onclick = () => { snd('click'); cloze(id); };
      $('s3Sum').onclick = () => { snd('click'); write(id, 'sum'); }; $('s3Op').onclick = () => { snd('click'); write(id, 'op'); };
    }); top();
  }

  // Number room: 英語の 文章題 (とき方つき)
  function calcRoom(id) {
    const c = C(id), L = c.calc; let i = 0, ok = 0; const ng = [];
    const step = () => {
      if (i >= L.length) {
        const cu = D().cur[id], old = cu.sp.calc; cu.sp.calc = old && old[0] > ok ? old : [ok, L.length]; save();
        return show(head('🧮 Number room', id) + '<div class="s3-res"><div class="s3-big">' + (ok === L.length ? '🏆' : '🧮') + '</div><b>' + ok + ' / ' + L.length + '</b><p>' + (ok === L.length ? 'Perfect work.' : 'Read the steps again, then try once more.') + '</p></div><button class="ms-pri" id="s3Ok">Back to the case ▶</button>' + (ng.length ? '<button class="ms-pri sub" id="s3Ag">Try again</button>' : ''), () => { $('s3Ok').onclick = () => { snd('click'); caseHub(id); }; if (ng.length) $('s3Ag').onclick = () => { snd('click'); calcRoom(id); }; });
      }
      const q = L[i], a = q.o.split('|')[0], O = shuffle(q.o.split('|'));
      show(head('🧮 Number room ' + (i + 1) + ' / ' + L.length, id) + '<div class="s3-doc"><p class="s3-calc">' + gloss(q.q, c.words) + '</p></div><p class="s3-lead">Use paper. Write the units next to every number.</p><div class="s3-opt4 col">' + O.map((o, k) => '<button data-o="' + k + '">' + esc(o) + '</button>').join('') + '</div><div id="s3Fb"></div>', r => r.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        const good = O[+b.dataset.o] === a; snd(good ? 'correct' : 'wrong'); if (good) ok++; else ng.push(q);
        r.querySelectorAll('[data-o]').forEach((x, k) => { x.disabled = true; if (O[k] === a) x.classList.add('ok'); else if (x === b) x.classList.add('ng'); });
        $('s3Fb').innerHTML = '<div class="s3-fb2 ' + (good ? 'ok' : '') + '"><b>' + (good ? '⭕ Correct!' : '❌ Not quite.') + '</b><ol>' + q.s.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol></div><button class="ms-pri" id="s3N">Next ▶</button>'; $('s3N').onclick = () => { snd('click'); i++; step(); }; $('s3Fb').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      })); top();
    };
    step();
  }

  // Expert Vocabulary: 準1級 大問1 形式 (SRS)。id = null なら 開いた 事件 全部から 10問
  const exPool = () => S3.cases.filter(c => D().seen[c.id]).reduce((a, c) => a.concat((c.cz || []).map((x, i) => c.id + ':' + i)), []);
  function cloze(id) {
    const d = D(), now = Date.now(), pool = id ? C(id).cz.map((x, i) => id + ':' + i) : exPool();
    if (!pool.length) return home('Open your first case, and its vocabulary questions will appear here.');
    const due = k => d.cz[k] && d.cz[k][1] <= now, L = id ? shuffle(pool) : Fresh.mix('s3:cz', [[pool.filter(k => !d.cz[k]), .5], [pool.filter(k => due(k) && d.cz[k][3]), .3], [pool.filter(k => due(k) && !d.cz[k][3]), .2]], 10); let i = 0, ok = 0; const ng = [];
    const step = () => {
      if (i >= L.length) { save(); return show(head('📝 Expert Vocabulary', id) + '<div class="s3-res"><div class="s3-big">' + (ok === L.length ? '🏆' : ok >= L.length * 0.7 ? '🎉' : '💪') + '</div><b>' + ok + ' / ' + L.length + '</b><p>Questions come back after 1, 3, 7, and 14 days.</p></div>' + (ng.length ? '<div class="ms-boxw"><b>Review these</b><ul class="s3-chk">' + ng.map(x => '<li><b>' + esc(x[1].split('|')[0]) + '</b> — ' + esc(x[2]) + '</li>').join('') + '</ul></div>' : '') + '<button class="ms-pri" id="s3Ag">Again</button><button class="ms-pri sub" id="s3Bk">Back</button>', () => { $('s3Ag').onclick = () => { snd('click'); cloze(id); }; $('s3Bk').onclick = () => { snd('click'); id ? caseHub(id) : home(); }; }); }
      const [cid, n] = L[i].split(':'), x = C(cid).cz[+n], W = x[1].split('|'), O = shuffle(W);
      show(head('📝 Expert Vocabulary ' + (i + 1) + ' / ' + L.length, id) + '<div class="s3-doc"><p class="s3-calc">' + esc(x[0]).replace('____', '<span class="s3-gap">(　　　)</span>') + '</p></div><div class="s3-opt4">' + O.map((o, k) => '<button data-o="' + k + '">' + esc(o) + '</button>').join('') + '</div><div id="s3Fb"></div>', r => r.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        const good = O[+b.dataset.o] === W[0], R = d.cz[L[i]] || (d.cz[L[i]] = [0, 0, 0, 0]); snd(good ? 'correct' : 'wrong');
        if (good) { ok++; if (R[1] <= Date.now()) R[0] = Math.min(4, R[0] + 1); R[1] = Math.max(R[1], dueIn(BOX[R[0]])); R[2]++; } else { ng.push(x); R[0] = 0; R[1] = Date.now(); R[3]++; } save();
        r.querySelectorAll('[data-o]').forEach((y, k) => { y.disabled = true; if (O[k] === W[0]) y.classList.add('ok'); else if (y === b) y.classList.add('ng'); });
        const full = x[0].replace('____', W[0]); r.querySelector('.s3-gap').innerHTML = '<b>' + esc(W[0]) + '</b>';
        $('s3Fb').innerHTML = '<div class="s3-fb2 ' + (good ? 'ok' : '') + '"><b>' + esc(W[0]) + '</b> — ' + esc(x[2]) + '</div><button class="ms-pri sub" id="s3Au">🔊 Listen to the sentence</button><button class="ms-pri" id="s3N">Next ▶</button>'; $('s3Au').onclick = () => say(full, 'N'); $('s3N').onclick = () => { snd('click'); hush(); i++; step(); }; $('s3Fb').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      })); top();
    };
    step();
  }

  // 読む・聞く・理科 (本文 + 問題を 1ページに)
  const lecRole = c => no(c) % 2 ? 'BM' : 'W';   // 講義の 声 (tools の 文リストと 同じ 決まり)
  function spot(id, k) {
    hush(); const c = C(id), s = k === 'sci' ? { kind: 'sci', type: 'Science corner', title: c.sci.t, text: c.sci.txt, q: c.sci.q } : c.spots[k], L = s.kind === 'listen', role = s.deep && L ? lecRole(c) : L ? c.people[s.who].v : 'N';
    const qs = s.q.map(q => { const o = q[1].split('|'); return { q: q[0], o: shuffle(o), a: o[0], e: q[2] }; });
    let h = head((L ? '🎧 ' : k === 'sci' ? '🔬 ' : '📖 ') + esc(s.type), id);
    const body = s.text.map((p, i) => '<p data-p="' + i + '">' + gloss(p, c.words) + '</p>').join('');
    const table = s.table ? '<table class="s3-tbl">' + s.table.map((r, i) => '<tr>' + r.map(x => i ? '<td>' + esc(x) + '</td>' : '<th>' + esc(x) + '</th>').join('') + '</tr>').join('') + '</table>' : '';
    const seek = '<div class="s3-seek"><button id="s3Bw">⏪ 5s</button><span class="s3-pb"><i id="s3Bar"></i></span><button id="s3Fw">5s ⏩</button></div>';
    if (L) h += '<div class="s3-listen">' + (s.who ? '<img src="' + c.people[s.who].img + '" alt="">' : '<div class="s3-mic">🎙</div>') + '<div><b>' + esc(s.title) + '</b><small id="s3Pg">Listen first. The script appears after you answer.</small><div class="s3-pl"><button id="s3Prev">⏮</button><button id="s3Play" class="big">▶ Play</button><button id="s3Re">🔁</button></div></div></div><div class="s3-spx">' + seek + spdBar() + '</div><div class="s3-doc" id="s3Doc" hidden><b>Script</b>' + body + '</div>';
    else h += '<div class="s3-doc ' + (k === 'sci' ? 'sci' : '') + '"><b>' + esc(s.title) + '</b>' + body + table + '</div><div class="s3-pl2"><button id="s3Prev">⏮</button><button id="s3Play" class="big">▶ Read aloud</button><button id="s3Re">🔁</button></div><div class="s3-spx">' + seek + spdBar() + '</div>';
    h += '<div class="s3-qs">' + qs.map((q, i) => '<div class="s3-q" data-q="' + i + '"><b>Q' + (i + 1) + '. ' + esc(q.q) + '</b>' + q.o.map((o, j) => '<button data-o="' + j + '">' + 'ABCD'[j] + '. ' + esc(o) + '</button>').join('') + '<div class="s3-fb"></div></div>').join('') + '</div><div id="s3End"></div>';
    show(h, r => {
      // プレーヤー: 段落ごと
      let pi = 0, on = false; const lab = L ? '▶ Play' : '▶ Read aloud';
      const mark = () => { r.querySelectorAll('[data-p]').forEach(p => p.classList.toggle('now', on && +p.dataset.p === pi)); $('s3Play').textContent = on ? '⏸ Pause' : pi > 0 ? '▶ Resume' : lab; if (L && $('s3Pg')) $('s3Pg').textContent = on || pi ? 'Part ' + (pi + 1) + ' of ' + s.text.length : 'Listen first. The script appears after you answer.'; };
      const go = () => { on = true; mark(); say(s.text[pi], role, () => { if (!$('s3Play')) return; if (pi < s.text.length - 1) { pi++; go(); } else { on = false; pi = 0; mark(); $('s3Play').textContent = '▶ Play again'; } }); };
      const T = setInterval(() => { const b = $('s3Bar'); if (!b || !document.body.contains(r) || !r.contains(b)) return clearInterval(T); let q = null; try { q = VoicePack.pos(); } catch (e) {} b.style.width = q && q.d ? Math.min(100, q.t / q.d * 100) + '%' : on ? b.style.width : '0'; }, 200);
      let held = 0;   // 途中で 止めた → 同じ 場所から
      $('s3Play').onclick = () => { if (on) { on = false; held = 0; try { if (VoicePack.pause()) held = say_; } catch (e) {} if (!held) hush(); mark(); $('s3Play').textContent = '▶ Resume'; } else { let ok = false; try { ok = held && held === say_ && VoicePack.resume(D().rate); } catch (e) {} held = 0; if (ok) { on = true; mark(); } else go(); } };
      $('s3Re').onclick = () => { pi = 0; go(); }; $('s3Prev').onclick = () => { pi = Math.max(0, pi - 1); go(); };
      $('s3Bw').onclick = () => { let q = null; try { q = VoicePack.pos(); } catch (e) {} if (q && q.t < 1.2 && pi > 0) { pi--; return go(); } if (q) VoicePack.seek(-5); else go(); };
      $('s3Fw').onclick = () => { let q = null; try { q = VoicePack.pos(); } catch (e) {} if (!q) return; if (q.d && q.t + 5 >= q.d && pi < s.text.length - 1) { pi++; return go(); } VoicePack.seek(5); };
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
    Power.clear('s3', 'com');
    if (first) { try { Coin.add(50); } catch (e) {} try { if (typeof triggerConfetti === 'function') triggerConfetti(); } catch (e) {} }
    const L = PT(partOf(c)), i = L.indexOf(c), nx = L[i + 1];
    let h = head('Case closed') + '<div class="s3-res"><div class="s3-big">' + stars(st) + '</div><b>' + ok + ' / ' + n + ' points</b><p>' + esc(c.title) + '</p></div>';
    h += '<div class="s3-card' + (c.part ? ' brass' : '') + '"><span>' + (i + 1) + '</span><p><b>' + c.card[0] + '</b>' + esc(c.card.slice(1)) + '</p><small>' + (c.part ? 'Brass plate' : 'Silver card') + '</small></div><div class="ms-boxw"><div class="ms-lesson">💡 Detective\'s lesson<br><b>' + esc(c.lesson) + '</b></div></div>';
    h += '<button class="ms-pri" id="s3WQ">🔤 Word quiz: learn the ' + c.words.length + ' words of this case</button><button class="ms-pri sub" id="s3Rep">✍️ Write the case report</button>' + (nx ? '<button class="ms-pri sub" id="s3Nx">▶ Next case: ' + nx.city + '</button>' : '<button class="ms-pri sub" data-home="1">▶ Go to the final case</button>');
    show(h, () => { $('s3WQ').onclick = () => { snd('click'); wordQuiz(c.words, id); }; $('s3Rep').onclick = () => { snd('click'); report(id); }; if (nx) $('s3Nx').onclick = () => { snd('click'); startCase(nx.id); }; }); top();
  }

  // ───── 作文: 事件の レポート ─────
  function report(id) { write(id, 'rep'); }
  function write(id, kind) {
    const c = C(id), d = D(), key = kind === 'rep' ? id : id + ':' + kind, art = c.spots.find(s => s.deep && s.kind === 'read');
    const K = { rep: { t: '✍️ Case report', p: c.report.p, k: c.report.k, m: c.report.m, lo: no(c) > 6 ? 40 : 20, chk: ['Does it say <b>who</b> did <b>what</b>?', 'Does it explain <b>why</b> (because / so / therefore)?', 'Are the verbs in the past tense?', 'Does every sentence start with a capital letter and end with a period?'] },
      sum: { t: '🗜 Summary', p: 'Summarize the article "' + art.title + '" in your own words. Write between 60 and 70 words.', k: [], m: c.sum, lo: 60, hi: 70, chk: ['Is there one sentence for each paragraph?', 'Did you use <b>your own words</b> instead of copying?', 'Did you leave out small details and numbers?', 'Is there anything that is <b>not</b> in the article? Take it out.'] },
      op: { t: '💬 Your opinion', p: c.op, k: ['agree|think|believe', 'first', 'second', 'because|since', 'example', 'therefore|conclusion|reasons'], lo: 120, hi: 150, chk: ['Introduction: Is your opinion clear in the first sentence?', 'Body: Do you give <b>two different reasons</b>?', 'Does each reason have an example or an explanation?', 'Conclusion: Do you say your opinion again in different words?', 'Check every verb: he go<b>es</b>, they go. a / the / plural <b>s</b>.'] } }[kind];
    show(head(K.t, id) + '<div class="ms-boxw"><b>' + esc(K.p) + '</b>' + (K.k.length ? '<p class="s3-lead">Try to use: ' + K.k.map(k => '<code data-k="' + k + '">' + k.replace(/\|/g, ' / ') + '</code>').join(' ') + '</p>' : '') + '<textarea id="s3Tx" rows="' + (kind === 'rep' ? 6 : 10) + '" placeholder="Write in English..." autocapitalize="sentences" spellcheck="true">' + esc(d.rep[key] || '') + '</textarea><small id="s3Cnt"></small></div>' + (kind === 'sum' ? '<button class="ms-pri sub" id="s3Art">📖 Read the article again</button>' : '') + '<button class="ms-pri" id="s3Done">' + (K.m ? 'Compare with a model answer' : 'Check my writing') + '</button><div id="s3Mod"></div>', r => {
      const t = $('s3Tx'), up = () => { const v = t.value.trim(), n = v ? v.split(/\s+/).length : 0; $('s3Cnt').textContent = n + ' words' + (n && n < K.lo ? ' — ' + (K.lo - n) + ' more to go' : K.hi && n > K.hi ? ' — ' + (n - K.hi) + ' too many' : n ? ' ✅' : ''); r.querySelectorAll('code').forEach(x => x.classList.toggle('on', new RegExp('\\b(' + x.dataset.k + ')', 'i').test(v))); };
      t.oninput = () => { up(); d.rep[key] = t.value.slice(0, 2000); }; t.onblur = save; up();
      if ($('s3Art')) $('s3Art').onclick = () => { snd('click'); save(); spot(id, c.spots.indexOf(art)); };
      $('s3Done').onclick = () => { snd('click'); save(); const v = t.value.trim(); if (!v) { $('s3Mod').innerHTML = '<div class="s3-fb2">Write your own version first. The model answer is much more useful after you have tried!</div>'; return; }
        $('s3Mod').innerHTML = (K.m ? '<div class="s3-clue"><b>Model answer</b> <small>(' + K.m.split(/\s+/).length + ' words)</small><p>' + esc(K.m) + '</p></div>' : '') + '<div class="ms-boxw"><b>Check your own work</b><ul class="s3-chk">' + K.chk.map(x => '<li>' + x + '</li>').join('') + '</ul></div>'; };
    }); top();
  }

  // ───── 語い (SRS) ─────
  const BOX = [0, 1, 3, 7, 14];
  const allWords = () => { const m = {}; S3.cases.filter(c => D().seen[c.id]).reduce((a, c) => a.concat(c.words), []).concat(PRO_W).forEach(w => { const k = w.split('|')[0]; if (!m[k]) m[k] = w; }); return Object.values(m); };
  const dueIn = n => { const t = new Date(); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() + n); return t.getTime(); };
  function dueWords() { const w = D().w, now = Date.now(); return allWords().filter(x => { const r = w[x.split('|')[0]]; return r && r[1] <= now && (r[2] || r[3]); }); }
  function wordList(c) { show(head('🔤 Case words', c.id) + '<div class="s3-wl">' + c.words.map(w => { const [e, j] = w.split('|'), r = D().w[e]; return '<button data-e="' + esc(e) + '"><b>' + esc(e) + '</b><span>' + esc(j) + '</span><i>' + (r ? '●'.repeat(Math.min(4, r[0])) + '○'.repeat(4 - Math.min(4, r[0])) : '○○○○') + '</i></button>'; }).join('') + '</div><button class="ms-pri" id="s3WQ">Start the word quiz</button>', r => { r.querySelectorAll('[data-e]').forEach(b => b.onclick = () => say(b.dataset.e, 'W')); $('s3WQ').onclick = () => { snd('click'); wordQuiz(c.words, c.id); }; }); top(); }
  function wordRoom() {
    const all = allWords(), w = D().w, m = all.filter(x => (w[x.split('|')[0]] || [0])[0] >= 3).length, due = dueWords();
    show(head('🔤 Word Room') + '<div class="s3-res"><b>' + m + ' / ' + all.length + ' words learned</b><p>' + (due.length ? due.length + ' words are waiting for review.' : 'Words come back after 1, 3, 7, and 14 days.') + '</p></div><button class="ms-pri" id="s3Rv">' + (due.length ? '🔁 Review today\'s words' : '🎲 Practice 10 words') + '</button>' + S3.cases.filter(c => D().seen[c.id]).map(c => '<button class="ms-pri sub" data-c="' + c.id + '">' + c.icon + ' ' + c.city + ' (' + c.words.length + ')</button>').join(''), r => {
      $('s3Rv').onclick = () => { snd('click'); const en = x => x.split('|')[0], bx = x => (w[en(x)] || [0])[0]; wordQuiz(Fresh.mix('s3:w', [[due, .6], [all.filter(x => !w[en(x)]), .3], [all.filter(x => w[en(x)] && bx(x) < 3), .1]], 10, en)); };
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
    let pool = S3.lies; if (!final) { let n = 0; PT(1).forEach(c => { if (seen[c.id]) n += names[c.id]; }); if (n < 6) n = 6; pool = doneN(1) === 6 ? S3.lies : S3.lies.slice(0, n).concat(S3.lies.slice(23, 25)); }
    const L = Fresh.take('s3:lie', pool, 10, x => x[0]); let i = 0, ok = 0, life = 3; const ng = [];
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
  function password(p) {
    const two = p === 2, KEY = two ? 'VERIFY' : 'LISTEN', sk = two ? 'pw2' : 'pw', F = two ? S3.p2 : S3;
    const go = () => talk(F.finalIntro, two ? 'The Brass Door' : 'The World Library', LIB(), null, () => { const f = two ? D().fin2 : D().fin; f.tries = (f.tries || 0) + 1; save(); two ? wrongLine(true) : lies(true); }, two ? FIN2_W : FIN_W);
    if (D().seen[sk]) return go();
    show(head(two ? '🚪 The Brass Door' : '🚪 The Locked Door') + '<p class="s3-lead">The door has six empty ' + (two ? 'dials' : 'spaces') + '. Look at your six ' + (two ? 'plates' : 'cards') + '. What is the secret word?</p>' + PT(p).map((c, i) => '<div class="s3-card' + (two ? ' brass' : '') + '"><span>' + (i + 1) + '</span><p>' + esc(c.card) + '</p></div>').join('') + '<div class="s3-pw"><input id="s3Pw" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="_ _ _ _ _ _"><button class="ms-pri" id="s3PwGo">Open</button></div><div id="s3Fb"></div>', () => {
      let n = 0; const t = () => { if ($('s3Pw').value.trim().toUpperCase() === KEY) { D().seen[sk] = 1; save(); snd('unlock'); go(); } else { n++; snd('wrong'); $('s3Fb').innerHTML = '<div class="s3-fb2">' + (n < 2 ? 'The door does not move. Look at the beginning of each card.' : 'Hint: Put the first letters together: ' + KEY.slice(0, 3).split('').join(', ') + '...') + '</div>'; } };
      $('s3PwGo').onclick = t; $('s3Pw').onkeydown = e => { if (e.key === 'Enter') t(); };
    }); top();
  }
  // Find the Wrong Line: 英語の 計算の 中から 最初に まちがえた 行を さがす (Part 2 の 最終決戦 と 練習)
  function wrongLine(final) {
    hush(); const L = Fresh.take('s3:wrong', S3.p2.wrong, 10, x => JSON.stringify(x)); let i = 0, ok = 0, life = 3; const ng = [];
    const step = () => {
      if (final && life <= 0) return talk(S3.p2.finalLose, 'The Tally', LIB(), null, () => home('Check slowly: the question, the units, and the last line. Then try again!'), FIN2_W);
      if (i >= L.length) {
        if (final) { const f = D().fin2; f.won = 1; f.best = Math.max(f.best || 0, ok); save(); try { if (typeof triggerConfetti === 'function') triggerConfetti(); } catch (e) {} snd('unlock'); return talk(S3.p2.finalWin, 'Six Friends', LIB(), null, () => home('🏆 You solved all twelve cases in English! Please check our work.'), FIN2_W); }
        if (ok > (D().wl || 0)) D().wl = ok; save();
        show(head('🧮 Find the Wrong Line') + '<div class="s3-res"><div class="s3-big">' + (ok === L.length ? '🏆' : '🔎') + '</div><b>' + ok + ' / ' + L.length + '</b></div>' + (ng.length ? '<div class="ms-boxw"><b>Remember</b><ul class="s3-chk">' + ng.map(x => '<li>' + esc(x.why) + '</li>').join('') + '</ul></div>' : '') + '<button class="ms-pri" id="s3Ag">Try again</button>', () => { $('s3Ag').onclick = () => { snd('click'); wrongLine(false); }; }); return top();
      }
      const x = L[i];
      show(head((final ? '⚙️ The Tally — ' : '🧮 Find the Wrong Line ') + (i + 1) + ' / ' + L.length) + (final ? '<div class="s3-lie brass">' + TALLY + '<div class="s3-life">' + '❤️'.repeat(life) + '🤍'.repeat(3 - life) + '</div></div>' : '') + '<div class="s3-doc"><p class="s3-calc">' + esc(x.t) + '</p></div><p class="s3-lead"><b>Tap the first wrong line.</b></p><div class="s3-ev">' + x.L.map((t, k) => '<button data-l="' + k + '"><b>' + (k + 1) + '.</b> ' + esc(t) + '</button>').join('') + '</div><div id="s3Fb"></div>', r => r.querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
        const hit = +b.dataset.l === x.i; snd(hit ? 'correct' : 'wrong'); if (hit) ok++; else { life--; ng.push(x); }
        r.querySelectorAll('[data-l]').forEach((y, k) => { y.disabled = true; if (k === x.i) y.classList.add('hit'); else if (y === b) y.classList.add('ng'); });
        $('s3Fb').innerHTML = '<div class="s3-fb2 ' + (hit ? 'ok' : '') + '"><b>' + (hit ? '⭕ You found it!' : '❌ It was line ' + (x.i + 1) + '.') + '</b><br>✏️ ' + esc(x.fix) + '<br>💡 ' + esc(x.why) + '</div><button class="ms-pri" id="s3N">Next ▶</button>'; $('s3N').onclick = () => { snd('click'); i++; step(); }; $('s3Fb').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      })); top();
    };
    step();
  }

  function open(id) { showPage('pageS3'); top(); if (id && C(id)) startCase(id); else home(); }
  function stop() { hush(); const t = $('s3Tip'); if (t) t.classList.remove('show'); }
  try { const pg = $('pageS3'); if (pg) new MutationObserver(() => { if (!pg.classList.contains('active')) stop(); }).observe(pg, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
  return { open: open, stop: stop, _home: home, _spot: spot, _hub: caseHub, _ded: deduce, _lies: lies, _lec: lecRole };
})();
