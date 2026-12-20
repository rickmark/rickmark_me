// Curve art for the ECC research pages, drawn at build time as inline SVG so it
// needs no JavaScript or image files, follows the design tokens, and stays crisp.
// Every figure sits on the graphite band, so it uses the fixed band colours
// (.c-curve amber, .c-signal teal, .c-axis muted); see assets/style.css.

const f = n => Number(n.toFixed(2));
const poly = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('');

// Points (x, y) with y² = x³ + a·x + b over F_p, excluding the point at infinity.
export function fieldPoints(p, a, b) {
  const roots = new Map();
  for (let y = 0; y < p; y++) {
    const s = (y * y) % p;
    if (!roots.has(s)) roots.set(s, []);
    roots.get(s).push(y);
  }
  const out = [];
  for (let x = 0; x < p; x++) {
    const rhs = (((x * x % p) * x + a * x + b) % p + p) % p;
    for (const y of roots.get(rhs) || []) out.push([x, y]);
  }
  return out;
}

// The real curve y² = x³ + 7 with the chord construction P + Q, in a w×h box.
function realPanel(w, h) {
  const [x0, x1, y0, y1] = [-2.6, 4.2, -9.5, 9.5];
  const sx = x => (x - x0) / (x1 - x0) * w;
  const sy = y => h - (y - y0) / (y1 - y0) * h;
  const xmin = -Math.cbrt(7);
  const upper = [];
  for (let i = 0; i <= 240; i++) {
    // Sample densely near the vertical tangent at x = −∛7.
    const t = i / 240;
    const x = xmin + (x1 - xmin) * t * t;
    const y = Math.sqrt(Math.max(0, x ** 3 + 7));
    if (y <= y1 + 1) upper.push([x, y]);
  }
  const lower = upper.map(([x, y]) => [x, -y]).reverse();
  const curve = poly([...lower, ...upper].map(([x, y]) => [sx(x), sy(y)]));
  const yOn = x => Math.sqrt(x ** 3 + 7);
  const P = [-1.85, yOn(-1.85)], Q = [0.5, yOn(0.5)];
  const m = (Q[1] - P[1]) / (Q[0] - P[0]);
  const xr = m * m - P[0] - Q[0];
  const yr = m * (P[0] - xr) - P[1]; // P + Q = (xr, yr); the chord meets the curve at (xr, −yr).
  const R = [xr, -yr], S = [xr, yr];
  const line = [[x0, P[1] + m * (x0 - P[0])], [x1, P[1] + m * (x1 - P[0])]];
  const dot = ([x, y], cls, r = 6) => `<circle class="${cls}" cx="${f(sx(x))}" cy="${f(sy(y))}" r="${r}"/>`;
  const label = ([x, y], text, dx, dy) => `<text class="c-label" x="${f(sx(x) + dx)}" y="${f(sy(y) + dy)}">${text}</text>`;
  return `
    <path class="c-axis" d="M0 ${f(sy(0))}H${w}M${f(sx(0))} 0V${h}"/>
    <path class="c-chord" d="${poly(line.map(([x, y]) => [sx(x), sy(y)]))}"/>
    <path class="c-reflect" d="M${f(sx(xr))} ${f(sy(R[1]))}V${f(sy(S[1]))}"/>
    <path class="c-curve-line" d="${curve}"/>
    ${dot(P, 'c-signal-dot')}${dot(Q, 'c-signal-dot')}${dot(R, 'c-muted-dot', 5)}${dot(S, 'c-curve-dot', 7)}
    ${label(P, 'P', -8, -16)}${label(Q, 'Q', -6, -16)}${label(R, '−(P+Q)', -30, -16)}${label(S, 'P+Q', 12, 6)}`;
}

function scatter(points, p, w, h, cls, r) {
  return points.map(([x, y]) => `<circle class="${cls}" cx="${f((x + 0.5) / p * w)}" cy="${f(h - (y + 0.5) / p * h)}" r="${r}"/>`).join('');
}

