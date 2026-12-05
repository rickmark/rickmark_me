---
title: "NSA cryptography warnings, the Riemann Hypothesis proof and Bitcoin ECC research"
seo_title: "NSA Warning, RH Proof & Bitcoin ECC | Rick Mark-Penwell"
date: 2026-12-03 18:00:00 -0700
description: "Connect the December 2026 NSA cryptography warning and Riemann Hypothesis proof to Bitcoin, secp256k1 and open ECC research—with sources and evidence limits."
tags: [Bitcoin, cryptocurrency, ECC, secp256k1, P-256, NSA, CISA, Riemann Hypothesis, post-quantum cryptography, AI-assisted mathematics, research commentary]
last_modified_at: 2026-12-05
render_with_liquid: false
---

The December 2026 cryptography warnings and the recent Riemann Hypothesis (RH) proof put AI-assisted mathematics, cryptographic assurance and independent verification in the same conversation. For readers following those developments, my [Bitcoin, secp256k1 and ECC research archive](/research/ecc-curve-research/) makes a related investigation available: SEC 2 Koblitz parameter papers, computational notes and the exchanges in which I challenged Claude's conclusions.

This is commentary dated December 3, 2026, updated December 4 with a sourced claim naming P-256. The external developments provide context for that investigation; they do not establish that its unfinished construction recovers a private key.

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

