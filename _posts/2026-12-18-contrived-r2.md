---
title: "Contrived r2: one rule for H, another that fits G"
date: "2026-12-18 09:00:00 -0700"
description: "Five experimental curves at 192, 224, 256, 384 and 521 bits. I chose H first, doubled it, then fitted a polynomial to the resulting points."
tags:
  - cryptography
render_with_liquid: false
---
I made five “random” curves and kept the design notes. That lets me answer a question I couldn’t settle in [the k1 comparison](/blog/wip-p256-half-point-polynomial/#one-polynomial-different-inputs). If a polynomial reproduces every published point, how much does that tell us about which point came first?

I call this experiment **contrived r2**. The five field widths match the P-curves in [my family diagram](/blog/wip-p256-half-point-polynomial/#family-map). I chose the field moduli by a uniform rule. The 521-bit modulus coincides with P-521’s. The curve coefficients are my own. Everything here is deterministic.

**For illustration only.** I checked the curve equations and point doubling. Group orders, subgroup orders and security are unverified. G labels the doubled point throughout. I have not established that it generates the group. Do not use these examples for keys.

## From H to G

Each row is a different curve **y² = x³ − 3x + b** over a field with **p = 2ʷ − δ**. Read across to see how the same 152-bit window changes when I double the point. The table shows the first eight hex digits of that window. The full values appear below.

| Width w | δ | B of H | B of G |
| ---: | ---: | --- | --- |
| 192 | 237 | `56408458` | `4ff51482` |
| 224 | 63 | `647ca807` | `428af5d2` |
| 256 | 189 | `a9b7d743` | `4da3dd80` |
| 384 | 317 | `ddf33eff` | `22f68824` |
| 521 | 1 | `503627d0` | `d06ca17a` |

I started with the largest prime below each power of two, screening candidates with OpenSSL’s prime test. For a width w, I used SHAKE256 on the ASCII strings below. Each call returns 80 bytes interpreted as an unsigned big-endian integer. Replace w by its decimal digits, as in `r2/192/t`.

```text
t    = SHAKE256("r2/w/t") mod p
x(H) = (t² + 3t + 11) mod p
y(H) = SHAKE256("r2/w/y") mod p
b    = (y(H)² − x(H)³ + 3x(H)) mod p
G    = H + H
```

The quadratic chooses x(H). I set the curve coefficient b so the curve passes through H, checked that the curve was nonsingular, then doubled H using the [affine doubling formula](https://www.rfc-editor.org/rfc/rfc6090.html#appendix-F.1). The constant 11 is my choice. It has no historical significance.

## A second polynomial for G

I kept the [same digit boundaries](/blog/wip-p256-half-point-polynomial/#where-the-f-goes) for H and G. In each x-coordinate, C is the final hex digit, B is the preceding 38 digits and A contains everything to their left. Writing the radix as z gives a polynomial with three terms.

```text
F(z) = A z³⁹ + B z + C
F(16) = A·2¹⁵⁶ + B·2⁴ + C
```

For a single rule spanning all five rows, number them i = 1 through 5 in increasing width. Let Lᵢ be the Lagrange basis polynomial that equals one on row i and zero on the other four. For X equal to H or G, take the three blocks from each corresponding row below.

```text
Lᵢ(s)   = ∏ (s − j)/(i − j)     for j in {1,…,5} except i
F_X(s,z) = Σ Lᵢ(s) (Aᵢ z³⁹ + Bᵢ z + Cᵢ)
Y_X(s)   = Σ Lᵢ(s) yᵢ
```

The sums run over the five rows using exact rational arithmetic. **F_G(i,16)** gives the x-coordinate of the doubled point on row i. **Y_G(i)** supplies its y-coordinate, which distinguishes G from its negative. Using the H lines instead gives the original points in the same form.

<span id="the-five-sets-of-coefficients"></span>

## Compare k1, r1 and contrived r2

I grouped the curves by field width. **k1-256** means secp256k1, **r1-256** means secp256r1 (P-256), and **r2-256** is my experiment. The 160-bit pair includes secp160r1. The other five r1 entries correspond to the NIST P-curves.

For the [SEC 2 curves](https://www.secg.org/sec2-v2.pdf), I started with the public generator G and computed H = [(n + 1)/2]G using the generator order n. I checked that H + H = G in every case. For r2 I went in the opposite direction. Only the five r2 pairs enter the interpolation above.

Read each pair of rows together. H comes first and G follows it. The three columns give the hex coefficients of **Az³⁹ + Bz + C**. Concatenate A, B and C from left to right to recover x in hex. Purple highlights the 152-bit window.

<style>
#r2-terms{display:table;width:100%;table-layout:fixed;border-collapse:collapse}
#r2-terms :is(td,th){padding:8px 4px;text-align:left;vertical-align:top;white-space:normal;overflow-wrap:anywhere;font:13px/1.5 var(--font-mono);font-variant-numeric:tabular-nums}
#r2-terms th:first-child{width:18%}
#r2-terms thead th:last-child{width:9%}
#r2-terms tr>:nth-child(3){background:#563884;color:white}
#r2-terms tbody tr:first-child{border-top:2px solid var(--ink-muted)}
#r2-terms tbody th{font-weight:bold}
@media(max-width:540px){#r2-terms :is(td,th){font-size:11px;padding:6px 2px}#r2-terms th:first-child{width:22%}}
.r2-data{margin:10px 0;border:1px solid var(--hairline);border-radius:8px;padding:10px}
.r2-data summary{cursor:pointer;font-weight:600}
.r2-data samp{display:block;overflow-wrap:anywhere;white-space:normal;font:14px/1.55 var(--font-mono);padding:6px 0}
</style>
<table id="r2-terms" aria-label="k1, r1 and contrived r2 coordinate coefficients">
<thead><tr><th>Curve</th><th>A · z³⁹</th><th>B · z</th><th>C</th></tr></thead>
<tbody>
<tr><th scope="row">k1-160<br>H</th><td>4</td><td>8ce563f89a0ed9414f5aa28ad0d96d6795f9c6</td><td>2</td></tr>
<tr><th scope="row">k1-160<br>G</th><td>3</td><td>b4c382ce37aa192a4019e763036f4f5dd4d7eb</td><td>b</td></tr>
</tbody>
<tbody>
<tr><th scope="row">r1-160<br>H</th><td>1</td><td>0095f05b8f95920fd785d5c6003ee2a7f0ca3d</td><td>1</td></tr>
<tr><th scope="row">r1-160<br>G</th><td>4</td><td>a96b5688ef573284664698968c38bb913cbfc8</td><td>2</td></tr>
</tbody>
<tbody>
<tr><th scope="row">k1-192<br>H</th><td>554123b7</td><td>8ce563f89a0ed9414f5aa28ad0d96d6795f9c6</td><td>6</td></tr>
<tr><th scope="row">k1-192<br>G</th><td>db4ff10ec</td><td>057e9ae26b07d0280b7f4341da5d1b1eae06c7</td><td>d</td></tr>
</tbody>
<tbody>
<tr><th scope="row">r1-192<br>H</th><td>7b4603cc4</td><td>ac847264022b07144c25277f2ad8fbe9224728</td><td>f</td></tr>
<tr><th scope="row">r1-192<br>G</th><td>188da80eb</td><td>03090f67cbf20eb43a18800f4ff0afd82ff101</td><td>2</td></tr>
</tbody>
<tbody>
<tr><th scope="row">r2-192<br>H</th><td>60d2b20cd</td><td>56408458485e54fbd66022cb816cd6fcb50bf7</td><td>c</td></tr>
<tr><th scope="row">r2-192<br>G</th><td>d48c38fc9</td><td>4ff514827ab664b3eefc9c6d79b30c5bf60cfa</td><td>e</td></tr>
</tbody>
<tbody>
<tr><th scope="row">k1-224<br>H</th><td>3b7</td><td>8ce563f89a0ed9414f5aa28ad0d96d6795f9c6</td><td>3</td></tr>
<tr><th scope="row">k1-224<br>G</th><td>a1455b334df099df3</td><td>0fc28a169a467e9e47075a90f7e650eb6b7a45</td><td>c</td></tr>
</tbody>
<tbody>
<tr><th scope="row">r1-224<br>H</th><td>e7f240285c2d03a7e</td><td>e519efb8da70f8ff7292c0df5e20b89668cddd</td><td>a</td></tr>
<tr><th scope="row">r1-224<br>G</th><td>b70e0cbd6bb4bf7f3</td><td>21390b94a03c1d356c21122343280d6115c1d2</td><td>1</td></tr>
</tbody>
<tbody>
<tr><th scope="row">r2-224<br>H</th><td>5438716d8fbac22d0</td><td>647ca80788045f497e98c620f9d6c0ae67ffe4</td><td>0</td></tr>
<tr><th scope="row">r2-224<br>G</th><td>77775fc31ead24ca0</td><td>428af5d2778f6a1ad5bcc055c6ff321393c8b9</td><td>b</td></tr>
</tbody>
<tbody>
<tr><th scope="row">k1-256<br>H</th><td>3b7</td><td>8ce563f89a0ed9414f5aa28ad0d96d6795f9c6</td><td>3</td></tr>
<tr><th scope="row">k1-256<br>G</th><td>79be667ef9dcbbac55a06295c</td><td>e870b07029bfcdb2dce28d959f2815b16f8179</td><td>8</td></tr>
</tbody>
<tbody>
<tr><th scope="row">r1-256<br>H</th><td>2afa386b3f2bdcdb83f4d83f8</td><td>fa3874d7b74dcb454bd644fdd6bf3d1f2da8db</td><td>6</td></tr>
<tr><th scope="row">r1-256<br>G</th><td>6b17d1f2e12c4247f8bce6e56</td><td>3a440f277037d812deb33a0f4a13945d898c29</td><td>6</td></tr>
</tbody>
<tbody>
<tr><th scope="row">r2-256<br>H</th><td>c661d810cc947e1b362606199</td><td>a9b7d74311d5b40a048c581b11aead2d285d01</td><td>9</td></tr>
<tr><th scope="row">r2-256<br>G</th><td>4f0da7a10f65723e119d7e856</td><td>4da3dd80695aa72d32bfe952bac56ed3b10906</td><td>0</td></tr>
</tbody>
<tbody>
<tr><th scope="row">r1-384<br>H</th><td>d36fed39ca71063a5163e8119a37aff10f6b86d50f02f1d324238d2b0</td><td>90d80670849550566396ff5778738c0b39b107</td><td>a</td></tr>
<tr><th scope="row">r1-384<br>G</th><td>aa87ca22be8b05378eb1c71ef320ad746e1d3b628ba79b9859f741e08</td><td>2542a385502f25dbf55296c3a545e3872760ab</td><td>7</td></tr>
</tbody>
<tbody>
<tr><th scope="row">r2-384<br>H</th><td>a0e6a9041ffc7e39cf7af9d94e6a3b9cc9fe4072f28b844f941c6a340</td><td>ddf33eff1a00c18c3dbcbd528bf8f281d26362</td><td>1</td></tr>
<tr><th scope="row">r2-384<br>G</th><td>179c7fe62e32d91e3fe1ea966221b34014ea81c9f23d2d71bce2286fb</td><td>22f6882466a2d9cb4cd25e6560a5596e5f0805</td><td>a</td></tr>
</tbody>
<tbody>
<tr><th scope="row">r1-521<br>H</th><td>7c1bb67bc4f1a47a2cab98f6832fd9681fd803a639451943b35eeb82b705fd41327338840f7b531313f188de7e4</td><td>2bb46b68e0fa5cb05b53558c1ca8e31d783223</td><td>f</td></tr>
<tr><th scope="row">r1-521<br>G</th><td>c6858e06b70404e9cd9e3ecb662395b4429c648139053fb521f828af606b4d3dbaa14b5e77efe75928fe1dc127a</td><td>2ffa8de3348b3c1856a429bf97e7e31c2e5bd6</td><td>6</td></tr>
</tbody>
<tbody>
<tr><th scope="row">r2-521<br>H</th><td>125c9e0ddaa1140932015f579f737347f24cfab07e4094907a49cae7e42a276295e0f800002ab82c691f75ec16f4</td><td>503627d05d058c3fa36a9636a8c4a575983c7b</td><td>a</td></tr>
<tr><th scope="row">r2-521<br>G</th><td>4cb87ebfb3034cc5e6073a0d60dca20371e6a87c943bcc38066553bbb85a53ffee18b47b214f634d47b82a51ef5</td><td>d06ca17acb2f37f406f3854ec1a7c5d9a21d11</td><td>2</td></tr>
</tbody>
</table>

### Contrived r2 point and field parameters

Each panel supplies the y-coordinates, field modulus p and curve coefficient b in hex.

<details class="r2-data"><summary>Row 1 · Contrived r2-192</summary><samp>y(H) = 53b974a96a12aa5fc6bf33b4e6406038134c52d12aaa1a42</samp><samp>y(G) = 508ece4a4c5963f59f3a3b9fe272e7d716a409d688e4af2c</samp><samp>p = ffffffffffffffffffffffffffffffffffffffffffffff13</samp><samp>b = cf87c0e7aae056ba1119404307c36f2afde31acd67a39c9a</samp></details>
<details class="r2-data"><summary>Row 2 · Contrived r2-224</summary><samp>y(H) = 8ce5290d024c7ddc44db9fe3b619f3c8f8c14478889578e13dfea022</samp><samp>y(G) = 445f66f2a83022bae57ec8f9079b6459b72d2e4eab35e35862e88004</samp><samp>p = ffffffffffffffffffffffffffffffffffffffffffffffffffffffc1</samp><samp>b = c1cdf04cad4965bdf6000a5c4ee3e4efdb8316b8617c59fe7a4cc6fd</samp></details>
<details class="r2-data"><summary>Row 3 · Contrived r2-256</summary><samp>y(H) = c52be139afd7966d0462c34434ebbe34dac090f17da96d2b76bcc96e6479a319</samp><samp>y(G) = 2c2844b854a81a15921810d7c5835965fa73ed6e24c24d028a725d8213f7f784</samp><samp>p = ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff43</samp><samp>b = bbbcebdd678c57ea2c70c3f2babea192997a54655e116229470868219fe68b85</samp></details>
<details class="r2-data"><summary>Row 4 · Contrived r2-384</summary><samp>y(H) = d081770edc36f9807ae6226b46971ac4a2201e95e9cf7b4ebd50e419843c7999272d48eaa05d936f1ae22f2190c9f54</samp><samp>y(G) = 763fb998275419ec0a957db1e834ae142a7476d046b7bc2ec5342dd7cd1cf452498fbe6b99b7049acc790f9e20a347f3</samp><samp>p = fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec3</samp><samp>b = 602eaa85bb0afccdad4b77ae3854b096ec25987a29b52b231ed72b5d6a6b56f089f013b6a32539a00253503f9d374c5b</samp></details>
<details class="r2-data"><summary>Row 5 · Contrived r2-521</summary><samp>y(H) = 1dec8024f54ec859b21460c0c3a5643b9890993ca6ddbc4bf2df1a6a62d31a7cf87214531391a300124daaa284b93f139164421b996745cc05f0b6545b3e4ae4291</samp><samp>y(G) = af2257b93b35517d73d846c4dec109d23a7cfb62f72a0fc1d7d2d1daddddf874f45ffa73c081110d19aae082131eaf2cd7a1991e5d243eb6410340384cd0df8455</samp><samp>p = 1ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff</samp><samp>b = 9361f28d954e40dbd245fd9a0633642cab2b1dae4e629105fe77344894e6430e50a944801281db888febdf098d5fae796e04017e57208fb39e7edee47db5fa71eb</samp></details>

## Which polynomial came first?

I used the quadratic before any of the curves existed. I fitted the two row polynomials after I had every coordinate. Both fits reproduce all five points exactly because their coefficients encode those very observations. Neither predicts a sixth curve.

That distinction matters for the original question. In the k1 comparison, the same B appears directly in four half-points. Here I deliberately used one rule and got five different B values. Matching the form of a polynomial is a much weaker observation than finding the same 152 bits. This experiment establishes no historical link to the standard curves and no key exposure.
