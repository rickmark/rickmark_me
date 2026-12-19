---
title: "A Unified 1,024-Bit Generative Model for the SEC 2 Prime-Field Koblitz Curves"
seo_title: "Unified 1,024-Bit SEC 2 Koblitz Model | Rick Mark-Penwell"
date: "2026-12-18 17:30:00 -0700"
last_modified_at: 2026-12-18
permalink: /research/unified-1024-bit-koblitz-construction/
description: "A working paper presenting a closed 1,024-bit Koblitz curve, a TRNG-conditioned private-key prefix model for D, and cross-family compatibility across all six SEC 2 and NIST r1 prime curves."
tags:
  - working draft
  - cryptography
curve_figure: true
references:
  - sec2
  - sec1
  - koblitz-1991
  - glv-2001
  - mov-1993
  - pollard-1978
  - safecurves
  - bada55-2014
  - ecc-in-practice-2013
  - fips-186-5
  - sp-800-186
  - rfc5639
  - ecc-curve-research
  - {"title": "An Undisclosed Generation Procedure in the SEC 2 Prime Koblitz Curves", "url": "/blog/undisclosed-generation-procedure-sec-2-prime-koblitz-curves/", "type": "post"}
  - {"title": "Concealment, Not Security: the Free Generator and the Verifiably-Random Coefficient", "url": "/blog/concealment-not-security-free-generator/", "type": "post"}
  - {"title": "The 19 bytes shared by four k1 half-points", "url": "/blog/wip-p256-half-point-polynomial/", "type": "post"}
  - {"title": "Contrived r2: hiding shared half-points behind scalar tweaks", "url": "/blog/contrived-r2/", "type": "post"}
---
*Working draft (v0.1).* See [About 'WIP'](/blog/about-wip/). Verification scripts and interactive figures accompany this draft at [/research/ecc-curve-research/](/research/ecc-curve-research/).

## Abstract

The four prime-field Koblitz curves standardized in SEC 2 (`secp160k1`, `secp192k1`, `secp224k1`, and `secp256k1`) exhibit three undocumented regularities: every field prime p<sub>w</sub> = 2<sup>w</sup> − 2³² − c<sub>w</sub> satisfies p<sub>w</sub> ≡ 1 (mod 21) rather than only the endomorphism requirement p<sub>w</sub> ≡ 1 (mod 3); every curve coefficient b<sub>w</sub> is selected from {3, 5, 7} while skipping prime-order twists at b = 2; and halving each published base point G<sub>w</sub> in its prime-order group yields a point H<sub>w</sub> = ((n<sub>w</sub> + 1)/2)·G<sub>w</sub> with even y(H<sub>w</sub>) whose x-coordinate shares a fixed 152-bit middle block B across all four fields and an identical 166-bit coordinate T₁₆₆ on `secp224k1` and `secp256k1`, divisible as a binary polynomial over GF(2) by the ninth cyclotomic polynomial Φ₉(u) = u⁶ + u³ + 1. Earlier reconstruction work left two per-curve boundary deviations open: the high 19-bit prefix `0x55412` on `secp192k1`, the shifted framing `A = 0x004` on `secp160k1`, and the low nibbles (2, 6, 3, 3).

We construct a closed forward generative model grounded in a 1,014-bit master integer S★ = D★·2¹⁶⁸ + T₁₆₆ = S₀ + 11316·M·2¹⁶⁸—where D is modeled as a secret private-key prefix drawn from a hardware True Random Number Generator (TRNG) and conditioned onto the `k1` residue lattice—together with a 1,024-bit parent prime-order Koblitz curve (`secp1024k1-B`, p₁₀₂₄ = 2¹⁰²⁴ − 2³² − 729761 ≡ 1 (mod 21), y² = x³ + 7). Under modular projection x(H<sub>w</sub>) = S★ mod p<sub>w</sub>, even-y selection, and point doubling G<sub>w</sub> = 2·H<sub>w</sub>, this specification reproduces every published parameter (p<sub>w</sub>, a<sub>w</sub>, b<sub>w</sub>, G<sub>w</sub>, n<sub>w</sub>, h<sub>w</sub>) of all four SEC 2 prime Koblitz curves with zero per-curve exceptions, while holding x(H₁₀₂₄) = S★ unreduced (S★ < p₁₀₂₄), preserving the low 168-bit (A, B, C) block verbatim, and vanishing in GF(64) ≅ GF(2)[u]/(Φ₉). At the same 1,024-bit prime p₁₀₂₄, the sextic twist b = 3 is 𝔽<sub>p</sub>-isomorphic to b = 7 (sharing identical prime group order n₁₀₂₄) and accepts T₁₆₆ directly, exhibiting an 858-bit drop in x-coordinate bit length from G to G/2.

Crucially, S★ simultaneously projects onto quadratic residues—and hence full-group prime-order generators—across **all six** SEC 2 and NIST `r1` prime curves (`secp160r1`, `P-192`, `P-224`, `P-256`, `P-384`, and `P-521`), avoiding their composite-order quadratic twists and satisfying the exact algebraic precondition required for hidden scalar-tweak derivation (G<sub>r</sub> = [t<sub>r</sub>]·H★<sub>r</sub>) across the `a = −3` family. Moreover, we show that T₁₆₆ was *already* a valid curve x-coordinate on `secp192k1` (and T₁₆₆ mod 2¹⁶⁰ on `secp160k1`), ruling out quadratic-residuosity rejection as the cause of the `160`/`192` boundary shifts. Under a TRNG private-key source for D = D₀ + k·M, algorithmic incompressibility of D is expected by design, while the upper 24-bit TRNG subkey k ∈ [0, 2²⁴) is information-theoretically hidden from all four `k1` curves (leaving ≈ 2,048 indistinguishable 1,024-bit keys even after imposing all cross-family `Φ₉`, `r1`, and `secp1024k1-B` filters). Nothing in this model reduces the discrete-logarithm hardness of any prime-order curve examined.

---

## 1. Introduction

Standardized elliptic curves fall along a spectrum of parameter rigidity. At one end, curves derived deterministically from compact nothing-up-my-sleeve constants leave minimal room for undisclosed parameter tuning (Bernstein and Lange, SafeCurves; Lochter and Merkle, RFC 5639). In the middle, the NIST prime-field `r1` curves in FIPS 186-5 and SP 800-186 publish a 160-bit seed that certifies the curve coefficient b via SHA-1 expansion while leaving both seed selection and base-point provenance uncertified. At the opposite end, the four prime-field Koblitz (`k1`) curves in SEC 2—`secp160k1`, `secp192k1`, `secp224k1`, and `secp256k1`, the last securing Bitcoin and related ecosystems—publish neither seeds nor base-point derivations, stating only that parameters admitting an efficiently computable endomorphism were selected repeatedly until prime-order curves were obtained.

In earlier working drafts, we reconstructed the prime and coefficient selection rule for the SEC 2 `k1` family and observed that halving each generator G<sub>w</sub> yields an intermediate point H<sub>w</sub> = G<sub>w</sub> / 2 whose x-coordinate shares a 152-bit block B across all four fields, with `secp224k1` and `secp256k1` sharing their entire 166-bit coordinate T₁₆₆ = `0x3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63`. Reading T₁₆₆ as a polynomial in GF(2)[u] further revealed exact divisibility by Φ₉(u) = u⁶ + u³ + 1, situating the shared coordinate at the origin of GF(64) ≅ GF(2)[u]/(Φ₉). Two boundary discrepancies nevertheless remained outside a single closed formula: `secp192k1`'s non-zero 19-bit upper block `0x55412`, `secp160k1`'s altered framing digits `0x004` in place of `0x3b7`, and the low hexadecimal nibbles (2, 6, 3, 3).

In this paper we ask whether all four SEC 2 `k1` curves, the GF(64) divisibility property, and an unreduced parent Koblitz curve over a larger prime field can be unified into a single exception-free mathematical object, and what such a unification does—and does not—prove about historical parameter generation.

### Contributions

1. **Outward multi-shell projections across characteristic 2 and prime fields (Sections 3–4).** Starting from the nested torus representation of GF(64) and the four `k1` fields, we derive an (a, b)-free Weierstrass doubling compatibility condition, solve the exact mod-M Weierstrass curve induced by a five-shell cubic-spline projection, identify a zero-lift arithmetic coincidence S<sub>CRT</sub> ≡ T₁₆₆ ≡ 71 (mod 73) at Φ₉(2) = 73 where y² ≡ x³ + 7 (mod 73) has group order 64 = |GF(64)|, and map the 288-bit continuation (`secp288k1`) where p ≡ 1 (mod 3) and p ≡ 1 (mod 21) diverge for the first time.
2. **A 1,014-bit unified source S★ and full SEC 2 / NIST `r1` cross-family compatibility (Sections 5.1 and 6).** Within the exact 24-bit CRT equivalence lattice S<sub>k</sub> = S₀ + k·M·2¹⁶⁸ < p₁₀₂₄ preserving all four `k1` half-point residues and the low 168-bit (A, B, C) block, we isolate S★ = S₀ + 11316·M·2¹⁶⁸, which simultaneously satisfies Φ₉(u) | S★(u) over GF(2) and projects onto prime-order curve points across **all six** SEC 2 and NIST `r1` prime fields (`secp160r1`, `P-192`, `P-224`, `P-256`, `P-384`, `P-521`)—making all ten SEC 2 `k1` and `r1` prime curves rational projections of a single 1,014-bit integer and satisfying the rational-curve (non-twist) gatekeeper for hidden scalar tweaks G<sub>r</sub> = [t<sub>r</sub>]·H★<sub>r</sub>.
3. **1,024-bit parent SEC 2 Koblitz domain parameters (`secp1024k1`, Sections 5.5–5.6), decompositions of `D` (Section 5.2), and field-polynomial / 1,024-bit cross-factor reductions (Sections 5.3–5.4).** We derive six exact decompositions of `D`, promote `D` to a polynomial containing explicit field terms across `(p₁₆₀..p₂₅₆)`, `ℤ[u]`, and `GF(64)[X]` (whose unique `GF(64)` root is `ω = u⁶ = 9`), continue the `(p₂₂₄ · p₂₅₆)` cross-factor chain with `p₁₀₂₄` to reduce `q★` from 366 bits down to thirteen 32-bit signed integers (`≤ 31` bits each), and construct `secp1024k1-B` (`c = 729761`), whose isomorphic twists `b = 7` and `b = 3` respectively host unreduced `S★` and exact 166-bit `T₁₆₆` (an 858-bit `G/2` drop).
4. **TRNG private-key model for D and non-necessity of local `T₁₆₆` tweaks (Section 7).** We prove that T₁₆₆ was already a quadratic residue on `secp192k1` (and T₁₆₆ mod 2¹⁶⁰ on `secp160k1`), ruling out local curve-membership rejection as the source of the `160`/`192` edge shifts, and analyze the architecture in which D = D₀ + k·M is a selected private key from a TRNG source—explaining why D passes NIST SP 800-22 randomness tests and why its upper TRNG subkey k remains information-theoretically equivocal from `k1` data alone while acting directly on `r1` and `secp1024k1`.

---

## 2. Preliminaries and Reconstructed SEC 2 Regularities

### 2.1 Prime-Field Koblitz Curves (j = 0)