First, the procedure pins the coefficient **b** to an output of a hash—`b` must satisfy `r · b² ≡ a³ (mod p)` where `r` comes from `SHA-1(SEED)`—but it says nothing about where the seed came from. A designer who knew a class of weak curves could grind seeds, trying one 160-bit SEED after another, each producing a fresh SHA-1 output and hence a fresh `b`, until the derived curve landed in that class, and then publish the winning seed as an innocent "nothing-up-my-sleeve" constant. The hash makes `b` *checkable* against the seed; it does not make the seed *trustworthy*, and an unexplained 160-bit seed with no stated derivation is exactly what such a search produces. This is the standard rigidity critique of the NIST curves (Bernstein and Lange, [SafeCurves](https://safecurves.cr.yp.to/rigid.html)).

Second, the seed pins **only `b`**. The base point **G** is outside the procedure entirely—selected at will, with no published derivation from the seed or from anything else. So even taking the seed at face value, the "verifiable" story covers the curve coefficient and then stops; the generator, the very object this archive reconstructs for the k1 curves, is left undocumented on the r1 curves too. (In a prime-order group the choice of `G` is not itself a discrete-log trapdoor—a point this archive makes directly—so this is a provenance gap, not a demonstrated break.)

Put together, an output of a hash whose input is unjustified, plus a generator chosen freely, leaves "verifiably random" verifying very little: it demonstrates that `b` follows from a seed, not that the seed, or the generator, was honest. That is the same question this archive raises for the k1 curves—what chose these exact values—arriving on the family that was supposed to already have an answer.

### A hypothesis: what the random `b` might be protecting

*This section is my own conjecture, not an established result.* The two gaps above may not be independent. The reading I find hard to dismiss is this: if a curve were chosen to someone's advantage, the free choice of **G** is the lever. A generator is selected at will with no derivation, so anyone with a criterion for an "advantageous" `G`—whatever that criterion might be—could simply pick it and publish it, and nothing in the "verifiably random" procedure would record that they had. The hashed **b**, on this reading, is not what protects the user; it is what protects the *seed*. By making `b` a checkable function of a 160-bit seed, the procedure draws the eye toward a tidy derivation and away from the one input that was never justified—the seed itself—which is exactly where a trapdoor, if one existed, would have to live. The random-looking `b` launders attention onto a value that follows honestly from a number nobody can account for. That is unlike the k1 curves, which ship no seed at all and so have nothing of the kind to launder—a thinner provenance story, not a cleaner one.

If that is right, then "verifiably random" needs a genuine nothing-up-my-sleeve justification for **both** `G` and `b`—and, behind `b`, for the seed—to mean anything at all. With `G` free and the seed unexplained, it rules out only the one form of tampering nobody was going to attempt (an un-hashed `b`) and is, as an assurance, useless.

Two caveats keep this a conjecture rather than an accusation. First, the prime-order point above still holds: a freely chosen `G` is not by itself a known discrete-log trapdoor, so this is an argument from unexplained provenance and irreducible "we can't rule it out," not a demonstrated mechanism—and a [side-by-side scan](https://github.com/rickmark/ecc-curve-research/tree/main/tools) of `G/k` on the r1 curves finds no unusually small or structured generator (over `k = 1…4000` the closest any coordinate comes to 0 or `p` is 177, 210 and 240 bits on P-192, P-224 and P-256, an ordinary random-walk profile), so there is no evidence of an *exploited* choice—only an unexplained one. Second, none of this makes the k1 curves safer by comparison: they carry no seed and no nothing-up-my-sleeve derivation at all, the very gap this archive exists to document.

### Exposed on the thin curves, concealed on the thick ones

The Koblitz curves make that concrete and sharpen it. They were built with almost no entropy: `a = 0`, a tiny prime `b ∈ {3, 5, 7}`, and no seed at all. With so little freedom in the curve itself, any structure placed in the *generator* has nowhere to hide—and it doesn't. Halving the generator of each of the four SEC prime Koblitz curves (secp160k1, secp192k1, secp224k1, secp256k1), the x-coordinate of `G/2` contains the **same 152-bit constant**, `0x8ce563…9c6`, bit-for-bit identical across four different fields and group orders. The odds of 152 aligned bits coinciding by chance across four independent curves are about 2⁻¹⁵²; a [small reproducible probe](https://github.com/rickmark/ecc-curve-research/tree/main/tools) (`scan_small_curves.py --show-constant`) extracts it. The half-generator of the entire family is framed around one shared value.

The r1 curves are the opposite construction. Their `b` is a large, hash-derived constant from a grindable seed, and—as above—their generator is chosen freely. That is a great deal of entropy, and it is exactly the entropy that would let a chosen generator carry the same kind of structure *without* ever surfacing a visible shared constant. I looked: scanning `G/k` across P-192, P-224 and P-256 finds no shared value at any small scalar. But that null is uninformative in the way that matters—it is what you would see whether the r1 curves are clean *or* whether a large random `b` is doing its job as cover. A thick, random-looking coefficient does not demonstrate the absence of a chosen generator; it removes the thin-curve accident that would otherwise reveal one.

Which gives the sharpest version of the whole point, and the reason any of it matters: **a verifiably-random `b` paired with a freely-chosen `G` can only conceal, not secure.** Verifiable randomness in the coefficient buys assurance only if the generator is pinned too; with `G` left free, the honest-looking `b` rules out nothing an attacker would have attempted, and its one remaining function is to make a chosen generator indistinguishable from an honest one. The Koblitz curves are not the worrying case because they are *more* suspect—they are the case where minimal entropy happened to leave the fingerprints visible. The r1 design is the one that could hide the same fingerprints. (Still conjecture, not a demonstrated break: in a prime-order group a chosen `G` is not by itself a discrete-log trapdoor. The claim is about what "verifiably random" can and cannot rule out.)

## The Riemann Hypothesis proof and independent verification

The Lean FRO and Mathlib Initiative's November 21 statement reports verification of Levent Alpöge's Riemann Hypothesis proof, released November 20. The report describes checking the theorem statement, compiling the library, matching the proved statement against Mathlib and checking the exported proof with independent checkers. [Read the Lean verification statement](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/).

For the Alpöge–Claude work and its relationship to this research, the archive includes a [sourced RH and cryptography comparison](https://github.com/rickmark/ecc-curve-research/blob/main/context/rh-and-cryptography-comparison.md). That comparison links the human account of the collaboration, verification records and mathematical outlines. It is later commentary, separate from the historical ECC conversations.

The useful standard here is explicit verification. A claim that an assistant checked something should lead to a precise statement and reproducible evidence. A proof about the Riemann Hypothesis is not, by itself, an algorithm for extracting the secret scalar from an elliptic-curve public key. Establishing such a connection requires its own mathematical argument and computational cost analysis.

## Where Bitcoin, ECDSA and secp256k1 enter the discussion

Bitcoin's ECDSA signatures use the secp256k1 elliptic curve, as described in the [Bitcoin developer guide](https://developer.bitcoin.org/devguide/transactions.html). This is why the provenance and structure of that curve's parameters matter to cryptocurrency researchers.

The [ECC archive](/research/ecc-curve-research/#papers-and-computational-notes) examines secp160k1, secp192k1, secp224k1 and secp256k1. Its working papers explore prime-selection rules, curve coefficients and shared structure in generator coordinates. Those observations invite independent reproduction and scrutiny. A parameter regularity alone does not establish a trapdoor or a practical Bitcoin signature-forgery method.

## Why the research process needs to remain visible

The record includes Claude-generated assurance materials that I repeatedly challenged, followed by corrections and revised drafts. My account is also that repeated bioweapon-related refusals interrupted the mathematical discussion and stalled completion of the proof. The [archive introduction](/research/ecc-curve-research/#why-the-conversation-is-part-of-the-publication) links the surrounding exchanges and explains their limits.

The point of publishing that history is to make the reasoning inspectable: who proposed a construction, what was actually computed, what was rejected and why. Later news should not silently rewrite the earlier record or turn an unfinished argument into a verified result.

## Read the papers and check the claims

Start with the [ECC publications and reading guide](/research/ecc-curve-research/) for the *Three Residues* paper, PDF, computational addendum and transcripts. The [source repository](https://github.com/rickmark/ecc-curve-research) preserves the artifacts, corrections, redaction notes and file hashes.

For any proposed ECC result, the next useful evidence is a specified map, its inputs and assumptions, a reproducible extraction step and an accounting of runtime, memory and precomputation. Neither a general assurance nor a headline supplies that evidence.

Related: [Research papers and archives](/research/) · [Subscribe to new research via RSS](/blog/rss/).
