---
title: "Why I Was Looking"
seo_title: "Provenance of the SEC 2 Koblitz Half-Point Observation | Rick Mark-Penwell"
date: "2026-12-24 02:30:00 -0700"
description: "A record of how the SEC 2 Koblitz half-point observation came about: the interview that put me in front of the parameters, the reasoning step that made me think the shared block was structural, and what the AI in the loop did and did not contribute."
tags:
  - cryptography
  - AI
render_with_liquid: false
last_modified_at: 2026-12-24
references:
  - sec2
  - curve-walk
  - ecc-curve-research
  - libsecp256k1
  - {"title": "An Undisclosed Generation Procedure in the SEC 2 Prime Koblitz Curves", "url": "/blog/undisclosed-generation-procedure-sec-2-prime-koblitz-curves/", "type": "post"}
  - {"title": "A Unified 1,024-Bit Generative Model for the SEC 2 Prime-Field Koblitz Curves", "url": "/research/unified-1024-bit-koblitz-construction/", "type": "post"}
  - {"title": "Independent Verification of the Unified 1,024-Bit Koblitz Construction", "url": "/blog/independent-verification-unified-koblitz-construction/", "type": "post"}
  - {"title": "Plagiarism Without a Plagiarist", "url": "/blog/plagiarism-without-a-plagiarist/", "type": "post"}
  - {"title": "Who Do You Fund When Nobody Is the Author?", "url": "/blog/who-do-you-fund/", "type": "post"}
  - {"title": "Harm Without a Villain", "url": "/blog/harm-without-a-villain/", "type": "post"}
---

*First of four. This one is the narrow case: one piece of work, how it came about, and how I can show it. [Plagiarism Without a Plagiarist](/blog/plagiarism-without-a-plagiarist/) is the structural question it raises, [Who Do You Fund When Nobody Is the Author?](/blog/who-do-you-fund/) is what that question costs, and [Harm Without a Villain](/blog/harm-without-a-villain/) is how three reasonable systems combine to produce it.*

A preprint that arrives cold in an academic's inbox answers every question except the first one: why was this person looking here at all?

I sent the unified 1,024-bit construction to a number of cryptographers. One of them wrote back to ask, in substance, whether an AI had handed me the pattern out of its training data, which quite possibly contained the 2022 Stack Exchange answer where Johannes Zweng documented the same shared block. It is a fair question and the right one to ask, and the honest answer is not a disclaimer about tooling. It is an account of how I came to be reading the parameters in the first place. This post is that account, written so it can be checked rather than taken on trust.

## What put me in front of the parameters

In the autumn of 2026 I was in a security engineering interview process with Jito Labs, a Solana infrastructure company. It ran from late October through the second week of November: three conversations with their team on 22 October, 27 October and 2 November, then a take-home security review, which I submitted on 9 November.

I am not going to publish their package, and nothing here is a finding from it. What matters for provenance is one thread in the scope. Part of the review covered a cross-chain deposit path: which chains a deposit could arrive from, how an incoming deposit gets matched to an outgoing quote, and — the question I kept coming back to — what signs on each side and where those keys live. The moment the source chains are not all Solana, you are reasoning about secp256k1 key custody, which is the territory I worked in professionally at Coinbase and the subject of the two API-hardening proposals I opened against libsecp256k1 in March 2021.

So I went back to the SEC 2 domain parameters, as the reference for the curve I was reasoning about. And having four `k1` curves in scope rather than one, I did something I had not done before: I laid the four prime-field Koblitz curves out next to each other instead of looking at secp256k1 alone.