Throughout, a *prime-field Koblitz curve* (in the SEC 2 sense, distinct from anomalous binary curves over 𝔽<sub>2<sup>m</sup></sub>) is a short Weierstrass curve of j-invariant 0,

```text
E_b / F_p :  y² = x³ + b   (b ∈ F_p*),
```

over a prime field 𝔽<sub>p</sub> with p ≡ 1 (mod 3). Because p ≡ 1 (mod 3), 𝔽<sub>p</sub> contains a primitive cube root of unity β ≢ 1 (mod p), inducing the complex-multiplication (CM) endomorphism φ(x, y) = (βx, y) corresponding to ℤ[(1 + √−3)/2] ⊂ ℚ(√−3) and enabling Gallant–Lambert–Vanstone (GLV) scalar decomposition.

By Gauss and Cornacchia, every prime p ≡ 1 (mod 3) admits an essentially unique positive integer representation 4p = L² + 27B² with L, B ∈ ℤ<sub>>0</sub>. As b ranges across the six sextic cosets 𝔽<sub>p</sub><sup>*</sup> / (𝔽<sub>p</sub><sup>*</sup>)⁶, the group orders #E<sub>b</sub>(𝔽<sub>p</sub>) = p + 1 − t<sub>b</sub> realize the six Frobenius traces

```text
t_b ∈ { ±L,  ±(L + 9B)/2,  ±(L − 9B)/2 }.
```

### 2.2 Summary of the Four Published SEC 2 Curves

For each bit width w ∈ {160, 192, 224, 256}, SEC 2 defines p<sub>w</sub> = 2<sup>w</sup> − 2³² − c<sub>w</sub>, coefficient b<sub>w</sub>, prime group order n<sub>w</sub> = #E<sub>b<sub>w</sub></sub>(𝔽<sub>p<sub>w</sub></sub>) (cofactor h<sub>w</sub> = 1), and generator G<sub>w</sub>. Because n<sub>w</sub> is an odd prime, multiplication by 2 is an automorphism of E<sub>b<sub>w</sub></sub>(𝔽<sub>p<sub>w</sub></sub>), so every G<sub>w</sub> has a unique half-point

```text
H_w = ((n_w + 1) / 2) · G_w,   satisfying 2 · H_w = G_w.
```

Decomposing x(H<sub>w</sub>) at fixed bit offsets as

```text
x(H_w) = D_w · 2¹⁶⁸ + A_w · 2¹⁵⁶ + B_w · 2⁴ + C_w,
```

with A<sub>w</sub> ∈ [0, 2¹²), B<sub>w</sub> ∈ [0, 2¹⁵²), and C<sub>w</sub> ∈ [0, 16) yields Table 1.

| Curve | c<sub>w</sub> | p<sub>w</sub> mod 21 | Prime-order b ≤ 30 | b<sub>w</sub> | D<sub>w</sub> (hex) | A<sub>w</sub> (hex) | B<sub>w</sub> (19 bytes, hex) | C<sub>w</sub> | y(H<sub>w</sub>) parity | x(H<sub>w</sub>)(u) mod Φ₉ |
| --- | ---: | :---: | --- | :---: | --- | :---: | --- | ---: | :---: | ---: |
| `secp160k1` | `21389` | `1` | `7, 12, 15, 19` *(4 earlier primes skipped; c = 18293 had b = 2)* | `7` | `0` | `004` | `8ce563f89a0ed9414f5aa28ad0d96d6795f9c6` | `2` | even | `33` |
| `secp192k1` | `4553` | `1` | `3, 11, 14, 20, 24, 26` | `3` | `55412` | `3b7` | `8ce563f89a0ed9414f5aa28ad0d96d6795f9c6` | `6` | even | `27` |
| `secp224k1` | `6803` | `1` | **`2`**, `5, 6, 15, 18` | `5` | `0` | `3b7` | `8ce563f89a0ed9414f5aa28ad0d96d6795f9c6` | `3` | even | **`0`** |
| `secp256k1` | `977` | `1` | `7, 12, 20, 23, 26` | `7` | `0` | `3b7` | `8ce563f89a0ed9414f5aa28ad0d96d6795f9c6` | `3` | even | **`0`** |

All four curves share the 19-byte core B = `0x8ce563f89a0ed9414f5aa28ad0d96d6795f9c6` and select the even square root for y(H<sub>w</sub>), matching the documented base-point parity convention of the SEC 2 / NIST binary Koblitz curves while departing from minimal-x selection.

---

## 3. Algebraic Bridges: GF(64) and the Cyclotomic Prime Φ₉(2) = 73

### 3.1 Binary-Polynomial Mapping into GF(64)

Map any nonnegative integer X = ∑ xᵢ·2ⁱ (xᵢ ∈ {0, 1}) to the binary polynomial X(u) = ∑ xᵢ·uⁱ ∈ GF(2)[u]. Let

```text
Φ₉(u) = (u⁹ − 1) / (u³ − 1) = u⁶ + u³ + 1 ∈ GF(2)[u].
```

Testing all monic polynomials of degrees 1, 2, and 3 in GF(2)[u] (`u`, `u + 1`, `u² + u + 1`, `u³ + u + 1`, `u³ + u² + 1`) confirms none divides Φ₉(u). Hence Φ₉(u) is irreducible over GF(2), and the quotient GF(2)[u]/(Φ₉(u)) ≅ GF(64) is a field of 64 elements (represented below as integers 0 ≤ r < 64 via r = ∑ rᵢ·2ⁱ). For the 166-bit shared coordinate T₁₆₆, direct division over GF(2) gives T₁₆₆(u) ≡ 0 (mod Φ₉(u)).

**Proposition 1 (Unique supersingular GF(64) doubling curves).** *For each w ∈ {160, 192, 224, 256}, let H̄<sub>w</sub> = (x̄₁, ȳ₁) and Ḡ<sub>w</sub> = (x̄₂, ȳ₂) denote (x(H<sub>w</sub>)(u) mod Φ₉, y(H<sub>w</sub>)(u) mod Φ₉) and (x(G<sub>w</sub>)(u) mod Φ₉, y(G<sub>w</sub>)(u) mod Φ₉) in GF(64)². Because x̄₁ = 0 on `secp224k1` and `secp256k1`, no ordinary characteristic-2 curve y² + xy = x³ + a₂x² + a₆ can satisfy 2·H̄<sub>w</sub> = Ḡ<sub>w</sub> for w ∈ {224, 256} (points with x = 0 have order 2). Exhaustive check also rules out ordinary curves for w ∈ {160, 192}. By contrast, each (H̄<sub>w</sub>, Ḡ<sub>w</sub>) determines a **unique** supersingular characteristic-2 curve (j = 0)*

```text
E^(2)_w / GF(64) :  y² + c · y = x³ + a₄ · x + a₆   (c ∈ GF(64)*)
```

*on which both H̄<sub>w</sub> and Ḡ<sub>w</sub> lie and 2·H̄<sub>w</sub> = Ḡ<sub>w</sub>.*

*Proof.* On y² + cy = x³ + a₄x + a₆ over characteristic 2 with c ≠ 0, the doubling slope at (x₁, y₁) is λ = (x₁² + a₄)/c, with x₂ = λ² and y₂ = λ(x₁ + x₂) + y₁ + c. Since squaring is an automorphism on GF(2⁶), λ = x̄₂³² is uniquely determined, fixing c = λ(x̄₁ + x̄₂) + ȳ₁ + ȳ₂, a₄ = cλ + x̄₁², and a₆ = ȳ₁² + cȳ₁ + x̄₁³ + a₄x̄₁, provided c ≠ 0. Evaluating across Table 1 yields c ≠ 0 in all four cases (Table 2). ∎

| Width w | H̄<sub>w</sub> = (x̄₁, ȳ₁) | Ḡ<sub>w</sub> = (x̄₂, ȳ₂) | Unique supersingular GF(64) curve (c, a₄, a₆) with 2·H̄<sub>w</sub> = Ḡ<sub>w</sub> |
| --- | :---: | :---: | --- |
| `160` | `(33, 8)` | `(58, 2)` | `y² + 11y = x³ + 12x + 8` |
| `192` | `(27, 31)` | `(43, 35)` | `y² + 5y = x³ + 33x + 10` |
| `224` | `(0, 63)` | `(9, 53)` | `y² + 11y = x³ + 17x + 53` |
| `256` | `(0, 55)` | `(55, 31)` | `y² + 60y = x³ + 28x + 30` |

*(Note: Proposition 1 is a linear-algebraic uniqueness property of any point pair (H̄, Ḡ) with c ≠ 0 over GF(2<sup>m</sup>); it does not establish a ring homomorphism from 𝔽<sub>p<sub>w</sub></sub> to GF(64).)*

### 3.2 Integer Evaluation Φ₉(2) = 73 and the Zero-Lift 5-Component CRT Ring

Evaluating Φ₃(u) = u² + u + 1 and Φ₉(u) = u⁶ + u³ + 1 at the integer u = 2 yields the two prime factors of 2⁹ − 1 = 511 = 7 × 73:

```text
Φ₃(2) = 7,   Φ₉(2) = 73.
```

Observe that 73 is prime, coprime to M = p₁₆₀·p₁₉₂·p₂₂₄·p₂₅₆ (p<sub>w</sub> mod 73 = 23, 22, 64, 29), and satisfies 73 ≡ 1 (mod 3), so E<sub>b</sub> / 𝔽₇₃ is itself a CM-by-ℚ(√−3) Koblitz family. Moreover:

1. **Matching element count at b = 7:** Over 𝔽₇₃, the `secp256k1` equation y² ≡ x³ + 7 (mod 73) has exact group order #E₇(𝔽₇₃) = **64** = |GF(64)|, while the twelve sextic twists b ∈ {13, 14, 20, 29, 31, 34, 39, 42, 44, 53, 59, 60} achieve prime group order 67.
2. **Zero-lift CRT coincidence:** Let S<sub>CRT</sub> ∈ [0, M) be the unique least nonnegative CRT lift of (x(H₁₆₀), x(H₁₉₂), x(H₂₂₄), x(H₂₅₆)) modulo the 832-bit product M. Because x(H₂₂₄) = x(H₂₅₆) = T₁₆₆, we have S<sub>CRT</sub> = T₁₆₆ + q·p₂₂₄·p₂₅₆ for an integer q determined solely by `secp160k1` and `secp192k1`. Direct computation reveals q ≡ 0 (mod 73), so

```text
S_CRT ≡ T₁₆₆ ≡ 71  (mod 73)
```

holds with **zero multiple of M added (k = 0 in S<sub>CRT</sub> + kM)**. At x ≡ 71 (mod 73), x³ + b is a quadratic residue in 𝔽₇₃ for both b = 7 (even root y = 46 → 2·H₇₃ = (41, 69)) and prime-order b = 14 (even root y = 58 → 2·H₇₃ = (10, 49)), extending the four-curve CRT ring ℤ/Mℤ directly to an 839-bit five-component Koblitz product ring ℤ/(73M)ℤ without shifting X(H) = S<sub>CRT</sub>.

---

## 4. Outward Torus Projections and the 288-Bit Continuation

### 4.1 Universal Weierstrass Doubling Compatibility and Five-Shell Extrapolation

