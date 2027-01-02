/* engine/pet-exam.js — コラドンと なかまたち の「受験力」・おみやげ図かん・志望校 (engine/pet.js から よばれる)
 * 数える しくみは engine/power.js、入学試験は engine/school.js (4教科 道場の 中で 動く)。
 * ページ: pow 受験力 / zu おみやげ図かん / sch 志望校 / sc1:学校 くわしく
 */
const PetExam = function (X) {
  const { C, D, cur, save, snd, say, view, over, home, top, art, pop, anim, face, love, clamp, pick, esc, go, care, grow } = X, W = Power, $ = id => document.getElementById(id);
  const AB = PET.ab, abLine = o => Object.keys(o).map(k => '<span style="--c:' + AB[k][2] + '">' + AB[k][0] + ' ' + AB[k][1] + ' +' + o[k] + '</span>').join('');
  const juken = v => Pack.need('juken', () => Juken.open(v));

  // ───── おうちの 画面に 出す もの ─────
  const has = () => { const d = D(), q = d.pq; return ((d.gift || []).length ? 1 : 0) + (q && Object.keys(q.f).length ? 2 : 0); };
  function gifts() { const d = D(), h = has(); if (!h) return ''; return '<button class="pt-fruit gf" id="ptGf"><span>🎁</span><b>' + (h & 1 ? 'おみやげ ' + d.gift.length + 'こ' : '') + (h === 3 ? ' と ' : '') + (h & 2 ? '勉強の 力' : '') + 'を わたす</b><i>›</i></button>'; }
  function btn() {
    const p = cur(); if (!p.st) return ''; const r = W.req(), c = W.CR[r.k];
    return '<button class="pt-fruit pw" data-pg="pow"><span>📊</span><b>受験力 <small>合格力 ' + W.total() + ' ・ のばしたい 力 「' + W.F[W.weak()][2] + '」</small></b><i>›</i></button>'
      + '<button class="pt-req' + (r.ok ? ' done' : '') + '" id="ptRq"><span>' + (r.ok ? '✅' : '💬') + '</span><b>「' + c[6] + '」<small>' + (r.ok ? 'きょうの リクエストは たっせい! ありがとう!' : c[0] + ' ' + c[1] + 'で 10問 正解か クリア → 🪙 +30 と おみやげ') + '</small></b>' + (r.ok ? '' : '<i>›</i>') + '</button>';
  }
  const school = p => (p.sc && W.SC[p.sc] ? '<br><small class="pt-scn">' + PetArt.emblem(p.sc, 20) + W.SC[p.sc].n + '</small>' : '');
  function bind(r) { const g = $('ptGf'), q = $('ptRq'); if (g) g.onclick = () => { snd('chime'); give(); }; if (q) q.onclick = () => { snd('click'); const o = W.req(); if (!o.ok) W.open(o.k); }; }
  // 入学式が まだなら 先に
  function hello() { const p = cur(); if (!p || !p.scN) return false; const id = p.scN; p.scN = 0; save(); setTimeout(() => ceremony(id), 300); return true; }
  const chip = o => '<div class="px-chips">' + Object.keys(o).sort((a, b) => o[b] - o[a]).map(k => '<span style="--c:' + W.SB[W.F[k][0]][1] + '">' + W.F[k][1] + ' ' + W.F[k][2] + ' <b>+' + o[k] + '</b></span>').join('') + '</div>';
  function give() {
    const d = D(), p = cur(), q = d.pq || { f: {}, ab: {} }, G = (d.gift || []).slice(), zu = d.zu || (d.zu = {}), ab = Object.assign({}, q.ab); let coin = 0, h = '';
    const T = G.map(c => { const R = W.CR[c], a = W.tier(zu[c] || 0); zu[c] = (zu[c] || 0) + 1; const b = W.tier(zu[c]), k = W.SB[R[4]][3]; ab[k] = (ab[k] || 0) + 1; const up = b > a ? [0, 20, 40, 80][b] : 5; coin += up; return '<div class="px-gift"><span>' + R[2] + '</span><div><b>' + R[3] + (a === 0 ? ' <i class="pt-nw">NEW</i>' : b > a ? ' <i class="pt-nw">' + ['', '', '⭐⭐', '⭐⭐⭐'][b] + '</i>' : '') + '</b><small>' + R[1] + ' ・ ' + zu[c] + 'こめ ・ 🪙 +' + up + '</small><p>「' + R[5] + '」</p></div></div>'; }).join('');
    d.gift = []; d.pq = null; const N = p.st ? grow._.up(p, ab) : []; if (coin) C.add(coin, true); p.joy = clamp(p.joy + 8 + G.length * 6); love(1 + G.length * 2); if (G.length) care.diary('「' + W.CR[G[0]][3] + '」を もらった!' + (G.length > 1 ? ' (ほか ' + (G.length - 1) + 'こ)' : '')); save();
    if (Object.keys(q.f).length) h += '<div class="pt-h">📈 勉強の 力</div>' + chip(q.f); if (T) h += '<div class="pt-h">🎁 おみやげ</div>' + T;
    over('<h3>おかえり! 勉強 おつかれさま!</h3><div class="pt-mini">' + art(p, { mood: 'happy' }, 120) + '</div>' + h + (Object.keys(ab).length && p.st ? '<p class="pt-gain">' + abLine(ab) + '</p>' : '') + N.map(s => '<p class="pt-new">✨ とくぎ「' + s[0] + ' ' + s[1] + '」を 覚えた!</p>').join('') + '<button class="pt-btn" id="pxOk">ありがとう!</button>' + (G.length ? '<button class="pt-btn sub" id="pxZu">おみやげ図かんを 見る</button>' : ''), (o, c) => { $('pxOk').onclick = () => { snd('click'); c(); home(); }; const z = $('pxZu'); if (z) z.onclick = () => { snd('click'); c(); go('zu'); }; });
    snd('unlock');
  }

  // ───── 受験力 ─────
  const gauge = (v, c, sz) => { const r = 40, L = 2 * Math.PI * r; return '<svg viewBox="0 0 100 100" width="' + sz + '" height="' + sz + '" aria-hidden="true"><circle cx="50" cy="50" r="' + r + '" fill="none" stroke="#eee4cc" stroke-width="11"/><circle cx="50" cy="50" r="' + r + '" fill="none" stroke="' + c + '" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + L * v / 100 + ' ' + L + '" transform="rotate(-90 50 50)"/><text x="50" y="60" text-anchor="middle" font-size="30" font-weight="800" fill="#3a2c14">' + v + '</text></svg>'; };
  function pow() {
    if (!D().pwS) return Pack.need('juken', () => { const was = W.seed(); D().pwS = 1; pow(); if (was) setTimeout(() => over('<h3>📊 受験力が 見える ように なった!</h3><p>これまでに 正解した 問題も、力に 入って います。<br>これからは どの コーナーの 正解も、分野ごとの 力に なるよ。</p><button class="pt-btn" data-x>見て みる</button>'), 250); });
    const p = cur(), T = D().pwT || {}, w = W.weak(), sc = Object.keys(W.SC).filter(k => !(p.scs || {})[k]), nx = sc.find(k => W.ready(k)) || sc[0];
    const row = k => { const f = W.F[k], v = W.lv(k), t = T[k]; return '<button class="px-row" data-f="' + k + '" style="--c:' + W.SB[f[0]][1] + '"><span>' + f[1] + '</span><b>' + f[2] + (k === w ? ' <i class="px-wk">ここ!</i>' : '') + '</b><i class="px-bar"><i style="width:' + v + '%"></i></i><em>' + v + '</em><small>' + (t && t[0] >= 10 ? '正答 ' + Math.round(t[1] / t[0] * 100) + '%' : '練習 ›') + '</small></button>'; };
    let h = top('📊 受験力') + '<div class="pt-card px-top"><div>' + gauge(W.total(), '#e08a2a', 112) + '<b>合格力</b></div><div class="px-pet">' + art(p, { mood: 'open' }, 116) + '</div><div class="px-g4">' + W.MAIN.map(s => '<span>' + gauge(W.subj(s), W.SB[s][1], 54) + '<small>' + W.SB[s][0] + '</small></span>').join('') + '</div></div>';
    h += '<button class="pt-btn big" id="pxW">' + W.F[w][1] + ' 「' + W.F[w][2] + '」を のばす <small>いちばん 低い ところ</small></button><p class="pt-note">合格力は 4教科の 平均。低い 分野を のばすと、いちばん 早く 上がるよ。</p>';
    if (nx) { const s = W.SC[nx], ok = W.ready(nx); h += '<button class="jk-row px-sch" data-pg="sc1:' + nx + '"><span>' + PetArt.emblem(nx, 46) + '</span><span><b>' + s.n + '</b><small>' + (ok ? '🌸 受験 できる!' : W.need(nx).map(n => n[0] + ' ' + n[1] + ' / ' + n[2]).join('　')) + '</small></span><i>›</i></button>'; }
    h += '<div class="pt-acts two"><button data-pg="sch"><span>🏫</span>志望校</button><button data-pg="zu"><span>🎁</span>おみやげ図かん</button></div>';
    h += Object.keys(W.SB).map(s => '<div class="pt-h" style="color:' + W.SB[s][1] + '">' + W.SB[s][2] + ' ' + W.SB[s][0] + ' <small>' + W.subj(s) + ' ・ ' + AB[W.SB[s][3]][0] + ' ' + AB[W.SB[s][3]][1] + 'も のびる</small></div><div class="px-rows">' + W.fOf(s).map(row).join('') + '</div>').join('');
    h += '<div class="pt-card"><div class="pt-h">力の つき方</div><p class="pt-note l">どの コーナーでも、正解 すると その 分野の 力が つきます。難関中の 問題と 大問は 2倍。前に まちがえた 問題を 直せると、もう 1つ 分。</p><p class="pt-note l">同じ 分野ばかりだと、だんだん のびにくく なります。分野を まぜて 進めよう。</p><p class="pt-note l">合格力 10 ごとに、試験で つかえる「💡 ひらめき」が 1回 ふえます。</p></div>';
    view(h, r => { const f = k => { snd('click'); drill(k); }; $('pxW').onclick = () => f(w); r.querySelectorAll('[data-f]').forEach(b => b.onclick = () => f(b.dataset.f)); });
  }
  function drill(k) { if (k === 'voc') return go('word'); if (k === 'com') return Eiken.open(); juken('pf:' + k); }

  // ───── おみやげ図かん ─────
  function zu() {
    const Z = D().zu || {}, K = Object.keys(W.CR), o = W.cd();
    view(top('🎁 おみやげ図かん', 'pow') + '<p class="pt-note">いろいろな コーナーで <b class="nw">10問 正解</b>か、事件や 課題を クリアすると、1日 1こ もらえるよ。<br>あつめた しゅるい <b class="nw">' + K.filter(k => Z[k]).length + ' / ' + K.length + '</b></p><div class="pt-goods px-zu">' + K.map(k => { const c = W.CR[k], n = Z[k] || 0, t = W.tier(n), nx = [1, 5, 15, 0][t]; return '<button data-c="' + k + '" class="' + (n ? '' : 'lk') + (o.g[k] ? ' td' : '') + '"><span class="pt-ske">' + (n ? c[2] : '❔') + '</span><b>' + (n ? c[3] : c[1]) + '</b><small>' + (n ? '⭐'.repeat(t) + ' ' + n + 'こ' + (nx ? ' ・ つぎ ' + nx : '') : c[0] + ' で 見つかる') + '</small><em>' + (o.g[k] ? '✅ きょうの 分' : o.n[k] ? 'きょう ' + Math.min(W.PER, o.n[k]) + ' / ' + W.PER + '問' : '行って みる ›') + '</em></button>'; }).join('') + '</div>', r => r.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { snd('click'); W.open(b.dataset.c); }));
  }

  // ───── 志望校 ─────
  const bars = id => '<div class="px-need">' + W.need(id).map(n => '<div style="--c:' + n[3] + '"><span>' + n[0] + '</span><i class="px-bar"><i style="width:' + Math.min(100, Math.round(n[1] / n[2] * 100)) + '%"></i></i><b>' + n[1] + ' / ' + n[2] + (n[1] >= n[2] ? ' ✓' : '') + '</b></div>').join('') + '</div>';
  function sch() {
    const p = cur(), S = p.scs || {}, d = D();
    view(top('🏫 志望校', 'pow') + '<p class="pt-note">精霊の 国の 中学校。受験力を ためて、入学試験に ちょうせん しよう。</p>' + Object.keys(W.SC).map(id => { const s = W.SC[id], ok = W.ready(id); return '<button class="px-card' + (S[id] ? ' in' : ok ? ' ok' : '') + '" data-pg="sc1:' + id + '" style="--c:' + s.c + '"><span>' + PetArt.emblem(id, 62) + '</span><div><b>' + s.n + (S[id] ? ' <i class="pt-nw">' + (p.sc === id ? '在学中' : '合格') + '</i>' : ok ? ' <i class="pt-nw">受験 できる</i>' : '') + '</b><small>' + s.sub + '</small>' + (S[id] ? '' : bars(id)) + '</div></button>'; }).join('') + ((d.scl || []).length ? '<div class="pt-card"><div class="pt-h">これまでの 受験</div><table class="jk-tbl">' + d.scl.slice(-6).reverse().map(e => '<tr><td>' + new Date(e[0]).toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' }) + '</td><td>' + W.SC[e[1]].n + '</td><td>' + e[2] + ' / ' + e[3] + '</td><td>' + (e[4] ? '🌸 合格' : '直し') + '</td></tr>').join('') + '</table></div>' : '') + '<p class="pt-note">※ お話の 中の 学校です。本当の 学校の 合格ラインとは 関係 ありません。</p>');
  }
  function sc1(id) {
    const p = cur(), s = W.SC[id], S = p.scs || {}, ok = W.ready(id), P = s.plan, fix = ((p.sx || {})[id] || []).length, N = ['算数', '理科', '国語', '社会'], lack = W.need(id).filter(n => n[1] < n[2]), big = p.st >= 2;
    const wk = s.need.all || s.need.each ? W.weak() : W.weak(Object.keys(s.need).sort((a, b) => W.subj(a) / s.need[a] - W.subj(b) / s.need[b])[0]);
    view(top(s.ic + ' ' + s.n, 'sch') + '<div class="pt-card px-hero" style="--c:' + s.c + '">' + PetArt.emblem(id, 96) + '<p>' + s.sub + '</p>' + (S[id] ? '<p><b>🌸 合格 おめでとう!</b></p>' : bars(id)) + '</div><div class="pt-card"><div class="pt-h">入学試験</div><table class="jk-tbl"><tr><td>問題</td><td>' + N.map((n, i) => (P[i] ? n + ' ' + P[i] : '')).filter(Boolean).join('・') + (P[4] ? ' + 算数の 大問' : '') + (P[5] ? ' + 理科の 大問' : '') + (P[6] ? ' + 英単語 ' + P[6] : '') + '</td></tr><tr><td>合格</td><td><b>' + Math.round(s.pass * 100) + '%</b> 以上</td></tr><tr><td>時間</td><td>制限 なし。紙に 図や 式を 書いて よい</td></tr><tr><td>入学 すると</td><td>🪙 ' + s.coin + ' ・ 校章の リボン' + (s.b.length ? ' ・ ' + s.b.map(b => W.SB[b][0]).join('と ') + 'の 力が 1.2倍 つきやすい' : '') + '</td></tr></table></div>'
      + (S[id] ? (p.sc === id ? '<p class="pt-note">いま 通って いる 学校です。</p>' : '<button class="pt-btn" id="pxT">この 学校に 通う</button>') : !big ? '<p class="pt-note">「こども」に なったら 受験 できるよ。</p>' : fix ? '<button class="pt-btn big" id="pxF">🔧 前の 試験の 直し (' + fix + '型)</button>' : ok ? '<button class="pt-btn big" id="pxE">📜 入学試験を 受ける</button>' : '<button class="pt-btn big" id="pxD">' + W.F[wk][1] + ' 「' + W.F[wk][2] + '」を のばす</button><p class="pt-note">' + lack.map(n => n[0] + 'が あと ' + (n[2] - n[1])).join('、') + '</p>'), () => {
      const on = (i, f) => { const b = $(i); if (b) b.onclick = () => { snd('click'); f(); }; }; on('pxT', () => { p.sc = id; if (p.st >= 2) p.eq.neck = 'sb_' + id; save(); sc1(id); }); on('pxF', () => juken('sfix:' + id)); on('pxE', () => juken('sx:' + id)); on('pxD', () => drill(wk));
    });
  }
  function ceremony(id) {
    const p = cur(), s = W.SC[id]; if (!s) return; care.diary('「' + s.n + '」に 入学した!'); p.joy = 100; love(8); save();
    view('<div class="pt-evo"><div class="pt-rays"></div><div class="pt-e2 now">' + PetArt.draw({ sp: X.spOf(p), st: p.st, mood: 'happy', form: '', eq: { hat: 'scap', neck: 'sb_' + id } }, 220) + '</div><div style="line-height:0">' + PetArt.emblem(id, 64) + '</div><h2>入学式</h2><p><b>' + esc(p.nm) + '</b>は 「<b>' + s.n + '</b>」に 合格した!<br>「いっしょに 勉強した おかげだよ。ありがとう!」</p><p class="pt-note">🪙 +' + s.coin + ' ・ 👒 学生ぼう と 校章の リボンを もらった (「きがえ」で 着られるよ)</p><button class="pt-btn big" data-pg="home">おめでとう!</button></div>'); snd('resolved'); try { if (typeof triggerConfetti === 'function') triggerConfetti(); } catch (e) {}
  }
  return { gifts: gifts, btn: btn, school: school, bind: bind, hello: hello, pages: { pow: pow, zu: zu, sch: sch, sc1: sc1 }, _: { give: give, ceremony: ceremony, drill: drill } };
};
