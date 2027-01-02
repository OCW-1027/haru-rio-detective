/* engine/pet.js — コラドンと なかまたち (学習コインで 育てる ゲーム)
 * 土台は engine/coin.js (コイン・ミッション・実)、絵は engine/pet-art.js、データは data/pet-data.js (PET)
 * 成長: 実を 食べた 数 1 → 赤ちゃん / 4 → 子ども / 11 → わかもの / 23 → もうすぐ… / 38 → おとな。おとなの 姿は 実の 種類で 決まる (17種)
 * うんち・えいよう・れんしゅう・とくぎ・ゆめ・おはなし・料理は engine/pet-grow.js
 * お世話 (年れい・体重・トイレ・歯みがき・しつけ・びょうき・ともだち・はたけ…) は engine/pet-care.js
 * やさしい 決まり: 死なない・責めない。びょうきは 薬 (無料) で かならず なおる。来ない 日は ねむって 待つ。時間の 制限なし。お金の 支払いも くじの 課金も ない。
 * State.v2.pet に 足す もの: cur { id, kd(kd|kr|sr|mix), sp, nm, st, f{}, n, form, hun, cln, joy, t, lv, eq{}, poo, sl, like[], born, adult(おとなに なった ときの n), gen, pa } ・ old[] (旅立った なかま) ・ item{} ・ food{} ・ ate{} ・ furn[] ・ room ・ forms{} ・ card{} ・ evd (できごとの 日) ・ best{}
 */
