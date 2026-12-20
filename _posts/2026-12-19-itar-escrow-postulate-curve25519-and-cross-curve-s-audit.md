---
title: "The ITAR Escrow Postulate: Curve25519, Asymmetric NOBUS Anchors, and a Cross-Curve Audit of S★"
seo_title: "ITAR Escrow Postulate, Curve25519 & Cross-Curve S★ Audit | Rick Mark-Penwell"
date: "2026-12-19 20:10:00 -0700"
last_modified_at: 2026-12-19
description: "Testing an ITAR-era rigid-curve escrow postulate for NIST/SEC 2 curves, falsifying RSA p·q structure in S★, and auditing S★ and q★ across 50+ curves."
tags:
  - working draft
  - cryptography
math: true
curve_figure: true
references:
  - curve25519-2006
  - montgomery-1987
  - young-yung-1996
  - shumow-ferguson-2007
  - elligator-2013
  - bxa-crypto-rule-2000
  - openai-math-386-2026
  - explainx-bsd-2026
  - sec2
  - fips-186-5
  - sp-800-186
  - rfc5639
  - safecurves
  - bada55-2014
  - curve-walk
  - ecc-curve-research
  - {"title": "A Unified 1,024-Bit Generative Model for the SEC 2 Prime-Field Koblitz Curves", "url": "/research/unified-1024-bit-koblitz-construction/", "type": "post"}
  - {"title": "Concealment, Not Security: the Free Generator and the Verifiably-Random Coefficient", "url": "/blog/concealment-not-security-free-generator/", "type": "post"}
  - {"title": "An Undisclosed Generation Procedure in the SEC 2 Prime Koblitz Curves", "url": "/blog/undisclosed-generation-procedure-sec-2-prime-koblitz-curves/", "type": "post"}
  - {"title": "Contrived r2: hiding shared half-points behind scalar tweaks", "url": "/blog/contrived-r2/", "type": "post"}
