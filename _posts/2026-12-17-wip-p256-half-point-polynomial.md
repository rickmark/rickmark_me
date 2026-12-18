---
title: "WIP: P-256, the missing nibble, and the polynomial for G/2"
date: "2026-12-17 12:00:00 -0700"
last_modified_at: 2026-12-17
description: "Did the k1 and r1 designers use the same polynomial to choose H before doubling it? The four k1 half-points share 19 bytes. Different inputs could leave no such match on r1."
tags:
  - working draft
  - cryptography
render_with_liquid: false
---
*Working draft.* See [About 'WIP'](/blog/about-wip/).

I wrote down `x(G/2) = A·2¹⁵² + B·2⁴ + C` for P-256. Then I went back to the [December comparison](/blog/concealment-not-security-free-generator/). I’d put one hexadecimal digit on the wrong side of the divider.

The [November paper](/blog/undisclosed-generation-procedure-sec-2-prime-koblitz-curves/) describes a run of bits shared by four SEC 2 Koblitz half-points. December gives that run a precise address. It starts four bits from the right and occupies **152 bits**. In the expression I wrote down, 152 is the position where A starts. That leaves just 148 bits for B.

## Where the f goes

Here’s the same [P-256](https://doi.org/10.6028/NIST.SP.800-186) half-point both ways. Read each row straight across in hex. Only the first divider moves.

```text
       A                          B                                        C
2¹⁵²   2afa386b3f2bdcdb83f4d83f8f | a3874d7b74dcb454bd644fdd6bf3d1f2da8db | 6
2¹⁵⁶   2afa386b3f2bdcdb83f4d83f8 | fa3874d7b74dcb454bd644fdd6bf3d1f2da8db | 6
```

With the December boundaries, the first byte of B on P-256 is `fa`. The shared Koblitz value begins with `8c`.

## One polynomial, different inputs?

All **19 bytes** of B agree across secp160k1, secp192k1, secp224k1 and secp256k1. I can see that agreement by halving the published generators. What I’d like to know is whether I’m retracing a step their designers took.

**My hypothesis is that the designers deliberately constructed H first and published G = 2H.** Suppose they used one polynomial to choose B, reused the same input across the four k1 curves, and gave each r1 curve a different input. In that account, halving G exposes the repeated value on k1. On r1 it would still recover H, but if the outputs differed, comparing B for equality would give us no way to link the curves.

That changes how I read the P-256 comparison. The first byte alone rules out reuse of the entire k1 block at this offset. It leaves open whether the same rule produced both values.

The 19-byte match is evidence of a connection among the k1 choices. Copying a constant would explain it too. I don’t yet have evidence identifying a particular polynomial, tying the r1 choices to it, or showing that anyone chose inputs to hide a connection.

## Which way does the equation run?

Let H = G/2 in the odd-order subgroup, h = x(H), and g = x(G). For a short Weierstrass curve y² = x³ + ax + b over a prime field with p > 3, the [doubling formula](https://www.rfc-editor.org/rfc/rfc6090.html#appendix-F.1) gives

```text
4(h³ + ah + b)(g + 2h) ≡ (3h² + a)²  (mod p).
```

Collect the powers of h and a common quartic drops out.

```text
h⁴ − 4gh³ − 2ah² − (4ag + 8b)h + a² − 4bg ≡ 0  (mod p).
```

Look at the coefficient of h³. It’s −4g. We’ve already supplied the x-coordinate of the generator whose origin we’re trying to explain.

Imagine two sets of design notes. In one, the author picks G and computes H afterwards. In the other, the author picks H and doubles it to get G. Erase the dates and keep just the coordinates. The quartic checks out on both pages.

There’s a third use of “polynomial” in the [factorization figure](/research/interactives/polynomial-collapse/). That figure starts with the factors of a known integer and builds a polynomial whose value at one is the integer. The question here runs in the opposite direction. What information did the designer have *before* there was a generator?

## What I’m looking for in the record

[Brainpool’s generation notes](https://www.rfc-editor.org/rfc/rfc5639.html#appendix-A.2) give a useful example of what a record can settle. Steps 11 through 13 describe how to obtain a scalar k, select a point P with the smallest available x-coordinate, and compute G = [k]P. We know where P enters the process because the authors wrote down the order of operations.

For P-256, I’d like to find a dated description of how the base point was selected. Does an intermediate point appear? If so, what fixed its coordinates, and was it doubled? Until there’s independent evidence for that sequence, the common quartic tells us how the two points are related. The order in which someone chose them remains open.

## A final conjecture about S, S′ and Bitcoin’s signature corpus

I’ll call the hypothetical input shared by all four k1 curves **S**. I’m keeping that name separate from **B**, the 19 bytes I can actually read off the half-points. I can point to B. I don’t know whether S exists.

For the NIST r1 curves, suppose the different inputs I described above were themselves derived from one secret parameter, **S′**. Each curve could have its own input to the polynomial while the choice of all those inputs traced back to the same secret. That would explain how a common procedure could leave different values of B. The differences alone give me no evidence for S′.

Where does Bitcoin enter the conjecture? Consider what a transaction leaves behind. In a [pay-to-public-key-hash spend](https://developer.bitcoin.org/devguide/transactions.html#p2pkh-script-validation), the spender publishes a signature and a public key. The collection I have in mind is the **public record of signatures and exposed public keys on secp256k1**. Mining hashes play no part in this question.

Here’s the speculative leap. **Could someone who knew S′ use that Bitcoin corpus to recover private keys from public keys on each of the r1 curves?** That would require a relationship that makes work recorded on secp256k1 useful on a different curve. A common way of choosing generators would explain something about their history. It would still leave that transfer unexplained.

I have no evidence that the corpus provides such an advantage. Even a design record confirming that both families used the same polynomial would leave the key-recovery conjecture unproven.
