/* engine/pack.js — 코너별 파일을 「열 때」 읽는 로더 (2026-12-30 경량화)
 * 원본은 data/ · engine/ · styles/ 에 있고, tools/build.py 가 packs/*.js · packs/style.css 로 묶는다.
 *   ※ 원본을 고친 뒤에는 반드시 `python3 tools/build.py` (index.html 의 window.PACKS 주소도 함께 갱신됨).
 * 첫 화면은 packs/core.js 만 읽는다. 나머지 코너는 아래 LAZY 의 대역(stub).open() 이 묶음을 읽은 뒤 진짜 open() 을 부른다.
 *   window.X 에 대역을 두면, 나중에 묶음 안의 `const X` 가 그것을 가린다 (전역 렉시컬이 우선).
 *   그래서 「X 가 있는가」는 typeof 가 아니라 Pack.ready('묶음') 으로 확인한다.
 * 허브가 열리고 한가해지면 warm() 이 남은 묶음을 미리 받아 둔다 (실행은 하지 않음 → 다음부터 바로 열리고 오프라인에서도 열림).
 */
const Pack = (function () {
  const URLS = window.PACKS || {};
  const st = {};                       // 묶음별 상태: Promise (읽는 중) / true (끝)
  const LAZY = {
    Eiken: ['eiken', () => Eiken], Kanken: ['kanken', () => Kanken],
    MathWorld: ['learn', () => MathWorld], IndianMath: ['learn', () => IndianMath], WorldQuiz: ['learn', () => WorldQuiz],
    WxLab: ['lab', () => WxLab], WeatherChallenge: ['lab', () => WeatherChallenge], SciLab: ['lab', () => SciLab], LabDetective: ['lab', () => LabDetective],
    Juken: ['juken', () => Juken], WorldChase: ['world', () => WorldChase], Season3: ['s3', () => Season3], Pet: ['pet', () => Pet],
  };
  const names = p => (p === 'all' ? Object.keys(URLS).filter(k => k !== 'core' && k !== 'css') : [].concat(p));
  const ready = p => names(p).every(k => st[k] === true);

  function load1(k) {
    if (st[k] === true) return Promise.resolve();
    if (st[k]) return st[k];
    return st[k] = new Promise((ok, ng) => {
      const s = document.createElement('script'); s.src = URLS[k];
      s.onload = () => { st[k] = true; ok(); };
      s.onerror = () => { st[k] = null; s.remove(); ng(new Error('pack ' + k)); };
      document.head.appendChild(s);
    });
  }
  const load = p => Promise.all(names(p).map(load1));

  // 읽는 동안의 가림막 (0.2초 안에 끝나면 보이지 않는다)
  let veil = null, timer = 0;
  function cover(html) {
    if (!veil) { veil = document.createElement('div'); veil.className = 'pack-veil no-furi'; document.body.appendChild(veil); }
    veil.innerHTML = html ? '<div class="pack-box">' + html + '</div>' : '';
    veil.classList.toggle('show', !!html);
  }
  function uncover() { clearTimeout(timer); if (veil) { veil.remove(); veil = null; } }

  // 묶음이 준비되면 fn 을 부른다. 이미 있으면 그 자리에서 바로 (동기).
  let turn = 0;
  function need(p, fn) {
    if (ready(p)) { fn(); return Promise.resolve(); }
    const me = ++turn, page = document.querySelector('.page.active');
    uncover(); cover('');
    timer = setTimeout(() => { if (veil) cover('<img src="assets/img/chars/spirits/koradon_idle_01.webp" alt=""><b>じゅんび中…</b><i></i>'); }, 200);
    return load(p).then(() => {
      if (me !== turn) return;
      uncover();
      if (document.querySelector('.page.active') === page) fn();     // 기다리는 동안 다른 화면으로 갔으면 열지 않는다
    }, () => {
      if (me !== turn) return;
      clearTimeout(timer);
      cover('<b>うまく よみこめなかったよ</b><small>インターネットに つながっているか たしかめてね。</small><span><button data-k="1">もう一度</button><button>とじる</button></span>');
      veil.onclick = e => { const b = e.target.closest('button'); if (!b) return; uncover(); if (b.dataset.k) need(p, fn); };
    });
  }

  Object.keys(LAZY).forEach(k => {
    window[k] = { open: function () { const a = arguments; return need(LAZY[k][0], () => { const o = LAZY[k][1](); o.open.apply(o, a); }); } };
  });

  // 남은 묶음을 미리 받아 두기 (서비스 워커 캐시에 저장)
  let warmed = false;
  function warm() {
    if (warmed || !('caches' in window) || !navigator.serviceWorker) return;
    if (navigator.connection && navigator.connection.saveData) return;
    warmed = true;
    setTimeout(async () => {
      try {
        await navigator.serviceWorker.ready;
        if (!navigator.serviceWorker.controller) { warmed = false; return; }
        for (const k of Object.keys(URLS)) { if (!(await caches.match(URLS[k]))) { const r = await fetch(URLS[k], { priority: 'low' }); await r.arrayBuffer(); } }
      } catch (e) { warmed = false; }
    }, 4000);
  }
  return { load: load, need: need, ready: ready, warm: warm };
})();