// Hero figure: the same equation over ℝ (a smooth curve) and over F_p (a point cloud).
// The F_p panel is redrawn by the inline script when a reader picks another prime.
export const heroPrimes = [67, 223, 1009];
export function heroFigure() {
  const p = 223;
  const pts = fieldPoints(p, 0, 7);
  return `<figure class="curve-hero" data-curve-hero>
  <div class="curve-hero-panels">
    <div class="curve-panel">
      <p class="curve-panel-label"><span class="label">Over the reals</span> <span class="curve-eq">y² = x³ + 7</span></p>
      <svg class="curve-art" viewBox="0 0 480 360" role="img" aria-labelledby="curve-real-title">
        <title id="curve-real-title">The secp256k1 equation y² = x³ + 7 drawn over the real numbers: one smooth branch, symmetric about the x-axis. A chord through points P and Q meets the curve a third time; reflecting that point across the x-axis gives P + Q.</title>
        ${realPanel(480, 360)}
      </svg>
      <p class="curve-panel-note">Draw a line through P and Q; it meets the curve once more. Reflect that point and you have P + Q. That chord rule is the whole group law.</p>
    </div>
    <div class="curve-panel">
      <p class="curve-panel-label"><span class="label">Over F<sub>p</sub></span> <span class="curve-eq">y² ≡ x³ + 7 (mod <span data-field-p>${p}</span>)</span></p>
      <svg class="curve-art" viewBox="0 0 360 360" role="img" aria-labelledby="curve-field-title">
        <title id="curve-field-title">The same equation reduced modulo a small prime: the curve becomes a scattered, mirror-symmetric cloud of points.</title>
        <rect class="c-frame" x="0.5" y="0.5" width="359" height="359"/>
        <g data-field-points>${scatter(pts, p, 360, 360, 'c-curve-dot', 2.6)}</g>
      </svg>
      <p class="curve-panel-note"><span data-field-count>${pts.length + 1}</span> points, counting the point at infinity. Pick a prime:
        <span class="prime-chips" role="group" aria-label="Field size">${heroPrimes.map(q => `<button type="button" data-p="${q}"${q === p ? ' aria-pressed="true"' : ' aria-pressed="false"'}>p = ${q}</button>`).join('')}</span></p>
    </div>
  </div>
  <figcaption class="curve-hero-caption">
    <span><b>secp256k1</b> is this curve over F<sub>p</sub> with p = 2²⁵⁶ − 2³² − 977.</span>
    <span>Its group has prime order n ≈ 1.16 × 10⁷⁷, cofactor h = 1.</span>
    <a href="/research/interactives/shapes-of-secp256k1/">Rotate it as a torus →</a>
  </figcaption>
  <script>${heroScript}</script>
</figure>`;
}

// Kept small and dependency-free; mirrors fieldPoints() and scatter() above.
const heroScript = `(()=>{const fig=document.currentScript.closest('[data-curve-hero]');
const g=fig.querySelector('[data-field-points]'),ns='http://www.w3.org/2000/svg';
const draw=p=>{const sq=new Map();for(let y=0;y<p;y++){const s=y*y%p;(sq.get(s)||sq.set(s,[]).get(s)).push(y)}
const r=p>500?1.3:p>150?2.6:4.2;g.replaceChildren();let n=1;
for(let x=0;x<p;x++)for(const y of sq.get((x*x%p*x+7)%p)||[]){n++;const c=document.createElementNS(ns,'circle');
c.setAttribute('class','c-curve-dot');c.setAttribute('cx',((x+.5)/p*360).toFixed(2));c.setAttribute('cy',(360-(y+.5)/p*360).toFixed(2));c.setAttribute('r',r);g.append(c)}
fig.querySelector('[data-field-p]').textContent=p;fig.querySelector('[data-field-count]').textContent=n;
fig.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.p===p)))};
fig.querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',()=>draw(+b.dataset.p)))})();`;

// ---- Card thumbnails (320×180) -------------------------------------------------

function torus(w, h) {
  const R = 2.2, r = 0.9, tilt = 1.05, scale = 46;
  const project = (u, v) => {
    const x = (R + r * Math.cos(v)) * Math.cos(u), y = (R + r * Math.cos(v)) * Math.sin(u), z = r * Math.sin(v);
    const y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
    return [[w / 2 + x * scale, h / 2 + y2 * scale], z2];
  };
  const lines = [];
  for (let i = 0; i < 18; i++) {
    const u = i / 18 * 2 * Math.PI;
    lines.push(`<path class="${i % 3 ? 'c-wire' : 'c-wire-strong'}" d="${poly(Array.from({length: 49}, (_, k) => project(u, k / 48 * 2 * Math.PI)[0]))}"/>`);
  }
  for (let j = 0; j < 8; j++) {
    const v = j / 8 * 2 * Math.PI;
    lines.push(`<path class="${j === 2 ? 'c-signal-line' : 'c-wire'}" d="${poly(Array.from({length: 97}, (_, k) => project(k / 96 * 2 * Math.PI, v)[0]))}"/>`);
  }
  return lines.join('');
}

