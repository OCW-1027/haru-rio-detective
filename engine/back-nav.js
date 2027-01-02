/* engine/back-nav.js — 「戻る」(Android の 戻る ボタン・ジェスチャー、Backspace キー、画面の ←) = 「さっきまで いた 画面」へ 1つ 戻る (2027-01-02 作り直し)
 * 前は「目次の 上の 段」へ 戻って いたので、なかまたち → ミッションの 問題 → 戻る で、通って いない 目次に 出て しまって いた。
 * しくみ
 *   1) 番兵: 履歴に 1つ 積んで おき、popstate が 来たら goBack() を して 積み直す。タイトル画面だけ 本当に 戻る (アプリを 出る)
 *   2) ページの 道 S: showPage で 別の ページへ 進むと、いまの ページ (と スクロール) を 積む。通った ページへ もう一度 進むと そこまで 巻きもどす。事務所に 出ると 空に なる
 *   3) ページの 中の 道 H: go('行き先') で 動く ページ (RT: 4教科 道場・なかまたち) は 行き先を 積む → BackNav.route(ページ, 行き先)
 *      そのほかの ページは 画面内の「←」(INNER) を 押す。ただし 入った ときと 同じ 画面 (ENT) なら、ページの 道で 戻る
 *      「←」の 行き先より 手前に 通った 画面が ある ときは、コーナーが BackNav.rule(ページ, () => 関数 か null) で 教える
 * 問題を とく だけの 行き先 (RUN) は、先へ 進むと 道から 消える (戻った ときに 問題が やり直しに ならない ように)
 */
