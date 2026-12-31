/* engine/fresh.js — 同じ 問題が 続けて 出ない ように する 共通の しくみ (どの 道場・ゲームからも 使う)
 * コーナーごとに「最近 出した 問題」を 覚えて、(1) まだ 出して いない 問題 → (2) いちばん 前に 出した 問題 の 順で えらぶ。
 * 学習の 記録 (State) とは 別の 場所 (localStorage: hrd_fresh_v1) に 置く。消えても 学習の 記録には えいきょう しない。
 *
 *   Fresh.take(id, list, n, key)      … n問 えらんで 記録する (順番は シャッフル)
 *   Fresh.pick(id, list, key)         … 1つ
 *   Fresh.mix(id, [[list, わりあい]…], n, key)  … 苦手・新しい・復習 を まぜる。直前の セットに 出た ものは 後回し
 *   Fresh.gen(make, keyOf)            … 数字を 作る 問題: 最近と 同じ 問題に なったら 作り直す
 *   Fresh.any(array)                  … セリフ など: 直前と 同じ ものを さける (記録は しない)
 */
const Fresh = (() => {
  const KEY = 'hrd_fresh_v1', CAP = 300, NUM = 600;
  let M = null, tm = 0;
  function load() {
    if (M) return M;
    try { M = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (!M || typeof M !== 'object' || Array.isArray(M)) M = {};
    return M;
  }
  function flush() { if (!tm) return; clearTimeout(tm); tm = 0; try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) {} }
  function later() { if (!tm) tm = setTimeout(flush, 400); }
  try { window.addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); }); } catch (e) {}

  const same = x => String(x);
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function ring(id) { const m = load(); return Array.isArray(m[id]) ? m[id] : (m[id] = []); }
  function hash(s) { let h = 5381; s = String(s); for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  // 長い 文は 短い 記号に して 覚える
  const K = (key, x) => { const s = String((key || same)(x)); return s.length > 14 ? '#' + hash(s) : s; };
  function mark(id, list, key) {
    const ks = list.map(x => K(key, x)), S = new Set(ks), r = ring(id).filter(k => !S.has(k)).concat([...S]);
    load()[id] = r.slice(-CAP); later();
  }
  function ages(id) { const r = ring(id), A = new Map(); r.forEach((k, i) => A.set(k, r.length - 1 - i)); return A; }   // 0 = いちばん 最近
  // まだ 出して いない もの (w が あれば 小さい 順に 出やすく) → 前に 出した もの。少し ゆらして いつも 同じ 並びに しない
  function order(id, list, key, w) {
    const A = ages(id), j = list.length * 0.3;
    return list.map(x => { const a = A.get(K(key, x)); return [x, a === undefined ? -1e6 + (w ? w(x) * 1000 : 0) + Math.random() * 500 : -a + Math.random() * j]; }).sort((p, q) => p[1] - q[1]).map(p => p[0]);
  }
  function take(id, list, n, key, w) { const L = order(id, list, key, w).slice(0, n); mark(id, L, key); return shuffle(L); }
  function pick(id, list, key) { const x = order(id, list, key)[0]; if (x !== undefined) mark(id, [x], key); return x; }
  function mix(id, groups, n, key, gap) {
    const A = ages(id), g0 = gap == null ? n : gap, used = new Set(), out = [];
    const near = x => { const a = A.get(K(key, x)); return a !== undefined && a < g0; };
    const add = x => { const k = K(key, x); if (used.has(k) || out.length >= n) return false; used.add(k); out.push(x); return true; };
    const G = groups.map(([L, s, w]) => [order(id, L, key, w), Math.round(s * n)]);
    G.forEach(([L, c]) => { for (const x of L) { if (c <= 0) break; if (!near(x) && add(x)) c--; } });
    const rest = order(id, [].concat(...G.map(g => g[0])), key);
    rest.forEach(x => { if (!near(x)) add(x); });
    rest.forEach(add);
    mark(id, out, key); return shuffle(out);
  }
  function gen(make, keyOf) {
    // 種類が 少ない 問題は どれも 最近 出て いる ことが ある → その ときは いちばん 前に 出た ものに する
    const r = ring('num'); let x, k, best = Infinity;
    for (let t = 0; t < 16 && best >= 0; t++) { const y = make(); if (y == null) { if (x === undefined) x = y; continue; } const h = hash((keyOf || (q => q.q + (q.svg || '') + (q.a == null ? '' : q.a)))(y)), p = r.lastIndexOf(h); if (p < best) { best = p; x = y; k = h; } }
    if (k === undefined) return x;
    if (best >= 0) r.splice(best, 1);
    r.push(k); if (r.length > NUM) r.splice(0, r.length - NUM); later(); return x;
  }
  const LAST = new WeakMap();
  function any(a) {
    if (!a || typeof a !== 'object' || a.length < 2) return a && a[0];
    const L = LAST.get(a) || [], keep = Math.min(6, Math.floor(a.length / 2)); let i, t = 0;
    do i = Math.floor(Math.random() * a.length); while (L.indexOf(i) >= 0 && ++t < 60);
    L.push(i); while (L.length > keep) L.shift(); LAST.set(a, L); return a[i];
  }
  return { take: take, pick: pick, mix: mix, gen: gen, any: any, order: order, mark: mark, shuffle: shuffle, flush: flush, _ring: ring };
})();
