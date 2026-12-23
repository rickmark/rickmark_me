---
title: "NSA cryptography warnings, the Riemann Hypothesis proof and Bitcoin ECC research"
seo_title: "NSA Warning, RH Proof & Bitcoin ECC | Rick Mark-Penwell"
date: 2026-12-03 18:00:00 -0700
description: "Connect the December 2026 NSA cryptography warning and Riemann Hypothesis proof to Bitcoin, secp256k1 and open ECC research—with sources and evidence limits."
tags: [Bitcoin, cryptocurrency, ECC, secp256k1, P-256, NSA, CISA, Riemann Hypothesis, Birch and Swinnerton-Dyer, post-quantum cryptography, AI-assisted mathematics, research commentary]
last_modified_at: 2026-12-23
render_with_liquid: false
curve_figure: true
references:
  - fips-186-5
  - sp-800-186
  - sec2
  - safecurves
  - bada55-2014
  - rfc5639
  - lean-rh-2026
  - sutherland-erh-2026
  - openai-math-386-2026
  - explainx-bsd-2026
  - anthropic-endring-2026
  - curve-walk
  - {"title": "A Unified 1,024-Bit Generative Model for the SEC 2 Prime-Field Koblitz Curves", "url": "/research/unified-1024-bit-koblitz-construction/", "type": "post"}
  - {"title": "The ITAR Escrow Postulate: Curve25519, Asymmetric NOBUS Anchors, and a Cross-Curve Audit of S★", "url": "/blog/itar-escrow-postulate-curve25519-and-cross-curve-s-audit/", "type": "post"}
---

The December 2026 cryptography warnings and the recent Riemann Hypothesis (RH) proof put AI-assisted mathematics, cryptographic assurance and independent verification in the same conversation. For readers following those developments, my [Bitcoin, secp256k1 and ECC research archive](/research/ecc-curve-research/) makes a related investigation available: SEC 2 Koblitz parameter papers, computational notes and the exchanges in which I challenged Claude's conclusions.

This is commentary dated December 3, 2026, updated December 4 with a sourced claim naming P-256, December 19 with OpenAI's Birch and Swinnerton-Dyer preprints, and December 21 with Anthropic's `hexagon:2612.05516v1` preprint on the supersingular endomorphism ring problem. The external developments provide context for that investigation; they do not establish that its unfinished construction recovers a private key.

## What the NSA cryptography warning says

On December 2, the NSA urged National Security Systems owners, operators and vendors to accelerate their transition to post-quantum cryptography (PQC). Its release cites discoveries disclosed by frontier companies as well as quantum-computing concerns. It emphasizes cryptographic inventories, firmware signatures, hardware roots of trust and the ability to update algorithms. [Read the NSA release](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/).

The separate joint statement from ONCD, NSA and CISA says recent discoveries affect some cryptography in use. It also assesses that recent advances do not pose an immediate, widespread threat to that cryptography. The statement does not identify a secp256k1 key-recovery mechanism or connect the disclosures to this archive. [Read the joint statement](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662453/joint-statement-from-oncd-nsa-and-cisa-on-recent-advances-in-cryptographic-and/).