(function () {
  const INNER = ['#mwLsBack', '#mwBack', '#cbtQuit', '.ek-back', '.jk-back', '#wqQuit', '#wqMenu', '#imBackT', '#imBack', '#msBack', '.ms-back', '#wcBackCity', '#wcBack', '#wxBack', '#lbBackLab', '#lbBack', '#vlearnBack', '#fqBackToCats', '.kk-back', '#kkMenu', '.wl-back', '#slHome', '#nbQuit', '#btnLearnHome', '#btnScientistsLearnHome', '.game-back-link', '[data-back]', '#nbBack', '#wcBk', '#wcList', '#lbList', '#wlHome', '#mwList'];
  const vis = el => !!el && el.offsetParent !== null && !el.disabled, act = () => document.querySelector('.page.active'), $ = id => document.getElementById(id);
  const inner = p => { for (const s of INNER) { const el = [...p.querySelectorAll(s)].find(vis); if (el) return el; } return null; };
  const exitBtn = p => [...p.querySelectorAll('.back-btn')].find(vis) || null;
  const S = [], H = {}, ENT = {}, RULE = {}; let busy = false, self = false;
  const RT = {
    pageJuken: { btn: '.jk-back', key: 'go', go: v => Juken.go(v) },
    pagePet: { btn: '[data-back]', key: 'pg', go: v => Pet.go(v), redraw: 1 },
  };
  const RUN = /^(cq|cday|cweak|cchal|rq|rg|rday|rchal|rweak|mix|atest|agraph|aweak|bal|dmq|kc|sx|sres|sfix|gres|gfix|pf:(?!yomi))/, SKIP = /^(pw|sch:)/;
  // 画面の 見出し (ふりがなを のぞく) — 「入った ときと 同じ 画面か」を 見る
  function sig(b) { const h = b.closest('[class*="head"],[class*="top"]') || b.parentElement, c = h.cloneNode(true); c.querySelectorAll('rt,rp,.furi-rt').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ''); }

  const orig = showPage;
  showPage = function (id) {
    const p = act(), old = p && p.id, moved = old && old !== id && !busy;
    if (moved) {
      if (id === 'pageHub' || id === 'pageTitle') S.length = 0;
      else { const k = S.findIndex(e => e.id === id); if (k >= 0) S.length = k; else { S.push({ id: old, y: p.scrollTop }); H[id] = []; delete ENT[id]; setTimeout(() => { const q = act(); if (q && q.id === id && !(id in ENT)) { const b = inner(q); ENT[id] = b ? sig(b) : ''; } }, 0); } }
    }
    return orig.apply(this, arguments);
  };
  function route(pid, v) {
    if (busy || SKIP.test(v) && pid === 'pageJuken') return; const h = H[pid] || (H[pid] = []), t = h[h.length - 1];
    if (t && t !== v && pid === 'pageJuken' && RUN.test(t)) h.pop();
    const k = h.indexOf(v); if (k >= 0) h.length = k + 1; else h.push(v);
  }
  function restore(e) {
    busy = true;
    try { showPage(e.id); const p = act(), R = RT[e.id], h = H[e.id]; if (e.id === 'pageSelect') buildChapterGrid(); if (R && R.redraw) R.go((h && h[h.length - 1]) || 'home'); if (p) { p.scrollTop = e.y; requestAnimationFrame(() => { if (act() === p) p.scrollTop = e.y; }); } } finally { busy = false; }
  }
  // ページから 出る: 前の ページへ。後かたづけは ページの 出口ボタンに まかせる
  function leave(p) {
    const e = S[S.length - 1], b = exitBtn(p) || inner(p); if (!e) { if (!b) return false; click(b); return true; }
    const keep = S.slice(0, -1); if (b) { click(b); if (act() === p) { const m = $('modalBg'); if ((m && m.classList.contains('active')) || exitBtn(p)) return true; } }
    if (act().id !== e.id) { if (e.id === 'pageHub') Hub.open(); else restore(e); } else if (RT[e.id] && RT[e.id].redraw) restore(e);
    S.length = 0; S.push(...keep); return true;
  }
  const click = b => { self = true; try { b.click(); } finally { self = false; } };
  function goBack() {
    const m = $('modalBg'); if (m && m.classList.contains('active')) { try { closeModal(); } catch (e) {} return true; }
    const nb = $('notebookModal'); if (nb && nb.classList.contains('active')) { try { closeNotebook(); } catch (e) {} return true; }
    const p = act(); if (!p || p.id === 'pageTitle') return false;
    const ov = [...p.querySelectorAll('.pt-ov [data-x]')].find(vis); if (ov) { click(ov); return true; }
    const R = RT[p.id];
    if (R) {
      const h = H[p.id] || [], t = h[h.length - 1], b = [...p.querySelectorAll(R.btn)].find(vis), to = b && b.dataset[R.key];
      if (t && to === t) { R.go(t); return true; }                    // 目次の 中の 小さな 画面 (試験の とちゅう など) → その 目次
      if (h.length > 1) { h.pop(); R.go(h[h.length - 1]); return true; }
      return leave(p);
    }
    const ru = RULE[p.id] && RULE[p.id](); if (ru) { ru(); p.scrollTop = 0; return true; }   // 事件の とちゅう → その 事件の はじめ など
    const b = inner(p); if (b && !(S.length && ENT[p.id] && sig(b) === ENT[p.id])) { click(b); if (b.id === 'wqQuit') { const q = $('wqMenu'); if (vis(q)) click(q); } return true; }
    return leave(p);
  }
  const arm = () => { try { if (!history.state || !history.state.harucap) history.pushState({ harucap: 1 }, ''); } catch (e) {} };
  try { history.replaceState({ harubase: 1 }, ''); } catch (e) {}
  arm();
  window.addEventListener('popstate', () => { if (goBack()) arm(); else history.back(); });
  document.addEventListener('click', e => {
    setTimeout(() => { const p = act(); if (p && p.id !== 'pageTitle') arm(); }, 0);   // タイトルから 先へ 進んだら 番兵を 積み直す
    if (self || !e.target.closest) return; const p = act(); if (!p) return;
    // 画面の ← も 同じ 動き: RT の ページの ←、行き先の 名前が ない 出口 (もくじ・もどる)
    const R = RT[p.id], a = R && e.target.closest(R.btn + ',.jk-bk'), x = !a && e.target.closest('.back-btn');
    if (a && p.contains(a)) { e.preventDefault(); e.stopImmediatePropagation(); try { sfx('click'); } catch (er) {} goBack(); }
    else if (x && p.contains(x) && S.length && S[S.length - 1].id !== 'pageSelect' && p.id !== 'pageSelect' && !/事務所|タイトル|Office/.test(x.textContent) && !/事務所/.test((x.cloneNode(true).textContent || ''))) { e.preventDefault(); e.stopImmediatePropagation(); leave(p); }
  }, true);
  // Backspace キー (入力欄・数字の パッド 以外)
  document.addEventListener('keydown', e => {
    if (e.key !== 'Backspace' || e.defaultPrevented) return;
    const t = e.target, tag = (t && t.tagName) || '', p = act();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    if (p && [...p.querySelectorAll('.jk-pad button')].some(vis)) return;
    if (goBack()) e.preventDefault();
  });
  window.BackNav = { goBack: goBack, route: route, rule: (pid, f) => { RULE[pid] = f; }, _find: () => { const p = act(); return p && p.id !== 'pageTitle' ? { el: inner(p) || exitBtn(p) } : null; }, _s: () => ({ S: S.map(e => e.id), H: JSON.parse(JSON.stringify(H)), ENT: Object.assign({}, ENT) }) };
})();
