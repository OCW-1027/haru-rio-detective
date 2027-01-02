/* engine/power.js — 受験力 (分野べつの 能力)・コーナーの おみやげ・今日の リクエスト・志望校 の 土台 (最初の 画面で 読む。画面は engine/pet-exam.js と engine/school.js)
 * すべての 正解は Study.log → Coin.hit → Power.hit(area, ok, sub)。分野が 分かる コーナーは 直前に Power.at('fig', 2) の ように 教える (1問だけ 有効)。
 *   教えない ときは ページの data-fd → コーナー・教科の きまり (AF) で 決める。
 * 能力 = min(99, 4 × √経験)。1問 1、難関・大問 2、単語や 暗算は 0.4〜0.6。同じ 分野で 1日 40 を こえると 3分の1 (いろいろな 分野を まぜる ほうが よく のびる)。
 * 保存 State.v2.pet: cur.jp {分野: 経験}, cur.sc 在学中の 学校, cur.scs {学校: 日}, cur.sx {学校: 直す 問題}, cur.scN 入学式 まだ ／ pw0 {…} 次の 子へ 受けつぐ 経験・たまごの ない 間の 経験
 *   pwT {分野: [解いた, 正解]} (ずっと 残る。保護者レポート) ／ pwD {d, x} きょうの 経験 ／ pq {f, ab} まだ わたして いない「勉強の 力」 ／ gift [] まだ わたして いない おみやげ ／ zu {コーナー: こ数} ／ corD {d, n, g, c} ／ req {d, k, ok} ・ rqH [] ／ scs {学校: 回}
 */
