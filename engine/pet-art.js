/* engine/pet-art.js — コラドンと なかまたち の 絵 (SVG)。公式の 立ち絵 (assets/img/chars/spirits/) の デザインに そろえる
 * PetArt.draw({ sp, st, mood, form, eq, crack }) → <svg> 文字列
 *   sp: 種類 { body, dark, mark, dir(1 = 右上へ 飛ぶ / -1 = 左上へ), pat(なし|dot|stripe|star|heart) } ・ st: 0 たまご 1 あかちゃん 2 こども 3 わかもの 4 おとな
 *   mood: ok happy open sad sleep eat wow ・ form: 職業の 姿 (おとな) ・ eq: { hat, face, neck, back, hand } (お店の 服)
 * ※ 飛行機マークの 向きは コラドン = 右上・コラリン = 左上。絶対に 左右 反転しない。
 */
const PetArt = (function () {
  const LN = '#3d1d12', SW = 5;
  const SP = {
    kd: { name: 'コラドン', body: '#ffdd2e', dark: '#eab308', lite: '#fff3a0', mark: '#f26a1b', dir: 1 },
    kr: { name: 'コラリン', body: '#8df0cd', dark: '#4fcfa6', lite: '#d8fff0', mark: '#fffbe0', dir: -1 },
    sr: { name: 'シロ', body: '#cdb5f7', dark: '#a98be0', lite: '#efe4ff', mark: '#fff6e6', dir: 1 },
  };
  const P = (d, f, o) => '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + ((o && o.s) || LN) + '" stroke-width="' + ((o && o.w) || SW) + '" stroke-linejoin="round" stroke-linecap="round"' + ((o && o.x) || '') + '/>';
  const E = (x, y, rx, ry, f, o) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (o && o.n ? '' : ' stroke="' + ((o && o.s) || LN) + '" stroke-width="' + ((o && o.w) || SW) + '"') + ((o && o.x) || '') + '/>';
  const RC = (x, y, w, h, r, f, o) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '" stroke="' + ((o && o.s) || LN) + '" stroke-width="' + ((o && o.w) || 4) + '"' + ((o && o.x) || '') + '/>';
  const TX = (x, y, s, t, f) => '<text x="' + x + '" y="' + y + '" font-size="' + s + '" text-anchor="middle" font-weight="900" fill="' + (f || LN) + '" font-family="sans-serif">' + t + '</text>';
  const star = (x, y, r, f, sw) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); } return '<path d="' + d + 'Z" fill="' + f + '"' + (sw ? ' stroke="' + LN + '" stroke-width="' + sw + '" stroke-linejoin="round"' : '') + '/>'; };
  const spark = (x, y, r, f) => '<path d="M' + x + ' ' + (y - r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + 'Z" fill="' + f + '"/>';
  const PLANE = 'M0-22C4-22 5-15 5-9L22 3L22 8L5 4L4 14L10 19L10 23L0 20L-10 23L-10 19L-4 14L-5 4L-22 8L-22 3L-5-9C-5-15-4-22 0-22Z';
  function plane(x, y, k, c, dir) { const t = dir > 0 ? '<path d="M' + (x - 13 * k) + ' ' + (y + 11 * k) + 'L' + (x - 46 * k) + ' ' + (y + 28 * k) + '" stroke="' + c + '" stroke-width="' + 5 * k + '" stroke-dasharray="' + 8 * k + ' ' + 7 * k + '" stroke-linecap="round" fill="none"/>' : [0, 1, 2].map(i => '<circle cx="' + (x + (20 + i * 13) * k) + '" cy="' + (y + (16 + i * 6) * k) + '" r="' + (4.4 - i * 0.6) * k + '" fill="' + c + '"/>').join(''); return t + '<path d="' + PLANE + '" fill="' + c + '" transform="translate(' + x + ' ' + y + ') rotate(' + (dir > 0 ? 58 : -52) + ') scale(' + k + ')"/>'; }

  // ───── 顔 ─────
  function eye(x, y, k) { return E(x, y, 21 * k, 24 * k, '#fff', { w: 4 }) + '<ellipse cx="' + (x + 2 * k) + '" cy="' + (y + 1) + '" rx="' + 17 * k + '" ry="' + 20 * k + '" fill="#1c2450"/><path d="M' + (x - 21 * k) + ' ' + (y - 4 * k) + 'L' + (x - 4 * k) + ' ' + (y + 2 * k) + 'L' + (x - 19 * k) + ' ' + (y + 11 * k) + 'Z" fill="#fff"/><ellipse cx="' + (x - 5 * k) + '" cy="' + (y - 11 * k) + '" rx="' + 5 * k + '" ry="' + 5.5 * k + '" fill="#fff"/>' + spark(x + 8 * k, y - 5 * k, 9 * k, '#ffe04a') + '<circle cx="' + (x + 7 * k) + '" cy="' + (y + 10 * k) + '" r="' + 2.6 * k + '" fill="#fff"/>'; }
  function face(m, y) {
    const c = '<ellipse cx="113" cy="' + (y + 29) + '" rx="14" ry="9" fill="#ff8f8f" opacity=".55"/><ellipse cx="207" cy="' + (y + 29) + '" rx="14" ry="9" fill="#ff8f8f" opacity=".55"/>', arc = (x, up) => P('M' + (x - 15) + ' ' + (y + (up ? 5 : -2)) + 'Q' + x + ' ' + (y + (up ? -13 : 14)) + ' ' + (x + 15) + ' ' + (y + (up ? 5 : -2)), '', { w: 6 });
    const smile = P('M151 ' + (y + 26) + 'Q160 ' + (y + 35) + ' 169 ' + (y + 26), '', { w: 4.5 }), big = P('M147 ' + (y + 22) + 'Q160 ' + (y + 26) + ' 173 ' + (y + 22) + 'Q172 ' + (y + 43) + ' 160 ' + (y + 43) + 'Q148 ' + (y + 43) + ' 147 ' + (y + 22) + 'Z', '#d9302c', { w: 4 }) + '<path d="M152 ' + (y + 37) + 'Q160 ' + (y + 31) + ' 168 ' + (y + 37) + 'Q165 ' + (y + 41) + ' 160 ' + (y + 41) + 'Q155 ' + (y + 41) + ' 152 ' + (y + 37) + 'Z" fill="#ff8d86"/>';
    const e2 = '<g class="pa-eyes">' + eye(127, y, 1) + eye(193, y, 1) + '</g>';
    if (m === 'happy') return c + arc(127, 1) + arc(193, 1) + big;
    if (m === 'sleep') return c + arc(127, 0) + arc(193, 0) + E(160, y + 30, 5, 6, '#8a2a22', { w: 3 });
    if (m === 'sad') return c + e2 + P('M108 ' + (y - 32) + 'L132 ' + (y - 40), '', { w: 5 }) + P('M212 ' + (y - 32) + 'L188 ' + (y - 40), '', { w: 5 }) + P('M151 ' + (y + 33) + 'Q160 ' + (y + 24) + ' 169 ' + (y + 33), '', { w: 4.5 });
    if (m === 'wow') return c + e2 + E(160, y + 32, 8, 10, '#d9302c', { w: 4 });
    if (m === 'eat') return c + arc(127, 1) + arc(193, 1) + '<g class="pa-chew">' + E(160, y + 30, 11, 8, '#d9302c', { w: 4 }) + '</g>';
    return c + e2 + (m === 'open' ? big : smile);
  }
  function horn(k, y, c1, c2) { return '<g transform="translate(160 ' + y + ') scale(' + k + ')">' + P('M0-66L-23 0Q0 12 23 0Z', c1 || '#fb923c') + '<path d="M0-58L8 3Q15 2 20-1L1-60Z" fill="' + (c2 || '#ea6a12') + '"/><path d="M-3-44L-13-6" stroke="#ffd9a8" stroke-width="5" stroke-linecap="round"/></g>'; }
  function collar(k, y, c1) { let s = ''; [[-52, -8, 62], [-40, 6, 42], [-22, 13, 20], [0, 15, 0], [22, 13, -20], [40, 6, -42], [52, -8, -62]].forEach(p => { s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="12" ry="18" transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')" fill="' + (c1 || '#fb8a2e') + '" stroke="' + LN + '" stroke-width="' + 4.5 / k + '"/>'; }); return '<g transform="translate(160 ' + y + ') scale(' + k + ')">' + s + '</g>'; }
  function pattern(sp, id) {
    if (!sp.pat) return '';
    const c = sp.dark, o = 'opacity=".5"';
    const g = sp.pat === 'dot' ? [[112, 104, 9], [204, 98, 11], [190, 84, 6], [130, 86, 6], [224, 122, 8], [98, 134, 6]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="' + c + '" ' + o + '/>').join('')
      : sp.pat === 'stripe' ? '<path d="M96 96Q120 88 128 78M224 96Q200 88 192 78M90 118Q104 112 110 104M230 118Q216 112 210 104" stroke="' + c + '" stroke-width="8" stroke-linecap="round" fill="none" ' + o + '/>'
      : sp.pat === 'star' ? '<g ' + o + '>' + star(116, 100, 12, c) + star(203, 98, 14, c) + star(222, 126, 8, c) + '</g>'
      : '<path d="M160 104C150 92 136 100 144 112L160 124L176 112C184 100 170 92 160 104Z" fill="#ff7d9a" ' + o + ' transform="translate(62 2) scale(.88)"/>';
    return '<g clip-path="url(#' + id + 'h)">' + g + '</g>';
  }

  // ───── 服と 小物 ───── slot: hat (つのの 後ろ) / face / neck / back / cloth / hand (右手) / hand2 (左手)
  const I = {
    cap: { hat: P('M92 112Q96 62 160 60Q224 62 228 112Q160 96 92 112Z', '#24406e') + P('M88 114Q160 92 232 114Q236 126 226 128Q160 108 94 128Q84 126 88 114Z', '#16294a') + star(160, 98, 11, '#ffd54a', 2) },
    grad: { hat: P('M98 104Q100 76 160 74Q220 76 222 104Q160 92 98 104Z', '#33333f') + P('M160 50L250 82L160 108L70 82Z', '#26262f') + P('M238 86L240 118', '', { s: '#f0b429', w: 5 }) + E(240, 124, 6, 9, '#f0b429', { w: 3 }) },
    safari: { hat: P('M100 104Q104 58 160 56Q216 58 220 104Z', '#d9b779') + P('M72 110Q160 78 248 110Q250 122 160 112Q70 122 72 110Z', '#c9a25c') + P('M101 100Q160 82 219 100', '', { s: '#8a5a2a', w: 9 }) },
    beret: { hat: P('M94 108Q74 78 130 62Q200 46 232 84Q240 104 222 108Q160 92 94 108Z', '#a8323e') },
    helmet: { hat: P('M94 112Q92 56 160 54Q228 56 226 112Z', '#ffc72e') + P('M82 114Q160 98 238 114', '', { w: 10, s: '#d99a10' }) + RC(140, 56, 40, 40, 8, '#ffe07a', { w: 3 }) + TX(160, 86, 24, '+', '#2a8a4a') },
    deer: { hat: P('M98 110Q98 62 160 58Q222 62 222 110Q160 96 98 110Z', '#a5764a') + P('M118 66L132 104M160 58V96M202 66L188 104M100 92Q160 74 220 92', '', { s: '#7a4f2a', w: 3 }) + P('M70 116Q84 98 104 104Q104 118 84 126Z', '#8f6238') + P('M250 116Q236 98 216 104Q216 118 236 126Z', '#8f6238') },
    silk: { hat: P('M106 100L112 40Q160 30 208 40L214 100Z', '#2c2438') + P('M107 90Q160 78 213 90L214 100Q160 88 106 100Z', '#c23a5a', { w: 3 }) + P('M82 106Q160 78 238 106Q236 118 160 104Q84 118 82 106Z', '#2c2438') },
    crown: { hat: P('M100 104L94 50L128 78L160 44L192 78L226 50L220 104Q160 88 100 104Z', '#ffcf3a') + E(96, 52, 6, 6, '#e2453a', { w: 3 }) + E(224, 52, 6, 6, '#e2453a', { w: 3 }) + E(122, 90, 6, 6, '#3aa0e2', { w: 3 }) + E(198, 90, 6, 6, '#3aa0e2', { w: 3 }) },
    phones: { hat: P('M88 134Q84 64 160 62Q236 64 232 134', '', { s: '#3a3f55', w: 11 }) + RC(74, 124, 24, 42, 11, '#ff6a5a') + RC(222, 124, 24, 42, 11, '#ff6a5a') },
    ribbon: { hat: P('M196 76L228 54L232 92Z', '#ff6f9c') + P('M196 76L172 52L164 88Z', '#ff6f9c') + E(196, 76, 8, 9, '#ff9fbd', { w: 4 }) },
    straw: { hat: P('M106 102Q108 60 160 58Q212 60 214 102Z', '#f3d48a') + P('M64 112Q160 74 256 112Q252 126 160 114Q68 126 64 112Z', '#ecc46a') + P('M106 98Q160 80 214 98', '', { s: '#d9432f', w: 9 }) },
    knit: { hat: P('M94 108Q96 60 160 58Q224 60 226 108Z', '#5a9ed8') + RC(86, 96, 148, 24, 12, '#e8f2fb') + P('M112 100V116M134 98V114M160 97V113M186 98V114M208 100V116', '', { s: '#b8cfe2', w: 4 }) },
    chef: { hat: P('M104 104Q78 84 100 64Q104 40 136 48Q160 30 184 48Q216 40 220 64Q242 84 216 104Q160 90 104 104Z', '#fff') },
    flower: { hat: [[98, 100, '#ff8fb0'], [122, 82, '#ffd84a'], [198, 82, '#ff8fb0'], [222, 100, '#9ad0ff'], [146, 74, '#fff'], [176, 74, '#fff']].map(p => [0, 1, 2, 3, 4].map(i => '<circle cx="' + (p[0] + 9 * Math.cos(i * 1.257)).toFixed(1) + '" cy="' + (p[1] + 9 * Math.sin(i * 1.257)).toFixed(1) + '" r="7" fill="' + p[2] + '" stroke="' + LN + '" stroke-width="2.5"/>').join('') + '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="#f4a21c"/>').join('') },
    santa: { hat: P('M98 104Q104 52 176 50Q240 50 252 92Q222 74 214 104Q160 90 98 104Z', '#d8322c') + RC(88, 94, 144, 22, 11, '#fff') + E(252, 98, 13, 13, '#fff') },
    kabuto: { hat: P('M94 112Q92 58 160 56Q228 58 226 112Z', '#33415f') + P('M160 92Q120 78 100 30Q132 50 160 74Q188 50 220 30Q200 78 160 92Z', '#ffcf3a') + P('M88 114Q160 96 232 114', '', { s: '#c23a3a', w: 10 }) },
    glasses: { face: E(127, 0, 29, 30, 'rgba(255,255,255,.12)', { w: 5, s: '#33333f' }) + E(193, 0, 29, 30, 'rgba(255,255,255,.12)', { w: 5, s: '#33333f' }) + P('M156 -2Q160 -7 164 -2', '', { s: '#33333f' }) },
    shades: { face: P('M94-14L156-10Q154 22 126 20Q98 18 94-14Z', '#23232e') + P('M226-14L164-10Q166 22 194 20Q222 18 226-14Z', '#23232e') + P('M104-4L116 10M206-4L194 10', '', { s: '#8a8aa0', w: 4 }) + P('M155-9H165', '', { w: 6, s: '#23232e' }) },
    goggles: { face: P('M90-4Q86-34 126-34H194Q234-34 230-4Q230 26 194 26H126Q90 26 90-4Z', 'rgba(150,220,255,.35)', { s: '#3a7ab0', w: 7 }) + P('M108-18L122-26', '', { s: '#fff', w: 6 }) },
    monocle: { face: E(193, 0, 29, 30, 'rgba(255,255,255,.15)', { w: 5, s: '#c9962a' }) + P('M220 14Q240 50 214 74', '', { s: '#c9962a', w: 3 }) },
    mask: { face: P('M126 20Q160 12 194 20Q196 50 160 54Q124 50 126 20Z', '#cfe6f5') + P('M138 30H182M140 39H180', '', { s: '#9cbfd6', w: 3 }) + P('M126 26L94 14M194 26L226 14', '', { s: '#c8d4de', w: 3 }) },
    scarf: { neck: P('M106 200Q160 226 214 200Q220 216 208 222Q160 240 112 222Q100 216 106 200Z', '#e0483e') + P('M196 218L214 268L190 274L178 224Z', '#e0483e') + P('M110 212Q160 234 210 212', '', { s: '#fff', w: 4 }) },
    bowtie: { neck: P('M160 214L128 198V232ZM160 214L192 198V232Z', '#3a6ad0') + E(160, 214, 8, 9, '#6a92ea', { w: 4 }) },
    medal: { neck: P('M130 202L160 240L190 202', '', { s: '#3a7ad0', w: 9 }) + E(160, 250, 17, 17, '#ffd23a') + star(160, 250, 10, '#fff6d0', 2) },
    bell: { neck: P('M108 204Q160 228 212 204', '', { s: '#c23a3a', w: 11 }) + E(160, 226, 13, 13, '#ffd23a') + P('M152 228H168', '', { w: 3 }) },
    cape: { back: P('M116 198Q80 250 76 292Q118 280 160 290Q202 280 244 292Q240 250 204 198Z', '#c0323c') },
    kmantle: { back: P('M112 196Q62 250 58 300Q110 286 160 298Q210 286 262 300Q258 250 208 196Z', '#8a2aa0') + P('M58 300Q110 286 160 298Q210 286 262 300', '', { s: '#fff', w: 12 }) },
    wings: { back: P('M118 220Q60 160 34 190Q28 218 62 226Q34 236 56 256Q90 262 120 240Z', '#fff7d0') + P('M202 220Q260 160 286 190Q292 218 258 226Q286 236 264 256Q230 262 200 240Z', '#fff7d0') },
    pack: { back: RC(98, 204, 124, 76, 22, '#3f8f5a') + RC(84, 224, 22, 44, 9, '#357a4c') + RC(214, 224, 22, 44, 9, '#357a4c') + P('M112 204Q160 184 208 204', '', { s: '#c9a25c', w: 12 }) },
    bee: { back: E(98, 214, 30, 19, 'rgba(210,240,255,.85)', { w: 4, x: ' transform="rotate(-28 98 214)"' }) + E(222, 214, 30, 19, 'rgba(210,240,255,.85)', { w: 4, x: ' transform="rotate(28 222 214)"' }) },
    coat: { cloth: P('M122 208C108 238 110 262 118 286L150 288L156 226L132 206Z', '#fff') + P('M198 208C212 238 210 262 202 286L170 288L164 226L188 206Z', '#fff') + P('M118 256H136M184 256H202', '', { s: '#b9c6d2', w: 4 }) },
    suit: { cloth: P('M120 206C108 238 112 264 120 284L200 284C208 264 212 238 200 206Q160 226 120 206Z', '#eef2f7') + RC(138, 234, 44, 30, 7, '#8fa8c8') + '<circle cx="150" cy="249" r="5" fill="#e2453a"/><circle cx="164" cy="249" r="5" fill="#4ac06a"/>' + P('M120 274H200', '', { s: '#e07a2a', w: 6 }) },
    haori: { cloth: P('M122 206C108 238 110 262 118 286L148 288L156 224L134 206Z', '#3a3a5e') + P('M198 206C212 238 210 262 202 286L172 288L164 224L186 206Z', '#3a3a5e') + P('M150 246Q160 256 170 246', '', { s: '#fff', w: 5 }) },
    trench: { cloth: P('M120 206C106 238 110 266 116 288L204 288C210 266 214 238 200 206Q160 226 120 206Z', '#c79a62') + P('M160 220V288', '', { w: 3, s: '#8a6236' }) + P('M112 254Q160 262 208 254', '', { s: '#8a6236', w: 9 }) + '<circle cx="148" cy="238" r="4" fill="#6a4722"/><circle cx="172" cy="238" r="4" fill="#6a4722"/>' },
    vest: { cloth: P('M122 206C112 238 114 262 122 282L148 282L154 224L134 206Z', '#c9a25c') + P('M198 206C208 238 206 262 198 282L172 282L166 224L186 206Z', '#c9a25c') + RC(122, 246, 20, 18, 4, '#a5803e', { w: 3 }) + RC(178, 246, 20, 18, 4, '#a5803e', { w: 3 }) },
    stetho: { cloth: P('M136 208Q134 246 160 248Q186 246 184 208M160 248V262', '', { s: '#4a5568', w: 6 }) + E(160, 268, 10, 10, '#c3ccd8', { w: 4 }) },
    flask: { hand: P('M228 226H246V244L262 274Q264 286 252 286H222Q210 286 212 274L228 244Z', '#d8f1fb', { w: 4 }) + P('M219 262H255L261 275Q262 283 252 283H222Q212 283 213 275Z', '#7ad08a', { w: 0.01 }) + '<circle cx="232" cy="272" r="4" fill="#fff"/><circle cx="244" cy="268" r="3" fill="#fff"/>' },
    lens: { hand: P('M240 262L260 290', '', { s: '#7a4a22', w: 12 }) + E(230, 246, 21, 21, 'rgba(200,235,255,.65)', { w: 7, s: '#c9962a' }) + P('M218 240Q222 232 230 232', '', { s: '#fff', w: 4 }) },
    brush: { hand: P('M246 210L226 272', '', { s: '#c8a06a', w: 9 }) + P('M218 270Q230 268 234 276Q226 296 214 298Q212 282 218 270Z', '#26262f', { w: 3 }) },
    mic: { hand: P('M232 244L244 282', '', { s: '#44485a', w: 11 }) + E(229, 234, 14, 15, '#c3ccd8') + P('M218 230L238 238', '', { w: 2.5 }) },
    fan: { hand: P('M230 276L200 222Q236 198 272 226Z', '#fff4e2', { w: 4 }) + P('M230 276L214 214M230 276L236 208M230 276L256 214', '', { w: 2.5, s: '#a03a3a' }) + E(236, 232, 9, 9, '#e2453a', { n: 1 }) },
    plan: { hand: RC(206, 238, 58, 40, 5, '#4a8ad0', { x: ' transform="rotate(-10 235 258)"' }) + P('M216 266L232 246L250 262', '', { s: '#fff', w: 3 }) },
    laptop: { hand: RC(206, 228, 62, 42, 6, '#4a5068') + RC(212, 234, 50, 30, 3, '#9be0c0', { w: 2 }) + TX(237, 255, 16, '&lt;/&gt;', '#1c4a3a') + P('M200 274H274', '', { s: '#7a8098', w: 9 }) },
    sunny: { hand: P('M240 206L226 284', '', { s: '#8a5a2a', w: 7 }) + '<g transform="translate(242 200)">' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => '<path d="M0-18V-27" transform="rotate(' + i * 45 + ')" stroke="#f08a1c" stroke-width="5" stroke-linecap="round"/>').join('') + E(0, 0, 14, 14, '#ffd23a', { w: 4 }) + '</g>' + P('M236 216Q236 204 248 206Q256 196 264 206Q276 206 274 218Q256 222 236 216Z', '#fff', { w: 3.5 }) },
    camera: { hand: RC(208, 240, 56, 38, 8, '#3a3f55') + E(236, 260, 13, 13, '#9fd0ea', { w: 5 }) + RC(218, 232, 16, 10, 3, '#5a6078', { w: 3 }) + '<circle cx="256" cy="248" r="3.5" fill="#ffd23a"/>' },
    book: { hand: P('M206 240Q222 230 236 240Q250 230 266 240V280Q250 270 236 280Q222 270 206 280Z', '#fff8e6', { w: 4.5 }) + P('M236 240V280M214 250Q222 246 230 250M214 260Q222 256 230 260M242 250Q250 246 258 250M242 260Q250 256 258 260', '', { w: 2.5, s: '#a5803e' }) },
    globe: { hand: E(236, 250, 24, 24, '#6ab8e8') + '<path d="M222 236Q232 230 238 240Q234 250 224 250ZM240 252Q254 246 256 256Q250 268 240 264Z" fill="#6ac07a"/>' + P('M218 280H254', '', { w: 7, s: '#a5803e' }) },
    abacus: { hand: RC(204, 236, 66, 40, 5, '#8a5a2a') + RC(209, 241, 56, 30, 2, '#f7ead0', { w: 2 }) + [216, 228, 240, 252].map((x, i) => '<path d="M' + (x + 3) + ' 241V271" stroke="' + LN + '" stroke-width="2"/><ellipse cx="' + (x + 3) + '" cy="' + (248 + (i % 2) * 4) + '" rx="5" ry="3.4" fill="#d9682a"/><ellipse cx="' + (x + 3) + '" cy="264" rx="5" ry="3.4" fill="#d9682a"/>').join('') },
    shell: { hand: P('M236 280Q206 262 212 238Q236 218 260 238Q266 262 236 280Z', '#ffc0a8', { w: 4.5 }) + P('M236 278L224 234M236 278L236 230M236 278L248 234', '', { w: 2.5, s: '#c96a4a' }) },
    sword: { hand: P('M232 270L254 196L264 200L242 274Z', '#dfe8f2', { w: 4 }) + P('M222 264L254 274', '', { s: '#c9962a', w: 9 }) + P('M234 274L228 292', '', { s: '#7a3a22', w: 9 }) },
    wand: { hand: P('M244 214L228 284', '', { s: '#c9962a', w: 7 }) + star(247, 202, 20, '#ffe04a', 4) },
    balloon: { hand: P('M234 258Q262 232 282 196', '', { w: 2.5 }) + E(286, 164, 25, 31, '#ff6a6a') + P('M276 150Q280 142 288 144', '', { s: '#fff', w: 4 }) },
    onigiri: { hand: P('M236 226Q262 256 258 272Q236 284 214 272Q210 256 236 226Z', '#fff', { w: 4.5 }) + RC(224, 258, 24, 20, 2, '#26262f', { w: 2 }) },
    tuba: { hand: P('M212 270H244Q256 270 256 256V216', '', { s: '#e0a92a', w: 10 }) + P('M236 212Q256 224 276 212L268 194H246Z', '#ffd23a', { w: 4 }) },
    lantern: { hand: P('M236 206V222', '', { w: 4 }) + RC(216, 222, 40, 50, 18, '#ff8a4a') + P('M218 238H254M217 252H255', '', { w: 2.5, s: '#a03a1a' }) + E(236, 247, 7, 9, '#fff2b0', { n: 1 }) },
  };
  // おとなの 姿 17種 (実の 食べ方で 決まる)。items: かさねる 服
  const FORM = {
    math: { n: '算数博士', it: ['grad', 'glasses', 'abacus'] }, sci: { n: '実験はかせ', it: ['goggles', 'coat', 'flask'] }, soc: { n: '探検家', it: ['safari', 'vest', 'globe'] }, jp: { n: '文豪', it: ['beret', 'haori', 'brush'] }, eng: { n: '国際線パイロット', it: ['cap', 'bowtie', 'plan'] },
    'math+sci': { n: '宇宙飛行士', it: ['helmsp', 'suit'] }, 'math+soc': { n: '建築家', it: ['helmet', 'vest', 'plan'] }, 'jp+math': { n: '棋士', it: ['haori', 'fan'] }, 'eng+math': { n: 'プログラマー', it: ['phones', 'laptop'] },
    'sci+soc': { n: '気象予報士', it: ['bowtie', 'glasses', 'sunny'] }, 'jp+sci': { n: 'お医者さん', it: ['mirror', 'coat', 'stetho'] }, 'eng+sci': { n: '海の 研究者', it: ['goggles', 'shell'] },
    'jp+soc': { n: '名探偵', it: ['deer', 'trench', 'lens'] }, 'eng+soc': { n: '世界旅行家', it: ['straw', 'pack', 'camera'] }, 'eng+jp': { n: 'ミュージカルスター', it: ['silk', 'cape', 'mic'] },
    king: { n: '知の 王さま', it: ['crown', 'kmantle', 'book'], rare: 1 }, hero: { n: '星の ゆうしゃ', it: ['wings', 'medal', 'sword'], rare: 1 },
  };
  I.helmsp = { top: '<circle cx="160" cy="134" r="92" fill="rgba(190,230,255,.22)" stroke="#dfe8f2" stroke-width="9"/><circle cx="160" cy="134" r="97" fill="none" stroke="' + LN + '" stroke-width="3"/><path d="M96 96Q112 66 142 58" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none"/>', hornS: 0.62 };
  I.mirror = { hat: P('M94 108Q160 82 226 108', '', { s: '#e8eef4', w: 13 }) + E(160, 92, 16, 16, '#cfe0ee') };

  function parts(p) { const L = []; if (p.form && FORM[p.form]) FORM[p.form].it.forEach(k => L.push(I[k])); const e = p.eq || {}, o = {}; ['hat', 'face', 'neck', 'back', 'cloth', 'hand', 'top'].forEach(s => { o[s] = L.map(x => (x && x[s]) || '').join(''); if (e[s] && I[e[s]]) o[s] = I[e[s]][s] || ''; }); o.hornS = L.reduce((a, x) => (x && x.hornS) || a, 1); if (e.hat) { o.top = ''; o.hornS = 1; } return o; }
  let uid = 0;
  function draw(p, size) {
    const sp = p.sp || SP.kd, st = p.st == null ? 4 : p.st, m = p.mood || 'ok', id = 'pa' + (++uid);
    const defs = '<defs><radialGradient id="' + id + '" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="' + (sp.lite || '#fff') + '"/><stop offset=".45" stop-color="' + sp.body + '"/><stop offset="1" stop-color="' + sp.dark + '"/></radialGradient><clipPath id="' + id + 'h"><ellipse cx="160" cy="140" rx="70" ry="64"/></clipPath></defs>', F = 'url(#' + id + ')';
    let g = '';
    if (st === 0) {
      const ck = p.crack || 0;
      g = '<g class="pa-egg">' + E(160, 200, 78, 98, F) + '<path d="M108 158Q116 122 142 112" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none" opacity=".75"/>' + [[118, 236, 13], [208, 170, 15], [196, 262, 11], [140, 280, 8]].map(q => '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="' + sp.dark + '" opacity=".55"/>').join('') + plane(160, 206, 1.25, sp.mark, sp.dir) + (ck ? P('M92 168L112 184L126 164L146 186' + (ck > 1 ? 'L164 166L182 188L200 166L226 184' : ''), '', { w: 5 }) : '') + '</g>';
    } else {
      const X = parts(p), hy = 140, baby = st === 1;
      const head = '<g class="pa-head">' + (X.hat && !baby ? '' : '') + E(160, hy, 72, 66, F) + pattern(sp, id) + '<path d="M104 112Q114 92 134 86" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".7"/>' + (X.hat || '') + horn(X.hornS * (baby ? 0.5 : st === 2 ? 0.72 : 1), X.hat ? (/silk|chef/.test((p.eq || {}).hat || '') || p.form === 'eng+jp' && !(p.eq || {}).hat ? 42 : 64) : 78, sp.horn, sp.horn2) + face(m, hy + 2) + (X.face ? '<g transform="translate(0 ' + (hy + 2) + ')">' + X.face + '</g>' : '') + (X.top || '') + '</g>';
      if (baby) g = '<g transform="translate(160 305) scale(.86) translate(-160 -205)">' + E(128, 202, 17, 11, sp.body) + E(192, 202, 17, 11, sp.body) + E(86, 156, 13, 17, sp.body, { x: ' transform="rotate(28 86 156)"' }) + E(234, 156, 13, 17, sp.body, { x: ' transform="rotate(-28 234 156)"' }) + head + '</g>';
      else {
        const k = st === 2 ? 0.74 : st === 3 ? 0.9 : 1, up = (1 - k) * 100;
        const armL = '<g class="pa-armL">' + P('M124 210C102 220 86 244 90 260C95 271 111 268 120 255C128 243 133 228 131 214Z', F) + '</g>', armR = '<g class="pa-armR">' + (m === 'happy' ? P('M196 214C214 208 230 186 230 170C226 160 212 162 204 174C196 186 190 200 190 212Z', F) : P('M196 210C218 220 234 244 230 260C225 271 209 268 200 255C192 243 187 228 189 214Z', F)) + '</g>';
        const body = P('M122 204C108 236 112 262 122 280C118 292 116 301 126 305C138 309 152 308 154 298L156 285Q160 281 164 285L166 298C168 308 182 309 194 305C204 301 202 292 198 280C208 262 212 236 198 204Z', F);
        const low = '<g transform="translate(160 306) scale(' + k + ') translate(-160 -306)">' + (X.back || '') + armL + (X.hand ? '' : armR) + body + (X.cloth || plane(166, 240, 0.82, sp.mark, sp.dir)) + (X.hand ? armR + X.hand : '') + '</g>';
        const hk = st === 2 ? 1.02 : 1;
        g = low + '<g transform="translate(0 ' + up + ')">' + collar(st === 2 ? 0.86 : 1, 196, sp.col) + (X.neck || '') + '<g transform="translate(160 140) scale(' + hk + ') translate(-160 -140)">' + head + '</g></g>';
      }
    }
    return '<svg viewBox="0 -26 320 346" class="pa ' + ('st' + st) + ' m-' + m + '"' + (size ? ' width="' + Math.round(size * 0.925) + '" height="' + size + '"' : '') + ' aria-hidden="true">' + defs + (st === 1 ? '' : '') + '<ellipse cx="160" cy="308" rx="' + (st === 0 ? 62 : 58) + '" ry="8" fill="#000" opacity=".13"/>' + g + '</svg>';
  }
  // 志望校の 校章 (盾 + しるし)。制服の リボンと 学生ぼうは I に 足す
  const EM = { waka: '<path d="M0 14V-4M0 2Q-16 2-15-14Q0-14 0 2ZM0-4Q2-18 15-16Q15-3 0-4Z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>', kazu: '<path d="M-13 13V-14L15 13ZM-6 6H3L-6-3Z" fill="#fff" fill-rule="evenodd"/>', hosi: star(0, -1, 17, '#fff', 0), koto: '<path d="M0-9Q-8-15-17-12V11Q-8 8 0 14Q8 8 17 11V-12Q8-15 0-9Z" fill="#fff"/><path d="M0-8V12" stroke="#b0483a" stroke-width="2"/>', seka: '<circle r="15" fill="none" stroke="#fff" stroke-width="3"/><path d="M-15 0H15M0-15V15M0-15Q-12 0 0 15M0-15Q12 0 0 15" fill="none" stroke="#fff" stroke-width="2"/>', tepp: '<path d="M-18 13L-4-12L3 0L8-7L18 13Z" fill="#fff"/><path d="M-4-12V-19L6-16L-4-13" fill="#ffd54a" stroke="#ffd54a"/>' };
  const shield = (id, c) => '<path d="M0-27Q14-20 25-21V2Q25 20 0 30Q-25 20-25 2V-21Q-14-20 0-27Z" fill="' + c + '" stroke="#fff6d8" stroke-width="4"/><path d="M0-30Q15-22 28-23V2Q28 23 0 33Q-28 23-28 2V-23Q-15-22 0-30Z" fill="none" stroke="#5a3a1a" stroke-width="2.5"/>' + (EM[id] || '');
  const emblem = (id, size) => '<svg viewBox="-34 -36 68 74" width="' + Math.round(size * .92) + '" height="' + size + '" aria-hidden="true">' + shield(id, Power.SC[id].c) + '</svg>';
  Object.keys(EM).forEach(k => { const c = Power.SC[k].c; I['sb_' + k] = { neck: P('M112 198Q160 236 208 198L214 212Q160 256 106 212Z', c) + P('M150 224L128 262L146 260L154 272L166 232Z', c) + P('M170 224L192 262L174 260L166 272L154 232Z', c) + '<g transform="translate(160 232) scale(.72)">' + shield(k, c) + '</g>' }; });
  I.scap = { hat: P('M94 106Q86 66 160 58Q234 66 226 106Q160 88 94 106Z', '#1f2c4d') + P('M96 104Q160 84 224 104L222 116Q160 96 98 116Z', '#c9a032') + P('M106 114Q160 98 214 114Q206 130 160 124Q114 130 106 114Z', '#10182c') + star(160, 84, 11, '#ffd54a', 2) };
  // お店の 絵 (服だけ)
  const BOX = { hat: '56 20 208 120', face: '80 -44 160 104', neck: '90 184 140 100', back: '24 150 272 160', hand: '194 126 122 172' };
  function icon(k) { const it = I[k], s = Object.keys(BOX).find(x => it && it[x]); return s ? '<svg viewBox="' + BOX[s] + '" class="pa-ic" aria-hidden="true">' + it[s] + '</svg>' : ''; }
  // 色を まぜる (次の 世代)
  const h2 = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), hx = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  // 色相で まぜる (黄 + むらさき が 灰色に ならない ように)
  function hsl(c) { const [r, g, b] = h2(c).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; let h = 0; if (d) h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; }
  function unhsl(h, s, l) { const f = n => { const k = (n + h / 30) % 12; return (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255; }; return hx([f(0), f(8), f(4)]); }
  const mix = (a, b, t) => { const x = hsl(a), y = hsl(b); let d = y[0] - x[0]; if (d > 180) d -= 360; if (d < -180) d += 360; return unhsl((x[0] + d * t + 360) % 360, Math.min(.8, Math.max(.5, x[1] + (y[1] - x[1]) * t)), Math.max(.58, Math.min(.8, x[2] + (y[2] - x[2]) * t))); };
  function tone(body) { const r = h2(body); return { body: body, dark: hx(r.map(v => v * 0.8)), lite: hx(r.map(v => v + (255 - v) * 0.65)) }; }
  return { draw: draw, icon: icon, emblem: emblem, SP: SP, FORM: FORM, I: I, mix: mix, tone: tone, _box: BOX };
})();
if (typeof module !== 'undefined') module.exports = PetArt;