// Verified factorizations of B and of the four x(G/2) (ecc-curve-research addendum, Finding 10).
const constants = [
  ['secp192k1', [2, 17, 17, 17, 193, 2393, 9466162591, 561518584391, 5416283912548426107367763]],
  ['secp224k1 = secp256k1', [3, 3513247399, 17979416809, 2931100532903, 156485753454905353]],
  ['secp160k1', [2, 3, 61, 113, 375481, 1680634250270909, 15925967632549675403627]],
  ['B', [2, 3, 7, 43, 13217, 147227, 10701583, 1003369105457, 83266702588577]],
];
function collapse(w, h) {
  const t0 = -26, pad = 14;
  const value = (ps, t) => ps.reduce((s, q) => s + Math.log10(1 + (q - 1) * 10 ** t), 0);
  const top = Math.max(...constants.map(([, ps]) => value(ps, 0)));
  const classes = ['c-curve-line', 'c-signal-line', 'c-paper-line', 'c-muted-line'];
  const paths = constants.map(([, ps], i) => {
    const pts = Array.from({length: 121}, (_, k) => {
      const t = t0 + (k / 120) * -t0;
      return [pad + (t - t0) / -t0 * (w - 2 * pad), h - pad - value(ps, t) / top * (h - 2 * pad)];
    });
    return `<path class="${classes[i]}" d="${poly(pts)}"/>`;
  });
  return `<path class="c-axis" d="M${pad} ${h - pad}H${w - pad}M${w - pad} ${pad}V${h - pad}"/>${paths.join('')}<text class="c-tick" x="${w - pad - 4}" y="${h - pad - 6}" text-anchor="end">x = 1</text><text class="c-tick" x="${pad + 4}" y="${h - pad - 6}">x → 0</text>`;
}

function fieldThumb(w, h, sets) {
  const p = 197, size = h - 20, ox = (w - size) / 2;
  return `<rect class="c-frame" x="${ox}" y="10" width="${size}" height="${size}"/><g transform="translate(${ox} 10)">${sets.map(([b, cls, r]) => scatter(fieldPoints(p, 0, b), p, size, size, cls, r)).join('')}</g>`;
}

function rings(cx, cy, radius, n, cls, r) {
  return Array.from({length: n}, (_, k) => {
    const a = -Math.PI / 2 + k / n * 2 * Math.PI;
    return `<circle class="${cls}" cx="${f(cx + radius * Math.cos(a))}" cy="${f(cy + radius * Math.sin(a))}" r="${r}"/>`;
  }).join('');
}

function cleanTori(w, h) {
  return `${fieldThumb(w, h, [[1, 'c-faint-dot', 1.6]])}<circle class="c-wire" cx="62" cy="${h / 2}" r="38"/>${rings(62, h / 2, 38, 18, 'c-curve-dot', 3)}<circle class="c-wire" cx="${w - 62}" cy="${h / 2}" r="32"/>${rings(w - 62, h / 2, 32, 11, 'c-signal-dot', 3.4)}`;
}

function supersingular(w, h) {
  const p = 197, size = h - 20;
  return `<rect class="c-frame" x="14" y="10" width="${size}" height="${size}"/><g transform="translate(14 10)">${scatter(fieldPoints(p, 0, 1), p, size, size, 'c-curve-dot', 1.7)}</g><path class="c-signal-line" d="M${size + 26} ${h / 2}H${w - 104}"/><path class="c-signal-fill" d="M${w - 104} ${h / 2 - 6}l10 6-10 6z"/><circle class="c-wire" cx="${w - 52}" cy="${h / 2}" r="40"/>${rings(w - 52, h / 2, 40, 11, 'c-signal-dot', 4)}`;
}

function threeWays(w, h) {
  // Illustrative walk cost on a 256-bit curve: prime order 2¹²⁸ steps, smooth order
  // √(largest prime factor), anomalous O(log p). Heights are schematic, not to scale.
  const bars = [['prime', 128, 'c-curve-fill', '2¹²⁸'], ['smooth', 40, 'c-signal-fill', '√q'], ['anomalous', 8, 'c-paper-fill', 'log p']];
  const bw = 62, gap = 30, base = h - 30, scale = (h - 64) / 128, x0 = (w - (3 * bw + 2 * gap)) / 2;
  return bars.map(([name, v, cls, cost], i) => {
    const x = x0 + i * (bw + gap), bh = Math.max(4, v * scale);
    return `<rect class="${cls}" x="${x}" y="${base - bh}" width="${bw}" height="${bh}" rx="2"/><text class="c-tick" x="${x + bw / 2}" y="${base + 18}" text-anchor="middle">${name}</text><text class="c-tick-strong" x="${x + bw / 2}" y="${base - bh - 6}" text-anchor="middle">${cost}</text>`;
  }).join('') + `<path class="c-axis" d="M${x0 - 10} ${base}H${w - x0 + 10}"/>`;
}

