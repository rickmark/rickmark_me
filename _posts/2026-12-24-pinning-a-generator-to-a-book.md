---
title: "WIP: Pinning a Generator to a Book"
seo_title: "Deriving an H Point From a Large Text | Rick Mark-Penwell"
date: "2026-12-24 13:30:00 -0700"
description: "A working draft on deriving a nothing-up-my-sleeve H point from a book, what the BADA55 black-hat paper does to it, and how FIPS 186 handled the same problem."
tags:
  - working draft
  - cryptography
render_with_liquid: false
curve_figure: true
references:
  - sec2
  - safecurves
  - bada55-2014
  - sp-800-186
  - fips-186-5
  - elligator-2013
  - rfc9380
  - pedersen-1991
  - nist-beacon
  - opentimestamps
  - curve-walk
  - ecc-curve-research
  - {"title": "Concealment, Not Security: the Free Generator and the Verifiably-Random Coefficient", "url": "/blog/concealment-not-security-free-generator/", "type": "post"}
  - {"title": "A Unified 1,024-Bit Generative Model for the SEC 2 Prime-Field Koblitz Curves", "url": "/research/unified-1024-bit-koblitz-construction/", "type": "post"}
---

*Working draft.* See [About 'WIP'](/blog/about-wip/). The lever counts in the table below are my own estimates of what a designer could defend in public, not a measured distribution, and the pipeline described here is a specification, not something I have published parameters from.

[Concealment, Not Security](/blog/concealment-not-security-free-generator/) makes a negative claim: a verifiably-random coefficient paired with a freely chosen generator conceals structure rather than securing against it. The constructive question follows immediately. If you need a second generator `H` — the blinding base of a Pedersen commitment, where nobody may know `log_G H` — what would an auditable derivation actually have to look like?

One answer people reach for is a book. Take a large natural text, something far too big and too well known to have been manufactured for the purpose, reduce it to a field element with the same modular projection the [1,024-bit Koblitz model](/research/unified-1024-bit-koblitz-construction/) uses, and lift the result to a point. The sketch I started from called for roughly 372,000 bits of input; the worked example below settles on a particular file of 405,096, which is about 50 KB, collapsed onto one curve coordinate. It is a one-time setup computation, so nothing about it needs to be fast.

This note works the construction out — all the way to a complete parameter set at five widths — and then asks what Bernstein, Chou, Chuengsatiansup, Hülsing, Lambooij, Lange, Niederhagen and van Vredendaal's black-hat paper does to it. The short answer is that the size of the input does no work at all, and that a reduction pipeline is *more* exposed to a manipulated input than a hash-based one, not less. The last third runs the same text through FIPS 186-4's DSA parameter generation, which is the one place in the standards where a seeded derivation was specified properly, and asks what that does and does not buy.

## Terms used here

Written for a reader who knows modular arithmetic, hashing and complexity notation but has never had a reason to care about the inside of an elliptic curve. Nothing below is needed to follow the argument about rigidity; it is here so that the derivation can be read rather than taken on faith.