---
*Working draft.* See [About 'WIP'](/blog/about-wip/) and the companion working paper, [A Unified 1,024-Bit Generative Model for the SEC 2 Prime-Field Koblitz Curves](/research/unified-1024-bit-koblitz-construction/). Verification scripts accompany this work at [https://github.com/rickmark/curve-walk](https://github.com/rickmark/curve-walk).

In the [unified 1,024-bit Koblitz paper](/research/unified-1024-bit-koblitz-construction/), factoring $(p_{224} \cdot p_{256})$ out of the 1,014-bit master source $S^\star = P^\star(16) = q^\star (p_{224} \cdot p_{256}) \cdot 2^{168} + T_{166}$ reduced the four-curve SEC 2 `k1` half-point anomaly and rational prime-order compatibility across all six SEC 2 / NIST `r1` curves to a 366-bit quotient $q^\star = q_0 + 11316 \, (p_{160} p_{192})$. That paper modeled the non-public prefix $D_k = (D_0 + k M)$ under a benign baseline: raw bits drawn from a hardware true random number generator (TRNG) and conditioned onto the multi-curve lattice.

This post examines the adversarial dual of that baseline—an explicit **threat-model postulate**—and reports three sets of concrete algebraic tests:

1. **The ITAR-Era Rigid-Curve Escrow Postulate:** Suppose a deterministically rigid, twist-secure curve—concretely **Curve25519** (or an equivalent minimal Montgomery curve)—is genuinely secure and served internally as an asymmetric *“Nobody But Us”* (NOBUS) anchor protecting a keyed degree of freedom in the NIST / SEC 2 ecosystem during the period when strong cryptography remained under U.S. export controls (ITAR / pre-2000 EAR), only entering open academic literature after NIST standardization was complete. What mechanisms under this postulate are algebraically viable, and which are ruled out by group theory?
2. **Falsification of RSA $N = p \cdot q$ Semiprime Structure and Global Mordell–Weil ($E_b(\mathbb{Q})$) Rational-Point Origins:** Could the 1,014-bit master integer $S^\star$ (or $S_0$, $S_{1006}$, $S_{\mathrm{CRT}}$, $D^\star$, $q^\star$, $q_0$, $T_{166}$, or $B$) actually be an embedded **RSA-1024 modulus $N = p \cdot q$**, or the reduction of a global rational point $P \in E_b(\mathbb{Q})$ on the Mordell curves $y^2 = x^3 + b$ over $\mathbb{Q}$? Direct factorization and global Mordell–Weil checks rule out both hypotheses across every candidate.
3. **Unreduced `P-384` Tests of $(q_0, q^\star)$ and a 50+ Curve Audit of Large $S$ Points:** Testing $q_0$ (351 bits) and $q^\star$ (366 bits) unreduced as coordinates and private keys on `P-384` and 18 other curves, followed by a sweep of $T_{166}, S_{\mathrm{CRT}}, S_0, S_0 + 1780M, S_{1006},$ and $S^\star$ across OpenSSL's prime and binary suites, SafeCurves, pairing/ZK curves, `secp512k1`, and Mersenne $M_{1279} = 2^{1279} - 1$.

Throughout, **proven mathematical facts and negative results are separated explicitly from the working postulate**. Nothing below demonstrates an active break of `P-256`, `P-384`, `secp256k1`, or `Curve25519`.

---

## 1. The ITAR-Era Rigid-Curve Escrow Postulate

### 1.1 Why a Keyed Weakness Requires a *Secure* Underlying Curve

Any intentional weakness in standardized elliptic-curve cryptography divides into two fundamentally incompatible designs:

- **Unkeyed algebraic trapdoors** (e.g., a hidden sub-exponential Weil-descent, index-calculus, or special-field discrete-log shortcut on `P-256` or `P-384`): there is **no secret key**. Anyone who independently discovers the mathematics can break every user's keys, violating the NOBUS requirement once the theorem leaks.
- **Asymmetric kleptographic trapdoors (Young & Yung SETUP, 1996):** a backdoor is locked behind a public key $U_{\text{master}} = [k_{\text{master}}] G_{\text{anchor}}$ on a **genuinely hard underlying group**. Even if an outside analyst reverse-engineers the entire specification, exploiting it—or proving two outputs were linked by the trapdoor—reduces to solving ECDLP or DDH on the anchor curve.

Notice the structural circularity in NIST SP 800-90A's `Dual_EC_DRBG` (Shumow & Ferguson, 2007): `Dual_EC` placed its escrow relation $P = [e] Q$ **on `P-256` itself**. If `P-256` ever possessed an algebraic discrete-log weakness, third parties could solve $(P, Q)$ for $e$ and seize the backdoor. Placing $k_{\text{master}}$ on a **separate, maximally rigid, twist-secure curve** eliminates that circularity: the anchor curve provides full $\approx 2^{126}$ Pollard-$\rho$ security precisely so that the escrow key cannot be recovered by adversaries.

### 1.2 Why Curve25519 Fits the Anchor Profile—and the 1996–2005 Export-Control Timeline

At first glance, chronology appears to forbid Curve25519 from playing any role in late-1990s curve standardization: ANSI X9.62 (`prime192v1`–`prime256v1`, 1998), FIPS 186-2 (`P-192`–`P-521`, January 2000), and SEC 2 v1.0 (`secp160k1`–`secp256k1`, September 2000) predate Bernstein's *Curve25519* paper (posted 2005; PKC 2006) by five to seven years.

Set beside the regulatory and mathematical timeline, however, the postulate admits a coherent historical window:

| Year | Mathematical, Regulatory, or Standardization Milestone |
| :---: | --- |
| **1987** | Peter Montgomery publishes the Montgomery curve form $B y^2 = x^3 + A x^2 + x$ and differential $x$-only ladder. |
| **1992–1996** | Strong ECC and asymmetric cryptography remain restricted as munitions on the U.S. Munitions List under **ITAR** (22 CFR Part 121, Category XIII(b)); Executive Order 13026 (Nov 1996) transfers commercial encryption jurisdiction to Commerce EAR while retaining strict export licensing. |
| **1996** | Adam Young and Moti Yung publish *kleptography* (SETUP) at CRYPTO '96, formalizing asymmetrically backdoored key and parameter generation. |
| **1998–1999** | ANSI X9.62-1998 and NSA/NIST draft the `r1` prime curves (160-bit opaque SHA-1 `SEED`s + undocumented base points $G_r$). In May 1999, the Ninth Circuit rules in *Bernstein v. U.S. Department of Justice* that cryptographic source code is protected First Amendment speech. |
| **Jan 2000** | On **January 14, 2000**, Commerce/BXA issues its landmark encryption export liberalization rule (65 FR 2492). The same month, NIST issues **FIPS 186-2**, locking in `P-192` through `P-521`, followed by Certicom's **SEC 2 v1.0** in September 2000. |
| **2005–2006** | Five years after export decontrol and NIST/SEC 2 standardization, Curve25519 is published openly in the academic literature, followed by Ed25519, Elligator (2013), and SafeCurves. |

Mathematically, **convergent deterministic discovery** of Curve25519 prior to 2005 requires zero shared notes with its later academic author because Bernstein fixed every Curve25519 parameter by **strict minimality**:

1. **Minimal pseudo-Mersenne field below $2^{255}$:** $p_{25519} = 2^{255} - 19$ is uniquely the largest prime $< 2^{255}$.
2. **Minimal twist-secure Montgomery coefficient:** $(A - 2)/4 = 121665 \implies A = 486662$ is the **smallest positive integer** yielding prime-cofactor twist security ($\#E = 8 \ell$ and $\#E' = 4 \ell'$ with both $\ell \approx 2^{252}$ and $\ell' \approx 2^{253}$ prime), large CM discriminant, and full MOV embedding degree.
3. **Minimal prime-order basepoint:** $u = 9$ is the **smallest positive integer** $u$-coordinate of prime order $\ell$ (corresponding birationally under $u = \frac{1 + y}{1 - y}$ to Ed25519's minimal $y = 4/5$).

Any internal team in 1997 executing that deterministic minimal search on Montgomery's 1987 curve equation for an unbackdoored, twist-secure 255-bit escrow curve would land on $(2^{255} - 19,\; A = 486662,\; u = 9)$. And **twist security** gives such an anchor a decisive kleptographic advantage over short-Weierstrass curves: whereas ~50% of 256-bit integers fail curve membership on `P-256`, **every** 255-bit integer $u \in \mathbb{F}_{2^{255}-19}$ is a valid Montgomery $u$-coordinate on either $E_{25519}$ or its equally hard prime-cofactor twist $E'_{25519}$, making raw points indistinguishable from uniform random bitstrings (later formalized via Elligator).

### 1.3 Three Candidate Mechanisms—and a Hard Algebraic Boundary

Under this postulate, how could Curve25519 (or an equivalent rigid curve) underlie a keyed weakness or secret in the NIST / SEC 2 curves? Group theory separates what is possible from what is impossible:

1. **Mechanism A — Parameter & Seed Provenance Escrow (*Algebraically Viable; Provenance Only*):**
   A designer holding a 252-bit secret scalar $k_{25519} \in \mathbb{Z}/\ell\mathbb{Z}$ derives the undocumented free parameters highlighted in [Concealment, Not Security](/blog/concealment-not-security-free-generator/)—the 160-bit FIPS 186 `SEED`s, the `r1` base-point discrete-log tweaks $t_r$ in $G_r = [t_r] H_r^\star$, or the non-public blocks $(B, q_0, k)$ in $S^\star$—from $\mathrm{X25519}(k_{25519}, P_i)$. Curve25519's one-wayness conceals the common master key from outside analysts. **Boundary:** As proved in [Section 7 of the unified paper](/research/unified-1024-bit-koblitz-construction/), knowing how `SEED` or $t_r = \log_{H_r^\star}(G_r)$ was chosen **does not by itself recover static user private keys** $d_{\text{user}}$ from $Q_{\text{user}} = [d_{\text{user}}] G_r$ in a prime-order group.
2. **Mechanism B — Nonce / DRBG Kleptographic Escrow (EC-SETUP, *Viable in Compromised Implementations*):**
   In ECDSA or ECDH on `P-256` / `P-384`, recovering a single per-signature nonce $k_{\text{ECDSA}}$ recovers the user's long-term NIST private key $d_{\text{user}}$ linearly. An RNG, HSM firmware, or deterministic-nonce module embedding a Curve25519 master public key $U_{\text{master}} = \mathrm{X25519}(k_{25519}, 9)$ can draw ephemeral $r$, leak $R = \mathrm{X25519}(r, 9)$ steganographically as uniform-looking bits (exploiting Curve25519's twist security), and derive the NIST nonce or key from $S = \mathrm{X25519}(r, U_{\text{master}})$. Here **Curve25519's security is literally the sole cryptographic lock** protecting every affected NIST key from third-party recovery via $S = \mathrm{X25519}(k_{25519}, R)$.
3. **Mechanism C — Direct Algebraic Homomorphism $E_{\text{NIST}}(\mathbb{F}_{p_r}) \to E_{25519}(\mathbb{F}_{2^{255}-19})$ (*Algebraically Impossible*):**
   Could a secret Curve25519 key unlock a hidden algebraic map (isogeny, pairing, or Weil descent) transferring a static NIST public key $Q = [d] G_r$ onto Curve25519? **No.** Two hard obstructions forbid it:
   - **Distinct prime characteristics:** $p_{256}, p_{384}, p_{521} \neq 2^{255} - 19$, so no ring homomorphism connects $\mathbb{F}_{p_r}$ and $\mathbb{F}_{2^{255}-19}$.
   - **Distinct prime group orders (Lagrange's theorem & Tate's isogeny theorem):** Because $n_r$ and $\ell_{25519}$ (as well as $\ell'_{25519}$) are distinct primes, $\mathrm{Hom}(\mathbb{Z}/n_r\mathbb{Z}, \mathbb{Z}/\ell_{25519}\mathbb{Z}) = \{0\}$, and Tate's theorem restricts $\mathbb{F}_p$-isogenies to curves of *identical* group order over the *same* field $\mathbb{F}_p$.

   Consequently, any escrow bridge between Curve25519 and NIST curves **must cross at the integer / bit-encoding layer** (seed generation, generator scalar selection, or PRNG/nonce derivation), never via an algebraic homomorphism between the curve groups.

### 1.4 Empirical Check Against Curve25519

Testing our reconstructed constants and the five FIPS 186-2 `r1` seeds directly on $E_{25519} : v^2 = u^3 + 486662 u^2 + u \pmod{2^{255} - 19}$ confirms:
- **No compact half-point on Curve25519:** Unlike `secp224k1` and `secp256k1` (where $x(G/2) = T_{166}$ drops 90 bits), halving $u = 9$ in Curve25519's prime-order subgroup $\ell$ yields a full-width 255-bit coordinate:
  `u([(ℓ + 1)/2] · 9) = 0x594cc3d82a642eea12867f80b17adb7a01c17e7cbc0e97b543b9b0f7f459393c`.
- **Uniform curve-vs.-twist split ($u \bmod 2^{255}-19$):** `P-192 seed` (exact prime order $\ell$, zero 8-torsion), `P-224 seed`, `P-256 seed`, $T_{166}$, $q^\star$, $S_0$, and $S^\star$ land on $E_{25519}$ ($8\ell$), whereas `P-384 seed`, `P-521 seed` (prime twist order $\ell'$), $B$, and $q_0$ (prime twist order $\ell'$) land on $E'_{25519}$ ($4\ell'$)—a $7/4$ split matching uniform bitstrings.
- **Forward one-wayness:** Computing $\mathrm{X25519}(d, 9)$ with these constants as scalars $d$ yields no cross-hits, which is consistent with one-way forward output from an unknown secret scalar rather than a public scalar input.

---

## 2. Falsifying RSA $N = p \cdot q$ Structure in $S^\star$ and All Reconstructed Constants

Because $S^\star$ has **1,014 bits** (and $S_0$ has **999 bits**)—sitting just below a **1,024-bit RSA modulus**—a natural question is whether any reconstructed constant in our lattice could actually be an RSA public modulus $N = p \cdot q$ (a product of two large balanced primes).

A valid RSA modulus $N = p \cdot q$ must be odd, composite, free of small prime factors, and factor into **exactly two** large primes (with $2^{1023} < N < 2^{1024}$ for standard RSA-1024). Trial division combined with Pollard-$\rho$ factorization falsifies RSA semiprime structure across **every** constant and encoding variant:

| Constant / Variant | Bit Width | Explicit Small & Known Prime Factors Extracted | Remaining Cofactor | Total Prime Factors | Valid RSA $N = p \cdot q$? |
| --- | ---: | --- | --- | :---: | :---: |
| **`S★` ($k = 11316$)** | `1,014` | `5 × 353 × 2207 × 962963 × 1234617817` | Composite (`942b`) | **$\ge 7$** | **No** |
| **`2¹⁰²³ \| S★` (MSB-set 1024b)** | `1,024` | `109` | Composite (`1,017b`) | **$\ge 3$** | **No** |
| **`S₀` ($k = 0$)** | `999` | `7 × 43` | Composite (`991b`) | **$\ge 4$** | **No** |
| **`S₁₀₀₆` ($k = 39$)** | `1,006` | `46403669407` *(36-bit prime via Pollard-$\rho$)* | Composite (`971b`) | **$\ge 3$** | **No** |
| **`S₀ + 1780M`** | `999` | `3 × 19 × 3023` | Composite (`982b`) | **$\ge 5$** | **No** |
| **`S₀ + 2M`** | `999` | `37 × 1187 × 2179` | Composite (`973b`) | **$\ge 5$** | **No** |
| **`S_CRT` ($\bmod\,M$)** | `831` | `2⁷ × 5 × 7 × 2851 × 3303110143` *(even)* | Composite (`776b`) | **$\ge 13$** | **No** |
| **`D★ = q★ · p₂₂₄ · p₂₅₆`** | `846` | `13 × 47 × p₂₂₄ (224b) × p₂₅₆ (256b)` | Composite (`357b`) | **$\ge 6$** | **No** |
| **`D₀ = q₀ · p₂₂₄ · p₂₅₆`** | `831` | `11² × 894095359 × 1201964087 × p₂₂₄ × p₂₅₆` | Composite (`284b`) | **$\ge 8$** | **No** |
| **`q★` ($k = 11316$)** | `366` | `13 × 47` | Composite (`357b`) | **$\ge 4$** | **No** |
| **`q₀` ($k = 0$)** | `351` | `11² × 894095359 × 1201964087` | Composite (`284b`) | **$\ge 6$** | **No** |
| **`T₁₆₆` (shared half-point)** | `166` | `3 × 3513247399 × 17979416809` | Composite (`99b`) | **$\ge 5$** | **No** |
| **`B` (shared 19 bytes)** | `152` | `2 × 3 × 7 × 43 × 13217 × 147227 × 10701583` *(even)* | Composite (`87b`) | **$\ge 9$** | **No** |
| **`S★` / `S₀` (128-byte LE)** | `1,023` | `2¹⁰ × 5 × 19801` / `2²⁴ × 23` *(even)* | Composite (`997b` / `995b`) | **$\ge 14$** | **No** |

In particular, $S^\star$ ends in hex digit `3` in base 16 but in digit `5` in base 10 (`S★ mod 5 = 0`), immediately dividing by `5`, `353`, `2207`, `962963`, and `1234617817` while still leaving a 942-bit composite cofactor. None of the secret or public blocks is an RSA modulus.

### 2.1 Falsifying Global Mordell–Weil ($E_b(\mathbb{Q})$) Rational-Point Origins and BSD Rank Connections

With OpenAI's December 19, 2026 `openai/math` **Family 386** preprint release claiming a general proof of the **Birch and Swinnerton-Dyer (BSD) rank conjecture** ($\operatorname{rank} E(\mathbb{Q}) = \operatorname{ord}_{s=1} L(E, s)$) for all elliptic curves over $\mathbb{Q}$—while leaving the leading Taylor coefficient undetermined in general and still awaiting independent peer review and end-to-end Lean verification—two concrete arithmetic questions arise for the SEC 2 Koblitz curves $E_b : y^2 = x^3 + b$:

1. *Could the shared half-point $T_{166}$ or master lift $S^\star$ arise from reducing a global rational point $P \in E_b(\mathbb{Q})$ modulo $p_w$?*
2. *Does global Mordell–Weil rank over $\mathbb{Q}$ explain why SEC 2 selected $b \in \{3, 5, 7\}$ while skipping $b = 2$, or enable a global $\mathbb{Q}$-lifting (Xedni-style) shortcut for ECDLP on `secp256k1`?*

Direct checks over $\mathbb{Q}$ falsify every part of that hypothesis with zero free parameters:

| Global Mordell Curve $E_b / \mathbb{Q} : y^2 = x^3 + b$ | SEC 2 `k1` / Parent Curves Using $b$ | $\operatorname{rank} E_b(\mathbb{Q})$ &amp; Torsion *(classically proven)* | Mordell–Weil Generator $P_0 \in E_b(\mathbb{Q})$ | $X^3 + b = \square$ in $\mathbb{Z}$ for $X \in \{T_{166}, S_0, S^\star, q_0, q^\star\}$? | $[m] P_0 \bmod p_w = x(H_w)$ ($1 \le \lvert m \rvert \le 24$)? |
| --- | --- | :---: | :---: | :---: | :---: |
| **$E_2 : y^2 = x^3 + 2$** *(skipped in SEC 2)* | *Skipped at `160k1` ($c=18293$) &amp; `224k1` ($c=6803$)* | **Rank $1$**, trivial torsion | $(-1, 1)$ | **No (`0 / 5`)** | — |
| **$E_3 : y^2 = x^3 + 3$** | `secp192k1`, `secp1024k1-B₃` | **Rank $1$**, trivial torsion | $(1, 2)$ | **No (`0 / 5`)** | **No** *($x([10]P_0)$ num. = `766b`)* |
| **$E_5 : y^2 = x^3 + 5$** | `secp224k1` | **Rank $1$**, trivial torsion | $(-1, 2)$ | **No (`0 / 5`)** | **No** *($x([10]P_0)$ num. = `859b`)* |
| **$E_7 : y^2 = x^3 + 7$** | **`secp160k1`, `secp256k1`, `secp1024k1-B`** | **Rank $0$**, trivial torsion ($E_7(\mathbb{Q}) = \{\mathcal{O}\}$) | *None (no finite $\mathbb{Q}$-points)* | **No (`0 / 5`)** | **Impossible ($E_7(\mathbb{Q}) = \{\mathcal{O}\}$)** |

Three sharp boundaries follow immediately:

- **Zero global rational points on `secp256k1`'s equation ($y^2 = x^3 + 7$):** Long before December 2026, classical CM descent (Coates–Wiles, Rubin, and Gross–Zagier–Kolyvagin for analytic rank $\le 1$) established that $E_7 / \mathbb{Q} : y^2 = x^3 + 7$ has $\operatorname{rank} E_7(\mathbb{Q}) = \operatorname{ord}_{s=1} L(E_7, s) = 0$ and trivial torsion $E_7(\mathbb{Q}) = \{\mathcal{O}\}$. Because $E_7(\mathbb{Q})$ contains **no finite rational points at all**, neither `secp160k1` nor `secp256k1` could obtain $H_w$ or $G_w$ by reducing a global $\mathbb{Q}$-point, and no global Mordell–Weil lattice exists on $E_7(\mathbb{Q})$ into which `secp256k1` public keys could be lifted.
- **Global rank over $\mathbb{Q}$ does not separate skipped $b = 2$ from $\{3, 5, 7\}$:** Skipped $E_2 / \mathbb{Q}$ has the exact same global Mordell–Weil structure ($\operatorname{rank} = 1$, trivial torsion) as kept $E_3 / \mathbb{Q}$ and $E_5 / \mathbb{Q}$, ruling out a global rank or torsion filter behind SEC 2's omission of $b = 2$.
- **CRT coordinate lifting vs. BSD $L$-function rank:** Our lift $S^\star = P^\star(16)$ combines specific finite-field *point coordinates* $x(H_w) \in \mathbb{F}_{p_w}$ across four distinct curves via CRT over $\mathbb{Z}/M\mathbb{Z}$; it is not a rational point over $\mathbb{Q}$. Conversely, BSD relates asymptotic *point counts* $\#E(\mathbb{F}_p) = p + 1 - a_p$ across all primes $p$ on a single global curve $E/\mathbb{Q}$ to $\operatorname{rank} E(\mathbb{Q})$ and supplies no sub-exponential lift $E(\mathbb{F}_p) \to E(\mathbb{Q})$ (where canonical heights grow quadratically in $m$, already exceeding $766$–$859$ bits by $m = 10$).

---

## 3. Unreduced `P-384` Tests of $q_0$ (351 Bits) and $q^\star$ (366 Bits)

Eliminating $(p_{224} \cdot p_{256})$ from $D_0$ and $D^\star$ leaves the two active quotients:

```text
q₀ = 0x6f2abe8b6e28a8f56e0150eb0589775a3e79538dc9b7b539a65e689302becdbfa0558fc4dfb9202c5d23cda5      (351 bits)
q★ = 0x2c346f2abe8b6e28a8f56e0150eb05894b26300bf2b5c6a58c65a65e689302becdbfa055bbf8f1387ea4f1610669  (366 bits)
```

Because both satisfy $0 < q_0 < q^\star < 2^{366} < n_{384} < p_{384}$, **both embed unreduced into `P-384` (`secp384r1`)**—the CNSA 1.0 workhorse curve—both as field coordinates and as private keys:

1. **As unreduced $x$-coordinates on `P-384`:**
   - **`q₀` lands on the quadratic twist (`QR = −1`):** $(q_0^3 - 3 q_0 + b_{384} \mid p_{384}) = -1$, matching $S_0$'s exclusion onto `P-384`'s twist.
   - **`q★` is a valid prime-order point on `P-384` (`QR = +1`):** $x = q^\star$ (18 leading zero bits in a 384-bit word) lifts unreduced to $P_{q^\star} \in E(\mathbb{F}_{p_{384}})$ with verified prime order $[n_{384}] P_{q^\star} = \mathcal{O}$:
     ```text
     y_even(P_q★) = 0x880d58ea20ddc0bd028e52654afb6aac30011788bbff5b14f140686e1081fd22eec42c51e900bd78eff6179a01d4989c
     x(2 · P_q★)  = 0xa489a2f0d447ff357d9649391f0db705e98bcab5f7c13ced9193ef7fb0b6665f10a6ede45f4f54ae7fe9ea8ef5632d05
     x(½ · P_q★)  = 0x13234884149e4c4c5a2a043b4d9e2d6951cd8a7b208f60611638b165d5a0ef44040fb6aa640ae123c29836bd6b4723f9
     ```
     Neither $y$, $2 P_{q^\star}$, nor $\tfrac{1}{2} P_{q^\star}$ exhibits leading-zero compression, `B`/`T₁₆₆` substrings, or $\Phi_9(u)$ divisibility (`mod Φ₉ = 1, 55, 36`).
2. **As unreduced private keys ($[d] G_{384}$, $[d^{-1}] G_{384}$, and scalar tweaks on $H_{384}^\star$):**
   - `[q₀] G₃₈₄` gives `x = 0xda1bf898...50889461` (384b, even $y$); `[q★] G₃₈₄` gives `x = 0x953a1118...fbbfb326` (384b, odd $y$).
   - Neither $q_0$, $q^\star$, nor their inverses modulo $n_r$ acts as the hidden scalar tweak $t_r = \log_{H_r^\star}(G_r)$ on **any** of the six `r1` curves (`secp160r1`–`P-521`).
   - 2D Gauss lattice reduction of $k_1 q \equiv k_2 \pmod{n_{384}}$ and $\pmod{p_{384}}$ yields full Minkowski-height shortest vectors (`189b–192b` vs. expected `192b`).
   - Across 19 standard curves, $q^\star$ also lands **unreduced** as a valid $x$-coordinate on `brainpoolP384t1`, `BLS12-381` ($G_1$), and `secp1024k1-B` (7/19 total on-curve hits; $q_0$ also hits 7/19, consistent with uniform coin flips).

---

## 4. Cross-Curve Audit: Where Else Do the Large $S$ Points Exist?

In the unified paper, $k = 11316$ was chosen so that $S^\star = S_0 + 11316 \cdot M \cdot 2^{168}$ reproduces all **4/4** SEC 2 `k1` half-points, vanishes modulo $\Phi_9(u)$, lands on **6/6** SEC 2 / NIST `r1` prime curves, and sits unreduced on `secp1024k1-B`. To test whether $S^\star$ (or $S_0$, $S_{\mathrm{CRT}}$, $S_0 + 1780M$, $S_{1006}$) carries hidden structure on *other* curves—or reverts to the 50% quadratic-residue baseline outside the fitted suites—we audited **50+ standardized and continuation curves**.

### 4.1 Out-of-Sample Standardized Prime, Binary, Montgomery/Edwards, and Pairing Suites

Extracting exact domain parameters from OpenSSL (`secp*`, `prime*`, `wtls*`, `brainpool*`, `sect*`, `SM2`) alongside SafeCurves and pairing/ZK standards yields a clean separation between the fitted SEC 2 / NIST prime suites and every independent suite:

| Curve Suite | Curves Tested | `T₁₆₆` On-Curve | `S₀` (999b) On-Curve | `S★` (1,014b) On-Curve | Key Individual Curve Hits for `S★` (and `2H = G` Check) |
| --- | :---: | :---: | :---: | :---: | --- |
| **SEC 2 `k1` (`160`–`256`)** *(fitted)* | `4` | `4 / 4` | `4 / 4` | **`4 / 4`** | Exact $2 H_w = G_w$ on all 4 curves (`224, 256` unreduced $T_{166}$) |
| **NIST / SEC 2 `r1` (`160r1`–`P-521`)** *(filtered)* | `6` | `3 / 6` | `4 / 6` | **`6 / 6`** | Full prime-order anchors $H_r^\star$ on all 6 (`2H ≠ G`) |
| **SEC 2 remaining prime (`112r1/r2, 128r1/r2, 160r2`)** | `5` | `4 / 5` | `4 / 5` | **`1 / 5`** | Only `secp112r1` (`2H ≠ G`); `112r2, 128r1, 128r2, 160r2` all twist |
| **ANSI X9.62-1998 extra (`192v2/v3, 239v1/v2/v3`)** | `5` | `0 / 5` | `2 / 5` | **`2 / 5`** | `prime192v2` & `prime239v2` on-curve (`2H ≠ G`); `192v3, 239v1, 239v3` twist |
| **Brainpool RFC 5639 `r1` (`160`–`512`)** | `7` | `6 / 7` | `4 / 7` | **`1 / 7`** | Only `brainpoolP192r1` (`224`–`512` all twist for `S★`) |
| **Brainpool RFC 5639 `t1` (`160`–`512`)** | `7` | `3 / 7` | `2 / 7` | **`4 / 7`** | `192t1, 224t1, 320t1, 512t1` on-curve |
| **SEC 2 / NIST Binary `GF(2^m)` (`sect163`–`sect571`)** | `12` | `9 / 12` | `6 / 12` | **`8 / 12`** | $\mathrm{Tr}(x + a + b x^{-2}) = 0$ on `sect239k1, 283k1, 409k1, 571k1` (`6 ∤ m`, so $\mathrm{GF}(64) \not\subset \mathrm{GF}(2^m)$) |
| **SafeCurves Montgomery / Edwards** | `5` | `3 / 5` | `3 / 5` | **`4 / 5`** | `Curve25519`, `M-383`, `M-511`, `E-521` on-curve; `Curve448` twist |
| **Pairing, ZK & National (`BN254, BLS12-381, Pasta, FRP256v1, SM2`)** | `6` | `3 / 6` | `2 / 6` | **`3 / 6`** | `BN254`, `BLS12-381` ($G_1$), `China SM2` on-curve (`2H ≠ G`); `Pallas, Vesta, FRP256v1` twist |

**Two structural takeaways stand out from the 47 out-of-sample curves ($S^\star$ hits `23 / 47 = 48.9%`):**

1. **Exact binomial reversion outside the fitted suites:** Across all 47 curves not used in constructing $S^\star$—including Certicom's own 1998/2000 companion curves (`secp112r1/r2`, `secp128r1/r2`, `secp160r2`, and ANSI X9.62 `prime192v2/v3`, `prime239v1/v2/v3`, where $S^\star$ hits `3 / 10`)—on-curve membership is **23 / 47 (48.9%)**, matching pure $1/2$ quadratic-residue chance with zero `2H = G` generator matches.
2. **Binary `sect*` curves do not embed $\mathrm{GF}(64)$:** Even when mapping $S^\star$ as a binary polynomial $S^\star(u) \bmod f_m(u)$ into NIST/SEC 2 binary fields $\mathrm{GF}(2^m)$, every standardized binary degree $m \in \{163, 233, 239, 283, 409, 571\}$ is prime (hence $6 \nmid m$ and $\Phi_9(u) \nmid (u^{2^m - 1} - 1)$). Thus $\mathrm{GF}(64) \cong \mathrm{GF}(2)[u]/(\Phi_9)$ is **not a subfield** of any NIST/SEC 2 binary curve field, and $\Phi_9(u) \mid S^\star(u)$ confers no special trace property on `sect163k1`–`sect571r1`.

### 4.2 Higher-Width Koblitz Continuations and Unreduced $\ge 1,024$-Bit Host Curves

Finally, we examined higher-width prime fields where $T_{166}, q_0, q^\star,$ and the ~1,000-bit integers $S_0$ and $S^\star$ live either along the SEC 2 Koblitz sequence $p_w = 2^w - 2^{32} - c_w \equiv 1 \pmod{21}$ or **completely unreduced** ($p > S^\star$):

1. **The Triple-Isomorphic `secp512k1` Prime (`c = 7433`):**
   Scanning 512-bit SEC 2-form primes $p = 2^{512} - 2^{32} - c \equiv 1 \pmod{21}$ via Cornacchia's algorithm uncovers a striking property at the **very first prime-order candidate, `c = 7433`**:
   - Twist $b = 2$ has composite order, whereas **`b = 3`, `b = 5`, and `b = 7` all lie in the exact same sextic coset of $\mathbb{F}_{p_{512}}^*$** and are all $\mathbb{F}_{p_{512}}$-isomorphic, sharing the identical 512-bit prime group order $n_{512} = \texttt{0x100000000...}$!
   - On $E_7 : y^2 = x^3 + 7$ at `c = 7433`, **unreduced $T_{166}$, $S_0 \bmod p_{512}$, and $S^\star \bmod p_{512}$ all lie on the curve simultaneously** (while $E_3$ hosts unreduced $q_0$, $S_0 \bmod p_{512}$, and $S^\star \bmod p_{512}$).
   - At 384 bits (`secp384k1`), the first $p \equiv 1 \pmod{21}$ prime-order candidate is `c = 126689` ($b = 3$), which hosts $S^\star \bmod p_{384k1}$, followed by `c = 308087` ($b = 5$), which hosts both $S_0 \bmod p$ and $S^\star \bmod p$.
2. **Next Mersenne Prime Above 1,000 Bits ($M_{1279} = 2^{1279} - 1$):**
   Continuing NIST `P-521`'s Mersenne construction ($M_{521} = 2^{521} - 1$) past $2^{1014}$ reaches the 15th Mersenne prime $M_{1279} = 2^{1279} - 1$. Because $1279 \equiv 1 \pmod{6}$, $M_{1279}$ automatically satisfies **$M_{1279} \equiv 1 \pmod{21}$ and $M_{1279} \equiv 3 \pmod{4}$**—the exact congruence class of the SEC 2 `k1` primes. Over $\mathbb{F}_{M_{1279}}$, **both unreduced $T_{166}$ and unreduced $S^\star$ lie simultaneously on $y^2 = x^3 + 3$** (and $y^2 = x^3 + 2$), while $S_0$ lies unreduced on $y^2 = x^3 + 5$; however, Cornacchia decomposition of $4 M_{1279} = L^2 + 27 B^2$ confirms that all six $j = 0$ sextic twists over $\mathbb{F}_{M_{1279}}$ have composite group order, ruling out a prime-order Koblitz curve over $M_{1279}$.
3. **Standardized RFC 3526 / IKE 1,024-Bit MODP Prime ($p_{\text{IKE-1024}} > S^\star$):**
   Over the $\pi$-derived 1,024-bit Oakleigh/IKE prime $p_{\text{IKE-1024}}$ ($p \equiv 2 \pmod{3},\; p \equiv 3 \pmod{4}$), every $j = 0$ curve $y^2 = x^3 + b$ is **supersingular** of order $p + 1$ (MOV embedding degree $k = 2$). Unreduced $S^\star$ lies on $y^2 = x^3 + 7$ and on the $a = -3$ curve $y^2 = x^3 - 3x + 1$ (alongside unreduced $T_{166}$ and $S_{\mathrm{CRT}}$), whereas unreduced $T_{166}$ and $S_0$ lie on the Type-A pairing curve $y^2 = x^3 + x$.
4. **1,024-Bit Prime-Order SEC 2 Parent Family (`secp1024k1`):**
   Across the prime-order `secp1024k1` candidates ($p = 2^{1024} - 2^{32} - c$), unreduced $S^\star$ exists as a full 1,024-bit prime-order point on `secp1024k1-A` (`c = 73367`, $b = 7$), Candidate `#346` (`c = 475733`, $b = 5$), and our unified $p \equiv 1 \pmod{21}$ parent **`secp1024k1-B` (`c = 729761`, $b = 7$)**—paired with its $\mathbb{F}_{p_{1024}}$-isomorphic twist **`secp1024k1-B₃` ($b = 3$)** hosting $T_{166}$ at identical 1,024-bit prime group order.

---

## 5. Summary of Where the Postulate and Evidence Stand

Putting all three lines of analysis together tightens both sides of our epistemic boundary:

- **Not RSA and not a global Mordell–Weil ($\mathbb{Q}$-point) reduction:** Every reconstructed secret or public block ($S^\star, S_0, S_{1006}, S_{\mathrm{CRT}}, D^\star, D_0, q^\star, q_0, T_{166}, B$) factors into $\ge 3$ to $\ge 13$ primes with explicit small prime divisors (ruling out an embedded $N = p \cdot q$ RSA key), and none arises from $E_b(\mathbb{Q})$ over $\mathbb{Q}$ (`secp256k1`'s global curve $E_7/\mathbb{Q}: y^2 = x^3 + 7$ has $E_7(\mathbb{Q}) = \{\mathcal{O}\}$, and global rank over $\mathbb{Q}$ neither separates skipped $b = 2$ from $\{3, 5, 7\}$ nor crosses the finite-field ECDLP boundary).
- **Sharp suite boundary:** Outside the four SEC 2 `k1` curves (where $2 H_w = G_w$ is exact) and the six SEC 2 / NIST `r1` curves (plus unreduced `secp1024k1-B` and `P-384` for $q^\star$), $S^\star$ reverts to a **23 / 47 (48.9%)** coin-flip hit rate across ANSI X9.62, Brainpool, SEC 2 binary, SafeCurves, and pairing suites.
- **Scope of the ITAR rigid-curve escrow postulate:** If a rigid, twist-secure curve such as Curve25519 was held internally during the pre-2000 ITAR export-control period and used as a NOBUS anchor for NIST/SEC 2 parameters or implementations, Lagrange's theorem and prime-characteristic separation prove it **cannot** act via a curve-to-curve group homomorphism on static NIST public keys. Its viable cryptographic roles are **one-way provenance escrow** (hiding the master key behind `SEED`s, generator tweaks $t_r$, or $D_k$) or **implementation-level nonce/DRBG SETUP**—testable only through historical 1997–2000 seed-generation records or hardware/RNG audits.
