/* engine/eiken.js — v2 P7: 英検道場 (2級 / 準1級)
 * 화면: pageEiken. 코너: 単語 (간격반복) / 大問1 (短文空所補充) / リスニング / ライティング (要約·意見)
 * 저장: State.v2.eiken = { srs:{key:[box,due]}, newDay:{d,n,by:{g2:{n,bonus},p1:{n,bonus}}}, p1:{i:[ok,ng]}, listen:{i:[ok,ng]}, write:{id:text} }
 * Dependencies: State, saveState, showPage, sfx, escapeHtml, Hub, data/vocab.js, data/eiken.js
 */
const Eiken = (function () {
  const DAY = 864e5;
  const BOX_DAYS = [0, 1, 2, 4, 7, 15, 30];   // box n 을 맞힌 뒤 다음 출제까지 일수
  const MASTER_BOX = 4;                        // 이 이상이면 「覚えた」
  const NEW_PER_DAY = 30;                       // 1日の 目安 (こえても 1セットに 5語は 新しい 単語が 出る)
  const OFFICIAL = {
    g2: 'https://www.eiken.or.jp/eiken/exam/grade_2/',
    p1: 'https://www.eiken.or.jp/eiken/exam/grade_p1/',
  };

  // ---------- 데이터 ----------
  const POS = [
    { id: 'all', name: 'すべて', icon: '📚' },
    { id: 'v', name: '動詞', icon: '🏃' },
    { id: 'n', name: '名詞', icon: '📦' },
    { id: 'a', name: '形容詞·副詞', icon: '🎨' },
    { id: 'i', name: '熟語', icon: '🔗' },
  ];
  const POS_NAME = { v: '動詞', n: '名詞', a: '形容詞·副詞', i: '熟語' };
  function words(level) {
    const has = n => { try { return Array.isArray(eval(n)); } catch (e) { return false; } };
    const out = [], seen = new Set();
    const add = (en, ja, pos) => { if (!en || seen.has(en)) return; seen.add(en); out.push({ en: en, ja: ja, pos: pos }); };
    if (level === 'p1') {
      const P = typeof EIKEN_P1_POS !== 'undefined' ? EIKEN_P1_POS : { v: '', a: '' };
      const V = new Set(P.v.split(' ')), A = new Set(P.a.split(' '));
      ['G_PRE1_WORDS', 'G_PRE1_WORDS_PLUS', 'G_PRE1_WORDS_PLUS2', 'G_PRE1_WORDS_PLUS3'].filter(has)
        .forEach(n => eval(n).forEach(w => add(w.en, w.ja, V.has(w.en) ? 'v' : A.has(w.en) ? 'a' : (/ /.test(w.en) ? 'i' : 'n'))));
    } else {
      const G = { v: ['G2_VERBS', 'G2_VERBS_PLUS', 'G2_VERBS_PLUS2', 'G2_VERBS_PLUS3'],
        n: ['G2_NOUNS', 'G2_NOUNS_PLUS', 'G2_NOUNS_PLUS2', 'G2_NOUNS_PLUS3'],
        a: ['G2_ADJADV', 'G2_ADJADV_PLUS', 'G2_ADJADV_PLUS2', 'G2_ADJADV_PLUS3'],
        i: ['IDIOMS_G2', 'IDIOMS_G2_PLUS'] };
      Object.keys(G).forEach(p => G[p].filter(has).forEach(n => eval(n).forEach(w => add(w.en, w.ja, p))));
    }
    const X = typeof EIKEN_WORDS !== 'undefined' && EIKEN_WORDS[level];
    if (X) Object.keys(X).forEach(p => X[p].forEach(s => { const k = s.indexOf('|'); add(s.slice(0, k), s.slice(k + 1), p); }));
    return out;
  }
  let cache = {};
  function wordList(level, pos) {
    const all = cache[level] || (cache[level] = words(level));
    return !pos || pos === 'all' ? all : all.filter(w => w.pos === pos);
  }

  function data() {
    if (!State.v2) State.v2 = {};
    const e = State.v2.eiken || (State.v2.eiken = {});
    e.srs = e.srs || {}; e.p1 = e.p1 || {}; e.listen = e.listen || {}; e.write = e.write || {}; e.read = e.read || {};
    if (!e.newDay || e.newDay.d !== today()) e.newDay = { d: today(), n: 0, by: {} };
    // きょうの 新しい 単語の 数は 級ごと (2級で 15語 やっても 準1級の 分は 残る)。古い 記録 (級の 区別なし) は いまの 級の 分に する
    if (!e.newDay.by) { e.newDay.by = {}; e.newDay.by[e.lv === 'p1' ? 'p1' : 'g2'] = { n: e.newDay.n || 0, bonus: e.newDay.bonus || 0 }; }
    return e;
  }
  // n日後の 0時 (n=0 は 今すぐ)。「ちょうど 24時間後」だと 次の日 少し 早く 開くと 復習が 0 に 見えるため
  function dueIn(n) { if (!n) return Date.now(); const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d.getTime(); }
  function today() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function save() { try { saveState(); } catch (e) {} }
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function esc(s) { return escapeHtml(String(s)); }

  // ---------- 음성 ----------
  let voices = [];
  function loadVoices() { try { voices = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); } catch (e) {} }
  if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  const FEMALE = /female|samantha|zira|susan|karen|moira|tessa|victoria|aria|jenny|google us english|serena|fiona/i;
  const MALE = /\bmale|david|daniel|alex|fred|guy|mark|george|james|tom|google uk english male|arthur|rishi/i;
  // ブラウザ音声: 自然な 声 (Natural / Neural / Enhanced / Premium / Google) を 優先
  const GOOD = /natural|neural|enhanced|premium|google|siri/i;
  function voiceFor(role) {
    if (!voices.length) loadVoices();
    const us = voices.filter(v => /en-(US|GB|AU|CA)/i.test(v.lang));
    const base = us.length ? us : voices, good = base.filter(v => GOOD.test(v.name));
    const pool = good.length >= 2 ? good.concat(base.filter(v => !good.includes(v))) : base;
    if (role === 'M') return pool.find(v => MALE.test(v.name)) || pool[1] || pool[0];
    if (role === 'W') return pool.find(v => FEMALE.test(v.name)) || pool[0];
    return pool.find(v => /en-US/i.test(v.lang)) || pool[0];
  }
  // 음성 세대 번호: stopSpeak() 하면 증가 → 이전 세대의 콜백·이어 읽기는 모두 무시 (뒤로 가도 소리가 남는 버그 방지)
  let speakGen = 0;
  function onEikenPage() { const p = document.getElementById('pageEiken'); return !!(p && p.classList.contains('active')); }
  // 再生速度 (練習用)。模試・CBT の 間は 本番と 同じ 1.0 に 固定
  const SPEEDS = [[0.7, '🐢 0.7'], [0.85, '0.85'], [1, '1.0'], [1.15, '1.15'], [1.3, '🐇 1.3']];
  let examMode = false;
  function spd() { if (examMode) return 1; const v = +(data().spd || 1); return v >= 0.5 && v <= 2 ? v : 1; }
  function speedBar() {
    const cur = spd();
    let h = '<div class="ek-spd"><span class="ek-spd-l">🔈 速さ</span>';
    SPEEDS.forEach(([v, l]) => { h += '<button class="ek-spd-b' + (Math.abs(cur - v) < 0.01 ? ' on' : '') + '" data-spd="' + v + '">' + l + '</button>'; });
    return h + '</div>';
  }
  function bindSpeed(root) {
    root.querySelectorAll('[data-spd]').forEach(b => b.onclick = () => {
      sfx('click'); const old = spd(); data().spd = +b.dataset.spd; save();
      // 再生中の 音声にも すぐ 反映 (ブラウザ音声の ときは 次の 文から)
      if (typeof VoicePack !== 'undefined' && VoicePack.rescale) VoicePack.rescale(spd() / old);
      root.querySelectorAll('[data-spd]').forEach(x => x.classList.toggle('on', x === b));
    });
  }
  function speak(text, role, onEnd, rate) {
    const gen = speakGen;
    const end = () => { if (gen === speakGen && onEnd) onEnd(); };
    if (!onEikenPage()) { end(); return; }
    const r = (rate || 0.92) * spd();
    // 事前生成の 高音質音声 (Kokoro) が あれば それを 再生、なければ ブラウザ音声
    if (typeof VoicePack !== 'undefined' && VoicePack.play(text, role || 'N', r / 0.92, end, () => { if (gen === speakGen) tts(text, role, end, r); })) return;
    tts(text, role, end, r);
  }
  function tts(text, role, end, rate) {
    if (!('speechSynthesis' in window)) { end(); return; }
    const u = new SpeechSynthesisUtterance(text);
    const v = voiceFor(role || 'N');
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
    u.rate = rate || 0.92;
    if (role === 'M' && v && !MALE.test(v.name)) u.pitch = 0.75;
    u.onend = end;
    u.onerror = end;
    speechSynthesis.speak(u);
  }
  function stopSpeak() { speakGen++; try { speechSynthesis.cancel(); } catch (e) {} if (typeof VoicePack !== 'undefined') VoicePack.stop(); }
  function speakSeq(items, done) {
    stopSpeak();
    const gen = speakGen;
    let i = 0;
    (function next() {
      if (gen !== speakGen || !onEikenPage()) return;
      if (i >= items.length) { if (done) done(); return; }
      const it = items[i++];
      // mp3 が 止まって 終わりの 合図が 来なくても 先に 進む (リスニングが 固まるのを 防ぐ)
      let fired = false; const adv = () => { if (fired) return; fired = true; clearTimeout(wd); setTimeout(next, 350); };
      const wd = setTimeout(() => { if (gen === speakGen) adv(); }, (it[1].split(/\s+/).length / (1.6 * spd()) + 4) * 1000);
      speak(it[1], it[0], adv);
    })();
  }
  // 다른 화면으로 나가거나 앱이 백그라운드로 가면 즉시 정지
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopSpeak(); });
  window.addEventListener('pagehide', stopSpeak);
  try {
    new MutationObserver(() => { if (!onEikenPage()) { stopSpeak(); cbtStop(); if (typeof EikenInterview !== 'undefined') EikenInterview.stop(); } })
      .observe(document.getElementById('pageEiken') || document.body, { attributes: true, attributeFilter: ['class'] });
  } catch (e) {}

  // ---------- 화면 공통 ----------
  let level = 'g2';
  let view = 'home';
  function area() { return document.getElementById('eikenArea'); }
  // ← ボタンは 1つ 前の 画面へ (問題 → その コーナーの 一覧 → 道場)。一覧に もどる ときは 見ていた 位置 (スクロール) も もどす
  const BACK_NAME = { home: '道場', p1: '大問1', k1: '1級', listen: 'リスニング', read: '長文', write: '作文', mock: '模試', cbt: 'CBT' };
  function header(title, sub, back) {
    back = back || 'home';
    return '<div class="ek-head"><button class="ek-back" data-go="' + back + '">← ' + (BACK_NAME[back] || '道場') + '</button><div><div class="ek-title">' + title + '</div>' + (sub ? '<div class="ek-sub">' + sub + '</div>' : '') + '</div></div>';
  }
  const LISTV = { home: 1, wlist: 1, p1: 1, k1: 1, listen: 1, read: 1, write: 1, mock: 1, cbt: 1, interview: 1 };
  const SCR = {}; let curKey = 'home';
  function ekPage() { return document.getElementById('pageEiken'); }
  function keepScroll() { const p = ekPage(); if (p && LISTV[curKey]) SCR[curKey] = p.scrollTop; }
  function enterSub(name) { keepScroll(); curKey = name; }   // 一覧から 問題画面へ 入る とき
  let inMock = false;   // 模擬試験の 途中 (筆記・リスニング)
  function bindGo(root) {
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
      if (inMock && !confirm('模擬試験を 中断して もどりますか? (ここまでの 答えは 残りません)')) return;
      sfx('click'); stopSpeak(); go(b.dataset.go);
    });
  }
  function go(v) {
    keepScroll();
    const key = v;
    examMode = false; inMock = false; cbtStop(); if (v === 'k1') { k1 = true; v = 'p1'; } else if (v !== 'p1') k1 = false; view = v;
    ({ home: home, vocab: vocab, quiz: quiz, wlist: wlist, p1: part1, listen: listen, write: writeList, read: readList, mock: mockIntro, cbt: cbtIntro, interview: interview }[v] || home)();
    curKey = key;
    const p = ekPage(), y = LISTV[key] ? (SCR[key] || 0) : 0;
    if (p) { p.scrollTop = y; requestAnimationFrame(() => { p.scrollTop = y; }); }
  }

  // ---------- 홈 ----------
  let pos = 'all';
  function dayLv(e) { return e.newDay.by[level] || (e.newDay.by[level] = { n: 0, bonus: 0 }); }
  function newLeftToday(e) { const v = dayLv(e); return Math.max(0, NEW_PER_DAY + (v.bonus || 0) - (v.n || 0)); }
  function vocabStats(lv, p) {
    const e = data(), list = wordList(lv, p), t = Date.now();
    let mastered = 0, learning = 0, due = 0;
    list.forEach(w => { const s = e.srs[lv + ':' + w.en]; if (!s) return; if (s[0] >= MASTER_BOX) mastered++; else learning++; if (s[1] <= t) due++; });
    return { total: list.length, mastered: mastered, learning: learning, due: due, fresh: list.length - mastered - learning };
  }
  function rate(obj) { let ok = 0, ng = 0; Object.values(obj).forEach(r => { ok += r[0]; ng += r[1]; }); return ok + ng ? Math.round(ok * 100 / (ok + ng)) + '%' : '—'; }
  function pct(a, b) { return b ? (a * 100 / b).toFixed(1) : 0; }
  function home() {
    const e = data(), vs = vocabStats(level, pos);
    const plan = sharePlan(e, wordList(level, pos), Date.now());
    let h = '<div class="ek-hero"><div><div class="ek-kicker">コラドン&コラリンの</div><h1 class="ek-h1">英検道場</h1>';
    h += '<div class="ek-levels"><button class="ek-lv' + (level === 'g2' ? ' on' : '') + '" data-lv="g2">2級</button><button class="ek-lv' + (level === 'p1' ? ' on' : '') + '" data-lv="p1">準1級</button></div></div>';
    h += '<img src="assets/img/chars/spirits/korarin_greet_01.webp" alt=""></div>';

    h += '<div class="ek-today"><div class="ek-today-h">単語トレーニング <span class="ek-today-all">' + (level === 'g2' ? '2級' : '準1級') + ' 全 ' + wordList(level).length + '語</span></div>';
    h += '<div class="ek-pos">';
    POS.forEach(p => {
      const st = vocabStats(level, p.id);
      h += '<button class="ek-pos-b' + (pos === p.id ? ' on' : '') + '" data-pos="' + p.id + '"><span class="ek-pos-n">' + p.icon + ' ' + p.name + '</span><span class="ek-pos-c">✅' + st.mastered + ' 📒' + st.learning + ' / ' + st.total + '</span><span class="ek-pos-m"><i style="width:' + pct(st.mastered, st.total) + '%"></i><i class="l" style="width:' + pct(st.learning, st.total) + '%"></i></span></button>';
    });
    h += '</div>';
    h += '<div class="ek-today-row"><span>🔁 復習 <b>' + vs.due + '</b></span><span>🆕 次の セットの 新しい 単語 <b>' + plan.nw + '</b></span><span>✅ 覚えた <b>' + vs.mastered + '</b> / ' + vs.total + '</span></div>';
    h += '<div class="ek-meter"><i style="width:' + pct(vs.mastered, vs.total) + '%"></i><i class="l" style="width:' + pct(vs.learning, vs.total) + '%"></i></div>';
    h += '<div class="ek-today-row ek-today-row2"><span>📒 練習中 <b>' + vs.learning + '</b>語</span><span>📅 きょう 新しく 学んだ <b>' + (dayLv(e).n || 0) + '</b>語</span><span>📚 これまでに 学んだ <b>' + (vs.mastered + vs.learning) + '</b>語</span></div>';
    h += '<p class="ek-small ek-srs-note">✅「覚えた」は 日を あけて 正解を 重ねた 単語 (きょう → 1日後 → 2日後 → 4日後 で 4回 正解)。きょう 正解した 単語は 📒 練習中 に ちゃんと 記録されて、次の 日の 復習で 出てきます。</p>';
    h += '<button class="ek-primary" data-go="vocab">' + (pos === 'all' ? '' : POS_NAME[pos] + 'を ') + 'トレーニング 開始 →</button>';
    h += '<div class="ek-row2"><button class="ek-secondary" data-go="quiz">⚡ 10問 クイズ</button><button class="ek-secondary" data-go="wlist">📋 単語リスト</button></div></div>';

    const g2 = level === 'g2';
    const P1 = SET('p1'); const n = k => SET(k).length;
    const C = [
      { go: 'p1', icon: '✏️', name: '大問1 語句空所補充', sub: P1.length ? P1.length + '問 · 正答率 ' + rate(e[g2 ? 'p1' : 'pp1'] || {}) : '準備中', ok: P1.length > 0 },
      { go: 'listen', icon: '🎧', name: 'リスニング', sub: n('listen') ? n('listen') + '問 · 正答率 ' + rate(REC('listen')) : '準備中', ok: n('listen') > 0 },
      { go: 'write', icon: '📝', name: 'ライティング', sub: n('write') ? '要約 · 意見論述 ' + n('write') + '題' : '準備中', ok: n('write') > 0 },
      { go: 'read', icon: '📖', name: '長文読解', sub: n('read') ? '空所補充 · 内容一致 ' + n('read') + '題 · 解いた ' + SET('read').filter(r => e.read[r.id]).length : '準備中', ok: n('read') > 0 },
      { go: 'interview', icon: '🎤', name: '面接 (二次)', sub: (typeof EIKEN_INTERVIEW !== 'undefined' ? EIKEN_INTERVIEW[level].length + 'カード · ' : '') + (level === 'p1' ? 'ナレーション + 4問' : '音読 + 4問') + ' · 音声認識', ok: typeof EikenInterview !== 'undefined' },
      ...(level === 'p1' && typeof EIKEN_1K_PART1 !== 'undefined' ? [{ go: 'k1', icon: '🎓', name: '1級 チャレンジ (大問1)', sub: EIKEN_1K_PART1.length + '問 · 正答率 ' + rate(e.k1p1 || {}), ok: true }] : []),
      { go: 'cbt', icon: '💻', name: 'S-CBT 本番リハーサル', sub: 'パソコン受験の 画面で 練習 · リスニング 1回・残り時間・見直し・タイピング', ok: true },
      { go: 'mock', icon: '⏱', name: '模擬試験 (本番形式)', sub: '全 ' + mockPlan().n + '回 · ' + (level === 'p1' ? '筆記31問 + 作文2題 + リスニング29問' : '筆記31問 + 作文2題 + リスニング30問'), ok: true },
    ];
    h += '<div class="ek-grid">';
    C.forEach(c => { h += '<button class="ek-card' + (c.ok ? '' : ' off') + '"' + (c.ok ? ' data-go="' + c.go + '"' : ' disabled') + '><span class="ek-card-icon">' + c.icon + '</span><span class="ek-card-name">' + c.name + '</span><span class="ek-card-sub">' + c.sub + '</span></button>'; });
    h += '</div>';
    h += '<div class="ek-note">📚 ここの 問題は すべて 英検の 形式に 合わせた オリジナル問題です。本物の 過去問は 英検の 公式サイトで 解けます → <a href="' + OFFICIAL[level] + '" target="_blank" rel="noopener">' + (g2 ? '2級' : '準1級') + 'の 過去問ページ</a></div>';
    area().innerHTML = h;
    bindGo(area());
    area().querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { sfx('click'); level = b.dataset.lv; data().lv = level; save(); home(); });
    area().querySelectorAll('[data-pos]').forEach(b => b.onclick = () => { sfx('click'); pos = b.dataset.pos; home(); });
  }

  // ---------- 単語 (간격반복) ----------
  let vq = null;
  function buildVocabQueue(only) {
    const e = data(), list = wordList(level, pos), t = Date.now();
    const R = w => e.srs[level + ':' + w.en], P = sharePlan(e, list, t), en = w => w.en;
    // 新しい 単語 + まちがえた 単語 + 復習の 日が 来た 単語。直前の セットに 出た 単語は 出さない (Fresh が 覚えて いる)
    const due = list.filter(w => { const s = R(w); return s && s[1] <= t; }), bad = due.filter(w => R(w)[0] === 0), rev = due.filter(w => R(w)[0] > 0), fresh = list.filter(w => !R(w));
    if (only) return Fresh.take('voc:' + level, fresh, 10, en).map(w => ({ w: w, retry: 0 }));
    const N = P.nw + P.bad + P.rev, size = Math.max(N, Math.min(15, list.length)), wait = list.filter(w => { const s = R(w); return s && s[1] > t; });
    const A = Fresh.order('voc:' + level, bad, en), RC = new Set(Fresh._ring('voc:' + level).slice(-25)), far = L => L.filter(w => !RC.has(w.en));
    let L = byPos(Fresh.order('voc:' + level, fresh, en), P.nw).concat(far(A).slice(0, P.bad), far(Fresh.order('voc:' + level, rev, en)).slice(0, P.rev));
    // 足りない ぶん: 新しい 単語 → 少し 前に やった 単語 (復習の 日は まだ)
    [fresh, far(rev), far(Fresh.order('voc:' + level, wait, en)), due, wait].forEach(M => { const S = new Set(L); (M === fresh ? shuffle(M) : M).forEach(w => { if (L.length < size && !S.has(w)) { S.add(w); L.push(w); } }); });
    Fresh.mark('voc:' + level, L, en);
    return shuffle(L).map(w => ({ w: w, retry: 0 }));
  }
  // 1セットの 中身。復習が たまって いる ときは 復習を 多めに
  function sharePlan(e, list, t) {
    let nf = 0, nb = 0, nr = 0; list.forEach(w => { const s = e.srs[level + ':' + w.en]; if (!s) nf++; else if (s[1] <= t) { if (s[0]) nr++; else nb++; } });
    const many = nr > 40, bad = Math.min(nb, 4), rev = Math.min(nr, many ? 10 : 7), nw = Math.min(nf, Math.max(newLeftToday(e) > 0 ? (many ? 7 : 10) : 5, 15 - bad - rev));   // 1セット 15語 以上
    return { nw: nw, bad: bad, rev: rev };
  }
  // 新しい 単語は 動詞・名詞・形容詞・熟語を まぜて えらぶ (リストの 順では 出さない)
  function byPos(L, n) {
    const G = {}; L.forEach(w => (G[w.pos] || (G[w.pos] = [])).push(w)); const K = shuffle(Object.keys(G)), out = [];
    while (out.length < n && K.some(k => G[k].length)) K.forEach(k => { if (out.length < n && G[k].length) out.push(G[k].shift()); });
    return out;
  }
  // 퀴즈: SRS 와 별도로 아무 단어나 10문 (이미 본 단어 우선 섞기)
  function buildQuizQueue() {
    const e = data(), list = wordList(level, pos);
    const seen = list.filter(w => e.srs[level + ':' + w.en]);
    const R = w => e.srs[level + ':' + w.en];
    return Fresh.mix('voc:' + level, [[seen.filter(w => R(w)[0] < MASTER_BOX), .4], [seen.filter(w => R(w)[0] >= MASTER_BOX), .2], [list.filter(w => !R(w)), .4]], 10, w => w.en).map(w => ({ w: w, retry: 0, quiz: true }));
  }
  function vocab(only) { vq = { list: buildVocabQueue(only === true), i: 0, ok: 0, ng: 0, mode: 'srs' }; vocabQ(); }
  function quiz() { vq = { list: buildQuizQueue(), i: 0, ok: 0, ng: 0, mode: 'quiz' }; vocabQ(); }
  function sub() { return (level === 'g2' ? '2級' : '準1級') + (pos === 'all' ? '' : ' · ' + POS_NAME[pos]); }
  function vocabQ() {
    const root = area(), e = data();
    const title = vq.mode === 'quiz' ? '⚡ 単語クイズ' : '単語トレーニング';
    if (!vq.list.length) {
      const more = vocabStats(level, pos).fresh > 0;
      root.innerHTML = header(title, sub()) + '<div class="ek-box ek-center"><div class="ek-big">🎉</div><p>きょうの 単語は ぜんぶ 終わりました!</p>' +
        (more ? '<button class="ek-primary" id="ekMore">🆕 新しい 単語だけ 10語</button>' : '') +
        '<button class="ek-secondary" data-go="quiz">⚡ 10問 クイズ</button><button class="ek-secondary" data-go="home">道場に もどる</button></div>';
      bindGo(root);
      const m = document.getElementById('ekMore'); if (m) m.onclick = () => { sfx('click'); const d = data(), v = dayLv(d); v.bonus = (v.bonus || 0) + 10; save(); vocab(true); };
      return;
    }
    if (vq.i >= vq.list.length) {
      const more = vq.mode === 'srs' && vocabStats(level, pos).fresh > 0;
      root.innerHTML = header(title, '結果') + '<div class="ek-box ek-center"><div class="ek-big">' + (vq.ng ? '👍' : '🏆') + '</div><p>正解 <b>' + vq.ok + '</b> ・ まちがい <b>' + vq.ng + '</b></p><p class="ek-small">つぎの セットは ちがう 単語が 出ます。まちがえた 単語は 1セット 以上 あけて また 出てきます。</p>' +
        '<button class="ek-primary" data-go="' + (vq.mode === 'quiz' ? 'quiz' : 'vocab') + '">もう1セット</button>' +
        (more ? '<button class="ek-secondary" id="ekMore">🆕 新しい 単語だけ 10語</button>' : '') +
        '<button class="ek-secondary" data-go="home">道場に もどる</button></div>';
      bindGo(root);
      const m = document.getElementById('ekMore'); if (m) m.onclick = () => { sfx('click'); const d = data(), v = dayLv(d); v.bonus = (v.bonus || 0) + 10; save(); vocab(true); };
      return;
    }
    const item = vq.list[vq.i], w = item.w, key = level + ':' + w.en;
    const s = e.srs[key] || [0, 0];
    // 출제 형식: 영→일 / 일→영 (box≥2) / 듣기 (box≥1)
    const r = Math.random();
    const type = s[0] >= 2 && r < 0.35 ? 'ja' : s[0] >= 1 && r > 0.75 ? 'ear' : 'en';
    const okD = x => x.en !== w.en && x.ja !== w.ja;   // 同じ 意味の 単語は 選択肢に 入れない (正解が 2つに 見える)
    const same = wordList(level, w.pos).filter(okD);
    const pool = same.length >= 3 ? same : wordList(level).filter(okD);
    const opts = shuffle([w].concat(shuffle(pool).slice(0, 3)));
    const tag = '<span class="ek-tag">' + POS_NAME[w.pos] + '</span>';
    let h = header(title, (vq.i + 1) + ' / ' + vq.list.length + (vq.mode === 'quiz' ? '' : s[0] ? ' ・ 復習' : ' ・ 🆕 新しい 単語'));
    h += '<div class="ek-box ek-word">' + tag;
    if (type === 'ear') h += '<div class="ek-word-main">🎧</div><button class="ek-speak" id="ekSay">🔊 もう一度</button><div class="ek-word-ask">聞こえた 単語の 意味は?</div>';
    else h += '<div class="ek-word-main">' + esc(type === 'ja' ? w.ja : w.en) + '</div>' + (type === 'en' ? '<button class="ek-speak" id="ekSay">🔊</button>' : '') + '<div class="ek-word-ask">' + (type === 'ja' ? '英語で 言うと?' : '意味は?') + '</div>';
    h += '</div><div class="ek-opts">';
    opts.forEach((o, k) => { h += '<button class="ek-opt" data-k="' + k + '">' + esc(type === 'ja' ? o.en : o.ja) + '</button>'; });
    h += '</div><div id="ekFb"></div>';
    root.innerHTML = h; bindGo(root);
    const say = document.getElementById('ekSay');
    if (say) { say.onclick = () => speak(w.en, 'N'); speak(w.en, 'N'); }
    let done = false;
    root.querySelectorAll('.ek-opt').forEach(b => b.onclick = () => {
      if (done) return; done = true;
      const ok = opts[+b.dataset.k] === w;
      root.querySelectorAll('.ek-opt').forEach((x, k) => { x.disabled = true; if (opts[k] === w) x.classList.add('ok'); });
      if (!ok) b.classList.add('ng');
      sfx(ok ? 'unlock' : 'wrong'); if (typeof Study !== 'undefined') Study.log('eiken', ok, 'vocab'); if (ok) try { Coin.word(); } catch (x) {}
      const d = data(), cur = d.srs[key] || [0, 0];   // 画面を 作った あとに 記録が 読み直されても 正しい 所に 書く
      if (vq.mode === 'quiz') {
        // クイズの まちがいは 「すぐ 復習」に 回すだけ (箱は 下げない → 覚えた 記録が クイズで 消えない)
        if (ok) vq.ok++; else { vq.ng++; if (d.srs[key]) d.srs[key] = [cur[0], Date.now()]; }
      } else {
        if (!d.srs[key]) { d.newDay.n = (d.newDay.n || 0) + 1; dayLv(d).n++; }
        if (ok && !item.retry) { const nb = Math.min(cur[0] + 1, BOX_DAYS.length - 1); d.srs[key] = [nb, dueIn(BOX_DAYS[nb])]; vq.ok++; }
        else if (ok) { d.srs[key] = [Math.max(1, cur[0]), dueIn(1)]; vq.ok++; }
        // まちがい: 覚えた 単語は 1段 下げるだけ (1回の ミスで 0 に もどさない)。まだの 単語は 0 から
        else { d.srs[key] = [cur[0] >= MASTER_BOX ? cur[0] - 1 : 0, Date.now()]; vq.ng++; const left = vq.list.length - vq.i - 1; if (item.retry < 1 && left >= 3) vq.list.splice(vq.i + 1 + Math.min(left, 5 + Math.floor(Math.random() * 4)), 0, { w: w, retry: item.retry + 1 }); }   // 少し あけて 1回だけ もう一度。それでも だめなら 次の 次の セットで
      }
      save();
      speak(w.en, 'N');
      document.getElementById('ekFb').innerHTML = '<div class="ek-fb ' + (ok ? 'ok' : 'ng') + '"><b>' + esc(w.en) + '</b> = ' + esc(w.ja) + '</div><button class="ek-primary" id="ekNext">次へ →</button>';
      document.getElementById('ekNext').onclick = () => { vq.i++; vocabQ(); };
    });
  }

  // ---------- コラドンの「ことばの 森」(engine/pet-word.js) から ----------
  // 道場の トレーニングと 同じ 記録・同じ 決まり。復習の 日が まだの 単語は 正解しても 段を 上げない (1日に 何回も やって 段だけ 進むのを ふせぐ)
  function wordMark(lv, en, ok) {
    const d = data(), key = lv + ':' + en, cur = d.srs[key], t = Date.now();
    if (!cur) { d.newDay.n = (d.newDay.n || 0) + 1; const v = d.newDay.by[lv] || (d.newDay.by[lv] = { n: 0, bonus: 0 }); v.n++; d.srs[key] = ok ? [1, dueIn(BOX_DAYS[1])] : [0, t]; }
    else if (!ok) d.srs[key] = [cur[0] >= MASTER_BOX ? cur[0] - 1 : 0, t];
    else if (cur[1] <= t) { const nb = Math.min(cur[0] + 1, BOX_DAYS.length - 1); d.srs[key] = [nb, dueIn(BOX_DAYS[nb])]; }
    save();
  }
  // 1回分: 新しい 単語 5 (復習が たまって いる 日は 4) + 復習 7〜9。直前に 出た 単語は 出さない
  function wordPick(lv) {
    const e = data(), t = Date.now(), all = wordList(lv), id = 'voc:' + lv, en = w => w.en, R = w => e.srs[lv + ':' + w.en], RC = new Set(Fresh._ring(id).slice(-25)), O = L => Fresh.order(id, L, en).filter(w => !RC.has(w.en));
    const due = all.filter(w => R(w) && R(w)[1] <= t), many = due.length > 40, bad = O(due.filter(w => R(w)[0] === 0)).slice(0, 3), old = O(due.filter(w => R(w)[0] > 0)).slice(0, (many ? 9 : 7) - bad.length), rv = bad.concat(old);
    const nw = byPos(Fresh.order(id, all.filter(w => !R(w)), en), many ? 4 : rv.length < 3 ? 7 : 5);
    if (rv.length + nw.length < 10) O(all.filter(w => R(w) && rv.indexOf(w) < 0)).slice(0, 10 - rv.length - nw.length).forEach(w => rv.push(w));
    Fresh.mark(id, nw.concat(rv), en); return { nw: nw, rv: rv };
  }
  function setLv(v) { level = v === 'p1' ? 'p1' : 'g2'; data().lv = level; save(); }

  // ---------- 単語リスト ----------
  function wlist() {
    const e = data(), list = wordList(level, pos);
    const mark = w => { const s = e.srs[level + ':' + w.en]; if (!s) return ''; if (s[0] >= MASTER_BOX) return '✅'; let d = ''; for (let k = 0; k < MASTER_BOX; k++) d += k < s[0] ? '●' : '○'; return '<span class="ek-dots" title="練習中">' + d + '</span>'; };
    let h = header('📋 単語リスト', sub() + ' · ' + list.length + '語');
    h += '<div class="ek-pos small">';
    POS.forEach(p => { h += '<button class="ek-pos-b' + (pos === p.id ? ' on' : '') + '" data-pos="' + p.id + '"><span class="ek-pos-n">' + p.icon + ' ' + p.name + '</span></button>'; });
    h += '</div>' + speedBar() + '<p class="ek-small">タップすると 発音を 聞けます。✅ 覚えた · ●●○○ 練習中 (● = 正解の 回数、4つで 覚えた)</p><div class="ek-wl">';
    list.forEach((w, i) => { h += '<button class="ek-wl-r" data-i="' + i + '"><span class="ek-wl-m">' + mark(w) + '</span><b>' + esc(w.en) + '</b><span>' + esc(w.ja) + '</span></button>'; });
    h += '</div>';
    area().innerHTML = h; bindGo(area()); bindSpeed(area());
    area().querySelectorAll('[data-pos]').forEach(b => b.onclick = () => { sfx('click'); pos = b.dataset.pos; wlist(); });
    area().querySelectorAll('.ek-wl-r').forEach(b => b.onclick = () => { stopSpeak(); speak(list[+b.dataset.i].en, 'N'); });
  }

  // ---------- 大問1 ----------
  let pq = null, k1 = false;   // k1 = 1級 チャレンジ (準1級の 画面から)
  function SET(kind) {
    const g = { p1: 'EIKEN_G2_PART1', listen: 'EIKEN_G2_LISTEN', read: 'EIKEN_G2_READING', write: 'EIKEN_G2_WRITE' }[kind];
    const n = level === 'p1' ? g.replace('G2', 'P1') : g;
    try { const v = eval(n); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function REC(kind) { const e = data(); const k = level === 'p1' ? 'p_' + kind : kind; return e[k] || (e[k] = {}); }
  function P1SET() { if (k1) return typeof EIKEN_1K_PART1 !== 'undefined' ? EIKEN_1K_PART1 : []; return level === 'p1' ? (typeof EIKEN_P1_PART1 !== 'undefined' ? EIKEN_P1_PART1 : []) : EIKEN_G2_PART1; }
  function P1REC() { const e = data(); if (k1) return e.k1p1 || (e.k1p1 = {}); return level === 'p1' ? (e.pp1 || (e.pp1 = {})) : e.p1; }
  let p1opt = { tag: 'all' };
  function part1() {
    const set = P1SET(), rec = P1REC();
    const tags = ['all'].concat([...new Set(set.map(q => q.tag))]);
    const cnt = t => set.filter(q => t === 'all' || q.tag === t).length;
    const solved = Object.keys(rec).length;
    const wrong = Object.keys(rec).filter(i => rec[i][1] > 0 && rec[i][1] >= rec[i][0]).length;
    let h = header(k1 ? '🎓 1級 チャレンジ' : '✏️ 大問1 語句空所補充', (k1 ? '1級 大問1 体験' : level === 'p1' ? '準1級' : '2級') + ' · 全 ' + set.length + '問');
    if (k1) h += '<div class="ek-box"><p class="ek-small">🎓 1級の 大問1 は 22問、語彙の レベルは 約1万〜1万5千語。準1級より ずっと 難しい 単語ばかり。まちがえても 大丈夫、解説で 覚えよう!</p></div>';
    h += '<div class="ek-box"><div class="ek-today-row"><span>📊 解いた <b>' + solved + '</b> / ' + set.length + '</span><span>🎯 正答率 <b>' + rate(rec) + '</b></span><span>❗ 苦手 <b>' + wrong + '</b></span></div>';
    h += '<div class="ek-meter"><i style="width:' + pct(solved, set.length) + '%"></i></div>';
    h += '<div class="ek-pos small" style="grid-template-columns:repeat(' + tags.length + ',1fr)">';
    tags.forEach(t => { h += '<button class="ek-pos-b' + (p1opt.tag === t ? ' on' : '') + '" data-tag="' + t + '"><span class="ek-pos-n">' + (t === 'all' ? 'すべて' : t) + '</span><span class="ek-pos-c">' + cnt(t) + '問</span></button>'; });
    h += '</div>';
    h += '<button class="ek-primary" id="p1Go10">▶ 10問 チャレンジ</button>';
    h += '<div class="ek-row2"><button class="ek-secondary" id="p1GoWrong"' + (wrong ? '' : ' disabled') + '>❗ 苦手だけ (' + wrong + ')</button><button class="ek-secondary" id="p1GoExam">⏱ 本番形式 ' + (k1 ? 22 : level === 'p1' ? 18 : 17) + '問</button></div></div>';
    area().innerHTML = h; bindGo(area());
    area().querySelectorAll('[data-tag]').forEach(b => b.onclick = () => { sfx('click'); p1opt.tag = b.dataset.tag; part1(); });
    const pool = () => set.map((q, i) => i).filter(i => p1opt.tag === 'all' || set[i].tag === p1opt.tag);
    const rid = 'ek1:' + (k1 ? 'k1' : level), isBad = i => rec[i] && rec[i][1] > 0 && rec[i][1] >= rec[i][0];   // まだの 問題 6割・苦手 3割・正解した 問題 1割。直前の セットの 問題は 出さない
    const start = list => { sfx('click'); enterSub('p1Q'); pq = { list: list, i: 0, ok: 0 }; part1Q(); const pg = ekPage(); if (pg) pg.scrollTop = 0; };
    document.getElementById('p1Go10').onclick = () => { const L = pool(); start(Fresh.mix(rid, [[L.filter(i => !rec[i]), .6], [L.filter(isBad), .3], [L.filter(i => rec[i] && !isBad(i)), .1]], 10)); };
    document.getElementById('p1GoWrong').onclick = () => start(Fresh.take(rid, pool().filter(isBad), 10));
    document.getElementById('p1GoExam').onclick = () => {
      // 本番 비율: 語彙 대부분 + 熟語 몇 개 (+ 2級은 文法)
      if (k1) return start(Fresh.take(rid, set.map((q, i) => i), 22));
      const by = (t, n) => Fresh.take(rid, set.map((q, i) => i).filter(i => set[i].tag === t), n);
      const L = level === 'p1' ? by('語彙', 14).concat(by('熟語', 4)) : by('語彙', 10).concat(by('熟語', 4), by('文法', 3));
      start(L);
    };
  }
  function part1Q() {
    const root = area();
    if (pq.i >= pq.list.length) {
      root.innerHTML = header(k1 ? '🎓 1級 チャレンジ' : '大問1 語句空所補充', '結果', k1 ? 'k1' : 'p1') + '<div class="ek-box ek-center"><div class="ek-big">' + (pq.ok >= 8 ? '🏆' : '💪') + '</div><p>' + pq.list.length + '問中 <b>' + pq.ok + '</b>問 正解</p><p class="ek-small">本番の 大問1は ' + (k1 ? '22' : level === 'p1' ? '18' : '17') + '問。8割 取れれば 合格ペース!</p><button class="ek-primary" data-go="p1">大問1 メニューへ</button><button class="ek-secondary" data-go="home">道場に もどる</button></div>';
      return bindGo(root);
    }
    const qi = pq.list[pq.i], q = P1SET()[qi];
    const order = shuffle([0, 1, 2, 3]);
    let h = header(k1 ? '🎓 1級 チャレンジ' : '大問1 語句空所補充', (pq.i + 1) + ' / ' + pq.list.length + ' ・ ' + q.tag, k1 ? 'k1' : 'p1');
    h += '<div class="ek-box ek-q">' + esc(q.q).replace('( )', '<span class="ek-blank">(　　)</span>') + '</div><div class="ek-opts two">';
    order.forEach((o, k) => { h += '<button class="ek-opt" data-o="' + o + '">' + (k + 1) + '. ' + esc(q.options[o]) + '</button>'; });
    h += '</div><div id="ekFb"></div>';
    root.innerHTML = h; bindGo(root);
    let done = false;
    root.querySelectorAll('.ek-opt').forEach(b => b.onclick = () => {
      if (done) return; done = true;
      const ok = +b.dataset.o === q.answer;
      root.querySelectorAll('.ek-opt').forEach(x => { x.disabled = true; if (+x.dataset.o === q.answer) x.classList.add('ok'); });
      if (!ok) b.classList.add('ng');
      sfx(ok ? 'unlock' : 'wrong'); if (typeof Study !== 'undefined') Study.log('eiken', ok, 'p1'); 
      const rec = P1REC(); const r = rec[qi] || [0, 0]; r[ok ? 0 : 1]++; rec[qi] = r; save();
      if (ok) pq.ok++;
      const full = q.q.replace('( )', q.options[q.answer]);
      document.getElementById('ekFb').innerHTML = '<div class="ek-fb ' + (ok ? 'ok' : 'ng') + '"><div class="ek-fb-h">' + (ok ? '🎉 正解!' : '✗ 正解は ' + esc(q.options[q.answer])) + '</div>' +
        '<div class="ek-fb-en">' + esc(full) + ' <button class="ek-mini" id="ekSay">🔊</button></div><div class="ek-fb-ja">' + esc(q.ja) + '</div><div class="ek-fb-exp">💡 ' + esc(q.exp) + '</div></div>' +
        '<button class="ek-primary" id="ekNext">次へ →</button>';
      document.getElementById('ekSay').onclick = () => speak(full, 'N');
      document.getElementById('ekNext').onclick = () => { pq.i++; part1Q(); };
    });
  }

  // ---------- リスニング ----------
  let lq = null, lpart = 0;
  const LPARTS = () => level === 'p1'
    ? [[1, '会話の 内容一致選択', '2人の 会話を 聞いて 質問に 答える'], [2, '文の 内容一致選択', '説明文を 聞いて 2問 (または 1問) に 答える'], [3, 'Real-Life 形式', 'Situation を 読んでから、放送を 聞いて 行動を 選ぶ']]
    : [[1, '会話の 内容一致選択', '2人の 会話を 聞いて 質問に 答える'], [2, '文の 内容一致選択', '説明文・アナウンスを 聞いて 質問に 答える']];
  // パート 選択 → 10題。part: 0 = ミックス
  function listen(part) {
    if (part === undefined) return listenMenu();
    enterSub('listenQ'); lpart = part;
    const rec = REC('listen'), all = SET('listen');
    const R = i => rec[i] || rec[i + '.0'], isBad = i => { const r = R(i); return r && r[1] > 0 && r[1] >= r[0]; }, P = all.map((x, i) => i).filter(i => !part || all[i].part === part);
    const pick = Fresh.mix('ekls:' + level, [[P.filter(i => !R(i)), .6], [P.filter(isBad), .3], [P.filter(i => R(i) && !isBad(i)), .1]], 10);
    lq = { list: pick, i: 0, ok: 0, total: 0, part: part }; listenQ();
  }
  function listenMenu() {
    const rec = REC('listen'), all = SET('listen');
    const sub = part => { const o = {}; Object.keys(rec).forEach(k => { const it = all[parseInt(k, 10)]; if (it && (!part || it.part === part)) o[k] = rec[k]; }); return o; };
    const cnt = part => all.filter(x => !part || x.part === part).length;
    let h = header('リスニング', 'パートを えらぼう') + '<div class="ek-box"><p class="ek-small">本番と 同じ パート分けで 練習できるよ。苦手な パートを 集中して やってみよう。まちがえた 問題ほど 出やすく なる。</p>' + speedBar() + '<p class="ek-small">速さは 練習用。慣れたら 1.0 (本番の 速さ) や 1.15 で 聞いてみよう。模擬試験は いつも 1.0。</p></div><div class="ek-grid">';
    h += '<button class="ek-card" data-lp="0"><span class="ek-card-icon">🎧</span><span class="ek-card-name">ミックス (全パート)</span><span class="ek-card-sub">' + cnt(0) + '問 · 正答率 ' + rate(sub(0)) + '</span></button>';
    LPARTS().forEach(([n, nm, ds]) => { h += '<button class="ek-card" data-lp="' + n + '"><span class="ek-card-icon">' + ['', '💬', '📢', '🏃'][n] + '</span><span class="ek-card-name">Part ' + n + ' ' + nm + '</span><span class="ek-card-sub">' + ds + '<br>' + cnt(n) + '問 · 正答率 ' + rate(sub(n)) + '</span></button>'; });
    h += '</div>';
    const root = area(); root.innerHTML = h; bindGo(root); bindSpeed(root);
    root.querySelectorAll('[data-lp]').forEach(b => b.onclick = () => { sfx('click'); listen(+b.dataset.lp); });
  }
  // 문항 정규화: 복수 설문 (準1級 Part2 = 1지문 2문) · Situation (Part3 = 문제지에 인쇄, 음성 아님)
  function normListen(item) {
    let lines = item.lines.slice(), situation = '';
    if (lines.length && /^Situation:/i.test(lines[0][1])) { situation = lines[0][1].replace(/^Situation:\s*/i, ''); lines = lines.slice(1); }
    const qs = item.qs || [{ q: item.q, options: item.options, answer: item.answer, exp: item.exp }];
    return { part: item.part, lines: lines, situation: situation, qs: qs };
  }
  // 練習用 プレーヤー: 一時停止・1文 もどる・最初から (文 単位で 再生、止めた 文は 頭から 読み直す)
  let pl = null;
  function plUi() {
    if (!pl) return;
    const $ = id => document.getElementById(id);
    const prog = $('ekPlProg'); if (!prog) return;
    let d = ''; pl.items.forEach((x, k) => { d += '<i class="' + (k < pl.i ? 'done' : k === pl.i && !pl.ended ? 'now' : '') + '"></i>'; });
    prog.innerHTML = d + '<span>' + (pl.ended ? 'おわり' : (pl.i + 1) + ' / ' + pl.items.length + ' 文') + '</span>';
    const pz = $('ekPause'), pv = $('ekPrev'), rs = $('ekRestart');
    if (pz) { pz.disabled = false; pz.textContent = pl.ended ? '▶ もう一度' : pl.paused ? '▶ 続きから' : '⏸ 一時停止'; pz.classList.toggle('on', !pl.paused && !pl.ended); }
    if (pv) pv.disabled = pl.i === 0 && !pl.ended;
    if (rs) rs.disabled = false;
    const w = $('ekWave'); if (w) w.classList.toggle('on', !pl.paused && !pl.ended);
  }
  function plRun() {
    if (!pl) return;
    stopSpeak(); const g = speakGen, me = pl;
    pl.paused = false; pl.ended = false;
    if (pl.i >= pl.items.length) { pl.ended = true; pl.i = pl.items.length; plUi(); const f = pl.onDone; if (f) f(); return; }
    plUi();
    const it = pl.items[pl.i];
    let fired = false; const adv = () => { if (fired) return; fired = true; clearTimeout(wd); if (g !== speakGen || pl !== me || me.paused) return; me.i++; setTimeout(() => { if (g === speakGen && pl === me && !me.paused) plRun(); }, 350); };
    const wd = setTimeout(() => { if (g === speakGen) adv(); }, (it[1].split(/\s+/).length / (1.6 * spd()) + 4) * 1000);
    speak(it[1], it[0], adv);
  }
  function plPause() { if (!pl || pl.ended) return; pl.paused = true; stopSpeak(); plUi(); }
  function plBind() {
    const $ = id => document.getElementById(id);
    if ($('ekPause')) $('ekPause').onclick = () => { if (!pl) return; if (pl.ended) { pl.i = 0; plRun(); } else if (pl.paused) plRun(); else plPause(); };
    if ($('ekPrev')) $('ekPrev').onclick = () => { if (!pl) return; pl.i = Math.max(0, (pl.ended ? pl.items.length : pl.i) - 1); plRun(); };
    if ($('ekRestart')) $('ekRestart').onclick = () => { if (!pl) return; pl.i = 0; plRun(); };
  }
  function listenQ() {
    const root = area(); pl = null;
    if (lq.i >= lq.list.length) {
      root.innerHTML = header('リスニング', '結果', 'listen') + '<div class="ek-box ek-center"><div class="ek-big">🎧</div><p>' + lq.total + '問中 <b>' + lq.ok + '</b>問 正解</p><button class="ek-primary" id="ekLAgain">次の 10題' + (lq.part ? ' (Part ' + lq.part + ')' : '') + '</button><button class="ek-secondary" data-go="listen">パートを えらぶ</button><button class="ek-secondary" data-go="home">道場に もどる</button></div>';
      bindGo(root); document.getElementById('ekLAgain').onclick = () => { sfx('click'); listen(lq.part); }; return;
    }
    const li = lq.list[lq.i], it = normListen(SET('listen')[li]);
    const partName = it.part === 1 ? ' 会話' : it.part === 3 ? ' Real-Life' : ' 説明文';
    let h = header('リスニング', (lq.i + 1) + ' / ' + lq.list.length + ' ・ Part ' + it.part + partName + (it.qs.length > 1 ? ' (' + it.qs.length + '問)' : ''), 'listen');
    if (it.situation) h += '<div class="ek-box ek-situation"><div class="ek-script-h">📄 Situation (問題用紙に 印刷されている 文)</div><p>' + esc(it.situation) + '</p><div class="ek-sit-q">' + esc(it.qs[0].q) + '</div></div>';
    h += '<div class="ek-box ek-center"><div class="ek-listen-ico" id="ekWave">🎧</div><p class="ek-small" id="ekStatus">' + (it.situation ? 'Situation と 質問を 読んだら ▶ (本番は 10秒)' : '▶ を 押して 英語を 聞こう (本番は 1回 だけ!)') + '</p>';
    h += '<button class="ek-primary" id="ekPlay">▶ 再生</button>';
    h += '<div class="ek-player" id="ekPl" hidden><div class="ek-pl-prog" id="ekPlProg"></div><div class="ek-pl-btns"><button class="ek-pl-b" id="ekPrev" disabled>⏮ 1文 もどる</button><button class="ek-pl-b main" id="ekPause" disabled>⏸ 一時停止</button><button class="ek-pl-b" id="ekRestart" disabled>🔁 最初から</button></div></div>';
    h += speedBar() + '<p class="ek-small ek-spd-note">速さは 聞いている 途中でも 変えられるよ。</p></div><div id="ekScr"></div><div id="ekQ"></div>';
    root.innerHTML = h; bindGo(root); bindSpeed(root); plBind();
    let qi = 0, firstDone = false, peeked = false, answered = false;
    // スクリプト: 1回 聞き終わってから 出す。最初は とじて おいて「答える 前に 見ないで」と 書く
    const scriptBox = () => {
      let sc = '<details class="ek-scr" id="ekScrD"><summary>📜 スクリプトを 見る</summary><div class="ek-script">';
      it.lines.forEach((l, k) => { sc += '<p class="ek-sline" data-sl="' + k + '"><b>' + ({ W: '★', M: '☆', N: '' }[l[0]]) + '</b>' + esc(l[1]) + ' <span class="ek-sl-say">🔊</span></p>'; });
      sc += '<div id="ekScrQ"></div><p class="ek-small">文を タップすると その 文だけ 聞けるよ (シャドーイングに)。</p></div></details>';
      const box = document.getElementById('ekScr'); if (!box) return;
      box.innerHTML = '<div class="ek-scr-warn" id="ekScrW">⚠ 答えを 選ぶ 前に スクリプトは 見ないでね。わからない ときは ⏮ や 🔁 で もう一度 聞こう。<br><small>(答える 前に 見ると その 問題は 記録に 入りません)</small></div>' + sc;
      const d = document.getElementById('ekScrD');
      d.addEventListener('toggle', () => { if (d.open && !answered) peeked = true; });
      box.querySelectorAll('[data-sl]').forEach(pp => pp.onclick = () => { plPause(); stopSpeak(); const l = it.lines[+pp.dataset.sl]; speak(l[1], l[0]); });
    };
    const status = t => { const el = document.getElementById('ekStatus'); if (el) el.textContent = t; };
    const finish = () => {
      answered = true;
      const w = document.getElementById('ekScrW'); if (w) { w.className = 'ek-scr-ok'; w.innerHTML = '✅ 答え合わせ: スクリプトを 開いて 聞き取れなかった ところを 確かめよう。'; }
      const sq = document.getElementById('ekScrQ'); if (sq) sq.innerHTML = it.qs.map((q, k) => '<p class="ek-script-q">Q' + (it.qs.length > 1 ? (k + 1) : '') + ': ' + esc(q.q) + '</p>').join('');
      const box = document.createElement('div');
      box.innerHTML = '<button class="ek-primary" id="ekNext">次へ →</button>';
      document.getElementById('ekQ').appendChild(box);
      document.getElementById('ekNext').onclick = () => { stopSpeak(); pl = null; lq.i++; listenQ(); };
    };
    const askQ = () => {
      const q = it.qs[qi], label = it.qs.length > 1 ? 'No. ' + (qi + 1) + ' ' : '';
      const printed = !!it.situation;   // 本番: Part1·2 の 質問は 音声のみ, Part3 は 印刷
      status(printed ? 'Question: ' + q.q : '🔊 質問は 音声のみ (本番と 同じ)。選択肢を 見て 答えよう');
      speak((it.qs.length > 1 ? 'Number ' + (qi + 1) + '. ' : 'Question. ') + q.q, 'N');
      const wrap = document.createElement('div');
      wrap.className = 'ek-lq';
      const qlabel = 'Q' + (it.qs.length > 1 ? (qi + 1) : '') + '. ';
      let qh = '<div class="ek-fb-h ek-qtext">' + qlabel + (printed ? esc(q.q) : '🔊 <button class="ek-mini ek-qsay">質問を もう一度 聞く</button>') + '</div><div class="ek-opts">';
      shuffle(q.options.map((o, k) => k)).forEach((k, j) => { qh += '<button class="ek-opt" data-k="' + k + '">' + (j + 1) + '. ' + esc(q.options[k]) + '</button>'; });
      qh += '</div><div class="ek-lfb"></div>';
      wrap.innerHTML = qh;
      document.getElementById('ekQ').appendChild(wrap);
      const qs2 = wrap.querySelector('.ek-qsay'); if (qs2) qs2.onclick = () => speak(q.q, 'N');
      let done = false;
      wrap.querySelectorAll('.ek-opt').forEach(b => b.onclick = () => {
        if (done) return; done = true; stopSpeak();
        const ok = +b.dataset.k === q.answer;
        wrap.querySelectorAll('.ek-opt').forEach(x => { x.disabled = true; if (+x.dataset.k === q.answer) x.classList.add('ok'); });
        if (!ok) b.classList.add('ng');
        sfx(ok ? 'unlock' : 'wrong'); if (!peeked && typeof Study !== 'undefined') Study.log('eiken', ok, 'listen');
        wrap.querySelector('.ek-qtext').textContent = qlabel + q.q;
        if (!peeked) {
          lq.total++; if (ok) lq.ok++;
          const rec = REC('listen'); const key = it.qs.length > 1 ? li + '.' + qi : li; const r = rec[key] || [0, 0]; r[ok ? 0 : 1]++; rec[key] = r; save();
        }
        wrap.querySelector('.ek-lfb').innerHTML = '<div class="ek-fb ' + (ok ? 'ok' : 'ng') + '"><div class="ek-fb-h">' + (ok ? '🎉 正解!' : '✗ 正解は 「' + esc(q.options[q.answer]) + '」') + (peeked ? ' <small>(スクリプトを 見たので 記録なし)</small>' : '') + '</div><div class="ek-fb-exp">💡 ' + esc(q.exp) + '</div></div>';
        qi++;
        if (qi < it.qs.length) { const myLq = lq, myI = lq.i; setTimeout(() => { if (lq === myLq && lq.i === myI && document.getElementById('ekQ')) askQ(); }, 600); } else finish();
      });
    };
    document.getElementById('ekPlay').onclick = () => {
      document.getElementById('ekPlay').hidden = true; document.getElementById('ekPl').hidden = false;
      status('🔊 聞いています… (本番は 1回だけ。練習では ⏸ ⏮ 🔁 が 使えるよ)');
      pl = { items: it.lines, i: 0, paused: false, ended: false, onDone: () => {
        if (!document.getElementById('ekQ') || firstDone) return;
        firstDone = true; scriptBox(); askQ();
      } };
      plRun();
    };
  }

  // ---------- 長文読解 ----------
  let rf = 'all';   // 長文 一覧の 絞りこみ: all / cloze / content / todo
  function readList() {
    const e = data(), all = SET('read');
    const done = all.filter(r => e.read[r.id]).length;
    let h = header('長文読解', '大問2 (空所補充) · 大問3 (内容一致) ・ 全 ' + all.length + '題 · 解いた ' + done);
    const F = [['all', 'すべて', all.length], ['cloze', '🧩 大問2', all.filter(r => r.type === 'cloze').length], ['content', '🔎 大問3', all.filter(r => r.type === 'content').length], ['todo', '⏳ まだ', all.length - done]];
    h += '<div class="ek-pos small" style="grid-template-columns:repeat(4,1fr)">';
    F.forEach(([id, nm, c]) => { h += '<button class="ek-pos-b' + (rf === id ? ' on' : '') + '" data-rf="' + id + '"><span class="ek-pos-n">' + nm + '</span><span class="ek-pos-c">' + c + '題</span></button>'; });
    h += '</div><div class="ek-grid">';
    const L = all.map((r, i) => [r, i]).filter(([r]) => rf === 'all' || (rf === 'todo' ? !e.read[r.id] : r.type === rf));
    L.sort((x, y) => (y[0].real ? 1 : 0) - (x[0].real ? 1 : 0));
    L.forEach(([r, i]) => {
      const d = e.read[r.id];
      h += '<button class="ek-card' + (r.real ? ' real' : '') + (d ? ' done' : '') + '" data-r="' + i + '"><span class="ek-card-icon">' + (r.type === 'cloze' ? '🧩' : '🔎') + '</span><span class="ek-card-name">' + esc(r.title) + '</span><span class="ek-card-sub">' + (r.real ? '🎯 本番サイズ ・ ' : 'ミニ ・ ') + (r.type === 'cloze' ? '空所補充' : '内容一致 ' + r.questions.length + '問') + (d ? ' ・ 前回 ' + d[0] + '/' + d[1] : '') + '</span></button>';
    });
    h += '</div>';
    area().innerHTML = h; bindGo(area());
    area().querySelectorAll('[data-rf]').forEach(b => b.onclick = () => { sfx('click'); rf = b.dataset.rf; readList(); });
    area().querySelectorAll('[data-r]').forEach(b => b.onclick = () => { sfx('click'); enterSub('readTask'); readTask(+b.dataset.r); const pg = ekPage(); if (pg) pg.scrollTop = 0; });
  }
  function readTask(ri) {
    const r = SET('read')[ri];
    let h = header(esc(r.title), r.type === 'cloze' ? '大問2: 文中の ( ) に 入る ものを 選ぼう' : '大問3: 内容に 合う ものを 選ぼう', 'read');
    h += '<div class="ek-box ek-read">';
    r.paragraphs.forEach(p => { h += '<p class="ek-passage">' + esc(p).replace(/\((\d)\)/g, '<span class="ek-blank">( $1 )</span>') + '</p>'; });
    h += '</div>';
    const orders = r.questions.map(() => shuffle([0, 1, 2, 3]));
    r.questions.forEach((q, qi) => {
      h += '<div class="ek-box ek-rq" data-qi="' + qi + '"><div class="ek-fb-h">' + (r.type === 'cloze' ? esc(q.q) + ' に 入るのは?' : 'Q' + (qi + 1) + '. ' + esc(q.q)) + '</div><div class="ek-opts">';
      orders[qi].forEach((o, k) => { h += '<button class="ek-opt" data-o="' + o + '">' + (k + 1) + '. ' + esc(q.options[o]) + '</button>'; });
      h += '</div><div class="ek-rfb"></div></div>';
    });
    h += '<div id="ekReadEnd"></div>';
    area().innerHTML = h; bindGo(area());
    let answered = 0, ok = 0;
    area().querySelectorAll('.ek-rq').forEach(box => {
      const qi = +box.dataset.qi, q = r.questions[qi];
      let done = false;
      box.querySelectorAll('.ek-opt').forEach(b => b.onclick = () => {
        if (done) return; done = true; answered++;
        const good = +b.dataset.o === q.answer; if (good) ok++; if (typeof Study !== 'undefined') Study.log('eiken', good, 'read'); 
        box.querySelectorAll('.ek-opt').forEach(x => { x.disabled = true; if (+x.dataset.o === q.answer) x.classList.add('ok'); });
        if (!good) b.classList.add('ng');
        sfx(good ? 'unlock' : 'wrong');
        box.querySelector('.ek-rfb').innerHTML = '<div class="ek-fb ' + (good ? 'ok' : 'ng') + '"><div class="ek-fb-h">' + (good ? '🎉 正解!' : '✗ 正解は 「' + esc(q.options[q.answer]) + '」') + '</div><div class="ek-fb-exp">💡 ' + esc(q.exp) + '</div></div>';
        if (answered === r.questions.length) {
          data().read[r.id] = [ok, r.questions.length]; save();
          const RS = SET('read'), e2 = data(); let nx = -1;
          for (let k = 1; k <= RS.length; k++) { const j = (ri + k) % RS.length; if (RS[j].type === r.type && RS[j].real === r.real && !e2.read[RS[j].id]) { nx = j; break; } }
          document.getElementById('ekReadEnd').innerHTML = '<div class="ek-box ek-center"><p>' + r.questions.length + '問中 <b>' + ok + '</b>問 正解</p>' + (nx >= 0 ? '<button class="ek-primary" id="ekReadNext">次の ' + (r.type === 'cloze' ? '空所補充' : '内容一致') + ' →</button>' : '') + '<button class="ek-secondary" data-go="read">長文の 一覧へ</button></div>';
          bindGo(document.getElementById('ekReadEnd'));
          const nb = document.getElementById('ekReadNext'); if (nb) nb.onclick = () => { sfx('click'); readTask(nx); const pg = document.getElementById('pageEiken'); if (pg) pg.scrollTop = 0; };
        }
      });
    });
  }


  // ---------- 模擬試験 (本番と 同じ 問題数・順番) ----------
  // 2級: 大問1 17 / 大問2 2題×3 / 大問3 2題×4 / 作文 要約+意見 / リスニング Part1 15 + Part2 15
  // 準1級: 大問1 18 / 大問2 2題×3 / 大問3 3問+4問 / 作文 要約+意見 / リスニング Part1 12 + Part2 6題×2 + Part3 5
  let mk = null;
  const MOCK = {
    g2: { p1: { '語彙': 10, '熟語': 4, '文法': 3 }, cloze: 2, content: [4, 4], L: [[1, 15, 1], [2, 15, 1]], min: 85, lmin: 25 },
    p1: { p1: { '語彙': 14, '熟語': 4 }, cloze: 2, content: [3, 4], L: [[1, 12, 1], [2, 6, 2], [3, 5, 1]], min: 90, lmin: 30 },
  };
  function pickReading(type, nq) {
    const all = SET('read').filter(r => r.type === type && (type === 'cloze' || r.questions.length >= nq));
    const o = L => Fresh.order('ekrd:' + level, L, r => r.id), real = o(all.filter(r => r.real)), mini = o(all.filter(r => !r.real));
    return real.concat(mini);
  }
  // 固定の 回 (第1回, 第2回 …): 本番サイズの 長文・リスニング・大問1 を 前から 順に 区切って 割り当てる。
  // 新しい 問題は 配列の 後ろに 追加されるので、既存の 回の 中身は 変わらない (回が 増えるだけ)。
  function mockPlan() {
    const C = MOCK[level], set = P1SET(), R = SET('read'), LS = SET('listen');
    const chunk = (pool, size) => { const out = []; for (let i = 0; i + size <= pool.length; i += size) out.push(pool.slice(i, i + size)); return out; };
    const idx = (arr, f) => arr.map((x, i) => i).filter(i => f(arr[i]));
    const p1 = {}; Object.keys(C.p1).forEach(t => { p1[t] = chunk(idx(set, q => q.tag === t), C.p1[t]); });
    const cloze = chunk(idx(R, r => r.real && r.type === 'cloze'), C.cloze);
    const need = {}; C.content.forEach(nq => { need[nq] = (need[nq] || 0) + 1; });
    const content = {}; Object.keys(need).forEach(nq => { content[nq] = chunk(idx(R, r => r.real && r.type === 'content' && r.questions.length === +nq), need[nq]); });
    const L = C.L.map(([part, n, nq]) => chunk(idx(LS, x => x.part === part && (x.qs ? x.qs.length : 1) === nq), n));
    const lens = [cloze.length].concat(Object.values(content).map(c => c.length), Object.values(p1).map(c => c.length), L.map(c => c.length));
    return { n: Math.min.apply(null, lens), p1: p1, cloze: cloze, content: content, L: L };
  }
  function buildFixed(k) {
    const C = MOCK[level], P = mockPlan(), R = SET('read'), W = SET('write');
    const p1 = []; Object.keys(C.p1).forEach(t => p1.push(...P.p1[t][k]));
    const used = {}; const content = C.content.map(nq => { used[nq] = (used[nq] || 0); return R[P.content[nq][k][used[nq]++]]; });
    const lis = []; P.L.forEach(c => lis.push(...c[k]));
    const ws = W.filter(w => w.type === 'summary'), wo = W.filter(w => w.type === 'opinion');
    const rs = seedRand(1000 + k * 7 + (level === 'p1' ? 500 : 0));
    return { level: level, no: k + 1, p1: p1.map(i => ({ i: i, order: rs.shuf([0, 1, 2, 3]) })), cloze: P.cloze[k].map(i => R[i]), content: content, lis: lis,
      wsum: ws[k % Math.max(1, ws.length)], wop: wo[k % Math.max(1, wo.length)], ans: {}, lans: {}, li: 0, t0: Date.now(), stage: 'read', rscore: null };
  }
  function seedRand(seed) { let x = seed >>> 0 || 1; const r = () => { x = (x * 1103515245 + 12345) >>> 0; return x / 4294967296; }; return { shuf: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } }; }
  function buildMock() {
    const C = MOCK[level], set = P1SET();
    const p1 = [];
    Object.keys(C.p1).forEach(t => { p1.push(...Fresh.take('ek1:' + level, set.map((q, i) => i).filter(i => set[i].tag === t), C.p1[t])); });
    const clz = pickReading('cloze', 3).slice(0, C.cloze);
    const used = new Set(); const cnt = [];
    C.content.forEach(nq => { const r = pickReading('content', nq).find(x => !used.has(x.id) && x.questions.length >= nq) || pickReading('content', 3).find(x => !used.has(x.id)); if (r) { used.add(r.id); cnt.push(r); } });
    Fresh.mark('ekrd:' + level, clz.concat(cnt), r => r.id);
    const LS = SET('listen').map((x, i) => [x, i]);
    const lis = [];
    C.L.forEach(([part, n, nq]) => {
      const o = L => Fresh.order('ekls:' + level, L, x => x[1]), pool = o(LS.filter(([x]) => x.part === part && ((x.qs ? x.qs.length : 1) === nq)));
      const fallback = o(LS.filter(([x]) => x.part === part));
      (pool.length >= n ? pool : pool.concat(fallback.filter(f => !pool.includes(f)))).slice(0, n).forEach(([x, i]) => lis.push(i));
    });
    Fresh.mark('ekls:' + level, lis);
    const W = SET('write');
    const wk = w => w.id || w.q || w.topic || JSON.stringify(w).slice(0, 200), wsum = Fresh.pick('ekwr:' + level, W.filter(w => w.type === 'summary'), wk), wop = Fresh.pick('ekwr:' + level, W.filter(w => w.type === 'opinion'), wk);
    return { level: level, p1: p1.map(i => ({ i: i, order: shuffle([0, 1, 2, 3]) })), cloze: clz, content: cnt, lis: lis, wsum: wsum, wop: wop,
      ans: {}, lans: {}, li: 0, t0: Date.now(), stage: 'read', rscore: null };
  }
  function mockIntro() {
    const C = MOCK[level], P = mockPlan(), e = data();
    const hist = (e.mock || []).filter(m => m.lv === level);
    let h = header('⏱ 模擬試験', (level === 'p1' ? '準1級' : '2級') + ' 一次試験 (本番形式) ・ 全 ' + P.n + '回');
    h += '<div class="ek-box"><p class="ek-passage">本番と 同じ 問題数・順番で 解きます。途中で 答えは 出ません (最後に まとめて 採点)。</p><ul class="ek-mock-ul">';
    const nP1 = Object.values(C.p1).reduce((a, b) => a + b, 0);
    h += '<li>📝 筆記 (目安 ' + C.min + '分): 大問1 短文空所補充 ' + nP1 + '問 → 大問2 長文空所補充 2題 → 大問3 長文内容一致 ' + C.content.join('問 + ') + '問</li>';
    h += '<li>✍ 作文: 要約 1題 + 意見論述 1題 (筆記の 時間内)</li>';
    h += '<li>🎧 リスニング (約' + C.lmin + '分): ' + C.L.map(l => 'Part' + l[0] + ' ' + l[1] + (l[2] > 1 ? '題×' + l[2] + '問' : '問')).join(' / ') + ' — 音声は 1回だけ</li></ul>';
    h += '<p class="ek-small">第1回〜第' + P.n + '回は それぞれ 別の 問題 (長文・リスニングが 重ならない)。順番に 受けて 本番の 練習を しよう。</p></div>';
    const agg = {}; hist.filter(m => m.s).slice(-5).forEach(m => Object.keys(m.s).forEach(k => { const v = agg[k] || (agg[k] = [0, 0]); v[0] += m.s[k][0]; v[1] += m.s[k][1]; }));
    h += partBox(agg, 'これまでの パート別 (最近 5回)');
    h += '<div class="ek-grid ek-mock-grid">';
    for (let k = 0; k < P.n; k++) {
      const hs = hist.filter(m => m.n === k + 1), last = hs[hs.length - 1];
      const pc = m => Math.round((m.r[0] + m.l[0]) * 100 / (m.r[1] + m.l[1]));
      const best = hs.length ? Math.max.apply(null, hs.map(pc)) : null;
      h += '<button class="ek-card real' + (hs.length ? ' done' : '') + '" data-mk="' + k + '"><span class="ek-card-icon">' + (hs.length ? (best >= 75 ? '🏅' : '📝') : '⏱') + '</span><span class="ek-card-name">第' + (k + 1) + '回</span><span class="ek-card-sub">' + (last ? '前回 R ' + last.r[0] + '/' + last.r[1] + ' ・ L ' + last.l[0] + '/' + last.l[1] + '<br>ベスト ' + best + '%' : 'まだ 受けていない') + '</span></button>';
    }
    h += '</div>';
    h += '<button class="ek-secondary" id="mkRand">🎲 ランダム模試 (ミニ長文も まぜて 出題)</button>';
    h += '<p class="ek-small">※ 問題は すべて この道場の オリジナル問題です。</p>';
    area().innerHTML = h; bindGo(area());
    area().querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { sfx('click'); enterSub('mockRun'); mk = buildFixed(+b.dataset.mk); mockRead(); });
    document.getElementById('mkRand').onclick = () => { sfx('click'); enterSub('mockRun'); mk = buildMock(); mockRead(); };
  }
  function mins() { return Math.floor((Date.now() - mk.t0) / 60000); }
  function optBtns(name, opts, order, sel) {
    let h = '<div class="ek-opts two">';
    order.forEach((o, k) => { h += '<button class="ek-opt ek-mopt' + (sel === o ? ' sel' : '') + '" data-name="' + name + '" data-o="' + o + '">' + (k + 1) + '. ' + esc(opts[o]) + '</button>'; });
    return h + '</div>';
  }
  function mockRead() {
    inMock = true;
    const set = P1SET();
    let n = 0;
    let h = header('⏱ 模擬試験 ・ 筆記' + (mk.no ? ' 第' + mk.no + '回' : ''), '経過 ' + mins() + '分 / 目安 ' + MOCK[mk.level].min + '分', 'mock');
    h += '<div class="ek-mock-sec">大問1 次の (　) に 入れるのに 最も 適切な ものを 選びなさい。</div>';
    mk.p1.forEach((it, k) => {
      const q = set[it.i]; n++;
      h += '<div class="ek-box ek-mq"><div class="ek-mq-n">(' + n + ')</div><div class="ek-q">' + esc(q.q).replace('( )', '<span class="ek-blank">(　　)</span>') + '</div>' + optBtns('p1_' + k, q.options, it.order, mk.ans['p1_' + k]) + '</div>';
    });
    mk.ro = mk.ro || {};
    const pas = (r, sec) => {
      let x = '<div class="ek-box ek-read"><div class="ek-fb-h">' + esc(r.title) + '</div>';
      r.paragraphs.forEach(p => { x += '<p class="ek-passage">' + esc(p).replace(/\((\d)\)/g, (m, d) => '<span class="ek-blank">( ' + (n + +d) + ' )</span>') + '</p>'; });
      x += '</div>';
      r.questions.forEach((q, qi) => {
        const key = sec + '_' + r.id + '_' + qi; mk.ro[key] = mk.ro[key] || shuffle([0, 1, 2, 3]);
        x += '<div class="ek-box ek-mq"><div class="ek-mq-n">(' + (n + qi + 1) + ')</div>' + (r.type === 'content' ? '<div class="ek-fb-h">' + esc(q.q) + '</div>' : '') + optBtns(key, q.options, mk.ro[key], mk.ans[key]).replace('ek-opts two', 'ek-opts') + '</div>';
      });
      n += r.questions.length;
      return x;
    };
    h += '<div class="ek-mock-sec">大問2 次の 英文を 読み、( ) に 入る 最も 適切な ものを 選びなさい。</div>';
    mk.cloze.forEach(r => { h += pas(r, 'c'); });
    h += '<div class="ek-mock-sec">大問3 次の 英文の 内容に 関して、質問に 対する 最も 適切な 答えを 選びなさい。</div>';
    mk.content.forEach(r => { h += pas(r, 't'); });
    h += '<div class="ek-mock-sec">作文 (要約・意見論述)</div>' + mockWriteHtml();
    h += '<div class="ek-box ek-center"><p id="mkLeft"></p><button class="ek-primary" id="mkToL">筆記を 終えて リスニングへ →</button></div>';
    area().innerHTML = h; bindGo(area());
    const left = () => { const total = document.querySelectorAll('.ek-mq').length; const done = Object.keys(mk.ans).length; document.getElementById('mkLeft').textContent = '解答済み ' + done + ' / ' + total; };
    area().querySelectorAll('.ek-mopt').forEach(b => b.onclick = () => {
      const name = b.dataset.name; mk.ans[name] = +b.dataset.o;
      area().querySelectorAll('.ek-mopt[data-name="' + name + '"]').forEach(x => x.classList.toggle('sel', x === b)); left();
    });
    ['mkSum', 'mkOp'].forEach(id => { const ta = document.getElementById(id); if (!ta) return; const c = document.getElementById(id + 'C'); const w = id === 'mkSum' ? mk.wsum : mk.wop;
      const u = () => { mk[id] = ta.value; const k = wordCount(ta.value); c.textContent = k + ' 語 (目安 ' + w.min + '〜' + w.max + ')'; c.className = 'ek-count ' + (k < w.min ? 'low' : k > w.max ? 'high' : 'good'); }; ta.oninput = u; u(); });
    left();
    document.getElementById('mkToL').onclick = () => {
      const total = document.querySelectorAll('.ek-mq').length, done = Object.keys(mk.ans).length;
      if (done < total && !confirm('未解答が ' + (total - done) + '問 あります。リスニングに 進みますか?')) return;
      mk.rmin = mins(); mk.stage = 'listen'; mk.li = 0; mk.lt0 = Date.now(); mockListen();
    };
  }
  function mockWriteHtml() {
    let h = '';
    [[mk.wsum, 'mkSum'], [mk.wop, 'mkOp']].forEach(([w, id]) => {
      if (!w) return;
      h += '<div class="ek-box"><div class="ek-fb-h">' + (w.type === 'summary' ? '要約' : '意見論述') + '</div>';
      if (w.type === 'summary') w.passage.forEach(p => { h += '<p class="ek-passage">' + esc(p) + '</p>'; });
      else h += '<p class="ek-passage"><b>TOPIC</b><br>' + esc(w.question) + '</p><p class="ek-points"><b>POINTS</b> ' + w.points.map(esc).join(' ・ ') + '</p>';
      h += '<p class="ek-instr">' + esc(w.instruction) + '</p><textarea class="ek-text" id="' + id + '" spellcheck="false" placeholder="ここに 英語で 書こう…">' + esc(mk[id] || '') + '</textarea><div class="ek-count" id="' + id + 'C"></div></div>';
    });
    return h;
  }
  function mockListen() {
    examMode = true; inMock = true;
    const root = area();
    if (mk.li >= mk.lis.length) return mockResult();
    const idx = mk.lis[mk.li], it = normListen(SET('listen')[idx]);
    const partName = it.part === 1 ? '会話' : it.part === 3 ? 'Real-Life' : '説明文';
    let h = header('⏱ 模擬試験 ・ リスニング', 'No. ' + (mk.li + 1) + ' / ' + mk.lis.length + ' ・ Part ' + it.part + ' ' + partName, 'mock');
    if (it.situation) h += '<div class="ek-box ek-situation"><div class="ek-script-h">📄 Situation</div><p>' + esc(it.situation) + '</p><div class="ek-sit-q">' + esc(it.qs[0].q) + '</div></div>';
    mk.lo = mk.lo || {};
    it.qs.forEach((q, qi) => {
      const key = idx + '.' + qi; mk.lo[key] = mk.lo[key] || shuffle([0, 1, 2, 3]);
      h += '<div class="ek-box ek-mq">' + (it.qs.length > 1 ? '<div class="ek-mq-n">No.' + (qi + 1) + '</div>' : '') + (it.situation ? '' : '') + optBtns('L_' + key, q.options, mk.lo[key], mk.lans[key]).replace('ek-opts two', 'ek-opts') + '</div>';
    });
    h += '<div class="ek-box ek-center"><div class="ek-listen-ico" id="ekWave">🎧</div><p class="ek-small" id="ekStatus">' + (it.situation ? '10秒で Situation と 質問を 読もう' : '選択肢に 目を 通そう') + '</p><button class="ek-primary" id="mkNextL" disabled>次へ →</button></div>';
    root.innerHTML = h; bindGo(root);
    root.querySelectorAll('.ek-mopt').forEach(b => b.onclick = () => {
      const key = b.dataset.name.slice(2); mk.lans[key] = +b.dataset.o;
      root.querySelectorAll('.ek-mopt[data-name="' + b.dataset.name + '"]').forEach(x => x.classList.toggle('sel', x === b));
    });
    const next = document.getElementById('mkNextL');
    next.onclick = () => { stopSpeak(); mk.li++; mockListen(); };
    const status = t => { const el = document.getElementById('ekStatus'); if (el) el.textContent = t; };
    const g = speakGen;
    setTimeout(() => {
      if (g !== speakGen || !document.getElementById('mkNextL')) return;
      const wave = document.getElementById('ekWave'); if (wave) wave.classList.add('on');
      status('🔊 放送中… (1回のみ)');
      const seq = it.lines.concat(it.qs.map((q, k) => ['N', (it.qs.length > 1 ? 'Number ' + (k + 1) + '. ' : 'Question. ') + q.q]));
      speakSeq(seq, () => { const w = document.getElementById('ekWave'); if (w) w.classList.remove('on'); status('答えを 選んで 次へ'); const n2 = document.getElementById('mkNextL'); if (n2) n2.disabled = false; });
    }, it.situation ? 10000 : 2500);
  }
  // パート別 正答率 (s1〜s3 = 筆記 大問1〜3, L1〜L3 = リスニング Part1〜3)
  const PART_NAME = { s1: '大問1 語句', s2: '大問2 長文空所', s3: '大問3 内容一致', L1: 'Part1 会話', L2: 'Part2 説明文', L3: 'Part3 Real-Life' };
  const PART_GO = { s1: 'p1', s2: 'read', s3: 'read', L1: 'listen', L2: 'listen', L3: 'listen' };
  function partBox(ps, title) {
    const ks = Object.keys(PART_NAME).filter(k => ps[k] && ps[k][1]);
    if (!ks.length) return '';
    const pc = k => Math.round(ps[k][0] * 100 / ps[k][1]);
    const weak = ks.slice().sort((a, b) => pc(a) - pc(b))[0];
    let h = '<div class="ek-box"><div class="ek-fb-h">📊 ' + title + '</div>';
    ks.forEach(k => { const v = pc(k); h += '<div class="ek-pbar' + (k === weak && v < 80 ? ' weak' : '') + '"><span class="ek-pbar-n">' + PART_NAME[k] + '</span><span class="ek-pbar-t"><i style="width:' + v + '%;background:' + (v >= 75 ? '#3a9a6a' : v >= 60 ? '#e0a42a' : '#d9604a') + '"></i></span><span class="ek-pbar-v">' + v + '%<small> ' + ps[k][0] + '/' + ps[k][1] + '</small></span></div>'; });
    if (pc(weak) < 80) h += '<button class="ek-secondary ek-pbar-go" data-go="' + PART_GO[weak] + '">🎯 いちばん 弱い「' + PART_NAME[weak] + '」を 練習する</button>';
    return h + '</div>';
  }
  function mockResult() {
    stopSpeak(); inMock = false;
    const set = P1SET(), wrong = [], ps = {};
    const tally = (k, ok) => { const v = ps[k] || (ps[k] = [0, 0]); v[1]++; if (ok) v[0]++; };
    let r1 = 0, rTotal = 0;
    mk.p1.forEach((it, k) => { rTotal++; const q = set[it.i], ok = mk.ans['p1_' + k] === q.answer; tally('s1', ok); if (ok) r1++; else wrong.push({ sec: '大問1', q: q.q, a: q.options[q.answer], exp: q.exp }); });
    let r23 = 0;
    [['c', mk.cloze, '大問2', 's2'], ['t', mk.content, '大問3', 's3']].forEach(([sec, L, nm, sk]) => L.forEach(r => r.questions.forEach((q, qi) => { rTotal++; const ok = mk.ans[sec + '_' + r.id + '_' + qi] === q.answer; tally(sk, ok); if (ok) r23++; else wrong.push({ sec: nm, q: r.title + ' — ' + q.q, a: q.options[q.answer], exp: q.exp }); })));
    let lc = 0, lTotal = 0;
    mk.lis.forEach(idx => { const it = normListen(SET('listen')[idx]); it.qs.forEach((q, qi) => { lTotal++; const ok = mk.lans[idx + '.' + qi] === q.answer; tally('L' + it.part, ok); if (ok) lc++; else wrong.push({ sec: 'リスニング Part' + it.part, q: q.q, a: q.options[q.answer], exp: q.exp }); }); });
    const rr = r1 + r23, pr = Math.round(rr * 100 / rTotal), pl = Math.round(lc * 100 / lTotal);
    const e = data(); Power.clear('eiken', 'com'); e.mock = e.mock || []; e.mock.push({ lv: mk.level, n: mk.no || 0, d: today(), r: [rr, rTotal], l: [lc, lTotal], s: ps }); save();
    if (typeof Study !== 'undefined') { for (let i = 0; i < rTotal; i++) Study.log('eiken', i < rr, 'mockR'); for (let i = 0; i < lTotal; i++) Study.log('eiken', i < lc, 'mockL'); }
    try { Coin.add(30); } catch (er) {}
    const judge = p => p >= 75 ? '🟢 合格圏' : p >= 60 ? '🟡 あと少し' : '🔴 要復習';
    let h = header('⏱ 模擬試験 ・ 結果', (mk.level === 'p1' ? '準1級' : '2級') + (mk.no ? ' 第' + mk.no + '回' : ' ランダム') + ' ・ 筆記 ' + (mk.rmin || 0) + '分', mk.wasCbt ? 'cbt' : 'mock');
    h += '<div class="ek-box"><div class="ek-mres"><div><b>' + rr + '</b> / ' + rTotal + '<span>リーディング ' + pr + '% ' + judge(pr) + '</span></div><div><b>' + lc + '</b> / ' + lTotal + '<span>リスニング ' + pl + '% ' + judge(pl) + '</span></div></div>';
    h += '<p class="ek-small">※ 英検の 合否は CSE スコア (技能ごとの 換算) で 決まります。正答率 7〜8割が 一次合格の おおよその 目安です。作文は 下の モデル解答と 比べて 自己採点しよう。</p></div>';
    h += partBox(ps, 'この回の パート別');
    [[mk.wsum, 'mkSum'], [mk.wop, 'mkOp']].forEach(([w, id]) => { if (!w) return; h += '<div class="ek-box ek-model"><div class="ek-fb-h">✍ ' + (w.type === 'summary' ? '要約' : '意見論述') + ' — あなた ' + wordCount(mk[id] || '') + '語</div><p class="ek-mine">' + esc(mk[id] || '(未記入)') + '</p><div class="ek-fb-h">📖 モデル解答</div><p>' + esc(w.model) + '</p></div>'; });
    if (wrong.length) {
      h += '<div class="ek-mock-sec">❗ まちがえた 問題 (' + wrong.length + ')</div>';
      wrong.forEach(w => { h += '<div class="ek-box ek-mw"><div class="ek-small">' + esc(w.sec) + '</div><div class="ek-fb-en">' + esc(w.q) + '</div><div class="ek-fb-h">正解: ' + esc(w.a) + '</div><div class="ek-fb-exp">💡 ' + esc(w.exp) + '</div></div>'; });
    }
    h += '<button class="ek-primary" data-go="' + (mk.wasCbt ? 'cbt' : 'mock') + '">もう一度 受ける</button><button class="ek-secondary" data-go="home">道場に もどる</button>';
    area().innerHTML = h; bindGo(area());
    const p = document.getElementById('pageEiken'); if (p) p.scrollTop = 0;
  }

  // ---------- 💻 S-CBT 本番リハーサル ----------
  // 本番の 順番: スピーキング → リスニング → リーディング → ライティング (公式: eiken.or.jp/s-cbt/test/)
  // リスニング: 音声 1回・残り時間は 表示されない・解答時間が 終わると 次へ。リーディング/ライティング: 右上に 残り時間、時間内は 前に もどって 直せる
  const CBT_T = { g2: { L: 25, RW: 85, S: 15 }, p1: { L: 30, RW: 90, S: 15 } };
  const CBT_ANS_SEC = 10;   // リスニング 1問の 解答時間 (秒)
  let cbtTimer = null, cbtGen = 0;
  function cbtStop() { cbtGen++; if (cbtTimer) { clearInterval(cbtTimer); cbtTimer = null; } const w = area(); if (w) w.classList.remove('ek-wide'); }
  function cbtAlive(g) { return g === cbtGen && onEikenPage() && mk && mk.cbt; }
  function cbtIntro() {
    const T = CBT_T[level], P = mockPlan(), g2 = level === 'g2';
    let h = header('💻 S-CBT 本番リハーサル', (g2 ? '2級' : '準1級') + ' ・ パソコンで 受ける 英検の 練習');
    h += '<div class="ek-box"><div class="ek-fb-h">本番の 流れ (1日で 4技能)</div><ol class="ek-cbt-flow">';
    h += '<li><b>🎤 スピーキング ' + T.S + '分</b> — ヘッドセットの マイクに 向かって 話す (録音)。面接官は いない。</li>';
    h += '<li><b>🎧 リスニング ' + T.L + '分</b> — 選択肢を マウスで クリック。<u>残り時間は 表示されない</u>。音声は 1回。</li>';
    h += '<li><b>📖 リーディング + ✍ ライティング ' + T.RW + '分</b> — 画面の 右上に 残り時間。時間内なら 前の 問題に もどって 直せる。ライティングは 申し込みで 選んだ「タイピング」か「手書き」。</li></ol>';
    h += '<button class="ek-secondary" data-go="interview">🎤 まず スピーキング (面接と 同じ 形式) を 練習する</button></div>';
    h += '<div class="ek-box"><div class="ek-fb-h">🧭 本番の コツ</div><ul class="ek-mock-ul">';
    h += '<li>🎧 音声が 流れる 前に 選択肢を 読んで、何を 聞かれそうか 予想する。答えたら すぐ 次の 選択肢へ。</li>';
    h += '<li>📖 迷ったら「🚩 見直し」を つけて 先へ。最後に「解答状況」で 未解答 0 を 確認 (まちがえても 減点なし → 全部 うめる)。</li>';
    h += '<li>⏱ 時間の 目安 (' + T.RW + '分): 大問1 約10分 → 長文 約35分 → 要約 約15分 → 意見 約20分 → 見直し。</li>';
    h += '<li>⌨ タイピングは 1分に 30文字 くらい 打てれば 十分 (英検 公式の 目安)。</li>';
    h += '<li>🎤 だまって いると 点に ならない。わからなくても 英語で 何か 言う。</li></ul></div>';
    h += '<div class="ek-mock-sec">リハーサルを はじめる (🎧 リスニング → 📖 リーディング → ✍ ライティング)</div>';
    h += '<div class="ek-grid ek-mock-grid">';
    for (let k = 0; k < P.n; k++) h += '<button class="ek-card real" data-cbt="' + k + '"><span class="ek-card-icon">💻</span><span class="ek-card-name">第' + (k + 1) + '回</span><span class="ek-card-sub">模擬試験と 同じ 問題を CBT 画面で</span></button>';
    h += '</div><button class="ek-secondary" id="cbtRand">🎲 ランダム問題で リハーサル</button>';
    area().innerHTML = h; bindGo(area());
    area().querySelectorAll('[data-cbt]').forEach(b => b.onclick = () => { sfx('click'); enterSub('cbtRun'); mk = buildFixed(+b.dataset.cbt); cbtBegin(); });
    document.getElementById('cbtRand').onclick = () => { sfx('click'); enterSub('cbtRun'); mk = buildMock(); cbtBegin(); };
  }
  function cbtBar(sec, mid, right) {
    return '<div class="ek-cbt-bar"><button class="ek-cbt-quit" id="cbtQuit">✕ 中断</button><div class="ek-cbt-sec">' + sec + '</div><div class="ek-cbt-mid">' + (mid || '') + '</div><div class="ek-cbt-time" id="cbtTime">' + (right || '') + '</div></div>';
  }
  function bindQuit() { const q = document.getElementById('cbtQuit'); if (q) q.onclick = () => { if (!confirm('リハーサルを 中断して もどりますか? (記録は 残りません)')) return; cbtStop(); stopSpeak(); go('cbt'); }; }
  function cbtBegin() {
    cbtStop(); mk.cbt = true; mk.li = 0; mk.lo = {}; mk.ro = {}; mk.flag = {};
    area().classList.add('ek-wide');
    let h = cbtBar('🎧 リスニング', '', '') + '<div class="ek-box ek-center ek-cbt-ready"><div class="ek-big">🎧</div><p>リスニングを はじめます。<br>音声は <b>1回だけ</b>。解答時間 (' + CBT_ANS_SEC + '秒) が 終わると 自動で 次の 問題へ 進みます。<br>本番と 同じく 残り時間は 表示されません。</p><p class="ek-small">イヤホンか ヘッドホンを つけよう。速さは 本番 (1.0)。</p><button class="ek-primary" id="cbtGoL">▶ リスニング 開始</button></div>';
    area().innerHTML = h; bindQuit();
    document.getElementById('cbtGoL').onclick = () => { sfx('click'); examMode = true; mk.lt0 = Date.now(); cbtListen(); };
    const p = document.getElementById('pageEiken'); if (p) p.scrollTop = 0;
  }
  function cbtListen() {
    const g = ++cbtGen; examMode = true;
    if (mk.li >= mk.lis.length) return cbtReadStart();
    const idx = mk.lis[mk.li], it = normListen(SET('listen')[idx]);
    let h = cbtBar('🎧 リスニング', 'No. ' + (mk.li + 1) + ' / ' + mk.lis.length + ' ・ Part ' + it.part, '');
    h += '<div class="ek-cbt-body">';
    if (it.situation) h += '<div class="ek-box ek-situation"><div class="ek-script-h">📄 Situation</div><p>' + esc(it.situation) + '</p><div class="ek-sit-q">' + esc(it.qs[0].q) + '</div></div>';
    it.qs.forEach((q, qi) => {
      const key = idx + '.' + qi; mk.lo[key] = mk.lo[key] || shuffle([0, 1, 2, 3]);
      h += '<div class="ek-box ek-cbt-q">' + (it.qs.length > 1 ? '<div class="ek-mq-n">No.' + (mk.li + 1) + '-' + (qi + 1) + '</div>' : '') + '<div class="ek-cbt-opts">';
      mk.lo[key].forEach((o, k) => { h += '<button class="ek-cbt-opt' + (mk.lans[key] === o ? ' sel' : '') + '" data-key="' + key + '" data-o="' + o + '"><span class="ek-cbt-rad"></span><span class="ek-cbt-num">' + (k + 1) + '</span>' + esc(q.options[o]) + '</button>'; });
      h += '</div></div>';
    });
    h += '<div class="ek-cbt-status" id="ekStatus">' + (it.situation ? '📄 Situation と 質問を 読もう' : '👀 選択肢を 読もう') + '</div></div>';
    area().innerHTML = h; bindQuit();
    area().querySelectorAll('.ek-cbt-opt').forEach(b => b.onclick = () => {
      mk.lans[b.dataset.key] = +b.dataset.o;
      area().querySelectorAll('.ek-cbt-opt[data-key="' + b.dataset.key + '"]').forEach(x => x.classList.toggle('sel', x === b));
    });
    const status = t => { const el = document.getElementById('ekStatus'); if (el) el.textContent = t; };
    const next = () => { if (!cbtAlive(g)) return; stopSpeak(); mk.li++; cbtListen(); };
    const answerTime = () => {
      if (!cbtAlive(g)) return;
      status('✏ 解答時間');
      setTimeout(next, CBT_ANS_SEC * 1000 * it.qs.length);
    };
    setTimeout(() => {
      if (!cbtAlive(g)) return;
      status('🔊 放送中… (1回のみ)');
      const seq = it.lines.concat(it.qs.map((q, k) => ['N', (it.qs.length > 1 ? 'Number ' + (k + 1) + '. ' : 'Question. ') + q.q]));
      // 音声が 終わらない 端末でも 止まらないように 長さから 計算した 上限で 次へ
      const words = seq.reduce((n, l) => n + l[1].split(/\s+/).length, 0);
      let fired = false; const once = () => { if (fired) return; fired = true; answerTime(); };
      speakSeq(seq, once);
      setTimeout(() => { if (cbtAlive(g)) once(); }, (words / 1.8 + seq.length * 0.8 + 6) * 1000);
    }, it.situation ? 10000 : 3000);
  }
  // リーディング・ライティング: 1画面 1問、右上に 残り時間、前へ/次へ/見直し/解答状況
  function cbtItems() {
    if (mk.items) return mk.items;
    const set = P1SET(), out = []; let n = 0;
    mk.p1.forEach((it, k) => { n++; out.push({ t: 'p1', key: 'p1_' + k, n: n, sec: '大問1', q: set[it.i], order: it.order }); });
    [['c', mk.cloze, '大問2'], ['t', mk.content, '大問3']].forEach(([sec, L, nm]) => L.forEach(r => {
      const base = n;
      r.questions.forEach((q, qi) => { n++; const key = sec + '_' + r.id + '_' + qi; mk.ro[key] = mk.ro[key] || shuffle([0, 1, 2, 3]); out.push({ t: 'pas', key: key, n: n, sec: nm, r: r, q: q, base: base, order: mk.ro[key] }); });
    }));
    [[mk.wsum, 'mkSum', 'W1'], [mk.wop, 'mkOp', 'W2']].forEach(([w, id, lab]) => { if (w) out.push({ t: 'w', key: id, n: lab, sec: 'ライティング', w: w }); });
    return (mk.items = out);
  }
  function cbtReadStart() {
    cbtStop(); examMode = false; mk.cbt = true; mk.stage = 'read'; mk.ri = 0; mk.t0 = Date.now();
    mk.rwEnd = Date.now() + CBT_T[mk.level].RW * 60000;
    area().classList.add('ek-wide');
    cbtRead();
  }
  function fmtLeft() { const s = Math.max(0, Math.round((mk.rwEnd - Date.now()) / 1000)); return '⏱ 残り ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function cbtRead() {
    const g = ++cbtGen, items = cbtItems(), it = items[mk.ri];
    area().classList.add('ek-wide');
    const answered = x => x.t === 'w' ? wordCount(mk[x.key] || '') > 0 : mk.ans[x.key] !== undefined;
    let h = cbtBar(it.t === 'w' ? '✍ ライティング' : '📖 リーディング', it.sec + ' ・ ' + (it.t === 'w' ? (it.w.type === 'summary' ? '要約' : '意見論述') : '(' + it.n + ')') + ' ・ ' + (mk.ri + 1) + ' / ' + items.length, fmtLeft());
    h += '<div class="ek-cbt-body' + (it.t !== 'p1' ? ' split' : '') + '">';
    if (it.t === 'p1') {
      h += '<div class="ek-box ek-cbt-q"><div class="ek-cbt-instr">次の (　) に 入れるのに 最も 適切な ものを 選びなさい。</div><div class="ek-mq-n">(' + it.n + ')</div><div class="ek-q">' + esc(it.q.q).replace('( )', '<span class="ek-blank">(　　)</span>') + '</div>' + cbtOpts(it) + '</div>';
    } else if (it.t === 'pas') {
      let ps = '<div class="ek-cbt-pane ek-cbt-pas"><div class="ek-fb-h">' + esc(it.r.title) + '</div>';
      it.r.paragraphs.forEach(p => { ps += '<p class="ek-passage">' + esc(p).replace(/\((\d)\)/g, (m, d) => '<span class="ek-blank' + (it.base + +d === it.n ? ' cur' : '') + '">( ' + (it.base + +d) + ' )</span>') + '</p>'; });
      ps += '</div>';
      const instr = it.r.type === 'cloze' ? '( ' + it.n + ' ) に 入る 最も 適切な ものを 選びなさい。' : '本文の 内容に 関して、最も 適切な 答えを 選びなさい。';
      h += ps + '<div class="ek-cbt-pane"><div class="ek-box ek-cbt-q"><div class="ek-cbt-instr">' + instr + '</div><div class="ek-mq-n">(' + it.n + ')</div>' + (it.r.type === 'content' ? '<div class="ek-fb-h">' + esc(it.q.q) + '</div>' : '') + cbtOpts(it) + '</div></div>';
    } else {
      const w = it.w;
      let ps = '<div class="ek-cbt-pane ek-cbt-pas">';
      if (w.type === 'summary') w.passage.forEach(p => { ps += '<p class="ek-passage">' + esc(p) + '</p>'; });
      else ps += '<p class="ek-passage"><b>TOPIC</b><br>' + esc(w.question) + '</p><p class="ek-points"><b>POINTS</b> ' + w.points.map(esc).join(' ・ ') + '</p>';
      ps += '<p class="ek-instr">' + esc(w.instruction) + '</p></div>';
      h += ps + '<div class="ek-cbt-pane"><textarea class="ek-text ek-cbt-text" id="cbtTa" spellcheck="false" autocapitalize="off" autocorrect="off" placeholder="ここに 英語で タイプしよう…">' + esc(mk[it.key] || '') + '</textarea><div class="ek-count" id="cbtCnt"></div></div>';
    }
    h += '</div><div class="ek-cbt-nav"><button class="ek-cbt-nb" id="cbtPrev"' + (mk.ri ? '' : ' disabled') + '>◀ 前へ</button>';
    h += '<button class="ek-cbt-nb flag' + (mk.flag[it.key] ? ' on' : '') + '" id="cbtFlag">🚩 見直し</button>';
    h += '<button class="ek-cbt-nb" id="cbtList">▦ 解答状況</button>';
    h += mk.ri < items.length - 1 ? '<button class="ek-cbt-nb main" id="cbtNext">次へ ▶</button>' : '<button class="ek-cbt-nb main" id="cbtEnd">✔ 解答を 終了</button>';
    h += '</div><div id="cbtPal"></div>';
    area().innerHTML = h; bindQuit();
    const p = document.getElementById('pageEiken'); if (p) p.scrollTop = 0;
    area().querySelectorAll('.ek-cbt-opt').forEach(b => b.onclick = () => {
      mk.ans[it.key] = +b.dataset.o;
      area().querySelectorAll('.ek-cbt-opt').forEach(x => x.classList.toggle('sel', x === b));
    });
    const ta = document.getElementById('cbtTa');
    if (ta) { const c = document.getElementById('cbtCnt'); const u = () => { mk[it.key] = ta.value; const k = wordCount(ta.value); c.textContent = k + ' 語 (目安 ' + it.w.min + '〜' + it.w.max + ')'; c.className = 'ek-count ' + (k < it.w.min ? 'low' : k > it.w.max ? 'high' : 'good'); }; ta.oninput = u; u(); }
    const goTo = i => { sfx('click'); mk.ri = i; cbtRead(); };
    document.getElementById('cbtPrev').onclick = () => { if (mk.ri) goTo(mk.ri - 1); };
    const nx = document.getElementById('cbtNext'); if (nx) nx.onclick = () => goTo(mk.ri + 1);
    const en = document.getElementById('cbtEnd'); if (en) en.onclick = () => cbtFinish(false);
    document.getElementById('cbtFlag').onclick = e => { mk.flag[it.key] = !mk.flag[it.key]; e.currentTarget.classList.toggle('on', !!mk.flag[it.key]); };
    document.getElementById('cbtList').onclick = () => {
      const pal = document.getElementById('cbtPal');
      if (pal.innerHTML) { pal.innerHTML = ''; return; }
      const un = items.filter(x => !answered(x)).length;
      let ph = '<div class="ek-box ek-cbt-palbox"><div class="ek-fb-h">▦ 解答状況 ・ 未解答 ' + un + ' ・ 🚩 ' + items.filter(x => mk.flag[x.key]).length + '</div><div class="ek-cbt-pal">';
      items.forEach((x, i) => { ph += '<button class="ek-cbt-pn' + (answered(x) ? ' done' : '') + (mk.flag[x.key] ? ' flag' : '') + (i === mk.ri ? ' cur' : '') + '" data-pi="' + i + '">' + x.n + '</button>'; });
      ph += '</div><p class="ek-small">■ 解答済み ・ □ 未解答 ・ 🚩 見直し。番号を 押すと その 問題へ。</p><button class="ek-primary" id="cbtEnd2">✔ 解答を 終了する</button></div>';
      pal.innerHTML = ph;
      pal.querySelectorAll('[data-pi]').forEach(b => b.onclick = () => goTo(+b.dataset.pi));
      document.getElementById('cbtEnd2').onclick = () => cbtFinish(false);
      pal.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    if (cbtTimer) clearInterval(cbtTimer);
    cbtTimer = setInterval(() => {
      if (!cbtAlive(g)) return;
      const el = document.getElementById('cbtTime'); if (el) { el.textContent = fmtLeft(); el.classList.toggle('low', mk.rwEnd - Date.now() < 5 * 60000); }
      if (Date.now() >= mk.rwEnd) cbtFinish(true);
    }, 1000);
  }
  function cbtOpts(it) {
    let h = '<div class="ek-cbt-opts">';
    it.order.forEach((o, k) => { h += '<button class="ek-cbt-opt' + (mk.ans[it.key] === o ? ' sel' : '') + '" data-o="' + o + '"><span class="ek-cbt-rad"></span><span class="ek-cbt-num">' + (k + 1) + '</span>' + esc(it.q.options[o]) + '</button>'; });
    return h + '</div>';
  }
  function cbtFinish(timeUp) {
    const items = cbtItems();
    const un = items.filter(x => x.t === 'w' ? !wordCount(mk[x.key] || '') : mk.ans[x.key] === undefined).length;
    if (!timeUp && !confirm(un ? '未解答が ' + un + ' 問 あります。終了して 採点しますか?' : '解答を 終了して 採点しますか?')) return;
    mk.rmin = Math.round((Date.now() - mk.t0) / 60000);
    cbtStop(); stopSpeak(); mk.cbt = false; mk.wasCbt = true;
    if (timeUp) alert('⏱ 時間です。解答を 終了します。');
    mockResult();
  }

  // ---------- ライティング ----------
  function wordCount(t) { return (t.trim().match(/[A-Za-z0-9’'-]+/g) || []).length; }
  function writeList() {
    let h = header('ライティング', level === 'p1' ? '準1級: 要約 1題 (60〜70語) + 意見論述 1題 (120〜150語)' : '2級: 要約 1題 + 意見論述 1題 (各16点)');
    h += '<div class="ek-grid">';
    SET('write').forEach((w, i) => {
      const saved = data().write[w.id];
      h += '<button class="ek-card" data-w="' + i + '"><span class="ek-card-icon">' + (w.type === 'summary' ? '🗜' : '💭') + '</span><span class="ek-card-name">' + esc(w.title) + '</span><span class="ek-card-sub">' + (saved ? '✍ ' + wordCount(saved) + '語 書いた' : w.min + '〜' + w.max + '語') + '</span></button>';
    });
    h += '</div>';
    area().innerHTML = h; bindGo(area());
    area().querySelectorAll('[data-w]').forEach(b => b.onclick = () => { sfx('click'); enterSub('writeTask'); writeTask(+b.dataset.w); });
  }
  function writeTask(i) {
    const w = SET('write')[i], e = data();
    let h = header(esc(w.title), w.type === 'summary' ? '要約問題' : '意見論述', 'write');
    h += '<div class="ek-box">';
    if (w.type === 'summary') w.passage.forEach(p => { h += '<p class="ek-passage">' + esc(p) + '</p>'; });
    else {
      h += '<p class="ek-passage"><b>TOPIC</b><br>' + esc(w.question) + '</p><p class="ek-points"><b>POINTS</b> ' + w.points.map(esc).join(' ・ ') + '</p>';
    }
    h += '<p class="ek-instr">' + esc(w.instruction) + '</p></div>';
    h += '<textarea class="ek-text" id="ekText" spellcheck="false" placeholder="ここに 英語で 書こう…">' + esc(e.write[w.id] || '') + '</textarea>';
    h += '<div class="ek-count" id="ekCount"></div>';
    h += '<div class="ek-row"><button class="ek-secondary" id="ekCheck">✅ 自己チェック</button><button class="ek-secondary" id="ekModel">📖 モデル解答</button><button class="ek-secondary off" disabled title="準備中">🤖 AI添削 (準備中)</button></div>';
    h += '<div id="ekOut"></div>';
    area().innerHTML = h; bindGo(area());
    const ta = document.getElementById('ekText'), cnt = document.getElementById('ekCount');
    const upd = () => {
      const n = wordCount(ta.value);
      cnt.className = 'ek-count ' + (n < w.min ? 'low' : n > w.max ? 'high' : 'good');
      cnt.textContent = n + ' 語 (目安 ' + w.min + '〜' + w.max + ')' + (n < w.min ? ' ・ もう少し' : n > w.max ? ' ・ 長すぎ' : ' ・ ちょうどいい!');
      data().write[w.id] = ta.value; save();
    };
    ta.oninput = upd; upd();
    document.getElementById('ekModel').onclick = () => {
      sfx('click');
      let o = '<div class="ek-box ek-model"><div class="ek-fb-h">📖 モデル解答 (' + wordCount(w.model) + '語) <button class="ek-mini" id="ekSay">🔊</button></div><p>' + esc(w.model) + '</p><div class="ek-fb-h">💡 書き方の コツ</div><ul>';
      w.tips.forEach(t => { o += '<li>' + esc(t) + '</li>'; });
      document.getElementById('ekOut').innerHTML = o + '</ul></div>';
      document.getElementById('ekSay').onclick = () => speak(w.model, 'N');
    };
    document.getElementById('ekCheck').onclick = () => {
      sfx('click');
      const items = w.type === 'summary'
        ? ['内容: 3つの 段落の 要点 (話題・良い点・問題点 など) が すべて 入っている', '構成: 文と 文が However / Also などで 自然に つながっている', '語彙: 本文の 文を そのまま 写さず、自分の 言葉で 言い換えている', '文法: 主語と 動詞が そろい、時制・三単現の s が 正しい']
        : ['内容: 1文目で 自分の 意見 (賛成/反対) が はっきり 分かる', '内容: 理由が 2つあり、それぞれ 具体例や 説明が ある', '構成: First, / Second, / For these reasons, で 組み立てている', '語彙・文法: 同じ 単語の くり返しが 少なく、文法の ミスが ない'];
      let o = '<div class="ek-box"><div class="ek-fb-h">✅ 自己チェック (英検の 4つの 観点)</div>';
      items.forEach((t, k) => { o += '<label class="ek-chk"><input type="checkbox" data-k="' + k + '"> ' + esc(t) + '</label>'; });
      o += '<div class="ek-small" id="ekChkRes">できている 項目に ✓ を 入れよう</div></div>';
      document.getElementById('ekOut').innerHTML = o;
      const boxes = document.querySelectorAll('.ek-chk input');
      boxes.forEach(b => b.onchange = () => {
        const n = [...boxes].filter(x => x.checked).length;
        document.getElementById('ekChkRes').textContent = n + ' / 4 ' + (n === 4 ? '・ 完ぺき! モデル解答とも 比べてみよう' : '・ ✓ が つかない ところを 書き直そう');
      });
    };
  }

  // ---------- 진입 ----------
  function open(lv) {
    if (lv) level = lv; else { const sv = data().lv; if (sv === 'g2' || sv === 'p1') level = sv; }
    showPage('pageEiken');
    go('home');
  }
  function interview() { EikenInterview.open({ area: area, header: header, bindGo: bindGo, speak: speak, stopSpeak: stopSpeak, data: data, save: () => { try { saveState(); } catch (e) {} }, esc: esc }, level); }
  function stopAll() { stopSpeak(); if (typeof EikenInterview !== 'undefined') EikenInterview.stop(); }
  // 音声 生成用: ゲームで 読み上げる 文の 一覧 [役, 文]
  function speechTexts() {
    const out = [], keep = level;
    ['g2', 'p1'].forEach(lv => {
      level = lv;
      SET('listen').forEach(x => { const it = normListen(x); it.lines.forEach(l => out.push([l[0], l[1]])); it.qs.forEach((q, k) => { out.push(['N', (it.qs.length > 1 ? 'Number ' + (k + 1) + '. ' : 'Question. ') + q.q]); out.push(['N', q.q]); }); });
      wordList(lv).forEach(w => out.push(['N', w.en]));
      SET('write').forEach(w => { if (w.model) out.push(['N', w.model]); });
      P1SET().forEach(q => out.push(['N', q.q.replace('( )', q.options[q.answer])]));   // 大問1 の 解説 🔊
    });
    k1 = true; P1SET().forEach(q => out.push(['N', q.q.replace('( )', q.options[q.answer])])); k1 = false;
    level = keep; return out;
  }
  return { open: open, stop: stopAll, _mk: () => mk, _speechTexts: speechTexts, _speak: speak, _vocabStats: vocabStats, _wordList: wordList, _wordMark: wordMark, _wordPick: wordPick, _setLv: setLv };
})();