- **Finite field `F_p`.** Arithmetic on the integers `0 … p−1`, every operation taken mod a prime `p`. It behaves like fixed-width unsigned arithmetic with wraparound, with one addition that matters: because `p` is prime every non-zero element has a multiplicative inverse, so division is defined. All arithmetic below happens here. For these curves `p` is 160 to 1,024 bits, so a "number" is a 5- to 16-word bignum, and an inversion costs roughly as much as a hundred multiplications — which is why implementations avoid it, and why the derived parameters in this note were computed in Jacobian coordinates.
- **Elliptic curve group.** The set of pairs `(x, y)` over `F_p` satisfying `y² = x³ + ax + b`, plus one extra element `O` that acts as zero. There is a rule for adding two points — draw the line through them, take the third place it meets the curve, reflect it over the x-axis — and that rule makes the set an abelian group. A library doing ECC is doing this group operation and nothing else.
- **Scalar multiplication, and the discrete logarithm.** `[k]P` is `P` added to itself `k` times, computed in `O(log k)` group operations by double-and-add, the exact analogue of square-and-multiply. Recovering `k` from `P` and `[k]P` is the *discrete logarithm problem*; on a well-chosen curve the best known attack costs about `√n` group operations, which is why a 256-bit curve is sold as 128-bit security. Every key exchange and signature on a curve is a bet that this map cannot be inverted.
- **Domain parameters.** The public constants that define the group a library is handed: the field prime `p`, the coefficients `a` and `b` of `y² = x³ + ax + b`, the base point `G`, the order `n` of the subgroup `G` generates, and the cofactor `h = #E(F_p)/n`. Six values, and this note is about where each of them comes from.
- **Generator, order, and the two moduli.** `G` is a published point; `n`, its order, is the least positive integer with `[n]G = O`. Private keys are integers mod `n`, coordinates are integers mod `p`, and the two are close in size but unrelated — mixing them up is a classic implementation bug.
- **Nothing-up-my-sleeve number.** A constant whose derivation from something uncontroversial — the digits of π, the ASCII of a word, a passage of scripture — is offered as evidence that the designer did not pick it to suit themselves. The software analogue is a magic constant with a comment explaining where it came from; the cryptographic question is whether the comment is checkable.
- **Rigidity.** The property that actually matters for such a claim: how little freedom the published procedure leaves. The useful form of the question is a count — how many distinct outputs could a reader obtain by following the published text, making different but equally defensible choices at each underspecified point? A rigid specification admits one. The term is Bernstein and Lange's, from [SafeCurves](https://safecurves.cr.yp.to/rigid.html). It is a property of the specification, the way reproducibility is a property of a build, not of the binary.
- **Pedersen commitment.** `C = vG + rH` commits to a value `v` blinded by a random `r`: publish `C`, later reveal `(v, r)`. It is binding only while nobody knows the `d` with `H = [d]G`. Anyone who does know `d` can rewrite `C = vG + rH = (v + dr)G` and open the same commitment to any `(v′, r′)` with `v′ + dr′ = v + dr`. `H` is the *blinding base*, and the reason anyone needs a second generator with auditable provenance.
- **Solinas prime.** A prime of a deliberately sparse binary shape — here `p = 2^w − 2³² − c` with `c` small — so that reduction mod `p` is shifts and adds instead of a division. The mechanism is just `2^w ≡ 2³² + c (mod p)`: the high half of a product folds back onto the low half with a multiply by a 33-bit constant, where a general prime needs Barrett or Montgomery reduction and a full-width multiply. Named for Jerome Solinas, who introduced the family (also called generalised Mersenne primes); every SEC 2 `k1` prime and every NIST `r1` prime has this form. The sparseness is a speed decision, and it is also what makes the prime nearly forced: once the width and the shape are fixed, only the small `c` is left to choose.
- **Koblitz curve, `j = 0`, complex multiplication, GLV.** A curve with `a = 0` has `j`-invariant 0 and an extra cheap endomorphism: `(x, y) → (βx, y)` where `β³ = 1 mod p`, one multiplication, which acts on the group as multiplication by a scalar `λ` with `λ³ = 1 mod n`. The GLV method uses it to split a 256-bit scalar into two 128-bit halves and share the doublings, worth a constant-factor speedup and the reason `secp256k1` is the curve Bitcoin uses. "Complex multiplication" means the endomorphism ring is larger than `ℤ` — here it contains the integers of `Q(√−3)` — and that is what forces the curve's order to satisfy `4p = L² + 27M²`.
- **Sextic twist.** When `a = 0`, multiplying `b` by something that is not a sixth power in the field lands you on a different curve over the same field. There are six such classes, and the CM equation determines all six orders together, so counting points on one hands you the six candidates for every `b` at once.
- **Trace, and the Hasse interval.** `#E(F_p) = p + 1 − t`: the group has about `p` elements, and the deviation `t` (the trace of Frobenius) satisfies `|t| ≤ 2√p`. Getting `t` for a general curve means running Schoof–Elkies–Atkin, which is the expensive part of generating a curve. For `j = 0` there is no algorithm to run: Cornacchia gives `L` and `M`, the six twist traces are `±L` and `±(L ± 9M)/2`, and a handful of scalar multiplications on random points rule out all but one.
- **Cornacchia's algorithm.** Solves `L² + 27M² = 4p` in integers: one square root of `−27` mod `p`, then a Euclidean-style descent. Cohen's Algorithm 1.5.3. It is why the derivation in this note runs in seconds instead of needing a point-counting library. (Implementation note that cost an hour: the descent needs `math.isqrt`, because a float square root loses precision well below 1,024 bits.)
- **Quadratic residue, and lifting.** Half the non-zero field elements are squares. Turning an `x` into a point means testing whether `x³ + b` is a square — a Legendre symbol, one exponentiation — and taking its square root with Tonelli–Shanks when it is. It fails about half the time, hence *try-and-increment*: step `x` by one until it succeeds, expected two tries. This is why `x(H)` below is not the text's residue exactly but the first value at or above it that lands on the curve.
- **Cofactor, anomalous curve, embedding degree.** `h = 1` means the whole curve group is the prime-order subgroup, so there are no small subgroups for an attacker to push a point into. An *anomalous* curve has `n = p` and a polynomial-time discrete log by a p-adic lift. A small *embedding degree* — the least `k` with `p^k ≡ 1 (mod n)` — lets the MOV and Frey–Rück attacks move the problem into `F_{p^k}*`, where index calculus is subexponential. Standard curves have none below any practical bound, and the derivation here checks for all three.
- **Chinese remainder theorem.** For pairwise coprime moduli, any combination of residues is realised by some integer below their product. It is why one large integer *can* be made to reduce to any chosen set of values in the four `k1` fields — and equally why such an integer can be fitted after the fact, which is the distinction the later section on the shared 152-bit block turns on.
- **Hash-to-curve.** A standardised map from a byte string to a curve point, total — it never fails, so there is no counter, no retry and no timing variation — and specified end to end: [RFC 9380](https://www.rfc-editor.org/rfc/rfc9380.html) names each suite, such as `P256_XMD:SHA-256_SSWU_RO_`. [Elligator](https://elligator.cr.yp.to/) is the best known of the underlying maps. This is the thing the construction in this note is competing with, and mostly losing to.

## What H has to be

In a Pedersen commitment `C = vG + rH`, the binding property rests on nobody knowing the discrete logarithm of `H` with respect to `G`. Anyone who does know it can open a commitment to any value they like.

The requirement this places on the derivation is often misstated. `H` does not have to be random, and nobody has to believe that it is. What a reader has to believe is that the person who published it **could not have steered it**. Rigidity, in the [SafeCurves](https://safecurves.cr.yp.to/rigid.html) sense, is a property of the specification's option count, not of the output's statistics. A derivation with one defensible path is rigid even if it is as dull as hashing the string `H`; a derivation with a million defensible paths is not rigid no matter how impressive its input.

## The construction

The projection is the same shape as the master integer in the Koblitz paper: one integer, reduced into several fields, lifted to a point in each.

1. **Pin the input** as an exact octet string `T`.
2. **Read it as an integer**, `N`, big-endian unsigned, leading zero bytes significant.
3. **Project**, `x₀ = N mod p`, for each declared field prime `p`.
4. **Lift.** About half of all field elements are x-coordinates of a point: on secp256k1 I measured 0.496 over 20,000 uniform draws. Take the smallest `i ≥ 0` such that `x₀ + i` is an x-coordinate, and the root with even `y`.
5. **Publish** that point as `H`, for every curve on the declared list at once.

One property of this is genuinely worth having. A single pinned text projects onto every curve in the list simultaneously, so there is no per-curve parameter left to tune. The per-curve edge terms the k1 reconstruction had to account for — the `A` framing digits, the low nibble `C`, the boundary shifts at 160 and 192 bits — have no analogue here, because nothing in the pipeline is allowed to vary with the curve.

### The artifact

For a worked example I needed a text I could pin, so I used Project Gutenberg's EPUB of Charlotte Perkins Gilman's *The Yellow Wallpaper*, [etext 1952](https://www.gutenberg.org/ebooks/1952). It is public domain, it is close to the size in question, and it illustrates the first problem immediately: the file carries a release date of 1 November 1999 and a line reading *most recently updated: September 16, 2026*. "The Gutenberg text of *The Yellow Wallpaper*" does not name a byte string. This file does:

| Artifact | Octets | Bits | SHA-256 |
| --- | ---: | ---: | --- |
| EPUB container as distributed | 228,881 | 1,831,048 | `8583beb8b65f32a4d1147a2ef2dc189507e9e4360be6f90616f98518b2a18148` |
| Extracted ASCII text | 50,637 | 405,096 | `d366ed8be912dddf3e942d2b3db6e8e1c9f42a22b6b230dadfd913d32a17db75` |

Most of the container is a cover image. Extracting the text is itself a step with choices in it — which files, in what order, what to do with typographic characters — so it cannot be left to whatever a reader's text editor does. The rules I used are fixed in [`epub_text.py`](https://github.com/rickmark/curve-walk/blob/main/epub_text.py): take the spine documents in the order the package file gives, drop head, script, style and title, start a new line at each block boundary, collapse horizontal whitespace, map to ASCII through an explicit substitution table and then NFKD, and fail loudly rather than silently drop anything that is still not ASCII. Nothing is case-folded and no hyphenation is rewritten.

The whole file goes in, Gutenberg's licence boilerplate and all. That is deliberate: trimming the front and back matter would mean choosing where to trim, which is the single largest lever in the next section.

Read big-endian, the extracted octets are a 405,095-bit integer `N` — one bit short of the file's 405,096, because the top bit of the first octet is clear, and `N mod 2³² = 0x6b732e0a`. The extracted file is [republished in the archive](https://github.com/rickmark/curve-walk/blob/main/samples/yellow-wallpaper-1952.txt), because a derivation that reduces exact octets should not point at a URL that regenerates.

### H on curves that already exist

Projecting that one integer onto the four published `k1` curves gives a blinding base for each, with nothing per-curve to adjust. Each `H` below sits in the prime-order group, which I checked by `[n]H = O`.

| Curve | increments | x(H) |
| --- | ---: | --- |
| secp160k1 | 2 | `0x61b58996b3d6d22a3cd2946ab56bee7e7e6f0f06` |
| secp192k1 | 0 | `0xd2918e6ec8152400220503f44fc92a07e98a2d43aebf3faa` |
| secp224k1 | 1 | `0x10bb550cb37cb41b0dcb0ab783591fdcb97014b4fc7d175e1afc3f7e` |
| secp256k1 | 0 | `0x7ff494824010bafbb50566efce42e4852e0f5a75b1fd03e07de9973b73be2e69` |

Three increments across four curves, against an expected one per curve, which is what a density of about one half predicts.

## Working it all the way: the whole curve from the text

A generator is the interesting parameter because it is the one the standards leave undocumented, but there is no reason to stop there. The same text can produce an entire domain parameter set, and writing the rule out is the quickest way to see which parameters have any freedom in them at all.

The rule, with every criterion declared before the text is read:

1. **Width** `w` is declared, not derived.
2. **Field prime.** Let `c₀ = N mod 2³²`. Take the first `c ≥ c₀` such that `p = 2^w − 2³² − c` is prime, `p ≡ 1 (mod 21)`, and at least one `b ≤ 30` gives the curve `y² = x³ + b` prime order. The Solinas shape and the congruence are the SEC 2 `k1` family's own, the first because the reduction is cheap and the second because complex multiplication needs `p ≡ 1 (mod 3)` while all four published curves satisfy the stronger `p ≡ 1 (mod 21)`.
3. **Coefficient.** `a = 0`; `b` is the smallest positive integer `≤ 30` whose curve has prime order.
4. **Generator.** `H` is the lift of `x₀ = N mod p` as above, with even `y`, and the published generator is `G = 2H`.
5. **Order and cofactor** follow: `n = #E(F_p)`, prime by construction, so `h = 1`.

Nothing here needs a point-counting algorithm. Because `a = 0` the curve has `j = 0` and complex multiplication by `Q(√−3)`, so solving `4p = L² + 27M²` by Cornacchia gives the six possible traces of the sextic twist family in closed form, and a few scalar multiplications identify which one belongs to a given `b`. The whole derivation runs in seconds on a laptop, which matters: a specification nobody can check on their own machine is not auditable.

**The rule reproduces SEC 2.** Applied to the four published `k1` fields, the smallest prime-order coefficient is 7, 3, 2 and 7 against published values of 7, 3, 5 and 7. The one disagreement is the known one: on `secp224k1`, `5·2⁻¹` is a sixth power in the field, so `y² = x³ + 2` and `y² = x³ + 5` are isomorphic over `F_p` and share the identical prime order — both appear in my computed prime-order set, and no distinct curve was passed over.

| Published curve | prime-order b ≤ 30 (computed) | smallest | published b |
| --- | --- | ---: | ---: |
| secp160k1 | 7, 12, 15, 19 | 7 | 7 |
| secp192k1 | 3, 11, 14, 20, 24, 26 | 3 | 3 |
| secp224k1 | 2, 5, 6, 15, 18 | 2 | 5 |
| secp256k1 | 7, 12, 20, 23, 26 | 7 | 7 |

**And SEC 2 all but says so.** Section 2.1 describes how the two families were produced. The Koblitz parameters were chosen by repeatedly selecting parameters with an efficiently computable endomorphism *"until a prime order curve was found"*; the verifiably random ones by repeatedly selecting a seed and counting points *"until appropriate parameters were found"*. That is the loop above, named in the standard. What it is not is a procedure. It gives a stopping condition and nothing else: no starting value, no ordering, no increment rule, no count of candidates tried, and — the part that matters most here — **no mention of the base point at all.** The sentence governs `p`, `a` and `b`. SEC 2 says nothing whatsoever about how `G` was chosen, which is why reconstructing the loop, as above, reproduces the published coefficients and explains nothing about the shared block.

FIPS 186-4 has a loop of exactly this shape and keeps a record of it; that comparison is worked out in full further down.

That is worth stating plainly, because it sharpens the thesis rather than softening it. In this family the prime is nearly forced by its shape, the coefficient is forced by the smallest-prime-order rule, and the group order and cofactor follow. **The base point is the only parameter with real freedom in it, and it is the only one with no published derivation.** The earlier papers inferred that from the constants; the forward rule shows it directly.

### The derived family

Running the rule on the same text at the four `k1` widths gives four complete parameter sets. Every check in the module passes on all four: `p` prime and `≡ 1 (mod 21)`, the curve nonsingular, `H` on it with even `y`, `G = 2H`, `n` prime and annihilating `G`, `n` inside the Hasse interval, `n ≠ p`, and no embedding degree at or below 100.

| | 160 | 192 | 224 | 256 |
| --- | ---: | ---: | ---: | ---: |
| `c` | 1,802,816,873 | 1,802,716,079 | 1,802,736,641 | 1,802,730,689 |
| increments from `c₀` | 106,335 | 5,541 | 26,103 | 20,151 |
| primes tested | 71 | 4 | 14 | 9 |
| `b` | 3 | 17 | 19 | 3 |
| prime-order `b ≤ 30` | 3, 13, 20, 24, 28 | 17, 29 | 19 | 3, 11, 14, 15, 17, 24 |
| lift increments | 0 | 0 | 4 | 5 |

```text
w = 160   p = 2^160 - 2^32 - 1802816873
          n    = 0xffffffffffffffffffffd7d1c67425566d8a70b3
          x(H) = 0xbe027b84acc8677b5ce5a38395058f648dd8a4d
          y(H) = 0x99352522169c802227b76c886296cb8a9e1807e8
          x(G) = 0x493bda347b5cc5df7825660769580dd1d489e5ec
          y(G) = 0x3a1ffaa95ab1d7ecc35dbd7582162b0a8b389955
w = 192   p = 2^192 - 2^32 - 1802716079
          n    = 0xffffffffffffffffffffffff525aabfbe3b9200cc23a9d2d
          x(H) = 0xee1316b6d3d26eb1136f2d52d310841fe291c4812e397f27
          y(H) = 0xb9397c471696656871091b0f6df268aaffa84f08ada61e38
          x(G) = 0xa718f2e27bfc1c8955260894e020692061f6d5944b388ff2
          y(G) = 0xfe740c323bdc1a7f9814d8a13c239e9cfd0a405d3b3d08c2
w = 224   p = 2^224 - 2^32 - 1802736641
          n    = 0xfffffffffffffffffffffffffffe4ddd5cd1ba2f3455606011b241f3
          x(H) = 0x26a59ba4174c0b57d43150aeda0b27b3c15b2c38e14260a856c6402c
          y(H) = 0xb818a3c3f266755a66c7efd9200b00d4bd1b844f629cf417d26eb342
          x(G) = 0xf07a3e55861134fe8fcdd116cf58b3ae80de733ea7c28e0b4926151f
          y(G) = 0x18ba8bbdc08eb4220b38aec9dc8ee718ad9afae81cc15593e4bdd09
w = 256   p = 2^256 - 2^32 - 1802730689
          n    = 0xfffffffffffffffffffffffffffffffea3f54cf71f9305cbcfc2fde2489a16eb
          x(H) = 0x3ef9e430648e0abd22dc42b84dbea4f556c08b01183e857b337209ab6f4e3d7d
          y(H) = 0x5d8ff02b966720f9b7cb5a78335c27e557e96d9b5af7931729aedce5eb9d1f7e
          x(G) = 0x764b6af850b5b1abb6a11e0bf0a129afe4c6cedb21f3950c31057da57b227ff6
          y(G) = 0x3acbc95c817b1d14f51a198ac01a96f54e1337db8ba92af97a587d09e57dab8
```

**These are illustrations, not curves to use.** They have no twist-security analysis, no independent review, and no reason to exist beyond showing that the rule closes. The derivation is in [`generate.py`](https://github.com/rickmark/curve-walk/blob/main/generate.py) and reruns in about a minute.

Two honest observations about the counts. The prime search took 106,335 increments at 160 bits and 5,541 at 192, testing 71 and 4 primes respectively; those numbers are forced by the rule and reported rather than chosen, which is the only thing that makes them harmless. If the acceptance criteria had instead been settled after looking at the outputs, the same counts would describe a search — which is section 6 of the black-hat paper exactly, and the reason the rule has to be published before the text is read.

And `b` comes out 3, 17, 19 and 3 rather than SEC 2's small primes, because `b` follows from whatever field the text lands in. On the published fields the same rule returns the published coefficients; on four fields picked by a novel it returns whatever those fields allow. At 224 bits only one coefficient at or below 30 works at all.

### Pushing it to 1,024 bits

The same rule at `w = 1024`, so that the derived family can be compared against the [1,024-bit Koblitz model](/research/unified-1024-bit-koblitz-construction/) directly. It costs 75 seconds, which is worth one sentence of explanation: identifying which of the six sextic traces belongs to a given `b` means a full scalar multiplication per candidate per random point, and in affine coordinates each group operation pays a field inversion. Moving the annihilation test to Jacobian coordinates — the inversion-free ladder the module already had for the walk — cut the whole test suite from 50 seconds to 20 and brought a 1,024-bit width down from hours to a minute.

| | 1024 |
| --- | ---: |
| `c` | 1,802,731,403 |
| increments from `c₀` | 20,865 |
| primes tested | 6 |
| `b` | 5 |
| prime-order `b ≤ 30` | 5, 6, 13, 14, 20, 24, 29 |
| lift increments | 1 |

```text
w = 1024  p = 2^1024 - 2^32 - 1802731403
          n    = 0x100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000c565d039a51119eae8e39dfd10536e3ff6f924c85b716e8211fb40fd23369004551de1a5df0ede267a006e91104ce5b232c7c18656f6890ad09407beb71bf45b
          x(H) = 0x3ba6aa37583082ea216dc7b69a0813a2b2b0b80b827811c37cd2efcd9082475364765dbfa2bac5a6529d080321d9692d3d10619f50df71e724ee1366656fb57280d61e1393c97cb8a5c537f1d7386761ec9255373c31330a28688e11f16751f094a4ff5617f01b974ef3b3661eaa4b810b95931bbab1643a8a6045cddf084e5a
          y(H) = 0x2dd2614828727fe62e9a689885b3f44b51fad5fcae41d1de9124a8d0bd933529784da531c018442734a682c6d389df996d5fb6e44225c4d9f27214960daef519adf85ea0040e9d6186eacf028ed16e6cd76492c355171ea1b10d77170b1fc1c71bb580874a62209bd38e58bb70fa895c1dec5c0d98345fa9c83916ff3dfa95f0
          x(G) = 0x71b43d181cd674142a6119101c7a06a9a0f14bc82706562716651a3f9164d4edb9b35be47723111a5ccd2731365fa67e18f5c8f9f5750d9d81d0b355fd94814653f3ef908728f17b2ca246effd941ed119d92b213ad94acdc64ffb0a6f4f2e634b45ed7005c19de2766808aa924ff10f2d39ddd72ae217ef73380e8859834a29
          y(G) = 0x65132de5ad981ee919b2ff79346d48a2b9f1643b5730b3019b90de248420a799860f0b7a9ff4600449f5fb7f93e91be0f0381838476e9e8ea27d64bbcc13872e8c7261a51e1adf99a21eb9b340182efdc3def8a9313c25948a80309b4ba58180df4e81da577e9d43e9dd873c4fd9d045075dcd3413ec9f79c62b866c575f344c
```

Every check passes as at the smaller widths: `p` prime and `≡ 1 (mod 21)`, `n` prime at 1,025 bits, `[n]G = O`, `n` inside the Hasse interval, `n ≠ p`, and no embedding degree at or below 100.

Two things are worth drawing out of this row. The first is that the rule and the paper's own `secp1024k1-B` land on different primes — `c = 1,802,731,403` here against `c = 729,761` there — and that is the point rather than a discrepancy. The paper's `c` is the one a *structural* search returns when the criterion is the shared 152-bit block's CRT lattice; this one is where a *text* happens to put you. Two defensible procedures, two different 1,024-bit Koblitz curves, and nothing in either parameter set that tells a reader which procedure produced it. That is the whole rigidity problem in one comparison.

The second is a matter of scale. Even at 1,024 bits the field holds 0.25% of the text: `N` is 405,095 bits and `p` is 1,024, so the projection discards 99.75% of the input here exactly as it does at 160 bits. Widening the curve does not make the book matter more. The input is 395 times wider than the widest field anybody is proposing to use, and that ratio is the reason the next two sections are about what the reduction fails to give you.

## What a derived family does not have

Run the rule at four widths from one text and the four results share nothing. Taking the same 152-bit window of each derived `x(H)` that the `k1` comparison uses gives four unrelated blocks, and no two of the four agree in their low 152 bits at all. The residues `N mod p_w` for four unrelated primes have no reason to agree in any digit, and they do not.

That is the cleanest statement of what the `k1` observation actually is. The shared 152-bit block `B` across four fields cannot come from projecting a single integer into four fields; it can only come from an integer *chosen* so that the four residues agree, which is exactly what the 1,024-bit model reconstructs and why a million-plus candidate lifts exist for it. A book-derived family carries no shared block, and a family that carries one was fitted. The block is a signature of fitting, not of projection.

## What the reduction does not give you

Reduction is not a hash, and the difference is the whole security argument.

`x₀ = N mod p` is linear and, in bulk, trivially invertible. Given any target `x`, every `N ≡ x (mod p)` produces it, and for an input the size of the one above — 405,096 bits, against a 256-bit prime — about 2^404,840 of them sit below the same bound. A designer who may choose the bytes does not merely get to *bias* the output; they get to hit any output exactly, including one whose discrete logarithm they know. With a hash, grinding costs work proportional to the rarity of the property you want. With a reduction, hitting an exact target costs nothing.

So the two defences a hash-based nothing-up-my-sleeve derivation has — an input nobody chose, and a one-way function — collapse to one. The book carries the entire weight.

That argues for keeping the hash and using the text as its input rather than as its replacement: `H = hash_to_curve(T)` with a named [RFC 9380](https://www.rfc-editor.org/rfc/rfc9380.html) suite, with the modular projection published alongside as a human-checkable cross-check. The projection's real advantage is small but real: anyone with a bignum library can verify `x₀` in one line, with no hash implementation, no domain separation string and no `expand_message` to get right. That is worth publishing. It is not worth relying on.

## The adversarial case

Section 5 of the black-hat paper, *Manipulating nothing-up-my-sleeve numbers*, is about exactly this family of constructions, and its lever list maps onto a book almost item for item. Their levers are the choice of natural constant (§5.9 counts 17, with reciprocals adding nearly a factor of two), several start positions for extracting bits from it (§5.4, with truncation versus rounding adding a factor of 1.5), at least ten plausible hash functions (§5.5), thirteen counter sizes (§5.6), six input sizes times two byte orders (§5.7), and eight patterns for splitting a seed across the coefficients (§5.8). They enumerated about 2^20 procedures, estimated that prime and curve-shape flexibility pushes the space past 2^30, and aimed at a property with probability around one in a million.

Note what the attack is not. It is not an attack on the input's size, and nothing about a bigger input blunts it. Every lever below is a choice made *around* the input.

**Which work.** This is their §5.9 with four more orders of magnitude. Project Gutenberg alone is on the order of 75,000 texts, and "a famous book" is not a narrower category than "a famous constant".

### The scripture convention, and what it closes

The usual choice in this genre is scripture, and the reasoning behind it is sound as far as it goes: the text is famous enough that nobody can pretend it was written for the occasion, and it predates elliptic-curve cryptography by millennia, so no verse was composed to make a curve come out a particular way. That is a real property and the strongest thing a natural text has going for it. But look at what it actually closes: **authorship of the content, and nothing else.** A designer who cannot write the text can still choose among texts, and in this case the choosing gets worse rather than better. Which translation — Vulgate, Masoretic, Septuagint, King James, one of hundreds since? Which edition of that translation, with or without the deuterocanonical books? Whose versification, which chapter headings, which marginal notes, and what becomes of the italics the King James translators used to mark supplied words?

The convention that answers part of this deserves credit, because it is a rigidity move and not a decorative one: take the opening of the first five books, from the beginning, so that nobody can hunt for a passage that suits them. That closes the single largest lever in the table below. Cutting extracts the size of the one above out of a 600 KB work is worth about 2^19 choices on its own, more than the whole of the black-hat paper's one-in-a-million target, and fixing the offset at "the beginning" removes all of it at a stroke. It is exactly the right instinct: close the levers you can close by construction, and do it in the published text rather than in a footnote afterwards.

Naming the King James Version along with it, as the convention usually does, closes most of what is left. Translation and versification are both settled by that one word, and those are the two largest pieces of the edition lever.

What survives is narrower, but it is not nothing, and it is the part nobody writes down. The 1611 text and the 1769 Blayney standard that nearly every modern "KJV" actually reprints differ in spelling throughout, with four intervening revisions between them. The 1611 carried the Apocrypha; most later printings do not. And no printing has a canonical byte encoding, so the specification still has to say whether chapter numbers, verse numbers, headings and marginal notes are part of the input, and what becomes of the italics marking words the translators supplied — present in every printing, representable in no plain-text encoding. Project Gutenberg's KJV, a Bible Gateway page and an e-Sword module answer those three ways, and they are the three places a reader checking your work will go. Then there is *how much*: "the opening of the first five books" is a reference, not a length.

None of this is an argument against the convention, which closes more levers than any other nothing-up-my-sleeve practice in common use. It is the argument that the last step is a specification and not a reference. The derivation has to name a file, a digest and a length — and at that point the age and fame of the text have stopped doing any work. What pins the input is the digest. The book is the reason nobody objects to the digest.

There is also a quieter problem with age. Pinning requires a physical object: these octets, this digest. A very old text is a logical object with thousands of physical instances and no canonical encoding at all, which is the opposite of what the first requirement asks for. A 2026 EPUB has one digest. "The Bible" has none, and the moment you fix one you are back to having chosen an edition. Predating the parameters buys authorship; it does not buy selection, and what a reader needs is not an old text but a short specification.

### The levers that remain

**Which edition, printing or impression.** A work is not a byte string. Editions differ in text, not only in typesetting, and a reprint can differ from the setting it was reprinted from.

**Which translation**, and which revision of that translation.

**Which digital artifact.** A scan, an OCR pass, a publisher's EPUB and a volunteer transcription of the same edition are four different files. Archive files also change: headers, licence boilerplate and corrections are regenerated, so "the Gutenberg text of X" names a moving object.

**Which byte range.** This is the largest single lever and the one most easily missed. A 50,637-octet window — the size of the extract above — has 563,764 possible start offsets in a 600 KB novel, which is 2^19.1, from *one book*, before any other choice is made, and already enough for the one-in-a-million target the black-hat paper set itself. Front matter, chapter headings, footnotes and the licence header are all includable or excludable on a defensible argument.

**Encoding.** LF, CRLF or CR line endings; a byte-order mark or not; a trailing newline or not; UTF-8 or UTF-16.

**Normalisation.** NFC, NFD, NFKC, NFKD; curly versus straight quotes; an em dash versus two hyphens; hyphenation retained at line breaks; ligatures preserved or decomposed.

**How the bits are read.** Big-endian or little-endian — their §5.7 lever, unchanged — and whether the bits are an integer at all or a polynomial over GF(2), which is the encoding question my own Finding 8 turns on.

**What it is reduced against.** Modulo `p`, modulo the group order `n`, or truncated to the field width. My Koblitz work depends on exactly this ambiguity: truncation and reduction are different readings of the same observed digits, and a published specification that does not say which is not a specification.

**How the field element becomes a point.** Try-and-increment, SSWU, [Elligator](https://elligator.cr.yp.to/), or appending a counter and rehashing; increment up or down; even `y`, odd `y` or the lexicographically larger root; and whether what gets published is `H`, `2H` or `[k]H`. The doubling step in my own k1 reconstruction is itself a free parameter unless it is pinned.

**How many candidates were tried.** Unobservable, and the one item no amount of specification fixes after the fact.

Multiplying the enumerable ones out:

| Lever | Defensible options |
| --- | ---: |
| Work chosen from the catalogue | 75,000 |
| Line endings | 3 |
| Byte-order mark | 2 |
| Unicode normalisation | 4 |
| Typographic variant | 2 |
| Trailing newline | 2 |
| Integer byte order | 2 |
| Integer versus GF(2)[x] reading | 2 |
| Reduce mod p, mod n, or truncate | 3 |
| Lift rule | 4 |
| y-sign convention | 3 |
| Publish H, 2H or [k]H | 3 |
| **Subtotal, no windowing** | **2^31.5** |
| Window position in a 600 KB text | 563,764 |
| **Total** | **2^50.6** |

These counts are estimates of what could be argued for in public, not a measured distribution, and the options are not fully independent in practice. The order of magnitude is the point: an unpinned book pipeline offers more search than the black-hat paper needed, before anyone touches the choice of book.

## What a fully pinned pipeline must specify

Each item below closes a named lever.

1. **The artifact, not the work.** A SHA-256 of the exact octet stream, two or more retrieval paths, and the bytes themselves republished in a content-addressed store. This single move closes edition, printing, translation, source, encoding and normalisation together: once the bytes are fixed by digest, none of those is a separate question. A repository blob hash does something a book cannot — it makes the artifact content-addressed and dated — so if the input must be a book, point at a digest, never at a title.
2. **The whole artifact.** No window, no offsets, no stripped headers, no truncation. This closes the 2^19 lever for free. It also means you cannot order up "roughly 372,000 bits" and then go looking for something that size: you take whatever the file is, and the projection does the compressing.
3. **An explicit reading.** Big-endian unsigned, leading zero bytes significant, no stripping, stated in the text.
4. **An explicit reduction**, named per field, with the intermediate `x₀` published in hex.
5. **A declared curve list, fixed before computation**, with `H` published for every curve on it, including the ones you will not use. This closes post-hoc curve selection, which is otherwise free.
6. **A standard, total map to the curve**, named by its RFC 9380 suite identifier, so the lift rule is not the designer's to choose. If try-and-increment is kept for auditability, state the direction, the step, the root convention and the resulting increment count.
7. **No optional post-processing.** No doubling, no scalar multiplication, no cofactor handling beyond what the named suite specifies.
8. **The derivation as a script**, with a one-line check a reader can run against a bignum library.
9. **The order of operations published before the output is known.**
10. **A statement of how many candidates were tried.** Usually the honest answer is one. The claim is not verifiable, but it is falsifiable later by anyone who turns up a draft, a commit or a mail, which is more than an unstated count offers.

## The one standard that did specify its pipeline

It is worth running the experiment against the one place in the standards where this was done properly. FIPS 186 has specified a seeded, verifiable derivation for DSA domain parameters since 186-2 in 2000, and FIPS 186-4 Appendix A gives four routines that bear directly on everything above: A.1.1.2 generates the primes `p` and `q` from a `domain_parameter_seed`, **A.1.1.3 lets anybody holding that seed recompute and check them**, A.2.3 derives the generator `g` canonically from the same seed, and A.2.4 validates that too.

The standard bounds `seedlen` only from below — at least `N` bits — so a 405,096-bit book is a permitted seed. Running the pinned extract through it at L = 1024, N = 160, both variants validate under the standard's own routines:

| hash | seed increments | counter | `q` |
| --- | ---: | ---: | --- |
| SHA-1 | 39 | 401 | `0x918c9fc275f48ac734b2d8f9189d85be0151c45d` |
| SHA-256 | 128 | 125 | `0x94e11dde8eaccb280a97b6a01d40090750c8aa17` |

```text
SHA-256, L = 1024, N = 160
  p = 0x9ebd92be2ee28653d63e400ec736722ae294552a98bd5320de076c15316f71fa
      1ed27355a45536d04664e9fc60d4c202c55213dcb161ed821d8c7d17dcfa913b
      a92c6f69fea6e88d5b5ce3eb59f71f7d2b88c18d046beb06d3c21fd0c311d3d1
      aab37ff63bce9e31141546c3f16604770cba7894409014e5ec1cd8d2d8610ffb
  q = 0x94e11dde8eaccb280a97b6a01d40090750c8aa17
  g = 0x1d21a804410826f3c736490f857771cc9c8a1e6d83fa52091af56428e0297213
      63ec507f9f96d989fac4d593fcacefacc96456f296fee36a2362c56c3679861f
      1e270f8be688c7e2dd001fc534860bfbe4533bcfd619a5dcd31cbd31f3f78838
      63a1138601ff2374a263d4f5ba39317860148153eb59ca8750256d1564baa86
  A.1.1.3 validates, A.2.4 validates, q | p−1, g has order q.
```

Three things come out of this, and they point in different directions.

**The gap in SEC 2 was not a limitation of the era.** A.2.3 is exactly the missing piece — a published, checkable derivation of a generator from a published seed — and it was in the standards before any of the SEC 2 curves were deployed. Whatever the reason the `k1` base points have no derivation, "nobody knew how to specify one" is not it.

**Verifiability is about the derivation, not the seed.** A.1.1.3 proves that `p` and `q` follow from the seed that was published. It says nothing whatsoever about where that seed came from, and it cannot. Every degree of freedom the designer has moves into choosing the seed, and the generation is cheap — under a second per attempt here — so a designer who wants `q` or `p` to have some property grinds seeds until one does and publishes the winner. The validation routine passes on the winner exactly as it passes on an honest seed. This is §5 of the black-hat paper again, in the one pipeline that got the machinery right, which is the clearest possible statement that rigid *machinery* and a rigid *input* are separate problems and only the first has ever been solved.

**And the book does not even survive the procedure.** A.1.1.2 step 5 says that if `q` comes out composite you obtain a **new random seed** and start over — a designer-chosen act, outside the scope of anything the validator checks. A fixed published seed cannot do that, so I declared a deterministic substitute, incrementing the seed as an integer, and recorded the count. It took 39 increments under SHA-1 and 128 under SHA-256. **The seed that validates is therefore not the text.** It is the text plus 39, a 50,637-octet string that appears in no library and that nobody can recognise; a verifier who hashes the actual book gets nothing. Whatever rhetorical work the famous text was doing, the standard's own control flow strips it off and hands back an arbitrary string, which then has to be published as an arbitrary string.

(1,024-bit finite-field DSA is deprecated and Logjam is why; these parameters are illustrations. The implementation is [`fips186.py`](https://github.com/rickmark/curve-walk/blob/main/fips186.py), with the validation routines and known answers under test.)

## The lever that cannot be closed

Why *that* work. No specification makes the choice non-arbitrary, and there is no procedure behind it to audit. Three partial remedies, and what each actually buys:

**Pre-commitment.** Publish the artifact's digest, timestamped — [OpenTimestamps](https://opentimestamps.org/), a transaction, a dated publication — before the parameters exist. This converts an unobservable search into an observable one. The remaining attack is to make many commitments privately and reveal the one that works, so the commitment has to be public and the number of public commitments is then visible. It does not prove a single candidate was tried; it makes multiple candidates leave marks.

**An externally fixed choice.** Let someone with no stake pick: index a pre-existing public catalogue with a public beacon drawn after the catalogue was fixed and before any curve work began — the [NIST randomness beacon](https://csrc.nist.gov/projects/interoperable-randomness-beacons), a block hash, a lottery. This is the strongest available form, because the chooser could not have known what to choose. It does not close the lever; it moves it onto the catalogue's provenance and the beacon's operator. Section 7 of the black-hat paper is the generalisation: a designer who cannot manipulate the input can still argue for the criteria.

**Degenerate simplicity**, which is the argument against the whole exercise. A derivation with no input at all — `hash_to_curve` of the ASCII string `H`, or of the curve's own name — has a lever space of a handful and beats every book. The book buys rhetoric, not rigidity, and 50 KB of nineteenth-century prose is 50 KB of surface for a sceptic to ask questions about.

What the book does buy is legibility. A reader who cannot evaluate `expand_message` or a domain separation tag can evaluate "the first edition of this work, this digest, these bytes, reduce, lift." That is a real property and, as far as I can tell, the only one it has. It is a reason to publish the projection next to a standard hash-to-curve derivation, and not a reason to publish it instead.

## Where this leaves the thesis

The negative claim was that a verifiably-random coefficient beside a freely chosen generator conceals structure rather than securing against it. The constructive counterpart is the same failure with the parts relabelled: an input that *looks* pinned, beside free selection among inputs, conceals the selection rather than preventing it. In both cases the published artifact certifies one step of a process whose remaining steps are undocumented, and in both cases the thing a reader needs — a count of the choices the designer had — is exactly what is missing.

An auditable derivation is one whose reader can enumerate every choice the designer made and find the list short. By that test a book-derived generator is auditable to the extent that its publication fixes the bytes and names the rules, and not at all because the input is large.

The rule, the extraction and every number above are in the [curve-walk](https://github.com/rickmark/curve-walk) archive — `generate.py` for the derivation, `epub_text.py` for pinning the input, and the extracted text itself under `samples/` — alongside the backwards walks that produced the earlier papers.