const Pet = (function () {
  const C = Coin, FR = C.FR, SP = PetArt.SP, FORM = PetArt.FORM, STEP = [1, 4, 11, 23, 38], STN = ['たまご', '赤ちゃん', 'こども', 'わかもの', 'おとな'], NEXT_EGG = 10;
  const $ = id => document.getElementById(id), rnd = n => Math.floor(Math.random() * n), pick = a => Fresh.any(a), shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => escapeHtml(String(s)), snd = t => { try { sfx(t); } catch (e) {} }, clamp = v => Math.max(0, Math.min(100, v)), save = C.save;
  function D() { const d = C.D(); ['item', 'food', 'ate', 'forms', 'card', 'best'].forEach(k => { d[k] = d[k] || {}; }); d.old = d.old || []; d.furn = d.furn || []; d.room = d.room || 'lib'; d.item.lib = 1; return d; }
  const cur = () => D().cur;
  const foodOf = id => PET.food.find(f => f[0] === id);
  const spOf = p => (p.kd !== 'mix' && SP[p.kd]) || p.sp || SP.kd;
  // 成長の だんかい: 実の 数 → 0〜4 (23 は わかもの の とちゅうの 目印)
  const stage = n => (n >= 38 ? 4 : n >= 11 ? 3 : n >= 4 ? 2 : n >= 1 ? 1 : 0);
  const NEED = [1, 4, 11, 38];
  // 進化の 試験 (engine/gate.js): むずかしさ 2 から。p.gt = 合格した 試験 (2 こども・3 わかもの・4 おとな・5 旅立ち)
  const ripe = p => p.st > 0 && (p.st < 4 ? p.n >= NEED[p.st] : p.n - (p.adult || 38) >= NEXT_EGG), passed = p => C.lvl() === 1 || (p.gt || 0) > p.st, exam = () => Pack.need('juken', () => Juken.open('gate'));
  function newPet(kd, sp, gen, pa) {
    const L = shuffle(PET.food.map(f => f[0]));
    return { id: Date.now(), kd: kd, sp: sp || null, nm: kd === 'mix' ? 'たまごちゃん' : 'ちび' + SP[kd].name, st: 0, f: { math: 0, sci: 0, jp: 0, soc: 0, eng: 0 }, fz: 0, n: 0, form: '', hun: 70, cln: 90, joy: 70, t: Date.now(), lv: 0, eq: {}, poo: 0, sl: 0, like: L.slice(0, 4), dis: L.slice(4, 5), kn: {}, born: Study.today(), gen: gen || 1, pa: pa || null };
  }
  // 実の 種類 → おとなの 姿
  function formOf(p) {
    const f = p.f, K = Object.keys(f), v = K.map(k => f[k]), mn = Math.min.apply(null, v), mx = Math.max.apply(null, v);
    if (mn >= 6 && mx - mn <= 4) return 'king';
    if (p.fz >= 10 && f.math >= 8 && f.sci >= 8) return 'hero';
    const s = K.slice().sort((a, b) => f[b] - f[a]); if (!f[s[0]]) return 'jp';
    return f[s[0]] >= f[s[1]] * 2 ? s[0] : [s[0], s[1]].sort().join('+');
  }
  const mood = p => (p.sl ? 'sleep' : p.ill || p.hun < 30 || p.cln < 25 ? 'sad' : p.joy > 75 ? 'open' : 'ok');
  const art = (p, o, size) => PetArt.draw(Object.assign({ sp: spOf(p), st: p.st, mood: mood(p), form: p.st === 4 ? p.form : '', eq: p.st >= 2 ? p.eq : {} }, o || {}), size);
  // 時間が たった 分 (さがりすぎない: 20 で 止まる)
  function pass() {
    const p = cur(); if (!p || !p.st || D().care) { if (p) p.t = Date.now(); return 0; }
    const h = Math.max(0, (Date.now() - p.t) / 36e5); if (h < 0.05) return 0; const k = p.sl ? 0.4 : 1, dn = (v, r) => Math.max(Math.min(v, 20), v - h * r * k);
    p.hun = dn(p.hun, 5); p.cln = dn(p.cln, 3.5); p.joy = dn(p.joy, 4); p.poo = Math.min(3, p.poo + (h >= 3 ? Math.floor(h / 3) : Math.random() < h / 3 ? 1 : 0)); if (h > 20) { p.hun = Math.max(p.hun, 45); p.cln = Math.max(p.cln, 45); p.joy = Math.max(p.joy, 50); p.poo = Math.min(1, p.poo); }   // 長い 間 来なくても 責めない: ねむって 待って いた
    p.t = Date.now(); return h;
  }
  const love = n => { const p = cur(), a = Math.floor(p.lv / 25); p.lv += n; if (Math.floor(p.lv / 25) > a) { C.add(15); setTimeout(() => say('なかよし レベルが ' + (a + 2) + 'に なったよ! これ あげる! (コイン +15)', 'happy'), 900); } };

  // ───── 画面 ─────
  let timer = 0, mt = 0, wander = 0, pulse = 0, tab = 'form';
  const page = () => $('pagePet'), area = () => $('petArea');
  function stop() { clearTimeout(mt); clearInterval(timer); clearInterval(wander); clearInterval(pulse); if (game) { game.stop(); game = null; } Word.stop(); }
  function view(h, f) { stop(); page().querySelectorAll('.pt-ov').forEach(o => o.remove()); area().innerHTML = h; const p = page(); if (p) p.scrollTop = 0; area().querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { snd('click'); go(b.dataset.pg); }); if (f) f(area()); }
  const top = (t, back) => '<div class="pt-top"><button class="jk-back" data-back data-pg="' + (back || 'home') + '" aria-label="もどる">←</button><b>' + t + '</b><span class="pt-coin no-furi">🪙 ' + D().coin + '</span></div>';
  function go(v) { BackNav.route('pagePet', v); const [k, a] = v.split(':'); ({ home: home, food: food, shop: shop, wear: wear, play: play, trip: trip, album: album, fruit: fruit, game: startGame, part: partner, furn: decorate, egg: eggs, help: help }[k] || Care.pages[k] || Grow.pages[k] || Word.pages[k] || Exam.pages[k] || home)(a); }
  let toastT = 0;
  function say(t, m, ms) {
    const b = $('ptSay'); if (!b) return; const p = cur(); b.innerHTML = esc(t.replace(/\{n\}/g, p.nm)); b.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => b.classList.remove('show'), ms || 3600);
    if (m) face(m, 1800);
  }
  function face(m, ms) { const e = $('ptPet'); if (!e || !cur()) return; e.innerHTML = art(cur(), { mood: m }); clearTimeout(mt); mt = setTimeout(() => { const x = $('ptPet'); if (x) x.innerHTML = art(cur()); }, ms || 1500); }
  function anim(c, ms) { const e = $('ptPet'); if (!e) return; e.classList.remove('jump', 'shake', 'spin'); void e.offsetWidth; e.classList.add(c); setTimeout(() => e.classList.remove(c), ms || 700); }
  function pop(txt, n) { const r = $('ptRoom'); if (!r) return; for (let i = 0; i < (n || 5); i++) { const s = document.createElement('span'); s.className = 'pt-pop'; s.textContent = txt; s.style.left = 50 + (Math.random() - 0.5) * 34 + '%'; s.style.animationDelay = i * 0.09 + 's'; r.appendChild(s); setTimeout(() => s.remove(), 1700); } }
  const barH = (i, n, v, c) => '<div class="pt-st" title="' + n + '"><span>' + i + '</span><i><i style="width:' + Math.round(v) + '%;background:' + (v < 30 ? '#e0603a' : c) + '"></i></i></div>';
  function bars() { const p = cur(), e = $('ptBars'); if (e) e.innerHTML = barH('🍙', 'おなか', p.hun, '#f0a030') + barH('🫧', 'きれい', p.cln, '#4aa8d8') + barH('💛', 'ごきげん', p.joy, '#e86a9a'); }

  function roomBg(id, night) {
    const W = { lib: ['#f3dfbd', '#c98f55'], sky: ['#a9dcf7', '#ffffff'], wood: ['#cfeab8', '#7fb56a'], wa: ['#f1ead6', '#c9d29a'], sea: ['#5fb7dd', '#f0dca8'], snow: ['#cfe4f5', '#ffffff'], sweet: ['#ffdfe9', '#f7b8c9'], space: ['#1d2350', '#8f97b8'] }[id] || ['#f3dfbd', '#c98f55'];
    let g = '<rect width="400" height="300" fill="' + W[0] + '"/>';
    const cl = (x, y, k, c) => '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="' + (c || '#fff') + '"><circle cx="0" cy="0" r="18"/><circle cx="22" cy="-8" r="22"/><circle cx="46" cy="0" r="17"/><rect x="-4" y="0" width="54" height="17" rx="8"/></g>';
    if (id === 'lib') { for (let s = 0; s < 3; s++) { g += '<rect x="0" y="' + (62 + s * 56) + '" width="400" height="8" fill="#a56a35"/>'; for (let x = 4, i = 0; x < 396; i++) { const w = 9 + (i * 7 + s * 5) % 9, h = 30 + (i * 13 + s * 7) % 16; if ((x > 150 && x < 250)) { x += w + 1; continue; } g += '<rect x="' + x + '" y="' + (62 + s * 56 - h) + '" width="' + w + '" height="' + h + '" rx="1.5" fill="' + ['#c8553d', '#e0a94a', '#4f8a7a', '#5a76a8', '#8a6a9a', '#d98a5a'][(i + s * 2) % 6] + '" opacity=".78"/>'; x += w + 1; } } g += '<path d="M152 190V70Q152 22 200 22Q248 22 248 70V190Z" fill="#bfe3f2" stroke="#a56a35" stroke-width="8"/><path d="M200 24V190M152 100H248" stroke="#a56a35" stroke-width="5"/>'; }
    if (id === 'sky') g += cl(40, 60, 1) + cl(270, 40, 1.3) + cl(170, 110, .8) + '<circle cx="350" cy="110" r="24" fill="#ffd84a"/>';
    if (id === 'wood') g += [30, 95, 300, 365].map((x, i) => '<rect x="' + (x - 7) + '" y="110" width="14" height="110" fill="#8a5f3a"/><circle cx="' + x + '" cy="' + (90 + i % 2 * 14) + '" r="46" fill="' + ['#5fa45a', '#77b86a'][i % 2] + '"/>').join('') + '<circle cx="200" cy="60" r="26" fill="#fff3b0" opacity=".9"/>';
    if (id === 'wa') g += '<g fill="#fffdf4" stroke="#8a6236" stroke-width="5"><rect x="20" y="30" width="80" height="165"/><rect x="300" y="30" width="80" height="165"/></g><path d="M60 30V195M20 85H100M20 140H100M340 30V195M300 85H380M300 140H380" stroke="#8a6236" stroke-width="3"/><rect x="150" y="26" width="100" height="120" fill="#e8dcb8" stroke="#8a6236" stroke-width="5"/><path d="M165 130L200 60L235 130Z" fill="#7a98b8"/><path d="M188 84L200 60L212 84L204 80L200 88L195 80Z" fill="#fff"/>';
    if (id === 'sea') g += [[40, 60, 6], [90, 110, 9], [330, 50, 8], [360, 130, 5], [280, 90, 6]].map(b => '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/>').join('') + '<path d="M30 220Q15 170 34 130Q50 170 40 220M365 220Q350 160 372 120Q388 170 376 220" fill="#3f9a6a"/><path d="M70 90L100 76V104ZM98 90A20 12 0 1 0 138 90A20 12 0 1 0 98 90" fill="#ffb04a"/><path d="M330 170L306 158V182ZM308 170A18 11 0 1 1 272 170A18 11 0 1 1 308 170" fill="#ff7f8f"/>';
    if (id === 'snow') g += '<path d="M-20 215L90 60L190 215Z" fill="#8fb0cf"/><path d="M60 102L90 60L118 102L104 96L90 112L76 98Z" fill="#fff"/><path d="M180 215L300 40L430 215Z" fill="#7a9ec2"/><path d="M262 95L300 40L342 96L322 90L302 110L284 92Z" fill="#fff"/>' + [[30, 40], [150, 30], [220, 70], [370, 60], [130, 90]].map(b => '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="4" fill="#fff"/>').join('');
    if (id === 'sweet') { for (let x = 0; x < 400; x += 50) g += '<rect x="' + x + '" width="25" height="215" fill="#fff" opacity=".45"/>'; g += '<path d="M0 0H400V26Q387 46 375 26Q362 60 350 26Q337 46 325 26Q312 56 300 26Q287 46 275 26Q262 60 250 26Q237 46 225 26Q212 56 200 26Q187 46 175 26Q162 60 150 26Q137 46 125 26Q112 56 100 26Q87 46 75 26Q62 60 50 26Q37 46 25 26Q12 56 0 26Z" fill="#8a4f35"/><circle cx="60" cy="130" r="26" fill="#ff8fb0" stroke="#fff" stroke-width="7"/><circle cx="345" cy="120" r="30" fill="#9ad8c0" stroke="#fff" stroke-width="7"/>'; }
    if (id === 'space') g += '<g fill="#fff">' + Array.from({ length: 34 }, (_, i) => '<circle cx="' + (i * 67 % 400) + '" cy="' + (i * 41 % 205) + '" r="' + (1 + i % 3 * .7) + '"/>').join('') + '</g><circle cx="320" cy="70" r="38" fill="#5aa0e0"/><path d="M296 52Q320 40 330 62Q318 82 300 78Z" fill="#7ac08a"/><ellipse cx="80" cy="80" rx="46" ry="9" fill="none" stroke="#e0c08a" stroke-width="6" transform="rotate(-18 80 80)"/><circle cx="80" cy="80" r="24" fill="#e0a868"/>';
    g += '<path d="M0 ' + (id === 'sky' ? '225Q100 205 200 222Q300 238 400 218' : '212H400') + 'V300H0Z" fill="' + W[1] + '"/>';
    if (id === 'lib' || id === 'wa') for (let i = 1; i < 6; i++) g += '<path d="M' + (200 + (i - 3) * 60) + ' 212L' + (200 + (i - 3) * 120) + ' 300" stroke="#000" stroke-width="1.5" opacity=".13"/>';
    if (night) g += '<rect width="400" height="300" fill="#141a44" opacity=".55"/>';
    return '<svg class="pt-bg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + g + '</svg>';
  }
  const SLOT = { w: [[14, 20], [80, 18]], f: [[8, 71], [79, 71], [20, 84]] };
  function furnHtml(L) { const n = { w: 0, f: 0 }; return (L || D().furn).map(id => { const f = PET.furn.find(x => x[0] === id) || SV[id]; if (!f) return ''; const s = SLOT[f[4]][n[f[4]]++]; return s ? '<span class="pt-furn" style="left:' + s[0] + '%;top:' + s[1] + '%">' + f[1] + '</span>' : ''; }).join(''); }
  const SV = {}; PET.trip.forEach(t => { SV['sv_' + t.id] = ['sv_' + t.id, t.sv[0], t.sv[1], 0, 'f']; });

  const ACT = { food: ['🍽️', 'ごはん'], brush: ['🪥', 'はみがき'], toilet: ['🚽', 'トイレ'], bath: ['🛁', 'おふろ'], play: ['⚽', 'あそぶ'], sleep: ['🌙', 'ねかせる'], med: ['💊', 'くすり'], stat: ['📋', 'ようす'], trip: ['✈️', 'おでかけ'], pals: ['👫', 'ともだち'], gard: ['🌾', 'はたけ'], mail: ['📮', 'てがみ'], wear: ['👒', 'きがえ'], furn: ['🛋️', 'もようがえ'], shop: ['🛍️', 'おみせ'], album: ['📔', 'アルバム'], warm: ['🔥', 'あたためる'], talk: ['💬', '話しかける'], train: ['💪', 'れんしゅう'], cook: ['🍳', 'りょうり'], skill: ['🌟', 'とくぎ'], dream: ['💭', 'ゆめ'] };
  function home() {
    BackNav.route('pagePet', 'home');
    const d = D(); C.day(); if (!d.cur) return intro();
    const h = pass(), p = Grow.fix(Care.fix(cur())); if (p.n >= 1 && p.st === 0) p.st = 1; if (!d.trip && !d.care) { Care.tick(h); Grow.fix(p); } save();
    const tr = d.trip, out = tr || d.care, fr = C.fruits(), rp = ripe(p), can = p.st === 4 && rp && passed(p), m = C.day(), sea = Care.seaNow(), now = new Date(), dot = Care.dots();
    const btns = L => '<div class="pt-acts">' + L.map(k => '<button data-act="' + k + '"><span>' + (k === 'sleep' && p.sl ? '☀️' : ACT[k][0]) + '</span>' + (k === 'sleep' && p.sl ? 'おこす' : ACT[k][1]) + (dot[k] && !out ? '<i class="pt-dot no-furi">' + dot[k] + '</i>' : '') + '</button>').join('') + '</div>';
    let H = '<div class="pt-top"><b>' + (Grow.title(p) ? '<small class="pt-ttl">' + Grow.title(p) + '</small>' : '') + esc(p.nm) + '<button class="pt-nm" id="ptNm" aria-label="名前を 変える">✏️</button></b><span class="pt-coin no-furi">🪙 ' + d.coin + '</span></div>';
    if (!out) H += Exam.gifts();
    H += '<div class="pt-room" id="ptRoom">' + roomBg(d.room, p.sl) + (sea ? '<div class="pt-sea">' + sea[4] + '</div>' : '') + furnHtml();
    if (tr) H += '<div class="pt-away"><span>🧳</span><b>' + esc(p.nm) + 'は ' + esc(PET.trip.find(t => t.id === tr.id).name) + 'へ おでかけ中</b><small>' + (tr.n >= tr.need ? '帰って きたよ!' : 'あと <b>' + (tr.need - tr.n) + '問</b> 正解すると 帰って くる') + '</small><i class="cm-b"><i style="width:' + Math.round(tr.n / tr.need * 100) + '%"></i></i>' + (tr.n >= tr.need ? '<button class="pt-btn" id="ptHome">🚪 むかえる</button>' : '<button class="pt-btn sub" id="ptCall2">すぐに よびもどす</button>') + '</div>';
    else if (d.care) H += '<div class="pt-away"><span>🏫</span><b>' + esc(p.nm) + 'は ほいくえんに いるよ</b><small>ヒナ先生と いっしょに あそんで いる。</small><button class="pt-btn" id="ptPick">むかえに 行く</button></div>';
    else { H += '<div class="pt-say" id="ptSay"></div><div class="pt-pet st' + p.st + '" id="ptPet" role="button" aria-label="なでる">' + art(p) + '</div>'; H += Grow.poos(); if (p.st) H += '<button class="pt-cam" id="ptCam" aria-label="写真を とる">📷</button>'; H += '<span class="pt-clk no-furi">' + now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0') + '</span>'; }
    H += '</div>' + (out ? '' : Care.callHtml());
    const nx = NEED[p.st] || 38, pv = p.st ? NEED[p.st - 1] : 0;
    H += '<div class="pt-info"><div class="pt-stage"><span>' + STN[p.st] + (p.st === 4 ? ' · ' + FORM[p.form].n : '') + (p.gen > 1 ? ' · ' + p.gen + '代目' : '') + Exam.school(p) + '</span><span>' + (p.st ? Care.age(p) + 'さい · ' : '') + 'なかよし Lv.' + (1 + Math.floor(p.lv / 25)) + '</span></div>' + (p.st < 4 ? '<div class="pt-grow"><i style="width:' + Math.min(100, Math.round((p.n - pv) / (nx - pv) * 100)) + '%"></i><em>' + (rp ? (passed(p) ? '進化 できる!' : '実は いっぱい! 進化の 試験に いどもう') : 'つぎの 成長まで 実 あと ' + (nx - p.n) + 'こ') + '</em></div>' : '<div class="pt-grow"><i style="width:' + Math.min(100, Math.round((p.n - (p.adult || 38)) / NEXT_EGG * 100)) + '%"></i><em>' + (can ? '旅立ちの じゅんびが できた!' : rp ? '旅立ちの 試験に いどもう' : '旅立ちまで 実 あと ' + (NEXT_EGG - p.n + (p.adult || 38)) + 'こ') + '</em></div>') + (p.st ? '<div class="pt-bars" id="ptBars"></div>' + (out ? '' : Grow.ckHtml()) : '') + '</div>';
    if (fr && !out) H += '<button class="pt-fruit" data-pg="fruit"><span>' + Object.keys(FR).filter(k => d.fr[k]).map(k => FR[k][0]).join('') + '</span><b>ちしきの 実を あげる <small>(' + fr + 'こ)</small></b><i>›</i></button>';
    H += Exam.btn() + Word.btn();
    if (rp && !passed(p) && !out) H += '<button class="pt-fruit ex" id="ptEx"><span>📜</span><b>' + (p.st === 4 ? '旅立ち' : '進化') + 'の 試験 <small>🎫 受験票 ' + (d.tk || 0) + 'まい</small></b><i>›</i></button>';
    if (rp && p.st < 4 && passed(p) && !out) H += '<button class="pt-fruit go" id="ptGr"><span>✨</span><b>進化 する!</b><i>›</i></button>';
    if (can && !out) H += '<button class="pt-fruit go" data-pg="part"><span>🎒</span><b>' + esc(p.nm) + 'の 旅立ち</b><i>›</i></button>';
    if (!out && Grow.hasStory()) H += '<button class="pt-fruit st" data-act="story"><span>📖</span><b>' + esc(p.nm) + 'の おはなし <small>どう する?</small></b><i>›</i></button>';
    if (!out) H += p.st ? '<div class="pt-h">お世話</div>' + btns(['food', 'brush', 'toilet', 'bath', 'play', 'sleep', 'med', 'stat']) + '<div class="pt-h">そだてる</div>' + btns(['train', 'cook', 'skill', 'dream']) : btns(['warm', 'talk']).replace('pt-acts', 'pt-acts two');
    H += '<div class="pt-card"><div class="pt-h">🎯 今日の ミッション <small>' + (C.streak() ? '🔥 ' + C.streak() + '日 つづけて' : '実は ここでしか もらえない') + '</small></div><div class="cm">' + C.missionHtml() + '</div>' + (m.b ? '<p class="pt-note">🎉 全部 クリア! また あした。<br>コインは このあとも もらえるよ。</p>' : '<p class="pt-note">' + m.m.length + 'つ 全部で ボーナス コイン +40</p>' + (!m.lt && C.lightLeft() > 0 ? '<button class="pt-lk" id="ptLt">いそがしい日は 3問ずつに (今週 あと ' + C.lightLeft() + '回)</button>' : '')) + '</div>';
    H += '<div class="pt-h">くらし</div>' + btns(out || !p.st ? ['gard', 'mail', 'shop', 'album'] : ['trip', 'pals', 'gard', 'mail', 'wear', 'furn', 'shop', 'album']);
    H += '<button class="pt-lk ctr" data-pg="help">❓ コインと 実の もらい方</button>';
    view(H, r => {
      C.bindMissions(r); Exam.bind(r); if (p.st) bars(); Care.bindCall();
      const ex = $('ptEx'), gr = $('ptGr'); if (ex) ex.onclick = () => { snd('click'); exam(); }; if (gr) gr.onclick = () => { snd('click'); growUp(); };
      $('ptNm').onclick = rename; const L = $('ptLt'); if (L) L.onclick = () => { snd('click'); C.light(); home(); };
      Grow.bindPoo(r);
      if (tr) { const a = $('ptHome'), b = $('ptCall2'); if (a) a.onclick = arrive; if (b) b.onclick = () => { snd('click'); D().trip = null; p.t = Date.now(); save(); home(); }; }
      else if (d.care) $('ptPick').onclick = Care.back;
      else { $('ptPet').onclick = pat; const c = $('ptCam'); if (c) c.onclick = Care.shoot; }
      r.querySelectorAll('[data-act]').forEach(b => b.onclick = () => act(b.dataset.act));
      if (out) return;
      if (Exam.hello()) return; if (h > 20 && p.st) say(pick(PET.talk.back), 'open'); else greet();
      if (p.st) { Grow.startRoom(); pulse = setInterval(() => { if (page().classList.contains('active')) Grow.sec(); }, 1000); }
      wander = setInterval(() => { if (!page().classList.contains('active')) return stop(); const e = $('ptPet'); if (!e || p.sl || e.classList.contains('squat') || e.style.left === '125%') return; if (p.st > 1 && Math.random() < .6) e.style.left = 50 + (Math.random() - .5) * 30 + '%'; if (Math.random() < .3) greet(); }, 5200);
      if (p.st && !p.sl) setTimeout(() => { if (page().classList.contains('active') && $('ptPet') && !document.querySelector('.pt-ov, .pt-bub')) { if (d.evd !== Study.today()) event(); else Care.special(); } }, d.evd !== Study.today() ? 1500 : 700);
    });
  }
  function greet() {
    const p = cur(), T = PET.talk; if (!p.st) return say(pick(['…ことこと。', '…ぴくっ。', 'なかから 小さな 音が する。']));
    if (p.sl) return say(pick(T.night)); if (p.ill) return say(pick(['こほん… ちょっと しんどい。', 'お薬 ほしいな…', '元気が 出ないよ…'])); if (p.wc) return say('もじもじ… トイレ…!'); if (p.st === 1) return say(pick(T.baby));
    if (p.hun < 30) return say(pick(T.hun)); if (p.cln < 30) return say(pick(T.dirt)); if (p.joy < 30) return say(pick(T.bore));
    const y = D().days[Study.today(new Date(Date.now() - 864e5))], k = y ? Object.values(y.ar).reduce((a, b) => a + b, 0) : 0; if (k >= 5 && Math.random() < .3) return say(pick(T.study).replace('{k}', k));
    const wd = Math.random() < .35 ? Word.chat() : ''; if (wd) return say(wd, 'open', 5200);
    if (p.per && Math.random() < .4) return say(pick(PET.pers[p.per][2]));
    say(pick(T.base));
  }
  let pats = 0;
  function pat() { const p = cur(); if (!p.st) return act('talk'); if (p.sl) return say(pick(PET.talk.night)); snd('select'); pats++; p.joy = clamp(p.joy + 3); if (pats % 3 === 1) love(1); pop('💗', 3); anim('jump'); say(pick(PET.talk.pat), 'happy', 1800); bars(); save(); }
  function act(k) {
    const p = cur(); snd('click');
    if (p.sl && ['food', 'play', 'trip', 'pals', 'train', 'cook'].indexOf(k) >= 0) return say('むにゃ… (おこしてから にしよう)');
    if (p.ill && ['play', 'trip', 'pals'].indexOf(k) >= 0) return say('こほん… 先に お薬が ほしいな。');
    if (k === 'story') return Grow.story();
    if (Care.act[k]) return Care.act[k]();
    if (['food', 'shop', 'wear', 'play', 'trip', 'album', 'furn'].indexOf(k) >= 0 || Care.pages[k] || Grow.pages[k]) return go(k);
    if (k === 'sleep') { p.sl = p.sl ? 0 : 1; if (!p.sl) p.joy = clamp(p.joy + 10); p.t = Date.now(); save(); home(); return; }
    if (k === 'warm' || k === 'talk') { anim('shake'); pop(k === 'warm' ? '🔥' : '🎵', 4); snd('clue'); return say(C.fruits() ? '「ちしきの 実」を あげると 生まれそう!' : 'もうすぐ 生まれそう! ミッションを 1つ クリアして「ちしきの 実」を あげよう。'); }
    if (k === 'bath') { if (p.sl) return say('むにゃ… (おこしてから にしよう)'); return bath(); }
  }
  // おふろ: 泡を 10こ わる
  function bath() {
    const p = cur(), r = $('ptRoom'); if (!r || r.querySelector('.pt-bub')) return; say('ごしごし! あわを タッチ!', 'happy', 5000); let n = 10;
    for (let i = 0; i < 10; i++) { const b = document.createElement('button'); b.className = 'pt-bub'; b.style.left = 30 + Math.random() * 40 + '%'; b.style.top = 34 + Math.random() * 46 + '%'; b.style.animationDelay = Math.random() + 's'; b.textContent = '🫧'; b.setAttribute('aria-label', 'あわ'); b.onclick = () => { b.remove(); snd('select'); n--; if (!n) { p.cln = 100; p.joy = clamp(p.joy + 8); love(2); Grow.ck('bath'); save(); Care.refresh(); pop('✨', 8); anim('spin'); snd('chime'); say('ぴっかぴか〜!', 'happy'); } }; r.appendChild(b); }
  }

  // ───── はじまり・たまごえらび ─────
  function over(h, f) { const o = document.createElement('div'); o.className = 'pt-ov'; o.innerHTML = '<div class="pt-box">' + h + '</div>'; page().appendChild(o); const c = () => o.remove(); o.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { snd('click'); c(); }); if (f) f(o, c); return c; }
  function intro() {
    view('<div class="pt-top"><b>コラドンと なかまたち</b><span></span></div><div class="pt-card pt-intro"><img src="assets/img/chars/spirits/koradon_point.webp" alt="コラドン"><p>やあ、ハル! 知の図書館の おくで、<b>精霊の たまご</b>を 見つけたんだ。</p><p>たまごは「<b>ちしきの 実</b>」を 食べて 大きく なる。実は、毎日の <b>ミッション</b>を やりとげると 1つ もらえるよ。</p><p>問題に 正解すると <b>コイン</b>も たまる。ごはんや 服、旅行に 使ってね。</p></div><button class="pt-btn big" data-pg="egg">たまごを えらぶ</button>');
  }
  function eggs() {
    const d = D(), K = ['kd', 'kr', 'sr'], T = { kd: '元気いっぱい。いつも わくわくして いる 子。', kr: 'しっかり者。きちんと するのが 好きな 子。', sr: 'はずかしがりや。じっくり 考える 子。' };
    view((d.cur || d.old.length ? '' : '') + '<div class="pt-top"><b>どの たまごに する?</b><span></span></div><div class="pt-eggs">' + K.map(k => '<button data-egg="' + k + '">' + PetArt.draw({ sp: SP[k], st: 0 }, 150) + '<b>' + SP[k].name + 'の たまご</b><small>' + T[k] + '</small></button>').join('') + '</div><p class="pt-note">ほかの たまごも、この子が 旅立った あとに 育てられます。</p>', r => r.querySelectorAll('[data-egg]').forEach(b => b.onclick = () => { snd('unlock'); const d = D(); d.cur = newPet(b.dataset.egg, null, (d.old.length ? d.old[d.old.length - 1].gen : 0) + 1); save(); home(); }));
  }
  function rename() { const p = cur(); snd('click'); over('<h3>名前を つけよう</h3><input class="jk-ex" id="ptName" maxlength="10" value="' + esc(p.nm) + '"><button class="pt-btn" id="ptOk">これに する</button><button class="pt-btn sub" data-x>やめる</button>', (o, c) => { $('ptOk').onclick = () => { const v = $('ptName').value.trim(); if (v) { p.nm = v.slice(0, 10); save(); snd('unlock'); } c(); home(); }; }); }

  // ───── ちしきの 実 と 成長 ─────
  function fruit() {
    const d = D(), p = cur(), F = p.f, mx = Math.max(1, ...Object.values(F));
    let h = top('ちしきの 実') + '<div class="pt-mini">' + art(p, { mood: 'open' }, 150) + '</div><div class="pt-frs">' + Object.keys(FR).map(k => '<button data-fr="' + k + '" style="--c:' + FR[k][3] + '"' + (d.fr[k] ? '' : ' disabled') + '><span>' + FR[k][0] + '</span><b>' + FR[k][1] + '</b><small>× ' + d.fr[k] + '</small></button>').join('') + '</div>';
    if (p.st > 0) h += '<div class="pt-card"><div class="pt-h">これまでに 食べた 実</div>' + Object.keys(F).map(k => '<div class="pt-fb"><span>' + FR[k][0] + ' ' + FR[k][2] + '</span><i><i style="width:' + F[k] / mx * 100 + '%;background:' + FR[k][3] + '"></i></i><b>' + F[k] + '</b></div>').join('') + '</div>';
    if (p.st >= 2 && p.st < 4) { const q = formOf(p); h += '<div class="pt-card pt-guess"><div class="pt-sil">' + PetArt.draw({ sp: spOf(p), st: 4, form: q }, 130) + '</div><div><div class="pt-h">未来の よそう</div><p>この まま 育つと… <b>' + (d.forms[q] ? FORM[q].n : '？？？') + '</b></p><small>2つの 教科の 組み合わせで 変わる。「にじの 実」は すきな 教科に できるよ。</small></div></div>'; }
    view(h, r => r.querySelectorAll('[data-fr]').forEach(b => b.onclick = () => { snd('click'); if (b.dataset.fr === 'free') return over('<h3>🌈 どの 教科の 実に する?</h3><div class="pt-frs">' + Object.keys(F).map(k => '<button data-k="' + k + '" style="--c:' + FR[k][3] + '"><span>' + FR[k][0] + '</span><b>' + FR[k][2] + '</b><small>いま ' + F[k] + '</small></button>').join('') + '</div><button class="pt-btn sub" data-x>やめる</button>', (o, c) => o.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { c(); eat(x.dataset.k, 'free'); })); eat(b.dataset.fr, b.dataset.fr); }));
  }
  function eat(k, from) {
    const d = D(), p = cur(); if (!d.fr[from]) return; d.fr[from]--; p.f[k]++; if (from === 'free') p.fz++; p.n++; p.joy = clamp(p.joy + 15); p.hun = clamp(p.hun + 8); p.lv += 3;
    p.t = Date.now(); if (p.st < 4 && p.n >= NEED[p.st] && (!p.st || passed(p))) return growUp();
    save(); snd('chime'); home(); setTimeout(() => { pop(FR[k][0], 6); anim('jump'); say(p.st < 4 && ripe(p) ? '実が いっぱい たまった! 「進化の 試験」に 合格したら 大きく なれるよ!' : pick(PET.talk.fruit), 'eat', 4200); }, 80);
  }
  // つぎの すがたへ
  function growUp() {
    const d = D(), p = cur(), old = p.st, st = old + 1; let f2 = ''; if (old >= 4) return home();
    if (st > old) { p.st = st; if (st === 4) { f2 = p.form = formOf(p); p.eq = {}; /* 職業の 姿が 見える ように 服は たんすに もどす */ p.adult = p.n; if (!d.forms[f2]) d.forms[f2] = { d: Study.today(), nm: p.nm, kd: p.kd, sp: p.sp }; } }
    if (st > old) { Grow.grown(p); p.w = [5, 8, 16, 26, 36][st]; if (st === 2) p.per = Care.perOf(p); Care.diary(st === 1 ? 'たまごから 生まれた!' : p.nm + 'が ' + STN[st] + 'に なった!' + (st === 4 ? ' (' + FORM[p.form].n + ')' : '')); }
    p.t = Date.now(); save(); evolve(old, st);
  }
  function evolve(a, b) {
    const p = cur(), was = PetArt.draw({ sp: spOf(p), st: a, crack: a === 0 ? 2 : 0, eq: a >= 2 ? p.eq : {}, mood: 'wow' }, 230), now = art(p, { mood: 'happy' }, 230);
    const T = ['', 'たまごから 生まれた!', 'おおきく なった!', 'わかものに なった!', FORM[p.form] ? 'おとなに なった!' : ''][b];
    view('<div class="pt-evo"><div class="pt-rays"></div><div class="pt-e1">' + was + '</div><div class="pt-e2">' + now + '</div><h2>' + T + '</h2>' + (b === 4 ? '<div class="pt-fname">' + (FORM[p.form].rare ? '✨ レア ✨ ' : '') + FORM[p.form].n + '</div><p>' + Object.keys(p.f).filter(k => p.f[k]).sort((x, y) => p.f[y] - p.f[x]).slice(0, 3).map(k => FR[k][0] + ' ' + FR[k][2] + ' ' + p.f[k]).join('　') + '</p>' : (b === 2 && p.per ? '<p>せいかくは <b>' + PET.pers[p.per][0] + '</b> みたい!</p>' : '<p>' + esc(p.nm) + 'は とても うれしそう!</p>')) + '<button class="pt-btn big" data-pg="home">やったね!</button></div>', () => { snd('reveal'); setTimeout(() => snd('resolved'), 1500); });
    if (b === 1) setTimeout(() => { if (area().querySelector('.pt-evo') && !document.querySelector('.pt-ov')) rename(); }, 3200); C.add(b * 20);
  }

  // ───── ごはん ─────
  let foodTab = 'meal';
  function food(t) {
    if (t) foodTab = t; const d = D(), p = cur(), L = PET.food.filter(f => Care.isSnack(f[0]) === (foodTab === 'snack'));
    view(top('🍽️ ごはん') + '<div class="pt-mini">' + art(p, null, 120) + '<div class="pt-bars" id="ptBars"></div></div>' + Grow.nuHtml() + '<div class="jk-seg"><button data-t="meal" class="' + (foodTab === 'meal' ? 'on' : '') + '">🍙 ごはん</button><button data-t="snack" class="' + (foodTab === 'snack' ? 'on' : '') + '">🍓 おやつ</button></div><div class="pt-foods">' + L.map(f => { const own = d.food[f[0]] || 0, k = p.kn[f[0]]; return '<button data-f="' + f[0] + '"' + (own || d.coin >= f[3] ? '' : ' class="no"') + '><span>' + f[1] + '</span><b>' + f[2] + '</b><small>' + (own ? 'ある ×' + own : '🪙 ' + f[3]) + ' <u>' + Grow.nuDot(f[0]) + '</u></small>' + (k ? '<em>' + (k === 2 ? '❤️' : k === 1 ? '😣' : '') + '</em>' : '') + '</button>'; }).join('') + '</div><p class="pt-note">' + (foodTab === 'snack' ? 'おやつは ごきげんが よく 上がる。食べた あとは はみがき!' : 'ごはんは おなかが いっぱいに なる。') + '<br>大すきな 物が 4つ、苦手な 物が 1つ あるよ。さがして みよう。</p>', r => { bars(); r.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { snd('click'); food(b.dataset.t); }); r.querySelectorAll('[data-f]').forEach(b => b.onclick = () => feed(b.dataset.f)); });
  }
  function feed(id) {
    const d = D(), p = cur(), f = foodOf(id);
    if (p.hun >= 97 && !Care.isSnack(id)) { snd('click'); home(); return setTimeout(() => say(pick(PET.talk.full), 'open'), 60); }
    if (d.food[id]) d.food[id]--; else if (!C.spend(f[3])) { snd('wrong'); return note('コインが 足りないよ。問題を といて ためよう!'); }
    const L = p.like.indexOf(id) >= 0, X = p.dis.indexOf(id) >= 0; p.hun = clamp(p.hun + f[4]); p.joy = clamp(p.joy + f[5] * (L ? 2 : X ? .3 : 1)); p.kn[id] = L ? 2 : X ? 1 : 3; d.ate[id] = (d.ate[id] || 0) + 1; d.meal = (d.meal || 0) + 1; love(L ? 3 : 1); Care.ate(id); save(); snd('clue');
    home(); setTimeout(() => { pop(f[1], 4); face('eat', 1500); say(pick(L ? PET.talk.like : X ? PET.talk.dis : ['もぐもぐ… おいしい!', 'ごちそうさま!', 'おなか ぽかぽか!']), null, 1700); }, 60);
    // 産地の 一言 (3回に 1回は クイズ)
    setTimeout(() => { if (!$('ptPet') || document.querySelector('.pt-ov')) return; if (f[7] && d.meal % 3 === 0) return quizFood(f); say('💡 ' + f[6], null, 7000); }, 2000);
  }
  function quizFood(f) {
    const o = [f[7]]; shuffle(PET.food.filter(x => x[7]).map(x => x[7])).forEach(v => { if (o.length < 4 && o.indexOf(v) < 0 && /[県道府]$/.test(v) === /[県道府]$/.test(f[7])) o.push(v); }); ['中国', 'ブラジル', 'イタリア'].forEach(v => { if (o.length < 4) o.push(v); });
    ask(f[1] + ' ' + f[8], o, f[6], ok => { if (ok) { C.add(5); say('ものしり! コイン +5', 'happy'); } else say('つぎは 覚えて おこう!'); });
  }
  function ask(q, o, exp, done) { over('<h3>' + esc(q) + '</h3><div class="jk-opts">' + shuffle(o.map((t, i) => i)).map(i => '<button class="jk-opt" data-i="' + i + '">' + esc(o[i]) + '</button>').join('') + '</div><div id="ptQ"></div>', (ov, c) => { let dn = 0; ov.querySelectorAll('.jk-opt').forEach(b => b.onclick = () => { if (dn) return; dn = 1; const ok = b.dataset.i === '0'; try { sfx(ok ? 'unlock' : 'wrong'); } catch (e) {} Study.log('soc', ok); ov.querySelectorAll('.jk-opt').forEach(x => { x.disabled = true; if (x.dataset.i === '0') x.classList.add('ok'); else if (x === b) x.classList.add('ng'); }); $('ptQ').innerHTML = '<p class="pt-note">💡 ' + esc(exp) + '</p><button class="pt-btn" id="ptNx">つぎへ</button>'; $('ptNx').onclick = () => { snd('click'); c(); done(ok); }; }); }); }
  function note(t) { over('<p>' + t + '</p><button class="pt-btn" data-x>OK</button>'); }

  // ───── おみせ ─────
  let shopTab = 'wear';
  function shop(a) {
    if (a) shopTab = a; const d = D(), T = [['wear', '👒 服'], ['furn', '🛋️ 家具'], ['room', '🏠 部屋'], ['ex', '🎮 こうかん']];
    let h = top('🛍️ おみせ') + '<div class="jk-seg">' + T.map(t => '<button data-t="' + t[0] + '" class="' + (shopTab === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div>';
    const card = (id, pic, nm, pr) => '<button data-buy="' + id + '" data-pr="' + pr + '" class="' + (d.item[id] ? 'own' : d.coin < pr ? 'no' : '') + '"><span class="pt-pic">' + pic + '</span><b>' + nm + '</b><small>' + (d.item[id] ? '✅ もっている' : '🪙 ' + pr) + '</small></button>';
    if (shopTab === 'wear') h += '<div class="pt-goods">' + PET.wear.filter(w => w[2]).map(w => card(w[0], PetArt.icon(w[0]), w[1], w[2])).join('') + '</div>';
    if (shopTab === 'furn') h += '<div class="pt-goods">' + PET.furn.map(f => card(f[0], f[1], f[2], f[3])).join('') + '</div>';
    if (shopTab === 'room') h += '<div class="pt-goods rm">' + PET.room.map(f => card(f[0], '<span class="pt-rm">' + roomBg(f[0]) + '</span>', f[1], f[2])).join('') + '</div>';
    if (shopTab === 'ex') h += '<div class="pt-card"><p>「ごほうび ゲーム」の <b>ゲームトークン</b>と コインを 取りかえられます。</p><p>🎮 トークン <b>' + (State.gameTokens || 0) + '</b>こ　🪙 コイン <b>' + d.coin + '</b></p><button class="pt-btn" data-ex="1">🪙 20 → 🎮 1</button><button class="pt-btn" data-ex="2">🎮 1 → 🪙 20</button></div>';
    view(h, r => {
      r.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { snd('click'); shop(b.dataset.t); });
      r.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => { if (b.dataset.ex === '1') { if (!C.spend(20)) { snd('wrong'); return note('コインが 足りないよ。'); } State.gameTokens = (State.gameTokens || 0) + 1; } else { if (!(State.gameTokens > 0)) { snd('wrong'); return note('トークンが ないよ。'); } State.gameTokens--; D().coin += 20; } snd('unlock'); save(); shop(); });
      r.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => { const id = b.dataset.buy, pr = +b.dataset.pr; snd('click'); if (D().item[id]) return go(shopTab === 'wear' ? 'wear' : 'furn'); if (D().coin < pr) return note('あと 🪙 ' + (pr - D().coin) + ' 足りないよ。問題を といて ためよう!');
        over('<div class="pt-pic big">' + b.querySelector('.pt-pic').innerHTML + '</div><h3>' + b.querySelector('b').textContent + '</h3><p>🪙 ' + pr + ' で 買いますか?</p><button class="pt-btn" id="ptBuy">買う</button><button class="pt-btn sub" data-x>やめる</button>', (o, c) => { $('ptBuy').onclick = () => { if (!C.spend(pr)) return c(); D().item[id] = 1; const p = cur(), W = PET.wear.find(w => w[0] === id); if (W && p && p.st >= 2) p.eq[slotOf(id)] = id; if (shopTab === 'room') D().room = id; if (shopTab === 'furn') place(id); save(); snd('unlock'); c(); const y = page().scrollTop; shop(); page().scrollTop = y; }; }); });
    });
  }
  const slotOf = id => ['hat', 'face', 'neck', 'back', 'hand'].find(s => PetArt.I[id] && PetArt.I[id][s]);
  function place(id) { const d = D(), f = PET.furn.find(x => x[0] === id) || SV[id]; if (!f) return; const same = d.furn.filter(x => ((PET.furn.find(y => y[0] === x) || SV[x]) || [])[4] === f[4]); if (same.length >= SLOT[f[4]].length) d.furn.splice(d.furn.indexOf(same[0]), 1); d.furn.push(id); }
  function wear() {
    const d = D(), p = cur(), own = PET.wear.filter(w => d.item[w[0]]);
    if (!p.st || p.st < 2) return view(top('👒 きがえ') + '<div class="pt-card pt-intro"><p>まだ 小さくて 服が 着られないよ。<br><b>こども</b>に なったら 着せて あげよう。</p></div><button class="pt-btn" data-pg="shop:wear">おみせを 見る</button>');
    const S = [['hat', 'ぼうし'], ['face', 'めがね'], ['neck', '首'], ['back', 'せなか'], ['hand', '手']];
    view(top('👒 きがえ') + '<div class="pt-mini big">' + art(p, { mood: 'open' }, 210) + '</div>' + (own.length ? S.map(s => { const L = own.filter(w => slotOf(w[0]) === s[0]); return L.length ? '<div class="pt-h">' + s[1] + '</div><div class="pt-goods sm">' + L.map(w => '<button data-w="' + w[0] + '" class="' + (p.eq[s[0]] === w[0] ? 'on' : '') + '"><span class="pt-pic">' + PetArt.icon(w[0]) + '</span><b>' + w[1] + '</b></button>').join('') + '</div>' : ''; }).join('') : '<p class="pt-note">まだ 服が ないよ。おみせで えらぼう。</p>') + '<button class="pt-btn" data-pg="shop:wear">おみせへ</button>' + (Object.keys(p.eq).length ? '<button class="pt-btn sub" id="ptOff">全部 ぬぐ</button>' : ''), r => {
      r.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { snd('select'); const s = slotOf(b.dataset.w); if (p.eq[s] === b.dataset.w) delete p.eq[s]; else p.eq[s] = b.dataset.w; save(); const y = page().scrollTop; wear(); page().scrollTop = y; }); const o = $('ptOff'); if (o) o.onclick = () => { snd('click'); p.eq = {}; save(); wear(); };
    });
  }
  function decorate() {
    const d = D(), F = PET.furn.filter(f => d.item[f[0]]).concat(Object.values(SV).filter(f => d.item[f[0]])), R = PET.room.filter(r => d.item[r[0]]);
    view(top('🛋️ もようがえ') + '<div class="pt-room sm">' + roomBg(d.room) + furnHtml() + '</div><div class="pt-h">部屋</div><div class="pt-goods rm">' + R.map(f => '<button data-r="' + f[0] + '" class="' + (d.room === f[0] ? 'on' : '') + '"><span class="pt-pic"><span class="pt-rm">' + roomBg(f[0]) + '</span></span><b>' + f[1] + '</b></button>').join('') + '</div><div class="pt-h">家具と おみやげ <small>かべ 2つ・ゆか 3つまで</small></div>' + (F.length ? '<div class="pt-goods sm">' + F.map(f => '<button data-f="' + f[0] + '" class="' + (d.furn.indexOf(f[0]) >= 0 ? 'on' : '') + '"><span class="pt-pic">' + f[1] + '</span><b>' + f[2] + '</b></button>').join('') + '</div>' : '<p class="pt-note">まだ ないよ。おみせか おでかけで 手に 入る。</p>') + '<button class="pt-btn" data-pg="shop:furn">おみせへ</button>', r => {
      const re = () => { save(); const y = page().scrollTop; decorate(); page().scrollTop = y; };
      r.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { snd('select'); d.room = b.dataset.r; re(); });
      r.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { snd('select'); const i = d.furn.indexOf(b.dataset.f); if (i >= 0) d.furn.splice(i, 1); else place(b.dataset.f); re(); });
    });
  }

  // ───── おでかけ ─────
  function trip() {
    const d = D(), p = cur(); if (p.st < 2) return view(top('✈️ おでかけ') + '<div class="pt-card pt-intro"><p>まだ 小さいから、おるすばん。<br><b>こども</b>に なったら 旅に 出られるよ。</p></div>');
    view(top('✈️ おでかけ') + '<p class="pt-note">旅に 出ると、<b>問題に 正解した 数だけ</b> 進んで、えはがきと おみやげを 持って 帰って くるよ。</p><div class="pt-trips">' + PET.trip.map(t => '<button data-tr="' + t.id + '" class="' + (d.coin < t.cost ? 'no' : '') + '"><img loading="lazy" src="assets/img/' + t.img + '.webp" alt=""><b>' + t.name + (d.card[t.id] ? ' 📮' : '') + '</b><small>🪙 ' + t.cost + ' · ' + t.need + '問 正解で 帰る</small></button>').join('') + '</div>', r => r.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => {
      const t = PET.trip.find(x => x.id === b.dataset.tr); snd('click'); if (D().coin < t.cost) return note('コインが 足りないよ。');
      over('<img class="pt-ph" src="assets/img/' + t.img + '.webp" alt=""><h3>' + t.name + '</h3><p>🪙 ' + t.cost + ' で 出発しますか?<br><small>' + t.need + '問 正解すると 帰って くるよ</small></p><button class="pt-btn" id="ptGo">いってらっしゃい!</button><button class="pt-btn sub" data-x>やめる</button>', (o, c) => { $('ptGo').onclick = () => { if (!C.spend(t.cost)) return c(); pass(); D().trip = { id: t.id, n: 0, need: t.need }; Care.diary(p.nm + 'は ' + t.name + 'へ 出かけた。'); save(); snd('chime'); c(); home(); }; });
    }));
  }
  function arrive() {
    const d = D(), p = cur(), t = PET.trip.find(x => x.id === d.trip.id); snd('resolved');
    view('<div class="pt-evo pt-post"><div class="pt-mini">' + art(p, { mood: 'happy', eq: Object.assign({}, p.eq, { back: 'pack' }) }, 150) + '</div><h2>ただいま!</h2><div class="pt-pc"><img src="assets/img/' + t.img + '.webp" alt=""><div><b>' + t.name + '</b><p>' + t.fact + '</p></div></div><p>おみやげ: <b>' + t.sv[0] + ' ' + t.sv[1] + '</b></p><button class="pt-btn big" id="ptPq">えはがきの クイズ</button></div>', () => { $('ptPq').onclick = () => { snd('click'); ask(t.q[0], t.q[1], t.fact, ok => { const nw = !d.card[t.id]; d.card[t.id] = { d: Study.today(), ok: ok || (d.card[t.id] || {}).ok ? 1 : 0 }; d.item['sv_' + t.id] = 1; if (nw) place('sv_' + t.id); D().trip = null; p.joy = 100; p.hun = clamp(p.hun - 15); p.t = Date.now(); love(4); C.add(ok ? 25 : 10); save(); home(); setTimeout(() => say(ok ? 'クイズ 正解! コイン +25!' : '楽しかった! コイン +10', 'happy'), 100); }); }; });
  }

  // ───── 今日の できごと ─────
  function event() {
    const d = D(), p = cur(), e = PET.ev[(C.dayNo() * 7 + p.gen) % PET.ev.length]; d.evd = Study.today(); save(); snd('chime');
    over('<div class="pt-mini">' + art(p, { mood: 'wow' }, 120) + '</div><h3>今日の できごと</h3><p>' + esc(e[0]).replace(/\{n\}/g, esc(p.nm)) + '</p>' + e[1].map((c, i) => '<button class="pt-btn sub" data-c="' + i + '">' + esc(c[0]) + '</button>').join(''), (o, close) => o.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const c = e[1][+b.dataset.c], g = c[2]; snd('unlock'); p.joy = clamp(p.joy + (g.j || 0)); if (g.c) C.add(g.c); if (g.f) d.food[g.f] = (d.food[g.f] || 0) + 1; love(2); save(); o.querySelector('.pt-box').innerHTML = '<div class="pt-mini">' + art(p, { mood: 'happy' }, 120) + '</div><p>' + esc(c[1]).replace(/\{n\}/g, esc(p.nm)) + '</p><p class="pt-note">' + (g.c ? '🪙 +' + g.c + ' ' : '') + (g.f ? foodOf(g.f)[1] + ' ' + foodOf(g.f)[2] + ' を もらった ' : '') + '💛 ごきげん アップ</p><button class="pt-btn">とじる</button>'; o.querySelector('.pt-btn').onclick = () => { snd('click'); close(); home(); }; }));
  }

  // ───── 旅立ちと 次の 世代 ─────
  const palSp = a => Object.assign(PetArt.tone(a[1]), { mark: a[2], dir: a[3], pat: a[4] });
  function partner() {
    const p = cur(); if (!(p && p.st === 4 && ripe(p) && passed(p))) return home();
    const L = shuffle(PET.pals).slice(0, 3);
    view(top('🎒 旅立ち') + '<div class="pt-mini">' + art(p, { mood: 'open' }, 150) + '</div><div class="pt-card pt-intro"><p><b>' + esc(p.nm) + '</b>は りっぱに 育った。精霊の 森で 新しい くらしを 始めるよ。</p><p>いっしょに 行く なかまを えらぶと、2人に にた <b>たまご</b>が やって くる。</p></div><div class="pt-eggs">' + L.map((a, i) => '<button data-pl="' + i + '">' + PetArt.draw({ sp: palSp(a), st: 4, form: a[5], mood: 'open' }, 150) + '<b>' + a[0] + '</b><small>' + a[6] + '</small></button>').join('') + '</div><button class="pt-btn sub" id="ptSolo">1人で 旅に 出る</button><p class="pt-note">1人で 旅立つと、つぎは コラドン・コラリン・シロの たまごから えらべます。</p><p class="pt-note">旅立っても アルバムの「なかま」から いつでも 会えます。</p>', r => {
      const leave = () => { const d = D(); Power.inherit(p); Care.diary(p.nm + 'が 旅立った。'); d.old.push({ id: p.id, nm: p.nm, kd: p.kd, sp: p.sp, form: p.form, eq: p.eq, f: p.f, gen: p.gen, lv: p.lv, dr: p.drk ? p.dr : '', born: p.born, left: Study.today() }); };
      r.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { const a = L[+b.dataset.pl], A = spOf(p), B = palSp(a), t = 0.35 + Math.random() * 0.3, sp = Object.assign(PetArt.tone(PetArt.mix(A.body, B.body, t)), { mark: pick([A.mark, B.mark]), dir: pick([A.dir, B.dir]), pat: Math.random() < .75 ? B.pat || A.pat || '' : A.pat || '' });
        over('<h3>' + a[0] + 'と いっしょに 行く?</h3><p>' + esc(p.nm) + 'は 精霊の 森へ うつります。</p><button class="pt-btn" id="ptYes">おくり出す</button><button class="pt-btn sub" data-x>まだ いっしょに いる</button>', (o, c) => { $('ptYes').onclick = () => { leave(); const d = D(); d.old[d.old.length - 1].mate = a[0]; d.cur = newPet('mix', sp, p.gen + 1, [p.nm, a[0]]); C.add(100); save(); c(); view('<div class="pt-evo"><div class="pt-rays"></div><div class="pt-duo">' + PetArt.draw({ sp: A, st: 4, form: p.form, mood: 'happy' }, 140) + PetArt.draw({ sp: B, st: 4, form: a[5], mood: 'happy' }, 140) + '</div><div class="pt-e2 now">' + PetArt.draw({ sp: sp, st: 0 }, 150) + '</div><h2>新しい たまごが 来た!</h2><p>' + esc(p.nm) + ' と ' + a[0] + ' に そっくりの 色だね。(コイン +100)</p><button class="pt-btn big" data-pg="home">はじめまして!</button></div>', () => snd('resolved')); }; }); });
      $('ptSolo').onclick = () => { snd('click'); over('<p>' + esc(p.nm) + 'を おくり出して、新しい たまごを えらびますか?</p><button class="pt-btn" id="ptYes">おくり出す</button><button class="pt-btn sub" data-x>まだ いっしょに いる</button>', (o, c) => { $('ptYes').onclick = () => { leave(); D().cur = null; C.add(100); save(); c(); eggs(); }; }); };
    });
  }

  // ───── アルバム ─────
  function album(a) {
    if (a) tab = a; const d = D(), T = [['form', '姿 ' + Object.keys(d.forms).length + '/' + Object.keys(FORM).length], ['card', 'えはがき ' + Object.keys(d.card).length + '/' + PET.trip.length], ['old', 'なかま ' + d.old.length], ['food', '食べ物 ' + Object.keys(d.ate).length + '/' + PET.food.length], ['photo', '写真 ' + (d.photo || []).length], ['diary', '日記']].concat(Grow.TABS());
    let h = top('📔 アルバム') + '<div class="jk-seg wrap">' + T.map(t => '<button data-t="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div>';
    if (tab === 'form') h += '<div class="pt-goods fm">' + Object.keys(FORM).map(k => { const g = d.forms[k]; return '<div class="' + (g ? '' : 'lock') + '"><span class="pt-pic">' + PetArt.draw({ sp: g ? (g.kd !== 'mix' && SP[g.kd]) || g.sp || SP.kd : SP.kd, st: 4, form: k }, 110) + '</span><b>' + (g ? FORM[k].n : '？？？') + '</b><small>' + (g ? esc(g.nm) : k === 'king' ? '5教科を 同じ くらい' : k === 'hero' ? 'にじの 実を たくさん + 算数と 理科' : k.split('+').map(x => FR[x][2]).join(' と ')) + '</small></div>'; }).join('') + '</div>';
    if (tab === 'card') h += Object.keys(d.card).length ? '<div class="pt-trips">' + PET.trip.filter(t => d.card[t.id]).map(t => '<div class="pt-pcs"><img loading="lazy" src="assets/img/' + t.img + '.webp" alt=""><b>' + t.sv[0] + ' ' + t.name + '</b><small>' + t.fact + '</small></div>').join('') + '</div>' : '<div class="pt-empty"><span>📮</span><p>おでかけすると、えはがきが たまるよ。</p></div>';
    if (tab === 'old') h += d.old.length ? '<div class="pt-goods fm">' + d.old.slice().reverse().map((o, i) => '<button data-o="' + (d.old.length - 1 - i) + '"><span class="pt-pic">' + PetArt.draw({ sp: (o.kd !== 'mix' && SP[o.kd]) || o.sp || SP.kd, st: 4, form: o.form, eq: o.eq || {}, mood: 'open' }, 110) + '</span><b>' + esc(o.nm) + '</b><small>' + o.gen + '代目 · ' + FORM[o.form].n + (o.dr ? '<br>' + PET.dream[o.dr][0] + ' ゆめが かなった' : '') + (o.mate ? '<br>' + o.mate + 'と いっしょ' : '') + '</small></button>').join('') + '</div>' : '<div class="pt-empty"><span>🎒</span><p>旅立った 精霊に ここで 会えるよ。</p></div>';
    if (tab === 'food') h += '<div class="pt-fl">' + PET.food.map(f => '<div class="' + (d.ate[f[0]] ? '' : 'lock') + '"><span>' + f[1] + '</span><div><b>' + f[2] + '</b><small>' + (d.ate[f[0]] ? f[6] : 'まだ 食べて いない') + '</small></div></div>').join('') + '</div>';
    if (tab === 'photo' || tab === 'diary') h += Care.albumTab(tab);
    if (tab === 'poo' || tab === 'rec') h += Grow.albumTab(tab);
    view(h, r => { Care.bindAlbum(r); r.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { snd('click'); album(b.dataset.t); }); r.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const o = d.old[+b.dataset.o]; snd('chime'); over('<div class="pt-mini">' + PetArt.draw({ sp: (o.kd !== 'mix' && SP[o.kd]) || o.sp || SP.kd, st: 4, form: o.form, eq: o.eq || {}, mood: 'happy' }, 180) + '</div><h3>' + esc(o.nm) + '</h3><p>「' + pick(['会いに 来て くれたの? うれしい!', '森の くらし、とっても 楽しいよ。', '毎日 いっしょに 勉強したね。ずっと 覚えてるよ。', 'きみの おかげで ' + FORM[o.form].n + 'に なれたよ!']) + '」</p><p class="pt-note">' + o.born + ' 生まれ</p><button class="pt-btn" data-x>またね!</button>'); }); });
  }
  function help() {
    view(top('❓ コインと 実') + '<div class="pt-card"><div class="pt-h">🪙 コイン — ごはん・服・家具・旅</div><table class="jk-tbl"><tr><td>算数・理科 1問 正解</td><td>+2</td></tr><tr><td>ほかの 教科 1問 正解</td><td>+1</td></tr><tr><td>難関中 チャレンジ 1問 正解</td><td>さらに +2</td></tr><tr><td>前に まちがえた 問題を 直せた (4教科 道場)</td><td>さらに +2</td></tr><tr><td>まちがいノートに 理由を 書く</td><td>+1</td></tr><tr><td>英語ニュースを 読む (1日 1回)</td><td>+10</td></tr><tr><td>Season 3 の 事件を 解決</td><td>+50</td></tr><tr><td>英検 模擬試験を 1回</td><td>+30</td></tr><tr><td>ことばの 森 1回 (1日 3回まで) / 3回 全部</td><td>+15 / +30</td></tr><tr><td>前の 回から 2時間 あけて 教える</td><td>さらに +10</td></tr><tr><td>ミッション 1つ / 難関・大問の ミッション / 全部</td><td>+20 / +40 / +40</td></tr><tr><td>今日の お世話 6つ 全部</td><td>+20</td></tr><tr><td>コーナーの おみやげ (はじめて / 2回目から)</td><td>+20 / +5</td></tr><tr><td>事件や 課題を クリア (コーナーごとに 1日 1回)</td><td>+15</td></tr><tr><td>今日の リクエスト</td><td>+30</td></tr><tr><td>志望校に 合格</td><td>+100〜500</td></tr><tr><td>新しい レシピを 見つける</td><td>+15</td></tr></table><p class="pt-note">同じ 教科で 1日 50問を こえると、そこからは 半分に なるよ。いろんな 教科を まぜよう。</p></div><div class="pt-card"><div class="pt-h">🌈 ちしきの 実 — 成長</div><p class="pt-note">毎日の ミッションを やりとげた ときだけ もらえる (1日 6つまで)。コインでは 買えないよ。</p>' + (C.lvl() > 1 ? '<p class="pt-note">📜 つぎの すがたに なるには「進化の 試験」の 合格が 必要。受験票 🎫 は 大問の ミッションで もらえるよ。落ちても 何も へらない。直しを すれば すぐに もう一度!</p>' : '') + '<table class="jk-tbl"><tr><td>赤ちゃん</td><td>1こ</td></tr><tr><td>こども</td><td>4こ</td></tr><tr><td>わかもの</td><td>11こ</td></tr><tr><td>おとな</td><td>38こ</td></tr></table></div><div class="pt-card"><p class="pt-note">来られない 日が あっても だいじょうぶ。精霊は ねむって 待って います。いなく なったり しません。</p><p class="pt-note">かぜや 虫歯に なっても、薬 (無料) を あげれば かならず なおります。いそがしい ときは「ようす」から ほいくえんに あずけられます。</p></div>');
  }

  // ───── あそぶ: 3つの ゲーム ─────
  let game = null;
  function play() { const d = D(); view(top('⚽ あそぶ') + '<div class="jk-list">' + [['catch', '🧺', 'おやつ キャッチ', '左右に 動いて おやつを 集めよう。💣は よけて!'], ['fly', '✈️', 'ひこうき ジャンプ', 'タッチで 上がる。雲の すきまを 通ろう。'], ['memo', '🎵', 'まねっこ メロディー', '光った 順番を 覚えて タッチ。']].concat(Object.keys(Care.GAMES).map(k => [k].concat(Care.GAMES[k]))).map(g => '<button class="jk-row" data-pg="game:' + g[0] + '"><span>' + g[1] + '</span><span><b>' + g[2] + '</b><small>' + g[3] + '</small><em>🏆 ' + (d.best[g[0]] || 0) + '</em></span><i>›</i></button>').join('') + '<button class="jk-row" data-pg="wbal"><span>🎈</span><span><b>ことば バルーン</b><small>英単語の スピード 復習。これは コインも もらえる!</small><em>🏆 ' + ((d.wd || {}).best || 0) + '</em></span><i>›</i></button></div><p class="pt-note">何回でも あそべるよ。ごきげんが 上がる! (コインは 勉強で ためよう)</p>'); }
  function sprite(cb) { const p = cur(), i = new Image(), s = art(p, { mood: 'open' }, 200).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '); i.onload = () => cb(i); i.onerror = () => cb(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); }
  function endGame(id, n) { const d = D(), p = cur(), b = n > (d.best[id] || 0); if (b) d.best[id] = n; p.joy = clamp(p.joy + 25); p.hun = Math.max(20, p.hun - 5); love(3); Care.played(); save(); snd(b ? 'resolved' : 'chime'); over('<div class="pt-mini">' + art(p, { mood: 'happy' }, 140) + '</div><h3>' + n + '点!' + (b ? ' 🏆 新記録' : '') + '</h3><p>最高 ' + (d.best[id] || 0) + '点</p><button class="pt-btn" id="ptAg">もう一回</button><button class="pt-btn sub" id="ptEn">おうちへ</button>', (o, c) => { $('ptAg').onclick = () => { c(); startGame(id); }; $('ptEn').onclick = () => { snd('click'); c(); home(); }; }); }
  function startGame(id) {
    if (id === 'memo') return memo(); if (Care.GAMES[id]) return Care.game(id);
    view(top(id === 'catch' ? '🧺 おやつ キャッチ' : '✈️ ひこうき ジャンプ', 'play') + '<canvas id="ptCv" class="pt-cv" width="360" height="480"></canvas>');
    const cv = $('ptCv'), x = cv.getContext('2d'); let on = true, raf = 0, last = 0, sc = 0, over_ = false, im = null; const g = { stop: () => { on = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); } }; game = g; sprite(i => { im = i; });
    const T = (s, a, b, z, al) => { x.font = z + 'px sans-serif'; x.textAlign = al || 'center'; x.fillText(s, a, b); }, me = (a, b, s) => { if (im) x.drawImage(im, a - s * .46, b - s / 2, s * .925, s); else T('🙂', a, b, s * .6); }, fin = () => { if (over_) return; over_ = true; g.stop(); setTimeout(() => { if (page().classList.contains('active') && $('ptCv')) endGame(id, sc); }, 350); };
    const key = e => { if (e.key === 'ArrowLeft') tgt = Math.max(30, px - 60); else if (e.key === 'ArrowRight') tgt = Math.min(330, px + 60); else if (e.key === ' ') { tap(); e.preventDefault(); } }; document.addEventListener('keydown', key);
    let px = 180, tgt = 180, it = [], tm = 40, sp = 0, life = 3, vy = 0, py = 220, pipes = [], started = false; const tap = () => { if (id === 'fly') { started = true; vy = -285; snd('select'); } }, pos = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 360; };
    cv.onpointerdown = e => { e.preventDefault(); if (id === 'fly') tap(); else tgt = pos(e); }; cv.onpointermove = e => { if (id === 'catch' && (e.buttons || e.pointerType === 'mouse')) tgt = pos(e); };
    const sky = () => { const a = x.createLinearGradient(0, 0, 0, 480); a.addColorStop(0, '#9fd8f6'); a.addColorStop(1, '#eaf8ff'); x.fillStyle = a; x.fillRect(0, 0, 360, 480); };
    function cA(dt) { sky(); x.fillStyle = '#9ccf7a'; x.fillRect(0, 440, 360, 40); px += (tgt - px) * Math.min(1, dt * 12); px = Math.max(30, Math.min(330, px)); tm -= dt; sp -= dt; if (sp <= 0) { sp = .72 - Math.min(.4, (40 - tm) / 90); it.push({ x: 24 + rnd(312), y: -20, v: 130 + (40 - tm) * 4 + rnd(50), t: Math.random() < .22 ? '💣' : pick(['🍎', '🍊', '🍓', '🍩', '🍡', '🍙', '⭐']) }); }
      it.forEach(o => { o.y += o.v * dt; x.fillStyle = '#000'; T(o.t, o.x, o.y + 10, 30); if (!o.h && o.y > 360 && o.y < 440 && Math.abs(o.x - px) < 38) { o.h = 1; if (o.t === '💣') { life--; snd('wrong'); } else { sc += o.t === '⭐' ? 3 : 1; snd('clue'); } } }); it = it.filter(o => !o.h && o.y < 500); me(px, 396, 100); x.fillStyle = '#2a4a5a'; T('⭐ ' + sc, 12, 30, 20, 'left'); T('⏱ ' + Math.max(0, Math.ceil(tm)), 180, 30, 20); T('💛'.repeat(Math.max(0, life)), 348, 30, 18, 'right'); if (tm <= 0 || life <= 0) fin(); }
    function cB(dt) { sky(); if (started) { vy += 760 * dt; py += vy * dt; sp -= dt; if (sp <= 0) { sp = Math.max(1.35, 1.95 - sc * .02); pipes.push({ x: 400, g: 120 + rnd(230), p: 0 }); } } const V = 120 + Math.min(80, sc * 3), GP = Math.max(82, 104 - sc * .8);
      pipes.forEach(o => { if (started) o.x -= V * dt; [[0, o.g - GP], [o.g + GP, 480 - o.g - GP]].forEach((r, i) => { x.fillStyle = '#fff'; x.strokeStyle = '#8fbcd4'; x.lineWidth = 3; x.beginPath(); if (x.roundRect) x.roundRect(o.x - 26, i ? r[0] : -20, 52, i ? r[1] + 20 : r[1] + 20, 22); else x.rect(o.x - 26, i ? r[0] : -20, 52, r[1] + 20); x.fill(); x.stroke(); }); if (!o.p && o.x < 90) { o.p = 1; sc++; snd('clue'); } if (Math.abs(o.x - 90) < 26 + 18 && (py < o.g - GP + 20 || py > o.g + GP - 22)) { snd('wrong'); fin(); } }); pipes = pipes.filter(o => o.x > -40);
      x.save(); x.translate(90, py); x.rotate(Math.max(-.35, Math.min(.5, vy / 900))); me(0, 0, 74); x.restore(); x.fillStyle = '#2a4a5a'; T(String(sc), 180, 46, 34); if (!started) T('タッチで スタート!', 180, 330, 20); if (py > 490 || py < -40) fin(); }
    const loop = t => { if (!on) return; if (!page().classList.contains('active')) return g.stop(); const dt = Math.min(.04, (t - last) / 1000 || 0); last = t; (id === 'catch' ? cA : cB)(dt); if (on) raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
    g._t = { fin: fin, set: n => { sc = n; } };
  }
  function beep(f) { try { const c = State.audioCtx; if (!c || !State.audioOn) return; const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.17, c.currentTime); g.gain.linearRampToValueAtTime(0, c.currentTime + .32); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + .33); } catch (e) {} }
  function memo() {
    const K = [SP.kd, SP.kr, SP.sr, palSp(PET.pals[0])], TN = [523, 659, 784, 1046]; let seq = [], i = 0, lock = true, alive = true;
    view(top('🎵 まねっこ メロディー', 'play') + '<div class="pt-memo" id="ptM">' + K.map((s, k) => '<button data-m="' + k + '" style="--c:' + s.body + '">' + PetArt.draw({ sp: s, st: 2, mood: 'ok' }, 120) + '</button>').join('') + '</div><p class="pt-note" id="ptMt">よく 見てね…</p>');
    game = { stop: () => { alive = false; } }; const B = [...document.querySelectorAll('#ptM button')], lit = k => { const b = B[k]; b.classList.add('on'); beep(TN[k]); setTimeout(() => b.classList.remove('on'), 380); };
    const next = () => { if (!alive) return; seq.push(rnd(4)); i = 0; lock = true; $('ptMt').textContent = seq.length + '回目 · よく 見てね…'; seq.forEach((k, j) => setTimeout(() => alive && lit(k), 700 + j * Math.max(360, 620 - seq.length * 18))); setTimeout(() => { if (alive) { lock = false; $('ptMt').textContent = 'きみの 番!'; } }, 700 + seq.length * Math.max(360, 620 - seq.length * 18)); };
    B.forEach(b => b.onclick = () => { if (lock || !alive) return; const k = +b.dataset.m; lit(k); if (k !== seq[i]) { alive = false; snd('wrong'); game = null; return endGame('memo', seq.length - 1); } i++; if (i === seq.length) { lock = true; setTimeout(next, 500); } }); game._s = () => ({ seq: seq, lock: lock }); next();
  }

  const PX = { C, D, cur, save, snd, say, view, over, home, top, art, spOf, palSp, roomBg, furnHtml, pop, anim, face, love, clamp, pick, shuffle, rnd, esc, note, endGame, setGame: g => { game = g; }, page, go, foodOf, ask, bars, act, sprite, STN, FORM }, Care = PetCare(PX); PX.care = Care; const Grow = PX.grow = PetGrow(PX), Word = PetWord(PX), Exam = PetExam(PX);
  function open(v) { showPage('pagePet'); try { go(v || 'home'); } catch (e) { console.warn('Pet', e); home(); } }
  return { open: open, go: go, stop: stop, _: { D: D, cur: cur, stage: stage, formOf: formOf, event: event, game: () => game, evolve: evolve, newPet: newPet, growUp: growUp, ripe: ripe, pass: pass, care: Care, grow: Grow, word: Word, exam: Exam } };
})();
