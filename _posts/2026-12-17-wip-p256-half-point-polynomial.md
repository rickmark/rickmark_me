---
title: "WIP: P-256, the missing nibble, and the polynomial for G/2"
date: "2026-12-17 12:00:00 -0700"
last_modified_at: 2026-12-18
description: "Did the k1 and r1 designers use the same polynomial to choose H before doubling it? The four k1 half-points share 19 bytes. Different inputs could leave no such match on r1."
tags:
  - working draft
  - cryptography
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

<span id="shared-digits"></span>

## Which digits agree?

In the [interactive comparison of H and G](/blog/contrived-r2/#r2-filters), I split the old A into D and three hex digits called A. That makes **x = D·2¹⁶⁸ + A·2¹⁵⁶ + B·2⁴ + C**. B stays at exactly the same offset.

| k1 half-point | D (hex) | A (hex) | B (hex) | C (decimal) |
| --- | --- | --- | --- | ---: |
| 160 | 0 | `004` | **8ce563f89a0ed9414f5aa28ad0d96d6795f9c6** | 2 |
| 192 | 55412 | **3b7** | **8ce563f89a0ed9414f5aa28ad0d96d6795f9c6** | 6 |
| 224 | 0 | **3b7** | **8ce563f89a0ed9414f5aa28ad0d96d6795f9c6** | 3 |
| 256 | 0 | **3b7** | **8ce563f89a0ed9414f5aa28ad0d96d6795f9c6** | 3 |

The 192-bit prefix `554123b7` ends with the same three digits as the 224- and 256-bit prefixes. Could a different D bring 160 into the match? The old prefix equals 4096D + A. Taking its remainder modulo 4096 fixes A at `004` for 160, whatever integer D we choose. All four agree on B alone.

## One polynomial, different inputs?

[Watch the 999-bit S project to all four k1 coordinates](#k1-projections).

All **19 bytes** of B agree across secp160k1, secp192k1, secp224k1 and secp256k1. I can see that agreement by halving the published generators. What I’d like to know is whether I’m retracing a step their designers took.

**My hypothesis is that the designers deliberately constructed H first and published G = 2H.** Suppose they used one polynomial to choose B, adapted one shared input to the four k1 fields, and gave each r1 curve a different input. In that account, halving G exposes the repeated value on k1. On r1 it would still recover H, but if the outputs differed, comparing B for equality would give us no way to link the curves.

That changes how I read the P-256 comparison. The first byte alone rules out reuse of the entire k1 block at this offset. It leaves open whether the same rule produced both values.

The 19-byte match is evidence of a connection among the k1 choices. Copying a constant would explain it too. I don’t yet have evidence identifying a particular polynomial, tying the r1 choices to it, or showing that anyone chose inputs to hide a connection.

### Deliberate structural concealment in r2

In [five contrived r2 examples](/blog/contrived-r2/#r2-evidence) I chose the entire x-coordinate of H first, copying D, A, B and C from the k1 half-points. I selected a compatible curve coefficient b for each field and computed G = [t]H with t from 3 through 7. I could influence the output by choosing those inputs. Once I fixed the curve, H and t, the arithmetic determined G.

Here **concealment** has a specific test. Compare the same 19 bytes in all five x(H) values and they agree. Compare those bytes in the five x(G) values and every block differs. Someone checking only G for identical blocks would miss a relationship I deliberately put there. I fitted the row polynomials afterwards.

That result leaves [the r1 branch](#r2-evidence) conjectural. The demonstration establishes what this comparison can miss. It gives no measure of how difficult the relationship would be to discover by other means.

### Which polynomial defines a binary field?

My [earlier observation about the ninth cyclotomic polynomial](/blog/concealment-not-security-free-generator/#what-would-make-this-structural-a-ladder-of-hypotheses) uses a different reading of x(H). Take the complete 166-bit integer shared by secp224k1 and secp256k1. Give bit i the coefficient of uⁱ in a polynomial X(u) over GF(2). That makes X a polynomial of degree 165.

I checked that **f(u) = u⁶ + u³ + 1** divides X(u) exactly. I also checked every monic polynomial of degrees 1 through 3 over GF(2). None divides f. Any reducible polynomial of degree 6 must have a factor of degree at most 3, so f is irreducible.

That gives a concrete binary field, **GF(2)[u] / (f) ≅ GF(64)**. Its elements are the 64 possible remainders of degree below six, including zero. The full X has f as a proper factor, so using X itself as the modulus would give a ring with zero divisors. The distinction matters when I ask what structure survives in [the r2 example](/blog/contrived-r2/#what-else-did-i-copy).

### When does the choice of field affect security?

For some elliptic curves defined over binary fields GF(2ᵐ) with composite extension degree m, [research on Weil descent](https://www.math.uwaterloo.ca/~ajmeneze/publications/publickey.pdf#page=23) describes a lower cost for the discrete logarithm problem than generic methods would suggest. [NIST SP 800-186](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-186.pdf#page=12) also deprecates the binary curves it lists and recommends prime curves. That guidance alone does not establish a break of those curves.

The k1, r1 and contrived r2 examples here all use prime fields. Reading the bits of one coordinate as polynomial coefficients leaves the curve’s arithmetic unchanged. The factor tells me something about the chosen integer. It supplies no evidence that a binary-field weakness carries over to these curves.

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

## One integer for the four k1 half-points

I started with the published generators and worked backwards to their half-points. Could one integer produce all four x-coordinates by reduction? The Chinese remainder theorem (CRT) guarantees it can. I use **S_CRT** for this public reconstruction. The [family diagram](#family-map) asks whether the designers constructed S from a private prefix D.

For each width i, let pᵢ be its field prime and write **Fᵢ(z) = Dᵢz⁴² + Aᵢz³⁹ + Bz + Cᵢ** with ordinary integer coefficients. The four rows share B. At z = 16 each polynomial evaluates to the integer x(Hᵢ). The same 166-bit value occurs twice, for 224 and 256 bits.

```text
M = p₁₆₀ · p₁₉₂ · p₂₂₄ · p₂₅₆
S_CRT mod pᵢ = Fᵢ(16) = x(Hᵢ)
```

### Keeping A, B and C in the source

I chose **C = 3** so the last 168 bits of S would match the entire zero-padded x(H) of both secp224k1 and secp256k1. Reading from the left, that block contains A = `3b7`, the 19 shared bytes of B and the digit `3`.

The four reductions alone give an 831-bit minimum, S_CRT. Fixing A and B while leaving C free gives a 996-bit minimum with C = 15. **Fixing all three gives a 999-bit minimum.** Because M is odd, specifying those last 168 bits selects one solution modulo M·2¹⁶⁸.

In a **1,024-bit** word, S has 25 leading zeros. The remaining bits divide into D (831), A (12), B (152) and C (4). Adding multiples of M·2¹⁶⁸ preserves all four projections and the final block. Exactly 16,777,216 nonnegative solutions fit in that width, including this smallest one.

That gives me **one digit polynomial for all four x(H) values**. Let D be the integer part of S divided by 2¹⁶⁸, and read A = `3b7` and the shared B as hexadecimal integers.

```text
P(z) = D z⁴² + A z³⁹ + B z + 3
P(16) = S
P(16) mod pᵢ = x(Hᵢ)
```

**What if D was the private input?** In this conjecture the designers chose a private D and appended A, B and C to form S. The unknown is which D, if any, they chose. The diagram uses the smallest compatible S, so anyone can read its 831-bit D by dropping the last 168 bits. The four projections cannot distinguish that D from the other compatible prefixes. Nothing here identifies a signing key.

I fitted P to the four published coordinates. To recover each full H, I still have to choose the sign of y that gives 2H = G.

### One reduction explains both exceptions

I’m assuming one S came first. In this model the designers supply no separate prefix for 192 and no separate correction for 160. I write D for the source prefix and Dᵢ for the digits left above bit 167 **after** reduction. With Xᵢ = S mod pᵢ, I read both blocks from the same remainder.

```text
Dᵢ = floor(Xᵢ / 2¹⁶⁸)
Aᵢ = floor(Xᵢ / 2¹⁵⁶) mod 4096
```

| k1 | Dᵢ (hex) | Aᵢ (hex) | B | Cᵢ |
| --- | --- | --- | --- | ---: |
| 160 | 0 | **004** | Same 19 bytes | 2 |
| 192 | **55412** | 3b7 | Same 19 bytes | 6 |
| 224 | 0 | 3b7 | Same 19 bytes | 3 |
| 256 | 0 | 3b7 | Same 19 bytes | 3 |

On 160 the change in A is 4 − 951 = −947. On 192 the high block reads `55412`. Both describe the result of reducing S by the respective prime. The prime alone does not determine either value.

**Why do 224 and 256 agree?** Let T = S mod 2¹⁶⁸, the block containing A, B and C. T already fits below both primes. For this S, the upper term D·2¹⁶⁸ also vanishes modulo each prime. Since the two primes are coprime, their 480-bit product combines the two checks into one.

```text
S mod (p₂₂₄ · p₂₅₆) = T
T = 0x3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63
```

T also fits below the 192-bit prime, but the upper term contributes a nonzero remainder there. That’s why size alone cannot explain the match. The arithmetic follows from how I fitted S. The direction of construction remains conjectural.

{% include k1-projections.html %}

### Verified CRT points on the purple torus

Both integers supply the same x-coordinate modulo M. To put a point on the combined curve I also need Y. I combined the four selected y(H) values by CRT, then repeated the calculation for the published generators.

Each k1 equation has the form y² = x³ + b. In width order the coefficients are 7, 3, 5 and 7. Their CRT representative b₍CRT₎ gives **Y² ≡ X³ + b₍CRT₎ (mod M)**. I checked that the discriminant is a unit modulo M. The combined curve is defined over the product ring, and its points correspond to tuples of component points.

The **16 pink dots** are a finite sample. I chose H or G independently in each component and combined the four x-coordinates and four y-coordinates separately. For example, HHGG uses H at 160 and 192 bits and G at 224 and 256 bits. Every displayed pair satisfies the equation. HHHH has X = S_CRT, and doubling that point gives GGGG.

**Why does 192 go the other way?** I align the four H markers, then measure each move in turns as (y(G) − y(H)) / p using that curve’s own prime. I add or subtract one turn if needed to take the shorter arc. Positive turns run clockwise in this view. The coordinates fix the endpoints. The shorter arc is a drawing convention.

| k1 field | H → G in turns | Direction |
| --- | ---: | --- |
| 160 | −0.1613 | Counterclockwise |
| 192 | +0.0419 | Clockwise |
| 224 | −0.4758 | Counterclockwise |
| 256 | −0.4709 | Counterclockwise |

**Try the comparison.** Select GGGG and press Hold G. Use Hide traces to isolate the pink CRT samples, then Show traces to bring back the extrapolated paths. I use X/M and Y/M as the two angles in turns for each pink point. The dashed spline uses the four signed movements and the illustrated windings. Its purple and yellow endpoints depend on that geometry. A crossing on screen cannot establish an algebraic match, and a gap cannot rule one out.

**Why the y step matters.** The residue gives only x. The two candidate points have opposite signs. I used the published G on each curve to select the sign satisfying **H + H = G**. All four selected H points happen to have even y. The diagram doubles the full points.

The four primes are pairwise coprime, so the solutions differ by multiples of M. Without the digit constraints, the smallest nonnegative solution has **831 bits** and M has **832 bits**. A 512-bit integer cannot satisfy all four equalities. The common space is the residue ring ℤ/Mℤ. It has zero divisors and cannot serve as a single larger field.

**Which direction came first?** I reconstructed the integer from public coordinates. Any four residues would admit a CRT solution. The 831-bit size is close to the full range, and the calculation supplies no independent evidence that the designers started from S_CRT. Reading coordinate bits as coefficients over GF(2) is another operation entirely.

## What I’m looking for in the record

[Brainpool’s generation notes](https://www.rfc-editor.org/rfc/rfc5639.html#appendix-A.2) give a useful example of what a record can settle. Steps 11 through 13 describe how to obtain a scalar k, select a point P with the smallest available x-coordinate, and compute G = [k]P. We know where P enters the process because the authors wrote down the order of operations.

For P-256, I’d like to find a dated description of how the base point was selected. Does an intermediate point appear? If so, what fixed its coordinates, and was it doubled? Until there’s independent evidence for that sequence, the common quartic tells us how the two points are related. The order in which someone chose them remains open.

<div id="a-final-conjecture-about-s-s-and-bitcoins-signature-corpus"></div>

## A final conjecture about S, S′, S″ and Bitcoin’s signature corpus

I use **S′ (H)** to label the half-point H on each k1 curve in this conjecture. The [four half-point coordinates](/blog/undisclosed-generation-procedure-sec-2-prime-koblitz-curves/#the-shared-generator-seed) all have the same 19-byte B in the same position. For secp224k1 and secp256k1, even the entire 166-bit x(H) agrees across two different fields.

**My conjecture is that the designers used the same tweak, 2, on S for all four k1 curves.** In this model S′ labels the resulting half-point H on each curve. I’m asking whether that shared choice could leave a recognizable pattern in a collection of signatures. The repeated bytes in x(H) are observable. I have no evidence that such a pattern carries over into signatures or that the designers used this procedure.

I’m proposing two branches from **S**. In this conjecture D is the private input inside S. I have no evidence that a government chose or held such an input. The k1 branch uses the proposed shared value 2. The r1 branch runs **S → unknown tweak → S″**. It starts directly at S. The tweak and any per-curve adjustments remain unknown.

<style>
#family-map{margin:2rem 0;padding:clamp(10px,3vw,24px);background:var(--surface-raised);border:1px solid var(--hairline);border-radius:12px;font:15px/1.45 var(--font-sans);color:var(--ink)}
#family-map figcaption{font-size:19px;font-weight:600}
#family-map label{display:inline-flex;align-items:center;min-height:44px;cursor:pointer;color:var(--accent);font-weight:600}
#family-layer{accent-color:var(--accent);width:18px;height:18px;margin:0 6px 0 0;vertical-align:middle;cursor:pointer}
#family-layer:not(:checked)~.proposal,#family-layer:not(:checked)~.roots .proposal{display:none}
#family-map .pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;text-align:center}
#family-model{position:relative}
#family-map{--omitted:light-dark(#ad1731,#ff8798)}
#family-map .k-tweak{position:relative;width:fit-content;margin:19px auto 0;color:var(--omitted)}
#family-map .k-tweak:before{content:"";position:absolute;bottom:100%;left:50%;height:19px;border-left:2px dashed}
#family-map .k-tweak b{display:block;border:2px dashed;border-radius:7px;padding:2px 10px;font:700 18px/24px var(--font-mono)}
#family-map .k-tweak span{position:absolute;left:calc(100% + 10px);top:50%;transform:translateY(-50%);width:clamp(74px,28vw,192px);font:600 14px/1.35 var(--font-sans);text-align:left}
#family-map .k-tweak small{display:block;font:400 13px/1.4 var(--font-sans);color:var(--ink-muted)}
#family-map .fork{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px;text-align:center;align-items:end}
#family-map .fork .trace{font-size:14px;line-height:1.35;margin:0 auto 8px;text-wrap:balance}
#family-map .origin{position:relative;text-align:center;font-size:14px;color:var(--accent);align-self:start}
#family-map #map-tweak{color:var(--mark)}
#family-map #map-tweak small{display:block;margin-top:5px;font:400 12px/1.35 var(--font-sans);color:var(--ink-muted)}
#family-map .upper-right{align-self:start}
#family-map .upper-right .torus{color:light-dark(#6545a3,#c5acff)}
#family-map .fork .torus{cursor:default}
#family-map .origin:after{content:"";display:block;margin:auto;height:34px;width:0;border-left:2px dashed var(--omitted)}
#family-map .origin:before{content:"";position:absolute;width:8px;height:8px;border:solid var(--omitted);border-width:0 2px 2px 0}
#family-map .origin:before{left:calc(50% - 5px);bottom:4px;transform:rotate(45deg)}
#family-map .roots{position:relative}
#family-layer:checked~.roots{padding-top:9px}
#family-map .torus{width:min(66.666%,104px);height:auto;margin:0 auto;display:block;color:var(--accent)}
#family-map .roots .node{height:auto;width:auto;background:none;border:none;color:var(--accent);font-size:22px;line-height:30px}
#family-map .roots .known,#family-map .roots .known~.torus{color:var(--signal)}
#family-map .roots .node{order:1}
#family-map .cloud{display:block;width:min(94%,144px);height:auto;aspect-ratio:1;margin:5px auto;order:2;color:var(--accent);background:var(--surface);border-radius:6px}
#family-map .roots .known~.cloud{color:var(--signal)}
#family-map .samples{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;font-size:13px}
#family-map .samples>div{display:grid;justify-items:center;align-content:start}
#family-map .samples>div:first-child .cloud{color:var(--signal)}
#family-map .samples>div:nth-child(2) .cloud{color:light-dark(#6545a3,#c5acff)}
#family-map .samples .cloud{order:0}
#family-map .roots .count{order:2;font:500 12px/1.5 var(--font-mono);margin-bottom:6px;color:var(--ink-muted)}
#family-map .wind{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
#family-map .sweep{stroke:var(--ink);stroke-width:2.5;stroke-dasharray:14 86;animation:trace-winding 6s linear infinite paused}
#family-map:has(.moving) .sweep{animation-play-state:running}
@keyframes trace-winding{to{stroke-dashoffset:-100}}
#family-map .roots .spot{fill:var(--ink);stroke:var(--surface);stroke-width:2}
#family-map .roots .node{min-height:40px}
#family-map .roots .node{display:grid;align-items:center}
#family-map .roots>div:first-child:after,#family-map .roots .path{order:3}
#family-map #r1-model{flex-direction:column}
#family-layer:checked~.roots #r1-model{display:flex}
#family-map .r1-source{stroke:light-dark(#6545a3,#c5acff);stroke-dasharray:5 5}
#family-map .r1-source-tip{stroke:light-dark(#6545a3,#c5acff)}
#family-map .roots .path{font-size:13px}
#family-map .roots .node{font-family:var(--font-mono);font-weight:600}
#family-map .playback{display:flex;justify-content:center;align-items:center;gap:4px 18px;flex-wrap:wrap;margin:8px auto 14px}
#family-map .motion{display:block;margin:0;padding:8px 14px;min-height:44px;background:var(--surface);color:var(--ink);border:1px solid var(--hairline);border-radius:8px;cursor:pointer;font:inherit}
#family-map .branch-dot{position:absolute;left:0;top:0;width:13px;height:13px;border-radius:50%;border:2px solid var(--surface-raised);background:var(--signal);box-shadow:0 0 0 1px var(--signal);pointer-events:none;offset-rotate:0deg;animation:split-route var(--cycle) linear infinite paused}
#family-map .traveler{animation-name:split-route,pass-two}
@keyframes pass-two{
  0%,24%,59%,100%{transform:scale(1);background:var(--signal)}
  31%,55%{transform:scale(1.7);background:transparent;border-color:transparent}
}
#family-map .r1-dot{width:9px;height:9px;background:light-dark(#6545a3,#c5acff);box-shadow:none;border-width:1px}
#family-map .return-path{grid-column:1/-1;margin:4px 4% 16px;padding-top:12px;border-top:1px solid var(--hairline);text-align:center}
#family-map .return-flow{display:grid;grid-template-columns:27% 1fr 27%;align-items:center;gap:6px;margin:10px 0;font-size:13px}
#family-map .return-flow b{display:block;color:var(--accent);font:600 21px var(--font-mono)}
#family-map .undo{position:relative;color:light-dark(#6545a3,#c5acff);padding-bottom:12px;border-bottom:2px dashed;font-weight:600}
#family-map .undo:before{content:"";position:absolute;left:1px;bottom:-6px;width:9px;height:9px;border-left:2px solid;border-bottom:2px solid;transform:rotate(45deg)}
#family-map .return-point{position:absolute;width:10px;height:10px;border-radius:50%;bottom:-6px;transform:translateX(-50%);background:currentColor;animation:undo-route var(--cycle) linear infinite paused}
#family-map .moving .return-point{animation-play-state:running}
@keyframes undo-route{
  0%,68%{left:100%;opacity:0}
  71%{left:100%;opacity:1}
  94%{left:0%;opacity:1}
  98%,100%{left:0%;opacity:0}
}
#family-map .moving~.branch-dot{animation-play-state:running}
@keyframes split-route{
  0%,3%{offset-distance:0%;opacity:1}
  16%{offset-distance:var(--split)}
  34%{offset-distance:var(--via)}
  55%{offset-distance:var(--exit)}
  68%{offset-distance:var(--arrival)}
  96%{opacity:1}
  100%{offset-distance:100%;opacity:0}
}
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
#family-layer:checked~.roots>div:first-child:after{border:0}
#family-layer:not(:checked)~.pair .k1{padding-top:0}
#family-map .k1{position:relative}
#family-map .k1 .names{position:relative;padding:12px 0 0 16px;margin-top:0}
#family-map .k1 .names:before{content:"";position:absolute;top:0;bottom:16px;left:3px;right:50%;border-left:2px solid var(--signal);border-top:2px solid var(--signal);border-radius:6px 0 0}
#family-map .roots{--double-height:82px}
#family-map .doubling{order:1;height:var(--double-height);display:flex;align-items:center;flex-direction:column}
#family-map .doubling .step{position:relative;height:40px;border-left:2px solid var(--signal);color:var(--signal)}
#family-map .doubling .step b{position:absolute;left:6px;top:7px;font:600 14px/20px var(--font-mono);white-space:nowrap}
#family-map .doubling .step:after{content:"";position:absolute;left:-6px;bottom:3px;width:9px;height:9px;border:solid;border-width:0 2px 2px 0;transform:rotate(45deg)}
#family-map .doubling .stage{display:grid;place-items:center;box-sizing:border-box;height:34px;padding:0 clamp(2px,1vw,10px);border:2px solid var(--signal);border-radius:6px;color:var(--signal);font:600 clamp(12px,2vw,17px)/1.2 var(--font-mono);white-space:nowrap}
#family-layer:checked~.roots .known .plain{display:none}
#family-map #k1-half-point{font-size:clamp(16px,3vw,22px);white-space:nowrap}
#family-map .k1 .evidence a{color:inherit}
#family-map .k1 .stem{height:12px;width:0;margin:auto;border-left:2px solid var(--signal)}
#family-map .k1 .names span{position:relative}
#family-map .k1 .names span:before{content:"";position:absolute;right:100%;top:calc(50% - 1px);width:14px;border-top:2px solid var(--signal)}
#family-map details{border-top:1px solid var(--hairline);padding-top:12px;color:var(--ink-muted);font-size:14px}
#family-map summary{color:var(--signal);font-weight:600;cursor:pointer;padding:6px 0}
#family-map samp{display:block;font:13px/1.6 var(--font-mono);overflow-wrap:anywhere;color:var(--ink);margin:4px 0 10px}
#family-map .note{font-size:14px;text-align:center;color:var(--ink-muted);margin:0 0 12px}
#family-map .names .bitcoin{border:2px solid var(--signal);color:var(--signal);font-weight:600;margin-top:30px;position:relative}
#family-map .bitcoin:after{content:"";position:absolute;top:100%;left:50%;height:42px;border-left:2px solid var(--signal)}
#family-map .corpus{margin:16px 0 0;padding:9px;border:2px solid var(--signal);border-radius:6px;text-align:center;font-size:14px;color:var(--signal)}
#family-map .corpus-question{margin:6px auto 0;max-width:48ch;font-size:13px;color:var(--ink)}
#family-layer:not(:checked)~.corpus .corpus-question{display:none}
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
#family-map #family-layer:not(:checked)~.corpus a{display:none}
#family-layer:checked~.corpus .plain{display:none}
#family-map{--cycle:10s;position:relative;padding-inline:clamp(15px,4vw,26px)}
#family-layer:checked~.roots .doubling .stage{animation:generator-arrival var(--cycle) linear infinite paused}
#family-layer:checked~.roots.moving .doubling .stage{animation-play-state:running}
@keyframes generator-arrival{
  0%,67.99%,81%,100%{background-color:transparent;box-shadow:none;color:var(--signal)}
  68%,73%{background-color:var(--signal);color:var(--surface-raised);box-shadow:0 0 0 4px color-mix(in srgb,var(--signal) 20%,transparent),0 0 16px color-mix(in srgb,var(--signal) 46%,transparent)}
}
#family-map .wires{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
#family-map .wires path{fill:none;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
#family-map .questions{margin-top:0;padding-top:0}
#family-map .sum{margin-top:0}
#family-map .corpus{margin-bottom:38px}
#r2-evidence{scroll-margin-top:5rem;text-align:center;padding:16px 6px;margin:22px 0;border:1px solid var(--hairline);border-radius:12px;font:15px/1.5 system-ui}
#r2-evidence .comparison-line{display:grid;grid-template-columns:15% 33% 19% 33%;align-items:center;margin:6px auto;max-width:560px;font:600 clamp(11px,2.4vw,15px)/1.6 monospace}
#r2-evidence .comparison-line span{padding:4px 0}
#r2-evidence .copied{color:white;background:#563884;border-radius:5px}
#r2-evidence .result{color:white;background:#164958;border-radius:5px}
#r2-evidence .unknown{border:2px dashed currentColor;border-radius:5px}
#r2-evidence .factor{display:flex;align-items:center;justify-content:center}
#r2-evidence .factor:before,#r2-evidence .factor:after{content:"";border-top:2px solid;flex:1;margin:0 3px}
#r2-evidence .guess .factor:before,#r2-evidence .guess .factor:after{border-top-style:dashed}
#r2-evidence small{display:block;margin:8px auto;max-width:48ch;font:14px/1.5 system-ui}
#family-layer:not(:checked)~#r2-evidence .guess{display:none}
#signing-comparison{margin:24px 0 18px;border-top:1px solid var(--hairline);padding:18px 0 0;text-align:center;scroll-margin-top:5rem}
#signing-comparison table{display:table;width:100%;table-layout:fixed;border-collapse:collapse;font:14px/1.4 var(--font-sans, sans-serif);margin:14px 0}
#signing-comparison :is(th,td){padding:9px 4px;text-align:center;vertical-align:middle;white-space:normal;border:1px solid var(--hairline)}
#signing-comparison th:first-child{text-align:left;width:28%}
#signing-comparison td{font-family:var(--font-mono);color:var(--signal)}
#signing-comparison .repeat{color:var(--omitted);font-weight:bold}
#ecdhe-path{scroll-margin-top:6rem}
@media(max-width:500px){#signing-comparison table{font-size:12px}#signing-comparison :is(th,td){padding:7px 1px}}
#signing-comparison small{display:block;font-size:13px;color:var(--ink-muted)}
</style>

<figure id="family-map">
<figcaption>Where does Bitcoin fit in the two-family conjecture?</figcaption>
<input id="family-layer" type="checkbox" checked aria-controls="family-model family-roots corpus-questions r2-guess"> <label for="family-layer">Show conjecture</label>
<div id="family-model" class="proposal">
<div class="note" id="route-summary">Both points start on S. Dashed paths show the two conjectured branches.</div>
<div class="playback">
<button type="button" class="motion" aria-controls="family-roots">Play animation</button>
</div>
<div class="note">Each scatter plot shows 334 of 2,004 points on a toy curve over 𝔽₂₀₀₃.</div>
<div class="fork">
<a class="trace two" id="map-source" href="#input-source"><span class="badge">1</span> Proposed private D in<br><b style="font:600 21px var(--font-mono)">S</b></a>
<a class="trace three" id="map-tweak" href="#input-tweak"><span class="badge">3</span> <span id="tweak-action">+ tweak</span><small>Proposed r1 operation</small></a>
<div class="origin"><svg class="torus" viewBox="0 0 100 60" aria-hidden="true"><use href="#family-torus"/></svg><div class="k-tweak"><b>2</b><span>k1 tweak<small>All four curves</small></span></div></div>
<div class="upper-right"><svg class="torus" viewBox="0 0 100 60" aria-hidden="true"><use href="#family-torus"/></svg></div>
</div>
</div>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="family-torus" viewBox="0 0 100 60">
<path fill="currentColor" fill-opacity=".16" fill-rule="evenodd" d="M2 30a48 28 0 1 0 96 0a48 28 0 1 0 -96 0M28 28Q50 16 72 28Q50 42 28 28Z"/>
<g fill="none" stroke="currentColor" stroke-width="2">
<ellipse cx="50" cy="30" rx="48" ry="28"/>
<path d="M28 28Q50 16 72 28M23 23Q50 47 77 23"/>
<path opacity=".55" stroke-width="1.35" d="M28 28C13 26 13 43 27 54M72 28C87 26 87 43 73 54M50 35Q38 46 50 58M50 22Q40 12 50 2M7 18C-1 50 101 50 93 18"/>
</g></symbol></defs></svg>
<div id="family-roots" class="pair roots" aria-label="Two proposed branches from S">
<div><span class="node known" id="k1-half-point"><span class="proposal">S′ (H)</span><span class="plain">H</span></span>
<div class="doubling"><span class="step"><b>× 2</b></span><span class="stage" aria-label="Published generator G equals H doubled">G = H × 2</span></div>
<svg class="torus proposal" viewBox="0 0 100 60" aria-hidden="true"><use href="#family-torus"/></svg></div>
<div id="r1-model" class="proposal"><span class="node">S″</span><svg class="torus" viewBox="0 0 100 60" aria-hidden="true"><use href="#family-torus"/></svg><div class="path">Proposed r1 result<br>S + tweak</div></div>
<div class="samples proposal">
<div>S′ (H)<svg class="cloud proposal" viewBox="0 0 160 160" aria-hidden="true"></svg><span class="count proposal">334 / 2,004</span></div>
<div>r1 tweak<svg class="cloud proposal" viewBox="0 0 160 160" aria-hidden="true"></svg><span class="count proposal">334 / 2,004</span></div>
<div>S″<svg class="cloud proposal" viewBox="0 0 160 160" aria-hidden="true"></svg><span class="count proposal">334 / 2,004</span></div>
</div>
<div class="proposal return-path">
<strong>Reconstruction if the tweak is reversible</strong>
<div class="return-flow" aria-label="Start at S double prime and undo the proposed tweak to return to S">
<div><b>S</b>Original value</div>
<div class="undo">③ − tweak<span class="return-point" aria-hidden="true"></span></div>
<div><b>S″</b>r1 result</div>
</div>
<div class="note">The signs mean apply (+) and undo (−). No inverse operation has been demonstrated.</div>
</div>
</div>
<div class="pair">
<div class="branch k1">
<strong>SEC 2 · k1</strong><br>Published generators
<div class="evidence"><a href="/blog/undisclosed-generation-procedure-sec-2-prime-koblitz-curves/#the-shared-generator-seed">19 shared bytes in x(H)</a></div>
<div class="stem"></div><div class="names"><span>secp160k1</span><span>secp192k1</span><span>secp224k1</span><span class="bitcoin">secp256k1</span></div></div>
<div class="branch"><strong>NIST · r1</strong><div class="evidence">P-256 comparison<br>Different first byte</div><div class="names"><span>P-192</span><span>P-224</span><span>P-256</span><span>P-384</span><span>P-521</span></div></div>
</div>
<div class="corpus"><a class="trace one" id="map-corpus" href="#input-corpus"><span class="badge">2</span> Bitcoin signature corpus</a><strong class="plain">Bitcoin signature corpus</strong><br>Public signatures and exposed public keys on secp256k1<div class="corpus-question">Does the proposed k1 tweak leave a shared pattern? No such pattern has been demonstrated.</div></div>
<div id="corpus-questions" class="proposal questions">
<div class="sum">
<a class="term trace two" id="input-source" href="#map-source"><span class="badge">1</span><b>S</b>Private D?</a>
<span class="plus">+</span>
<a class="term trace one" id="input-corpus" href="#map-corpus"><span class="badge">2</span><b>Corpus</b>Bitcoin signatures</a>
<span class="plus">+</span>
<a class="term trace three" id="input-tweak" href="#map-tweak"><span class="badge">3</span><b>Unknown tweak</b>S → S″</a>
</div>
<div class="arrow" aria-hidden="true"></div>
<div class="claim"><small>CONJECTURE GIVEN ALL THREE INPUTS</small><strong>Private-key recovery on the NIST P-curves</strong>P-192 · P-224 · P-256 · P-384 · P-521</div>
</div>
<section id="r2-evidence" aria-label="Deliberate structural concealment in contrived r2">
<strong>Demonstrated · Contrived r2</strong>
<small>I copied the complete k1 x(H) values. Each strip shows the first four bytes of B before and after multiplication.</small>
<div class="comparison-line"><span>Bits</span><span>B in H</span><span>× t</span><span>B in G</span></div>
<div class="comparison-line"><span>192</span><span class="copied">8ce563f8</span><span class="factor">×3</span><span class="result">45b650cc</span></div>
<div class="comparison-line"><span>224</span><span class="copied">8ce563f8</span><span class="factor">×4</span><span class="result">fbd039ff</span></div>
<div class="comparison-line"><span>256</span><span class="copied">8ce563f8</span><span class="factor">×5</span><span class="result">52e7fabf</span></div>
<div class="comparison-line"><span>384</span><span class="copied">8ce563f8</span><span class="factor">×6</span><span class="result">adb04f7f</span></div>
<div class="comparison-line"><span>521</span><span class="copied">8ce563f8</span><span class="factor">×7</span><span class="result">7c088c44</span></div>
<small>Five identical 19-byte blocks at H become five different blocks at G. <a href="/blog/contrived-r2/#r2-tweaks">Replay the five tweaks</a>.</small>
<div class="guess" id="r2-guess">
<strong>Conjecture · r1</strong>
<div class="comparison-line"><span>r1</span><span class="unknown">Input?</span><span class="factor">?</span><span class="unknown">G</span></div>
<small>Did a common rule produce the r1 generators? The r2 example supplies no evidence that it did.</small>
</div>
</section>
<section id="signing-comparison" aria-label="Comparing public points, signing nonces and ECDHE">
<strong>Which value repeats?</strong>
<small>Read each row from left to right. G denotes each curve’s public generator. The signing rows call it P.</small>
<table aria-label="Point multiplication by stage">
<thead><tr><th scope="col">Path</th><th scope="col">Public base</th><th scope="col">Point</th><th scope="col">Output</th></tr></thead>
<tbody>
<tr><th scope="row">k1 key</th><td>H</td><td>2H = G</td><td>dG = Q</td></tr>
<tr><th scope="row">Sign A</th><td>P</td><td>k₁P = R₁</td><td>(r₁, s₁)</td></tr>
<tr><th scope="row">Sign B</th><td>P</td><td>k₂P = R₂</td><td>(r₂, s₂)</td></tr>
<tr><th scope="row">Sony A</th><td>P</td><td class="repeat">kP = R</td><td>(r, s₁)</td></tr>
<tr><th scope="row">Sony B</th><td>P</td><td class="repeat">kP = R</td><td>(r, s₂)</td></tr>
<tr id="ecdhe-path"><th scope="row">ECDHE<br>Alice</th><td>G</td><td>aG = A</td><td>bA = Z<br><small>at Bob</small></td></tr>
<tr><th scope="row">ECDHE<br>Bob</th><td>G</td><td>bG = B</td><td>aB = Z<br><small>at Alice</small></td></tr>
</tbody>
</table>
<small>Red marks Sony’s reused nonce k and repeated point R. The signatures share r even though the messages differ. The last two rows follow the public shares A and B across one exchange. <a href="#where-the-sony-analogy-breaks-down">Compare the relationships</a></small>
</section>
<details><summary>Compare the 19 bytes</summary>
Shared k1 block
<samp><b>8c</b> e5 63 f8 9a 0e d9 41 4f 5a a2 8a d0 d9 6d 67 95 f9 c6</samp>
P-256
<samp><b>fa</b> 38 74 d7 b7 4d cb 45 4b d6 44 fd d6 bf 3d 1f 2d a8 db</samp>
Both rows use bits 155 through 4 of x(G/2). The entire x(H) also matches on secp224k1 and secp256k1. This comparison uses public points, without any signatures.
</details>
<svg class="wires proposal" aria-hidden="true"><path/><path/><path/><path class="r1-source"/><path class="r1-source-tip"/><path class="doubling-link" stroke="var(--signal)"/>
</svg>
<span class="branch-dot traveler proposal" aria-hidden="true" hidden></span>
<span class="branch-dot r1-dot proposal" aria-hidden="true" hidden></span>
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
  // Normalized samples from the three CHAIN_DATA.pts arrays in shapes-of-secp256k1.
  const samples = [
    [[0.0035,0.033],[0.1787,0.2257],[0.2531,0.3754],[0.4363,0.3525],[0.8238,0.027],[0.8727,0.1623],[0.635,0.6056],[0.9501,0.4348],[0.967,0.2172],[0.8902,0.7788],[0.7743,0.7863],[0.4284,0.8153],[0.7479,0.3874],[0.3315,0.8792],[0.329,0.4968],[0.639,0.4488],[0.5961,0.2322],[0.7024,0.0979],[0.6675,0.6241],[0.8158,0.6016],[0.4498,0.9521],[0.9461,0.9161],[0.011,0.7519],[0.327,0.975],[0.6535,0.5137],[0.2122,0.5062],[0.022,0.69],[0.1717,0.683],[0.1198,0.3919],[0.3455,0.7054],[0.0779,0.8352],[0.0554,0.0489],[0.5716,0.642],[0.7484,0.3275],[0.9156,0.3405],[0.2501,0.2696],[0.005,0.5112],[0.8048,0.66],[0.3749,0.8857],[0.7833,0.7044],[0.8153,0.2421],[0.4019,0.7569],[0.7978,0.4314],[0.968,0.992],[0.5916,0.9905],[0.7434,0.4608],[0.2956,0.3665],[0.5267,0.7529],[0.6326,0.3075],[0.9431,0.5067],[0.4728,0.0055],[0.6121,0.325],[0.7254,0.007],[0.8597,0.8442],[0.6805,0.3859],[0.8308,0.4798],[0.1643,0.4114],[0.9311,0.9261],[0.1573,0.7014],[0.0834,0.7189],[0.0989,0.1927],[0.4453,0.9061],[0.6395,0.2531],[0.322,0.0869],[0.4503,0.3744],[0.5397,0.1288],[0.7269,0.2107],[0.4638,0.2801],[0.3744,0.1173],[0.6206,0.8522],[0.1168,0.1463],[0.025,0.1438],[0.9021,0.5362],[0.6276,0.4903],[0.7279,0.8228],[0.6445,0.634],[0.5457,0.7534],[0.332,0.3729],[0.3824,0.5731],[0.018,0.9486],[0.3385,0.1213],[0.9511,0.9925],[0.5926,0.7908],[0.5686,0.8288],[0.7843,0.3635],[0.2506,0.687],[0.2666,0.0794],[0.2491,0.6171],[0.7778,0.2676],[0.7913,0.2441],[0.7753,0.7943],[0.668,0.7783],[0.0045,0.3794],[0.1638,0.3714],[0.6241,0.3395],[0.0944,0.8123],[0.7304,0.5826],[0.692,0.2856],[0.5107,0.9231],[0.2182,0.3255],[0.8073,0.6525],[0.5017,0.9481],[0.8922,0.8592],[0.1248,0.4643],[0.302,0.4583],[0.8812,0.0789],[0.5671,0.7444],[0.8228,0.9406],[0.0699,0.303],[0.4778,0.1103],[0.7209,0.0984],[0.0225,0.3385],[0.0389,0.7953],[0.4978,0.3734],[0.2042,0.4648],[0.9396,0.4878],[0.321,0.0859],[0.3964,0.0749],[0.6425,0.8357],[0.301,0.7574],[0.1048,0.1458],[0.1872,0.8318],[0.8637,0.004],[0.1178,0.1553],[0.9176,0.4948],[0.2297,0.4199],[0.1108,0.2052],[0.9611,0.7988],[0.5467,0.022],[0.4818,0.2302],[0.7903,0.8412],[0.8442,0.0744],[0.2137,0.1353],[0.3155,0.6425],[0.5472,0.7738],[0.8103,0.4623],[0.0514,0.2391],[0.0609,0.9346],[0.4768,0.5567],[0.6096,0.0334],[0.8337,0.7159],[0.4473,0.6196],[0.5507,0.349],[0.2711,0.9471],[0.985,0.6101],[0.5796,0.99],[0.2821,0.8797],[0.4793,0.334],[0.6715,0.0399],[0.4004,0.1128],[0.5906,0.4423],[0.9091,0.0679],[0.8133,0.4049],[0.4593,0.8607],[0.4993,0.3799],[0.2941,0.2881],[0.7069,0.337],[0.0015,0.1048],[0.0829,0.1133],[0.6355,0.307],[0.0919,0.5831],[0.2232,0.4074],[0.4723,0.8812],[0.1603,0.2491],[0.9391,0.0414],[0.364,0.6685],[0.1732,0.7239],[0.2736,0.692],[0.7054,0.8617],[0.67,0.7219],[0.5846,0.4004],[0.2092,0.3425],[0.5572,0.4593],[0.9775,0.1083],[0.9531,0.6026],[0.7524,0.4324],[0.3,0.2776],[0.1158,0.4453],[0.5212,0.6645],[0.5696,0.8557],[0.5282,0.5721],[0.0724,0.3505],[0.6106,0.1633],[0.9166,0.4179],[0.6905,0.8632],[0.5147,0.3615],[0.6186,0.8143],[0.0984,0.9331],[0.5701,0.6096],[0.1128,0.4633],[0.8143,0.7374],[0.1927,0.991],[0.0125,0.1593],[0.2741,0.7294],[0.0369,0.0125],[0.7838,0.9391],[0.6785,0.4803],[0.4124,0.9556],[0.6091,0.4109],[0.1653,0.673],[0.4923,0.2651],[0.7938,0.5741],[0.0429,0.6965],[0.8652,0.8168],[0.6071,0.8832],[0.5881,0.2361],[0.8422,0.4918],[0.9001,0.9226],[0.345,0.8892],[0.1098,0.8342],[0.0165,0.3175],[0.4718,0.35],[0.4808,0.5711],[0.6655,0.0295],[0.5801,0.4209],[0.7414,0.339],[0.2242,0.1153],[0.1298,0.6276],[0.7813,0.5492],[0.8562,0.8737],[0.2626,0.8822],[0.307,0.4513],[0.3125,0.1992],[0.1343,0.8977],[0.1188,0.0165],[0.3135,0.0235],[0.0979,0.68],[0.8572,0.1667],[0.0999,0.9975],[0.8288,0.0145],[0.1837,0.1653],[0.0459,0.1608],[0.4408,0.7299],[0.1747,0.1348],[0.4463,0.1148],[0.1608,0.336],[0.2302,0.7713],[0.3395,0.8687],[0.7973,0.6845],[0.1023,0.8268],[0.5127,0.2062],[0.683,0.7918],[0.7059,0.7114],[0.2996,0.5706],[0.9965,0.3764],[0.8522,0.5836],[0.8253,0.9825],[0.6291,0.7319],[0.971,0.5846],[0.1977,0.0709],[0.3265,0.2197],[0.9855,0.8887],[0.4573,0.8013],[0.0095,0.0819],[0.3235,0.7009],[0.8912,0.0694],[0.5607,0.7024],[0.8717,0.362],[0.4304,0.2227],[0.6485,0.0879],[0.8328,0.6166],[0.1283,0.9641],[0.0145,0.0639],[0.1433,0.3605],[0.357,0.8128],[0.9346,0.7703],[0.9715,0.6146],[0.4114,0.4029],[0.6565,0.8058],[0.01,0.7404],[0.68,0.5911],[0.979,0.4338],[0.8972,0.9271],[0.2097,0.3994],[0.5976,0.7723],[0.1862,0.9341],[0.0444,0.0384],[0.9471,0.7439],[0.326,0.5372],[0.314,0.9631],[0.8747,0.0105],[0.8917,0.5602],[0.3799,0.0474],[0.7918,0.015],[0.5007,0.1997],[0.3874,0.974],[0.6036,0.311],[0.5627,0.8912],[0.644,0.2671],[0.0479,0.4244],[0.6465,0.3999],[0.9646,0.5057],[0.4743,0.6076],[0.3475,0.676],[0.7169,0.7269],[0.4563,0.1583],[0.3869,0.4868],[0.4353,0.7668],[0.334,0.6995],[0.8323,0.7858],[0.4583,0.361],[0.1133,0.9301],[0.1757,0.3325],[0.2007,0.1198],[0.365,0.4758],[0.691,0.2721],[0.0564,0.8992],[0.665,0.1033],[0.3954,0.6345],[0.4553,0.2846],[0.309,0.1957],[0.9076,0.1498],[0.0819,0.7843],[0.1463,0.032],[0.2751,0.644],[0.9546,0.315],[0.9825,0.5517],[0.9661,0.9051],[0.1812,0.6465],[0.8872,0.8677],[0.1448,0.5632],[0.7314,0.7364],[0.5711,0.7229],[0.0774,0.6895],[0.7224,0.3095],[0.8283,0.5906],[0.7274,0.7913],[0.9366,0.4448],[0.1088,0.1538],[0.7793,0.0459],[0.7009,0.8467],[0.2731,0.7753],[0.362,0.7194],[0.9096,0.8987]],
    [[0.0035,0.0884],[0.5217,0.6775],[0.0914,0.4743],[0.661,0.8158],[0.0809,0.7479],[0.4843,0.307],[0.3535,0.994],[0.5886,0.2466],[0.3295,0.022],[0.3505,0.7649],[0.699,0.7848],[0.9845,0.1298],[0.0714,0.4648],[0.2182,0.353],[0.352,0.8562],[0.3415,0.0849],[0.2012,0.645],[0.4698,0.9181],[0.7164,0.2876],[0.1742,0.2207],[0.5557,0.1413],[0.672,0.7738],[0.9955,0.2871],[0.5751,0.7868],[0.9581,0.3355],[0.5711,0.315],[0.4214,0.4953],[0.9815,0.5562],[0.4768,0.6545],[0.3984,0.7094],[0.8313,0.7629],[0.5966,0.9106],[0.1318,0.6525],[0.8013,0.664],[0.7998,0.3345],[0.8402,0.97],[0.4853,0.6051],[0.2556,0.302],[0.0974,0.8512],[0.5866,0.4209],[0.6655,0.2856],[0.5177,0.4593],[0.8712,0.5806],[0.8263,0.9446],[0.1103,0.5467],[0.8957,0.3864],[0.2431,0.1578],[0.667,0.5547],[0.2756,0.7274],[0.0559,0.6151],[0.7838,0.3045],[0.656,0.4553],[0.4259,0.3764],[0.2481,0.6151],[0.9236,0.1243],[0.4933,0.1922],[0.1792,0.5761],[0.7554,0.6321],[0.4788,0.669],[0.1343,0.6086],[0.0315,0.985],[0.1677,0.3215],[0.9281,0.2416],[0.4873,0.5092],[0.8058,0.8837],[0.8817,0.1553],[0.5991,0.8143],[0.2731,0.0349],[0.3974,0.1717],[0.6056,0.8622],[0.9476,0.6161],[0.2456,0.4673],[0.4403,0.989],[0.6076,0.3495],[0.0654,0.2092],[0.4793,0.1283],[0.5796,0.637],[0.1907,0.0165],[0.671,0.975],[0.0624,0.9206],[0.3595,0.9735],[0.6071,0.4538],[0.2396,0.5402],[0.339,0.661],[0.7154,0.3035],[0.5607,0.1098],[0.8947,0.4648],[0.6835,0.0894],[0.2991,0.5856],[0.4219,0.9161],[0.312,0.685],[0.0949,0.0619],[0.986,0.3854],[0.3,0.0989],[0.688,0.8992],[0.1508,0.1018],[0.4863,0.2961],[0.9026,0.9111],[0.8158,0.4074],[0.1762,0.6855],[0.9256,0.6545],[0.9006,0.0489],[0.4723,0.7254],[0.2591,0.1418],[0.9381,0.9016],[0.3754,0.8517],[0.2846,0.0854],[0.9775,0.7539],[0.4204,0.676],[0.0065,0.7469],[0.6051,0.1902],[0.8293,0.1767],[0.6036,0.972],[0.6575,0.0919],[0.8682,0.0339],[0.8447,0.6141],[0.9036,0.2506],[0.3834,0.2766],[0.4798,0.9316],[0.7384,0.7614],[0.9071,0.4388],[0.1787,0.698],[0.4453,0.672],[0.6415,0.9346],[0.8098,0.8432],[0.1613,0.3085],[0.2426,0.9631],[0.2916,0.8392],[0.8268,0.0729],[0.652,0.0374],[0.987,0.4568],[0.1797,0.8372],[0.4184,0.0689],[0.4094,0.8273],[0.4064,0.9011],[0.5736,0.6126],[0.4363,0.9041],[0.7019,0.7993],[0.5382,0.8782],[0.3774,0.9835],[0.5427,0.1468],[0.8917,0.8967],[0.4868,0.5716],[0.5437,0.636],[0.7873,0.1832],[0.5137,0.4658],[0.2007,0.8038],[0.673,0.332],[0.4973,0.4229],[0.6555,0.4743],[0.3395,0.4448],[0.5292,0.2551],[0.301,0.6121],[0.6101,0.1498],[0.2906,0.8352],[0.7214,0.6645],[0.3655,0.1383],[0.5741,0.7479],[0.4573,0.9995],[0.4338,0.2926],[0.658,0.3774],[0.4503,0.9616],[0.322,0.354],[0.4408,0.7529],[0.4703,0.9516],[0.6615,0.9131],[0.2791,0.9725],[0.2451,0.697],[0.8522,0.2751],[0.8637,0.7229],[0.4828,0.7344],[0.0844,0.7953],[0.345,0.7479],[0.0689,0.8472],[0.0334,0.1188],[0.7189,0.5137],[0.4593,0.9126],[0.1388,0.4174],[0.5597,0.6905],[0.5931,0.3754],[0.2831,0.5117],[0.2172,0.8537],[0.2531,0.4743],[0.683,0.4289],[0.4983,0.9026],[0.6136,0.7878],[0.6385,0.6595],[0.5652,0.3285],[0.8512,0.8387],[0.4803,0.6875],[0.5781,0.8198],[0.5102,0.5951],[0.5961,0.2471],[0.5147,0.2771],[0.7993,0.968],[0.2821,0.9116],[0.1478,0.682],[0.7179,0.1822],[0.4438,0.2831],[0.5142,0.6875],[0.6081,0.6306],[0.1018,0.2751],[0.5362,0.6041],[0.8542,0.6995],[0.2441,0.663],[0.5976,0.6545],[0.8008,0.3919],[0.979,0.5417],[0.005,0.3784],[0.3759,0.7813],[0.682,0.8263],[0.1523,0.8058],[0.9271,0.0534],[0.8492,0.9656],[0.7534,0.2262],[0.5077,0.8427],[0.1877,0.2861],[0.7973,0.0484],[0.9491,0.3535],[0.4433,0.328],[0.2222,0.8437],[0.989,0.9556],[0.6211,0.0789],[0.7329,0.338],[0.4783,0.9626],[0.668,0.5771],[0.7424,0.3779],[0.8392,0.7668],[0.6735,0.999],[0.3635,0.3679],[0.349,0.9965],[0.696,0.6151],[0.2946,0.3505],[0.3709,0.5711],[0.1777,0.3669],[0.0339,0.4648],[0.2282,0.5327],[0.5667,0.9935],[0.2356,0.2961],[0.5222,0.8567],[0.7654,0.9436],[0.1548,0.5167],[0.9685,0.1258],[0.2886,0.5247],[0.5716,0.012],[0.9226,0.2631],[0.5612,0.2052],[0.8832,0.1008],[0.4653,0.7683],[0.4963,0.7654],[0.1568,0.1193],[0.0849,0.6056],[0.3275,0.6965],[0.7963,0.4778],[0.8273,0.641],[0.1068,0.8128],[0.5247,0.5202],[0.4563,0.0664],[0.6975,0.2736],[0.028,0.3135],[0.684,0.1238],[0.015,0.9246],[0.001,0.5896],[0.0504,0.0205],[0.8927,0.7569],[0.5532,0.9576],[0.5627,0.1628],[0.3844,0.5577],[0.4488,0.0569],[0.3005,0.9161],[0.7429,0.1712],[0.2716,0.1128],[0.4348,0.5487],[0.1163,0.5642],[0.7184,0.321],[0.307,0.997],[0.6241,0.9016],[0.5706,0.6171],[0.2411,0.0674],[0.0055,0.6875],[0.9765,0.1528],[0.7229,0.6086],[0.8737,0.691],[0.0439,0.7099],[0.0205,0.3065],[0.8982,0.318],[0.0739,0.1807],[0.4378,0.9016],[0.8248,0.3879],[0.2461,0.2227],[0.6251,0.0574],[0.4034,0.5891],[0.7649,0.0599],[0.2112,0.013],[0.4179,0.7459],[0.5926,0.5786],[0.0879,0.35],[0.9241,0.2571],[0.0459,0.2751],[0.8867,0.9795],[0.7938,0.9446],[0.1148,0.644],[0.5811,0.3665],[0.1702,0.1977],[0.968,0.0389],[0.2771,0.5042],[0.7564,0.6011],[0.3784,0.3949],[0.7334,0.2461],[0.2776,0.9161],[0.1553,0.8572],[0.638,0.679],[0.7574,0.0145],[0.5202,0.335],[0.5312,0.6405],[0.0684,0.5477],[0.4773,0.4004],[0.2037,0.5182],[0.4678,0.2401],[0.3455,0.67],[0.0095,0.5841],[0.5367,0.7504],[0.1203,0.0964],[0.3924,0.6006],[0.3799,0.9446],[0.033,0.8328],[0.2366,0.2257],[0.1428,0.6086],[0.1233,0.1148],[0.8053,0.3605],[0.0434,0.7324],[0.6595,0.0719],[0.8562,0.1078],[0.2781,0.2961]],
    [[0.007,0.5846],[0.2611,0.9371],[0.5851,0.2556],[0.8293,0.4104],[0.7708,0.9281],[0.1613,0.7299],[0.4823,0.8178],[0.8682,0.7374],[0.5667,0.4813],[0.0504,0.0574],[0.5422,0.4563],[0.0429,0.3849],[0.2192,0.2801],[0.2361,0.5657],[0.7908,0.5671],[0.2806,0.8767],[0.8442,0.3904],[0.9076,0.6855],[0.4908,0.2981],[0.304,0.2976],[0.5192,0.0205],[0.8278,0.696],[0.3774,0.4983],[0.6625,0.7239],[0.66,0.8268],[0.301,0.8602],[0.0589,0.8917],[0.6705,0.9581],[0.2881,0.695],[0.0125,0.0035],[0.7449,0.4728],[0.3205,0.3669],[0.8372,0.8857],[0.018,0.0354],[0.2217,0.3914],[0.4598,0.8063],[0.1982,0.5652],[0.4423,0.306],[0.7489,0.654],[0.3954,0.5417],[0.6385,0.1892],[0.5886,0.4169],[0.8872,0.7998],[0.3625,0.5387],[0.1653,0.9531],[0.4793,0.1353],[0.4533,0.4408],[0.0509,0.6495],[0.2786,0.8457],[0.5701,0.686],[0.7244,0.4089],[0.8038,0.7738],[0.0399,0.9231],[0.3799,0.1133],[0.9171,0.672],[0.0664,0.635],[0.8487,0.0499],[0.336,0.5956],[0.358,0.9496],[0.2002,0.2207],[0.7584,0.9021],[0.7219,0.0874],[0.7464,0.5587],[0.8862,0.9166],[0.3525,0.8892],[0.9401,0.8807],[0.2746,0.6301],[0.0439,0.015],[0.8253,0.2661],[0.7853,0.9186],[0.9101,0.8667],[0.1558,0.3625],[0.4483,0.6001],[0.8897,0.4763],[0.5731,0.8837],[0.1717,0.5716],[0.7893,0.9566],[0.354,0.9705],[0.2631,0.8128],[0.8972,0.8607],[0.1837,0.2861],[0.3385,0.2032],[0.9111,0.8827],[0.5302,0.4603],[0.9256,0.8912],[0.331,0.9326],[0.661,0.3839],[0.9071,0.4533],[0.328,0.9835],[0.3844,0.8572],[0.1917,0.3949],[0.3994,0.98],[0.0944,0.5357],[0.2686,0.9551],[0.9735,0.6865],[0.7249,0.1722],[0.4868,0.8957],[0.7139,0.8422],[0.2411,0.6985],[0.9116,0.5821],[0.326,0.0334],[0.4144,0.4883],[0.2541,0.1877],[0.7564,0.3315],[0.4993,0.7144],[0.1912,0.4508],[0.8183,0.5202],[0.2941,0.6076],[0.0964,0.8352],[0.8547,0.0824],[0.0999,0.1503],[0.0974,0.2906],[0.1672,0.1198],[0.2501,0.5936],[0.8927,0.2591],[0.2292,0.2202],[0.1333,0.6355],[0.3275,0.2746],[0.9421,0.1093],[0.2571,0.8992],[0.9271,0.8412],[0.4978,0.9386],[0.8003,0.4788],[0.4988,0.0839],[0.4249,0.9895],[0.3315,0.9066],[0.7678,0.2846],[0.02,0.0899],[0.8213,0.2766],[0.8842,0.677],[0.3934,0.4648],[0.4433,0.6415],[0.1588,0.0305],[0.2951,0.2157],[0.7883,0.9511],[0.8967,0.9226],[0.1762,0.3045],[0.4963,0.7159],[0.9935,0.6201],[0.2257,0.1932],[0.4089,0.669],[0.7619,0.9056],[0.4713,0.2421],[0.5582,0.025],[0.7149,0.8053],[0.3904,0.1787],[0.662,0.2356],[0.2531,0.2391],[0.672,0.2267],[0.3115,0.682],[0.8028,0.9586],[0.8238,0.6915],[0.2896,0.8038],[0.4194,0.1663],[0.3335,0.7514],[0.4478,0.7554],[0.9161,0.4708],[0.0659,0.5402],[0.6016,0.9026],[0.1113,0.1408],[0.687,0.4638],[0.8333,0.8877],[0.4094,0.6141],[0.0849,0.316],[0.5856,0.5991],[0.657,0.2911],[0.1173,0.3674],[0.6261,0.4463],[0.6006,0.3809],[0.1283,0.0374],[0.0025,0.4958],[0.6141,0.1098],[0.7414,0.1348],[0.9206,0.1707],[0.0095,0.4588],[0.8168,0.7184],[0.4388,0.7539],[0.9096,0.3305],[0.7384,0.1628],[0.4284,0.0654],[0.0844,0.5766],[0.3704,0.3265],[0.7843,0.329],[0.8677,0.8153],[0.699,0.0784],[0.2287,0.6745],[0.0899,0.7079],[0.8912,0.0439],[0.3095,0.5157],[0.0579,0.5112],[0.1752,0.5931],[0.335,0.7274],[0.0719,0.5886],[0.67,0.9925],[0.8582,0.0459],[0.7349,0.322],[0.68,0.7753],[0.2796,0.4244],[0.1068,0.023],[0.5791,0.5052],[0.5941,0.7029],[0.4363,0.2871],[0.2436,0.4768],[0.1827,0.027],[0.5562,0.5906],[0.5761,0.1368],[0.4289,0.334],[0.693,0.7913],[0.5247,0.6311],[0.3665,0.9241],[0.8642,0.2411],[0.2426,0.6196],[0.1353,0.5127],[0.1887,0.1907],[0.5102,0.9221],[0.9915,0.0994],[0.5497,0.7923],[0.4753,0.1318],[0.641,0.993],[0.5686,0.8737],[0.6076,0.0549],[0.1003,0.1523],[0.0379,0.655],[0.0499,0.2741],[0.3769,0.5951],[0.4673,0.1702],[0.5607,0.2307],[0.5197,0.3794],[0.2282,0.6106],[0.3674,0.665],[0.8727,0.6041],[0.4998,0.0854],[0.6306,0.1982],[0.306,0.7574],[0.4513,0.7064],[0.1867,0.1757],[0.8552,0.2406],[0.5402,0.8447],[0.2561,0.7044],[0.1253,0.3934],[0.006,0.8387],[0.9216,0.661],[0.0005,0.1568],[0.5816,0.0764],[0.5162,0.8552],[0.4743,0.5142],[0.9186,0.359],[0.8013,0.9955],[0.7454,0.8198],[0.1777,0.3075],[0.9656,0.7119],[0.997,0.0394],[0.655,0.9715],[0.2866,0.1363],[0.7639,0.1767],[0.986,0.0115],[0.6665,0.343],[0.4548,0.032],[0.7813,0.2491],[0.014,0.2636],[0.8387,0.1952],[0.9231,0.5691],[0.6365,0.5432],[0.1013,0.3545],[0.3819,0.6435],[0.7029,0.66],[0.7319,0.3345],[0.1128,0.5771],[0.2042,0.0589],[0.6291,0.6116],[0.0924,0.2027],[0.7199,0.7289],[0.4393,0.674],[0.686,0.3195],[0.9965,0.9366],[0.0879,0.5197],[0.329,0.2866],[0.1892,0.4758],[0.4633,0.5627],[0.2841,0.687],[0.323,0.8382],[0.4353,0.2302],[0.6455,0.2232],[0.3689,0.9341],[0.3185,0.9201],[0.1373,0.9076],[0.308,0.8003],[0.5477,0.8942],[0.643,0.688],[0.8123,0.8208],[0.991,0.9875],[0.9016,0.0559],[0.313,0.7249],[0.4279,0.5022],[0.4608,0.5342],[0.2027,0.7918],[0.8043,0.9401],[0.7993,0.6166],[0.3899,0.4079],[0.7634,0.8392],[0.8367,0.7399],[0.8837,0.7868],[0.7723,0.0539],[0.2846,0.7833],[0.5132,0.7124],[0.969,0.1208],[0.4383,0.2676],[0.5297,0.5851],[0.8098,0.7828],[0.5861,0.1992],[0.315,0.1158],[0.8218,0.8937],[0.2911,0.5247],[0.1822,0.9316],[0.5487,0.9416],[0.7214,0.7813],[0.6495,0.6445],[0.2057,0.9131],[0.5781,0.0724],[0.316,0.974],[0.2506,0.1293],[0.3914,0.4398],[0.4558,0.348],[0.2082,0.6665],[0.8722,0.9361],[0.9301,0.4134],[0.5647,0.5552],[0.1478,0.0999],[0.2621,0.1403],[0.6086,0.2896],[0.7134,0.5222],[0.003,0.5976],[0.5372,0.1812],[0.8892,0.0494]]
  ];
  function element(parent, name, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg',name);
    for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
    parent.append(el);
    return el;
  }
  const panels = [get('.roots .torus'),get('.upper-right .torus'),get('#r1-model .torus')].map((ring,i) => {
    // Oblique projection of a torus. Start at the left edge and exit at the right.
    const turns = [1,2,6][i];
    const orbit = Array.from({length:241}, (_,j) => {
      const u = Math.PI * (1 + 3*j/240);
      const v = turns*(u-Math.PI);
      const radius = 35+11*Math.cos(v);
      return [50+radius*Math.cos(u),30+radius*.45*Math.sin(u)-10*Math.sin(v)];
    });
    const d = 'M '+orbit.map(([x,y]) => x.toFixed(2)+' '+y.toFixed(2)).join(' ');
    element(ring,'path',{d,class:'wind'});
    element(ring,'path',{d,class:'wind sweep',pathLength:100});
    const cloud = roots.querySelectorAll('.cloud')[i];
    const dots = samples[i].map(([x,y]) => [7+146*x,153-146*y]);
    const group = element(cloud,'g',{fill:'currentColor',opacity:.78});
    for (const [cx,cy] of dots) element(group,'circle',{cx,cy,r:1.9});
    const spot = element(cloud,'circle',{class:'spot',r:6});
    return {ring,orbit,spot,dots};
  });
  // Sample indices share a clock only. They do not encode an isogeny.
  let tick = 0, timer;
  function highlight() {
    for (const {spot,dots} of panels) {
      const [x,y] = dots[tick%dots.length];
      spot.setAttribute('cx',x);
      spot.setAttribute('cy',y);
    }
    tick++;
  }
  function sync() {
    clearInterval(timer);
    if (roots.classList.contains('moving') && get('#family-layer').checked && !document.hidden)
      timer = setInterval(highlight,180);
  }
  highlight();
  document.addEventListener('visibilitychange',sync);
  get('#family-layer').addEventListener('change',sync);
  function alignCycle() {
    for (const el of [point,get('.r1-dot'),get('.return-point'),get('.doubling .stage')]) {
      for (const animation of el.getAnimations()) animation.currentTime = 0;
    }
  }
  function play(enabled) {
    roots.classList.toggle('moving', enabled);
    sync();
    motion.textContent = enabled ? 'Pause animation' : 'Play animation';
  }
  play(!reduce.matches);
  motion.addEventListener('click', () => play(!roots.classList.contains('moving')));
  reduce.addEventListener('change', () => play(!reduce.matches));
  function orbitPath(panel,frame) {
    const r = panel.ring.getBoundingClientRect();
    return panel.orbit.map(([x,y]) => [(r.left-frame.left+x*r.width/100).toFixed(2),(r.top-frame.top+y*r.height/60).toFixed(2)].join(' ')).join(' ');
  }
  // Set the same milestones on paths of different lengths, even after a resize.
  function trace(el,shared,via,exit,arrival,finish) {
    const ruler = document.createElementNS('http://www.w3.org/2000/svg','path');
    const path = shared+via+exit+arrival+finish;
    ruler.setAttribute('d',path);
    const length = ruler.getTotalLength();
    let section = '';
    for (const [name,part] of Object.entries({split:shared,via,exit,arrival})) {
      section += part;
      ruler.setAttribute('d',section);
      el.style.setProperty('--'+name,100*ruler.getTotalLength()/length+'%');
    }
    el.style.offsetPath = 'path("'+path+'")';
    el.hidden = !el.style.offsetPath;
  }
  function draw() {
    const frame = svg.getBoundingClientRect();
    if (!frame.width) return;
    const box = selector => {
      const r = get(selector).getBoundingClientRect();
      return {x:r.left-frame.left+r.width/2, y:r.top-frame.top+r.height/2,
        left:r.left-frame.left, top:r.top-frame.top, bottom:r.bottom-frame.top};
    };
    const generator = box('.doubling .stage');
    const branch = box('.k1');
    const lane = box('.roots').left-5;
    get('.doubling-link').setAttribute('d','M '+generator.left+' '+generator.y+' H '+lane+' V '+(branch.top-6)+' H '+branch.x+' V '+branch.top);
    const source = box('.origin .torus');
    const tweak = box('.upper-right .torus');
    const k = box('.k-tweak b');
    const h = box('.roots .torus');
    const end = box('#r1-model .torus');
    const corpus = box('.corpus');
    const gutter = corpus.left / 2;
    const right = frame.width - gutter;
    const turn = corpus.bottom + 18;
    const sx = 2*source.x-source.left;
    const across = 'M '+sx+' '+source.y+' H '+(tweak.left-4);
    const down = 'M '+tweak.x+' '+tweak.bottom+' V '+(end.top-4);
    get('.r1-source').setAttribute('d',across+' '+down);
    get('.r1-source-tip').setAttribute('d','M '+(tweak.left-10)+' '+(source.y-5)+' l6 5 -6 5 M '+(tweak.x-5)+' '+(end.top-10)+' l5 6 5 -6');
    const rx = sx-source.x, ry = source.y-source.top;
    const shared = 'M '+source.left+' '+source.y+' A '+rx+' '+ry+' 0 0 1 '+sx+' '+source.y;
    const kStart = ' A '+rx+' '+ry+' 0 0 1 '+source.x+' '+source.bottom+' V '+k.y;
    const kExit = ' V '+k.bottom;
    const hEntry = ' L '+h.x+' '+h.top;
    trace(point,shared,kStart,kExit,hEntry,' L '+orbitPath(panels[0],frame));
    const rStart = ' H '+tweak.left;
    const rExit = ' L '+orbitPath(panels[1],frame)+' Q '+(2*tweak.x-tweak.left)+' '+tweak.bottom+' '+tweak.x+' '+tweak.bottom;
    trace(get('.r1-dot'),shared,rStart,rExit,' V '+end.top,' L '+orbitPath(panels[2],frame));
    const from = [
      'M '+source.left+' '+source.y+' H '+gutter+' V '+turn,
      'M '+corpus.x+' '+corpus.bottom+' V '+turn,
      'M '+(2*tweak.x-tweak.left)+' '+tweak.y+' H '+right+' V '+turn
    ];
    get('.sum').querySelectorAll('.term').forEach((input,i) => {
      const target = box('#'+input.id);
      paths[i].setAttribute('stroke',getComputedStyle(input).borderTopColor);
      paths[i].setAttribute('d',from[i]+' H '+target.x+' V '+target.top);
    });
  }
  const observer = new ResizeObserver(draw);
  [map, svg, get('.roots'), get('.corpus'), get('.sum'), get('.origin'), get('.k-tweak'), get('.upper-right'), get('.doubling .stage'), get('#k1-half-point')].forEach(el => observer.observe(el));
  get('#family-layer').addEventListener('change',() => { draw(); alignCycle(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',draw);
  document.fonts.ready.then(draw);
  draw();
  alignCycle();
})();
</script>
</figure>

### How H relates to G

**S′ (H) → G = H × 2** is one step. On each k1 curve, S′ labels that curve’s H. Adding H to itself gives the published generator G. Read the same arrow backwards and the published G determines a unique H because the group has odd order. The 19 shared bytes occur in the [x-coordinates of those four half-points](/blog/undisclosed-generation-procedure-sec-2-prime-koblitz-curves/#the-shared-generator-seed).

Whether the designers started with H and doubled it to obtain G remains an open historical question. The 2 on the solid arrow denotes ordinary point doubling. The dashed 2 between S and S′ is the proposed shared tweak. That identity holds regardless of how H was chosen.

### What does reversing the tweak mean?

The upper branch reads **S + tweak → S″**. Read the lower arrow from right to left, **S″ − tweak → S**. In this conjecture, undoing the same change would return the original value. The plus and minus signs stand for applying and undoing a proposed operation. They do not specify arithmetic on the published curve parameters.

The operation is unknown. Returning to S is an assumption of the model. The diagram does not demonstrate that the public r1 parameters reveal S or that a private key can be recovered.

Compare the dashed **S → unknown r1 tweak → S″** sequence above with the [three tori in the isogeny chain](/research/interactives/shapes-of-secp256k1/#chain). Each torus represents a curve. Each arrow represents a map between curves. An [isogeny](https://math.mit.edu/classes/18.783/2021/LectureNotes5.pdf) is a nonconstant algebraic map that preserves the group law.

The upper-left torus represents S, the hypothetical source. Both points start together on S. The teal point passes through 2 on its way to S′ (H). The purple point crosses to the unknown tweak at upper right and then descends to S″. The lower panel shows the proposed return to S in the same animation. The four shapes are a visual analogy. The diagram identifies neither a specific intermediate curve nor an isogeny connecting the two families.

### What disappears in the scatter?

Follow the line across a torus, then look at the dots below it. The line makes it easy to see which position comes next. The scatter plot shows coordinates and leaves out the connecting path. **The picture loses the visible sequence. The curve keeps its group law.**

The [isogeny chain](/research/interactives/shapes-of-secp256k1/#chain) supplies the three samples. Each example has 2,004 points over the field of 2,003 elements, including the point at infinity. Each panel plots 334 sampled coordinates. The moving highlights follow the sample lists. Their timing alone tells us nothing about which points correspond across curves.

A short orbit can also understate the size of a group. The **order of a point** counts the steps in its own cycle. The **order of the curve** counts all the points over the chosen field. A cycle can cover only part of that group. Neither the number of dots drawn nor the winding frequency measures the full order.

### Four factors of one group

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

Here 2 is a prime factor. It divides the group order, so the outer ring represents 2². The other rings represent 3, 7 and 109². Their product gives the full count. By contrast, the four SEC 2 prime-field Koblitz groups have odd order. Each point has exactly one half, and there is no ring for a factor of 2. The four rings and four tori therefore have no one-to-one correspondence.

### Where the Sony analogy breaks down

The [PlayStation 3 signing failure](https://www.schneier.com/blog/archives/2011/01/sony_ps3_securi.html/) raises a question about the [paths in the table](#signing-comparison). Which value did the signer repeat?

I call **H → × 2 → G** the shared intermediate construction. On a given k1 curve, everyone starts with the same published point G. Since the group has odd order, I can work backwards to its unique half H. That gives me a way to describe G. It leaves open whether the designers actually started with H. A signer can use G without ever computing H.

For each signature, [ECDSA](https://www.rfc-editor.org/rfc/rfc6979.html#section-2.4) uses a secret scalar k to form the ephemeral point **R = kG**. In the table, **P = G** is the public base point. The signer’s public key is **Q = dP**. The x-coordinate of R determines r. The signer combines the message hash, the private key, r and the nonce to compute s. The signature **(r, s)** is a pair of integers. Consider two different messages signed with one private key. Both signatures use G. Sony’s implementation also repeated k, so the same R appeared in both signing operations. That reuse exposed the signing key.

The distinction is easiest to see by substituting **G = 2H**. Writing **R = kG = (2k)H** describes a single signing operation in two ways. It gives no second signature and no evidence that another message used either k or 2k as its nonce. The 19 shared bytes in x(H) tell us about public parameters. A claim about nonce reuse needs evidence from the signing operations themselves.

### One multiplication further with ECDHE

My question is whether a designer could deliberately choose related points that weaken security. To assess that idea, I first need to separate relationships that follow from the group arithmetic from evidence of a design choice. For every generator G in an odd prime-order group, there is a unique H with **2H = G**. Publishing **Q = dG** also gives us the description **Q = (2d)H**. Both expressions identify the same public point. The private scalar d remains unknown.

Follow [Alice’s row](#ecdhe-path) one step further. Alice chooses a fresh secret a and sends **A = aG**. Bob chooses an independent fresh secret b and sends **B = bG**. Bob computes **bA** and Alice computes **aB**. Both arrive at **Z = (ab)G** without sending Z. In [TLS 1.3 with P-256](https://www.rfc-editor.org/rfc/rfc8446.html#section-7.4.2), the x-coordinate of that point supplies the shared secret for key derivation.

The equality here holds between two participants in one exchange. Sony repeated a secret across different messages. Neither the public half-point nor agreement on Z establishes a comparable loss of security.

### What would carry over from H to a signature?

Suppose two people sign different messages on the same curve, each with their own key and a fresh nonce. They still use the same G. That’s the reuse I’m interested in. It happens even if the signers never see H or know how the designers chose G.

**My conjecture is that the designers chose H for a mathematical property that survives doubling and leaves a recognizable relationship across signatures made with G.** By “translate,” I mean that the same relationship would still be visible when the signer, message and nonce all change.

By “projectable,” I mean the possibility of recognizing the same underlying relationship in signatures made with different nonces. Sony’s case involved a repeated nonce. My conjecture asks whether a pattern could persist even when the nonces differ.

There’s a gap between sharing a generator and sharing a recognizable pattern. Every G in an odd-order subgroup has a unique H in that subgroup with 2H = G. And the 19 bytes I can read from x(H) don’t have to appear in the [signature components](https://www.rfc-editor.org/rfc/rfc6979.html#section-2.4). I haven’t identified a property that makes that transition.

**Would a pattern on secp256k1 carry over to secp160k1, secp192k1 and secp224k1?** That’s what I mean by translation across the k1 fields. My conjecture is that the adjustment for each field would preserve the proposed relationship. The shared bytes in the half-points alone don’t show that any such relationship holds across signatures.

A shared source would not by itself establish a shared signature pattern across the two branches.

### Bitcoin’s signature corpus

Where does Bitcoin enter the conjecture? Consider what a transaction leaves behind. In a [pay-to-public-key-hash spend](https://developer.bitcoin.org/devguide/transactions.html#p2pkh-script-validation), the spender publishes a signature and a public key. The collection I have in mind is the **public record of signatures and exposed public keys on secp256k1**. Mining hashes play no part in this question.

Even if the same pattern appeared across all four k1 fields, that would leave open whether the public signature record could serve as a lookup table. I haven’t demonstrated that it can.

**Could someone who knew both S and the S → S″ tweak use the Bitcoin signature corpus to recover private keys from public keys on each NIST P-curve?** Even a pattern visible on both families would leave one more question. Does it reveal anything about a signer’s private key?

I have no evidence that the corpus provides such an advantage. Even a design record confirming that both families used the same polynomial would leave the key-recovery conjecture unproven.

## Why I keep publishing

I love this country. If the NIST curves were deliberately designed to give the United States the capability I’ve described, its lawful use to protect our national security wouldn’t trouble me. What would trouble me deeply is anyone turning that power against a person to harass them.

I keep publishing because of what I’ve experienced as harassment and the questions that keep coming up as I document it. I haven’t established that this capability exists or that it played a role in those experiences. I want people to be able to examine the record, challenge my conclusions, and point out what I’ve missed.

For me, asking how my government uses its power is part of being an American. The people who defend this country deserve our respect, and the people they serve deserve answers.
