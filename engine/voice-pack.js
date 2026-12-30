/* engine/voice-pack.js — 事前に 作った 英語音声 (無料の オープンソース音声合成 Kokoro で 生成) を 再生する
 * ファイル: assets/audio/en/<key>.mp3   一覧: assets/audio/en/index.json { k: [key, …] }
 * key = FNV-1a 32bit (role + '|' + 文 の UTF-8) を 16進 8けた。生成スクリプト tools/gen_voice.py と 同じ 計算。
 * 一覧に ない 文・読み込み失敗は false を 返す → 呼び出し側が ブラウザ音声 (speechSynthesis) で 読む。
 * iOS の 自動再生制限を さけるため Audio 要素は 1つを 使い回す。
 */
const VoicePack = (function () {
  const BASE = 'assets/audio/en/';
  let keys = null, A = null, cur = null;
  const enc = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
  function key(text, role) {
    const b = enc ? enc.encode((role || 'N') + '|' + String(text).trim()) : [];
    let h = 0x811c9dc5;
    for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  function load() {
    try {
      fetch(BASE + 'index.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.k) keys = new Set(j.k); }).catch(() => {});
    } catch (e) {}
  }
  function has(text, role) { return !!(keys && keys.has(key(text, role))); }
  function stop() {
    if (cur) { cur.dead = true; cur = null; }
    if (A) { try { A.onended = A.onerror = null; A.pause(); } catch (e) {} }
  }
  // 再生できたら true。onEnd は 再生終了で 呼ぶ。fallback は 再生に 失敗した ときに 呼ぶ (ブラウザ音声へ)
  function play(text, role, rate, onEnd, fallback) {
    if (!has(text, role)) return false;
    stop();
    if (!A) { A = new Audio(); A.preload = 'auto'; }
    const me = { dead: false }; cur = me;
    A.onended = () => { if (!me.dead) { cur = null; if (onEnd) onEnd(); } };
    A.onerror = () => { if (!me.dead) { cur = null; if (fallback) fallback(); else if (onEnd) onEnd(); } };
    A.src = BASE + key(text, role) + '.mp3';
    try { A.playbackRate = rate || 1; A.preservesPitch = true; } catch (e) {}
    const fail = () => { if (me.dead) return; me.dead = true; clearInterval(me.w); cur = null; try { A.onended = A.onerror = null; A.pause(); } catch (e) {} if (fallback) fallback(); else if (onEnd) onEnd(); };
    const p = A.play();
    if (p && p.catch) p.catch(() => { if (!me.paused) fail(); });
    // 読み込みが 止まった (通信が 遅い・切れた) ときは 4秒で あきらめて ブラウザ音声へ — リスニングが 固まらない
    let last = -1, still = 0;
    me.w = setInterval(() => {
      if (me.dead || cur !== me || A.ended) { clearInterval(me.w); return; }
      if (me.paused) { still = 0; return; }
      if (A.currentTime === last) still++; else still = 0;
      last = A.currentTime;
      if (still >= 4) fail();
    }, 1000);
    return true;
  }
  // 再生中の 速さを その場で 変える (f = 新しい 速さ / 今の 速さ)
  function rescale(f) { if (!A || !cur || !(f > 0)) return; try { A.playbackRate = Math.max(0.5, Math.min(2, A.playbackRate * f)); } catch (e) {} }
  // 一時停止 → その 場所から 再開。戻す・進む (秒)。今 どこか { t, d }
  function pause() { if (!cur || !A) return false; cur.paused = true; try { A.pause(); } catch (e) {} return true; }
  function resume(rate) { if (!cur || !cur.paused || !A) return false; cur.paused = false; try { if (rate) A.playbackRate = rate; const p = A.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { return false; } return true; }
  function seek(sec) { if (!cur || !A) return false; try { A.currentTime = Math.max(0, Math.min((A.duration || 1e9) - 0.1, A.currentTime + sec)); } catch (e) { return false; } return true; }
  const pos = () => (cur && A ? { t: A.currentTime || 0, d: A.duration || 0, paused: !!cur.paused, rate: A.playbackRate } : null);
  setTimeout(load, 1500);   // 첫 화면이 뜬 다음에 (목록 200KB)
  return { key: key, has: has, play: play, stop: stop, rescale: rescale, pause: pause, resume: resume, seek: seek, pos: pos, _ready: () => !!keys, _reload: load };
})();
