---
title: "A Unified 1,024-Bit Generative Model for the SEC 2 Prime-Field Koblitz Curves"
seo_title: "Unified 1,024-Bit SEC 2 Koblitz Model | Rick Mark-Penwell"
date: "2026-12-18 17:30:00 -0700"
last_modified_at: 2026-12-23
permalink: /research/unified-1024-bit-koblitz-construction/
description: "A paper presenting the field-eliminating master polynomial for the SEC 2 prime Koblitz curves, 1,024-bit parent domain parameters, cross-family r1 anchor compatibility, and ECC security analysis."
research: true
tags:
  - cryptography
math: true
pdf: /assets/papers/unified-1024-bit-koblitz-construction.pdf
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
  - curve25519-2006
  - montgomery-1987
  - young-yung-1996
  - shumow-ferguson-2007
  - elligator-2013
  - bxa-crypto-rule-2000
  - anthropic-endring-2026
  - curve-walk
  - ecc-curve-research
  - {"title": "An Undisclosed Generation Procedure in the SEC 2 Prime Koblitz Curves", "url": "/blog/undisclosed-generation-procedure-sec-2-prime-koblitz-curves/", "type": "post"}
  - {"title": "Concealment, Not Security: the Free Generator and the Verifiably-Random Coefficient", "url": "/blog/concealment-not-security-free-generator/", "type": "post"}
  - {"title": "The 19 bytes shared by four k1 half-points", "url": "/blog/wip-p256-half-point-polynomial/", "type": "post"}
  - {"title": "Contrived r2: hiding shared half-points behind scalar tweaks", "url": "/blog/contrived-r2/", "type": "post"}
  - {"title": "The ITAR Escrow Postulate: Curve25519, Asymmetric NOBUS Anchors, and a Cross-Curve Audit of S★", "url": "/blog/itar-escrow-postulate-curve25519-and-cross-curve-s-audit/", "type": "post"}
---
<div class="paper-bar">
  <div class="paper-bar-meta"><strong>Version 0.5</strong> · Dec 23, 2026 · <a href="/research/ecc-curve-research/">ECC Research Archive</a><br>• <strong>GitHub Repository:</strong> <a href="https://github.com/rickmark/curve-walk" rel="noopener">https://github.com/rickmark/curve-walk</a></div>
  <div class="paper-bar-links">
    <a class="paper-pill paper-pill-primary" href="/assets/papers/unified-1024-bit-koblitz-construction.pdf">↓ Download PDF</a>
    <a class="paper-pill" href="/assets/papers/unified-1024-bit-koblitz-construction.tex">LaTeX (.tex)</a>
    <a class="paper-pill" href="/research/interactives/field-cone/">Field Cone ↗</a>
    <a class="paper-pill" href="/research/interactives/cross-field-torus/">Cross-Field Clutch ↗</a>
    <a class="paper-pill" href="/research/interactives/k1-projections/">Interactive Torus ↗</a>
    <a class="paper-pill" href="https://github.com/rickmark/curve-walk" rel="noopener">GitHub Repo ↗</a>
  </div>
</div>

## Abstract

The four prime-field Koblitz curves standardized in SEC 2 (`secp160k1`, `secp192k1`, `secp224k1`, and `secp256k1`) exhibit three regularities: every field prime $p_w = 2^w - 2^{32} - c_w$ satisfies $p_w \equiv 1 \pmod{21}$ rather than only the complex-multiplication requirement $p_w \equiv 1 \pmod{3}$; every curve coefficient $b_w$ is labeled by an odd prime in $\{3, 5, 7\}$ (on `secp160k1`, `secp192k1`, and `secp256k1`, $y^2 = x^3 + 2$ has composite order, whereas on `secp224k1`, $5 \cdot 2^{-1} \in (\mathbb{F}_{p_{224}}^*)^6$ makes $y^2 = x^3 + 2$ and $y^2 = x^3 + 5$ $\mathbb{F}_{p_{224}}$-isomorphic of identical prime order $n_{224}$, so no distinct prime-order curve at $b = 2$ was ever passed over); and halving each published base point $G_w$ in its prime-order group yields a point $H_w = \tfrac{n_w + 1}{2} G_w$ with even $y(H_w)$ whose $x$-coordinate shares a fixed 152-bit block $B$ across all four fields and an identical 166-bit integer $T_{166}$ on `secp224k1` and `secp256k1` (divisible as a binary polynomial over $\mathrm{GF}(2)$ by $\Phi_9(u) = u^6 + u^3 + 1$), while differing on `secp192k1` (`D = 0x55412`, `C = 6`) and `secp160k1` (`A = 0x004`, `C = 2`).

We present a closed generative specification grounded in a 1,014-bit master polynomial $P^\star(z) = q^\star (p_{224} \cdot p_{256}) z^{42} + A z^{39} + B z + 3$ evaluated at $z = 16$ ($S^\star = P^\star(16) = S_0 + 11316 \cdot M \cdot 2^{168}$, where $M = p_{160} p_{192} p_{224} p_{256}$), paired with a 1,024-bit parent prime-order Koblitz curve (`secp1024k1-B`, $p_{1024} = 2^{1024} - 2^{32} - 729761 \equiv 1 \pmod{21}$, $y^2 = x^3 + 7$). Explicit inclusion of the field-modulus factor $(p_{224} \cdot p_{256})$ annihilates the upper 846-bit prefix $D^\star = q^\star (p_{224} p_{256})$ identically modulo $p_{224}$ and $p_{256}$, cancels $B$ completely from $D_0$, compresses the active prefix to a 366-bit integer $q^\star$, and isolates the orthogonal `secp160k1` and `secp192k1` boundary terms. Under modular reduction $x(H_w) = S^\star \bmod p_w$, even-$y$ selection, and doubling $G_w = 2 H_w$, this single polynomial reproduces all four SEC 2 `k1` curves with zero exceptions, holds $x(H_{1024}) = S^\star$ unreduced in $\mathbb{F}_{p_{1024}}$ (while its $\mathbb{F}_{p_{1024}}$-isomorphic twist $b = 3$ hosts $T_{166}$ directly with an 858-bit $G/2$ drop), and projects onto full prime-order points across **all six** SEC 2 and NIST `r1` prime curves (`secp160r1` and `P-192` through `P-521`), avoiding their composite-order quadratic twists.

