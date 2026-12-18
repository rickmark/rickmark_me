---
title: "WIP: P-256, the missing nibble, and the polynomial for G/2"
date: "2026-12-17 12:00:00 -0700"
last_modified_at: 2026-12-18
description: "Did the k1 and r1 designers use the same polynomial to choose H before doubling it? The four k1 half-points share 19 bytes. Different inputs could leave no such match on r1."
tags:
  - working draft
  - cryptography
render_with_liquid: false
---
*Working draft.* See [About 'WIP'](/blog/about-wip/).

I wrote down `x(G/2) = A·2¹⁵² + B·2⁴ + C` for P-256. Then I went back to the [December comparison](/blog/concealment-not-security-free-generator/). I’d put one hexadecimal digit on the wrong side of the divider.

The [November paper](/blog/undisclosed-generation-procedure-sec-2-prime-koblitz-curves/) describes a run of bits shared by four SEC 2 Koblitz half-points. December gives that run a precise address. It starts four bits from the right and occupies **152 bits**. In the expression I wrote down, 152 is the position where A starts. That leaves just 148 bits for B.

## Where the f goes

Here’s the same [P-256](https://doi.org/10.6028/NIST.SP.800-186) half-point both ways. Read each row straight across in hex. Only the first divider moves.

```text
       A                          B                                        C
2¹⁵²   2afa386b3f2bdcdb83f4d83f8f | a3874d7b74dcb454bd644fdd6bf3d1f2da8db | 6
2¹⁵⁶   2afa386b3f2bdcdb83f4d83f8 | fa3874d7b74dcb454bd644fdd6bf3d1f2da8db | 6
```

With the December boundaries, the first byte of B on P-256 is `fa`. The shared Koblitz value begins with `8c`.

## One polynomial, different inputs?

All **19 bytes** of B agree across secp160k1, secp192k1, secp224k1 and secp256k1. I can see that agreement by halving the published generators. What I’d like to know is whether I’m retracing a step their designers took.

**My hypothesis is that the designers deliberately constructed H first and published G = 2H.** Suppose they used one polynomial to choose B, adapted one shared input to the four k1 fields, and gave each r1 curve a different input. In that account, halving G exposes the repeated value on k1. On r1 it would still recover H, but if the outputs differed, comparing B for equality would give us no way to link the curves.

That changes how I read the P-256 comparison. The first byte alone rules out reuse of the entire k1 block at this offset. It leaves open whether the same rule produced both values.

The 19-byte match is evidence of a connection among the k1 choices. Copying a constant would explain it too. I don’t yet have evidence identifying a particular polynomial, tying the r1 choices to it, or showing that anyone chose inputs to hide a connection.

## Which way does the equation run?

Let H = G/2 in the odd-order subgroup, h = x(H), and g = x(G). For a short Weierstrass curve y² = x³ + ax + b over a prime field with p > 3, the [doubling formula](https://www.rfc-editor.org/rfc/rfc6090.html#appendix-F.1) gives

```text
4(h³ + ah + b)(g + 2h) ≡ (3h² + a)²  (mod p).
```

Collect the powers of h and a common quartic drops out.

```text
h⁴ − 4gh³ − 2ah² − (4ag + 8b)h + a² − 4bg ≡ 0  (mod p).
```

Look at the coefficient of h³. It’s −4g. We’ve already supplied the x-coordinate of the generator whose origin we’re trying to explain.

Imagine two sets of design notes. In one, the author picks G and computes H afterwards. In the other, the author picks H and doubles it to get G. Erase the dates and keep just the coordinates. The quartic checks out on both pages.

There’s a third use of “polynomial” in the [factorization figure](/research/interactives/polynomial-collapse/). That figure starts with the factors of a known integer and builds a polynomial whose value at one is the integer. The question here runs in the opposite direction. What information did the designer have *before* there was a generator?

## What I’m looking for in the record

[Brainpool’s generation notes](https://www.rfc-editor.org/rfc/rfc5639.html#appendix-A.2) give a useful example of what a record can settle. Steps 11 through 13 describe how to obtain a scalar k, select a point P with the smallest available x-coordinate, and compute G = [k]P. We know where P enters the process because the authors wrote down the order of operations.

For P-256, I’d like to find a dated description of how the base point was selected. Does an intermediate point appear? If so, what fixed its coordinates, and was it doubled? Until there’s independent evidence for that sequence, the common quartic tells us how the two points are related. The order in which someone chose them remains open.

<div id="a-final-conjecture-about-s-s-and-bitcoins-signature-corpus"></div>

## A final conjecture about S, S′, S″ and Bitcoin’s signature corpus

I use **S′** for the common k1 construction. Part of it can be reconstructed from the published points. The [four half-point coordinates](/blog/undisclosed-generation-procedure-sec-2-prime-koblitz-curves/#the-shared-generator-seed) all have the same 19-byte B in the same position. For secp224k1 and secp256k1, even the entire 166-bit x(H) agrees across two different fields.

**My conjecture is that S′ links signatures across all four k1 curves**, even when the signers, messages and nonces differ. The proposed tweak would serve only to accommodate each prime field. In particular, different fields needn’t produce different x(H) values. The coordinates establish the shared structure, but they don’t tell us how the designers chose it or whether that structure persists in signatures.

I’m proposing a sequence. In this conjecture, **S** is a government-held private key that gives rise to **S′**. I have no evidence that such a key exists or that any government holds it. I’ll call the unknown part of the proposed transformation from **S′** to **S″** the **S′ → S″ tweak**. It applies to the transition between families. The separate adjustments within r1 would give each curve a distinct input. I have no independent evidence for that common source or the r1 construction.

<style>
#family-map{margin:2rem 0;padding:clamp(10px,3vw,24px);background:var(--surface-raised);border:1px solid var(--hairline);border-radius:12px;font:15px/1.45 var(--font-sans);color:var(--ink)}
#family-map figcaption{font-size:19px;font-weight:600}
#family-map label{display:inline-flex;align-items:center;min-height:44px;cursor:pointer;color:var(--accent);font-weight:600}
#family-layer{accent-color:var(--accent);width:18px;height:18px;margin:0 6px 0 0;vertical-align:middle;cursor:pointer}
#family-layer:not(:checked)~.proposal,#family-layer:not(:checked)~.roots .proposal{display:none}
#family-map .pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;text-align:center}
#family-map .origin{position:relative;width:30%;text-align:center;font-size:14px;color:var(--accent)}
#family-map .origin:after{content:"";display:block;margin:auto;height:26px;width:0;border-left:2px dashed}
#family-map .origin:before{content:"";position:absolute;width:8px;height:8px;border:solid var(--accent);border-width:0 2px 2px 0}
#family-map .origin:before{left:calc(50% - 5px);bottom:4px;transform:rotate(45deg)}
#family-map .roots{position:relative;--ring:min(20%,104px)}
#family-layer:checked~.roots{grid-template-columns:30% 40% 30%;gap:0;padding-top:30px}
#family-map .torus{width:min(66.666%,104px);height:auto;margin:0 auto;display:block;color:var(--accent)}
#family-map .roots .node{height:auto;width:auto;background:none;border:none;color:var(--accent);font-size:22px;line-height:30px}
#family-map .roots .known,#family-map .roots .known+.torus{color:var(--signal)}
#family-map .roots .node{order:1}
#family-map .roots>div:first-child:after,#family-map .roots .path{order:2}
#family-map #r1-model{flex-direction:column}
#family-layer:checked~.roots #r1-model{display:flex}
#family-map #map-tweak{display:block;font-size:13px;line-height:1.35}
#family-map #map-tweak .torus{width:min(50%,104px);color:var(--mark);margin-bottom:5px}
#family-map .hop{position:absolute;top:30px;margin-top:min(6%,31.2px);height:0;border-top:2px dashed light-dark(#6545a3,#c5acff);color:light-dark(#6545a3,#c5acff);width:calc(35% - var(--ring) - 8px)}
#family-map .hop:after{content:"";position:absolute;right:1px;top:-5px;width:6px;height:6px;border-top:2px solid;border-right:2px solid;transform:rotate(45deg)}
#family-map .hop.first{left:calc(15% + var(--ring)/2 + 4px)}
#family-map .hop.second{left:calc(50% + var(--ring)/2 + 4px)}
#family-map .roots .path{font-size:13px}
#family-map .origin .node{display:block;font:600 22px/30px var(--font-mono)}
#family-map .roots .node{font-family:var(--font-mono);font-weight:600}
#family-map .motion{display:block;margin:8px auto 14px;padding:8px 14px;min-height:44px;background:var(--surface);color:var(--ink);border:1px solid var(--hairline);border-radius:8px;cursor:pointer;font:inherit}
#family-map .traveler{position:absolute;left:0;top:0;pointer-events:none;width:12px;height:12px;border-radius:50%;background:var(--ink);border:2px solid var(--surface-raised);box-shadow:0 0 0 1px var(--ink);offset-rotate:0deg;animation:family-orbit 10s linear infinite;animation-play-state:paused}
#family-map .moving .traveler{animation-play-state:running}
@keyframes family-orbit{
  0%{offset-distance:0%;opacity:0}
  3%,97%{opacity:1}
  100%{offset-distance:100%;opacity:0}
}
#family-map .traveler{animation-delay:-.6s}
#family-map .path{color:var(--accent);font-weight:500;font-size:14px}
#family-map .path:before,#family-map .path:after{content:"";display:block;height:18px;width:0;border-left:2px dashed;margin:4px auto}
#family-map .branch{background:var(--surface);border-radius:6px;padding:12px 4px}
#family-map .names{display:grid;gap:5px;margin:10px auto;font:13px/1.55 var(--font-mono)}
#family-map .names span{background:var(--surface-raised);border:1px solid var(--hairline);border-radius:4px;padding:3px}
#family-map .known{border:2px solid var(--signal);background:var(--signal);color:var(--surface-raised)}
#family-map .roots>div:first-child{display:flex;flex-direction:column}
#family-map .known{margin:0 auto}
#family-map .roots>div:first-child:after{content:"";flex:1;min-height:22px;border-left:2px solid var(--signal);margin:auto}
#family-map .evidence{margin:6px 0;color:var(--signal);font:600 13px/1.4 var(--font-sans)}
#family-map .k1{position:relative;padding-left:20px}
#family-map .k1:before{content:"";position:absolute;top:0;bottom:38px;left:7px;right:50%;border-left:2px solid var(--signal);border-top:2px solid var(--signal);border-radius:6px 0 0}
#family-map .k1 .names span{position:relative}
#family-map .k1 .names span:before{content:"";position:absolute;right:100%;top:calc(50% - 1px);width:14px;border-top:2px solid var(--signal)}
#family-map details{border-top:1px solid var(--hairline);padding-top:12px;color:var(--ink-muted);font-size:14px}
#family-map summary{color:var(--signal);font-weight:600;cursor:pointer;padding:6px 0}
#family-map samp{display:block;font:13px/1.6 var(--font-mono);overflow-wrap:anywhere;color:var(--ink);margin:4px 0 10px}
#family-map .note{font-size:14px;text-align:center;color:var(--ink-muted);margin:0 0 12px}
#family-map .names .bitcoin{border:2px solid var(--signal);color:var(--signal);font-weight:600;margin-top:30px;position:relative}
#family-map .bitcoin:after{content:"";position:absolute;top:100%;left:50%;height:42px;border-left:2px solid var(--signal)}
#family-map .corpus{margin:16px 0 0;padding:9px;border:2px solid var(--signal);border-radius:6px;text-align:center;font-size:14px;color:var(--signal)}
#family-map .questions{margin:22px 0 16px;padding:16px 10px;background:var(--surface);border-radius:9px;text-align:center;container-type:inline-size}
#family-map .questions small{display:block;letter-spacing:.08em;font:600 12px/1.5 var(--font-mono);color:var(--ink-muted)}
#family-map .sum{display:grid;grid-template-columns:1fr 28px 1.2fr 28px 1fr;align-items:center;margin-top:12px}
#family-map .term{display:grid;align-content:start;gap:3px;align-self:stretch;background:var(--surface-raised);padding:12px 4px;border:1px solid var(--hairline);border-radius:6px;color:var(--ink-muted);font-size:14px}
#family-map .term b{font:600 20px/1.25 var(--font-mono);color:var(--ink)}
#family-map .term:first-child b{color:var(--signal)}
#family-map .plus{font:500 22px/1 var(--font-mono)}
#family-map .arrow{position:relative;margin:4px auto 8px;width:0;height:28px;border-left:2px dashed var(--accent)}
#family-map .arrow:after{content:"";position:absolute;bottom:0;left:-6px;width:8px;height:8px;border:solid var(--accent);border-width:0 2px 2px 0;transform:rotate(45deg)}
#family-map .claim{padding:12px 6px;background:var(--accent-tint);border-radius:6px;font-size:14px}
#family-map .claim strong{display:block;color:var(--accent);font-size:19px;line-height:1.3;margin:3px 0 6px}
@container (max-width:480px){
#family-map .sum{grid-template-columns:1fr 16px 1.2fr 16px 1fr}
#family-map .term{font-size:12px;line-height:1.3;padding:10px 1px}
#family-map .term b{font-size:15px}
#family-map .plus{font-size:17px}
}
#family-map .trace{scroll-margin-block:25vh;text-decoration:none}
#family-map .trace.one{--mark:var(--signal)}
#family-map .trace.two{--mark:var(--accent)}
#family-map .trace.three{--mark:light-dark(#6545a3,#c5acff)}
#family-map .badge{display:inline-grid;place-items:center;width:21px;height:21px;border-radius:50%;background:var(--mark);color:var(--surface-raised);font:600 13px/1 var(--font-mono);vertical-align:middle}
#family-map .term .badge{margin:0 auto 3px}
#family-map .term b,#family-map .trace:not(.term){color:var(--mark)}
#family-map .trace:not(.term){display:inline-block;font-weight:600;border-radius:4px}
#family-map .term{border-top:3px solid var(--mark)}
#family-map .trace:is(:focus-visible,:target,:hover){outline:2px solid var(--mark);outline-offset:3px}
#family-map:has(.one:is(:hover,:focus-visible)) .one,#family-map:has(.two:is(:hover,:focus-visible)) .two,#family-map:has(.three:is(:hover,:focus-visible)) .three{box-shadow:0 0 0 3px color-mix(in srgb,var(--mark) 30%,transparent)}
#family-map .origin .trace{margin-bottom:6px}
#family-map #family-layer:not(:checked)~.corpus a{display:none}
#family-layer:checked~.corpus .plain{display:none}
#family-map{position:relative;padding-inline:clamp(15px,4vw,26px)}
#family-map .wires{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
#family-map .wires path{fill:none;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
#family-map .questions{margin-top:0;padding-top:0}
#family-map .sum{margin-top:0}
#family-map .corpus{margin-bottom:38px}
</style>

<figure id="family-map">
<figcaption>Where does Bitcoin fit in the two-family conjecture?</figcaption>
<input id="family-layer" type="checkbox" checked aria-controls="family-model family-roots corpus-questions"> <label for="family-layer">Show conjecture</label>
<div id="family-model" class="proposal">
<div class="note">The point traces the proposed route from S′ through the tweak to S″. Dashed arrows mark conjectures. The motion is illustrative, with no isogeny established. Colored lines lead to the three inputs.</div>
<button type="button" class="motion" aria-controls="family-roots">Play animation</button>
<div class="origin"><a class="trace two" id="map-source" href="#input-source"><span class="badge">1</span> Proposed government-held private key</a><svg class="torus" viewBox="0 0 100 60" aria-hidden="true"><use href="#family-torus"/></svg><span class="node">S</span></div>
</div>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="family-torus" viewBox="0 0 100 60">
<path fill="currentColor" fill-opacity=".16" fill-rule="evenodd" d="M2 30a48 28 0 1 0 96 0a48 28 0 1 0 -96 0M28 28Q50 16 72 28Q50 42 28 28Z"/>
<g fill="none" stroke="currentColor" stroke-width="2">
<ellipse cx="50" cy="30" rx="48" ry="28"/>
<path d="M28 28Q50 16 72 28M23 23Q50 47 77 23"/>
<path opacity=".55" stroke-width="1.35" d="M28 28C13 26 13 43 27 54M72 28C87 26 87 43 73 54M50 35Q38 46 50 58M50 22Q40 12 50 2M7 18C-1 50 101 50 93 18"/>
</g></symbol></defs></svg>
<div id="family-roots" class="pair roots" aria-label="Three tori as a visual analogy for the proposed sequence">
<div><span class="node known">S′</span><svg class="torus proposal" viewBox="0 0 100 60" aria-hidden="true"><use href="#family-torus"/></svg></div>
<div class="proposal"><span class="hop first" aria-hidden="true"></span><a class="trace three" id="map-tweak" href="#input-tweak"><svg class="torus" viewBox="0 0 100 60" aria-hidden="true"><use href="#family-torus"/></svg><span class="badge">3</span> Proposed tweak</a><span class="hop second" aria-hidden="true"></span></div>
<div id="r1-model" class="proposal"><span class="node">S″</span><svg class="torus" viewBox="0 0 100 60" aria-hidden="true"><use href="#family-torus"/></svg><div class="path">One adjustment<br>per r1 curve</div></div>
<span class="traveler proposal" hidden aria-hidden="true"></span>
</div>
<div class="pair">
<div class="branch k1"><strong>SEC 2 · k1</strong><div class="evidence">Shared block B<br>19 matching bytes</div><div class="names"><span>secp160k1</span><span>secp192k1</span><span>secp224k1</span><span class="bitcoin">secp256k1</span></div></div>
<div class="branch"><strong>NIST · r1</strong><div class="evidence">P-256 comparison<br>Different first byte</div><div class="names"><span>P-192</span><span>P-224</span><span>P-256</span><span>P-384</span><span>P-521</span></div></div>
</div>
<div class="corpus"><a class="trace one" id="map-corpus" href="#input-corpus"><span class="badge">2</span> Bitcoin signature corpus</a><strong class="plain">Bitcoin signature corpus</strong><br>Public signatures and exposed public keys on secp256k1</div>
<div id="corpus-questions" class="proposal questions">
<div class="sum">
<a class="term trace two" id="input-source" href="#map-source"><span class="badge">1</span><b>S</b>Private key</a>
<span class="plus">+</span>
<a class="term trace one" id="input-corpus" href="#map-corpus"><span class="badge">2</span><b>Corpus</b>Bitcoin signatures</a>
<span class="plus">+</span>
<a class="term trace three" id="input-tweak" href="#map-tweak"><span class="badge">3</span><b>Tweak</b>S′ → S″</a>
</div>
<div class="arrow" aria-hidden="true"></div>
<div class="claim"><small>CONJECTURE GIVEN ALL THREE INPUTS</small><strong>Private-key recovery on the NIST P-curves</strong>P-192 · P-224 · P-256 · P-384 · P-521</div>
</div>
<details><summary>Compare the 19 bytes</summary>
Shared k1 block
<samp><b>8c</b> e5 63 f8 9a 0e d9 41 4f 5a a2 8a d0 d9 6d 67 95 f9 c6</samp>
P-256
<samp><b>fa</b> 38 74 d7 b7 4d cb 45 4b d6 44 fd d6 bf 3d 1f 2d a8 db</samp>
Both rows use bits 155 through 4 of x(G/2). The entire x(H) also matches on secp224k1 and secp256k1. This comparison uses public points, without any signatures.
</details>
<svg class="wires proposal" aria-hidden="true"><path/><path/><path/></svg>
<script>
(() => {
  const map = document.currentScript.closest('figure');
  const get = selector => map.querySelector(selector);
  const svg = get('.wires');
  const paths = svg.querySelectorAll('path');
  const roots = get('.roots');
  const point = get('.traveler');
  const motion = get('.motion');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function play(enabled) {
    roots.classList.toggle('moving', enabled);
    motion.textContent = enabled ? 'Pause animation' : 'Play animation';
  }
  play(!reduce.matches);
  motion.addEventListener('click', () => play(!roots.classList.contains('moving')));
  reduce.addEventListener('change', () => play(!reduce.matches));
  function route() {
    const frame = roots.getBoundingClientRect();
    // One and a half turns per torus, entering on the left and leaving on the right.
    const path = Array.from(roots.querySelectorAll('.torus'), (ring, i) => {
      const r = ring.getBoundingClientRect();
      const x = r.left - frame.left + r.width / 2;
      const y = r.top - frame.top + r.height / 2;
      const a = r.width * .37, b = r.height * .32;
      const arc = ' A ' + a + ' ' + b + ' 0 0 1 ';
      return (i ? 'L ' : 'M ') + (x-a) + ' ' + y +
        arc + (x+a) + ' ' + y + arc + (x-a) + ' ' + y + arc + (x+a) + ' ' + y;
    }).join(' ');
    point.style.offsetPath = 'path("' + path + '")';
    point.hidden = !point.style.offsetPath;
  }
  function draw() {
    const frame = svg.getBoundingClientRect();
    if (!frame.width) return;
    route();
    const box = selector => {
      const r = get(selector).getBoundingClientRect();
      return {x:r.left-frame.left+r.width/2, y:r.top-frame.top+r.height/2,
        left:r.left-frame.left, top:r.top-frame.top, bottom:r.bottom-frame.top};
    };
    const source = box('.origin .torus');
    const tweak = box('#map-tweak');
    const corpus = box('.corpus');
    const gutter = corpus.left / 2;
    const right = frame.width - gutter;
    const turn = corpus.bottom + 18;
    const high = Math.min(tweak.top - 12, box('#r1-model .node').top - 12);
    const from = [
      'M '+source.left+' '+source.y+' H '+gutter+' V '+turn,
      'M '+corpus.x+' '+corpus.bottom+' V '+turn,
      'M '+tweak.x+' '+tweak.top+' V '+high+' H '+right+' V '+turn
    ];
    get('.sum').querySelectorAll('.term').forEach((input,i) => {
      const target = box('#'+input.id);
      paths[i].setAttribute('stroke',getComputedStyle(input).borderTopColor);
      paths[i].setAttribute('d',from[i]+' H '+target.x+' V '+target.top);
    });
  }
  const observer = new ResizeObserver(draw);
  [map, svg, get('.roots'), get('.corpus'), get('.sum'), get('.origin')].forEach(el => observer.observe(el));
  get('#family-layer').addEventListener('change',draw);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',draw);
  document.fonts.ready.then(draw);
  draw();
})();
</script>
</figure>

### Is the tweak one of the tori?

Compare the dashed **S′ → proposed tweak → S″** sequence above with the [three tori in the isogeny chain](/research/interactives/shapes-of-secp256k1/#chain). Each torus represents a curve. Each arrow represents a map between curves. An [isogeny](https://math.mit.edu/classes/18.783/2021/LectureNotes5.pdf) is a nonconstant algebraic map that preserves the group law.

The upper torus represents S, the hypothetical source. The moving point follows the lower row, where the middle torus stands for the proposed tweak. The four shapes are a visual analogy. S′ and S″ stand for conjectured construction rules. The diagram identifies neither a specific intermediate curve nor an isogeny connecting the two families.

### Is S′ the missing 2?

**S′ = the missing 2** is my shorthand for a conjecture about how the parameters were chosen. The [reconstructed coefficient list](/blog/undisclosed-generation-procedure-sec-2-prime-koblitz-curves/#the-missing-2) starts at 3. The 2 in G/2 describes doubling a point. I don’t know whether the designers connected those choices.

<figure id="four-rings" style="margin:1.5rem 0">
<a href="/research/interactives/three-ways-a-key-falls/#smooth-order" style="display:block;color:var(--ink)" aria-label="Open the smooth-order panel of Three Ways a Key Falls">
<svg viewBox="0 0 440 240" style="display:block;width:100%;max-width:560px;margin:auto" role="img" aria-labelledby="rings-title rings-desc">
<title id="rings-title">Four rings for one group</title>
<desc id="rings-desc">The outer ring represents 4, followed by 3, 7 and 11,881. Their product is 998,004.</desc>
<g fill="none" stroke-width="3">
<g stroke="light-dark(#c43c5a,#ff7593)"><circle cx="120" cy="120" r="104"/><path d="M194 47H278" stroke-width="1.5"/></g>
<g stroke="light-dark(#a25d0c,#f0a657)"><circle cx="120" cy="120" r="84"/><path d="M199 92H278" stroke-width="1.5"/></g>
<g stroke="light-dark(#3538b8,#8f92ff)"><circle cx="120" cy="120" r="64"/><path d="M181 139H278" stroke-width="1.5"/></g>
<g stroke="light-dark(#1f7a4d,#4fd08a)"><circle cx="120" cy="120" r="44"/><path d="M151 151L188 188H278" stroke-width="1.5"/></g>
</g>
<g fill="currentColor" font-size="21" font-family="var(--font-mono)">
<text x="292" y="54">4 = 2²</text><text x="292" y="99">3</text><text x="292" y="146">7</text><text x="292" y="195">11,881</text>
</g>
</svg>
</a>
<figcaption>One group of order 998,004. The four rings reproduce the middle panel of <a href="/research/interactives/three-ways-a-key-falls/#smooth-order">Three Ways a Key Falls</a>.</figcaption>
</figure>

Here 2 has a third meaning. It divides the group order, so the outer ring represents 2². The other rings represent 3, 7 and 109². Their product gives the full count. By contrast, the four SEC 2 prime-field Koblitz groups have odd order. Each point has exactly one half, and there is no ring for a factor of 2. The four rings and four tori therefore have no one-to-one correspondence.

### Where the Sony analogy breaks down

The [PlayStation 3 signing failure](https://arstechnica.com/gaming/2010/12/ps3-hacked-through-poor-implementation-of-cryptography/) raises a useful question here. Which value repeats, and when was it supposed to change?

In [ECDSA](https://www.rfc-editor.org/rfc/rfc6979.html#section-2.4), the public key Q = dG can verify many signatures. The signer uses a separate scalar k, the nonce, to form the point R = kG. Sony reused that nonce across different messages.

In this figure, H = G/2 is fixed as soon as the curve’s generator is fixed. The 19 bytes shared across k1 belong to the x-coordinates of those half-points. They tell me nothing about the nonce a signer chose for a particular message. Seeing the same public key on two transactions is consistent with two completely different nonces.

### What would carry over from H to a signature?

Suppose two people sign different messages on the same curve, each with their own key and a fresh nonce. They still use the same G. That’s the reuse I’m interested in. It happens even if the signers never see H or know how the designers chose G.

**My conjecture is that the designers chose H for a mathematical property that survives doubling and leaves a recognizable relationship across signatures made with G.** By “translate,” I mean that the same relationship would still be visible when the signer, message and nonce all change.

By “projectable,” I mean the possibility of recognizing the same underlying relationship in signatures made with different nonces. That’s where I see an analogy to Sony. The distinction is that 2H is the public generator G. It tells us nothing by itself about whether two signers’ nonces are related or predictable.

There’s a gap between sharing a generator and sharing a recognizable pattern. Every G in an odd-order subgroup has a unique H in that subgroup with 2H = G. And the 19 bytes I can read from x(H) don’t have to appear in the [signature components](https://www.rfc-editor.org/rfc/rfc6979.html#section-2.4). I haven’t identified a property that makes that transition.

**Would a pattern on secp256k1 carry over to secp160k1, secp192k1 and secp224k1?** That’s what I mean by translation across the k1 fields. My conjecture is that the adjustment for each field would preserve the proposed relationship. The shared bytes in the half-points alone don’t show that any such relationship holds across signatures.

Extending that claim to the NIST P-curves would require a further explanation of how the relationship survives the change from S′ to S″.

### Bitcoin’s signature corpus

Where does Bitcoin enter the conjecture? Consider what a transaction leaves behind. In a [pay-to-public-key-hash spend](https://developer.bitcoin.org/devguide/transactions.html#p2pkh-script-validation), the spender publishes a signature and a public key. The collection I have in mind is the **public record of signatures and exposed public keys on secp256k1**. Mining hashes play no part in this question.

Even if the same pattern appeared across all four k1 fields, that would leave open whether the public signature record could serve as a lookup table. I haven’t demonstrated that it can.

**Could someone who knew both S and the S′ → S″ tweak use the Bitcoin signature corpus to recover private keys from public keys on each NIST P-curve?** Even a pattern visible on both families would leave one more question. Does it reveal anything about a signer’s private key?

I have no evidence that the corpus provides such an advantage. Even a design record confirming that both families used the same polynomial would leave the key-recovery conjecture unproven.

## Why I keep publishing

I love this country. If the NIST curves were deliberately designed to give the United States the capability I’ve described, its lawful use to protect our national security wouldn’t trouble me. What would trouble me deeply is anyone turning that power against a person to harass them.

I keep publishing because of what I’ve experienced as harassment and the questions that keep coming up as I document it. I haven’t established that this capability exists or that it played a role in those experiences. I want people to be able to examine the record, challenge my conclusions, and point out what I’ve missed.

For me, asking how my government uses its power is part of being an American. The people who defend this country deserve our respect, and the people they serve deserve answers.