In the coaxial torus model, five inner shells sit at radii r ∈ {12, 24, 35, 46, 57}, representing GF(64) (r = 12) and `secp160k1` through `secp256k1` (r = 24, 35, 46, 57, advancing by Δr = 11 per 32-bit step), surrounded by an intermediate comparison shell at r = 68 and the 1,024-bit parent shell at r = 79.

Suppose an outward geometric projection from the five inner shells predicts normalized coordinates G<sub>proj</sub> = (X₂, Y₂) from an aligned half-point H = (X₁, Y₁) over a ring ℤ/Nℤ in which 2Y₁ and X₁ − X₂ are units. Eliminating a and b from the short-Weierstrass doubling law yields an (a, b)-free compatibility identity:

**Proposition 2 (Doubling compatibility identity).** *Points H = (X₁, Y₁) and G = (X₂, Y₂) with 2Y₁, X₁ − X₂ ∈ (ℤ/Nℤ)*<sup>*</sup> *lie on a common short Weierstrass curve y² ≡ x³ + ax + b (mod N) satisfying 2H = G if and only if*

```text
(X₂ + 2X₁)(X₁ − X₂)² ≡ (Y₁ + Y₂)²  (mod N),
```

*in which case λ ≡ (Y₁ + Y₂)(X₁ − X₂)⁻¹ (mod N), a ≡ 2Y₁λ − 3X₁² (mod N), and b ≡ Y₁² − X₁³ − aX₁ (mod N) are uniquely determined.*

Table 3 summarizes the extrapolated ring winding Δa(68) (in turns) across linear least-squares, quadratic least-squares, and natural cubic-spline fits over r ∈ {12, 24, 35, 46, 57} → 68, showing explicit dependence on which curve's GF(64) residue pair anchors r = 12.

| GF(64) anchor at r = 12 | Unwrapped r = 12 turns | Linear LSQ (r = 68) | Quadratic LSQ (r = 68) | Natural Cubic Spline (r = 68) |
| --- | ---: | ---: | ---: | ---: |
| `k1-160` (`33 → 58`) | `−1.6094` | `−1.3388` (`0.6612` mod 1) | `−2.1330` | `−1.2781` (`0.7219` mod 1) |
| `k1-192` (`27 → 43`) | `−0.7500` | `−1.6853` (`0.3147` mod 1) | `−1.6386` | `−1.2647` (`0.7353` mod 1) |
| `k1-224` (`0 → 9`) | `−0.8594` | `−1.6412` (`0.3588` mod 1) | `−1.7016` | `−1.2664` (`0.7336` mod 1) |
| `k1-256` (`0 → 55`) | `−1.1406` | `−1.5278` (`0.4722` mod 1) | `−1.8633` | `−1.2708` (`0.7292` mod 1) |

For the `k1-256`-anchored natural cubic spline (Δa = −1.2708 turns, Δv = −9.6621 turns), mapping Δa mod 1 onto ℤ/Mℤ from H = `HHHH` produces a target X<sub>2,proj</sub> for which X<sub>2,proj</sub> + 2X₁ is a quadratic residue modulo **all four** `k1` primes simultaneously (a 1/16 condition). Selecting the CRT square root λ closest to the spline's tube angle yields a nonsingular curve Y² ≡ X³ + a<sub>spline</sub>X + b<sub>spline</sub> (mod M) satisfying 2·`HHHH` = G<sub>spline</sub> with zero ring gap and a +10.6° tube residual.

### 4.2 The 288-Bit Continuation (`secp288k1`): First Divergence of mod 3 and mod 21

Continuing the linear shell spacing w(r) = 160 + (32/11)·(r − 24) places w = 288 at r = 68. Scanning primes p = 2²⁸⁸ − 2³² − c (p ≡ 1 mod 3) via Cornacchia's algorithm provides an out-of-sample test of the SEC 2 selection rule (Table 4):

| Candidate | c | p mod 7 | Prime-order b ≤ 30 | Selected b ∈ {3, 5, 7} | Valid half-point x(H) | CCW turns to G |
| --- | ---: | :---: | --- | :---: | --- | ---: |
| *Skipped #3* | `1163` | `3` | **`2`**, `6, 17, 18, 20, 28` | *none (b = 2 excluded)* | — | — |
| `288k1-A` (1st {3, 5, 7}) | `12809` | `5` | `3, 21, 22, 24` | `3` | S₀ mod p (`T₁₆₆` non-square) | `0.6280` |
| `288k1-B` (1st {3, 5, 7} with T₁₆₆) | `27623` | `3` | `7, 10, 11, 13, 21, 23, 30` | `7` | **Exact 166-bit T₁₆₆** & S₀ mod p | `1.3699` |
| `288k1-C` (1st p ≡ 1 mod 21) | `61127` | **`1`** | `5, 11, 19, 30` | `5` | S₀ mod p (`T₁₆₆` non-square) | `0.5465` |
| `288k1-D` (1st mod 21 with T₁₆₆) | `230597` | **`1`** | `3, …` | `3` | **Exact 166-bit T₁₆₆** & S₀ mod p | `0.5167` |

Two structural features stand out at 288 bits. First, just as on `secp160k1` and `secp224k1`, the earliest prime admitting any small prime-order twist (c = 1163) requires b = 2 and is rejected under b ∈ {3, 5, 7}. Second, whereas on w ∈ {160, 192, 224, 256} the first {3, 5, 7}-workable prime automatically satisfied p ≡ 1 (mod 7), at w = 288 the two rules separate (`c = 12809` has p ≡ 5 mod 7 vs. `c = 61127` for p ≡ 1 mod 7).

{% include k1-projections.html %}

---

## 5. The Unified 1,014-Bit Source S★ and 1,024-Bit Parent Curves

### 5.1 Isolation of S★ in the 1,024-Bit CRT Lattice

Let M = p₁₆₀·p₁₉₂·p₂₂₄·p₂₅₆ be the 832-bit odd product of the four SEC 2 `k1` primes. Requiring an integer S ≥ 0 to satisfy both

1. S ≡ x(H<sub>w</sub>) (mod p<sub>w</sub>) for all w ∈ {160, 192, 224, 256}, and
2. S ≡ T₁₆₆ (mod 2¹⁶⁸) (fixing A = `0x3b7`, all 19 bytes of B, and C = 3 in the low 168 bits)

uniquely determines S modulo M·2¹⁶⁸ (a 1,000-bit modulus), yielding the minimal 999-bit nonnegative representative S₀:

```text
S_k = S₀ + k · M · 2¹⁶⁸   (k ∈ Z_≥0).
```

Because each prime has Solinas form p<sub>w</sub> = W<sup>w/32</sup> − δ<sub>w</sub> in radix W = 2³² (with exponents 5, 6, 7, 8 and 33-bit deficits δ<sub>w</sub> = 2³² + c<sub>w</sub>), their product M = W²⁶ − δ₁₆₀·W²¹ − δ₁₉₂·W²⁰ − … begins with **127 consecutive `1`-bits** (2⁸³² − M is only 705 bits), and S₀ ≈ 0.434·2¹⁰⁰⁰. Consequently, **exact integer division confirms that S<sub>k</sub> < p₁₀₂₄ holds for and only for 0 ≤ k < 2²⁴**—that is, **exactly 16,777,216 = 2²⁴** nonnegative candidates fit inside the 1,024-bit parent field 𝔽<sub>p₁₀₂₄</sub>. Because integer addition S₀ + k·M·2¹⁶⁸ propagates base-2 carries across polynomial coefficients in GF(2)[u], the remainder S<sub>k</sub>(u) mod Φ₉(u) is not strictly periodic modulo 64; instead, it visits 0 ∈ GF(64) at irregular carry-dependent indices (`k = 39, 155, 227, 366, 589, 604, …`) with exact **asymptotic density 1/64** (verified via Monte Carlo sampling over k ∈ [0, 2²⁴): `4,020 / 262,144 = 0.01534` vs. `1/64 = 0.015625`).