Why I saw a seam in those numbers rather than four strings of hex is a separate question, and the answer is years of reverse engineering binaries and familiarity with how pseudo-random generators leave their mark. [A guess that was wrong](#a-guess-that-was-wrong) below has that part.

That is the whole of the external cause. Nobody set me this problem, I was not auditing the standard, and I did not type "find flaws in secp256k1" into a box. I was doing paid-work-shaped reasoning about key custody and happened to put four sets of parameters on one page.

The order matters, and each step is the reason for the next. The interview sent me to the curve. Looking at the curve produced the observation. The post is where I wrote the observation down. The dates line up in that order and they are not arranged after the fact: the take-home went back on 9 November and the post is dated 11 November.

## The step that made me keep going

Halving each published generator in its prime-order group gives a point whose x-coordinate is short in a way that invites a second look. Across the four curves, those half-points share a long middle block of bits.

Noticing that is not the contribution. Zweng got there in April 2022, which I found later while searching for prior art, and the 166-bit coincidence between secp224k1 and secp256k1 had been discussed in the Bitcoin community before that, in exchanges involving Greg Maxwell and Pieter Wuille among others. What made me think the shared block was structural rather than a curiosity was a specific inference, and it is mine:

A block of that width, appearing verbatim in curves defined over four *different* primes, is what you get if the generators are residues of one larger value, with the shared bits surviving as a large cofactor when that value is reduced at each width. It is not what you get if four generators were chosen independently. Nothing in ordinary curve generation — the j = 0 complex multiplication, the Solinas prime form, the congruence filters — requires two curves over distinct fields to agree on a half-point's x-coordinate. The cross-field overlap has to have been put there.

That reframing, from "the same bits turn up in four places" to "the same bits are the residue of a polynomial," is what turned a coincidence into a hypothesis worth testing. It came out of the mathematics, not out of a model, and it is the reason the later work went looking for a master integer and a parent curve at all.

## A guess that was wrong

Not every idea I had about the block was a good one, and the bad ones belong in the record too.

On 12 November, the day after the post, I lined the four half-points up so the shared block sat in one column, with each curve's leading digits to its left and one trailing digit to its right. It looked to me like a floating-point number: the shared block as the significand, the leading digits as an exponent, and the trailing digit growing with the length of the prefix. One value, stored at different scales.

It isn't a float. The widths (159, 166, 166 and 187 bits) match no IEEE format, and read as doubles at every byte offset the values decode to noise. A later attempt to rescue the idea, by calling the first three hex digits an exponent, was circular: twelve bits is always three hex digits, so it would have passed on random data too. I put the float question to Claude, it said no and showed why, and it was right.

Strip away the IEEE framing, though, and the instinct behind it holds up, and it has a source. I have spent years reverse engineering binaries in hex, and lookup tables are full of values built this way: a coefficient times a power of two, with the same bits recurring at a fixed position from one entry to the next. You learn to see the seam between the part that varies and the part that doesn't. That is what I recognised in the half-points, before I had the right name for it. What I got wrong was how the pieces fit. A float is one such term, with the shared bits as the significand that gets scaled and the prefix as the exponent doing the scaling. The half-points show the roles the other way round, and two terms rather than one: `x = A·2^k + B·2^0`. The prefix is the coefficient that gets scaled, the shared block is the constant term that does not, and the exponents are fixed by the layout instead of varying per value. Each term is float-shaped, and together they make a polynomial in 2, which is the shape the later work kept.

The split alone proves nothing, since any number can be cut into high and low bits. What made it worth chasing is that B is identical over four different primes. Testing the float idea also turned up a reading of the trailing digit as a counter in an increment-until-on-curve search, which fits three of the four curves and fails cleanly on secp224k1.

The last step was size. The 166-bit value is too big for secp160k1's field, so if the same block appears there, it has to be a cut-down form of something larger, not a value chosen for that curve. I knew that shape from pseudo-random generators. Polynomial and modular PRNGs keep a large internal state and hand out a truncated piece of it, so the low bits carry over and the top changes. That proves nothing about how SEC 2 was made, but it told me what to look for: one bigger value, with the curves as its residues. Working out which value is what the paper does. Float, then polynomial, then residue, each step keeping what the one before had right.

So the guess was wrong in its details and right in its shape. That is what the start of this work actually looked like, and [Rolling the Twenty](/blog/rolling-the-twenty/) is about that pattern.

## What is dated, and when

The hypothesis is stated in [An Undisclosed Generation Procedure in the SEC 2 Prime Koblitz Curves](/blog/undisclosed-generation-procedure-sec-2-prime-koblitz-curves/), dated 11 November 2026, which treats the three regularities as residues of a single undisclosed generation procedure. That post predates my discovery of Zweng's answer, and the later paper now credits his prior observation plainly: he documented that the block is shared, and what the paper tries to establish is what produces it.

Everything numeric since is recomputed rather than asserted. The verification code reads its curve parameters from OpenSSL's own database rather than from my text, and the [independent verification note](/blog/independent-verification-unified-koblitz-construction/) recomputes every figure in the paper from the published SEC 2 and FIPS 186-5 parameters with assertions that fail loudly on a transcription error.

## What the AI in the loop did

I use Claude heavily, and pretending otherwise would be both dishonest and pointless. It ran arithmetic and scans, it searched for prior art, and it did a great deal of work turning things I know in engineering terms into the register and citation practice a cryptography paper is expected to have. The prose is a collaboration. If it reads as machine-written, that is a fair criticism of the result and I would rather fix it than defend it.

What it did not do is supply the idea, and the record of working with it shows the opposite of a model feeding me an answer. The model argued with me. On the polynomial reading in particular it pushed back more than once, and I held the position and turned out to be right — in one case because it had tested the wrong candidate value and reported a failure that was not there, in another because it objected to a fitted parameter in a construction where the degree is forced rather than chosen. If an AI had handed me the conclusion, there would have been nothing to argue about.

The corrections ran both ways, which is the part I would rather publish than hide. A reader named Kevin corrected an overly categorical claim I had made about modular reduction, and the Chinese Remainder Theorem framing he supplied is credited in the post. An independent re-derivation caught a wrong Solinas constant in one of my equations. Both corrections are in the repository's history with dates attached.

## The short version

There was a reason I was looking, and it was mundane: an interview sent me back to parameters I already knew. The inference that made the shared block interesting was a mathematical one and it was mine. The hypothesis has a timestamp that predates my knowledge of the prior art I now cite. The arithmetic is reproducible by anyone who runs the code. Those four things are checkable, and I would rather be judged on them than on an assurance about how I write.

There is a second reason I wrote this down rather than answering privately and moving on. The accusation available against me is that I plagiarised a model. The record says the traffic ran the other way: the model argued and lost. I do not think that is a coincidence of my case, and I do not think the question of who contributed what to whom has an agreed answer in either direction right now. [That is the next post.](/blog/plagiarism-without-a-plagiarist/)
