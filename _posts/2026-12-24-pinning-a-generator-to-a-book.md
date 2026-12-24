---
title: "WIP: Pinning a Generator to a Book"
seo_title: "Deriving an H Point From a Large Text | Rick Mark-Penwell"
date: "2026-12-24 13:30:00 -0700"
description: "A working draft on deriving a nothing-up-my-sleeve H point from a book by modular projection, and what the BADA55 black-hat paper does to that idea."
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

One answer people reach for is a book. Take a large natural text, something far too big and too well known to have been manufactured for the purpose, reduce it to a field element with the same modular projection the [1,024-bit Koblitz model](/research/unified-1024-bit-koblitz-construction/) uses, and lift the result to a point. Roughly 372,000 bits of input, about 46 KB, collapsed onto one curve coordinate. It is a one-time setup computation, so nothing about it needs to be fast.

This note works the construction out and then asks what Bernstein, Chou, Chuengsatiansup, Hülsing, Lambooij, Lange, Niederhagen and van Vredendaal's black-hat paper does to it. The short answer is that the size of the input does no work at all, and that a reduction pipeline is *more* exposed to a manipulated input than a hash-based one, not less.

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

<!-- WORKED-EXAMPLE -->

## What the reduction does not give you

Reduction is not a hash, and the difference is the whole security argument.

`x₀ = N mod p` is linear and, in bulk, trivially invertible. Given any target `x`, every `N ≡ x (mod p)` produces it, and for a 46 KB input there are about 2^533,328 of them. A designer who may choose the bytes does not merely get to *bias* the output; they get to hit any output exactly, including one whose discrete logarithm they know. With a hash, grinding costs work proportional to the rarity of the property you want. With a reduction, hitting an exact target costs nothing.

So the two defences a hash-based nothing-up-my-sleeve derivation has — an input nobody chose, and a one-way function — collapse to one. The book carries the entire weight.