Imposing the cross-family compatibility filter from [the nine-field projection check](/blog/wip-p256-half-point-polynomial/#nine-projections)—requiring S<sub>k</sub>³ − 3S<sub>k</sub> + b<sub>r</sub> mod p<sub>r</sub> to be a quadratic residue across all five NIST `r1` prime fields (`P-192`, `P-224`, `P-256`, `P-384`, `P-521`, an independent 1/32 condition)—selects the minimal qualifying index **k = 11316** (`0x2c34`). Remarkably, without having been filtered for either `secp160r1` or `secp1024k1-B`, **k = 11316 simultaneously projects onto a quadratic residue on `secp160r1` (giving all six SEC 2 / NIST `r1` curves) and lies unreduced on `secp1024k1-B` (y² = x³ + 7)**, making it the unique earliest index in [0, 20000) satisfying all twelve field and polynomial conditions simultaneously:

```text
S★ = S₀ + 11316 · M · 2¹⁶⁸
   = 0x2c346f2abe8b6e28a8f56e0150eb05894b26300bf2b5c6a56031329cc86cf7dd1ee21f889ddec787bc66c94defce1ad3df995410fe3c8eab272ada827b2ebfc761030d5c08a134b1724cd78dfe33f5ca5b3ff99aa678b9cb50c39392db3daa133f281052771de93df63b3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63
```

Its nibble-aligned decomposition S★ = D★·2¹⁶⁸ + A·2¹⁵⁶ + B·2⁴ + C has 10 leading zero bits in a 1,024-bit word:
- **D★ (846 bits):** `0x2c346f2abe8b6e28a8f56e0150eb05894b26300bf2b5c6a56031329cc86cf7dd1ee21f889ddec787bc66c94defce1ad3df995410fe3c8eab272ada827b2ebfc761030d5c08a134b1724cd78dfe33f5ca5b3ff99aa678b9cb50c39392db3daa133f281052771de93df63b`
- **A (12 bits):** `0x3b7`
- **B (152 bits / 19 bytes):** `0x8ce563f89a0ed9414f5aa28ad0d96d6795f9c6`
- **C (4 bits):** `3`
- **GF(64) remainder:** S★(u) mod Φ₉(u) = 0.

*(If the low-168-bit preservation constraint is relaxed to S₀ + kM, the smallest 999-bit Φ₉-divisible lift is S₀ + 55M, and the smallest 999-bit lift also landing on all five NIST `r1` curves is S₉₉₉ = S₀ + 1780M.)*

### 5.2 Exact Algebraic, Word-Radix, and GF(2)[u] Decompositions of `D`

Rather than behaving as an opaque 846-bit constant, every admissible prefix D<sub>k</sub> = D₀ + k·M admits six exact structural decompositions across ℤ, radix W = 2³², and GF(2)[u]:

1. **480-bit prime-product factorization (p₂₂₄·p₂₅₆ | D<sub>k</sub>):** Because S<sub>k</sub> = D<sub>k</sub>·2¹⁶⁸ + T₁₆₆ ≡ T₁₆₆ (mod p₂₂₄·p₂₅₆) and gcd(2¹⁶⁸, p₂₂₄·p₂₅₆) = 1, every D<sub>k</sub> is divisible over ℤ by the 480-bit product p₂₂₄·p₂₅₆:

```text
D_k = q_k · p₂₂₄ · p₂₅₆,   where q_k = q₀ + k · p₁₆₀ · p₁₉₂.
```

Here q₀ is a **351-bit** integer (`0x6f2abe8b6e28a8f56e0150eb0589775a3e79538dc9b7b539a65e689302becdbfa0558fc4dfb9202c5d23cda5` = 11² · 894095359 · C₃₁₄), and q★ (`k = 11316`) is a **366-bit** integer (`0x2c346f2abe8b6e28a8f56e0150eb05894b26300bf2b5c6a58c65a65e689302becdbfa055bbf8f1387ea4f1610669` = 13 · 47 · C₃₅₇). In Garner mixed-radix form, q₀ = u₁₆₀·p₁₉₂ + r₁₉₂ with 159-bit quotient u₁₆₀ = `0x6f2abe8b6e28a8f56e0150eb0589775a3e79538e` and 190-bit remainder r₁₉₂ = `0x38e27b7e33bdef52a1e513ac1b472b04980e27bb78f2d623`.

2. **Total `B`-independence and exact partial-fraction / Φ₉(2) = 73 identity:** Subtracting T₁₆₆ from each half-point x(H<sub>w</sub>) cancels the 19-byte block B identically in all four fields (`Δx₂₅₆ = Δx₂₂₄ = 0`, `Δx₁₉₂ = 0x55412·2¹⁶⁸ + 3`, `Δx₁₆₀ = −947·2¹⁵⁶ − 1`). **Thus D₀ is 100% independent of all 152 bits of B**: replacing B by any 19-byte value leaves D₀ unchanged. Writing M<sub>w</sub> = M / p<sub>w</sub> and α<sub>w</sub> = (D₀ · M<sub>w</sub>⁻¹) mod p<sub>w</sub> yields an exact partial-fraction decomposition in ℤ:

```text
D₀ = α₁₆₀ · (M / p₁₆₀) + α₁₉₂ · (M / p₁₉₂) − M
D★ = α₁₆₀ · (M / p₁₆₀) + α₁₉₂ · (M / p₁₉₂) + 11315 · M
   = α₁₆₀ · (M / p₁₆₀) + α₁₉₂ · (M / p₁₉₂) + (5 · 31 · 73) · M
```

with α₁₆₀ = `0xbc7cf723c7c4667b4d71c127b46b2f162127d586` (160 bits) and α₁₉₂ = `0xb2adc767a664427a208f8fc3511e4843cfff2c32edf65930` (192 bits). Notably, the net multiplier **11315 = 11316 − 1 = 155 × 73 = 5 × 31 × Φ₉(2)** is an exact multiple of Φ₉(2) = 73, so the M-multiple vanishes modulo 73 (`D★ ≡ α₁₆₀·M₁₆₀ + α₁₉₂·M₁₉₂ (mod 73)`, while `M ≡ 64 (mod 511)`). Expanding α₁₆₀ and α₁₉₂ further into the four elementary boundary shifts `(D₁₉₂ = 349202, ΔC₁₉₂ = +3, ΔA₁₆₀ = −947, ΔC₁₆₀ = −1)` against their CRT basis vectors `(G_D192, G_C192, G_A160, G_C160)` gives `D_k = 349202·G_D192 + 3·G_C192 − 947·G_A160 − G_C160 + (k − 87300)·M`.

3. **Ultra-sparse Solinas linear relations (short lattice vectors):** Multiplying `2¹⁶⁸·D_k ≡ Δx_w (mod p_w)` by `2^{w−168}` and substituting `2^w ≡ 2³² + c_w (mod p_w)` collapses the modular constraints on D<sub>k</sub> into ultra-short relations:

```text
(2³² + 4553) · D_k          ≡ 0x55412 · (2³² + 4553) + 3 · 2²⁴ = 0x5541261c43422  (mod p₁₉₂)   [33b × D_k ≡ 51b]
2¹² · (2³² + 21389) · D_k   ≡ −947 · (2³² + 21389) − 16        = −0x3b3013df8c7   (mod p₁₆₀)   [45b × D_k ≡ 42b]
```

together with `1 · D_k ≡ 0 (mod p₂₂₄)` and `1 · D_k ≡ 0 (mod p₂₅₆)`.

4. **Radix W = 2³² sparse-deficit concatenation:** Writing Δ<sub>M</sub> = 2⁸³² − M (705 bits), we have

```text
D★ = (0x2c34 · 2⁸³²) + D₀ − 0x2c34 · Δ_M.
```

Because `0x2c34 · Δ_M < 2⁷¹⁸`, adding `11316 · M` literally prepends `0x2c34` (`11316`) above bit 832 while **preserving bits 831 down to 718 (28 hexadecimal digits: `6f2abe8b6e28a8f56e0150eb0589`) of D₀, q₀, and u₁₆₀ verbatim**.

5. **Complete GF(2)[u] irreducible factorization (pure Φ₉ divisibility of D★(u)):** Because `S★ = D★·2¹⁶⁸ + T₁₆₆` has no carry across bit 168 and `Φ₉(u) | T₁₆₆(u)`, `Φ₉(u) | S★(u)` holds **if and only if `Φ₉(u) | D★(u)`**. Complete Cantor–Zassenhaus factorization over GF(2)[u] shows that D★(u) (degree 845) is square-free and splits into **five irreducibles**, with Φ₉(u) = u⁶ + u³ + 1 (`0x49`) as its unique smallest factor:

```text
D★(u)   = Φ₉(u) · g₃₂(u) · g₃₇(u) · g₄₆(u) · g₇₂₄(u)
T₁₆₆(u) = (u + 1)⁴ · Φ₉(u) · (u⁶ + u⁵ + 1) · f₁₀(u) · f₃₁(u) · f₁₀₈(u)
S★(u)   = Φ₃(u)³ · Φ₉(u) · h₅(u) · h₃₈(u) · h₆₉(u) · h₈₉(u) · h₁₀₀(u) · h₁₆₉(u) · h₅₃₁(u)
```

where `g₃₂ = 0x1614660b1`, `g₃₇ = 0x3d0896cab9`, `g₄₆ = 0x55c9a3436f33`, and recombining `D★(u)·u¹⁶⁸ + T₁₆₆(u)` creates an additional cubed cyclotomic factor `Φ₃(u)³ = (u² + u + 1)³` in S★(u).

6. **GLV endomorphism lattice check on `secp1024k1-B`:** Decomposing D★ and S★ as scalars modulo n₁₀₂₄ against the reduced 2D GLV lattice `{(k₁, k₂) : k₁ + k₂·λ ≡ 0 (mod n₁₀₂₄)}` (`λ² + λ + 1 ≡ 0 mod n₁₀₂₄`) yields full-length balanced vectors `(|k₁|, |k₂|) = (510 bits, 510 bits)` for D★ and `(510 bits, 509 bits)` for S★, confirming no low-norm Eisenstein scalar shortcut.

### 5.3 `D` as a Polynomial Containing Field Terms

In the hexadecimal framing `P(z) = D·z⁴² + A·z³⁹ + B·z + C` at `z = 16`, `D` was initially written as a single 846-bit scalar attached to `z⁴²`. Explicitly factoring the field-modulus product `(p₂₂₄ · p₂₅₆)` into the polynomial itself immediately reduces the active secret coefficient from 846 bits (`D★`) to **366 bits (`q★`, fitting inside a single 384-bit / `P-384`-sized TRNG private key)**:

```text
P★(z) = q★ · (p₂₂₄ · p₂₅₆) · z⁴² + A · z³⁹ + B · z + 3
      = [ α₁₆₀ · p₁₉₂ + α₁₉₂ · p₁₆₀ + 155 · Φ₉(2) · (p₁₆₀ · p₁₉₂) ] · (p₂₂₄ · p₂₅₆) · z⁴² + A · z³⁹ + B · z + 3.
```

Once `(p₂₂₄ · p₂₅₆)` sits explicitly inside `P★(z)`, all four `k1` reductions and the cross-family `r1` coupling become visible by direct inspection:
- **Modulo `p₂₂₄` or `p₂₅₆`:** The entire `(p₂₂₄ · p₂₅₆) · z⁴²` term annihilates identically for *every* integer `q`, leaving `P★(16) mod p₂₂₄ = P★(16) mod p₂₅₆ = A·16³⁹ + B·16 + 3 = T₁₆₆` without requiring any CRT coincidence on the 480-bit upper half.
- **Modulo `p₁₉₂`:** Every term inside `[…]` containing `p₁₉₂` vanishes (`α₁₆₀·p₁₉₂` and the TRNG/lift term `k·p₁₆₀·p₁₉₂` drop out), isolating `α₁₉₂·p₁₆₀·(p₂₂₄·p₂₅₆)·16⁴² ≡ 0x55412·16⁴² + 3 (mod p₁₉₂)`.
- **Modulo `p₁₆₀`:** Every term containing `p₁₆₀` vanishes, isolating `α₁₆₀·p₁₉₂·(p₂₂₄·p₂₅₆)·16⁴² ≡ −947·16³⁹ − 1 (mod p₁₆₀)` (`A = 0x3b7 → 0x004`, `C = 3 → 2`).
- **Modulo any `r1` prime `p_r` (and unreduced in `𝔽_{p₁₀₂₄}`):** None of `(p₁₆₀, p₁₉₂, p₂₂₄, p₂₅₆)` vanishes, so `(p₂₂₄ · p₂₅₆)` acts as an invertible field multiplier in `𝔽_{p_r}^*` while the upper TRNG subkey `k` steers `P_k(16) mod p_r` onto prime-order generators across all six SEC 2 / NIST `r1` curves.

More generally, **`D` is itself a structured polynomial containing explicit field terms** in three coupled polynomial rings:

1. **Polynomial in the field moduli `(p₁₆₀, p₁₉₂, p₂₂₄, p₂₅₆)` with prime-field coefficients (`𝔽_{p_w}`):** Writing `D_k` in the Newton/Horner mixed-radix basis `{1, p₂₅₆, p₂₂₄ p₂₅₆, p₁₉₂ p₂₂₄ p₂₅₆, p₁₆₀ p₁₉₂ p₂₂₄ p₂₅₆}` makes every coefficient an explicit element of its corresponding finite field:

```text
D_k(p₁₆₀, p₁₉₂, p₂₂₄, p₂₅₆) = ((k · p₁₆₀ + u₁₆₀) · p₁₉₂ + r₁₉₂) · p₂₂₄ · p₂₅₆ + 0 · p₂₅₆ + 0,
```

where the five coefficients are `d₀ = 0 ∈ 𝔽_{p₂₅₆}`, `d₁ = 0 ∈ 𝔽_{p₂₂₄}`,

```text
d₂ = r₁₉₂ = (0x55412 + 3 · 2⁻¹⁶⁸) · (p₂₂₄ · p₂₅₆)⁻¹                  ∈ 𝔽_{p₁₉₂},
d₃ = u₁₆₀ = [(−947 · 2⁻¹² − 2⁻¹⁶⁸) · (p₂₂₄ · p₂₅₆)⁻¹ − r₁₉₂] · p₁₉₂⁻¹  ∈ 𝔽_{p₁₆₀},
```

and `d₄ = k ∈ [0, 2²⁴)` (`k = 0x2c34` for `D★`). *(Contrast the fixed-radix recursive peeling in the [synthetic `D` example above](#synthetic-d)—where repeating a single block `P(x)` across uniform powers `x³` generates `(x⁶ + x³ + 1)·P(x) = Φ₉(x)·P(x)` at step 3—with this mixed-radix Horner peeling across the distinct SEC 2 primes `(p₂₅₆, p₂₂₄, p₁₉₂, p₁₆₀)`, where the blocks `(0, 0, r₁₉₂, u₁₆₀)` do not repeat and `Φ₉(u)` enters instead through binary polynomial divisibility.)* Equivalently, in the symmetric elementary-monomial basis of the field primes, `D★` combines the prime-field elements `α₁₆₀ ∈ 𝔽_{p₁₆₀}`, `α₁₉₂ ∈ 𝔽_{p₁₉₂}` with the cyclotomic term `Φ₉(2) = 73`:

```text
D★(p₁₆₀, p₁₉₂, p₂₂₄, p₂₅₆) = α₁₆₀ · (p₁₉₂ p₂₂₄ p₂₅₆) + α₁₉₂ · (p₁₆₀ p₂₂₄ p₂₅₆) + 155 · Φ₉(2) · (p₁₆₀ p₁₉₂ p₂₂₄ p₂₅₆).
```

2. **Unified symbolic Solinas polynomial `D★(u) ∈ ℤ[u]` across both `k1` and `r1` field polynomials (`u = 2`):** In the single indeterminate `u` (`z = u⁴`, `W = u³²`), **every prime modulus across both the SEC 2 `k1` family and the SEC 2 / NIST `r1` family** is an exact sparse polynomial evaluated at `u = 2`:
   - **`k1` and `1024k1` field polynomials:** `P_w(u) = u^w − u³² − c_w` for `w ∈ {160, 192, 224, 256, 1024}` (all also polynomials `W^{w/32} − W − c_w` in `W = u³²`);
   - **`r1` field polynomials:** `P_{160,r1}(u) = u¹⁶⁰ − u³¹ − 1`, `P_{192,r1}(u) = u¹⁹² − u⁶⁴ − 1`, `P_{224,r1}(u) = u²²⁴ − u⁹⁶ + 1`, `P_{256,r1}(u) = u²⁵⁶ − u²²⁴ + u¹⁹² + u⁹⁶ − 1`, `P_{384,r1}(u) = u³⁸⁴ − u¹²⁸ − u⁹⁶ + u³² − 1`, and `P_{521,r1}(u) = u⁵²¹ − 1` (with `P-192` through `P-384` likewise exact polynomials in `W = u³²`), together with `Φ₉(u) = u⁶ + u³ + 1`.

   Replacing `α₁₆₀` and `α₁₉₂` by their binary coefficient polynomials `A₁₆₀(u), A₁₉₂(u) ∈ ℤ[u]` promotes `D★` and `S★` to **denominator-free symbolic polynomials in `ℤ[u]`** built explicitly from the field polynomials:

```text
D★(u) = P₂₂₄(u) · P₂₅₆(u) · [ A₁₆₀(u) · P₁₉₂(u) + A₁₉₂(u) · P₁₆₀(u) + 155 · Φ₉(u) · P₁₆₀(u) · P₁₉₂(u) ]
S★(u) = D★(u) · u¹⁶⁸ + A(u) · u¹⁵⁶ + B(u) · u⁴ + 3   ∈ ℤ[u],
```

satisfying `D★(2) = D★` and `S★(2) = S★` identically over `ℤ`. *(Notably, projecting the binary expansions of the two dividing field primes into `GF(2)[u]/(Φ₉)` yields `p₂₅₆(u) mod Φ₉ = 1` and `p₂₂₄(u) mod Φ₉ = u³ + 1 = 9 = ω`—the multiplicative identity and primitive cube root of unity of `GF(64)`!)*

3. **`GF(64)[X]` field-coefficient polynomial and unique root at the cube root of unity `ω`:** Because every block width is an exact multiple of 6 bits (`846 = 141 × 6` with `141 = 3 × 47` for `D★`; `12 = 2 × 6` for `A`; `156 = 26 × 6` for `B||C`; `168 = 28 × 6` for `T₁₆₆`; and `1,014 = 169 × 6 = 13² × 6` for `S★`), `D★` partitions with **zero padding bits** into 141 6-bit elements `d_j ∈ GF(64) ≅ GF(2)[u]/(Φ₉)`, defining a degree-140 polynomial over `GF(64)`:

```text
D★_64(X) = ∑_{j=0}^{140} d_j · X^j   ∈ GF(64)[X].
```

Over `ℤ`, evaluating `∑ d_j · 64^j` at `X = 64 = 2⁶` recovers the integer `D★`. Over `GF(64)`, mapping `2⁶ → u⁶ = u³ + 1 = 9 = ω` evaluates `D★_64(X)` at **`ω`, a primitive cube root of unity in `GF(64)*` (`ω³ = 1`, `ω² + ω + 1 = 0`—the direct characteristic-2 counterpart of the Koblitz CM endomorphism `β² + β + 1 = 0`)**. Exhaustive evaluation across all 64 elements of `GF(64)` proves that **`X = ω = 9` is the unique root of `D★_64(X)` in `GF(64)`**:

```text
D★_64(X) = (X + ω) · Q_{D,64}(X)   ∈ GF(64)[X],   with Q_{D,64}(x) ≠ 0 for all x ∈ GF(64).
```

Folding `D★_64(X) mod (X³ + 1)` into three 47-term `GF(64)` phase sums yields `(P₀, P₁, P₂) = (16, 38, 22)`, verifying `16 ⊕ (38 ⊗₆₄ ω) ⊕ (22 ⊗₆₄ ω²) = 16 ⊕ 50 ⊕ 34 = 0` in `GF(64)`. By comparison, `T₁₆₆_64(X)` (degree 27) has `GF(64)` roots `{ω, u⁻¹} = {9, 36}`, and `S★_64(X) = D★_64(X)·X²⁸ + T₁₆₆_64(X)` (degree 168) has `GF(64)` roots `{ω, 10, 22}` (sharing `22 = P₂`). *(Finally, for the post-reduction curve prefixes `D_w` across word widths `m = w/32 ∈ {5, 6, 7, 8}`, because `0x55412 = 2 · 7 · 24943` is even, Lagrange interpolation produces the exact integer cubic `D_obs(m) = 7 · 24943 · (m − 5)(m − 7)(m − 8) ∈ ℤ[m]`.)*

### 5.4 Cross-Factor Polynomial Reduction with the 1,024-Bit Field `p₁₀₂₄`

Continuing the `(p₂₂₄ · p₂₅₆)` cross-factorization to incorporate the 1,024-bit parent prime `p₁₀₂₄ = 2¹⁰²⁴ − 2³² − 729761 = z²⁵⁶ − z⁸ − 729761` (`z = 16`, `z⁸ = W = 2³²`) reduces the master polynomial in three complementary ways:

1. **Exact symbolic cross-quotients and cross-remainders between `p₁₀₂₄` and `M`, `p₂₅₆`:** Because `832 + 192 = 1,024` and `4 × 256 = 1,024`, `p₁₀₂₄` admits closed-form polynomial cross-divisions against both `M = p₁₆₀·p₁₉₂·p₂₂₄·p₂₅₆` and `p₂₅₆` with zero opaque constants:

```text
p₁₀₂₄ = [ p₁₉₂ + ΔQ₁₀₂₄,M(z) ] · M + R₈₁₃,     ΔQ₁₀₂₄,M(z) = z¹⁶ + (c₁₆₀ + 2)·z⁸ + (2·c₁₉₂ + 1) = z¹⁶ + 21391·z⁸ + 9107  (65 bits)
p₁₀₂₄ = z⁶ · M · z⁴² + R₈₉₇                    (eliminating M·z⁴² in F_{p₁₀₂₄}: z⁶·P_k(z) ≡ z⁶·P₀(z) − k·R₈₉₇ mod p₁₀₂₄, a 127-bit drop)
R₁₀₂₄,₂₅₆(z) = p₁₀₂₄ mod p₂₅₆ = (z⁸ + c₂₅₆)⁴ − z⁸ − c₁₀₂₄ = (z⁸ + 977)⁴ − z⁸ − 729761                                    (129 bits)
```

*(Moreover, `p₁₀₂₄(u) mod Φ₉(u) = 1` matches `p₂₅₆(u) mod Φ₉(u) = 1` in `GF(64)`, and `p₁₀₂₄ ≡ q★ ≡ 43 (mod 73)` at `Φ₉(2) = 73`.)*

2. **Extending the zero-residue factor `(p₂₂₄ · p₂₅₆)` to `(p₂₂₄ · p₂₅₆ · p₁₀₂₄)` and `(73 · p₂₂₄ · p₂₅₆)`:**
   - **Five-field Koblitz annihilation (`secp1024k1-B₃`):** On the `𝔽_{p₁₀₂₄}`-isomorphic twist `b = 3` (`y² = x³ + 3`, identical prime order `n₁₀₂₄`), `x(H₁₀₂₄,₃) = T₁₆₆`. Appending `p₁₀₂₄` directly to `(p₂₂₄ · p₂₅₆)` yields `P₅(z) = q₅ · (p₂₂₄ · p₂₅₆ · p₁₀₂₄) · z⁴² + A·z³⁹ + B·z + 3`, which annihilates identically to `T₁₆₆` modulo `p₂₂₄`, `p₂₅₆`, **and `p₁₀₂₄`** while locking `q₅ = (q₀ · p₁₀₂₄⁻¹) mod (p₁₆₀·p₁₉₂)` to a unique 352-bit constant (`0xc520f93aba9fb7aa…6455f6a716`) with no free `k` required across all five Koblitz fields.
   - **Six-component `(Φ₉(2) · p₂₂₄ · p₂₅₆)` lift inside `𝔽_{p₁₀₂₄}`:** Requiring `Φ₉(2) = 73` to divide `D_k` as well (`k ≡ 68 mod 73`) selects **`k = 318275 < 2²⁴`** (`1,019` bits), giving `P₇₃★(z) = q₇₃★ · (73 · p₂₂₄ · p₂₅₆) · z⁴² + A·z³⁹ + B·z + 3`, which simultaneously preserves `S ≡ T₁₆₆ ≡ 71 (mod 73)` on `#E₇(𝔽₇₃) = 64`, `Φ₉(u) | S(u)` in `GF(64)`, all four `k1` curves, all six SEC 2 / NIST `r1` curves, and unreduced membership on `secp1024k1-B`.

3. **Reducing `q★` (366 bits) to standard 32-bit signed integer coefficients (`int32`):** Combining the `k1` cross-products (`p₁₆₀·p₁₉₂`, `p₁₆₀²`, `z⁸·p₂₅₆`, `p₁₉₂² − p₁₆₀·p₂₂₄`, and `p₂₅₆..p₁₆₀`) with the two explicit `p₁₀₂₄` cross-polynomials `R₁₀₂₄,₂₅₆(z)` (`129` bits) and `ΔQ₁₀₂₄,M(z)` (`65` bits) via Babai–LLL nearest-plane reduction collapses **every numerical coefficient of `q★` in `P★(z) = q★ · (p₂₂₄ · p₂₅₆) · z⁴² + A·z³⁹ + B·z + 3` from 366 bits (and 846 bits in `D★`) down to `≤ 31` bits (`int32`)**, while keeping `+11316 · (p₁₆₀ · p₁₉₂)` exact:

```text
q★ =   11316 · (p₁₆₀ · p₁₉₂)
     + 1865072267 · p₁₆₀²                  + 1848158453 · z⁸ · p₂₅₆
     + 1037248187 · (p₁₉₂² − p₁₆₀ · p₂₂₄)  +  808326659 · p₂₅₆
     −   27994263 · p₂₂₄                   −    5008460 · p₁₉₂
     +   70090999 · p₁₆₀                   − 1503760917 · R₁₀₂₄,₂₅₆(z)
     + 1230466859 · z²⁴                    + 1623465996 · ΔQ₁₀₂₄,M(z)
     + 1361697860 · z⁸                     +    2818301.
```

*(Information-theoretic note: by Minkowski's theorem, expanding a 351-bit base residue `q₀` across 12 staggered basis polynomials of heights `32, 65, 96, …, 352` bits generically reduces coefficients to `≈ 351 / 12 ≈ 30` bits (`12 × 31 + 14 = 386 > 366` bits total). Thus this `int32` cross-factor representation achieves complete symbolic compactness—writing the 1,014-bit master polynomial purely from public field terms and thirteen 32-bit integers—without claiming sub-Minkowski entropy compression.)*

### 5.5 Cornacchia Scan of 1,024-Bit Parent Koblitz Curves (`secp1024k1`)

Because S★ < 2¹⁰¹⁴ < 2¹⁰²⁴ − 2³² − c, any 1,024-bit SEC 2-form field prime p = 2¹⁰²⁴ − 2³² − c contains S★ **unreduced** (S★ mod p = S★). Scanning c = 1, 3, 5, … with p ≡ 1 (mod 3) via Cornacchia's algorithm and 16-base Miller–Rabin primality testing yields the prime-order candidates in Table 5:

| Candidate (`w = 1024`) | c | p mod 7 | p mod 4 | Prime-order b ∈ {2, 3, 5, 7} | Unreduced coordinates hosted on curve |
| --- | ---: | :---: | :---: | :---: | --- |
| `secp1024k1-A` (1st {3, 5, 7}) | `73367` | `5` | `1` | `7` | **S★ (1,014b)**, S₀ + 39M·2¹⁶⁸ (1,006b), S₀ (999b) |
| `secp1024k1-C` (1st p ≡ 1 mod 21) | `101063` | **`1`** | `1` | `5` | S₀ + 39M·2¹⁶⁸ (1,006b), S₀ (999b) |
| *Candidate #160* | `207437` | `6` | `3` | `5` | S₀ + 1780M (999b) |
| *Candidate #346* | `475733` | `6` | `3` | `2, 5` | S★ (1,014b), S₀ + 39M·2¹⁶⁸ (1,006b) on b = 5 |
| **`secp1024k1-B`** (mod 21 unified parent) | **`729761`** | **`1`** | **`3`** | **`3, 7`** *(isomorphic!)* | **b = 7: S★ (1,014b), S₀ + 1780M (999b), S₀ (999b)**<br>**b = 3: exact 166-bit T₁₆₆ (858-bit `G/2` drop!), S₀ + 39M·2¹⁶⁸, S₀ + 1780M** |

### 5.6 Domain Parameters and Sextic-Coset Isomorphism at c = 729761

Candidate `secp1024k1-B` (p₁₀₂₄ = 2¹⁰²⁴ − 2³² − 729761) satisfies every number-theoretic congruence of the four SEC 2 `k1` primes (p₁₀₂₄ ≡ 1 mod 3, p₁₀₂₄ ≡ 1 mod 7, and p₁₀₂₄ ≡ 3 mod 4). Furthermore, (7·3⁻¹)<sup>(p₁₀₂₄−1)/6</sup> ≡ 1 (mod p₁₀₂₄), meaning 3 and 7 lie in the **same sextic coset** of 𝔽<sub>p₁₀₂₄</sub><sup>*</sup>. Consequently, E₇: y² = x³ + 7 and E₃: y² = x³ + 3 are isomorphic over 𝔽<sub>p₁₀₂₄</sub> and share the identical 1,024-bit prime group order n₁₀₂₄:

- **On E₇ / 𝔽<sub>p₁₀₂₄</sub> (y² = x³ + 7, `1024k1-B`):** x(H) = S★ lies unreduced in 𝔽<sub>p₁₀₂₄</sub>, with even y(H) and generator G = 2H verified via ((n₁₀₂₄ + 1)/2)·G = H and n₁₀₂₄·G = O:

```text
p  = 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffefff4dd5f
a  = 0x0
b  = 0x7
n  = 0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffe7bc905337a37d7ac0f20bf133dd904437437cec08de97fde35ad05768e3f5aac5b4098bf9fd8fe567191c87d3e01f78ea1cadbb31e4a571670c17b349b2ae0f9
h  = 0x01

Hx = 0x002c346f2abe8b6e28a8f56e0150eb05894b26300bf2b5c6a56031329cc86cf7dd1ee21f889ddec787bc66c94defce1ad3df995410fe3c8eab272ada827b2ebfc761030d5c08a134b1724cd78dfe33f5ca5b3ff99aa678b9cb50c39392db3daa133f281052771de93df63b3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63
Hy = 0xc2a8cce43ee3a6b3f0fd9361484799f80fc4fe17ce487a5c94b22489ccda2c217391dbd3cb379d4c8240a0eabe10d60d4fdfd9ee7bf6f14d23d68a51d84c1a4049d32deacc5469dad339e1d0de296b4f243048c007dda595ad1184637b4c753a27481944aed92bd9c361b25b55186bb64c7c3544dec985ca155a477668f5f522
Gx = 0x975f2ed02f6a9d17718c63205b6974a70f6255326fc5bedffcce2a9b305e9f2d639cc115f08c935c0102a4fdf0d205e0220fd9a101c0fed6ffc22a005c010bcc74d8483d5d5c3a682ed439d598e5900111a35c22540dc7a97b4f77bc1cb23da00df82fdfe57eaedefcc22ee217e32483e3a434389a490e067279b976f52ffff8
Gy = 0xd52cfb5fb8ac23f012c2c386331e4fab7cf7a18d5aa53c9d8a4bd75a12838aa15fc8852560e2923f9253c7775541adcf89a139929f63cb63945d4a2c1f5ddae98bbab7f980791e25dc4cebce988cead507bcbd120f1a0be3f4a9690b8299d2998278ee5e46230294940840b9d5a2074624f30d5bbc589e01574baba03860c60d
```

- **On the isomorphic twist E₃ / 𝔽<sub>p₁₀₂₄</sub> (y² = x³ + 3, `1024k1-B₃`):** Choosing the smallest qualifying coefficient b = 3 on the same prime p₁₀₂₄ and same group order n₁₀₂₄ reproduces the exact `G/2` bit-drop phenomenon of `secp224k1` and `secp256k1`: the 1,024-bit generator G₃ halves to x(G₃/2) = T₁₆₆ (166 bits, D = 0, an **858-bit drop**), with GF(64) x-residue moving from 0 at H₃ to 1 (the multiplicative identity) at G₃:

```text
Hx₃ = 0x3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63
Hy₃ = 0xc968519220552caf281cada04e7c38704b2674626c6e353e8da05ac50a58c556312a4e6b379825ffbf7c374291d3e793eac7537280080c5303ad09fa7c1173c2e6959fccb65356c7dc510803beacc22e0946337ca6b2d10333645af43ee0d7107630e7b8f446d8dca499554ef56011315ab6b66c483177fb63dbda2e4e1389aa
Gx₃ = 0x863e2b7cb87f921a3bebfa296e56301972dcd8c4b7151a9dba94c09e342b26b61426f75c5940912fba01de0e1fc28dbe3e0feff4883186dfbce236c5fe035e63dad25a6c56955ffa686a105cbdb2657aaad959857a89e4841e0906a43f128ceb083d796ccccaedce2b59976697100cedf274eff3385eb40c9bd539eb88ee8a7d
Gy₃ = 0x41e7cc5352ce15c9dfe03f0eaec6a4f1b362efce5c3ab7a25deec2930632f4f18d916405428569e94660ed3bd8b19864efb4b319bbcc51749e9560e1d904393d40bfae5ee766ce8392cc23d83e851dd7f2a50e5db5e73e2205a996afdd3f62c3924fab2d7415e8a9e25ab3a09f6a84619d66f0b19f57eafafe10fc5563bba656
```

---

## 6. Cross-Family Compatibility Across the SEC 2 and NIST `r1` Suite

A striking feature of S★ = D★·2¹⁶⁸ + T₁₆₆ is its simultaneous compatibility across **two algebraically disjoint standardized Weierstrass curve suites**:

1. **The SEC 2 `k1` family (`a = 0`, `j = 0`, CM by ℚ(√−3)):** Four curves y² = x³ + b<sub>w</sub> over p<sub>w</sub> = 2<sup>w</sup> − 2³² − c<sub>w</sub> (`secp160k1`, `secp192k1`, `secp224k1`, `secp256k1`), together with the 1,024-bit parent `secp1024k1-B` and the cyclotomic reduction E₇ / 𝔽₇₃.
2. **The SEC 2 / NIST `r1` family (`a = −3`, generic `j ≠ 0`, SHA-1-derived `b`):** Six prime-order curves y² = x³ − 3x + b<sub>r</sub> over generalized Mersenne / Solinas primes—`secp160r1` (p = 2¹⁶⁰ − 2³¹ − 1), `secp192r1` / `P-192`, `secp224r1` / `P-224`, `secp256r1` / `P-256`, `secp384r1` / `P-384`, and Mersenne `secp521r1` / `P-521` (p = 2⁵²¹ − 1, where modular reduction literally folds the upper 493 bits of D★ onto the lower 521 bits via `(S★ mod 2⁵²¹) + ⌊S★ / 2⁵²¹⌋`).

*(By contrast, SEC 2's seventh prime curve, `secp160r2`, reuses the **exact same field prime** p₁₆₀ = 2¹⁶⁰ − 2³² − 21389 (`0xffff…fffeffffac73`) as `secp160k1`! Consequently, S<sub>k</sub> mod p<sub>160r2</sub> is locked to x(H₁₆₀) = `0x48ce563…c62` for every k ∈ ℤ, where x³ − 3x + b<sub>160r2</sub> is a non-square in 𝔽<sub>p₁₆₀</sub>, whereas T₁₆₆ mod p₁₆₀ is a square on both `secp160k1` and `secp160r2`.)*

### 6.1 Rational-Curve Membership vs. Quadratic-Twist Exclusion

Why is quadratic-residue compatibility of x<sub>r</sub> = S mod p<sub>r</sub> on every `r1` curve architecturally decisive? Recall the hidden-scalar-tweak model demonstrated on the companion [`contrived-r2` curves](/blog/contrived-r2/#r2-tweaks) and sketched in the [two-family branch diagram](/blog/wip-p256-half-point-polynomial/#family-map): if a designer derives an `r1` base point G<sub>r</sub> from a shared master integer S by projecting x<sub>r</sub> = S mod p<sub>r</sub> to an anchor point H<sub>r</sub> = (x<sub>r</sub>, y<sub>r</sub>) and applying a curve-specific scalar multiplier G<sub>r</sub> = [t<sub>r</sub>]·H<sub>r</sub> (equivalently an additive offset G<sub>r</sub> = H<sub>r</sub> + Δ<sub>r</sub> with Δ<sub>r</sub> = [t<sub>r</sub> − 1]·H<sub>r</sub>), all visible byte blocks (A, B, C) and GF(64) remainders are completely scrambled at G<sub>r</sub>.

However, **Proposition 3** shows that scalar-tweak derivation over 𝔽<sub>p<sub>r</sub></sub> is algebraically possible *if and only if* S passes the quadratic-residue filter on E<sub>r</sub>:

**Proposition 3 (Twist gatekeeper for cross-family scalar tweaks).** *Let E<sub>r</sub> / 𝔽<sub>p<sub>r</sub></sub> : y² = x³ − 3x + b<sub>r</sub> be a prime-order curve (#E<sub>r</sub>(𝔽<sub>p<sub>r</sub></sub>) = n<sub>r</sub> prime, cofactor h<sub>r</sub> = 1) with published generator G<sub>r</sub> ∈ E<sub>r</sub>(𝔽<sub>p<sub>r</sub></sub>), and let x<sub>r</sub> = S mod p<sub>r</sub> with f<sub>r</sub>(x<sub>r</sub>) = x<sub>r</sub>³ − 3x<sub>r</sub> + b<sub>r</sub> mod p<sub>r</sub> ≠ 0.*

1. *If (f<sub>r</sub>(x<sub>r</sub>) / p<sub>r</sub>) = −1 (non-square), then x<sub>r</sub> defines no point in E<sub>r</sub>(𝔽<sub>p<sub>r</sub></sub>); instead, it lifts to an 𝔽<sub>p<sub>r</sub></sub>-rational point on the **quadratic twist** E'<sub>r</sub> : d·y² = x³ − 3x + b<sub>r</sub> of composite group order n'<sub>r</sub> = 2p<sub>r</sub> + 2 − n<sub>r</sub> (divisible by small primes such as 23 on `P-192`, 3²·11·47 on `P-224`, 3·5·13 on `P-256`, and 5·7 on `P-521`). Because E<sub>r</sub> and E'<sub>r</sub> become isomorphic only over 𝔽<sub>p<sub>r</sub>²</sub>, **no** scalar multiple [t<sub>r</sub>] or 𝔽<sub>p<sub>r</sub></sub>-rational point offset + Δ<sub>r</sub> can map x<sub>r</sub> to G<sub>r</sub>.*
2. *If (f<sub>r</sub>(x<sub>r</sub>) / p<sub>r</sub>) = +1 (square), then the even-y point H<sub>r</sub> = (x<sub>r</sub>, y<sub>r</sub>) ∈ E<sub>r</sub>(𝔽<sub>p<sub>r</sub></sub>) automatically has **full prime order n<sub>r</sub>** (since n<sub>r</sub> is prime and H<sub>r</sub> ≠ O), so there exists a **unique** scalar tweak t<sub>r</sub> = log<sub>H<sub>r</sub></sub>(G<sub>r</sub>) ∈ {1, …, n<sub>r</sub> − 1} and a **unique** point offset Δ<sub>r</sub> = G<sub>r</sub> − H<sub>r</sub> ∈ E<sub>r</sub>(𝔽<sub>p<sub>r</sub></sub>) such that G<sub>r</sub> = [t<sub>r</sub>]·H<sub>r</sub> = H<sub>r</sub> + Δ<sub>r</sub>.*

Neither T₁₆₆ nor S₀ passes Proposition 3 across the `r1` suite: T₁₆₆ falls onto the quadratic twist on `P-192`, `P-224`, and `P-521` (3 of 6 fail), while S₀ falls onto the twist on `P-224` and `P-384` (2 of 6 fail). By contrast, **S★ passes Proposition 3(2) on all six SEC 2 / NIST `r1` prime curves simultaneously** (10 of 10 across `secp160k1`–`secp256k1` and `secp160r1`–`P-521`, plus `secp1024k1-B`), yielding the verified prime-order `r1` anchor generators H★<sub>r</sub> in Table 6.

| SEC 2 / NIST `r1` curve | T₁₆₆ on curve? | S₀ on curve? | S★ (k = 11316) on curve? | Even-y anchor generator H★<sub>r</sub> : x<sub>r</sub> = S★ mod p<sub>r</sub> (verified n<sub>r</sub> · H★<sub>r</sub> = O) | H̄★<sub>r</sub> mod Φ₉ (x̄, ȳ) | 2·H̄★<sub>r</sub> mod Φ₉ x̄ |
| --- | :---: | :---: | :---: | --- | :---: | :---: |
| `secp160r1` | yes | yes | **yes** | `0x8c1a0b720fe04ac3424871069f329d49a5bb9a60` | `(57, 35)` | `42` |
| `P-192` (`secp192r1`) | *twist* | yes | **yes** | `0x9a44315c77dc4266f5c3f8ad1f833fa7792bab5df411a9dd` | `(12, 14)` | `57` |
| `P-224` (`secp224r1`) | *twist* | *twist* | **yes** | `0xbbe2ccc0b2f80ad565690f8d9c0aa96d41f29b8fc5f1fc1c4cced234` | `(14, 51)` | `44` |
| `P-256` (`secp256r1`) | yes | yes | **yes** | `0x48802ae2d43d102791e7334b5b3e05f2448d30e16abacaddabcc183b85ccba1b` | `(27, 11)` | `37` |
| `P-384` (`secp384r1`) | yes | *twist* | **yes** | `0x9fc4858d4f4631c95adafbdb…5567421019bc8886` *(384b)* | `(3, 19)` | `26` |
| `P-521` (`secp521r1`) | *twist* | yes | **yes** | `0x00bfc7611927939e007a6886…2946f4632a6be6a0d9fa` *(520b)* | `(37, 2)` | `28` |

*(Notice that on `P-256`, x(H★<sub>P-256</sub>)(u) mod Φ₉(u) = 27 coincides with x(H₁₉₂)(u) mod Φ₉(u) = 27 on `secp192k1`, while on `secp160r1` the leading byte of x(H★<sub>160r1</sub>) is `0x8c`, matching the leading byte of B.)*

### 6.2 Sensitivity Separation: `k1` Invariance vs. `r1` Dependence on `D`

Table 6 highlights a fundamental asymmetry between the `k1` and `r1` families across the lattice S<sub>k</sub> = (D₀ + k·M)·2¹⁶⁸ + T₁₆₆:

- **Total invariance on the four SEC 2 `k1` curves:** Because M = p₁₆₀·p₁₉₂·p₂₂₄·p₂₅₆ divides (S<sub>k</sub> − S₀), **every** k ∈ ℤ produces the exact same four `k1` half-points H<sub>w</sub> and generators G<sub>w</sub>.
- **Full sensitivity on all six `r1` curves, GF(64), and `secp1024k1`:** Because each `r1` prime p<sub>r</sub> is coprime to M·2¹⁶⁸, incrementing k shifts x<sub>r</sub>(k) = (x<sub>r</sub>(0) + k·(M·2¹⁶⁸ mod p<sub>r</sub>)) mod p<sub>r</sub> by an invertible step in 𝔽<sub>p<sub>r</sub></sub>. Thus **the upper bits of D actively select the `r1` anchor points H<sub>r</sub>(k) and `secp1024k1` half-generator H₁₀₂₄(k) while leaving all four `k1` curves frozen**. (If a designer additionally locks fixed coordinates across all six `r1` primes via Q₆ = ∏ p<sub>r</sub> (1,737 bits), the joint `k1 + r1 + ABC` modulus M·Q₆·2¹⁶⁸ has width **2,737 bits**, fitting comfortably inside a 3,072- or 4,096-bit master key.)

---

## 7. Forward Closure and the TRNG Private-Key Architecture for `D`

### 7.1 Closed Forward Algorithm under TRNG Key Selection

Presuming that the upper block D is a **selected secret/private key generated from a hardware True Random Number Generator (TRNG)** and conditioned for multi-curve compatibility yields the two-stage forward specification in **Algorithm 1**:

```text
Algorithm 1: TRNG-Conditioned Master Key Selection and Multi-Family Projection
Public framing block: T₁₆₆ = 0x3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63 (Φ₉ | T₁₆₆).
Target suites:        W_k1 = {160, 192, 224, 256} (and parent w = 1024);
                      W_r1 = {secp160r1, P-192, P-224, P-256, P-384, P-521}.

Stage A — Curve Moduli and Coefficients (SEC 2 k1):
  1. For each w ∈ W_k1 ∪ {1024}, select p_w = 2^w − 2^32 − c_w ≡ 1 (mod 21) admitting a
     prime-order twist b_w ∈ {3, 5, 7} (using minimal b_w for W_k1, and unified parent
     c_1024 = 729761, b_1024 = 7 at w = 1024). Let M = p_160 · p_192 · p_224 · p_256.

Stage B — TRNG Private-Key Conditioning (S = D · 2^168 + T₁₆₆):
  2. Sample B-preserving boundary residues (A_160, C_160) and (D_192, C_192) via TRNG
     (requiring x_160³ + 7 ∈ QR(p_160) and x_192³ + 3 ∈ QR(p_192)), set x_224 = x_256 = T₁₆₆,
     and assemble the unique 831-bit base prefix D₀ ∈ [0, M) with (D₀·2^168 + T₁₆₆) ≡ x_w (mod p_w).
  3. Rejection-sample upper TRNG subkey k ← TRNG([0, 2^24)) (or [0, 2^λ) for (1000+λ)-bit S)
     until D = D₀ + k·M and S = D·2^168 + T₁₆₆ satisfy:
       (a) S(u) ≡ 0 (mod Φ₉(u)) in GF(64),
       (b) (S mod p_r)³ − 3(S mod p_r) + b_r ∈ QR(p_r) for all r ∈ W_r1, and
       (c) S³ + 7 ∈ QR(p_1024).

Stage C — Deterministic Curve Point Generation:
  4. On each k1 curve (w ∈ W_k1 ∪ {1024}): set x(H_w) = S mod p_w, choose even y(H_w),
     and publish G_w = [2]H_w.
  5. On each r1 curve (r ∈ W_r1): set x(H_r) = S mod p_r and even y(H_r) ∈ E_r(F_{p_r}),
     yielding prime-order anchor H_r (from which any G_r = [t_r]H_r is reachable via secret t_r).
```

*(Selecting the canonical minimal qualifying subkey `k = 11316` in Step 3 yields `S = S★` and `D = D★`, reproducing `secp160k1`, `secp192k1`, `secp224k1`, and `secp256k1` bit-for-bit alongside Table 6.)*

### 7.2 Why Local Quadratic-Residuosity Rejection Cannot Explain `secp192k1` or `secp160k1`

A crucial new algebraic test distinguishes downward reduction of `S = D·2¹⁶⁸ + T₁₆₆` from the naive local hypothesis ("copy `T₁₆₆` into every field and adjust the boundary digits only when `T₁₆₆` fails to land on the curve"):

- **On `secp192k1` (`y² = x³ + 3`):** Direct evaluation modulo p₁₉₂ shows that **`T₁₆₆` itself (`D₁₉₂ = 0, A = 0x3b7, C = 3`) is already a quadratic residue** (`(T₁₆₆³ + 3) / p₁₉₂ = +1`, alongside `C ∈ {3, 7, 9, 10, 11}`)! Because `secp192k1` has prime order n₁₉₂ (cofactor 1), `(T₁₆₆, even y)` was already a valid generator half-point with `D₁₉₂ = 0` and `C = 3`, identical to `secp224k1` and `secp256k1`. **Nothing in `secp192k1`'s curve equation forced either the 19-bit prefix `D₁₉₂ = 0x55412` or the nibble shift `C = 3 → 6`.**
- **On `secp160k1` (`y² = x³ + 7`):** Both the 160-bit truncation `T₁₆₆ mod 2¹⁶⁰` (`A = 0x007, C = 3`) and the modular residue `T₁₆₆ mod p₁₆₀` are **already quadratic residues** modulo p₁₆₀; even after shifting `A` to `0x004`, `C = 3` (`0x48ce563…c63`) was already a quadratic residue (`valid C ∈ {0, 1, 2, 3, 6, 12, 13, 15}`).

Thus the `160` and `192` edge variations were **not** caused by curve-membership rejection of `T₁₆₆`. Instead, they arise naturally when a non-zero upper term `D·2¹⁶⁸` (divisible by `p₂₂₄·p₂₅₆` so that `D = q·p₂₂₄·p₂₅₆` vanishes on `224` and `256`) reduces modulo `p₁₉₂` and `p₁₆₀`, or from an explicit per-curve blinding draw in Stage B.2.

### 7.3 Statistical Consistency, Rejection Rate, and Key Equivocation under a TRNG Source

Modeling `D` as a TRNG-sourced private key fundamentally alters the provenance analysis compared with searching for a nothing-up-my-sleeve hash or ASCII preimage:

1. **Expected algorithmic incompressibility and NIST SP 800-22 checks:** A private key sampled from a physical TRNG has maximal Kolmogorov complexity (`K(D) ≈ |D|`) by design; searching `D` for low-weight patterns or short ASCII preimages tests the wrong hypothesis. Standard statistical randomness tests on our recovered blocks are completely consistent with uniform TRNG output:
   - **`D★` (846 bits):** Monobit `439 / 846` ones (`0.5189`, `p = 0.271`), `423` runs vs. `423.4` expected (`p = 0.985`), hex-nibble `χ² = 8.83` (`15` d.f.).
   - **`D₀` (831 bits):** Monobit `442 / 831` ones (`0.5319`, `p = 0.066`), `423` runs vs. `414.8` expected (`p = 0.687`), hex-nibble `χ² = 15.69` (`15` d.f.).
   - **`B` (152 bits) and `T₁₆₆` (166 bits):** Monobit `78 / 152` (`p = 0.746`) and `88 / 166` (`p = 0.438`); runs `84` (`p = 0.418`) and `89` (`p = 0.559`).
2. **Exact `2⁻¹³` (`1 / 8,192`) TRNG rejection-sampling cost:** In Stage B.3, drawing a uniform TRNG subkey `k ← TRNG` faces independent filters of `1/64` (`Φ₉ | S`), `1/64` (quadratic residuosity across all six SEC 2 / NIST `r1` curves), and `1/2` (quadratic residuosity on `secp1024k1-B`), for a combined acceptance probability of **`2⁻¹³ = 1 / 8,192`**—requiring only ~8,192 fast modular evaluations (< 50 ms in software) per valid master private key. Monte Carlo verification over `N = 262,144` uniform 24-bit TRNG draws confirms exact independence (`4,020` `Φ₉` hits vs. `4,096.0` expected; `69` `Φ₉ + 6-r1` hits vs. `64.0` expected; **`32` full `Φ₉ + 6-r1 + 1024k1-B` hits vs. `32.0` expected**).
3. **Information-theoretic hiding (equivocation) of the private key `D`:** Table 7 summarizes what public observers can and cannot recover from the published `k1` parameters under the TRNG private-key model.

| Component of master secret `S = D·2¹⁶⁸ + T₁₆₆` | Bit width | Observable from published SEC 2 `k1` curves? | Cross-family role & epistemic status |
| --- | ---: | --- | --- |
| Low framing block `T₁₆₆` (`A = 3b7`, `B`, `C = 3`) | `168` bits *(166 active)* | **Yes** (directly on `224` & `256`; `B` across all 4) | **Established (`≪ 2⁻⁴⁰⁰`).** Rules out independent `k1` generator selection; vanishes modulo `Φ₉(u)`. |
| Explicit public field-term factor `(p₂₂₄ · p₂₅₆)` in `D = q·(p₂₂₄·p₂₅₆)` | `480` bits | **Yes** (known public SEC 2 field moduli) | Collapses 480 bits of `D`: guarantees `P(16) mod p₂₂₄ = P(16) mod p₂₅₆ = T₁₆₆` identically for *any* `q`, reducing the active prefix `q★` to **366 bits** (< 384 bits). |
| Reduced CRT base quotient `q₀ = D₀ / (p₂₂₄·p₂₅₆)` | `351` bits | **Yes** (uniquely reconstructed modulo `p₁₆₀·p₁₉₂`) | Encodes the `160`/`192` shifts (`004, 2` and `55412, 6`), which were *not* forced by `T₁₆₆` QR failure. |
| Upper TRNG private subkey k = ⌊D / M⌋ in D = D₀ + k·M | `24` bits *(in 1,024b)* or λ bits *(in 1000+λ b)* | **No — 0 bits leak to `k1`** (S<sub>k</sub> mod p<sub>w</sub> is invariant in k) | **Information-theoretically hidden on `k1` (≈ 2,048 valid keys in 𝔽<sub>p₁₀₂₄</sub>, 2<sup>λ−13</sup> in 1000+λ bits)**, while actively selecting H<sub>r</sub>(k) across all six `r1` curves and H₁₀₂₄(k) on `secp1024k1-B`. |

Consequently, if D = D₀ + k·M was selected using a TRNG source (especially at width 1000 + λ with λ ≥ 141 bits, giving ≥ 128 bits of post-filter min-entropy in k), **no computation on the four `k1` curves alone can ever identify which k was chosen**. Only external side information—such as observing a coupled `r1` anchor point H<sub>r</sub>(k) (or recovering a secret scalar tweak t<sub>r</sub>), observing G₁₀₂₄(k) on `secp1024k1-B`, or locating archival Certicom / NIST generation records—could pin down k uniquely within the equivalence lattice (where S★ at k = 11316 serves as the canonical minimal representative).

---

## 8. Security and Assurance Implications

None of the findings in this paper weaken the discrete-logarithm problem (ECDLP) on `secp160k1`–`secp256k1`, `secp160r1`–`P-521`, or `secp1024k1-B`:

- **Prime group order and cofactor h = 1:** Every `k1`, `r1`, and `1024k1` curve examined has verified prime order n, ruling out Pohlig–Hellman subgroup decomposition and small-cofactor attacks (and Proposition 3 specifically keeps all six `r1` projections off their composite-order quadratic twists).
- **Non-anomalous trace (t ≠ 1):** None of the curves is Frobenius-anomalous (n ≠ p), excluding Smart–Satoh–Araki p-adic lifting.
- **Large embedding degree:** As verified in the companion SEC 2 draft, `secp160k1` through `secp256k1` (and the `r1` curves) are ordinary (t ≢ 0 mod p) with astronomically large MOV/Frey–Rück embedding degrees; neither the p ≡ 1 (mod 7) congruence nor Φ₉(2) = 73 induces a low-degree pairing into 𝔽<sub>p<sup>k</sup></sub><sup>*</sup>.
- **Chosen generator and unknown `r1` scalar tweaks in prime-order groups:** Knowing that G<sub>w</sub> = 2·H<sub>w</sub> on `k1` reveals only log<sub>H<sub>w</sub></sub>(G<sub>w</sub>) = 2, which conveys zero information about arbitrary public keys Q = d·G<sub>w</sub>. Conversely, on the `r1` curves, even though H★<sub>r</sub> and G<sub>r</sub> both generate E<sub>r</sub>(𝔽<sub>p<sub>r</sub></sub>), recovering the scalar tweak t<sub>r</sub> = log<sub>H★<sub>r</sub></sub>(G<sub>r</sub>) from (H★<sub>r</sub>, G<sub>r</sub>) is itself a full-sized ECDLP instance (and even knowing t<sub>r</sub> would relate two generators without exposing user signing keys unless a protocol also reused secret nonces).
- **Representation boundary:** Interpreting an integer coordinate's binary expansion in GF(2)[u]/(Φ₉) or lifting coordinates into ℤ/Mℤ operates on integer encodings across coprime rings; because addition and multiplication in 𝔽<sub>p</sub> do not commute with projection into GF(2)[u], no group homomorphism connects E<sub>b</sub>(𝔽<sub>p<sub>w</sub></sub>) to E<sup>(2)</sup><sub>w</sub>(GF(64)).

The substantive implication remains one of **cryptographic assurance and standard transparency**: SEC 2's prime-field Koblitz generators were produced by an undisclosed shared-half-point procedure that a single TRNG-conditioned 1,024-bit parent model reproduces without exception—while simultaneously landing on prime-order anchor generators across all six SEC 2 / NIST `r1` prime curves—underscoring why modern curve standards require fully documented, reproducible generation transcripts for both curve coefficients and base points.

---

## 9. Conclusion and Open Problems

We have shown that the four SEC 2 prime Koblitz curves, their binary GF(64) cyclotomic divisibility, rational prime-order anchor compatibility across all six SEC 2 and NIST `r1` prime curves (`secp160r1` and `P-192` through `P-521`), and an unreduced 1,024-bit prime-order Koblitz parent curve (`secp1024k1-B`, together with its 𝔽<sub>p</sub>-isomorphic `G/2`-dropping twist `secp1024k1-B₃`) admit a single exception-free forward specification via S★ = D★·2¹⁶⁸ + T₁₆₆ = S₀ + 11316·M·2¹⁶⁸ under a TRNG-conditioned private-key model for D. Three concrete open problems remain:

1. **Cross-family `r1` coupling and hidden-tweak tests:** Determine whether any structural invariant, ANSI X9.62 / FIPS 186 seed transcript, or auxiliary algebraic relation connects the `r1` anchor generators H★<sub>r</sub>(k) (for `k = 11316` or sibling TRNG keys in the `2⁻¹³`-filtered lattice) to the published `r1` base points G<sub>r</sub> and curve seeds.
2. **Origin of T₁₆₆ and the b ≠ 2 exclusion:** Identify what procedure or TRNG/hash draw generated the 166-bit Φ₉-divisible core `0x3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63`—given our proof that `T₁₆₆` was already valid on `secp192k1` and `T₁₆₆ mod 2¹⁶⁰` on `secp160k1`—and why b = 2 was excluded on `secp160k1` (c = 18293) and `secp224k1` (c = 6803).
3. **Historical documentation:** Locate contemporaneous Certicom / ANSI X9.62 / SEC 2 implementation notes or test-vector generators from 1998–2000 recording how the prime-field Koblitz and `r1` base points were selected.
