---
title: "Independent Verification of the Unified 1,024-Bit Koblitz Construction"
seo_title: "Independent Verification: SEC 2 Koblitz Half-Point Claims | Rick Mark-Penwell"
date: "2026-12-23 04:30:00 -0700"
description: "Every numerical claim in the unified 1,024-bit construction, recomputed from published SEC 2 parameters: the shared half-point block, the 166-bit identity, S-star at k=11316, the r2 cofactor precedent, and a measured filter density."
research: true
tags:
  - cryptography
math: true
last_modified_at: 2026-12-23
references:
  - sec2
  - sec1
  - fips-186-5
  - sp-800-186
  - curve-walk
  - ecc-curve-research
  - {"title": "A Unified 1,024-Bit Generative Model for the SEC 2 Prime-Field Koblitz Curves", "url": "/research/unified-1024-bit-koblitz-construction/", "type": "post"}
  - {"title": "Contrived r2: hiding shared half-points behind scalar tweaks", "url": "/blog/contrived-r2/", "type": "post"}
---

This note records an independent recomputation of the numerical claims in [the unified 1,024-bit construction](/research/unified-1024-bit-koblitz-construction/). Nothing here is new theory. Every value below was recomputed from the published SEC 2 and FIPS 186-5 domain parameters, with assertions that fail loudly on any transcription error: each field prime tested for primality, each generator checked against its curve equation, each group order checked by $[n]G = \mathcal{O}$, and each half-point checked by $[2]H = G$. Where a figure matches the paper it is marked as reproduced; where this note adds a figure the paper does not state, it is marked as new.

## What reproduces

The four `k1` half-points, computed as $H_w = \tfrac{n_w+1}{2} G_w$:

```
secp160k1  x(H) = 48ce563f89a0ed9414f5aa28ad0d96d6795f9c62
secp192k1  x(H) = 554123b78ce563f89a0ed9414f5aa28ad0d96d6795f9c66
secp224k1  x(H) = 3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63
secp256k1  x(H) = 3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63
```

These agree digit for digit with the paper. The shared block $B$ is 38 hex digits (152 bits); $x(H_{224})$ and $x(H_{256})$ are identical as 166-bit integers across two different prime fields.

Also reproduced: $y(H_w)$ is even on all four curves, independent of the parity of $y(G_w)$, which is even, odd, odd, even respectively. $T_{166} \equiv 0 \pmod{\Phi_9(u)}$ over $\mathbb{F}_2$, while $B \cdot u^4 \equiv 000011$, so the cancellation to zero depends on the specific pairing of $A = \mathtt{0x3b7}$ with $C = 3$. The Stage B factorisation holds exactly: $D = q_0 (p_{224} p_{256})$ with $q_0$ of 351 bits, below $p_{160} p_{192}$ at 352 bits.

At $k = 11316$, $S^\star$ is 1,014 bits, reduces to $x(H_w)$ on all four `k1` curves, and satisfies Proposition 1(2) on all six `r1` curves plus `secp1024k1-B`. $\Phi_9(u) \mid S^\star(u)$, where $\Phi_9(u) \nmid S_0(u)$ ($S_0 \equiv 010100$).

An independent scan of $k$ reproduces the paper's milestone sequence without reference to it: first $6/6$ `r1` at $k = 56$, first joint $\Phi_9$ and $6/6$ `r1` at $k = 11316$, second at $k = 22711$.

## Three figures this note adds

**The shared block saturates its ceiling.** A block common to all four curves must fit inside the smallest field's half-point. With `secp160k1` at 40 hex digits and at least one digit each of prefix and suffix, the maximum possible common block is 38 hex digits. The observed block is 38. This has a consequence for the master polynomial: the degree is not a free choice but is forced, at $1 + |B| = 39$, by the width of the smallest field. The decomposition $P^\star$ therefore carries no fitted exponent.

**A significance figure that pays for its own search.** Treating each $x(H_w)$ as uniform on $[0, p_w)$, agreement on a 152-bit run requires three independent matches, $2^{-456}$. A union bound over the 64,800 alignment tuples admitted by the four bit-lengths gives $P \le 2^{-440}$. Charging the full search budget — every divisor trial together with the 5.66e9-division `r1` scan, $2^{32.4}$ opportunities — leaves $2^{-408}$. The field-width ceiling above does not weaken this: it explains why a common block cannot exceed 152 bits, not why four independently published generators agree on 152.

**A measured filter density.** Over $k \in [0, 25{,}000)$, 189 indices satisfy the seven on-curve conditions — 0.76% against 0.78% expected for seven independent one-bit tests. Of those, exactly two also satisfy $\Phi_9$: $k = 11316$ and $k = 22711$. That is a 1.06% rate against a 1.56% chance baseline, two observed where three were expected. This is an independent measurement of the $2^{-13}$ filter cost the paper states in §6.3, arrived at by enumeration rather than by multiplying densities, and it agrees.

## The r2 cofactor precedent, verified

SEC 2 supplies two verifiably random curves at several widths, and at 112 and 128 bits the second has cofactor 4. Writing $P$ for the lift of $x(G_{r1})$ onto the r2 curve:

```
secp112:  x(G_r1) is on the r2 curve;  [4]P == G_r2   exact
secp128:  x(G_r1) is on the r2 curve;  [4]P == G_r2   exact
```

Both hold with no offset. The lift is unambiguous but not uniform: the correct $y$ has odd parity at `secp112r2` and even parity at `secp128r2`, matching the parity of $y(G_{r2})$ in each case. There is no sign convention to choose — requiring $[4]P = G_{r2}$ determines the lift, since the other lift yields $-G_{r2}$.

This is ordinary cofactor clearing and nothing is concealed by it. Its interest is precedential: SEC 2 already derives one published base point from another published base point by a small scalar, as routine engineering. The standard simply never says so.

At 160 bits, where both curves have prime order and no cofactor requires clearing, no such exact relation holds. What does hold is that $x(\tfrac{1}{2} G_{160r2})$ and $x(G_{160r1})$ agree on their 93 leading bits across different prime fields:

```
x(half G_160r2) = 4a96b5688ef573284664698e81e1510fae4e8422
x(G_160r1)      = 4a96b5688ef573284664698968c38bb913cbfc82
```

This observation is due to Shumow and remains unexplained.

## What the verification does not establish

Reproducing a construction is not evidence that it is the historical one, and the paper does not claim otherwise. Several properties that read as corroboration are invariant under $k$ and therefore hold for every candidate in the search space, not only for the selected one. Divisibility of $D + kM$ by $p_{224} p_{256}$ is one: both $D$ and $M$ carry the factor, so every index inherits it, and this was confirmed across $k \in [0, 5000)$. The confinement of $S_k$ to $[1000, 1024)$ bits is another, following from $160 + 192 + 224 + 256 = 832$ plus a 168-bit tail. Minimality at $k = 11316$ is the first hit of an upward scan under a $2^{-13}$ filter with roughly 2,048 solutions available, which is where a scan of that filter is expected to terminate.

The exclusion of `secp160r2` was separately confirmed to be structural rather than incidental: because it reuses $p_{160}$, the congruence pins $S_k \bmod p_{160r2}$ for every $k$, and a scan over $k < 60{,}000$ finds nothing, as the paper's §5 parenthetical predicts. Any `r1` curve sharing a `k1` field prime is excluded before the search begins, which is why six is the complete set rather than a selected one.

None of this bears on the half-point observations themselves, which are properties of published parameters and survive every control applied to them.
