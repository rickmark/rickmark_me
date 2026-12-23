---
title: "Bitcoin, secp256k1 and ECC: curve research and publications"
seo_title: "Bitcoin & ECC Research: secp256k1 | Rick Mark-Penwell"
date: 2026-12-03 12:00:00 -0700
permalink: /research/ecc-curve-research/
description: "Bitcoin and cryptocurrency cryptography research: secp256k1, SEC 2 Koblitz curve parameters, working papers, computational notes and the Claude archive."
tags: [Bitcoin, cryptocurrency, elliptic-curve cryptography, ECC, ECDSA, secp256k1, SEC 2, research archive, AI safety]
last_modified_at: 2026-12-23
render_with_liquid: false
curve_figure: true
interactives: all
references:
  - sec2
  - koblitz-1991
  - glv-2001
  - safecurves
  - bada55-2014
  - ecc-in-practice-2013
  - curve-walk
  - ecc-curve-research
---

This is a reading guide to my [ECC and curve research archive](https://github.com/rickmark/ecc-curve-research): papers, computational notes, visualizations and the conversations behind them. The work examines the parameters of the four SEC 2 prime-field Koblitz curves—secp160k1, secp192k1, secp224k1 and secp256k1—and possible explanations for their generation procedure.

The archive was collected on December 3, 2026. The papers and notes retain their own dates and revisions. These are working research materials, not peer-reviewed results or a demonstrated break of elliptic-curve cryptography.

## Why this matters to Bitcoin and cryptocurrency cryptography

Bitcoin uses **secp256k1**, one of the curves examined here, for public-key cryptography. Its ECDSA signatures connect transaction authorization to a private key and its corresponding elliptic-curve public key; see the [Bitcoin developer guide to transactions](https://developer.bitcoin.org/devguide/transactions.html). This gives research into secp256k1's parameter origins a direct connection to the cryptographic foundations of Bitcoin and to cryptocurrency systems that use the same curve.

**Elliptic-curve cryptography (ECC)** is the broader field. This archive focuses on SEC 2 curve parameters, generator points and possible generation procedures. Readers investigating Bitcoin cryptography, ECDSA, Koblitz curves or the origins of secp256k1 can follow the papers and computational notes below to the underlying discussion.

Parameter patterns and hypotheses do not by themselves establish a way to recover a Bitcoin private key or forge a transaction signature. The archive does not demonstrate such an attack. Its value is in making the observations, attempted explanations, corrections and unfinished work available for independent scrutiny.

## Interactive figures

The archive's visualizations run here in the browser; the band at the top of this page links all ten. For the unified 1,024-bit model, the [inverse-square field cone](/research/interactives/field-cone/) projects the conserved 152-bit block `B` and 166-bit `T₁₆₆` half-point core across expanding prime fields (`160` to `1,024` bits) alongside the six `r1` cross-field anchors, while the [cross-field torus and subkey clutch](/research/interactives/cross-field-torus/) aligns the radial coordinate ray across nested tori, traces Solinas mod-reset gates (`59×` on `secp160k1` vs. exact-cycle annihilation on `secp224k1`/`secp256k1`) and 498-bit `y² = x³ + 7` rank-0 prime refraction, and scrubs subkey `k` in live 1,024-bit arithmetic into the `k = 11316` 12/12 phase-lock. Below is the curve itself: secp256k1's equation y² = x³ + 7 as a torus over the complex numbers and as the point clouds it becomes over small prime fields. Drag a plot to rotate it.

<figure class="interactive-embed">
<iframe src="/research/interactives/shapes-of-secp256k1/" title="Interactive: Shapes of y² = x³ + 7" loading="lazy"></iframe>
<figcaption>Shapes of y² = x³ + 7. <a href="/research/interactives/shapes-of-secp256k1/">Open full screen</a>. Some figures load Plotly from a public CDN.</figcaption>
</figure>

The [polynomial collapse](/research/interactives/polynomial-collapse/) renders each Koblitz half-generator constant, and the shared constant B, as a polynomial ∏(1 + (pᵢ − 1)·x) that equals 1 at x = 0 and its exact prime factorization at x = 1. [Three ways a key falls](/research/interactives/three-ways-a-key-falls/) recovers a real key on a prime-order, a smooth-order and an anomalous curve, which is why the order n matters more than the generator. The [supersingular escape](/research/interactives/supersingular-escape/), [clean tori](/research/interactives/clean-tori-chaotic-curve/) and [two curves, one key](/research/interactives/two-curves-one-key/) figures show the small-field group structure behind those arguments.

### Three tori and four rings

![Three isogenous curves in sequence, compared with four parallel components of orders 4, 3, 7 and 11,881.](/assets/images/chain-and-rings.png)

Follow the arrows in [Shapes of secp256k1](/research/interactives/shapes-of-secp256k1/#chain). Each hop carries a point to another curve over the same finite field and preserves the curve’s point count. In the middle panel of [Three Ways a Key Falls](/research/interactives/three-ways-a-key-falls/), the four concentric rings belong to **one** example. Shown side by side here, their sizes multiply to 998,004. The two pictures share a visual language, but a hop between curves and a split into factors mean different things.

## Where did the 2 go?

On [December 4, 2026, I wrote on Threads](https://www.threads.com/@rickmark/post/DgjF8Elneet):

> Don't laugh, but 2 isn't prime...

Two is prime. Its only positive divisors are 1 and 2. It’s also the only even prime, which gives me a more precise question. Why does the list below start with 3?

The first four primes are 2, 3, 5 and 7. The proposed rule for choosing the curve coefficient b uses only the last three. The 2 appears again when we write the published generator as twice a point H.

![The reconstructed coefficient list omits 2 and includes 3, 5 and 7. Doubling the point H gives G.](/assets/images/koblitz-doubling.png)

Read the bottom row as positions on a five-point ring. Counting twice as far wraps 3 around to 1, since 6 lands one step past 5. Every position appears exactly once. That is what halving means here. Find the point above a given output. The ring stays whole.

Did the designers make those choices together? Two algebraic clarifications keep the rings distinct: first, a curve coefficient's twist class lives in `𝔽_p* / (𝔽_p*)⁶` whereas the halving scalar `2` lives in `(ℤ/nℤ)*` with `n ≠ p`; second, on `secp224k1`, `5/2` is a sixth power modulo `p₂₂₄`, so `y² = x³ + 2` and `y² = x³ + 5` are `𝔽_p`-isomorphic curves of identical prime order `n₂₂₄` (while `b = 2` has composite order on `160k1`, `192k1`, and `256k1`), meaning `b = 2` was never a distinct prime-order curve passed over—`secp224k1` simply labels its prime-order coset by `b = 5 ∈ {3, 5, 7}`. The [SEC 2 paper](/blog/undisclosed-generation-procedure-sec-2-prime-koblitz-curves/#the-missing-2) and [v0.5 unified model](/research/unified-1024-bit-koblitz-construction/) explain why the upstream half-point overlap (`T₁₆₆` and `B`) is the empirical evidence—nothing in CM, Solinas form, or `p ≡ 1 (mod 21)` forces distinct prime fields to share `x(G/2)`—while `S★` is the closed-form CRT bookkeeping that accounts for it.

## NSA warnings, the Riemann Hypothesis proof, OpenAI BSD and Anthropic's `EndRing` preprint

For the December 2026 developments, read [NSA cryptography warnings, the Riemann Hypothesis proof and Bitcoin ECC research](/blog/nsa-riemann-hypothesis-bitcoin-ecc/) (updated December 21). This sourced companion article connects the NSA, CISA and ONCD statements, the Lean FRO verification reports for Alpöge's RH and Dedekind-zeta ERH proofs, OpenAI's December 19 Birch and Swinnerton-Dyer preprints (`openai/math` Family 386), Anthropic's December 21 supersingular endomorphism-ring preprint (`hexagon:2612.05516v1`, targeting post-quantum isogeny schemes `SQIsign` and `SCALLOP`), and the questions raised by this archive. It separates unverified AI-generated preprints, global `L`-function claims over `ℚ`, and supersingular quaternion `EndRing` attacks from ordinary finite-field ECDLP (`secp256k1`, `P-256`).

## Why the conversation is part of the publication

The absurd part of this process was the repeated bioweapon-related refusals during mathematical work. In my account, those interruptions stalled completion of the proof. That experience is part of why I am publishing the research process alongside the papers: readers should be able to examine where the discussion progressed, where it was corrected and where it stopped.

The [Blackbird refusal transcript](https://github.com/rickmark/ecc-curve-research/blob/main/transcripts/blackbird-refusal.txt) includes the exchange about “Mythos guardrail bio” and cyber guardrail terminology. Read it in context: the exchange records disagreement about refusals and review mechanisms; it does not expose the model's internal safety decisions. My account of the stalled proof should not be read as a claim that the archive contains a completed or independently verified proof.

Authorship also matters. Claude generated the assurance-style investigation materials, and I repeatedly pushed back on their claims and framing. The [authorship and corrections record](https://github.com/rickmark/ecc-curve-research/blob/main/context/authorship-and-corrections.md) connects those objections to specific messages. Early assurance language is not my unqualified endorsement, and later revised papers must be read separately from earlier outputs.

## Earlier secp256k1 work: wallet library hardening (2021)

Before the parameter research, I worked on secp256k1 from the software side. In March 2021, as a Security Architect at Coinbase working on wallet and key security, I proposed API hardening for libsecp256k1, the library Bitcoin Core uses: an opaque secret key type and stronger fixed-size byte types (PR #911), and a symbol that reports the library version (PR #914). Both pull requests were closed without being merged. Read [Hardening the libsecp256k1 API: my 2021 proposals](/blog/libsecp256k1-api-hardening-2021/) for what I proposed and why.

The same month I removed unsafe FFI and OpenSSL monkey patches from money-tree, a Ruby BIP32 HD wallet library that works on secp256k1 keys. That pull request (#43) was merged in December 2021. Read [Hardening money-tree](/blog/money-tree-bip32-openssl-hardening-2021/) for that fix and the related ruby/openssl API work.

## Papers and computational notes

### A Unified 1,024-Bit Generative Model for the SEC 2 Prime-Field Koblitz Curves

Updated December 23, 2026 (v0.5). Presents the 1,014-bit field-eliminating polynomial S★ = P★(16), verified 1,024-bit parent domain parameters (`secp1024k1-B` and its isomorphic `G/2`-dropping twist `secp1024k1-B₃`), prime-order rational anchor compatibility across all six SEC 2 and NIST `r1` prime curves (`secp160r1` and `P-192` through `P-521`), Solinas mod-reset gate cancellation (`59 · δ₁₆₀ = 0x3b0013417f`), 498-bit `y² = x³ + 7` collinear torus projection and rank-0 prime refraction, sequential `[0, 2²⁴)` subkey `k` phase-lock milestones (`k = 0, 39, 56, 11316, 22711`), RSA semiprime falsification, a 50+ curve out-of-sample audit, and both the benign TRNG model and its adversarial ITAR-era rigid-curve NOBUS escrow dual.

[Read the paper](/research/unified-1024-bit-koblitz-construction/) · [Interactive Field Cone](/research/interactives/field-cone/) · [Interactive Cross-Field Torus & Clutch](/research/interactives/cross-field-torus/) · [Companion post: ITAR Escrow Postulate & Cross-Curve Audit](/blog/itar-escrow-postulate-curve25519-and-cross-curve-s-audit/) · [Download the PDF](/assets/papers/unified-1024-bit-koblitz-construction.pdf) · [LaTeX source (.tex)](/assets/papers/unified-1024-bit-koblitz-construction.tex) · [GitHub Repository (`curve-walk`)](https://github.com/rickmark/curve-walk)

### Three Residues of One Undisclosed Procedure in the SEC 2 Koblitz Curves

Dated November 9, 2026. This working paper examines regularities in the primes, curve coefficients and generator coordinates, and proposes possible parameter-generation rules. It discusses earlier observations and unresolved questions; proposed explanations remain hypotheses.

[Read the paper](https://github.com/rickmark/ecc-curve-research/blob/main/artifacts/Three%20Residues%20of%20One%20Undisclosed%20Procedure%20in%20the%20SEC%202%20Koblitz%20Curves.md) · [Download the PDF](https://raw.githubusercontent.com/rickmark/ecc-curve-research/main/artifacts/Three%20Residues%20of%20One%20Undisclosed%20Procedure%20in%20the%20SEC%202%20Koblitz%20Curves.pdf)

### Addendum: Computational Checks on the SEC 2 Koblitz Residues

Working notes beginning November 11, 2026, with later checks recorded in the text. The addendum compares half-generator coordinates, candidate-prime searches and alternative interpretations. It preserves negative results and caveats alongside reported observations. Read its later checks together with the paper rather than treating every archived version as one settled conclusion.

[Read the computational addendum](https://github.com/rickmark/ecc-curve-research/blob/main/artifacts/Addendum%20Computational%20Checks%20on%20the%20SEC%202%20Koblitz%20Residues.md)

### Earlier drafts and assurance materials

The [nested cyclic structure draft](https://github.com/rickmark/ecc-curve-research/blob/main/artifacts/Nested%20Cyclic%20Structure%20in%20secp160k1%20Prime%20Constant.md) and [compiled forensics investigation](https://github.com/rickmark/ecc-curve-research/blob/main/artifacts/secp256k1-forensics-full.pdf) document earlier stages. They are historical artifacts, including claims challenged or revised later. Start with the authorship record before quoting them.

## Follow the evidence

- [Main ECC conversation](https://github.com/rickmark/ecc-curve-research/blob/main/transcripts/ecc-private-key-recovery.txt): the captured research discussion, including corrections and objections.
- [Hexadecimal and IEEE-float follow-up](https://github.com/rickmark/ecc-curve-research/blob/main/transcripts/hex-values-ieee-floats.txt): follow-up interpretations and checks.
- [Publication thread](https://github.com/rickmark/ecc-curve-research/blob/main/transcripts/koblitz-publication.txt): the captured publication conversation.
- [Interactive figures](#interactive-figures): curve shapes, tori, the polynomial collapse and related explorations, now running on this site. The [original HTML exports](https://github.com/rickmark/ecc-curve-research/tree/main/artifacts) stay in the archive.
- [Static screenshots and provenance](https://github.com/rickmark/ecc-curve-research/blob/main/screenshots/README.md): views of the artifacts and rendered PDF pages.
- [RH and cryptography comparison](https://github.com/rickmark/ecc-curve-research/blob/main/context/rh-and-cryptography-comparison.md): a later sourced discussion of assurance claims and the evidence needed for an ECC attack.

The captures are not a native account export. Some collapsed content and tool outputs were unavailable, and the original investigation scripts and JSON results were not recovered as separate downloads. See the [coverage statement](https://github.com/rickmark/ecc-curve-research#coverage-and-limitations) and [redaction scope](https://github.com/rickmark/ecc-curve-research/blob/main/PRIVACY.md).

## Cite and share

Use **https://rickmark.me/research/ecc-curve-research/** for this reading guide. When citing a paper or a disputed statement, also link the specific artifact or transcript and identify its date and version. GitHub's file history and commit permalinks let readers recover the exact text you used. Preserve the working status, Claude attribution and corrections when quoting the archive.

[Browse the complete repository](https://github.com/rickmark/ecc-curve-research) · [Download the archived bundle](https://raw.githubusercontent.com/rickmark/ecc-curve-research/main/downloads/ecc-curve-research.zip) · [File manifest and SHA-256 hashes](https://github.com/rickmark/ecc-curve-research/blob/main/manifest.json)

For related work, see [research papers](/research/). Subscribe to the [RSS feed](/blog/rss/) for new writing.