function sharedBlock() {
  return ['k1', 'r2 × t', 'r2 undo', 'r1 ?'].map((name, row) => {
    const y = 37 + row * 36;
    const cells = Array.from({length: 19}, (_, i) => {
      const height = row === 1 ? 4 + (i * 7) % 19 : 10 + (i * 5) % 12;
      return `<rect x="${78 + i * 12}" y="${y - height / 2}" width="9" height="${height}" rx="2" class="${row === 1 ? 'c-signal-dot' : 'c-curve-dot'}"/>`;
    }).join('');
    return `<text x="10" y="${y + 4}" class="c-tick-strong">${name}</text>` +
      (row === 3 ? `<path class="c-signal-line" stroke-dasharray="5 5" d="M78 ${y}H303"/>` : cells);
  }).join('');
}

function fieldCone(w, h) {
  const ox = 24, oy = h / 2, dxs = [54, 96, 144, 198, 258], slope = 0.27;
  const plane = (cx, hh) => {
    const dx = hh * 0.34, dy = hh * 0.3;
    return [[cx + dx, oy - hh - dy], [cx - dx, oy - hh + dy], [cx - dx, oy + hh + dy], [cx + dx, oy + hh - dy], [cx + dx, oy - hh - dy]];
  };
  const maxC = plane(ox + 258, 258 * slope);
  const rays = [0, 1, 2, 3].map(i => `<path class="c-wire" d="M${ox} ${oy}L${f(maxC[i][0])} ${f(maxC[i][1])}"/>`).join('');
  const planes = dxs.map(d => `<path class="c-wire-strong" d="${poly(plane(ox + d, d * slope))}"/>`).join('');
  const coreH = 54 * slope;
  const cores = dxs.map(d => `<path class="c-signal-line" d="${poly(plane(ox + d, coreH))}"/>`).join('');
  return `${rays}<path class="c-chord" d="M${ox} ${oy}H${ox + 266}"/>${planes}${cores}<circle class="c-curve-dot" cx="${ox}" cy="${oy}" r="5.5"/><text class="c-tick-strong" x="${ox}" y="${oy - 12}" text-anchor="middle">H</text>`;
}

function crossFieldTorus(w, h) {
  const cx = w / 2, cy = h / 2, tilt = 0.66;
  const specs = [[26, 355], [40, 285], [56, 250], [74, 215], [96, 62]];
  const arc = (r, deg) => {
    const pts = Array.from({length: 37}, (_, k) => {
      const a = (-90 + (deg * k) / 36) * Math.PI / 180;
      return [cx + r * Math.cos(a), cy + r * tilt * Math.sin(a)];
    });
    return poly(pts);
  };
  const ringsSvg = specs.map(([r, deg], i) =>
    `<ellipse class="c-wire" cx="${cx}" cy="${cy}" rx="${r}" ry="${f(r * tilt)}"/>` +
    `<path class="${i === 4 ? 'c-curve-line' : 'c-signal-line'}" d="${arc(r, deg)}"/>`
  ).join('');
  const outerDots = [25, 85, 145, 205, 265, 325].map(deg => {
    const a = (deg - 90) * Math.PI / 180;
    return `<circle class="c-curve-dot" cx="${f(cx + 114 * Math.cos(a))}" cy="${f(cy + 114 * tilt * Math.sin(a))}" r="3.2"/>`;
  }).join('');
  return `${ringsSvg}<ellipse class="c-muted-line" cx="${cx}" cy="${cy}" rx="114" ry="${f(114 * tilt)}"/>${outerDots}`;
}

const thumbs = {
  'field-cone': fieldCone,
  'cross-field-torus': crossFieldTorus,
  'curve-evidence': sharedBlock,
  'k1-projections': (w, h) => torus(w, h) + [0,1,2,3].map(i =>
    `<circle class="c-signal-dot" cx="${w/2}" cy="${h/2 + 28 + 10*i}" r="3.5"/>`).join(''),
  'shapes-of-secp256k1': torus,
  'polynomial-collapse': collapse,
  'three-ways-a-key-falls': threeWays,
  'clean-tori-chaotic-curve': cleanTori,
  'supersingular-escape': supersingular,
  'two-curves-one-key': (w, h) => fieldThumb(w, h, [[1, 'c-curve-dot', 2], [2, 'c-signal-dot', 2]]),
};
export function thumbnails() {
  const out = {};
  for (const [slug, draw] of Object.entries(thumbs)) {
    out[slug] = `<svg class="curve-thumb" viewBox="0 0 320 180" aria-hidden="true" focusable="false">${draw(320, 180)}</svg>`;
  }
  return out;
}
