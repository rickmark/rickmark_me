// Zero-dependency build-time LaTeX-to-MathML Core compiler for technical working papers.
// Runs during `node scripts/build.mjs` on posts with `math: true` in front matter,
// keeping GitHub Actions CI dependency-free while emitting native HTML5 <math> elements.

const GREEK = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ϵ', varepsilon: 'ε',
  zeta: 'ζ', eta: 'η', theta: 'θ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ',
  nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ',
  phi: 'ϕ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', ell: 'ℓ',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π',
  Sigma: 'Σ', Upsilon: 'Υ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
};

const BLACKBOARD = {
  C: 'ℂ', F: '𝔽', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ',
};

const CALLIGRAPHIC = {
  A: '𝒜', B: 'ℬ', C: '𝒞', D: '𝒟', E: 'ℰ', F: 'ℱ', G: '𝒢', H: 'ℋ',
  I: 'ℐ', L: 'ℒ', M: 'ℳ', N: '𝒩', O: '𝒪', P: '𝒫', R: 'ℛ', S: '𝒮',
};

const OPERATORS = {
  equiv: '≡', nequiv: '≢', cong: '≅', approx: '≈', sim: '∼', propto: '∝',
  le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', ll: '≪', gg: '≫',
  in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', supset: '⊃', supseteq: '⊇',
  cup: '∪', cap: '∩', setminus: '∖', mid: '∣', nmid: '∤', parallel: '∥',
  cdot: '·', times: '×', div: '÷', pm: '±', mp: '∓', star: '★', ast: '∗',
  oplus: '⊕', otimes: '⊗', circ: '∘', bullet: '•',
  to: '→', rightarrow: '→', leftarrow: '←', leftrightarrow: '↔', mapsto: '↦',
  implies: '⟹', Rightarrow: '⟹', iff: '⟺', Leftrightarrow: '⟺',
  forall: '∀', exists: '∃', neg: '¬', land: '∧', lor: '∨',
  lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉',
  langle: '⟨', rangle: '⟩', lvert: '|', rvert: '|', vert: '|', Vert: '∥',
  dots: '…', ldots: '…', cdots: '⋯', vdots: '⋮',
  infty: '∞', partial: '∂', nabla: '∇', qed: '∎',
};

const BIG_OPS = {
  sum: '∑', prod: '∏', bigcup: '⋃', bigcap: '⋂', bigoplus: '⨁',
};

const FUNCTIONS = new Set([
  'gcd', 'lcm', 'min', 'max', 'sup', 'inf', 'log', 'ln', 'exp',
  'sin', 'cos', 'tan', 'ord', 'deg', 'dim', 'ker', 'im', 'Hom', 'Tr', 'QR', 'CRT', 'GF', 'TRNG',
]);

const DELIM_SIZES = {
  big: '1.2em', Big: '1.6em', bigg: '2.1em', Bigg: '2.6em',
  bigl: '1.2em', bigr: '1.2em', bigm: '1.2em',
  Bigl: '1.6em', Bigr: '1.6em', Bigm: '1.6em',
  biggl: '2.1em', biggr: '2.1em', biggm: '2.1em',
  Biggl: '2.6em', Biggr: '2.6em', Biggm: '2.6em',
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\|/g, '&#124;');