const Power = (function () {
  const SB = { math: ['算数', '#3a7ad0', '🧮', 'in'], sci: ['理科', '#3f9a4a', '🧪', 'pw'], jp: ['国語', '#d0453a', '📖', 'ki'], soc: ['社会', '#d0761a', '🗾', 'br'], eng: ['英語', '#7a4fc0', '🔤', 'ar'] };   // 最後 = いっしょに のびる なかまの 能力 (PET.ab)
  const F = {
    num: ['math', '🔢', '計算・数'], word: ['math', '📝', '文章題'], ratio: ['math', '🍰', '割合・比'], speed: ['math', '🚅', '速さ'], fig: ['math', '📐', '図形'], rule: ['math', '🎲', '規則・場合の 数'],
    phys: ['sci', '⚡', '物理'], chem: ['sci', '⚗️', '化学'], bio: ['sci', '🌿', '生物'], earth: ['sci', '🌋', '地学'],
    goi: ['jp', '🈶', '語句・漢字'], kimari: ['jp', '🧩', '文法'], yomi: ['jp', '🔍', '読解・注意力'],
    geo: ['soc', '🗾', '地理'], his: ['soc', '🏯', '歴史'], civ: ['soc', '⚖️', '公民'],
    voc: ['eng', '🔤', '英単語'], com: ['eng', '🎧', '読む・聞く'],
  };
  const FK = Object.keys(F), fOf = s => FK.filter(k => F[k][0] === s), MAIN = ['math', 'sci', 'jp', 'soc'];
  // コーナー: [絵, 名前, おみやげの 絵, おみやげの 名前, のびる 教科, もらった ときの ひとこと, リクエストの ことば, ひらき方 (hub の id)]
  const CR = {
    juken: ['📚', '4教科 道場', '✏️', '合格 えんぴつ', 'math', 'これで 書くと、字が きりっと するよ!', '', 'juken'],
    eiken: ['🥋', '英検道場', '📻', '英語の ラジオ', 'eng', 'Hello! って 聞こえた!', '', 'eiken'],
    kanken: ['🈴', '漢検道場', '🖌️', '金の 筆', 'jp', '「龍」って 書いて みたい!', '漢字の 成り立ちの 話が 聞きたい!', 'kanken'],
    word: ['🌳', 'ことばの 森', '🍃', 'ことばの 葉', 'eng', '葉っぱに 単語が 書いて ある!', '', ''],
    scilab: ['🧪', '理科 実験室', '🫙', '光る 液体', 'sci', 'しゅわしゅわ… 何が とけて いるの?', '今日は 実験が したいな!', 'scilab'],
    lab: ['🔎', 'ラボ探偵', '🧤', '実験 手ぶくろ', 'sci', 'これで 証拠を つかもう!', '証拠を さがす 話が 聞きたい!', 'lab'],
    wxlab: ['🗺️', '天気図 実技道場', '🍥', '低気圧 あめ', 'sci', 'ぐるぐる… 左まきだ!', '等圧線の 読み方を 教えて!', 'wxlab'],
    wxc: ['🌤️', 'お天気予報 チャレンジ', '🌂', 'にじ色の かさ', 'sci', 'あした 雨でも へいき!', 'あしたの 天気を 当てて ほしい!', 'wxc'],
    scilad: ['🔬', '理科・社会 ラダー', '🔭', '小さな 望遠鏡', 'sci', '土星の 輪が 見えたよ!', '中学生の 理科を のぞいて みたい!', 'scilad'],
    mathw: ['🌏', '算数・数学 ラダー', '🧊', 'ふしぎな 立方体', 'math', '切ると どんな 形に なるかな?', '世界の 子が とく 算数が 見たい!', 'mathworld'],
    indian: ['🇮🇳', 'インド式 計算道場', '🪷', 'はすの 花', 'math', '計算が さらさら 流れるみたい!', '計算の ワザを 見せて!', 'indian'],
    code: ['🔐', '暗号解読局', '🗝️', '暗号の カギ', 'math', 'このカギ、何を 開けるんだろう?', '暗号を といて ほしい!', 'code'],
    chase: ['✈️', '世界追跡', '🧳', '旅の トランク', 'soc', 'シールが いっぱい! 次は どの 国?', '怪盗を 追いかける 話が 聞きたい!', 'world'],
    japan: ['🗾', '日本列島 紀行', '🍡', 'ご当地 だんご', 'soc', 'もちもち! どこの 名物?', '日本の どこかへ 行って きて!', 'japan'],
    time: ['⏳', 'タイムトラベル', '🏺', 'むかしの つぼ', 'soc', '何年前の ものか 当てて!', 'むかしの 人の 話が 聞きたい!', 'time'],
    court: ['⚖️', 'こども裁判所', '🔔', '開廷の ベル', 'soc', '「しずかに!」チリンチリン!', '「異議あり!」を 聞かせて!', 'court'],
    ndet: ['🗞️', 'ニュース探偵', '🗞️', '号外 新聞', 'jp', '事実と 意見、見分けられる?', 'グラフの わなを 見やぶって!', 'news2'],
    wq: ['🌐', '世界の 国 クイズ', '🚩', '世界の 旗', 'soc', 'この 旗、どこの 国?', '新しい 国を 教えて!', 'wq'],
    story: ['📖', 'メイン ストーリー', '💎', '知の カケラ', 'jp', 'きらっ! 色が もどって いく!', 'ブランクとの 対決は どう なった?', 'story'],
    s3: ['🕵️', 'Season 3', '💌', '英語の 手紙', 'eng', 'Dear friend… って 書いて ある!', '英語の 事件の つづきが 気に なる!', 's3'],
    news: ['📰', '英語ニュース', '📮', '外国の 切手', 'eng', '遠い 国から とどいたんだね!', '世界の ニュースを 読んで!', 'newsbox'],
    case: ['🗂️', '事件ファイル', '🎖️', '名探偵の バッジ', 'jp', '「犯人は… きみだ!」なんてね!', '事件を 1つ 解いて ほしい!', 'case'],
    eng: ['🔠', '英語の 練習', '🍪', 'ABC クッキー', 'eng', 'Aから 順番に 食べようっと!', '', 'eng'],
    exam: ['📐', '試験対策', '🎴', '暗記カード', 'sci', 'ペラペラ… もう 1回!', '', 'mathLearn'],
    mini: ['🎮', '学習 ミニゲーム', '🕹️', 'ゲームの メダル', 'math', 'ハイスコア 出た?', '', 'game'],
  };
  const PC = { pageEiken: 'eiken', pageKanken: 'kanken', pageIndian: 'indian', pageMathWorld: 'mathw', pageCodeLab: 'code', pageWorldChase: 'chase', pageLab: 'lab', pageWeatherCh: 'wxc', pageWxLab: 'wxlab', pageSciLab: 'scilab', pageStoryMain: 'story', pageJuken: 'juken', pageS3: 's3', pageNewsBox: 'news', pageWQ: 'wq', pageJapanTrip: 'japan', pageTimeTravel: 'time', pageNews2: 'ndet', pageJustice: 'court', pageMiniLearn: 'mini', pageGame: 'mini', pageFreeQuiz: 'mini', pageMathLearn: 'exam', pageWeaLearn: 'exam', pageScientistsLearn: 'exam', pageEng: 'eng', pageWriting: 'eng', pageGrammar: 'eng', pageComposition: 'eng', pagePhraseDict: 'eng', pageDaily: 'eng', pageNews: 'eng', pageCompound: 'eng', pagePet: '', pageHub: '', pageParent: '' };
  // 分野を 教えない コーナーの きまり (コーナー → 教科の 名前)
  const AF = { s3: 'com', code: 'rule', ndet: 'yomi', lab: 'chem', court: 'civ', math: 'word', mathw: 'num', indian: 'num', science: 'phys', weather: 'earth', english: 'voc', jp: 'goi', kanken: 'goi', lit: 'yomi', soc: 'civ', geo: 'geo', chase: 'geo', hist: 'his', money: 'civ', biz: 'civ', story: 'yomi', case: 'yomi' };
  // 志望校 (精霊の 国の 中学校 — お話の 学校): need 教科の 力 (all = 合格力, each = 4教科 どれも), set 使う 問題, plan [算,理,国,社, 算の大問, 理の大問, 英単語], pass
  const SC = {
    waka: { n: 'わかば 学園', ic: '🌱', c: '#4f9a52', sub: '4教科を ひととおり。はじめての 受験に。', need: { all: 12 }, set: ['ms', 'jk', 'kk', 'so'], plan: [3, 3, 2, 2, 0, 0, 0], pass: .6, b: [], coin: 100 },
    kazu: { n: 'すうり 中学', ic: '📐', c: '#3a6ac0', sub: '算数が 大好きな 子が 集まる。', need: { math: 30 }, set: ['nm', 'ns', 'nj', 'no'], plan: [8, 2, 0, 0, 1, 0, 0], pass: .65, b: ['math'], coin: 200 },
    hosi: { n: 'ほしの 理科 中学', ic: '🔭', c: '#2f8a7a', sub: '屋上に 天文台が ある。実験が 毎日。', need: { sci: 30 }, set: ['nm', 'ns', 'nj', 'no'], plan: [2, 8, 0, 0, 0, 1, 0], pass: .65, b: ['sci'], coin: 200 },
    koto: { n: 'ことのは 中学', ic: '📜', c: '#b0483a', sub: '大きな 図書館と、古い 本の におい。', need: { jp: 30, soc: 25 }, set: ['nm', 'ns', 'nj', 'no'], plan: [0, 0, 8, 5, 0, 0, 0], pass: .7, b: ['jp'], coin: 200 },
    seka: { n: 'せかい 国際 中学', ic: '🌐', c: '#8a5ab8', sub: '世界中の 友だちと 学ぶ。英単語も 出る。', need: { soc: 35, eng: 30 }, set: ['nm', 'ns', 'nj', 'no'], plan: [0, 0, 3, 7, 0, 0, 6], pass: .7, b: ['soc', 'eng'], coin: 250 },
    tepp: { n: 'てっぺん 中学', ic: '🏔️', c: '#a0641a', sub: '山の 上の 最難関。4教科 すべてが 問われる。', need: { all: 50, each: 42 }, set: ['nm', 'ns', 'nj', 'no'], plan: [6, 6, 4, 4, 1, 1, 0], pass: .75, b: ['math', 'sci', 'jp', 'soc'], coin: 500 },
  };
  const D = () => Coin.D(), today = () => Study.today(), lvOf = x => Math.min(99, Math.floor(4 * Math.sqrt(x || 0)));
  function store() { const d = D(), p = d.cur; if (p) { if (!p.jp) { p.jp = d.pw0 || {}; d.pw0 = null; } return p.jp; } return d.pw0 || (d.pw0 = {}); }
  const lv = k => lvOf(store()[k]), avg = L => (L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length) : 0);
  const subj = s => avg(fOf(s).map(lv)), total = () => avg(MAIN.map(subj));
  const need = id => { const n = SC[id].need, o = []; Object.keys(n).forEach(k => { if (k === 'all') o.push(['合格力', total(), n[k], '#c0762a']); else if (k === 'each') { const w = MAIN.slice().sort((a, b) => subj(a) - subj(b))[0]; o.push(['いちばん 低い 教科 (' + SB[w][0] + ')', subj(w), n[k], SB[w][1]]); } else o.push([SB[k][0], subj(k), n[k], SB[k][1]]); }); return o; };
  const ready = id => need(id).every(x => x[1] >= x[2]);
  const weak = s => (s ? fOf(s) : FK.filter(k => MAIN.indexOf(F[k][0]) >= 0)).slice().sort((a, b) => lv(a) - lv(b))[0];

  let pend = null, last = '';
  const at = (f, w) => { pend = F[f] ? [f, w || 1, Date.now()] : null; };
  const pageNow = () => document.querySelector('.page.active');
  function corner(sub) { const p = pageNow(); if (!p) return ''; if (p.id === 'pagePet') return sub === 'vocab' ? 'word' : ''; if (p.id === 'pageMathWorld' && /science|soc/.test((p.dataset || {}).area || '')) return 'scilad'; return p.id in PC ? PC[p.id] : 'case'; }
  function guess(area, sub, c) {
    const p = pageNow(), fd = p && p.dataset && p.dataset.fd; if (F[fd]) return [fd, 1];
    if (area === 'eiken') return sub === 'vocab' ? ['voc', .6] : /^mini/.test(sub || '') ? ['voc', .4] : ['com', 1];
    if (/^mini/.test(sub || '')) return [sub === 'mini_element' ? 'chem' : area === 'soc' ? 'geo' : AF[area], .4];
    if (p && p.id === 'pagePet') return [AF[area], .2];
    return [(c !== 'case' && AF[c]) || AF[area], area === 'kanken' ? .6 : area === 'indian' ? .5 : 1];
  }
  // 1問ごと。もどり値 = のびた 分野の 名前 (お知らせに 出す)
  function hit(area, ok, sub) {
    const d = D(), c = corner(sub), P = pend && Date.now() - pend[2] < 1500 ? pend : guess(area, sub, c), f = P[0]; pend = null; if (ok && c) count(c);
    if (!F[f]) return ''; const T = d.pwT || (d.pwT = {}), t = T[f] || (T[f] = [0, 0]); t[0]++; if (!ok) return ''; t[1]++; last = f; gain(f, P[1]); return F[f][2];
  }
  function gain(f, w) {
    const d = D(), p = d.cur, S = store(), t = today(); if (!d.pwD || d.pwD.d !== t) d.pwD = { d: t, x: {} };
    const x = d.pwD.x[f] || 0, sc = p && p.sc && SC[p.sc]; w *= x >= 40 ? .34 : 1; d.pwD.x[f] = Math.round((x + w) * 100) / 100; if (sc && sc.b.indexOf(F[f][0]) >= 0) w *= 1.2;
    const a = lvOf(S[f]); S[f] = Math.round(((S[f] || 0) + w) * 100) / 100; const b = lvOf(S[f]); if (b === a) return;
    const q = d.pq || (d.pq = { f: {}, ab: {} }); q.f[f] = (q.f[f] || 0) + b - a;
    const n = Math.floor(b / 5) - Math.floor(a / 5), k = SB[F[f][0]][3]; if (n > 0) q.ab[k] = (q.ab[k] || 0) + n;
    if (Math.floor(b / 10) > Math.floor(a / 10)) Coin.toast(F[f][1], '受験力 アップ!', '「' + F[f][2] + '」の 力が ' + Math.floor(b / 10) * 10 + 'に なった', 1);
  }
  const again = () => { if (last) gain(last, 1); };   // 前に まちがえた 問題を 直せた

  // 数学・理科・社会 ラダーの 単元 → [分野, 学習記録の 教科]
  const UF = { ratio: 'e5f e5l e6b ej7 ej8 ej9', speed: 'e5e e6l ej4 ej5 ej6', word: 'e5d e5o e6k ej1 ej2 ej10 ej12', fig: 'e4f e4g e4j e4k e5g e5h e5i e5j e5m e6c e6d e6e e6h', rule: 'e4i e4l e5n e6f e6g e6j ej3 ej11', chem: 'se sf sn ca cb cc cd', bio: 'sl sq sr sb1 sb3 sb4 sb5', earth: 'si sj sk sp sb2 sb6 sb7 sb8' };
  function unit(u) {
    const id = u.id, nm = u.name || ''; if (/^x/.test(id)) return [/^x(h|w|o|t|s)/.test(id) ? 'his' : /^x(g|r|m)/.test(id) ? 'geo' : 'civ', 'soc'];
    const f = Object.keys(UF).find(k => (' ' + UF[k] + ' ').indexOf(' ' + id + ' ') >= 0), sci = typeof SCILAD !== 'undefined' && SCILAD.U.some(x => x.id === id); if (sci) return [f || 'phys', 'science']; if (f) return [f, 'mathw'];
    return [/^e/.test(id) ? 'num' : /図形|おうぎ|四辺形|線分|中点連結|余弦|円|三平方|相似|合同|角|体積|面積|ベクトル|三角|座標|作図|球/.test(nm) ? 'fig' : /確率|場合|数列|関数|データ|規則|グラフ|比例|統計|順列|Σ|漸化|標本|代表値|四分位|n進法/.test(nm) ? 'rule' : /文章|利用/.test(nm) ? 'word' : /割合|濃度/.test(nm) ? 'ratio' : /速さ/.test(nm) ? 'speed' : 'num', 'mathw'];
  }

  // ───── コーナーの おみやげ: 1日 1回、10問 正解か 事件・課題の クリア ─────
  const PER = 10;
  function cd() { const d = D(), t = today(); if (!d.corD || d.corD.d !== t) d.corD = { d: t, n: {}, g: {}, c: {} }; return d.corD; }
  function count(c) { if (!CR[c]) return; const o = cd(); o.n[c] = (o.n[c] || 0) + 1; if (o.n[c] >= PER) gift(c); }
  function gift(c) {
    const d = D(), o = cd(); if (o.g[c] || !CR[c]) return false; o.g[c] = 1; (d.gift = d.gift || []).push(c); if (d.gift.length > 40) d.gift.shift();
    const r = req(), hitR = r && r.k === c && !r.ok; if (hitR) { r.ok = 1; Coin.add(30, true); }
    Coin.toast(CR[c][2], hitR ? 'リクエスト たっせい! コイン +30' : 'おみやげを 見つけた!', '「' + CR[c][3] + '」を なかまに わたそう', !hitR); return true;
  }
  // 事件を 解いた・ノートを 完成した・予報を 出した … (c を 書かなければ いまの ページ)
  function clear(c, f) { try { c = c || corner(); if (!CR[c]) return; const o = cd(); if (!o.c[c]) { o.c[c] = 1; Coin.add(15, true); } if (F[f]) gain(f, 3); gift(c); Coin.save(); } catch (e) {} }

  // ───── 今日の リクエスト: 低い 教科に 効く コーナーを 多めに、さいきんの 5つは よける ─────
  function req() {
    const d = D(), t = today(); if (d.req && d.req.d === t && CR[d.req.k]) return d.req;
    const H = d.rqH || (d.rqH = []), L = Object.keys(CR).filter(k => CR[k][6] && H.indexOf(k) < 0), W = ['math', 'sci'].sort((a, b) => subj(a) - subj(b))[0], n = Coin.dayNo();
    const B = n % 2 ? L.filter(k => CR[k][4] === W) : L, P = B.length ? B : L, k = P[(n * 7 + 3) % P.length]; H.push(k); while (H.length > 5) H.shift();
    return d.req = { d: t, k: k, ok: 0 };
  }
  function openCorner(k) {
    if (k === 'word') return Pack.need(['pet', 'eiken'], () => Pet.open('word')); if (k === 'case') { const L = Hub._items().filter(x => x.cat === 'cases' || /^case_/.test(x.id)), o = L.filter(x => x.total && x.n < x.total), P = o.length ? o : L; return P[Coin.dayNo() % P.length].go(); }
    if (k === 'story') return MainStory.open(1); if (k === 's3') return Season3.open();
    const it = Hub._items().find(x => x.id === CR[k][7]); if (it) it.go();
  }
  // これまでの 勉強の 分 (はじめて 受験力を 見る とき 1回だけ。上げすぎない: 1分野 60 まで)
  function seed() {
    const d = D(); if (d.pwS || !d.cur) return false; d.pwS = 1; const S = store(), A = {}, v = State.v2 || {}, put = (f, n) => { if (F[f]) A[f] = (A[f] || 0) + n; };
    try { const X = Juken._c, c = (v.juken || {}).c || {}; ['ms', 'so', 'kk', 'jk', 'nm', 'ns', 'nj', 'no'].forEach(id => { const R = (c[id] || {}).rec || {}, m = {}; X.UU(id).forEach(u => { m[u.id] = u.f; }); Object.keys(R).forEach(k => put(m[k.split(':')[0]], Math.min(3, R[k][2] || 0) * (X.C[id].nk ? 2 : 1))); });
      const m = {}; Juken._items().r4.U.forEach(u => { m[u.id] = u.f; }); const R = ((v.juken || {}).r4 || {}).rec || {}; Object.keys(R).forEach(k => put(m[k.split(':')[0]], Math.min(3, R[k][2] || 0))); const G = ((v.juken || {}).agri || {}).rec || {}; Object.keys(G).forEach(k => put('geo', Math.min(3, G[k][2] || 0))); } catch (e) {}
    put('voc', Object.keys(((v.eiken || {}).srs) || {}).length * .1); const s = Study.summary(90).sum, n = a => (s[a] || [0, 0])[1]; put('com', n('eiken') * .15); put('goi', n('kanken') * .15); put('num', n('indian') * .15 + n('mathw') * .1); put('geo', (n('geo') + n('chase')) * .2); put('his', n('hist') * .2); put('civ', (n('soc') + n('money') + n('biz')) * .1); put('earth', n('weather') * .2);
    Object.keys(A).forEach(f => { S[f] = Math.round(((S[f] || 0) + Math.min(60, A[f])) * 100) / 100; }); Coin.save(); return Object.keys(A).length > 0;
  }
  const inherit = p => { const o = {}; Object.keys(p.jp || {}).forEach(k => { o[k] = Math.round(p.jp[k] * .3 * 100) / 100; }); D().pw0 = o; };   // 旅立ち: 3割の 経験を 次の 子へ
  const tier = n => (n >= 15 ? 3 : n >= 5 ? 2 : n >= 1 ? 1 : 0);
  return { unit: unit, SB: SB, F: F, FK: FK, CR: CR, SC: SC, MAIN: MAIN, PER: PER, fOf: fOf, lv: lv, lvOf: lvOf, subj: subj, total: total, need: need, ready: ready, weak: weak, at: at, hit: hit, again: again, clear: clear, gift: gift, cd: cd, req: req, open: openCorner, seed: seed, inherit: inherit, tier: tier, store: store, corner: corner };
})();