[The Record's coverage](https://therecord.media/cisa-oncd-nsa-cryptography-warnings-quantum-resistance-guidance), published December 2 and updated December 3, places the migration warning beside that qualification. Readers arriving from the news should retain both when assessing claims about Bitcoin or cryptocurrency security.

## A sourced claim naming P-256 (updated December 4)

On December 3, Bruce Schneier added a short note to [Schneier on Security](https://www.schneier.com/): "I just heard from a reliable source that ECC P-256 was broken." He qualified it in the same edit—"(Remember that cryptographers have a different definition of 'broken' than normal people do.) I don't know the details (and they matter), but other things are safe (for now)." In that usage, "broken" can mean weaker than expected, not that a practical attack against deployed systems has been shown.

This remains unconfirmed. Schneier named no source, and gave no details, no proof and no cost estimate. The NSA's December 2 documents do not name P-256, and the joint ONCD/NSA/CISA statement assesses that recent advances do not pose an immediate, widespread threat to cryptography in use. The edit narrows a deliberately general warning to a specific algorithm, but it rests on an unnamed source and no public evidence.

The reading that preceded it was an inference from the advisory's own inventory. The companion NSA advisory lists algorithms outside CNSA 2.0 and CNSA 1.0—DSA, elliptic curves other than P-384 or P-521 for ECDH or ECDSA, EdDSA, deprecated Diffie–Hellman groups and pairing-based cryptography. Schneier, and separately [Filippo Valsorda](https://words.filippo.io/), read that exclusion as implicating 256-bit elliptic-curve systems: P-256, and through EdDSA, Ed25519 and Curve25519. Being outside an approved suite is an inventory statement, not a demonstrated break.

**Two different 256-bit curves, protecting different things.** P-256 and secp256k1 are not the same curve. **P-256**—also called secp256r1 or prime256v1, from the "r1"/"v1" verifiably random NIST family, generated from a published seed—is the workhorse of TLS and most of the web's public-key infrastructure, and of passkeys/FIDO2 (the ES256 algorithm) and platform keystores such as Apple's Secure Enclave. **secp256k1**—a Koblitz curve from the "k1" family, with a ≡ 0 and the undocumented generation procedure these papers reconstruct—secures Bitcoin, Ethereum and many other blockchains. The NSA advisory keeps only **P-384 and P-521** for ECDH and ECDSA, so both 256-bit curves fall outside the approved set. Schneier's source named P-256, and no agency has named either curve.

**One open reading, stated without overstating it.** Because secp256k1 is so widely deployed and the k1 and r1 names are easily confused, a secondhand "P-256" could in principle be a loose reference to a 256-bit curve generally, or a slip for secp256k1. The sourced text says P-256, and nothing in it requires that reading—it is speculation, flagged only because the distinction decides whether the curves in this archive are even in scope.

The connection to this research is therefore by family, not identity: the advisory's exclusion of "elliptic curves other than P-384 or P-521" would also cover secp256k1, and a weakness in 256-bit prime-field ECC is the context in which this archive's parameter questions matter—but nothing published names the Koblitz curves, states a mechanism, or shows a practical attack. The evidence standard in the sections below applies here too: a specified map, its inputs and assumptions, a reproducible step, and a runtime accounting.

### "Verifiably random" verifies less than it sounds

It is worth being precise about what the P-256 family's "verifiably random" generation actually guarantees, because the answer bears directly on how much comfort the r1 curves should give. Two gaps turn the procedure into an audit trail rather than a guarantee that the curve was not chosen.

The coefficient `b` satisfies `r · b² ≡ a³ (mod p)`, where `r` is assembled from SHA-1 hashes of the seed and successive increments, using truncation and concatenation as specified in [NIST SP 800-186, Appendix C.3.1](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-186.pdf). The published seed lets readers verify that relationship. The choice of seed and the derivation of the published base point `G` remain separate provenance questions.

The [continuation paper](/blog/concealment-not-security-free-generator/) compares this verification procedure with the shared 152-bit block found in the half-generator coordinates of four SEC 2 prime-field k1 curves. That observation concerns the provenance of those four curves. Connecting it to the reported P-256 claim would require evidence specific to P-256.

## The Riemann Hypothesis proof and independent verification

The Lean FRO and Mathlib Initiative's November 21 statement reports verification of Levent Alpöge's Riemann Hypothesis proof, released November 20. The report describes checking the theorem statement, compiling the library, matching the proved statement against Mathlib and checking the exported proof with independent checkers. [Read the Lean verification statement](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/).

For the Alpöge–Claude work and its relationship to this research, the archive includes a [sourced RH and cryptography comparison](https://github.com/rickmark/ecc-curve-research/blob/main/context/rh-and-cryptography-comparison.md). That comparison links the human account of the collaboration, verification records and mathematical outlines. It is later commentary, separate from the historical ECC conversations.

The useful standard here is explicit verification. A claim that an assistant checked something should lead to a precise statement and reproducible evidence. A proof about the Riemann Hypothesis is not, by itself, an algorithm for extracting the secret scalar from an elliptic-curve public key. Establishing such a connection requires its own mathematical argument and computational cost analysis.

## OpenAI's Birch and Swinnerton-Dyer preprints: claimed vs. verified (updated December 19)

On December 19, OpenAI added **Family 386** (*"The Birch and Swinnerton-Dyer rank conjecture and Tate–Shafarevich groups"*) to its public [`openai/math` repository](https://github.com/openai/math/blob/main/history.md): four model-generated preprints led by an 896-page manuscript claiming that for every elliptic curve `E` over the rational numbers `ℚ`, the algebraic rank of `E(ℚ)` equals the order of vanishing of its `L`-function `L(E, s)` at `s = 1`, alongside companion manuscripts on the Riemann hypothesis for elliptic curves over `ℚ` and their symmetric powers, the finiteness of Tate–Shafarevich groups, and the Tate conjecture for divisors in positive characteristic.

Because elliptic curves sit directly in the headline, two separations are essential—starting with the verification gap documented in [ExplainX's claimed-vs.-verified audit](https://explainx.ai/blog/openai-birch-swinnerton-dyer-rank-conjecture-preprints-claimed-vs-verified-december-2026):

1. **Claimed vs. verified.** Unlike the November 21 Lean FRO and Mathlib verification report for Alpöge's RH proof above, OpenAI's Family 386 preprints have zero independent peer review by number theorists, and OpenAI characterizes the repository entries as raw model-generated research outputs rather than finalized papers. Even within OpenAI's own `history.md` notes, the general rank claim leaves the **leading Taylor coefficient** of the full Birch and Swinnerton-Dyer formula undetermined in general beyond earlier low-Selmer-corank (`0` or `1`) cases, and no passing end-to-end independent Lean / Comparator proof-checker verification run has yet been confirmed for the full release.
2. **Global rank over `ℚ` vs. finite-field ECDLP (`secp256k1`, `P-256`, `P-384`).** Even if the BSD rank equality over `ℚ` were completely verified tomorrow, it would not weaken the elliptic-curve discrete-logarithm problem over finite prime fields `𝔽_p`. BSD relates asymptotic point counts `#E(𝔽_p) = p + 1 − a_p` across *all* primes `p` on one global curve `E/ℚ` to the dimension of rational points `E(ℚ)`. On `secp256k1`'s global curve equation `y² = x³ + 7` over `ℚ`, the BSD rank equality was **already proven decades ago** by classical complex-multiplication descent: `E₇(ℚ)` has rank `0` and trivial torsion, meaning `y² = x³ + 7` has **no finite rational points over `ℚ` at all**. There is no global Mordell–Weil lattice on `E₇(ℚ)` into which `secp256k1` public keys can be lifted, and on rank-`1` Mordell curves (`y² = x³ + 3` on `secp192k1`, `y² = x³ + 5` on `secp224k1`), quadratic canonical-height growth remains the classical obstruction to global-lifting discrete-log attacks.

Our December 18–21 publications—the [unified 1,024-bit Koblitz paper](/research/unified-1024-bit-koblitz-construction/) and its [companion cross-curve audit](/blog/itar-escrow-postulate-curve25519-and-cross-curve-s-audit/#21-falsifying-global-mordellweil-eb-rational-point-origins-and-bsd-rank-connections)—test that global `ℚ` boundary directly against our reconstructed constants `(T₁₆₆, S₀, S★, q₀, q★)`: none defines an integer or low-height rational point on `y² = x³ + b` over `ℚ` for `b ∈ {2, 3, 5, 7}`, and global rank over `ℚ` does not separate `b = 2` (rank `1`, and `𝔽_p`-isomorphic to `b = 5` on `secp224k1` since `5/2 ∈ (𝔽_p*)⁶`) from `b ∈ {3, 5, 7}` (ranks `1, 1, 0`). Our polynomial `S★` is closed-form finite-field Chinese Remainder Theorem bookkeeping for the upstream half-point blocks, not a global Mordell–Weil point over `ℚ`.

## Anthropic's supersingular endomorphism-ring preprint (`hexagon:2612.05516v1`): post-quantum isogenies vs. ordinary Bitcoin ECC (updated December 21)

On December 21, Anthropic posted [`hexagon:2612.05516v1`](https://hexagonmath.org/2612.05516v1) (*"A subexponential quantum algorithm for the supersingular endomorphism ring problem"*), the most direct public bridge yet between frontier-AI number theory, the November–December 2026 Lean-verified Riemann Hypothesis formalizations for Dirichlet `L`-functions and Dedekind zeta functions, and concrete standardized cryptography:

1. **What `hexagon:2612.05516v1` claims.**
   - **Quantum subexponential `EndRing` (`SQIsign`, `PRISM`, `⊗-MIKE`, `CGL` hash):** Conditional on the generalized Riemann hypothesis (GRH) for Rankin–Selberg `L`-functions `L(s, g × g̅')` of weight-2 holomorphic newforms (while relying unconditionally on the Lean-verified RH for Dirichlet `L`-functions and Dedekind zeta functions in the remaining prime-sum steps), Theorem A computes a `ℤ`-basis of the quaternion maximal order `End(A)` of a supersingular elliptic curve `A / 𝔽_{p²}` in `L_p[1/2, √(3/8)]` quantum gates and `L_p[1/2, 1/√6]` qubits via weight-2 quaternion Brandt theta series, Hecke eigenstate filtering, and dimension-8 Kani/Robert isogeny interpolation. For NIST PQC Round-3 signature candidate **SQIsign** (`326`-, `505`-, and `669`-bit primes), Estimate 1 projects a reduction from Biasse–Jao–Sankar's `2¹¹⁶, 2¹⁶³, 2²⁰⁵` quantum gates down to `2⁷³, 2⁸³, 2⁹¹` logical gates (`±5` in the exponent) on `2⁴², 2⁵¹, 2⁵⁸` logical qubits—forcing supersingular isogeny primes to scale as `log p ≳ λ² / log λ` rather than `λ`.
   - **Unconditional classical polynomial-time `EndRing` from one `p`-inert endomorphism (`SCALLOP` family):** Theorem C gives an *unconditional* classical expected polynomial-time algorithm computing `End(A)` and inverting the oriented class-group action (vectorization) whenever a supersingular curve `A / 𝔽_{p²}` is published alongside an efficient non-scalar endomorphism `β` with `p` inert in `ℚ(β)` (`v_p(disc β)` even)—directly breaking **SCALLOP**, **SCALLOP-HD**, **PEARL-SCALLOP**, and **KLaPoTi** if verified (while leaving `CSIDH`, where `p` ramifies in `ℚ(√−p)`, unaffected).

2. **Claimed vs. verified.** The Hexagon record carries two explicit warnings at the top of the page: **`Primarily AI-generated text`** and **`Human understanding: no parts ("None of this contribution has been checked and understood by any human")`**. Furthermore, Section 1.3 of `endring.tex` explicitly cautions that **Estimate 1 (`2⁷³, 2⁸³, 2⁹¹` gates on SQIsign) is not rigorous and not covered by Theorem 4**: its "counted circuit" departs from the proved Theorem 3 circuit in every step, relying on uncompiled arithmetic circuits, an unproved composite-degree analysis in Step 2, and a model-estimated eigenvalue filter degree. Independent verification by isogeny and quantum-algorithm specialists is still required before treating either Theorem C or Estimate 1 as settled.

3. **Why `hexagon:2612.05516v1` does *not* weaken `secp256k1`, SEC 2 `k1`, `P-256`, or `Curve25519`.** Because "elliptic curve," "endomorphism ring," and "GLV endomorphism" appear in both contexts, three hard mathematical boundaries separate `hexagon:2612.05516v1` from Bitcoin and TLS ECC:
   - **Supersingular quaternion rank 4 vs. ordinary CM rank 2:** `hexagon:2612.05516v1` requires `A / 𝔽_{p²}` to be **supersingular** (`t ≡ 0 mod p`), so `Hom(A, Z)` is a rank-4 lattice in the non-commutative quaternion algebra `B_{p,∞}` and its theta series `θ(τ)` is a holomorphic modular form of integral weight `4/2 = 2`. For `j = 0` curves `y² = x³ + b`, supersingularity occurs only when `p ≡ 2 (mod 3)` (as illustrated on `𝔽₁₉₇` in [Supersingular Escape](/research/interactives/supersingular-escape/)). Every SEC 2 `k1` curve (`p_w ≡ 1 mod 21 ⇒ p_w ≡ 1 mod 3`), every NIST `r1` curve (`P-192`–`P-521`), and `Curve25519` is **ordinary** (`p ∤ t`), with a commutative rank-2 imaginary quadratic endomorphism ring.
   - **`End(E)` is *already* completely known on `secp256k1` (and Theorem C's inertness fails):** On all SEC 2 `k1` curves, the full geometric endomorphism ring `End(E_b) = ℤ[(1 + √−3)/2]` (discriminant `−3`, trivial class number `h(−3) = 1`) and its explicit GLV map `φ(x, y) = (βx, y)` are already public in `O(1)` time, and `p_w ≡ 1 (mod 3)` **splits** (rather than remaining inert) in `ℚ(√−3)`. More fundamentally, in SQIsign/SCALLOP the public key is a *curve* hiding a secret isogeny path; in Bitcoin and TLS (`secp256k1`, `P-256`), the curve is fixed and the public key is a *point* `Q = [d]G` inside the cyclic group `E(𝔽_p) ≅ ℤ/nℤ`. Knowing `End(E)` yields only the standard `√6` GLV equivalence speedup on Pollard's `ρ` already built into `secp256k1`'s `~128`-bit classical security level.
   - **Quantum baseline (`Shor 1994` vs. `2⁴²` qubits):** On a fault-tolerant quantum computer, Shor's algorithm *already* breaks ECDLP on `secp256k1`, `P-256`, and `Curve25519` in **polynomial time** (`~2,330` logical qubits and `~2³⁷` Toffoli gates)—roughly `31` orders of magnitude fewer qubits and `36` orders of magnitude fewer gates than `hexagon:2612.05516v1`'s `2⁴²`-qubit, `2⁷³`-gate circuit. The impact of `hexagon:2612.05516v1` falls strictly on **post-quantum isogeny candidates** (reinforcing CNSA 2.0's choice of lattice-based `ML-KEM` / `ML-DSA` and hash-based `SLH-DSA` over isogeny signatures), not on classical ECDLP.

## Where Bitcoin, ECDSA and secp256k1 enter the discussion

Bitcoin's ECDSA signatures use the secp256k1 elliptic curve, as described in the [Bitcoin developer guide](https://developer.bitcoin.org/devguide/transactions.html). This is why the provenance and structure of that curve's parameters matter to cryptocurrency researchers.

The [ECC archive](/research/ecc-curve-research/#papers-and-computational-notes) examines secp160k1, secp192k1, secp224k1 and secp256k1. Its working papers explore prime-selection rules, curve coefficients and shared structure in generator coordinates. Those observations invite independent reproduction and scrutiny. A parameter regularity alone does not establish a trapdoor or a practical Bitcoin signature-forgery method.

## Why the research process needs to remain visible

The record includes Claude-generated assurance materials that I repeatedly challenged, followed by corrections and revised drafts. My account is also that repeated bioweapon-related refusals interrupted the mathematical discussion and stalled completion of the proof. The [archive introduction](/research/ecc-curve-research/#why-the-conversation-is-part-of-the-publication) links the surrounding exchanges and explains their limits.

The point of publishing that history is to make the reasoning inspectable: who proposed a construction, what was actually computed, what was rejected and why. Later news should not silently rewrite the earlier record or turn an unfinished argument into a verified result.

## Read the papers and check the claims

Start with the [unified 1,024-bit Koblitz paper](/research/unified-1024-bit-koblitz-construction/), the [cross-curve S★ audit and ITAR escrow postulate](/blog/itar-escrow-postulate-curve25519-and-cross-curve-s-audit/), and the [ECC publications and reading guide](/research/ecc-curve-research/) for the *Three Residues* paper, PDF, computational addendum and transcripts. Reproducible verification scripts are published in [`curve-walk`](https://github.com/rickmark/curve-walk), and the [historical archive repository](https://github.com/rickmark/ecc-curve-research) preserves the earlier artifacts, corrections, redaction notes and file hashes.

For any proposed ECC result, the next useful evidence is a specified map, its inputs and assumptions, a reproducible extraction step and an accounting of runtime, memory and precomputation. Neither a general assurance nor a headline supplies that evidence.

Related: [Research papers and archives](/research/) · [Subscribe to new research via RSS](/blog/rss/).