We further prove with zero fitted parameters that $T_{166}$ was *already* a quadratic residue on `secp192k1` (and $T_{166} \bmod 2^{160}$ on `secp160k1`), ruling out local curve-membership rejection as the cause of the `160`/`192` boundary shifts. Modeling $D = D_0 + k M$ as a conditioned hardware-TRNG private key shows that the upper 24-bit subkey $k$ leaks zero bits to the four `k1` curves while steering `r1` and `secp1024k1-B`, and lattice checks across both the 1,024-bit cross-factor basis and the GLV endomorphism ring confirm no sub-Minkowski or discrete-logarithm weakness on any curve examined. Companion verification code is available at [https://github.com/rickmark/curve-walk](https://github.com/rickmark/curve-walk).

---

## 1. Introduction

Standardized elliptic curves span a clear spectrum of parameter rigidity. Deterministic specifications such as Brainpool (RFC 5639) and curves satisfying the SafeCurves criteria derive curve coefficients and generators verifiably from compact nothing-up-my-sleeve constants, leaving minimal room for undisclosed parameter tuning. The NIST prime-field `r1` curves in FIPS 186-5 and SP 800-186 occupy an intermediate tier, publishing 160-bit seeds that certify each curve coefficient $b$ via SHA-1 while leaving seed selection and base-point provenance undocumented. The four prime-field Koblitz (`k1`) curves in SEC 2—`secp160k1`, `secp192k1`, `secp224k1`, and `secp256k1`, the last securing Bitcoin and related systems—publish neither seeds nor base-point derivations.

Independent public observations in the Bitcoin and cryptography community (including discussions by Greg Maxwell, Pieter Wuille, and Johannes Zweng) established that halving `secp256k1`'s generator $G$ in its prime-order group yields an anomalously compact 166-bit $x$-coordinate $T_{166} = \texttt{0x3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63}$ shared verbatim with `secp224k1`, and that all four SEC 2 `k1` half-points $H_w = G_w / 2$ share a 152-bit middle substring $B$.

**Prior observation.** Johannes Zweng was the first to document that the same 152-bit block appears in the half-points of all four `k1` curves, in [an answer on Bitcoin Stack Exchange dated April 28, 2022](https://bitcoin.stackexchange.com/questions/113116/how-is-the-generator-point-g-chosen-in-the-secp256k1-curve-used-in-bitcoin). This paper's contribution is an account of what produces that block: the CRT master integer S★ = P★(16) and the parent curve `secp1024k1-B`, from which all four `k1` generators follow by reduction modulo each curve's prime and one doubling. The hypothesis that the four half-point values are residues of one larger integer was set out in our companion draft of November 11, 2026 ([An Undisclosed Generation Procedure in the SEC 2 Prime Koblitz Curves](/blog/undisclosed-generation-procedure-sec-2-prime-koblitz-curves/)), cited here as a record of when it was stated, not as a claim of priority.

Our companion papers reconstructed the `k1` prime and twist selection rule ($p_w \equiv 1 \pmod{21}$, minimal odd-prime coset representative $b_w \in \{3, 5, 7\}$, and 4-of-4 even $y(H_w)$ parity—noting that coefficient classes live in $\mathbb{F}_{p_w}^* / (\mathbb{F}_{p_w}^*)^6$ whereas the halving scalar $2$ lives in $(\mathbb{Z}/n_w\mathbb{Z})^*$ with $n_w \neq p_w$, and that on `secp224k1` $b = 2$ and $b = 5$ lie in the same sextic coset rather than representing a skipped distinct curve) and noted that $T_{166}$, read as a binary polynomial in $\mathrm{GF}(2)[u]$, is divisible by the ninth cyclotomic polynomial $\Phi_9(u) = u^6 + u^3 + 1$. Nothing in standard curve generation—neither $j = 0$ complex multiplication, the 32-bit Solinas prime form, nor the $p_w \equiv 1 \pmod{21}$ filter—requires two curves over distinct primes to have half-points $G_w / 2$ with the same $x$-coordinate; that cross-field overlap had to be placed there deliberately. Crucially, **what carries empirical provenance information is upstream of any master integer $S$**: the verbatim 166-bit $T_{166}$ match across `secp224k1` and `secp256k1`, the 152-bit block $B$ shared across all four `k1` curves, $\Phi_9(u) \mid T_{166}(u)$, and the unforced `secp160k1`/`secp192k1` boundary shifts (`0x004`, `0x55412`, and low nibbles $2, 6, 3, 3$). The shared blocks are the evidence; the master polynomial $S^\star = P^\star(16)$ constructed below is the closed-form CRT bookkeeping that accounts for them in one expression (while `r1` compatibility selects an upper subkey $k$ among $\approx 2{,}048$ valid indices in $[0, 2^{24})$, establishing constructive feasibility rather than a group map connecting curve points).

### Contributions

1. **Field-eliminating polynomial formulation of the master source (Section 3).** Within the 24-bit CRT lattice $S_k = S_0 + k M \cdot 2^{168} < p_{1024}$ preserving all four `k1` half-point residues and the low 168-bit $(A, B, C)$ block, we isolate $S^\star = P^\star(16)$ at $k = 11316$. Factoring $(p_{224} \cdot p_{256})$ explicitly into $P_k(z)$ eliminates 480 bits of field moduli identically on `secp224k1` and `secp256k1`, cancels $B$ completely from $D_0$, decomposes the remaining 366-bit quotient $q^\star$ orthogonally across $(p_{160}, p_{192})$, and reduces $q^\star$ against Solinas and $p_{1024}$ cross-factors into thirteen `int32` scalars while confirming full-entropy GLV and Minkowski lattice norms.
2. **1,024-bit parent SEC 2 Koblitz domain parameters (Section 4).** We construct `secp1024k1-B` ($p_{1024} = 2^{1024} - 2^{32} - 729761 \equiv 1 \pmod{21}$, $b = 7$), which holds $x(H_{1024}) = S^\star$ unreduced at prime order $n_{1024}$, and show that its $\mathbb{F}_{p_{1024}}$-isomorphic twist $b = 3$ (`secp1024k1-B₃`, identical prime order $n_{1024}$) accepts $T_{166}$ directly (an 858-bit $G \to G/2$ drop, extending field annihilation to $(p_{224} \cdot p_{256} \cdot p_{1024})$).
3. **Cross-family rational-curve compatibility across all six SEC 2 / NIST `r1` prime curves (Section 5).** We prove the quadratic-twist gatekeeper governing hidden scalar tweaks $G_r = [t_r] H_r$ on prime-order $a = -3$ curves and verify that $S^\star$ projects onto full prime-order generators across all six `r1` curves (`secp160r1`, `P-192`, `P-224`, `P-256`, `P-384`, `P-521`), demonstrating constructive cross-family feasibility while bounding its statistical interpretation by the $2^{-13}$ filter density over $[0, 2^{24})$.
4. **Falsification of local $T_{166}$ QR rejection, TRNG private-key equivocation, and ECC security assessment (Sections 6–7).** We show that $T_{166}$ was already a valid curve $x$-coordinate on `secp192k1` (and $T_{166} \bmod 2^{160}$ on `secp160k1`), formalize the TRNG private-key model for $D = D_0 + k M$ in which $k$ is information-theoretically hidden from `k1` observers, and verify that none of these algebraic structures degrades ECDLP security.

---

## 2. Preliminaries and Reconstructed SEC 2 `k1` Regularities

### 2.1 Prime-Field Koblitz Curves ($j = 0$) and CM Endomorphism

A SEC 2 prime-field Koblitz curve is a short Weierstrass curve of $j$-invariant $0$,

$$E_b / \mathbb{F}_p : \quad y^2 = x^3 + b \qquad (b \in \mathbb{F}_p^*), \tag{1}$$

over a prime $p \equiv 1 \pmod{3}$. A primitive cube root of unity $\beta \in \mathbb{F}_p \setminus \{1\}$ defines the efficiently computable endomorphism $\varphi(x, y) = (\beta x, y)$ of ring $\mathbb{Z}[\tfrac{1 + \sqrt{-3}}{2}] \subset \mathbb{Q}(\sqrt{-3})$, enabling Gallant–Lambert–Vanstone (GLV) scalar multiplication via eigenvalues $\lambda \bmod n$ satisfying $\lambda^2 + \lambda + 1 \equiv 0 \pmod{n}$. Writing $4p = L^2 + 27 B_{\mathrm{CM}}^2$ ($L, B_{\mathrm{CM}} \in \mathbb{Z}_{>0}$) via Cornacchia's algorithm, the six sextic twist classes $\mathbb{F}_p^* / (\mathbb{F}_p^*)^6$ realize the group orders $\#E_b(\mathbb{F}_p) = p + 1 - t_b$ with Frobenius traces

$$t_b \in \left\{ \pm L, \;\; \pm \frac{L + 9 B_{\mathrm{CM}}}{2}, \;\; \pm \frac{L - 9 B_{\mathrm{CM}}}{2} \right\}. \tag{2}$$

### 2.2 Half-Point Decomposition of the Four SEC 2 `k1` Curves

For each width $w \in \{160, 192, 224, 256\}$, SEC 2 specifies $p_w = 2^w - 2^{32} - c_w$, coefficient $b_w$, prime order $n_w = \#E_{b_w}(\mathbb{F}_{p_w})$ ($h_w = 1$), and base point $G_w$. Because $n_w$ is an odd prime, multiplication by $2$ is invertible on $E_{b_w}(\mathbb{F}_{p_w})$, defining a unique half-point

$$H_w = \left(\frac{n_w + 1}{2}\right) G_w, \qquad 2 H_w = G_w. \tag{3}$$

In hexadecimal radix $z = 16$ ($z^{39} = 2^{156}$, $z^{42} = 2^{168}$), decomposing $x(H_w)$ as

$$x(H_w) = D_w \, z^{42} + A_w \, z^{39} + B_w \, z + C_w, \tag{4}$$

with $A_w \in [0, 2^{12})$, $B_w \in [0, 2^{152})$, and $C_w \in [0, 16)$, yields Table 1. Mapping any integer $X = \sum_{i \ge 0} x_i 2^i$ ($x_i \in \{0, 1\}$) to $X(u) = \sum_{i \ge 0} x_i u^i \in \mathrm{GF}(2)[u]$ and reducing modulo the irreducible ninth cyclotomic polynomial $\Phi_9(u) = (u^9 - 1)/(u^3 - 1) = u^6 + u^3 + 1$ into $\mathrm{GF}(64) \cong \mathrm{GF}(2)[u]/(\Phi_9)$ shows that the shared 166-bit coordinate $T_{166} = x(H_{224}) = x(H_{256})$ satisfies $T_{166}(u) \equiv 0 \pmod{\Phi_9(u)}$.

| Curve | $c_w$ | $p_w \bmod 21$ | Prime-order $b \le 30$ | $b_w$ | $D_w$ (hex) | $A_w$ (hex) | $B_w$ (19 bytes, hex) | $C_w$ | $y(H_w)$ | $x(H_w)(u) \bmod \Phi_9$ |
| --- | ---: | :---: | --- | :---: | --- | :---: | --- | ---: | :---: | ---: |
| `secp160k1` | `21389` | `1` | `7, 12, 15, 19` *(earlier $c = 18293$ had $p \equiv 10 \not\equiv 1 \pmod{21}$, $b = 2$)* | `7` | `0` | `004` | `8ce563f89a0ed9414f5aa28ad0d96d6795f9c6` | `2` | even | `33` |
| `secp192k1` | `4553` | `1` | `3, 11, 14, 20, 24, 26` *($b = 2$ composite)* | `3` | `55412` | `3b7` | `8ce563f89a0ed9414f5aa28ad0d96d6795f9c6` | `6` | even | `27` |
| `secp224k1` | `6803` | `1` | `2, 5, 6, 15, 18` *($5/2 \in (\mathbb{F}_{p_{224}}^*)^6 \implies E_2 \cong_{\mathbb{F}_{p_{224}}} E_5$, identical $n_{224}$)* | `5` | `0` | `3b7` | `8ce563f89a0ed9414f5aa28ad0d96d6795f9c6` | `3` | even | **`0`** |
| `secp256k1` | `977` | `1` | `7, 12, 20, 23, 26` *($b = 2$ composite)* | `7` | `0` | `3b7` | `8ce563f89a0ed9414f5aa28ad0d96d6795f9c6` | `3` | even | **`0`** |

On `secp224k1`, $(5 \cdot 2^{-1})^{(p_{224}-1)/6} \equiv 1 \pmod{p_{224}}$, placing $b = 2$ and $b = 5$ in the exact same sextic coset `{2, 5, 6, 15, 18}` of $\mathbb{F}_{p_{224}}^* / (\mathbb{F}_{p_{224}}^*)^6$: $y^2 = x^3 + 2$ and $y^2 = x^3 + 5$ are $\mathbb{F}_{p_{224}}$-isomorphic with identical prime order $n_{224}$ (`0x10000000000000000000000000001dce8d2ec6184caf0a971769fb1f7`), while $b = 2$ has composite order on `secp160k1`, `secp192k1`, and `secp256k1` (and $c = 18293$ at $w = 160$ fails $p \equiv 1 \pmod{21}$). Thus $b = 2$ was never a distinct prime-order curve passed over on any SEC 2 width; `secp224k1` simply labels its prime-order isomorphism class by the odd-prime coset representative $b_w = 5 \in \{3, 5, 7\}$.

### 2.3 Out-of-Sample Prime-Selection Test at 288 Bits (`secp288k1`)

Advancing one further 32-bit step to $w = 288$ ($p = 2^{288} - 2^{32} - c$, $p \equiv 1 \pmod{3}$) separates the hypotheses $p \equiv 1 \pmod{3}$ (with $b \in \{2, 3, 5, 7\}$ or $b \in \{3, 5, 7\}$) and $p \equiv 1 \pmod{21}$ for the first time (Table 2): the earliest prime admitting a small prime-order twist ($c = 1163$, $b = 2$) already fails $p \equiv 1 \pmod{21}$ ($p \equiv 3 \pmod{7}$), whereas the first $p \equiv 1 \pmod{3}$ prime with $b \in \{3, 5, 7\}$ ($c = 12809$, $p \equiv 5 \pmod{7}$) and the first $p \equiv 1 \pmod{21}$ prime admitting a small prime-order twist ($c = 61127$, $b = 5$; an earlier $p \equiv 1 \pmod{21}$ prime at $c = 56171$ has minimal prime-order $b = 6 \notin \{2, 3, 5, 7\}$) diverge cleanly.

| Candidate ($w = 288$) | $c$ | $p \bmod 7$ | Prime-order $b \le 30$ | Selected $b \in \{3, 5, 7\}$ | Half-point $T_{166}$ / $S^\star \bmod p$ validity |
| --- | ---: | :---: | --- | :---: | --- |
| *First $b \in \{2, 3, 5, 7\}$ ($p \not\equiv 1 \bmod 21$)* | `1163` | `3` | `2, 6, 17, 18, 20, 28` | *none ($p \equiv 10 \bmod 21$; no $\{3, 5, 7\}$ in coset)* | — |
| `288k1-A` (1st $\{3, 5, 7\}$) | `12809` | `5` | `3, 21, 22, 24` | `3` | $S_0 \bmod p$ valid ($T_{166}$ non-square) |
| `288k1-B` (1st $\{3, 5, 7\}$ with $T_{166}$) | `27623` | `3` | `7, 10, 11, 13, 21, 23, 30` | `7` | **Exact $T_{166}$** valid |
| `288k1-C` (1st $p \equiv 1 \pmod{21}$) | `61127` | **`1`** | `5, 11, 19, 30` | `5` | $S_0 \bmod p$ valid ($T_{166}$ non-square) |
| `288k1-D` (1st $\bmod\,21$ with $T_{166}$) | `230597` | **`1`** | `3, …` | `3` | **Exact $T_{166}$** valid |

---

## 3. The Unified 1,014-Bit Polynomial and Field-Eliminating Decompositions

### 3.1 Master Polynomial $P_k(z)$ in the 1,024-Bit CRT Lattice

Let $M = p_{160} p_{192} p_{224} p_{256}$ denote the 832-bit odd product of the four SEC 2 `k1` field moduli, and fix $A = \texttt{0x3b7}$, $B = \texttt{0x8ce563f89a0ed9414f5aa28ad0d96d6795f9c6}$, and $C = 3$ so that $T_{166} = A z^{39} + B z + 3$ at $z = 16$. Requiring a master integer $S = P(16) \ge 0$ to satisfy both

1. $S \equiv x(H_w) \pmod{p_w}$ for all $w \in \{160, 192, 224, 256\}$, and
2. $S \equiv T_{166} \pmod{2^{168}}$ (preserving $(A, B, C)$ verbatim in the low 168 bits)

uniquely fixes $S \bmod (M \cdot 2^{168})$ at a minimal 999-bit representative $S_0 = D_0 z^{42} + A z^{39} + B z + 3$ and parameterizes the entire equivalence family as

$$P_k(z) = D_k \, z^{42} + A \, z^{39} + B \, z + 3, \qquad D_k = D_0 + k M, \qquad S_k = P_k(16) = S_0 + k M \cdot 2^{168}. \tag{5}$$

Because each Solinas prime satisfies $p_w = W^{w/32} - (W + c_w)$ in word radix $W = 2^{32} = z^8$, $M$ begins with 127 consecutive `1`-bits ($2^{832} - M < 2^{705}$) and $S_0 \approx 0.434 \cdot 2^{1000}$. Exact division confirms that $S_k < p_{1024}$ holds **if and only if $0 \le k < 2^{24}$** ($16{,}777{,}216$ lifts inside a 1,024-bit SEC 2 field). Base-2 carry propagation causes $S_k(u) \bmod \Phi_9(u)$ to vanish over $\mathrm{GF}(2)$ with asymptotic density $1/64$ ($4{,}020 / 262{,}144 = 0.01534$ vs. $0.015625$). Requiring $\Phi_9(u) \mid S_k(u)$ together with quadratic residuosity across the five NIST `r1` prime fields (`P-192`–`P-521`, density $1/32$) selects the minimal qualifying index **$k = 11316$ (`0x2c34`)**, which—without further filtering—also lands on `secp160r1` and unreduced on `secp1024k1-B` ($y^2 = x^3 + 7$), giving $S^\star = P^\star(16)$ at $k = 11316$:

<details class="param-card" open>
<summary>Master Integer S★ = P★(16) (1,014 bits) and Blocks (D★, A, B, C)</summary>

```text
S★ = 0x2c346f2abe8b6e28a8f56e0150eb05894b26300bf2b5c6a56031329cc86cf7dd1ee21f889ddec787bc66c94defce1ad3df995410fe3c8eab272ada827b2ebfc761030d5c08a134b1724cd78dfe33f5ca5b3ff99aa678b9cb50c39392db3daa133f281052771de93df63b3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63
D★ = 0x2c346f2abe8b6e28a8f56e0150eb05894b26300bf2b5c6a56031329cc86cf7dd1ee21f889ddec787bc66c94defce1ad3df995410fe3c8eab272ada827b2ebfc761030d5c08a134b1724cd78dfe33f5ca5b3ff99aa678b9cb50c39392db3daa133f281052771de93df63b  (846 bits)
A  = 0x3b7                                       (12 bits)
B  = 0x8ce563f89a0ed9414f5aa28ad0d96d6795f9c6    (152 bits / 19 bytes)
C  = 0x3                                         (4 bits; S★(u) mod Φ₉(u) = 0)
```
</details>

To evaluate provenance and ECC security, we discard base-representation curiosities and retain **only decompositions of $D_k$ that explicitly eliminate field terms or test hidden lattice structure**.

### 3.2 Annihilation of $(p_{224} \cdot p_{256})$ and Total Cancellation of $B$

Because $x(H_{224}) = x(H_{256}) = T_{166}$, every solution satisfies $D_k z^{42} + T_{166} \equiv T_{166} \pmod{p_{224} p_{256}}$. Since $\gcd(z^{42}, p_{224} p_{256}) = \gcd(2^{168}, p_{224} p_{256}) = 1$, the 480-bit product $(p_{224} \cdot p_{256})$ divides $D_k$ identically over $\mathbb{Z}$:

$$D_k = q_k \cdot (p_{224} \cdot p_{256}), \qquad q_k = q_0 + k \cdot (p_{160} \cdot p_{192}), \tag{6}$$

$$\implies \quad P_k(z) = q_k \cdot (p_{224} \cdot p_{256}) \, z^{42} + A \, z^{39} + B \, z + 3, \tag{7}$$

where $q_0$ is **351 bits** (`0x6f2abe8b6e28a8f56e0150eb0589775a3e79538dc9b7b539a65e689302becdbfa0558fc4dfb9202c5d23cda5`) and $q^\star = q_{11316}$ is **366 bits** (`0x2c346f2abe8b6e28a8f56e0150eb05894b26300bf2b5c6a58c65a65e689302becdbfa055bbf8f1387ea4f1610669`). Two direct security-relevant eliminations follow:

1. **480-bit modulus elimination:** Modulo $p_{224}$ or $p_{256}$, the entire degree-42 term $q_k (p_{224} p_{256}) z^{42}$ vanishes identically for *every* integer $q_k$, leaving $P_k(16) \bmod p_{224} = P_k(16) \bmod p_{256} = T_{166}$ and reducing the non-public degree of freedom from 846 bits ($D^\star$) to **366 bits ($q^\star < 2^{384}$)**.
2. **Exact cancellation of $B$ from $D_0$:** Because $q_0$ depends only on the residue differences $\Delta x_w = x(H_w) - T_{166}$ ($\Delta x_{256} = \Delta x_{224} = 0$, $\Delta x_{192} = \texttt{0x55412}\,z^{42} + 3$, $\Delta x_{160} = -947\,z^{39} - 1$), **the 152-bit block $B$ cancels identically in every field**: $D_0$ and $q_0$ have zero functional dependence on $B$.

**Field-cone dilution and Solinas mod-reset seam mechanics.** Geometrically, the invariant 152-bit block $B$ (and 166-bit $T_{166}$ beam) occupies an exponentially shrinking fraction $2^{-(w - 166)}$ of each expanding field plane $\mathbb{F}_{p_w}$ ($74.1\%$ of bit width / $2^{-58}$ on `secp224k1`, $64.8\%$ / $2^{-90}$ on `secp256k1`, and $16.2\%$ / $2^{-858}$ on twist `secp1024k1-B₃`), whereas point doubling $G_w = [2] H_w$ scatters the coordinate across $100\%$ of $\mathbb{F}_{p_w}$. Because each SEC 2 prime is $p_w = 2^w - \delta_w$ with 32-bit Solinas offset $\delta_w = 2^{32} + c_w$, crossing the modular cut-seam $X = p_w$ resets $X \bmod p_w \to 0$ while crossing $2^w$ folds inward to $\delta_w$. On `secp160k1` ($w = 160 < 166$), unlifted $T_{166}$ crosses $p_{160}$ exactly $\lfloor T_{166} / p_{160} \rfloor = 59 = \texttt{0x3b}$ times, injecting $59 \delta_{160} = \texttt{0x3b0013417f}$ at bit $32$ and perturbing the low five bytes of $B$ ($T_{166} \bmod p_{160} = \texttt{0x78ce563f89a0ed9414f5aa28ad0d97117972dde2}$); adding $D^\star z^{42}$ drives $\lfloor S^\star / p_{160} \rfloor \approx 2^{853}$ modular resets whose net Solinas fold-in cancels $+59 \delta_{160}$ modulo $p_{160}$ to restore all 19 bytes of $B$ verbatim ($\texttt{0x48ce5…9c62}$). Conversely, on `secp224k1` and `secp256k1`, $(p_{224} \cdot p_{256}) \mid D^\star$ forces $D^\star z^{42}$ through an exact integer number of full revolutions ($\approx 2^{789}$ and $\approx 2^{757}$ resets) back onto the $0 \bmod p_w$ seam before advancing unreset to $T_{166}$, while `secp1024k1-B` ($S^\star < p_{1024}$) triggers zero modular resets.

{% include field-cone.html %}

### 3.3 Orthogonal CRT, Horner, and Symbolic Solinas Field Elimination

Decomposing $q_k$ across the remaining two moduli $(p_{160}, p_{192})$ eliminates every non-target `k1` prime under modular reduction. Let $M_w = M / p_w$ and $\alpha_w = (D_0 M_w^{-1}) \bmod p_w$, giving $\alpha_{160} = \texttt{0xbc7cf723c7c4667b4d71c127b46b2f162127d586} \in \mathbb{F}_{p_{160}}$ and $\alpha_{192} = \texttt{0xb2adc767a664427a208f8fc3511e4843cfff2c32edf65930} \in \mathbb{F}_{p_{192}}$. Then $P_k(z)$ admits two exact field-eliminating expansions over $\mathbb{Z}$ (and a symbolic lift in $\mathbb{Z}[u]$):

1. **Orthogonal partial-fraction form:**

$$P_k(z) = \Bigl[ \alpha_{160} \, p_{192} + \alpha_{192} \, p_{160} + (k - 1) \, p_{160} p_{192} \Bigr] (p_{224} \cdot p_{256}) \, z^{42} + A \, z^{39} + B \, z + 3 \qquad (k = 11316 \implies k - 1 = 11315). \tag{8}$$

Under reduction modulo any `k1` prime $p_w$, at least three of the four terms in (8) vanish identically:
- **$\bmod\,p_{224}$ or $\bmod\,p_{256}$:** $(p_{224} \cdot p_{256}) \equiv 0$ eliminates the entire bracket, returning $T_{166}$.
- **$\bmod\,p_{192}$:** $\alpha_{160} p_{192}$ and $(k - 1) p_{160} p_{192}$ vanish, leaving $\alpha_{192} M_{192} z^{42} + T_{166} \equiv \texttt{0x55412}\,z^{42} + T_{166} + 3 \pmod{p_{192}}$.
- **$\bmod\,p_{160}$:** $\alpha_{192} p_{160}$ and $(k - 1) p_{160} p_{192}$ vanish, leaving $\alpha_{160} M_{160} z^{42} + T_{166} \equiv T_{166} - 947\,z^{39} - 1 \pmod{p_{160}}$.
- **$\bmod\,p_r$ (any `r1` prime) or in $\mathbb{F}_{p_{1024}}$:** None of $(p_{160}, p_{192}, p_{224}, p_{256})$ vanishes; $(p_{224} \cdot p_{256}) \in \mathbb{F}_{p_r}^*$ acts as an invertible multiplier while $k M z^{42}$ steers $P_k(16) \bmod p_r$ across $\mathbb{F}_{p_r}$ without altering any `k1` curve.

2. **Newton–Horner mixed-radix form (and 5-field extension to $p_{1024}$):** Writing $q_0 = u_{160} p_{192} + r_{192}$ with $r_{192} = q_0 \bmod p_{192} = \texttt{0x38e27b7e33bdef52a1e513ac1b472b04980e27bb78f2d623} \in \mathbb{F}_{p_{192}}$ and $u_{160} = \lfloor q_0 / p_{192} \rfloor = \texttt{0x6f2abe8b6e28a8f56e0150eb0589775a3e79538e} \in \mathbb{F}_{p_{160}}$ yields

$$P_k(z) = \bigl((k \, p_{160} + u_{160}) \, p_{192} + r_{192}\bigr) (p_{224} \cdot p_{256}) \, z^{42} + A \, z^{39} + B \, z + 3. \tag{9}$$

On the $\mathbb{F}_{p_{1024}}$-isomorphic twist `secp1024k1-B₃` ($y^2 = x^3 + 3$, Section 4), where $x(H_{1024,3}) = T_{166}$, appending $p_{1024}$ directly to the annihilator yields the parameter-free 5-field polynomial $P_5(z) = q_5 (p_{224} \cdot p_{256} \cdot p_{1024}) z^{42} + A z^{39} + B z + 3$ with unique 352-bit $q_5 = (q_0 p_{1024}^{-1}) \bmod (p_{160} p_{192})$, eliminating $k$ across all five prime-order Koblitz curves simultaneously.

3. **Symbolic Solinas polynomial in $\mathbb{Z}[u]$ ($u = 2$, $z = u^4$):** Because every SEC 2 `k1` prime is $P_w(u) = u^w - u^{32} - c_w$ evaluated at $u = 2$, replacing $\alpha_{160}, \alpha_{192}, A, B$ by their binary coefficient polynomials $A_{160}(u), A_{192}(u), A(u), B(u) \in \mathbb{Z}[u]$ lifts (8) to a denominator-free identity in $\mathbb{Z}[u]$:

$$S^\star(u) = P_{224}(u) \, P_{256}(u) \Bigl[ A_{160}(u) \, P_{192}(u) + A_{192}(u) \, P_{160}(u) + 11315 \, P_{160}(u) \, P_{192}(u) \Bigr] u^{168} + A(u) \, u^{156} + B(u) \, u^4 + 3, \tag{10}$$

satisfying $S^\star(2) = S^\star$ identically over $\mathbb{Z}$ while keeping every SEC 2 field polynomial $P_w(u)$ explicit.

### 3.4 Solinas Power Elimination, 1,024-Bit Cross-Factor Reduction, and Lattice Security Checks

Finally, we eliminate the high Solinas powers $2^w$ ($w \in \{160, 192, 256, 1024\}$) to test whether $D_k$ or $q^\star$ satisfies any anomalous low-norm lattice relation that could indicate a backdoor or non-random algebraic shortcut:

1. **Solinas power elimination on `secp192k1` and `secp160k1`:** Multiplying $2^{168} D_k \equiv \Delta x_w \pmod{p_w}$ by $2^{w-168}$ and eliminating $2^w \equiv 2^{32} + c_w \pmod{p_w}$ collapses the modular constraints on $D_k$ to 33-bit and 45-bit linear relations:

$$\begin{aligned} (2^{32} + 4553) \, D_k &\equiv \texttt{0x55412}\,(2^{32} + 4553) + 3 \cdot 2^{24} = \texttt{0x5541261c43422} \pmod{p_{192}}, \\ 2^{12} (2^{32} + 21389) \, D_k &\equiv -947\,(2^{32} + 21389) - 16 = -\texttt{0x3b3013512a7} \pmod{p_{160}}. \end{aligned} \tag{11}$$

2. **Cross-factor elimination against $p_{1024} = z^{256} - z^8 - 729761$ and `int32` Babai–LLL reduction:** Because $832 + 192 = 1{,}024$ and $4 \times 256 = 1{,}024$, polynomial division of $p_{1024}$ by $M$ and by $p_{256} = z^{64} - z^8 - 977$ eliminates the top 1,024-bit power $z^{256}$ in closed form:

$$\begin{aligned} p_{1024} &= \bigl[ p_{192} + \Delta Q_{1024,M}(z) \bigr] M + R_{813}, \qquad \Delta Q_{1024,M}(z) = z^{16} + (c_{160} + 2) z^8 + (2 c_{192} + 1) = z^{16} + 21391 z^8 + 9107, \\ R_{1024,256}(z) &= p_{1024} \bmod p_{256} = (z^8 + c_{256})^4 - z^8 - c_{1024} = (z^8 + 977)^4 - z^8 - 729761 \qquad (129\text{ bits}), \end{aligned} \tag{12}$$

while $p_{1024} = z^{48} M + R_{897}$ eliminates $k M z^{42}$ modulo $p_{1024}$ via $z^6 P_k(z) \equiv z^6 P_0(z) - k R_{897} \pmod{p_{1024}}$ (a 127-bit degree drop). Reducing the 366-bit quotient $q^\star$ against the 12-element cross-factor lattice spanned by $\{p_{160}^2,\; z^8 p_{256},\; p_{192}^2 - p_{160} p_{224},\; p_{256},\; p_{224},\; p_{192},\; p_{160},\; R_{1024,256}(z),\; z^{24},\; \Delta Q_{1024,M}(z),\; z^8,\; 1\}$ via Babai–LLL nearest-plane reduction yields exact signed 32-bit (`int32`, $\le 31$-bit magnitude) coefficients:

$$\begin{aligned} q^\star &= 11316 \, (p_{160} p_{192}) + 1865072267 \, p_{160}^2 + 1848158453 \, z^8 p_{256} + 1037248187 \, (p_{192}^2 - p_{160} p_{224}) \\ &\quad + 808326659 \, p_{256} - 27994263 \, p_{224} - 5008460 \, p_{192} + 70090999 \, p_{160} - 1503760917 \, R_{1024,256}(z) \\ &\quad + 1230466859 \, z^{24} + 1623465996 \, \Delta Q_{1024,M}(z) + 1361697860 \, z^8 + 2818301. \end{aligned} \tag{13}$$

**Minkowski security assessment:** By Minkowski's convex-body theorem, expanding an arbitrary 351-bit target $q_0$ over 12 staggered basis integers of heights $32 \dots 352$ bits generically produces residual scalars of $\approx 351 / 12 \approx 30$ bits ($12 \times 31 + 14 = 386 > 366$ bits total). Thus (13) provides a compact `int32` representation built purely from public field polynomials while **confirming the absence of any anomalously short sub-Minkowski lattice vector in $q_0$ or $q^\star$**.

3. **GLV endomorphism scalar-lattice check:** Projecting $D^\star$, $q^\star$, and $S^\star$ modulo $n_w$ onto the 2D GLV endomorphism lattice $\mathcal{L}_w = \{(k_1, k_2) \in \mathbb{Z}^2 : k_1 + k_2 \lambda_w \equiv 0 \pmod{n_w}\}$ ($\lambda_w^2 + \lambda_w + 1 \equiv 0 \pmod{n_w}$) yields full-length $\approx w/2$-bit balanced vectors across all four SEC 2 `k1` curves and `secp1024k1-B`—specifically $(\lvert k_1 \rvert, \lvert k_2 \rvert) = (510\text{b}, 510\text{b})$ for $D^\star$ and $(510\text{b}, 509\text{b})$ for $S^\star$ on `secp1024k1-B`—ruling out any hidden low-weight Eisenstein scalar relation.
4. **Falsification of RSA $N = p \cdot q$ semiprime structure and unreduced `P-384` tests of $(q_0, q^\star)$:** Although 1,014-bit $S^\star$ sits near RSA-1024 width, direct factorization confirms **none** of the reconstructed integers is a two-prime RSA modulus: $S^\star = 5 \cdot 353 \cdot 2207 \cdot 962963 \cdot 1234617817 \cdot C_{942}$ ($\ge 7$ prime factors; setting the 1,024-bit MSB gives $(2^{1023} \mid S^\star) = 109 \cdot C_{1017}$), $S_0 = 7 \cdot 43 \cdot C_{991}$ ($\ge 4$), $S_{39} = 46403669407 \cdot C_{971}$ ($\ge 3$), $D^\star = 13 \cdot 47 \cdot p_{224} \cdot p_{256} \cdot C_{357}$ ($\ge 6$), $D_0 = 11^2 \cdot 894095359 \cdot 1201964087 \cdot p_{224} \cdot p_{256} \cdot C_{284}$ ($\ge 8$), and $T_{166} = 3 \cdot 3513247399 \cdot 17979416809 \cdot C_{99}$ ($\ge 5$). Testing 351-bit $q_0$ and 366-bit $q^\star$ **unreduced** on `P-384` ($q_0 < q^\star < n_{384} < p_{384}$) shows that $q^\star$ defines a valid full-order rational point on `P-384` (and on `brainpoolP384t1` and `BLS12-381` $G_1$, while $q_0$ falls on `P-384`'s twist), whereas `[q₀]G`, `[q★]G`, and `[q⁻¹]G` exhibit generic full-width coordinates, do not equal any `r1` tweak $t_r = \log_{H_r^\star}(G_r)$, and have full Minkowski 2D lattice norms (`189b–192b`) modulo $n_{384}$ and $p_{384}$.
5. **Falsification of global Mordell–Weil ($E_b(\mathbb{Q})$) rational-point reduction and global-rank $b \in \{3, 5, 7\}$ filtering:** Treating $E_b / \mathbb{Q} : y^2 = x^3 + b$ as global Mordell curves over $\mathbb{Q}$ rules out both a global rational-point origin for $(T_{166}, S_0, S^\star)$ and any global-rank distinction between $b = 2$ and $b \in \{3, 5, 7\}$ (beyond the finite-field fact that $E_2 \cong_{\mathbb{F}_{p_{224}}} E_5$ on `secp224k1` anyway): $E_7 / \mathbb{Q}$ (`secp160k1`, `secp256k1`, `secp1024k1-B`) has proven algebraic and analytic rank $0$ with trivial torsion ($E_7(\mathbb{Q}) = \{\mathcal{O}\}$, zero finite rational points over $\mathbb{Q}$); $E_2 / \mathbb{Q}$ (generator $(-1, 1)$) shares the exact same global rank $1$ and trivial torsion as $E_3 / \mathbb{Q}$ (`secp192k1`, generator $(1, 2)$) and $E_5 / \mathbb{Q}$ (`secp224k1`, generator $(-1, 2)$); none of $X \in \{T_{166}, S_0, S^\star, q_0, q^\star\}$ makes $X^3 + b$ a square in $\mathbb{Z}$ for any $b \in \{2, 3, 5, 7\}$; and reducing multiples $[m] P_0 \in E_3(\mathbb{Q}), E_5(\mathbb{Q})$ ($1 \le \lvert m \rvert \le 24$) modulo $p_{192}, p_{224}$ yields zero matches while quadratic canonical-height growth pushes $x([10] P_0)$ numerators past $766$–$859$ bits.

### 3.5 Coaxial Torus Geometry of the Security Decomposition

The concentric torus visualization below encodes the entire field-eliminating security decomposition of $P_k(z)$ across its nested quotient rings:

- **Outer purple torus ($r = 79$, $\mathbb{F}_{p_{1024}}$):** Hosts $x(H_{1024}) = P^\star(16) = S^\star < p_{1024}$ unreduced on `secp1024k1-B` ($b = 7$, prime order $n_{1024}$), while switching to its $\mathbb{F}_{p_{1024}}$-isomorphic twist `secp1024k1-B₃` ($b = 3$) extends field annihilation to $(p_{224} \cdot p_{256} \cdot p_{1024})$ ($x(H_3) = T_{166}$, an 858-bit $G \to G/2$ drop).
- **Intermediate blue torus ($r = 68$, $\mathbb{Z}/M\mathbb{Z}$, $M = p_{160} p_{192} p_{224} p_{256}$):** Marks the key-equivocation boundary where the upper TRNG subkey term $k M z^{42} \equiv 0 \pmod{M}$ vanishes identically—leaking **zero bits** of $k$ to any `k1` observer while $k M z^{42} \not\equiv 0 \pmod{p_r}$ steers all six `r1` prime-order anchors.
- **Four inner teal tori ($r = 24, 35, 46, 57$, $\mathbb{F}_{p_{160}} \times \mathbb{F}_{p_{192}} \times \mathbb{F}_{p_{224}} \times \mathbb{F}_{p_{256}}$):** On shells $r = 46, 57$, $(p_{224} \cdot p_{256}) \equiv 0$ annihilates all 846 bits of $D_k$ identically to leave $T_{166}$; on shells $r = 24, 35$, the orthogonal CRT terms $\alpha_{160} p_{192} (p_{224} p_{256})$ and $\alpha_{192} p_{160} (p_{224} p_{256})$ isolate `secp160k1` and `secp192k1` with all 152 bits of $B$ canceled from $D_0$.
- **Inner gold core ($r = 12$, $\mathrm{GF}(64) \cong \mathrm{GF}(2)[u]/(\Phi_9)$):** Tracks the carryless cyclotomic kernel $S^\star(u) \equiv T_{166}(u) \equiv 0 \pmod{\Phi_9(u)}$, visually separating integer-encoding divisibility in $\mathrm{GF}(2)[u]$ from the prime-order $\mathbb{F}_{p_w}$ groups (no ring homomorphism crosses between the gold core and the teal/purple prime-field tori).

**Collinear $E_7 : y^2 = x^3 + 7$ torus projection and rank-0 prime refraction.** Plotting the constant-coefficient $E_7 : y^2 = x^3 + 7$ sub-tower (`secp160k1`, `secp256k1`, `secp512k1` at $c = 7433$, and `secp1024k1-B`) on a shared monotonic bit-angle compass aligns all 19 bytes of $B$ along straight radial rays across every torus shell. Moreover, evaluating the shared curve right-hand side over $\mathbb{Z}$ produces the 498-bit integer $T_{166}^3 + 7 = \texttt{0x335aa8e714402a86…}$, which remains **completely unreduced and radially collinear** on both `secp512k1` ($498 < 512$) and `secp1024k1` ($498 < 1024$). Even where both $x(H_w) = T_{166}$ and $y^2 = x^3 + 7$ coincide (`secp256k1` vs. `secp512k1`), the lifted points diverge at the square-root step because $\operatorname{rank} E_7(\mathbb{Q}) = 0$ ($E_7(\mathbb{Q}) = \{\mathcal{O}\}$, so $T_{166}^3 + 7$ is non-square in $\mathbb{Z}$): solving $y_w^2 = (T_{166}^3 + 7) + k_w p_w$ injects a prime-dependent sheet multiple $k_w \in \mathbb{Z}_{>0}$ that refracts $y_w / p_w$ (`0.7377`, `0.7530`, `0.1749`, `0.7604`, all even) and scatters $x(G_w) / p_w$ (`0.2316`, `0.4756`, `0.9652`, `0.5913`) via $\lambda_w = 3 x_w^2 (2 y_w)^{-1} \bmod p_w$, while still commuting with canonical projection $\pi_w([2] H_{\mathrm{CRT}}) = [2] \pi_w(H_{\mathrm{CRT}}) = G_w$ on the product curve $Y^2 \equiv X^3 + 7 \pmod{p_{160} p_{256} p_{512} p_{1024}}$.

<style>#k1-projections #synthetic-d{display:none}</style>
**Synthetic occupancy experiment.** The [heatmap](#pair-map) samples ordered pairs of labels from 0 to 63 with replacement. A collision is a visit after the first in a given cell. With seed 72, 4,096 draws occupied 2,551 cells (62.3%), yielding 1,545 collisions. Of the occupied cells, 1,103 received multiple visits. The 61 diagonal visits count self-loops independently of collision status. This experiment measures occupancy of a finite grid and supplies no estimate of key security.

{% capture projections %}{% include k1-projections.html %}{% endcapture %}
{{ projections | replace: 'href="#r2-evidence"', 'href="/research/interactives/curve-evidence/"' }}

---

## 4. 1,024-Bit Parent Koblitz Curves (`secp1024k1`)

**Why 1,024 bits.** The width is not a security choice, and nothing in this construction wants a 512-bit security level. It is forced from below by the size of the object being reconstructed, and the provenance runs upward from the published curves rather than downward from a target. The CRT modulus $M = p_{160} p_{192} p_{224} p_{256}$ is **832 bits** — the four SEC 2 `k1` field widths added together. Preserving the low 168-bit $(A, B, C)$ block requires the shift $M \cdot 2^{168}$, a **1,000-bit** step, which places the minimal solution $S_0$ at **999 bits** and the filtered master integer $S^\star = S_0 + 11316 \, M \cdot 2^{168}$ at **1,014 bits**. A parent field has to hold that *unreduced* for the reading to mean anything, so the only open question is which field width is the first to clear 1,014 bits. 512 is 502 bits short; 1,024 is the next power of two above 1,014 and the first SEC 2-shaped width that contains $S^\star$ at all. The remaining headroom is not slack either: $1{,}024 - 1{,}000 = 24$ bits above the step $M \cdot 2^{168}$ is exactly the lift lattice $S_k < p_{1024} \iff 0 \le k < 2^{24}$ of Section 3.1. The algebra then cooperates at this width specifically — $832 + 192 = 1{,}024$ and $4 \times 256 = 1{,}024$ — which is what makes the closed-form cross-factor eliminations of Section 3.4 available here and not at an arbitrary size.

The order of discovery was the same as the order of that argument. The product of the four published primes came out at 832 bits, which put the construction past 512 before anything had been searched for; 1,024 became the working space because it is the next width up; and the master integer that came back at the end filled almost all of it, 1,014 bits of 1,024. The width was adopted as a container and only afterwards turned out to be a close fit — which is a weaker claim than deriving the width, and the right one to make.

A Solinas prime close to $2^{1024}$ also uses the width nearly completely: $2^{1024} - p_{1024} = 2^{32} + 729761$ is a **33-bit** deficiency, so the field occupies all but one part in $2^{991}$ of the 1,024-bit space. That matters for the same reason the SEC 2 primes are shaped the way they are, and it is worth contrasting against the two 1,024-bit primes that actually appear in standards, neither of which is an elliptic-curve field:

| 1,024-bit prime | $2^{1024} - p$ | $p \bmod 3$ | $j = 0$ curve possible | published derivation |
| --- | ---: | ---: | :---: | --- |
| IKE/Oakley group 2 ([RFC 2409](https://www.rfc-editor.org/rfc/rfc2409.html) §6.2) | 958 bits | 2 | no | yes — $\lfloor 2^{894} \pi \rfloor$, offset 129093 |
| 1024/160 MODP ([RFC 5114](https://www.rfc-editor.org/rfc/rfc5114.html) §2.1, from FIPS 186-2 / SP 800-56A test data) | 1,023 bits | 2 | no | none |
| `secp1024k1-B` (this paper) | **33 bits** | **1** | **yes** | Solinas shape, $\equiv 1 \pmod{21}$, smallest prime-order $b$ |

Both standardised values are $\equiv 2 \pmod{3}$, so neither admits complex multiplication by $\mathbb{Q}(\sqrt{-3})$ and neither can host a $j = 0$ curve at all; both are finite-field Diffie–Hellman or DSA moduli, where reduction cost is not shaped and the deprecation (Logjam) was about size rather than provenance. The group 2 prime is worth singling out as the positive case: it is a nothing-up-my-sleeve constant with a one-line published derivation — the top and bottom 64 bits forced to ones for implementation reasons, the middle taken from $\pi$, and a single 129,093-step increment to reach a safe prime — and it has stood 28 years of scrutiny on that basis. The RFC 5114 group, by contrast, was lifted from NIST test vectors and carries no published derivation whatsoever, which is the same gap this paper's companion drafts are about, in a group that was deployed.

Scanning 1,024-bit SEC 2-form primes $p = 2^{1024} - 2^{32} - c$ ($p \equiv 1 \pmod{3}$) via Cornacchia's algorithm and 16-base Miller–Rabin testing identifies the prime-order candidates in Table 3.

| Candidate ($w = 1024$) | $c$ | $p \bmod 7$ | $p \bmod 4$ | Prime-order $b \in \{2, 3, 5, 7\}$ | Unreduced coordinates hosted on curve |
| --- | ---: | :---: | :---: | :---: | --- |
| `secp1024k1-A` (1st $\{3, 5, 7\}$) | `73367` | `5` | `1` | `7` | **$S^\star$ (1,014b)**, $S_0 + 39 M \cdot 2^{168}$ (1,006b), $S_0$ (999b) |
| `secp1024k1-C` (1st $p \equiv 1 \pmod{21}$) | `101063` | **`1`** | `1` | `5` | $S_0 + 39 M \cdot 2^{168}$ (1,006b), $S_0$ (999b) |
| *Candidate #346* | `475733` | `6` | `3` | `2, 5` | $S^\star$ (1,014b), $S_0 + 39 M \cdot 2^{168}$ (1,006b) on $b = 5$ |
| **`secp1024k1-B`** ($\bmod\,21$ unified parent) | **`729761`** | **`1`** | **`3`** | **`3, 7`** *(isomorphic)* | **$b = 7$: unreduced $S^\star$ (1,014b)**, $S_0$ (999b)<br>**$b = 3$: exact 166-bit $T_{166}$ (858-bit $G/2$ drop)** |

At $c = 729761$, $p_{1024} = 2^{1024} - 2^{32} - 729761$ satisfies $p_{1024} \equiv 1 \pmod{21}$ and $p_{1024} \equiv 3 \pmod{4}$, and $(7 \cdot 3^{-1})^{(p_{1024}-1)/6} \equiv 1 \pmod{p_{1024}}$, placing $3$ and $7$ in the same sextic coset of $\mathbb{F}_{p_{1024}}^*$. Thus $E_7 : y^2 = x^3 + 7$ (`secp1024k1-B`) and $E_3 : y^2 = x^3 + 3$ (`secp1024k1-B₃`) are $\mathbb{F}_{p_{1024}}$-isomorphic with identical 1,024-bit prime order $n_{1024}$: $E_7$ hosts unreduced $x(H) = S^\star$ ($G = 2 H$, $n_{1024} G = \mathcal{O}$), while $E_3$ hosts $x(H_3) = T_{166}$ directly, exhibiting an **858-bit drop** from $x(G_3)$ (1,024 bits) to $x(G_3 / 2)$ (166 bits).

<details class="param-card" open>
<summary>SEC 2 Domain Parameters · secp1024k1-B (y² = x³ + 7, hosting unreduced S★)</summary>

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
</details>

<details class="param-card">
<summary>SEC 2 Domain Parameters · Isomorphic Twist secp1024k1-B₃ (y² = x³ + 3, 858-bit G/2 drop to T₁₆₆)</summary>

```text
Hx₃ = 0x3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63
Hy₃ = 0xc968519220552caf281cada04e7c38704b2674626c6e353e8da05ac50a58c556312a4e6b379825ffbf7c374291d3e793eac7537280080c5303ad09fa7c1173c2e6959fccb65356c7dc510803beacc22e0946337ca6b2d10333645af43ee0d7107630e7b8f446d8dca499554ef56011315ab6b66c483177fb63dbda2e4e1389aa
Gx₃ = 0x863e2b7cb87f921a3bebfa296e56301972dcd8c4b7151a9dba94c09e342b26b61426f75c5940912fba01de0e1fc28dbe3e0feff4883186dfbce236c5fe035e63dad25a6c56955ffa686a105cbdb2657aaad959857a89e4841e0906a43f128ceb083d796ccccaedce2b59976697100cedf274eff3385eb40c9bd539eb88ee8a7d
Gy₃ = 0x41e7cc5352ce15c9dfe03f0eaec6a4f1b362efce5c3ab7a25deec2930632f4f18d916405428569e94660ed3bd8b19864efb4b319bbcc51749e9560e1d904393d40bfae5ee766ce8392cc23d83e851dd7f2a50e5db5e73e2205a996afdd3f62c3924fab2d7415e8a9e25ab3a09f6a84619d66f0b19f57eafafe10fc5563bba656
```
</details>

---

## 5. Cross-Family Compatibility Across the Six SEC 2 and NIST `r1` Prime Curves

Beyond the $a = 0$ Koblitz family, $S^\star = P^\star(16)$ projects onto valid rational points across **all six** prime-order $a = -3$ curves ($y^2 = x^3 - 3x + b_r$) in SEC 2 and FIPS 186-5: `secp160r1`, `P-192` (`secp192r1`), `P-224` (`secp224r1`), `P-256` (`secp256r1`), `P-384` (`secp384r1`), and Mersenne `P-521` (`secp521r1`, $p = 2^{521} - 1$). *(SEC 2's seventh prime curve, `secp160r2`, reuses the exact field prime $p_{160}$ of `secp160k1`, locking $S_k \bmod p_{160r2} = x(H_{160})$ for all $k$, which is non-square on `secp160r2` whereas $T_{166} \bmod p_{160}$ is square on both.)*

### 5.1 Quadratic-Twist Gatekeeper for Cross-Family Scalar Tweaks

In a hidden-scalar-tweak derivation (as analyzed on [`contrived-r2`](/blog/contrived-r2/#r2-tweaks)), a designer maps a shared integer $S$ to an anchor point $H_r = (x_r, y_r)$ via $x_r = S \bmod p_r$ and publishes $G_r = [t_r] H_r$, scrambling all visible byte patterns $(A, B, C)$ while tying $G_r$ algebraically to $S$. Quadratic residuosity of $x_r^3 - 3 x_r + b_r \bmod p_r$ is the strict algebraic gatekeeper for whether such a tweak exists:

<div class="theorem-box">

<span class="theorem-title">Proposition 1 (Quadratic-twist gatekeeper on prime-order $a = -3$ curves).</span>
Let $E_r / \mathbb{F}_{p_r} : y^2 = x^3 - 3x + b_r$ have prime order $n_r = \#E_r(\mathbb{F}_{p_r})$ ($h_r = 1$) and published generator $G_r \in E_r(\mathbb{F}_{p_r})$, and let $x_r = S \bmod p_r$ with $f_r(x_r) = x_r^3 - 3 x_r + b_r \bmod p_r \neq 0$.

1. If $\bigl(\frac{f_r(x_r)}{p_r}\bigr) = -1$, then $x_r$ defines no point in $E_r(\mathbb{F}_{p_r})$, lifting instead to the **quadratic twist** $E'_r : d y^2 = x^3 - 3x + b_r$ of composite order $n'_r = 2 p_r + 2 - n_r$ (divisible by small primes such as $23$ on `P-192`, $3^2 \cdot 11 \cdot 47$ on `P-224`, $3 \cdot 5 \cdot 13$ on `P-256`, and $5 \cdot 7$ on `P-521`). Because $E_r \not\cong_{\mathbb{F}_{p_r}} E'_r$, **no** scalar multiplier $[t_r]$ or $\mathbb{F}_{p_r}$-rational offset $+ \Delta_r$ can relate $x_r$ to $G_r$.
2. If $\bigl(\frac{f_r(x_r)}{p_r}\bigr) = +1$, then the even-$y$ lift $H_r = (x_r, y_r) \in E_r(\mathbb{F}_{p_r})$ automatically has **full prime order $n_r$**, guaranteeing a unique scalar tweak $t_r = \log_{H_r}(G_r) \in \{1, \dots, n_r - 1\}$ such that $G_r = [t_r] H_r$.

</div>

Neither $T_{166}$ (lands on the composite twist on `P-192`, `P-224`, and `P-521`) nor $S_0$ (lands on the twist on `P-224` and `P-384`) satisfies Proposition 1 across the `r1` suite. By contrast, $S^\star$ satisfies Proposition 1(2) on **all six** `r1` curves simultaneously (Table 4). *(Epistemic and group-theoretic boundary: because $[0, 2^{24})$ contains $2^{24}$ lifts and the joint $\Phi_9 + 6\text{-}r1 + \texttt{1024k1-B}$ filter has density $2^{-13} = 1 / 8{,}192$, $\approx 2{,}048$ indices in $[0, 2^{24})$ satisfy all twelve conditions for any starting $S_0$. Thus Table 4 establishes the **constructive feasibility** of a single 1,024-bit cross-family generator anchor, not statistical proof that NIST's `r1` base points were historically derived from $S^\star$. Moreover, even if a designer knew $t_r$ in $G_r = [t_r] H_r^\star$, a scalar tweak creates **no map between curves**: between any `k1` group and `r1` group, distinct prime characteristics and coprime prime orders force $\mathrm{Hom}(E(\mathbb{F}_{p_w}), E_r(\mathbb{F}_{p_r})) = \{0\}$. Rewriting $Q = [d] G_r = [d \cdot t_r] H_r^\star$ merely changes generator basis on that single curve, leaving $d$ equally unknown, and stacking two unproven conditionals—that $S^\star$ was the historical `r1` source and that $t_r$ is knowable despite being a full ECDLP—does not compose into a cross-curve connection. **The generators may share a derivation; the points do not become connected, tweak or no tweak.**)*

| SEC 2 / NIST `r1` curve | $T_{166}$ on curve? | $S_0$ on curve? | $S^\star$ ($k = 11316$) on curve? | Verified prime-order anchor $H_r^\star : x_r = S^\star \bmod p_r$ (even $y_r$, $n_r H_r^\star = \mathcal{O}$) |
| --- | :---: | :---: | :---: | --- |
| `secp160r1` | yes | yes | **yes** | `0x8c1a0b720fe04ac3424871069f329d49a5bb9a60` |
| `P-192` (`secp192r1`) | *twist* | yes | **yes** | `0x9a44315c77dc4266f5c3f8ad1f833fa7792bab5df411a9dd` |
| `P-224` (`secp224r1`) | *twist* | *twist* | **yes** | `0xbbe2ccc0b2f80ad565690f8d9c0aa96d41f29b8fc5f1fc1c4cced234` |
| `P-256` (`secp256r1`) | yes | yes | **yes** | `0x48802ae2d43d102791e7334b5b3e05f2448d30e16abacaddabcc183b85ccba1b` |
| `P-384` (`secp384r1`) | yes | *twist* | **yes** | `0x9fc4858d4f4631c95adafbdb…5567421019bc8886` *(384b)* |
| `P-521` (`secp521r1`) | *twist* | yes | **yes** | `0x00bfc7611927939e007a6886…2946f4632a6be6a0d9fa` *(520b)* |

### 5.2 Key-Sensitivity Separation: `k1` Invariance vs. `r1` Dependence

Equation (8) creates an exact cryptographic separation between the two curve families:
- **`k1` invariance:** Because $M = p_{160} p_{192} p_{224} p_{256}$ divides $S_k - S_0$, varying $k$ alters **zero bits** of any `k1` half-point $H_w$ or generator $G_w$.
- **`r1` and `1024k1` sensitivity:** Because $\gcd(p_r, M \cdot 2^{168}) = 1$ for all six `r1` primes, incrementing $k$ shifts $x_r(k) \equiv x_r(0) + k (M \cdot 2^{168}) \pmod{p_r}$ by an invertible field step in $\mathbb{F}_{p_r}^*$, actively selecting $H_r(k)$ across all six `r1` curves and $H_{1024}(k)$ on `secp1024k1-B`.
- **Carry-free $\Phi_9$ clutch reduction and $[0, 2^{24})$ resonance milestones:** Because $T_{166} < 2^{168}$, $S_k = D_k \cdot 2^{168} + T_{166}$ has zero binary carry across bit $168$; since $\Phi_9(u) \mid T_{166}(u)$ and $u^{168} \equiv u^6 \pmod{\Phi_9(u)}$ is invertible in $\mathrm{GF}(64)^*$, $\Phi_9(u) \mid S_k(u)$ holds **if and only if** $\Phi_9(u) \mid D_k(u)$. Scanning $k \ge 0$ acts as a differential torus clutch ($0 : 1$ gear ratio on the four `k1` shells vs. Kronecker phase steps modulo $p_r$), hitting sequential milestones at $k = 0$ ($S_0$, 999b: $4/6$ `r1`, $\Phi_9 \equiv 20$, `1024k1-B` QR), $k = 39$ (1,006b: first $\Phi_9 \equiv 0$, $3/6$ `r1`), $k = 56$ (1,006b: first $6/6$ `r1` QR, $\Phi_9 \equiv 48$), **$k = 11316$ (`0x2c34`, $S^\star$, 1,014b: minimal $\Phi_9 + 6/6\text{ }\texttt{r1}$ hit and first $12/12$ phase-lock including `secp1024k1-B`)**, $k = 12875$ and $k = 21517$ ($\Phi_9 + 6/6\text{ }\texttt{r1}$, `1024k1-B` twist), and $k = 22711$ (`0x58b7`, 1,015b: second full $12/12$ phase-lock).

{% include cross-field-torus.html %}

### 5.3 Out-of-Sample Cross-Curve Audit and Higher-Width Continuations

Auditing $S^\star$ across **47 additional standardized curves** outside the fitted `k1`/`r1` sets (detailed in the [companion cross-curve audit](/blog/itar-escrow-postulate-curve25519-and-cross-curve-s-audit/)) confirms clean reversion to the $50\%$ binomial baseline (**23 / 47 = 48.9%** on-curve, zero `2H = G` matches): `1/5` on SEC 2's remaining prime curves (`secp112r1` only; `112r2, 128r1, 128r2, 160r2` twist), `2/5` on ANSI X9.62's remaining prime curves (`prime192v2, prime239v2`), `1/7` on Brainpool `r1` (`brainpoolP192r1` only) and `4/7` on Brainpool `t1`, `8/12` on NIST/SEC 2 binary curves `sect163k1`–`sect571r1` (where prime degrees $m$ satisfy $6 \nmid m$, so $\mathrm{GF}(64) \not\subset \mathrm{GF}(2^m)$), `4/5` on SafeCurves (`Curve25519, M-383, M-511, E-521`), and `3/6` on pairing/national curves (`BN254, BLS12-381, SM2`). Along higher-width SEC 2 Koblitz continuations $p_w = 2^w - 2^{32} - c_w \equiv 1 \pmod{21}$, the very first 512-bit prime-order candidate (`c = 7433`) places **`b = 3, 5, 7` in a single prime-order sextic coset** (with $b = 7$ hosting unreduced $T_{166}$, $S_0 \bmod p_{512}$, and $S^\star \bmod p_{512}$ simultaneously), whereas the next Mersenne prime above 1,000 bits ($M_{1279} = 2^{1279} - 1 \equiv 1 \pmod{21}$) hosts unreduced $T_{166}$ and $S^\star$ together on $y^2 = x^3 + 3$ but has composite group order across all six $j = 0$ twists.

---

## 6. TRNG Private-Key Model for $D$ and Non-Necessity of Local $T_{166}$ Tweaks

### 6.1 Closed Forward Specification under TRNG Conditioning

Modeling $D = D_0 + k M$ as a secret key prefix sampled from a hardware True Random Number Generator (TRNG) and conditioned onto the multi-curve lattice yields **Algorithm 1** (selecting minimal $k = 11316$ in Step 3 reproduces $S^\star$, all four SEC 2 `k1` curves bit-for-bit, and Table 4):

<div class="algorithm-box">
  <div class="algorithm-head">Algorithm 1: TRNG-Conditioned Master Polynomial Selection and Multi-Family Projection</div>
  <div class="algorithm-io">
    <div><strong>Low 166-bit framing term ($D = 0$):</strong> $T_{166} = A z^{39} + B z + 3 = \texttt{0x3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63}$ ($z = 16$, $\Phi_9(u) \mid T_{166}(u)$).</div>
    <div><strong>Reconstructed SEC 2 polynomial ($P_k(z) = q_k (p_{224} p_{256}) z^{42} + T_{166}$):</strong> $q_0 = \texttt{0x6f2abe8b6e28a8f56e0150eb0589775a3e79538dc9b7b539a65e689302becdbfa0558fc4dfb9202c5d23cda5}$ (351b, $k = 0 \implies S_0 = P_0(16)$, 999b); $q^\star = q_0 + 11316 \, p_{160} p_{192} = \texttt{0x2c346f2abe8b6e28a8f56e0150eb05894b26300bf2b5c6a58c65a65e689302becdbfa055bbf8f1387ea4f1610669}$ (366b, $k = 11316 \implies S^\star = P^\star(16)$, 1,014b in Section 3.1).</div>
    <div><strong>Target curve suites:</strong> $W_{k1} = \{160, 192, 224, 256\}$ (plus $w = 1024$); $W_{r1} = \{\texttt{secp160r1}, \texttt{P-192}, \texttt{P-224}, \texttt{P-256}, \texttt{P-384}, \texttt{P-521}\}$.</div>
  </div>
  <div class="algorithm-body">
    <strong class="stage-label">Stage A — SEC 2 k1 Moduli and Twists</strong>
    <ol>
      <li>For $w \in W_{k1} \cup \{1024\}$, select $p_w = 2^w - 2^{32} - c_w \equiv 1 \pmod{21}$ admitting prime-order $b_w \in \{3, 5, 7\}$ (minimal odd-prime coset label $b_w$ for $W_{k1}$; unified parent $c_{1024} = 729761,\; b_{1024} = 7$). Set $M = p_{160} p_{192} p_{224} p_{256}$.</li>
    </ol>
    <strong class="stage-label">Stage B — Field-Eliminating TRNG Prefix ($P_k(z) = q_k (p_{224} p_{256}) z^{42} + T_{166}$)</strong>
    <ol start="2">
      <li>Sample (or in the SEC 2 fit, substitute) $B$-preserving boundary residues $(A_{160}, C_{160}) = (\texttt{0x004}, 2)$ and $(D_{192}, C_{192}) = (\texttt{0x55412}, 6)$ subject to $x_{160}^3 + 7 \in \mathrm{QR}(p_{160})$ and $x_{192}^3 + 3 \in \mathrm{QR}(p_{192})$, fix $x_{224} = x_{256} = T_{166}$, and compute unique $q_0 \in [0, p_{160} p_{192})$ so $D_0 = q_0 (p_{224} p_{256})$ satisfies $S_0 = D_0 z^{42} + T_{166} \equiv x_w \pmod{p_w}$ across all four <code>k1</code> fields.</li>
      <li>Rejection-sample $k \leftarrow \mathrm{TRNG}([0, 2^{24}))$ (or $[0, 2^\lambda)$) until $S = P_k(16) = (q_0 + k p_{160} p_{192})(p_{224} p_{256}) z^{42} + T_{166}$ satisfies: (a) $\Phi_9(u) \mid S(u)$, (b) $(S \bmod p_r)^3 - 3(S \bmod p_r) + b_r \in \mathrm{QR}(p_r)$ for all $r \in W_{r1}$, and (c) $S^3 + 7 \in \mathrm{QR}(p_{1024})$ (minimal qualifying index: $k = 11316 \implies S = S^\star$).</li>
    </ol>
    <strong class="stage-label">Stage C — Deterministic Curve Point Generation (Reducing $S = P_k(16)$, Not Unlifted $T_{166}$)</strong>
    <ol start="4">
      <li>On each <code>k1</code> curve ($w \in W_{k1} \cup \{1024\}$): set $x(H_w) = S \bmod p_w$ using the <strong>full polynomial value $S = P_k(16) = q_k (p_{224} p_{256}) 16^{42} + T_{166}$</strong> (equivalently $S_0 \bmod p_w$ or $S^\star \bmod p_w$ on $W_{k1}$—<em>not</em> unlifted $T_{166} \bmod p_w$, which omits $q_k (p_{224} p_{256}) 16^{42}$ and therefore differs on <code>secp160k1</code> and <code>secp192k1</code>), select even $y(H_w)$, and publish $G_w = [2] H_w$.</li>
      <li>On each <code>r1</code> curve ($r \in W_{r1}$): set $x(H_r) = S^\star \bmod p_r$ with even $y(H_r) \in E_r(\mathbb{F}_{p_r})$, yielding prime-order anchor $H_r^\star$ (constructive single-curve basis change $G_r = [t_r] H_r^\star$ only; $\mathrm{Hom} = \{0\}$ across distinct curves).</li>
    </ol>
  </div>
</div>

<details class="param-card">
<summary>Self-Contained Stage C Verification (Python 3 · S★ mod p_w = S₀ mod p_w = x(H_w) vs. unlifted T₁₆₆ mod p_w)</summary>

```python
p160 = (1 << 160) - (1 << 32) - 21389
p192 = (1 << 192) - (1 << 32) - 4553
p224 = (1 << 224) - (1 << 32) - 6803
p256 = (1 << 256) - (1 << 32) - 977

T166 = 0x3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63
q0   = 0x6f2abe8b6e28a8f56e0150eb0589775a3e79538dc9b7b539a65e689302becdbfa0558fc4dfb9202c5d23cda5
S0   = q0 * (p224 * p256) * (16 ** 42) + T166                       # k = 0     (999 bits)
Sstar = (q0 + 11316 * p160 * p192) * (p224 * p256) * (16 ** 42) + T166  # k = 11316 (1,014 bits)

assert S0 % p160 == Sstar % p160 == 0x48ce563f89a0ed9414f5aa28ad0d96d6795f9c62         # secp160k1 x(H) ✓ (vs T166 % p160 = 0x78ce56...72dde2)
assert S0 % p192 == Sstar % p192 == 0x554123b78ce563f89a0ed9414f5aa28ad0d96d6795f9c66  # secp192k1 x(H) ✓ (vs T166 % p192 = T166)
assert S0 % p224 == Sstar % p224 == 0x3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63       # secp224k1 x(H) ✓
assert S0 % p256 == Sstar % p256 == 0x3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63       # secp256k1 x(H) ✓
```
</details>

### 6.2 Proof That Local QR Rejection Did Not Force `secp192k1` or `secp160k1`

A zero-parameter algebraic check refutes the local try-and-increment hypothesis ("copy $T_{166}$ into each field and modify boundary digits only when $T_{166}$ is not a square on the curve"):

- **On `secp192k1` ($y^2 = x^3 + 3$):** Direct evaluation modulo $p_{192}$ confirms $\bigl(\frac{T_{166}^3 + 3}{p_{192}}\bigr) = +1$ (valid low nibbles $C \in \{3, 7, 9, 10, 11\}$). Thus **$T_{166}$ itself ($D_{192} = 0,\; A = \texttt{0x3b7},\; C = 3$) was already a valid prime-order half-point on `secp192k1`**; curve membership forced neither $D_{192} = \texttt{0x55412}$ nor $C = 3 \to 6$.
- **On `secp160k1` ($y^2 = x^3 + 7$):** Both $T_{166} \bmod 2^{160}$ ($A = \texttt{0x007},\; C = 3$) and $T_{166} \bmod p_{160}$ are **already quadratic residues** modulo $p_{160}$, and even after setting $A = \texttt{0x004}$, $C = 3$ was already a quadratic residue ($C \in \{0, 1, 2, 3, 6, 12, 13, 15\}$).

### 6.3 TRNG Statistical Consistency, $2^{-13}$ Filter Cost, and Key Equivocation

Under a physical TRNG source, high Kolmogorov complexity ($K(D) \approx \lvert D \rvert$) is expected by construction: $D^\star$ passes NIST SP 800-22 monobit ($439 / 846$ ones, $p = 0.271$), runs ($423$ vs. $423.4$, $p = 0.985$), and nibble $\chi^2$ ($8.83$, $15$ d.f.) checks, as do $D_0$ ($p = 0.066$, runs $p = 0.687$), $B$ ($p = 0.746$), and $T_{166}$ ($p = 0.438$). Stage B.3 imposes independent acceptance probabilities of $1/64$ ($\Phi_9$), $1/64$ ($6\text{-}r1$), and $1/2$ (`1024k1-B`), for a joint acceptance rate of **$2^{-13} = 1 / 8{,}192$** ($< 50\text{ ms}$ in software; verified over $262{,}144$ uniform 24-bit draws: **$32$ full hits observed vs. $32.0$ expected**). Table 5 summarizes what `k1` parameters reveal and what remains information-theoretically hidden.

| Polynomial component in $P_k(z) = q_k (p_{224} p_{256}) z^{42} + T_{166}$ | Bit width | Observable from SEC 2 `k1`? | Field-elimination role &amp; ECC security / provenance status |
| --- | ---: | --- | --- |
| Framing block $T_{166} = A z^{39} + B z + 3$ | `168` *(166 active)* | **Yes** (`224` &amp; `256`; $B$ on all 4) | **Established ($\ll 2^{-400}$).** Proves shared `k1` generator provenance; $\Phi_9(u) \mid T_{166}(u)$. |
| Annihilator $(p_{224} \cdot p_{256})$ in $D_k = q_k (p_{224} p_{256})$ | `480` | **Yes** (public field primes) | Vanishes identically $\bmod\,p_{224}$ and $\bmod\,p_{256}$; eliminates 480 bits from $D_k$ and cancels $B$ from $D_0$. |
| Orthogonal base quotient $q_0 = (\alpha_{160} p_{192} + \alpha_{192} p_{160}) \bmod p_{160} p_{192}$ | `351` | **Yes** (unique $\bmod\,p_{160} p_{192}$) | Isolates `160`/`192` shifts (not forced by QR); exhibits generic Minkowski &amp; GLV norms (no lattice trapdoor). |
| Upper TRNG subkey $k = \lfloor D_k / M \rfloor$ in $q_k = q_0 + k (p_{160} p_{192})$ | `24` *(in 1,024b)* or $\lambda$ | **No — 0 bits leak to `k1`** | Eliminated $\bmod\,p_w$ on all four `k1` curves ($\approx 2{,}048$ valid keys in $\mathbb{F}_{p_{1024}}$), while steering `r1` and `1024k1-B`. *(Non-falsifiable from `k1` bits alone.)* |

### 6.4 Adversarial Dual: The ITAR-Era Rigid-Curve NOBUS Escrow Postulate

Whereas Algorithm 1 models $D_k$ as benign hardware-TRNG entropy, its adversarial dual—developed in [The ITAR Escrow Postulate](/blog/itar-escrow-postulate-curve25519-and-cross-curve-s-audit/)—postulates that a **genuinely secure, zero-freedom, twist-secure Montgomery curve** (concretely **Curve25519**: $p = 2^{255} - 19$, minimal twist-secure $(A - 2)/4 = 121665 \implies A = 486662$ with prime-cofactor orders $(8\ell, 4\ell')$, and minimal prime-order basepoint $u = 9$ on Montgomery's 1987 form, or an analogous rigid curve) was known internally during the pre-2000 U.S. export-control regime (ITAR / pre-January 2000 Commerce BXA encryption rules) and withheld from public literature until after FIPS 186-2 (January 2000) and SEC 2 (September 2000) locked in global `r1`/`k1` parameters. Under Young–Yung kleptography (SETUP), anchoring a master secret $k_{25519} \in \mathbb{Z}/\ell\mathbb{Z}$ on a separate rigid curve resolves the circularity defect of `Dual_EC_DRBG` (which placed $P = [e] Q$ on `P-256` itself) and yields twist-secure 255-bit coordinates indistinguishable from uniform random strings (Elligator).

Group theory imposes a strict boundary on what such an anchor can and cannot do:
- **No direct curve-to-curve homomorphism:** Because $p_r \neq 2^{255} - 19$ (distinct prime characteristics) and $\gcd(n_r, \ell_{25519}) = \gcd(n_r, \ell'_{25519}) = 1$ (distinct prime group orders), Lagrange's theorem ($\mathrm{Hom}(\mathbb{Z}/n_r\mathbb{Z}, \mathbb{Z}/\ell_{25519}\mathbb{Z}) = \{0\}$) and Tate's isogeny theorem rule out any algebraic map transferring static NIST public keys $Q = [d] G_r$ onto Curve25519.
- **Bit-encoding escrow channels only:** Any bridge between a Curve25519 master key and NIST/SEC 2 curves must cross at the integer encoding layer—either as **one-way provenance escrow** (deriving FIPS 186 `SEED`s, `r1` generator tweaks $t_r$, or $D_k$ from $\mathrm{X25519}(k_{25519}, P_i)$, which conceals parameter provenance without weakening static ECDLP) or as **implementation-level nonce/DRBG SETUP** (steganographically escrowing ephemeral ECDSA nonces or RNG state against $U_{\text{master}} = \mathrm{X25519}(k_{25519}, 9)$). Empirically, halving $u = 9$ modulo $\ell_{25519}$ on Curve25519 yields a full-width 255-bit coordinate (`0x594cc3d8...393c`), and the five FIPS 186 `r1` seeds plus $(B, T_{166}, q_0, q^\star, S_0, S^\star)$ split $7/4$ between $E_{25519}$ and $E'_{25519}$ with zero reverse scalar-multiplication hits, consistent with uniform or forward-hashed bitstrings.

---

## 7. ECC Security Analysis and Conclusion

None of the polynomial decompositions or cross-family projections in this paper degrades the elliptic-curve discrete-logarithm problem (ECDLP) on `secp160k1`–`secp256k1`, `secp160r1`–`P-521`, or `secp1024k1-B`:

1. **Prime group order ($h = 1$), non-anomalous trace ($t \neq 1$), and high embedding degree:** Every curve examined has verified prime order $n \neq p$ (preventing Pohlig–Hellman, small-subgroup, and Smart–Satoh–Araki $p$-adic attacks, with Proposition 1 keeping all six `r1` projections off composite-order quadratic twists) and large MOV/Frey–Rück embedding degree.
2. **Absence of GLV or cross-factor lattice trapdoors:** As verified in Section 3.4, neither the 1,024-bit cross-factor lattice (13) nor the CM endomorphism GLV lattices $\mathcal{L}_w$ contain sub-Minkowski short vectors for $q_0, q^\star, D^\star,$ or $S^\star$.
3. **Generator Discrete-Log Independence, Basis-Change Cancellation, and Tweak Non-Connection:** On `k1`, because $2^{-1} \equiv (n_w + 1)/2 \pmod{n_w}$ is a public group automorphism, $(H_w, 2 H_w, 2 d H_w)$ is polynomially equivalent to $(G_w, d G_w)$ and reveals zero bits of user keys $Q = d G_w$; in ECDSA, rewriting $(R, Q) = ([u] G_w, [d] G_w)$ over $H_w$ scales both unknowns to $(2u, 2d)$ inside $s \equiv (2u)^{-1}(2z + r \cdot 2d) \pmod{n_w}$, yielding a rank-$1$ ($\det = 0$) multiple of $u s - r d \equiv z \pmod{n_w}$ rather than the rank-$2$ scalar system produced by fixed or proportional signing nonces. On `r1`, "connecting" curves requires a group homomorphism, and knowing $t_r$ in $G_r = [t_r] H_r^\star$ does not create one: distinct field characteristics and coprime prime orders force $\mathrm{Hom}(E_{b_w}(\mathbb{F}_{p_w}), E_r(\mathbb{F}_{p_r})) = \{0\}$. Knowing $t_r$ only changes basis on one curve ($Q = [d] G_r = [d \cdot t_r] H_r^\star$, touching nobody's keys and leaving $d$ equally unknown regardless of how many curves share an anchor derivation), while recovering $t_r = \log_{H_r^\star}(G_r)$ from public $(H_r^\star, G_r)$ is itself a full ECDLP. Generators may share a derivation; points across curves never become connected, tweak or no tweak.
4. **Ring-homomorphism and global-lifting ($\mathbb{Q} \leftrightarrow \mathbb{F}_p$) boundaries:** Divisibility by $\Phi_9(u)$ in $\mathrm{GF}(2)[u]$ and CRT lifting in $\mathbb{Z}/M\mathbb{Z}$ act on integer representations; because carryless binary arithmetic does not commute with $\mathbb{F}_p$ field operations, no group homomorphism maps $E_b(\mathbb{F}_{p_w})$ into a characteristic-2 group. Likewise, theorems governing the global Mordell–Weil rank $\operatorname{rank} E(\mathbb{Q})$ or $L(E, s)$ at $s = 1$ over $\mathbb{Q}$ supply no computable discrete-log lift from $E_b(\mathbb{F}_{p_w})$ into $E_b(\mathbb{Q})$ (on `secp256k1`'s global curve $E_7 / \mathbb{Q}$, $E_7(\mathbb{Q}) = \{\mathcal{O}\}$ contains no non-trivial rational points at all, and lifting arbitrary $\mathbb{F}_p$ points to low-rank global curves faces exponential canonical-height blowup).
5. **Ordinary CM rank-2 endomorphism ring vs. supersingular quaternion `EndRing` algorithms:** Recent algorithms for the supersingular endomorphism ring problem (`hexagon:2612.05516v1`, giving an $L_p[1/2, \sqrt{3/8}]$ quantum circuit under Rankin–Selberg GRH and an unconditional classical polynomial-time algorithm from one $p$-inert endomorphism $\beta$ on supersingular $A / \mathbb{F}_{p^2}$) target post-quantum isogeny schemes (`SQIsign`, `SCALLOP`) where the public key is a supersingular curve hiding a rank-4 quaternion maximal order $\mathrm{End}(A) \subset B_{p,\infty}$ (weight-2 Brandt theta series). They do not apply to SEC 2 `k1` or NIST `r1` curves: for $j = 0$, $p_w \equiv 1 \pmod{21} \implies p_w \equiv 1 \pmod{3}$ splits in $\mathbb{Q}(\sqrt{-3})$, so every `k1` curve is **ordinary** ($p_w \nmid t_w$) rather than supersingular ($p \equiv 2 \pmod{3}$), its rank-2 commutative endomorphism ring $\mathrm{End}(E_{b_w}) = \mathbb{Z}[\tfrac{1+\sqrt{-3}}{2}]$ ($h(-3) = 1$) is already completely public in $O(1)$ time (yielding only the standard $\sqrt{6}$ GLV Pollard-$\rho$ symmetry factor), Theorem C's $p$-inertness condition fails, and recovering $d$ from $Q = [d] G_w \in E_{b_w}(\mathbb{F}_{p_w})$ is a cyclic point-group ECDLP (where quantum cost is already governed by polynomial-time Shor's algorithm at $\sim 2{,}330$ logical qubits rather than $2^{42}$-qubit quaternion `EndRing`).

In summary, factoring the field-modulus product $(p_{224} \cdot p_{256})$ directly into $P^\star(z) = q^\star (p_{224} \cdot p_{256}) z^{42} + A z^{39} + B z + 3$ reduces the entire four-curve SEC 2 `k1` generator anomaly, its 1,024-bit parent `secp1024k1-B` (and 858-bit-dropping twist `secp1024k1-B₃`), and rational prime-order compatibility across all six SEC 2 / NIST `r1` curves to a single 366-bit orthogonal quotient $q^\star = q_0 + 11316 \, p_{160} p_{192}$ with zero per-curve exceptions and zero demonstrated ECDLP weakness. The remaining open questions are historical and provenance-oriented: testing whether any ANSI X9.62 / FIPS 186 seed record links $H_r^\star(k)$ to the published `r1` base points $G_r$, determining how the 166-bit $\Phi_9$-divisible block $T_{166}$ was drawn given that it already lay on `secp192k1` and `secp160k1`, and locating contemporaneous 1998–2000 Certicom generation notes.