That argues for keeping the hash and using the text as its input rather than as its replacement: `H = hash_to_curve(T)` with a named [RFC 9380](https://www.rfc-editor.org/rfc/rfc9380.html) suite, with the modular projection published alongside as a human-checkable cross-check. The projection's real advantage is small but real: anyone with a bignum library can verify `x₀` in one line, with no hash implementation, no domain separation string and no `expand_message` to get right. That is worth publishing. It is not worth relying on.

## The adversarial case

Section 5 of the black-hat paper, *Manipulating nothing-up-my-sleeve numbers*, is about exactly this family of constructions, and its lever list maps onto a book almost item for item. Their levers are the choice of natural constant (§5.9 counts 17, with reciprocals adding nearly a factor of two), several start positions for extracting bits from it (§5.4, with truncation versus rounding adding a factor of 1.5), at least ten plausible hash functions (§5.5), thirteen counter sizes (§5.6), six input sizes times two byte orders (§5.7), and eight patterns for splitting a seed across the coefficients (§5.8). They enumerated about 2^20 procedures, estimated that prime and curve-shape flexibility pushes the space past 2^30, and aimed at a property with probability around one in a million.

Note what the attack is not. It is not an attack on the input's size, and nothing about a bigger input blunts it. Every lever below is a choice made *around* the input.

**Which work.** This is their §5.9 with four more orders of magnitude. Project Gutenberg alone is on the order of 75,000 texts, and "a famous book" is not a narrower category than "a famous constant".

**Which edition, printing or impression.** A work is not a byte string. Editions differ in text, not only in typesetting, and a reprint can differ from the setting it was reprinted from.

**Which translation**, and which revision of that translation.

**Which digital artifact.** A scan, an OCR pass, a publisher's EPUB and a volunteer transcription of the same edition are four different files. Archive files also change: headers, licence boilerplate and corrections are regenerated, so "the Gutenberg text of X" names a moving object.

**Which byte range.** This is the largest single lever and the one most easily missed. A 46 KB window of a 600 KB novel has 554,001 possible start offsets, which is 2^19.1 — from *one book*, before any other choice is made, and already enough for the one-in-a-million target the black-hat paper set itself. Front matter, chapter headings, footnotes and the licence header are all includable or excludable on a defensible argument.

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
| 46 KB windows in a 600 KB text | 554,001 |
| **Total** | **2^50.6** |

These counts are estimates of what could be argued for in public, not a measured distribution, and the options are not fully independent in practice. The order of magnitude is the point: an unpinned book pipeline offers more search than the black-hat paper needed, before anyone touches the choice of book.

## What a fully pinned pipeline must specify

Each item below closes a named lever.

1. **The artifact, not the work.** A SHA-256 of the exact octet stream, two or more retrieval paths, and the bytes themselves republished in a content-addressed store. This single move closes edition, printing, translation, source, encoding and normalisation together: once the bytes are fixed by digest, none of those is a separate question. A repository blob hash does something a book cannot — it makes the artifact content-addressed and dated — so if the input must be a book, point at a digest, never at a title.
2. **The whole artifact.** No window, no offsets, no stripped headers, no truncation. This closes the 2^19 lever for free. It also means you cannot order up "roughly 372,000 bits": you take whatever the file is, and the projection does the compressing.
3. **An explicit reading.** Big-endian unsigned, leading zero bytes significant, no stripping, stated in the text.
4. **An explicit reduction**, named per field, with the intermediate `x₀` published in hex.
5. **A declared curve list, fixed before computation**, with `H` published for every curve on it, including the ones you will not use. This closes post-hoc curve selection, which is otherwise free.
6. **A standard, total map to the curve**, named by its RFC 9380 suite identifier, so the lift rule is not the designer's to choose. If try-and-increment is kept for auditability, state the direction, the step, the root convention and the resulting increment count.
7. **No optional post-processing.** No doubling, no scalar multiplication, no cofactor handling beyond what the named suite specifies.
8. **The derivation as a script**, with a one-line check a reader can run against a bignum library.
9. **The order of operations published before the output is known.**
10. **A statement of how many candidates were tried.** Usually the honest answer is one. The claim is not verifiable, but it is falsifiable later by anyone who turns up a draft, a commit or a mail, which is more than an unstated count offers.

## The lever that cannot be closed

Why *that* work. No specification makes the choice non-arbitrary, and there is no procedure behind it to audit. Three partial remedies, and what each actually buys:

**Pre-commitment.** Publish the artifact's digest, timestamped — [OpenTimestamps](https://opentimestamps.org/), a transaction, a dated publication — before the parameters exist. This converts an unobservable search into an observable one. The remaining attack is to make many commitments privately and reveal the one that works, so the commitment has to be public and the number of public commitments is then visible. It does not prove a single candidate was tried; it makes multiple candidates leave marks.

**An externally fixed choice.** Let someone with no stake pick: index a pre-existing public catalogue with a public beacon drawn after the catalogue was fixed and before any curve work began — the [NIST randomness beacon](https://csrc.nist.gov/projects/interoperable-randomness-beacons), a block hash, a lottery. This is the strongest available form, because the chooser could not have known what to choose. It does not close the lever; it moves it onto the catalogue's provenance and the beacon's operator. Section 7 of the black-hat paper is the generalisation: a designer who cannot manipulate the input can still argue for the criteria.

**Degenerate simplicity**, which is the argument against the whole exercise. A derivation with no input at all — `hash_to_curve` of the ASCII string `H`, or of the curve's own name — has a lever space of a handful and beats every book. The book buys rhetoric, not rigidity, and 46 KB of nineteenth-century prose is 46 KB of surface for a sceptic to ask questions about.

What the book does buy is legibility. A reader who cannot evaluate `expand_message` or a domain separation tag can evaluate "the first edition of this work, this digest, these bytes, reduce, lift." That is a real property and, as far as I can tell, the only one it has. It is a reason to publish the projection next to a standard hash-to-curve derivation, and not a reason to publish it instead.

## Where this leaves the thesis

The negative claim was that a verifiably-random coefficient beside a freely chosen generator conceals structure rather than securing against it. The constructive counterpart is the same failure with the parts relabelled: an input that *looks* pinned, beside free selection among inputs, conceals the selection rather than preventing it. In both cases the published artifact certifies one step of a process whose remaining steps are undocumented, and in both cases the thing a reader needs — a count of the choices the designer had — is exactly what is missing.

An auditable derivation is one whose reader can enumerate every choice the designer made and find the list short. By that test a book-derived generator is auditable to the extent that its publication fixes the bytes and names the rules, and not at all because the input is large.