function tokenize(tex) {
  const tokens = [];
  let i = 0;
  while (i < tex.length) {
    const ch = tex[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '\\') {
      if (i + 1 < tex.length && '{}%#$&_\\,; !:|'.includes(tex[i + 1])) {
        tokens.push({ type: 'esc', value: tex[i + 1], start: i, end: i + 2 });
        i += 2;
        continue;
      }
      let j = i + 1;
      while (j < tex.length && /[A-Za-z]/.test(tex[j])) j++;
      const cmd = tex.slice(i + 1, j);
      if (cmd === 'not' && tex.slice(j).startsWith('\\equiv')) {
        tokens.push({ type: 'cmd', value: 'nequiv', start: i, end: j + 6 });
        i = j + 6;
        continue;
      }
      tokens.push({ type: 'cmd', value: cmd, start: i, end: j });
      i = j;
      continue;
    }
    if ('{}^_&'.includes(ch)) {
      tokens.push({ type: ch, value: ch, start: i, end: i + 1 });
      i++;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = i;
      if (ch === '0' && (tex[i + 1] === 'x' || tex[i + 1] === 'X')) {
        j += 2;
        while (j < tex.length && /[0-9a-fA-F]/.test(tex[j])) j++;
        tokens.push({ type: 'hex', value: tex.slice(i, j), start: i, end: j });
        i = j;
        continue;
      }
      while (j < tex.length && /[0-9.]/.test(tex[j]) && !(tex[j] === '.' && !/[0-9]/.test(tex[j + 1] || ''))) j++;
      tokens.push({ type: 'num', value: tex.slice(i, j), start: i, end: j });
      i = j;
      continue;
    }
    if (/[A-Za-z]/.test(ch)) {
      tokens.push({ type: 'ident', value: ch, start: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '\'') {
      let j = i;
      while (tex[j] === '\'') j++;
      tokens.push({ type: 'prime', value: '′'.repeat(j - i), start: i, end: j });
      i = j;
      continue;
    }
    tokens.push({ type: 'sym', value: ch, start: i, end: i + 1 });
    i++;
  }
  return tokens;
}

function wrapRow(items) {
  if (items.length === 0) return '<mrow></mrow>';
  if (items.length === 1) return items[0];
  return `<mrow>${items.join('')}</mrow>`;
}

function parseTeX(tex, display = false) {
  const tokens = tokenize(tex);
  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];

  function readRawGroup(preserveEdgeSpaces = false) {
    const t = peek();
    if (!t) return '';
    if (t.type === '{') {
      const open = next();
      let depth = 1;
      let close = open;
      while (pos < tokens.length && depth > 0) {
        const cur = next();
        close = cur;
        if (cur.type === '{') depth++;
        else if (cur.type === '}') depth--;
      }
      let raw = tex.slice(open.end, close.start)
        .replace(/\\(?:text|textrm|mathrm|mbox)\{([^}]*)\}/g, '$1')
        .replace(/\\([#%&_$])/g, '$1')
        .replace(/\\[ ,;]/g, ' ');
      if (!preserveEdgeSpaces) return raw.replace(/\s+/g, ' ').trim();
      raw = raw.replace(/\s+/g, ' ');
      if (raw.startsWith(' ')) raw = '\u00A0' + raw.slice(1);
      if (raw.endsWith(' ')) raw = raw.slice(0, -1) + '\u00A0';
      return raw;
    }
    return next().value;
  }

  function parseAtom() {
    const t = peek();
    if (!t || t.type === '}' || t.type === '&') return null;
    if (t.type === '{') {
      if (tokens[pos + 1]?.type === 'sym' && tokens[pos + 1]?.value === ',' && tokens[pos + 2]?.type === '}') {
        pos += 3;
        return '<mo lspace="0em" rspace="0em">,</mo>';
      }
      next();
      const inner = parseExpr(['}']);
      if (peek()?.type === '}') next();
      return wrapRow(inner);
    }
    if (t.type === 'num') { next(); return `<mn>${esc(t.value)}</mn>`; }
    if (t.type === 'hex') { next(); return `<mtext class="math-hex">${esc(t.value)}</mtext>`; }
    if (t.type === 'ident') { next(); return `<mi>${esc(t.value)}</mi>`; }
    if (t.type === 'esc') {
      next();
      if (t.value === '{' || t.value === '}') return `<mo>${t.value}</mo>`;
      if (t.value === ',') return '<mspace width="0.17em"/>';
      if (t.value === ';') return '<mspace width="0.28em"/>';
      if (t.value === ' ') return '<mspace width="0.33em"/>';
      if (t.value === '!') return '';
      if (t.value === '|') return '<mo>∥</mo>';
      if (t.value === '#') return '<mo>#</mo>';
      return `<mtext>${esc(t.value)}</mtext>`;
    }
    if (t.type === 'sym') {
      next();
      const ch = t.value === '-' ? '−' : t.value;
      if ('()[]|'.includes(ch)) return `<mo stretchy="false">${esc(ch)}</mo>`;
      return `<mo>${esc(ch)}</mo>`;
    }
    if (t.type === 'cmd') {
      next();
      const cmd = t.value;
      if (cmd === 'left' || cmd === 'right' || DELIM_SIZES[cmd]) {
        const delim = peek();
        if (!delim) return '';
        next();
        const val = delim.value === '.' ? '' : (delim.type === 'esc' && delim.value === '|' ? '∥' : (OPERATORS[delim.value] || delim.value));
        if (!val) return '';
        const sz = DELIM_SIZES[cmd];
        return sz
          ? `<mo stretchy="true" minsize="${sz}" maxsize="${sz}">${esc(val)}</mo>`
          : `<mo stretchy="true">${esc(val)}</mo>`;
      }
      if (cmd === 'quad') return '<mspace width="1em"/>';
      if (cmd === 'qquad') return '<mspace width="2em"/>';
      if (GREEK[cmd]) {
        const isUpper = cmd[0] === cmd[0].toUpperCase();
        return `<mi${isUpper ? ' mathvariant="normal"' : ''}>${GREEK[cmd]}</mi>`;
      }
      if (BIG_OPS[cmd]) return { bigop: true, html: `<mo>${BIG_OPS[cmd]}</mo>` };
      if (OPERATORS[cmd]) return `<mo>${esc(OPERATORS[cmd])}</mo>`;
      if (FUNCTIONS.has(cmd)) return `<mi mathvariant="normal">${esc(cmd)}</mi>`;
      if (cmd === 'bmod') return '<mo lspace="0.28em" rspace="0.28em">mod</mo>';
      if (cmd === 'pmod') {
        const inner = parseAtom() || '<mrow></mrow>';
        return `<mrow><mspace width="0.45em"/><mo stretchy="false">(</mo><mi mathvariant="normal">mod</mi><mspace width="0.25em"/>${inner}<mo stretchy="false">)</mo></mrow>`;
      }
      if (cmd === 'mathbb') {
        const raw = readRawGroup();
        const mapped = [...raw].map(c => BLACKBOARD[c] || c).join('');
        return `<mi mathvariant="normal">${esc(mapped)}</mi>`;
      }
      if (cmd === 'mathcal') {
        const raw = readRawGroup();
        const mapped = [...raw].map(c => CALLIGRAPHIC[c] || c).join('');
        return `<mi>${esc(mapped)}</mi>`;
      }
      if (cmd === 'mathrm' || cmd === 'operatorname') {
        const raw = readRawGroup();
        return `<mi mathvariant="normal">${esc(raw)}</mi>`;
      }
      if (cmd === 'mathbf' || cmd === 'textbf') {
        const raw = readRawGroup();
        return `<mi mathvariant="bold">${esc(raw)}</mi>`;
      }
      if (cmd === 'texttt' || cmd === 'mathtt') {
        const raw = readRawGroup();
        return `<mtext class="math-tt">${esc(raw)}</mtext>`;
      }
      if (cmd === 'text' || cmd === 'textrm') {
        const raw = readRawGroup(true);
        return `<mtext>${esc(raw)}</mtext>`;
      }
      if (cmd === 'overline' || cmd === 'bar') {
        const base = parseAtom() || '<mrow></mrow>';
        return `<mover accent="true">${base}<mo>¯</mo></mover>`;
      }
      if (cmd === 'hat') {
        const base = parseAtom() || '<mrow></mrow>';
        return `<mover accent="true">${base}<mo>^</mo></mover>`;
      }
      if (cmd === 'tilde') {
        const base = parseAtom() || '<mrow></mrow>';
        return `<mover accent="true">${base}<mo>~</mo></mover>`;
      }
      if (cmd === 'frac' || cmd === 'tfrac' || cmd === 'dfrac') {
        const num = parseAtom() || '<mrow></mrow>';
        const den = parseAtom() || '<mrow></mrow>';
        return `<mfrac>${num}${den}</mfrac>`;
      }
      if (cmd === 'sqrt') {
        const rad = parseAtom() || '<mrow></mrow>';
        return `<msqrt>${rad}</msqrt>`;
      }
      return `<mi>${esc(cmd)}</mi>`;
    }
    next();
    return `<mtext>${esc(t.value)}</mtext>`;
  }

  function parseScripted() {
    let base = parseAtom();
    if (base === null) return null;
    const isBig = typeof base === 'object' && base.bigop;
    if (isBig) base = base.html;

    let sub = null;
    let sup = null;
    if (peek()?.type === 'prime') {
      sup = `<mo>${next().value}</mo>`;
    }
    while (peek() && (peek().type === '_' || peek().type === '^')) {
      const kind = next().type;
      const arg = parseAtom() || '<mrow></mrow>';
      if (kind === '_') sub = arg;
      else sup = sup ? `<mrow>${sup}${arg}</mrow>` : arg;
      if (peek()?.type === 'prime') {
        const p = `<mo>${next().value}</mo>`;
        sup = sup ? `<mrow>${sup}${p}</mrow>` : p;
      }
    }
    if (isBig && display) {
      if (sub && sup) return `<munderover>${base}${sub}${sup}</munderover>`;
      if (sub) return `<munder>${base}${sub}</munder>`;
      if (sup) return `<mover>${base}${sup}</mover>`;
      return base;
    }
    if (sub && sup) return `<msubsup>${base}${sub}${sup}</msubsup>`;
    if (sub) return `<msub>${base}${sub}</msub>`;
    if (sup) return `<msup>${base}${sup}</msup>`;
    return base;
  }

  function parseExpr(stopTypes = []) {
    const items = [];
    while (pos < tokens.length) {
      const t = peek();
      if (!t || stopTypes.includes(t.type)) break;
      if (t.type === 'esc' && t.value === '\\') break;
      const item = parseScripted();
      if (item === null) break;
      items.push(item);
    }
    return items;
  }

  return wrapRow(parseExpr());
}

export function texToMathML(rawTex, display = false) {
  let tex = rawTex.trim();
  let tag = null;
  const tagMatch = tex.match(/\\tag\{([^}]+)\}\s*$/);
  if (tagMatch) {
    tag = tagMatch[1].trim();
    tex = tex.slice(0, tagMatch.index).trim();
  }

  let innerHtml;
  const alignedMatch = tex.match(/^\\begin\{aligned\}([\s\S]*?)\\end\{aligned\}$/);
  if (alignedMatch) {
    const rows = alignedMatch[1].split(/\\\\/).map(r => r.trim()).filter(Boolean);
    const mtrs = rows.map(row => {
      const cols = row.split('&');
      const mtds = cols.map((col, idx) => {
        const cell = parseTeX(col.trim(), true);
        const prefix = idx > 0 ? '<mrow><mi></mi>' : '';
        const suffix = idx > 0 ? '</mrow>' : '';
        return `<mtd class="align-${idx === 0 ? 'r' : 'l'}">${prefix}${cell}${suffix}</mtd>`;
      }).join('');
      return `<mtr>${mtds}</mtr>`;
    }).join('');
    innerHtml = `<mtable class="math-aligned">${mtrs}</mtable>`;
  } else {
    innerHtml = parseTeX(tex, display);
  }

  if (!display) {
    return `<math class="math-inline">${innerHtml}</math>`;
  }
  const idAttr = tag ? ` id="eq-${esc(tag.replace(/[^A-Za-z0-9_-]/g, ''))}"` : '';
  const tagHtml = tag ? `<span class="eq-tag">(${esc(tag)})</span>` : '';
  return `<div class="math-display"${idAttr} translate="no"><div class="math-scroll"><math display="block">${innerHtml}</math></div>${tagHtml}</div>`;
}

// Convert $$...$$ and $...$ in Markdown while preserving fenced code blocks,
// inline `...` code spans, and <script>/<style> blocks untouched.
export function renderMathInMarkdown(markdown) {
  const protectedChunks = [];
  const stash = chunk => {
    const key = `\u0000MATH_PROTECT_${protectedChunks.length}\u0000`;
    protectedChunks.push(chunk);
    return key;
  };

  // 1. Protect fenced code blocks (``` or ~~~), <script>, <style>, and inline `...` code spans
  let text = markdown
    .replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, stash)
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, stash)
    .replace(/`+[^`\n]+`+/g, stash);

  // 2. Render display math $$...$$
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, body) => `\n\n${texToMathML(body, true)}\n\n`);

  // 3. Render inline math $...$ (single line, non-empty, not starting/ending with space unless escaped)
  text = text.replace(/\$([^\n$]+?)\$/g, (full, body) => {
    if (/^\s|\s$/.test(body) && !/^\\\s/.test(body)) return full;
    return texToMathML(body, false);
  });

  // 4. Restore protected chunks
  return text.replace(/\u0000MATH_PROTECT_(\d+)\u0000/g, (_, idx) => protectedChunks[Number(idx)]);
}
