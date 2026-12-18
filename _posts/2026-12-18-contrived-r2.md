---
title: "Contrived r2: one rule for H, another that fits G"
date: "2026-12-18 09:00:00 -0700"
description: "Five experimental curves at 192, 224, 256, 384 and 521 bits. I copied complete k1 half-point x-coordinates into five experimental curves and applied five different multipliers."
tags:
  - cryptography
---
I made five “random” curves and kept the design notes. That lets me answer a question I couldn’t settle in [the k1 comparison](/blog/wip-p256-half-point-polynomial/#one-polynomial-different-inputs). If a polynomial reproduces every published point, how much does that tell us about which point came first?

I call this experiment **contrived r2**. The five field widths match the P-curves in [my family diagram](/blog/wip-p256-half-point-polynomial/#family-map). I chose the field moduli by a uniform rule. The 521-bit modulus coincides with P-521’s. The curve coefficients are my own. Everything here is deterministic.

**For illustration only.** I checked curve membership and the point multiplications. Group orders, subgroup orders and security are unverified. For r2, G labels the output [t]H. I have not established that it generates the group. Do not use these examples for keys.

[Watch the four k1 projections](#k1-projections), [explore the r2 residues](#r2-crt), [count the steps in both directions](#r2-walk) or [try the five known tweaks](#r2-tweaks) to watch a shared block disappear and return.

## Deliberate structural concealment in r2

I deliberately built the same 19-byte block into five starting points. If I showed you only the five output points and you looked for an exact match in that window, you would find none. That is the sense in which this experiment demonstrates **structural concealment**.

I could choose B and shape the output by selecting the curve parameters and multiplier. I could also require a small final digit in x(G) by rejecting candidates. Once the curve, H and multiplier were fixed, G was determined. I never chose an arbitrary G independently of H.

The [r1 connection in the family diagram](/blog/wip-p256-half-point-polynomial/#r2-evidence) remains a conjecture. This comparison tests visible byte equality. It does not establish cryptographic indistinguishability or a security weakness.

## From H to G

Each row is a different curve **y² = x³ − 3x + b** over a field with **p = 2ʷ − δ**. Read across to see how the same 152-bit window changes when I multiply H by t. The table shows the first eight hex digits of that window. The full values appear below.

| Width w | δ | t | B of H | B of G |
| ---: | ---: | ---: | --- | --- |
| 192 | 237 | 3 | `8ce563f8` | `45b650cc` |
| 224 | 63 | 4 | `8ce563f8` | `fbd039ff` |
| 256 | 189 | 5 | `8ce563f8` | `52e7fabf` |
| 384 | 317 | 6 | `8ce563f8` | `adb04f7f` |
| 521 | 1 | 7 | `8ce563f8` | `7c088c44` |

**I copied the entire x-coordinate of H.** For 192, 224 and 256 bits I used the k1 half-point of the same width. For 384 and 521 bits I reused secp256k1’s value. The 224- and 256-bit k1 values already coincide, so these five rows use just two distinct inputs.

| r2 field width | D (hex) | A (hex) | B (hex) | C (decimal) |
| --- | --- | --- | --- | ---: |
| 192 | `55412` | `3b7` | `8ce563f89a0ed9414f5aa28ad0d96d6795f9c6` | 6 |
| 224, 256, 384, 521 | `0` | `3b7` | `8ce563f89a0ed9414f5aa28ad0d96d6795f9c6` | 3 |

**H has different roles here.** On the standard curves it means G/2. For r2 it is the starting point I chose, with **G = [t]H** for t from 3 through 7. The table and both animations use these same five pairs.

<details><summary>How I rebuilt the experimental curves</summary>
<p>I retained each field modulus p and the coefficient −3. For width w and trial j starting at zero, I read 80 bytes of SHAKE256 on the ASCII string <code>r2/w/abc/j</code> as an unsigned big-endian integer, replacing w and j with decimal digits. Reducing that integer modulo p gave y(H). With x(H) fixed, I set b = (y² − x³ + 3x) mod p and checked that the curve was nonsingular.</p>
<p>I kept the earlier small-C constraint by taking the first trial with C(G) below 8. The accepted trials were 1, 0, 1, 1 and 5 in increasing width. The small C values are deliberate.</p>
</details>

## A second polynomial for G

I read both x-coordinates from the right. C takes one hex digit, B takes the next 38 and A takes the next three, padded on the left with zeros. D holds everything else. This splits the [old prefix](/blog/wip-p256-half-point-polynomial/#shared-digits) into 4096D + A while leaving B and C in place.

```text
F(z) = D z⁴² + A z³⁹ + B z + C
F(16) = D·2¹⁶⁸ + A·2¹⁵⁶ + B·2⁴ + C
```

For a single rule spanning all five rows, number them i = 1 through 5 in increasing width. Let Lᵢ be the Lagrange basis polynomial that equals one on row i and zero on the other four. For X equal to H or G, take the four blocks from each corresponding row below.

```text
Lᵢ(s)   = ∏ (s − j)/(i − j)     for j in {1,…,5} except i
F_X(s,z) = Σ Lᵢ(s) (Dᵢ z⁴² + Aᵢ z³⁹ + Bᵢ z + Cᵢ)
Y_X(s)   = Σ Lᵢ(s) yᵢ
```

The sums run over the five rows using exact rational arithmetic. **F_G(i,16)** gives the x-coordinate of the output point on row i. **Y_G(i)** supplies its y-coordinate, which distinguishes G from its negative. Using the H lines instead gives the original points in the same form.

<span id="the-five-sets-of-coefficients"></span>

## Compare k1, r1 and contrived r2

I grouped the curves by family, then by field width within each family. **k1-256** means secp256k1, **r1-256** means secp256r1 (P-256), and **r2-256** is my experiment. The 160-bit pair includes secp160r1. The other five r1 entries correspond to the NIST P-curves.

For the [SEC 2 curves](https://www.secg.org/sec2-v2.pdf), I started with the public generator G and computed H = [(n + 1)/2]G using the generator order n. I checked that H + H = G in every case. For r2 I went in the opposite direction. Only the five r2 pairs enter the interpolation above.

**Teal marks A = `3b7`. Purple marks the shared 19 bytes of B.** Select H alone to see where the matches overlap. Three k1 rows share A and all four share B. All five r2 rows share both because I copied their inputs. Select G to see which matches survive multiplication.

**Could D make every A agree?** Changing D adds a multiple of 4,096 to the prefix. The remainder for k1-160 is `004`, so no integer D can turn it into `3b7`. Only four bits of A fit inside a 160-bit coordinate. The count under D shows bits used versus bits available above bit 167. Zero available bits means there is no D block.

<style>
#r2-filters{border:1px solid var(--hairline);border-radius:12px;padding:12px;margin:16px 0;scroll-margin-top:5rem;font:15px/1.5 system-ui}
#r2-filters fieldset{display:flex;flex-wrap:wrap;gap:6px;min-width:0;padding:0;margin:0 0 10px;border:0}
#r2-filters legend{font-weight:600;padding:0 0 4px}
#r2-filters :is(label,button){display:inline-flex;align-items:center;gap:5px;border:1px solid var(--hairline);padding:5px 9px;min-height:36px;box-sizing:border-box;border-radius:7px;font:inherit;cursor:pointer;color:inherit;background:transparent}
#r2-filters input{appearance:auto;accent-color:#126672;margin:0;width:16px;height:16px}
#r2-filters label:has(:checked){background:rgba(43,168,173,.12);border-color:#43898c}
#r2-filters summary{cursor:pointer;padding:6px 0;font-weight:600}
#r2-filters .results{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;border-top:1px solid var(--hairline);margin-top:8px;padding-top:10px}
#r2-filters button{background:#164958;color:white}
#r2-terms [hidden],#r2-filters[hidden]{display:none!important}
#r2-terms{scroll-margin-top:min(65vh,28rem);display:table;width:100%;table-layout:fixed;border-collapse:collapse}
#r2-terms :is(td,th){padding:8px 4px;text-align:left;vertical-align:top;white-space:normal;overflow-wrap:anywhere;font:13px/1.5 var(--font-mono);font-variant-numeric:tabular-nums}
#r2-terms th:first-child{width:18%}
#r2-terms thead th:nth-child(5){width:10%}
#r2-terms thead th:last-child{width:13%}
#r2-terms tr>:nth-child(5){text-align:center}
#r2-terms td.residue.zero{background:#ffcf65;color:#251a00;font-weight:800;box-shadow:inset 0 0 0 1px #aa7100}
#r2-terms tr:not(.family)>:last-child{text-align:center;font-weight:600}
#r2-terms thead th:nth-child(3){width:11%}
#r2-terms td.shared-a{background:#066561;color:white;font-weight:700}
#r2-terms thead th:nth-child(4){width:30%}
#r2-terms td:nth-child(4){background:rgba(145,112,210,.09)}
#r2-terms td.shared:nth-child(4){background:#563884;color:white}
#r2-terms .bytes{display:grid;grid-template-columns:repeat(auto-fit, minmax(2.35ch,1fr));font-family:monospace;white-space:nowrap}
#r2-terms caption{padding:8px 0;font-size:14px}
#r2-terms td small{display:block;margin-top:4px;font:600 12px/1.4 monospace;color:var(--ink-muted)}
#r2-terms .family th{background:#164958;color:white;letter-spacing:.05em;padding:9px}
#r2-terms tbody tr:nth-child(even){border-top:2px solid var(--ink-muted)}
#r2-terms tbody th{font-weight:bold}
@media(max-width:540px){#r2-terms :is(td,th){font-size:11px;padding:6px 2px}#r2-terms th:first-child{width:19%}}
.r2-data{margin:10px 0;border:1px solid var(--hairline);border-radius:8px;padding:10px}
.r2-data summary{cursor:pointer;font-weight:600}
.r2-data samp{display:block;overflow-wrap:anywhere;white-space:normal;font:14px/1.55 var(--font-mono);padding:6px 0}
</style>
<div id="phi-key"><strong>Gold marks a zero remainder.</strong> The last column uses every bit of x, including D, A and C. Bit i is the coefficient of uⁱ. Divide by Φ₉(u) = u⁶ + u³ + 1 over GF(2) and read the six remainder bits as a decimal value from 0 to 63. For example, 27 represents u⁴ + u³ + u + 1. <a href="#what-else-did-i-copy">How to read the result</a></div>
<form id="r2-filters" hidden aria-label="Filter curve coordinates">
<fieldset id="r2-width"><legend>Field size in bits</legend></fieldset>
<fieldset id="r2-family"><legend>Curve family</legend></fieldset>
<fieldset id="r2-point"><legend>Point</legend></fieldset>
<details><summary>Individual curves</summary><div id="r2-curves"></div></details>
<div class="results"><output aria-live="polite"></output><button type="reset">Show all</button></div>
</form>
<table aria-describedby="phi-key" id="r2-terms" aria-label="k1, r1 and contrived r2 coordinate coefficients">
<caption>x = D·z⁴² + A·z³⁹ + B·z + C at z = 16 · D, A and B in hex · C and remainder in decimal</caption>
<thead><tr><th>Curve</th><th>D (hex)</th><th>A (hex)</th><th>B (hex)</th><th>C<br><small>dec</small></th><th>mod<br>Φ₉</th></tr></thead>
<tbody>
<tr class="family"><th colspan="6" scope="rowgroup">SEC 2 · k1</th></tr>
<tr data-curve="k1-160" data-point="H"><th scope="row">k1-160<br>H</th><td>0<small>0 / 0 bits</small></td><td>004</td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>2</td><td class="residue">33</td></tr>
<tr data-curve="k1-160" data-point="G"><th scope="row">k1-160<br>G</th><td>0<small>0 / 0 bits</small></td><td>003</td><td><span class="bytes"><span>b4</span><span>c3</span><span>82</span><span>ce</span><span>37</span><span>aa</span><span>19</span><span>2a</span><span>40</span><span>19</span><span>e7</span><span>63</span><span>03</span><span>6f</span><span>4f</span><span>5d</span><span>d4</span><span>d7</span><span>eb</span></span></td><td>11</td><td class="residue">58</td></tr>
<tr data-curve="k1-192" data-point="H"><th scope="row">k1-192<br>H</th><td>55412<small>19 / 24 bits</small></td><td class="shared-a">3b7</td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>6</td><td class="residue">27</td></tr>
<tr data-curve="k1-192" data-point="G"><th scope="row">k1-192<br>G</th><td>db4ff1<small>24 / 24 bits</small></td><td>0ec</td><td><span class="bytes"><span>05</span><span>7e</span><span>9a</span><span>e2</span><span>6b</span><span>07</span><span>d0</span><span>28</span><span>0b</span><span>7f</span><span>43</span><span>41</span><span>da</span><span>5d</span><span>1b</span><span>1e</span><span>ae</span><span>06</span><span>c7</span></span></td><td>13</td><td class="residue">43</td></tr>
<tr data-curve="k1-224" data-point="H"><th scope="row">k1-224<br>H</th><td>0<small>0 / 56 bits</small></td><td class="shared-a">3b7</td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>3</td><td class="residue zero">0</td></tr>
<tr data-curve="k1-224" data-point="G"><th scope="row">k1-224<br>G</th><td>a1455b334df099<small>56 / 56 bits</small></td><td>df3</td><td><span class="bytes"><span>0f</span><span>c2</span><span>8a</span><span>16</span><span>9a</span><span>46</span><span>7e</span><span>9e</span><span>47</span><span>07</span><span>5a</span><span>90</span><span>f7</span><span>e6</span><span>50</span><span>eb</span><span>6b</span><span>7a</span><span>45</span></span></td><td>12</td><td class="residue">9</td></tr>
<tr data-curve="k1-256" data-point="H"><th scope="row">k1-256<br>H</th><td>0<small>0 / 88 bits</small></td><td class="shared-a">3b7</td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>3</td><td class="residue zero">0</td></tr>
<tr data-curve="k1-256" data-point="G"><th scope="row">k1-256<br>G</th><td>79be667ef9dcbbac55a062<small>87 / 88 bits</small></td><td>95c</td><td><span class="bytes"><span>e8</span><span>70</span><span>b0</span><span>70</span><span>29</span><span>bf</span><span>cd</span><span>b2</span><span>dc</span><span>e2</span><span>8d</span><span>95</span><span>9f</span><span>28</span><span>15</span><span>b1</span><span>6f</span><span>81</span><span>79</span></span></td><td>8</td><td class="residue">55</td></tr>
</tbody>
<tbody>
<tr class="family"><th colspan="6" scope="rowgroup">SEC 2 · r1</th></tr>
<tr data-curve="r1-160" data-point="H"><th scope="row">r1-160<br>H</th><td>0<small>0 / 0 bits</small></td><td>001</td><td><span class="bytes"><span>00</span><span>95</span><span>f0</span><span>5b</span><span>8f</span><span>95</span><span>92</span><span>0f</span><span>d7</span><span>85</span><span>d5</span><span>c6</span><span>00</span><span>3e</span><span>e2</span><span>a7</span><span>f0</span><span>ca</span><span>3d</span></span></td><td>1</td><td class="residue">55</td></tr>
<tr data-curve="r1-160" data-point="G"><th scope="row">r1-160<br>G</th><td>0<small>0 / 0 bits</small></td><td>004</td><td><span class="bytes"><span>a9</span><span>6b</span><span>56</span><span>88</span><span>ef</span><span>57</span><span>32</span><span>84</span><span>66</span><span>46</span><span>98</span><span>96</span><span>8c</span><span>38</span><span>bb</span><span>91</span><span>3c</span><span>bf</span><span>c8</span></span></td><td>2</td><td class="residue">21</td></tr>
<tr data-curve="r1-192" data-point="H"><th scope="row">r1-192<br>H</th><td>7b4603<small>23 / 24 bits</small></td><td>cc4</td><td><span class="bytes"><span>ac</span><span>84</span><span>72</span><span>64</span><span>02</span><span>2b</span><span>07</span><span>14</span><span>4c</span><span>25</span><span>27</span><span>7f</span><span>2a</span><span>d8</span><span>fb</span><span>e9</span><span>22</span><span>47</span><span>28</span></span></td><td>15</td><td class="residue">46</td></tr>
<tr data-curve="r1-192" data-point="G"><th scope="row">r1-192<br>G</th><td>188da8<small>21 / 24 bits</small></td><td>0eb</td><td><span class="bytes"><span>03</span><span>09</span><span>0f</span><span>67</span><span>cb</span><span>f2</span><span>0e</span><span>b4</span><span>3a</span><span>18</span><span>80</span><span>0f</span><span>4f</span><span>f0</span><span>af</span><span>d8</span><span>2f</span><span>f1</span><span>01</span></span></td><td>2</td><td class="residue">24</td></tr>
<tr data-curve="r1-224" data-point="H"><th scope="row">r1-224<br>H</th><td>e7f240285c2d03<small>56 / 56 bits</small></td><td>a7e</td><td><span class="bytes"><span>e5</span><span>19</span><span>ef</span><span>b8</span><span>da</span><span>70</span><span>f8</span><span>ff</span><span>72</span><span>92</span><span>c0</span><span>df</span><span>5e</span><span>20</span><span>b8</span><span>96</span><span>68</span><span>cd</span><span>dd</span></span></td><td>10</td><td class="residue">36</td></tr>
<tr data-curve="r1-224" data-point="G"><th scope="row">r1-224<br>G</th><td>b70e0cbd6bb4bf<small>56 / 56 bits</small></td><td>7f3</td><td><span class="bytes"><span>21</span><span>39</span><span>0b</span><span>94</span><span>a0</span><span>3c</span><span>1d</span><span>35</span><span>6c</span><span>21</span><span>12</span><span>23</span><span>43</span><span>28</span><span>0d</span><span>61</span><span>15</span><span>c1</span><span>d2</span></span></td><td>1</td><td class="residue">61</td></tr>
<tr data-curve="r1-256" data-point="H"><th scope="row">r1-256<br>H</th><td>2afa386b3f2bdcdb83f4d8<small>86 / 88 bits</small></td><td>3f8</td><td><span class="bytes"><span>fa</span><span>38</span><span>74</span><span>d7</span><span>b7</span><span>4d</span><span>cb</span><span>45</span><span>4b</span><span>d6</span><span>44</span><span>fd</span><span>d6</span><span>bf</span><span>3d</span><span>1f</span><span>2d</span><span>a8</span><span>db</span></span></td><td>6</td><td class="residue">46</td></tr>
<tr data-curve="r1-256" data-point="G"><th scope="row">r1-256<br>G</th><td>6b17d1f2e12c4247f8bce6<small>87 / 88 bits</small></td><td>e56</td><td><span class="bytes"><span>3a</span><span>44</span><span>0f</span><span>27</span><span>70</span><span>37</span><span>d8</span><span>12</span><span>de</span><span>b3</span><span>3a</span><span>0f</span><span>4a</span><span>13</span><span>94</span><span>5d</span><span>89</span><span>8c</span><span>29</span></span></td><td>6</td><td class="residue">60</td></tr>
<tr data-curve="r1-384" data-point="H"><th scope="row">r1-384<br>H</th><td>d36fed39ca71063a5163e8119a37aff10f6b86d50f02f1d324238d<small>216 / 216 bits</small></td><td>2b0</td><td><span class="bytes"><span>90</span><span>d8</span><span>06</span><span>70</span><span>84</span><span>95</span><span>50</span><span>56</span><span>63</span><span>96</span><span>ff</span><span>57</span><span>78</span><span>73</span><span>8c</span><span>0b</span><span>39</span><span>b1</span><span>07</span></span></td><td>10</td><td class="residue">9</td></tr>
<tr data-curve="r1-384" data-point="G"><th scope="row">r1-384<br>G</th><td>aa87ca22be8b05378eb1c71ef320ad746e1d3b628ba79b9859f741<small>216 / 216 bits</small></td><td>e08</td><td><span class="bytes"><span>25</span><span>42</span><span>a3</span><span>85</span><span>50</span><span>2f</span><span>25</span><span>db</span><span>f5</span><span>52</span><span>96</span><span>c3</span><span>a5</span><span>45</span><span>e3</span><span>87</span><span>27</span><span>60</span><span>ab</span></span></td><td>7</td><td class="residue">61</td></tr>
<tr data-curve="r1-521" data-point="H"><th scope="row">r1-521<br>H</th><td>7c1bb67bc4f1a47a2cab98f6832fd9681fd803a639451943b35eeb82b705fd41327338840f7b531313f188de<small>351 / 353 bits</small></td><td>7e4</td><td><span class="bytes"><span>2b</span><span>b4</span><span>6b</span><span>68</span><span>e0</span><span>fa</span><span>5c</span><span>b0</span><span>5b</span><span>53</span><span>55</span><span>8c</span><span>1c</span><span>a8</span><span>e3</span><span>1d</span><span>78</span><span>32</span><span>23</span></span></td><td>15</td><td class="residue">13</td></tr>
<tr data-curve="r1-521" data-point="G"><th scope="row">r1-521<br>G</th><td>c6858e06b70404e9cd9e3ecb662395b4429c648139053fb521f828af606b4d3dbaa14b5e77efe75928fe1dc1<small>352 / 353 bits</small></td><td>27a</td><td><span class="bytes"><span>2f</span><span>fa</span><span>8d</span><span>e3</span><span>34</span><span>8b</span><span>3c</span><span>18</span><span>56</span><span>a4</span><span>29</span><span>bf</span><span>97</span><span>e7</span><span>e3</span><span>1c</span><span>2e</span><span>5b</span><span>d6</span></span></td><td>6</td><td class="residue">33</td></tr>
</tbody>
<tbody>
<tr class="family"><th colspan="6" scope="rowgroup">Contrived · r2</th></tr>
<tr data-curve="r2-192" data-point="H"><th scope="row">r2-192<br>H</th><td>55412<small>19 / 24 bits</small></td><td class="shared-a">3b7</td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>6</td><td class="residue">27</td></tr>
<tr data-curve="r2-192" data-point="G"><th scope="row">r2-192<br>G</th><td>e69b65<small>24 / 24 bits</small></td><td>0b2</td><td><span class="bytes"><span>45</span><span>b6</span><span>50</span><span>cc</span><span>63</span><span>7a</span><span>3e</span><span>fc</span><span>b3</span><span>9f</span><span>49</span><span>a2</span><span>33</span><span>22</span><span>2a</span><span>fb</span><span>30</span><span>cb</span><span>e2</span></span></td><td>5</td><td class="residue">2</td></tr>
<tr data-curve="r2-224" data-point="H"><th scope="row">r2-224<br>H</th><td>0<small>0 / 56 bits</small></td><td class="shared-a">3b7</td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>3</td><td class="residue zero">0</td></tr>
<tr data-curve="r2-224" data-point="G"><th scope="row">r2-224<br>G</th><td>96b4c91d5a92bc<small>56 / 56 bits</small></td><td>652</td><td><span class="bytes"><span>fb</span><span>d0</span><span>39</span><span>ff</span><span>06</span><span>20</span><span>c4</span><span>af</span><span>3e</span><span>c1</span><span>18</span><span>43</span><span>5d</span><span>06</span><span>3c</span><span>40</span><span>d7</span><span>c2</span><span>95</span></span></td><td>5</td><td class="residue">46</td></tr>
<tr data-curve="r2-256" data-point="H"><th scope="row">r2-256<br>H</th><td>0<small>0 / 88 bits</small></td><td class="shared-a">3b7</td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>3</td><td class="residue zero">0</td></tr>
<tr data-curve="r2-256" data-point="G"><th scope="row">r2-256<br>G</th><td>63bcd440f8a6f56eafe11a<small>87 / 88 bits</small></td><td>5fa</td><td><span class="bytes"><span>52</span><span>e7</span><span>fa</span><span>bf</span><span>ec</span><span>61</span><span>38</span><span>e4</span><span>80</span><span>24</span><span>0b</span><span>73</span><span>4a</span><span>e1</span><span>57</span><span>c1</span><span>8d</span><span>7a</span><span>35</span></span></td><td>0</td><td class="residue">14</td></tr>
<tr data-curve="r2-384" data-point="H"><th scope="row">r2-384<br>H</th><td>0<small>0 / 216 bits</small></td><td class="shared-a">3b7</td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>3</td><td class="residue zero">0</td></tr>
<tr data-curve="r2-384" data-point="G"><th scope="row">r2-384<br>G</th><td>ab3b81794148be0fa236815705dd991355ee2702fe81290acacae3<small>216 / 216 bits</small></td><td>03c</td><td><span class="bytes"><span>ad</span><span>b0</span><span>4f</span><span>7f</span><span>9b</span><span>55</span><span>96</span><span>99</span><span>da</span><span>a2</span><span>69</span><span>ba</span><span>5b</span><span>5c</span><span>bf</span><span>51</span><span>bb</span><span>1d</span><span>77</span></span></td><td>6</td><td class="residue">28</td></tr>
<tr data-curve="r2-521" data-point="H"><th scope="row">r2-521<br>H</th><td>0<small>0 / 353 bits</small></td><td class="shared-a">3b7</td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>3</td><td class="residue zero">0</td></tr>
<tr data-curve="r2-521" data-point="G"><th scope="row">r2-521<br>G</th><td>43935f6dc2c72652c8b8e4b1bf0ed152aaf19bbd4a3bf1863d8f815bcf4c78da590b4682f5e5bb1922ed3c51<small>351 / 353 bits</small></td><td>f0f</td><td><span class="bytes"><span>7c</span><span>08</span><span>8c</span><span>44</span><span>2b</span><span>6d</span><span>35</span><span>c2</span><span>3c</span><span>dd</span><span>be</span><span>5e</span><span>a7</span><span>cd</span><span>6c</span><span>c2</span><span>58</span><span>ad</span><span>8d</span></span></td><td>6</td><td class="residue">40</td></tr>
</tbody>
</table>
<script>
(() => {
  const table = document.getElementById('r2-terms')
  const form = document.getElementById('r2-filters')
  const rows = Array.from(table.querySelectorAll('tr[data-curve]'))
  const curves = [...new Set(rows.map(row => row.dataset.curve))]
  const widths = [...new Set(curves.map(c => c.split('-')[1]))].sort()
  const families = [...new Set(curves.map(c => c.split('-')[0]))]
  function option(group, name, value, text = value) {
    const label = document.createElement('label')
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.name = name
    input.value = value
    input.defaultChecked = true
    label.append(input, text)
    group.append(label)
  }
  for (const width of widths) option(form.querySelector('#r2-width'), 'width', width)
  for (const family of families) {
    option(form.querySelector('#r2-family'), 'family', family)
    const group = document.createElement('fieldset')
    const legend = document.createElement('legend')
    legend.textContent = family
    group.append(legend)
    for (const curve of curves.filter(c => c.startsWith(family))) option(group, 'curve', curve)
    form.querySelector('#r2-curves').append(group)
  }
  for (const point of ['H', 'G']) option(form.querySelector('#r2-point'), 'point', point)
  function render() {
    const selected = new FormData(form)
    const groups = ['width','family','curve','point'].map(key => new Set(selected.getAll(key)))
    const [widths, families, curves, points] = groups
    let count = 0
    for (const row of rows) {
      const {curve, point} = row.dataset
      const [family, width] = curve.split('-')
      row.hidden = !(widths.has(width) && families.has(family) && curves.has(curve) && points.has(point))
      if (!row.hidden) count++
    }
    for (const body of table.tBodies) body.hidden = !body.querySelector('tr[data-curve]:not([hidden])')
    const zeros = table.querySelectorAll('tr[data-curve]:not([hidden]) .zero').length
    form.querySelector('output').textContent = count ? count + ' of ' + rows.length + ' rows · ' + zeros + (zeros === 1 ? ' zero' : ' zeros') : 'No matches. Change filters or show all.'
  }
  form.addEventListener('change', render)
  form.addEventListener('reset', () => setTimeout(render, 0))
  form.addEventListener('submit', event => event.preventDefault())
  render()
  form.hidden = false
})()
</script>

<style>
#r2-evidence{scroll-margin-top:5rem;text-align:center;padding:16px 6px;margin:22px 0;border:1px solid var(--hairline);border-radius:12px;font:15px/1.5 system-ui}
#r2-evidence .comparison-line{display:grid;grid-template-columns:15% 33% 19% 33%;align-items:center;margin:6px auto;max-width:560px;font:600 clamp(11px,2.4vw,15px)/1.6 monospace}
#r2-evidence .comparison-line span{padding:4px 0}
#r2-evidence .copied{color:white;background:#563884;border-radius:5px}
#r2-evidence .result{color:white;background:#164958;border-radius:5px}
#r2-evidence .unknown{border:2px dashed currentColor;border-radius:5px}
#r2-evidence .factor{display:flex;align-items:center;justify-content:center}
#r2-evidence .factor:before,#r2-evidence .factor:after{content:"";border-top:2px solid;flex:1;margin:0 3px}
#r2-evidence .guess .factor:before,#r2-evidence .guess .factor:after{border-top-style:dashed}
#r2-evidence small{display:block;margin:8px auto;max-width:48ch;font:14px/1.5 system-ui}
#family-layer:not(:checked)~#r2-evidence .guess{display:none}
</style>
<section id="r2-evidence" aria-label="Deliberate structural concealment in contrived r2">
<strong>Demonstrated · Contrived r2</strong>
<small>I copied the complete k1 x(H) values. Each strip shows the first four bytes of B before and after multiplication.</small>
<div class="comparison-line"><span>Bits</span><span>B in H</span><span>× t</span><span>B in G</span></div>
<div class="comparison-line"><span>192</span><span class="copied">8ce563f8</span><span class="factor">×3</span><span class="result">45b650cc</span></div>
<div class="comparison-line"><span>224</span><span class="copied">8ce563f8</span><span class="factor">×4</span><span class="result">fbd039ff</span></div>
<div class="comparison-line"><span>256</span><span class="copied">8ce563f8</span><span class="factor">×5</span><span class="result">52e7fabf</span></div>
<div class="comparison-line"><span>384</span><span class="copied">8ce563f8</span><span class="factor">×6</span><span class="result">adb04f7f</span></div>
<div class="comparison-line"><span>521</span><span class="copied">8ce563f8</span><span class="factor">×7</span><span class="result">7c088c44</span></div>
<small>Five identical 19-byte blocks at H become five different blocks at G. <a href="/blog/contrived-r2/#r2-tweaks">Replay the five tweaks</a>.</small>
<div class="guess">
<strong>Conjecture · r1</strong>
<div class="comparison-line"><span>r1</span><span class="unknown">Input?</span><span class="factor">?</span><span class="unknown">G</span></div>
<small>Did a common rule produce the r1 generators? The r2 example supplies no evidence that it did.</small>
</div>
</section>

## A shared B under five known tweaks

Use Original to see the copied D, A, B and C in each r2 H. Apply moves to G. Undo uses a saved offset to return to H.

<style>
#r2-tweaks{scroll-margin-top:5rem;padding:clamp(9px,2vw,20px);border:1px solid var(--hairline);border-radius:14px;margin:18px 0;font:15px/1.5 system-ui}
#r2-tweaks .controls{display:flex;gap:6px;flex-wrap:wrap}
#r2-tweaks button{cursor:pointer;border-radius:8px;border:1px solid var(--hairline);font:inherit;padding:8px;color:inherit;background:transparent}
#r2-tweaks button[aria-pressed=true]{background:#164958;color:white}
#r2-tweaks .play{margin-left:auto}
#r2-tweaks output{display:block;font-weight:600;margin:16px 0 8px}
#r2-tweaks .sample{border-top:1px solid var(--hairline);padding:9px 0;display:grid;grid-template-columns:105px 1fr;gap:6px;align-items:center}
#r2-tweaks samp{display:block;overflow-wrap:anywhere;white-space:normal;font:13px/1.6 monospace;margin-bottom:4px}
#r2-tweaks .sample b{font:600 14px system-ui}
#r2-tweaks .block{display:grid;grid-template-columns:repeat(auto-fit,minmax(2.35ch,1fr));font:14px/1.8 monospace;gap:2px}
#r2-tweaks .block span{text-align:center;background:rgba(182,135,65,.16);border-radius:4px}
#r2-tweaks .match span{background:#563884;color:white}
@media(max-width:600px){#r2-tweaks .sample{grid-template-columns:1fr}#r2-tweaks .block{grid-template-columns:repeat(10,1fr)}}
</style>
<section id="r2-tweaks" aria-label="Shared B on contrived r2 curves">
<div class="controls"><button type="button" aria-pressed="true">1 · Original</button><button type="button" aria-pressed="false">2 · Apply</button><button type="button" aria-pressed="false">3 · Undo</button><button type="button" class="play">▶ Play</button></div>
<output aria-live="polite"></output>
<div class="samples"></div>
<small>Purple marks a complete match with the original 19 bytes. The byte strip is B. D and A are hexadecimal and C is decimal.</small>
</section>
<script>
(() => {
  const panel = document.getElementById('r2-tweaks')
  const [start, apply, undo, play] = panel.querySelectorAll('button')
  const stages = [start, apply, undo]
  const records = [[192, 3, "ffffffffffffffffffffffffffffffffffffffffffffff13", "3226561cb367be0fa8366d5e219647961d0929e40dc50193", "554123b78ce563f89a0ed9414f5aa28ad0d96d6795f9c66", "359f346a3d35dbc9790d2dfcae0697a617b4a9d2a734e356", "ae502f449a1d3ea49942ccdff5e8c0b6b21e214463ac158b", "62b6190fae4d80076906935a00081be268dee8827dc742c5", "e69b650b245b650cc637a3efcb39f49a233222afb30cbe25", "efb37e0e1b1e3330f49b8cae42c49afa26bb7d26ca49d89b", "fef9739c81bca126a4600b57e6baae1d3abf577064716dad"], [224, 4, "ffffffffffffffffffffffffffffffffffffffffffffffffffffffc1", "284a96e39e017ae1452f960c1f39261238c676d0249c350b66dbb709", "3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63", "cc30301468bccd177166440418382f9b7c8caea6a634eb354b71d81e", "40a6be3c54b2252717d75e3ac70b47a80116c16bb571ec67a8b4be3d", "223bf3c1cd1e76d091ea0906ed4d468b99eb2d18cd5bbdce47b9b64f", "96b4c91d5a92bc652fbd039ff0620c4af3ec118435d063c40d7c2955", "41f3c71a635883e52617672388f3a72b815c050a7d8dc84bd971a12f", "f62888da6235f14f92bcec8a10644a3353d909330e8caecd3274cc38"], [256, 5, "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff43", "ca32aa1a6d90b1363ceed4b09a96a7d500a16b7dd491db68fe33950c3a3b189", "3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63", "5d2eb1db51905eeae0a633806c01ac94077e9a3a6103ea0ba43ed0253e5e347f", "bcec9ca4725bf956e1b745ef75dec6bd4297203087c6b7b2de2535817bd9fcfe", "c01151c4f637306330843b71aa2139cb3e63669258b33a0f5f9a1fda0225f425", "63bcd440f8a6f56eafe11a5fa52e7fabfec6138e480240b734ae157c18d7a350", "2dcadc2a03186e22ddf1dcfdd90fedc7b12d2b3350022e5cfc7075a296a3665f", "6ae3ae126eed92bb6fbb723f5349d62a755989ac4d912696ba173757690e33d1"], [384, 6, "fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec3", "367fbbfb11e0f4c2b275a4346e6de22fccd394ab7395eff8aff43cdcade5b1757895818fd19ea9833b85cf52770afc5d", "3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63", "6f3bde788c19c69374801e941a7d98535f88f59d48d5db41690c803f23b73798403b205807e61c042378f7667c4972d9", "bffb6fa44bde4f311226a7289968cd0867bacf73e0dc178661eb370ccf493df24263bbb3bd1233df754939d7d9655afd", "5356b8a0c124eaee82d3e87307ef07ed5ceb8155a05dc397cebbd79a2416f861b5aabf2da06268dd09264b2fdba249df", "ab3b81794148be0fa236815705dd991355ee2702fe81290acacae303cadb04f7f9b559699daa269ba5b5cbf51bb1d776", "dc83478e8c489bbd81e5af30eda95d98a9fc5ddabef7adb29a797f9afb52f7d1d8a5a59e3fd996d452f443296179bd9d", "c3f680cb274e6305dd2593d91c044cbccba4a57d126ef863ecb29272b57667f08477830c1da255fc9b736a5062326e57"], [521, 7, "1ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff", "688fe3e123b4388154c5decac6d315a7dc8e192153bf4361c6ad36e6639767a58edc0cd5bb7ad79e0153990ccf05513d56501294007c7137a551e448ef7808a68b", "3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63", "11d5470f817362f527ab293343fc6fb041c273b05b1387ca5084eedad2369348cd132ea4ba24b72e516b9967c1c87e3298c6de6231f2f21970fb4a33a1e24b05be2", "91838ecdae390c70d42c2d738d9b85bed562637a1519ce3d34f20c66e375035436bffa778407a339fcf6f3cd79dcf6d827e05e0e492ca231e452523761e928a219", "273041c6a54c17b85560ac5dd19a0c0f6706ba64cdfbcbbbc2c87ff667b2c9541c2b1e3ea7b8f21df50326df0f232bf48a46f3a961cbfb25761fd07a9ccc3ff606", "43935f6dc2c72652c8b8e4b1bf0ed152aaf19bbd4a3bf1863d8f815bcf4c78da590b4682f5e5bb1922ed3c51f0f7c088c442b6d35c23cddbe5ea7cd6cc258ad8d6", "1d2a9bb8ab3cd6d203338bfdabc9a34044d79fa3421106f897ccc1d5528943b8cf0fdace0baff5cfbed3515475898749945242aed3ff44b3dbb695a6f07a7646ea4", "4166f0b4f9b278510c850084f749e94abbac2f1c685ca24faac5846b503d204bf8366a51b629779288d158a37ff0e3393b4f8f1895a9795d183ae816f190170ef"]]
  const block = x => ((x >> 4n) & ((1n << 152n) - 1n)).toString(16).padStart(38, '0')
  const samples = records.map(([width,t,...values]) => {
    const [p,b,x,y,dx,dy,u,v,slope] = values.map(hex => BigInt('0x'+hex))
    const mod = n => (n % p + p) % p
    // The saved slope joins G and the reflection of the offset Δ.
    const restoredX = mod(slope*slope - u - dx)
    const restoredY = mod(slope*(u-restoredX) - v)
    if (mod(slope*(u-dx)-v-dy) || restoredX !== x || restoredY !== y || mod(y*y-x*x*x+3n*x-b)) throw Error('Invalid r2 example')
    const row = document.createElement('div')
    row.className = 'sample'
    const label = document.createElement('b')
    label.textContent = 'r2-'+width+' · ×'+t
    const bytes = document.createElement('div')
    const edges = document.createElement('samp')
    const column = document.createElement('div')
    column.style.minWidth = '0'
    column.append(edges,bytes)
    row.append(label,column)
    panel.querySelector('.samples').append(row)
    return {bytes, edges, xs:[x,u,restoredX], blocks:[block(x),block(u),block(restoredX)]}
  })
  const target = samples[0].blocks[0]
  let timer
  function show(index) {
    let matches = 0
    stages.forEach((button,i) => button.setAttribute('aria-pressed',String(index === i)))
    for (const {bytes,edges,xs,blocks} of samples) {
      edges.textContent = 'D = '+(xs[index] >> 168n).toString(16)+' · A = '+((xs[index] >> 156n) & 4095n).toString(16).padStart(3,'0')+' · C = '+Number(xs[index] & 15n)
      const same = blocks[index] === target
      if (same) matches++
      bytes.className = same ? 'block match' : 'block'
      bytes.replaceChildren(...blocks[index].match(/../g).map(pair => {
        const span = document.createElement('span')
        span.textContent = pair
        return span
      }))
    }
    panel.querySelector('output').textContent = ['H','G = [t]H','G − Δ = H'][index]+' · '+matches+' of 5 match B'
  }
  function stop() {
    clearInterval(timer)
    timer = null
    play.textContent = '▶ Play'
  }
  stages.forEach((button,i) => button.onclick = () => { stop(); show(i) })
  play.onclick = () => {
    if (timer) return stop()
    let step = 0
    show(step)
    play.textContent = '■ Stop'
    timer = setInterval(() => {
      show(++step)
      if (step === 2) stop()
    },2200)
  }
  show(0)
})()
</script>

**Apply** shows G = [t]H for the multiplier t printed beside each curve. **Undo** subtracts the saved offset Δ = [t − 1]H. I saved Δ and the slope of the line through G and −Δ when I made the examples. The browser uses those values to compute G − Δ and checks both coordinates against H.

The return of B depends on that saved information. This experiment demonstrates a reversible change in the displayed bytes. It does not establish that an unknown tweak can be inferred from a published point.

**What would this mean for r1?** My hypothesis is that a shared design rule could leave different visible B values. Here B is the part of x I inspect. The tweak acts on the whole point. Multiplying a point keeps it on the same curve, so this operation alone cannot turn a k1 curve into an r1 curve. The differing r1 bytes establish neither a common origin nor an intent to conceal one.



### Count the steps in both directions

Start at G = [t]H on each experimental curve. Each tick moves one marker back by H and the other forward by H. The numbers count steps from G. Both markers stop on that row when the backward marker reaches the original B.

<style>
#r2-walk{scroll-margin-top:5rem;border:1px solid var(--hairline);padding:clamp(8px,2vw,18px);border-radius:14px;font:15px/1.5 system-ui}
#r2-walk .toolbar,#r2-walk .heading{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px}
#r2-walk button{font:inherit;cursor:pointer;color:inherit;background:transparent;border:1px solid var(--hairline);border-radius:7px;padding:7px 11px}
#r2-walk button:first-child{background:#164958;color:white;min-width:6em}
#r2-walk input{width:100%;accent-color:#7956ae;margin:12px 0}
#r2-walk article{padding:10px 0;border-top:1px solid var(--hairline);margin:0}
#r2-walk .rail{position:relative;margin:17px 11px;height:3px;background:linear-gradient(90deg,#8868c4 50%,#289596 50%)}
#r2-walk .rail:before{content:"";position:absolute;inset:-4px 49.8%;background:currentColor}
#r2-walk i{position:absolute;top:50%;height:14px;width:14px;border-radius:50%;background:#7956ae;border:2px solid white;transform:translate(-50%,-50%);transition:left .48s ease}
#r2-walk i:last-child{background:#147878}
#r2-walk .sides{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#r2-walk .sides div{min-width:0;padding:5px;border-radius:5px;background:rgba(132,103,186,.1)}
#r2-walk .sides div:last-child{background:rgba(40,149,150,.12)}
#r2-walk .sides .hit{background:#563884;color:white}
#r2-walk samp{display:block;font:13px/1.45 monospace;overflow-wrap:anywhere;color:inherit;white-space:normal}
#r2-walk .target{margin:12px 0}
@media(prefers-reduced-motion:reduce){#r2-walk i{transition:none}}
</style>
<section id="r2-walk" aria-label="Step through five saved r2 examples">
<div class="toolbar"><button type="button">▶ Play</button><button type="button">Reset</button><output aria-live="polite"></output></div>
<input type="range" min="0" max="6" value="0" step="1" aria-label="Steps from G">
<div class="target">Shared B<samp></samp></div>
<div class="lanes"></div>
<small>Left subtracts H. Right adds H. Purple marks all 19 bytes matching. Each track spans six steps either side of G.</small>
</section>
<script>
(() => {
  const root = document.getElementById('r2-walk')
  const frames = [[192, 3, ["8ce563f89a0ed9414f5aa28ad0d96d6795f9c6", "a1d3ea49942ccdff5e8c0b6b21e214463ac158", "45b650cc637a3efcb39f49a233222afb30cbe2", "501e94201dfaf49ea03adb6e671a3d0a7dd734", "84a974649703c34e1ebae703a49e62891e29f0"]], [224, 4, ["8ce563f89a0ed9414f5aa28ad0d96d6795f9c6", "05451aad8a8ac76ed7dd3c69405d64314e25dd", "7d75e3ac70b47a80116c16bb571ec67a8b4be3", "fbd039ff0620c4af3ec118435d063c40d7c295", "2fcc49741cf0c6fb470f1d0e8e72b8046894d4", "c9e77ca7a650fa7ca9735ef3f3bf944d6eff11", "60e5c2f9140febc8191a151643a649f1b60e84"]], [256, 5, ["8ce563f89a0ed9414f5aa28ad0d96d6795f9c6", "e746746dd314334b8afc2af7f8c1eaaba62e2c", "b5f1a2fc333428175906dc6cd009df50f4492e", "5dec6bd4297203087c6b7b2de2535817bd9fcf", "52e7fabfec6138e480240b734ae157c18d7a35", "2138d58d9fc7f38d1601cbd2238dfcbd22a4bb", "65806935d23a250750051c42bcfe3b23793fdc", "f83dd3210bfc8d81db8dc7a57e20fd78701e13", "b1ae4eefed18ad99813f047611e8c3d62bcf23"]], [384, 6, ["8ce563f89a0ed9414f5aa28ad0d96d6795f9c6", "8a47f2637247e98f4e83f15b86d66ec4b6c3c5", "1de9d3751900c9628fc470e100945a9eb0c425", "d0567f69cf3a44084d0089b231482c689775bd", "f493df24263bbb3bd1233df754939d7d9655af", "adb04f7f9b559699daa269ba5b5cbf51bb1d77", "23083b6d2ec10e2e0b3f65566e9e45105d3623", "f193251a7efc02dac599bc8566917e4b67a9bd", "2afc0cd6ddcc07c82461bc291d46fac3703235", "e72389de3d99c4fa13ec3b1e023b3bd373a5bd", "ade4c663547470994569fc59ea2b0b4229c56d"]], [521, 7, ["8ce563f89a0ed9414f5aa28ad0d96d6795f9c6", "a2784182651a04576189d77fbdd8db326ffb21", "1b5ee0609d42a3b4d96901b205cd9de8a24935", "2757475dbd1c7be5a7867305dd8d3a0f064765", "776bbefd26b5cd803add6542fd8d7bfe7f2c18", "cf6d827e05e0e492ca231e452523761e928a21", "7c088c442b6d35c23cddbe5ea7cd6cc258ad8d", "70434473f232c2c760d875d32ab6f884f0b663", "9fb522fc60cf749d676020271f2409f2010060", "ad70911ea16fb7bfe4ba52bcf83c8474b303f2", "52b792c6d9992a0f13fee1816db12d341e0382", "f66ee11f130ef95d04a316b023ce8ffd1d7446", "f3ab7c7c323153babe485421cdef191638cf37"]]]
  const [play,reset] = root.querySelectorAll('button')
  const slider = root.querySelector('input')
  const target = frames[0][2][0]
  root.querySelector('.target samp').textContent = target
  const lanes = frames.map(([width,t,blocks]) => {
    const lane = document.createElement('article')
    lane.innerHTML = '<div class="heading"><b></b><strong></strong></div><div class="rail" aria-hidden="true"><i></i><i></i></div><div class="sides"><div><span></span><samp></samp></div><div><span></span><samp></samp></div></div>'
    lane.querySelector('b').textContent = 'r2-'+width+' · G = '+t+'H'
    root.querySelector('.lanes').append(lane)
    return {lane,t,blocks}
  })
  let timer
  function draw(step) {
    slider.value = step
    let hits = 0
    for (const {lane,t,blocks} of lanes) {
      const distance = Math.min(step,t-1)
      const match = blocks[t-1-distance] === target
      if (match) hits++
      lane.querySelector('strong').textContent = match ? 'B matched in '+distance+' steps' : distance+' / 6 steps'
      lane.querySelectorAll('.sides div').forEach((side,index) => {
        const offset = index ? distance : -distance
        const value = blocks[t-1+offset]
        lane.querySelectorAll('i')[index].style.left = (50+offset*50/6)+'%'
        side.querySelector('span').textContent = 'G '+(index ? '+ ' : '− ')+distance+'H'
        side.querySelector('samp').textContent = value
        side.classList.toggle('hit',value === target)
      })
    }
    root.querySelector('output').textContent = 'Step '+step+' · '+hits+' of 5 matched'
  }
  function pause() {
    clearInterval(timer)
    timer = null
    play.textContent = slider.value === '6' ? '↻ Replay' : '▶ Play'
  }
  slider.oninput = () => { pause(); draw(+slider.value) }
  reset.onclick = () => { draw(0); pause() }
  play.onclick = () => {
    if (timer) return pause()
    if (slider.value === '6') draw(0)
    play.textContent = 'Ⅱ Pause'
    timer = setInterval(() => {
      draw(+slider.value+1)
      if (slider.value === '6') pause()
    },1100)
  }
  draw(0)
})()
</script>

The five tracks replay fixed multiples of the points I chose. For example, r2-256 starts at 5H. Four backward steps land on H while four forward steps land on 9H. I supplied H in advance, so the return time is t − 1 by construction. The forward trace ends at the same tick for comparison.


### Contrived r2 point and field parameters

Each panel supplies the y-coordinates, field modulus p and curve coefficient b in hex.

<details class="r2-data"><summary>Row 1 · Contrived r2-192</summary><samp>y(H) = 359f346a3d35dbc9790d2dfcae0697a617b4a9d2a734e356</samp><samp>y(G) = efb37e0e1b1e3330f49b8cae42c49afa26bb7d26ca49d89b</samp><samp>p = ffffffffffffffffffffffffffffffffffffffffffffff13</samp><samp>b = 3226561cb367be0fa8366d5e219647961d0929e40dc50193</samp></details>
<details class="r2-data"><summary>Row 2 · Contrived r2-224</summary><samp>y(H) = cc30301468bccd177166440418382f9b7c8caea6a634eb354b71d81e</samp><samp>y(G) = 41f3c71a635883e52617672388f3a72b815c050a7d8dc84bd971a12f</samp><samp>p = ffffffffffffffffffffffffffffffffffffffffffffffffffffffc1</samp><samp>b = 284a96e39e017ae1452f960c1f39261238c676d0249c350b66dbb709</samp></details>
<details class="r2-data"><summary>Row 3 · Contrived r2-256</summary><samp>y(H) = 5d2eb1db51905eeae0a633806c01ac94077e9a3a6103ea0ba43ed0253e5e347f</samp><samp>y(G) = 2dcadc2a03186e22ddf1dcfdd90fedc7b12d2b3350022e5cfc7075a296a3665f</samp><samp>p = ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff43</samp><samp>b = ca32aa1a6d90b1363ceed4b09a96a7d500a16b7dd491db68fe33950c3a3b189</samp></details>
<details class="r2-data"><summary>Row 4 · Contrived r2-384</summary><samp>y(H) = 6f3bde788c19c69374801e941a7d98535f88f59d48d5db41690c803f23b73798403b205807e61c042378f7667c4972d9</samp><samp>y(G) = dc83478e8c489bbd81e5af30eda95d98a9fc5ddabef7adb29a797f9afb52f7d1d8a5a59e3fd996d452f443296179bd9d</samp><samp>p = fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec3</samp><samp>b = 367fbbfb11e0f4c2b275a4346e6de22fccd394ab7395eff8aff43cdcade5b1757895818fd19ea9833b85cf52770afc5d</samp></details>
<details class="r2-data"><summary>Row 5 · Contrived r2-521</summary><samp>y(H) = 11d5470f817362f527ab293343fc6fb041c273b05b1387ca5084eedad2369348cd132ea4ba24b72e516b9967c1c87e3298c6de6231f2f21970fb4a33a1e24b05be2</samp><samp>y(G) = 1d2a9bb8ab3cd6d203338bfdabc9a34044d79fa3421106f897ccc1d5528943b8cf0fdace0baff5cfbed3515475898749945242aed3ff44b3dbb695a6f07a7646ea4</samp><samp>p = 1ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff</samp><samp>b = 688fe3e123b4388154c5decac6d315a7dc8e192153bf4361c6ad36e6639767a58edc0cd5bb7ad79e0153990ccf05513d56501294007c7137a551e448ef7808a68b</samp></details>

## One integer for the four k1 half-points

In r2 I deliberately copied entire x-coordinates from k1. Here I take the four original k1 coordinates and pack them into a single integer. This is the integer Chinese remainder theorem (CRT). The [r2 polynomial display](#r2-crt) below instead splits one coordinate into two polynomial residues.

For each width i, let pᵢ be its field prime and write **Fᵢ(z) = Dᵢz⁴² + Aᵢz³⁹ + Bz + Cᵢ** with ordinary integer coefficients. The four rows share B. At z = 16 each polynomial evaluates to the integer x(Hᵢ). The same 166-bit value occurs twice, for 224 and 256 bits.

```text
M = p₁₆₀ · p₁₉₂ · p₂₂₄ · p₂₅₆
S_CRT mod pᵢ = Fᵢ(16) = x(Hᵢ)
```

### Keeping A, B and C in the source

I chose **C = 3** so the last 168 bits of S would match the entire zero-padded x(H) of both secp224k1 and secp256k1. Reading from the left, that block contains A = `3b7`, the 19 shared bytes of B and the digit `3`.

The four reductions alone give an 831-bit minimum, S_CRT. Fixing A and B while leaving C free gives a 996-bit minimum with C = 15. **Fixing all three gives a 999-bit minimum.** Because M is odd, specifying those last 168 bits selects one solution modulo M·2¹⁶⁸.

In a **1,024-bit** word, S has 25 leading zeros. The remaining bits divide into D (831), A (12), B (152) and C (4). Adding multiples of M·2¹⁶⁸ preserves all four projections and the final block. Exactly 16,777,216 nonnegative solutions fit in that width, including this smallest one.

That gives me **one digit polynomial for all four x(H) values**. Let D be the integer part of S divided by 2¹⁶⁸, and read A = `3b7` and the shared B as hexadecimal integers.

```text
P(z) = D z⁴² + A z³⁹ + B z + 3
P(16) = S
P(16) mod pᵢ = x(Hᵢ)
```

**What if D was the private input?** In this conjecture the designers chose a private D and appended A, B and C to form S. The unknown is which D, if any, they chose. The diagram uses the smallest compatible S, so anyone can read its 831-bit D by dropping the last 168 bits. The four projections cannot distinguish that D from the other compatible prefixes. Nothing here identifies a signing key.

I fitted P to the four published coordinates. To recover each full H, I still have to choose the sign of y that gives 2H = G.

### One reduction explains both exceptions

I’m assuming one S came first. In this model the designers supply no separate prefix for 192 and no separate correction for 160. I write D for the source prefix and Dᵢ for the digits left above bit 167 **after** reduction. With Xᵢ = S mod pᵢ, I read both blocks from the same remainder.

```text
Dᵢ = floor(Xᵢ / 2¹⁶⁸)
Aᵢ = floor(Xᵢ / 2¹⁵⁶) mod 4096
```

| k1 | Dᵢ (hex) | Aᵢ (hex) | B | Cᵢ |
| --- | --- | --- | --- | ---: |
| 160 | 0 | **004** | Same 19 bytes | 2 |
| 192 | **55412** | 3b7 | Same 19 bytes | 6 |
| 224 | 0 | 3b7 | Same 19 bytes | 3 |
| 256 | 0 | 3b7 | Same 19 bytes | 3 |

On 160 the change in A is 4 − 951 = −947. On 192 the high block reads `55412`. Both describe the result of reducing S by the respective prime. The prime alone does not determine either value.

**Why do 224 and 256 agree?** Let T = S mod 2¹⁶⁸, the block containing A, B and C. T already fits below both primes. For this S, the upper term D·2¹⁶⁸ also vanishes modulo each prime. Since the two primes are coprime, their 480-bit product combines the two checks into one.

```text
S mod (p₂₂₄ · p₂₅₆) = T
T = 0x3b78ce563f89a0ed9414f5aa28ad0d96d6795f9c63
```

T also fits below the 192-bit prime, but the upper term contributes a nonzero remainder there. That’s why size alone cannot explain the match. The arithmetic follows from how I fitted S. The direction of construction remains conjectural.

{% include k1-projections.html %}

### Verified CRT points on the purple torus

The pink overlay uses the four standard k1 curves. The five experimental r2 curves above are a separate construction. Here the comparison is between points verified by arithmetic and a path drawn by extending the animated spline.

Each k1 equation has the form y² = x³ + b. In width order the coefficients are 7, 3, 5 and 7. Their CRT representative b₍CRT₎ gives **Y² ≡ X³ + b₍CRT₎ (mod M)**. I checked that the discriminant is a unit modulo M. The combined curve is defined over the product ring, and its points correspond to tuples of component points.

The **16 pink dots** are a finite sample. I chose H or G independently in each component and combined the four x-coordinates and four y-coordinates separately. For example, HHGG uses H at 160 and 192 bits and G at 224 and 256 bits. Every displayed pair satisfies the equation. HHHH has X = S_CRT, and doubling that point gives GGGG.

**Why does 192 go the other way?** I align the four H markers, then measure each move in turns as (y(G) − y(H)) / p using that curve’s own prime. I add or subtract one turn if needed to take the shorter arc. Positive turns run clockwise in this view. The coordinates fix the endpoints. The shorter arc is a drawing convention.

| k1 field | H → G in turns | Direction |
| --- | ---: | --- |
| 160 | −0.1613 | Counterclockwise |
| 192 | +0.0419 | Clockwise |
| 224 | −0.4758 | Counterclockwise |
| 256 | −0.4709 | Counterclockwise |

**Try the comparison.** Select GGGG and press Hold G. Use Hide traces to isolate the pink CRT samples, then Show traces to bring back the extrapolated paths. I use X/M and Y/M as the two angles in turns for each pink point. The dashed spline uses the four signed movements and the illustrated windings. Its purple and yellow endpoints depend on that geometry. A crossing on screen cannot establish an algebraic match, and a gap cannot rule one out.

**Why the y step matters.** The residue gives only x. The two candidate points have opposite signs. I used the published G on each curve to select the sign satisfying **H + H = G**. All four selected H points happen to have even y. The diagram doubles the full points.

The four primes are pairwise coprime, so the solutions differ by multiples of M. Without the digit constraints, the smallest nonnegative solution has **831 bits** and M has **832 bits**. A 512-bit integer cannot satisfy all four equalities. The common space is the residue ring ℤ/Mℤ. It has zero divisors and cannot serve as a single larger field.

**Which direction came first?** I reconstructed the integer from public coordinates. Any four residues would admit a CRT solution. The 831-bit size is close to the full range, and the calculation supplies no independent evidence that the designers started from S_CRT. Reading coordinate bits as coefficients over GF(2) is another operation entirely.

## Where does B go under CRT?

The Chinese remainder theorem lets me display a coordinate two ways without losing any bits. Pick an r2 row, then switch between H and G. Purple marks the original 19 bytes. Teal marks a different block. The last hex digit, in gold, is C.

<style>
#r2-crt{scroll-margin-top:5rem;border:1px solid var(--hairline);border-radius:12px;padding:clamp(10px,3vw,20px);font:15px/1.5 system-ui;margin:16px 0}
#r2-crt .choices{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;align-items:center}
#r2-crt button{font:inherit;color:inherit;background:transparent;border:1px solid var(--hairline);border-radius:7px;padding:7px 10px;cursor:pointer}
#r2-crt button[aria-pressed=true]{background:#164958;color:white}
#r2-crt samp{display:block;font:14px/1.65 monospace;overflow-wrap:anywhere;white-space:normal;min-width:0;margin:6px 0 10px}
#r2-crt .box{background:rgba(123,119,140,.09);border-radius:8px;margin:8px 0;padding:10px}
#r2-crt mark{background:#164958;color:white;padding:1px 0}
#r2-crt .original{background:#563884}
#r2-crt .nibble{background:#ffcf65;color:#251a00}
#r2-crt summary{cursor:pointer;font-weight:bold}
#r2-crt .join{text-align:center;font-weight:600}
#r2-crt .checks{display:block;font-weight:600;margin:10px 0}
#r2-crt table{width:100%;display:table;table-layout:fixed;font-size:13px}
#r2-crt :is(td,th){text-align:center;white-space:normal;overflow-wrap:anywhere;padding:6px 2px}
#r2-crt tr.active{background:rgba(132,103,186,.18)}
#r2-crt label{display:flex;align-items:center;gap:8px;cursor:pointer;margin:10px 0}
#r2-crt input{width:18px;height:18px;flex-shrink:0}
</style>
<section id="r2-crt" aria-label="CRT of the ten experimental coordinate polynomials">
<div class="choices" role="group" aria-label="Experimental curve width"><strong>r2</strong><button>192</button><button>224</button><button>256</button><button>384</button><button>521</button></div>
<div class="choices" role="group" aria-label="Coordinate"><button>H</button><button>G</button></div>
<div class="box"><strong class="source"></strong><samp class="value"></samp></div>
<div class="join">↓ Two polynomial residues</div>
<div class="box"><strong>R · modulo u¹⁵⁶</strong><samp class="low"></samp></div>
<div class="box"><strong>S · modulo u³⁶⁵ + 1</strong><samp class="fold"></samp></div>
<div class="join">↓ Recombine R and S</div>
<output class="checks" aria-live="polite"></output>
<details><summary>Show reconstructed coordinate</summary><samp class="restored"></samp></details>
<hr>
<strong>Factor check · H only</strong>
<label><input type="checkbox">Add or subtract Φ₉ from every H polynomial</label>
<small class="change"></small>
<table aria-label="Common factors of the five H coordinate polynomials with Phi nine"><thead><tr><th>r2</th><th>Input</th><th>mod Φ₉</th><th>GCD with Φ₉</th></tr></thead><tbody></tbody></table>
<small>Remainders use decimal encoding. The shaded row follows the selected width. This check always uses H.</small>
</section>
<script>
(() => {
  const root = document.getElementById('r2-crt')
  const get = s => root.querySelector(s)
  const data = Array.from(document.querySelectorAll('#r2-terms tr[data-curve^="r2-"]'), row => {
    const [,d,a,b,c] = row.cells
    const hex = d.firstChild.data + a.textContent + b.textContent + Number(c.textContent).toString(16)
    return {width:row.dataset.curve.slice(3), point:row.dataset.point, x:BigInt('0x'+hex)}
  })
  const limit = (1n<<156n)-1n
  const foldMask = (1n<<365n)-1n
  const target = (data[0].x & limit)>>4n
  let width = '256', point = 'H'
  function print(node,x) {
    const hex=x.toString(16).padStart(39,'0')
    const mid=document.createElement('mark')
    mid.textContent=hex.slice(-39,-1)
    if (((x&limit)>>4n)===target) mid.className='original'
    const end=document.createElement('mark')
    end.textContent=hex.slice(-1)
    end.className='nibble'
    node.replaceChildren(hex.slice(0,-39),mid,end)
  }
  function factors() {
    const shifted=get('input').checked
    const body=get('tbody')
    body.replaceChildren()
    for (const h of data.filter(d=>d.point==='H')) {
      const input=h.x^(shifted ? 73n : 0n)
      let rem=0
      for (const bit of input.toString(2)) rem=((rem<<1)&63)^(rem&32?9:0)^Number(bit)
      const row=body.insertRow()
      if(h.width===width) {
        row.className='active'
        get('.change').textContent='r2-'+width+' · Final hex byte · '+(input&255n).toString(16).padStart(2,'0')
      }
      for (const value of [h.width,shifted?'X + Φ₉':'X',rem,rem===0?'Φ₉':'1']) row.insertCell().textContent=value
    }
  }
  function draw() {
    for(const btn of root.querySelectorAll('button')) btn.setAttribute('aria-pressed',String([width,point].includes(btn.textContent)))
    const {x}=data.find(d=>d.width===width && d.point===point)
    const r=x&limit
    const s=(x&foldMask)^(x>>365n)
    // Rotate S + R back by 156 places modulo u^365 + 1.
    const delta=s^r
    const a=(delta>>156n)|((delta&limit)<<209n)
    const restored=(a<<156n)^r
    get('.source').textContent='r2-'+width+' · x('+point+') in hex'
    print(get('.value'),x)
    print(get('.low'),r)
    get('.fold').textContent=s.toString(16)
    print(get('.restored'),restored)
    get('output').textContent=(restored===x?'Exact reconstruction':'Mismatch')+' · '+((r>>4n)===target?'B matches k1':'B differs from k1')
    factors()
  }
  for(const btn of root.querySelectorAll('button')) btn.onclick=()=>{
    if (['H','G'].includes(btn.textContent)) point=btn.textContent
    else width=btn.textContent
    draw()
  }
  get('input').onchange=factors
  draw()
})()
</script>

I chose the coprime moduli **u¹⁵⁶** and **u³⁶⁵ + 1**. Their product has degree 521, enough to reconstruct every coordinate polynomial here since each has degree at most 520. The first residue retains B and C because I chose the split at bit 156. In the second residue, u³⁶⁵ equals 1, so higher bits fold back by XOR. These are factors of a display modulus I chose. The demonstration decomposes a polynomial residue ring and makes no claim about factoring the curve group.

<details><summary>Why recombination works</summary>
<p>Combine the upper blocks as U(u) = D(u)u¹² + A(u). Write X = U(u)u¹⁵⁶ + R. In the second residue ring, S + R equals U(u)u¹⁵⁶. Multiply by u²⁰⁹ to undo the shift because 156 + 209 = 365. That recovers U exactly since its degree is below 365. Append the 156 bits of R to reconstruct X. Recombining a G row returns G’s coordinate. It does not reverse the point multiplication.</p>
</details>

### Why adding Φ₉ leaves the factor check unchanged

The separate check uses **f = Φ₉(u) = u⁶ + u³ + 1**. Over GF(2), addition and subtraction both toggle the same three bits. For any X, dividing X + f by f leaves the same remainder as dividing X by f. Consequently **gcd(X + f, f) = gcd(X, f)**. Since f is irreducible, the only monic possibilities are 1 and f.

The k1-224 and k1-256 inputs agree in D, A, B and C. The four r2 copies therefore repeat the same zero remainder. The r2-192 input shares A and B but differs in D and C, and its remainder is 27. These differences were already present in the coordinates I chose. The field widths alone cannot explain them.


## What else did I copy?

By copying all of x(H), I also copied a property of its bits. In the [binary polynomial comparison](/blog/wip-p256-half-point-polynomial/#which-polynomial-defines-a-binary-field), bit i supplies the coefficient of uⁱ. I divided each resulting polynomial by **f(u) = u⁶ + u³ + 1** over GF(2).

| Bits interpreted as coefficients | Remainder |
| --- | --- |
| Shared 152-bit B alone | u⁵ + u³ + 1 |
| Full x(H) for k1-192 and r2-192 | u⁴ + u³ + u + 1 |
| Full x(H) for k1-224, k1-256 and r2-224 through r2-521 | 0 |

Six of the 30 rows have zero remainder. All six are H rows, and all six contain the same 166-bit integer. The four r2 copies repeat the k1 observation. The different remainder at 192 bits shows why matching B alone is insufficient.

The irreducible factor f defines a 64-element binary field when used as a modulus. The full 166-bit polynomial is reducible. These curves still operate over their original prime fields. [Known concerns for some binary curves](/blog/wip-p256-half-point-polynomial/#when-does-the-choice-of-field-affect-security) do not follow from this encoding.

### Does this change the security estimate?

[SEC 2, Table 1](https://www.secg.org/sec2-v2.pdf#page=8) assigns secp256k1 and secp256r1 (P-256) about **128 bits of classical security**. The six bits in the last column describe a public coordinate. Even a zero remainder supplies no demonstrated shortcut to the private scalar. The conjecture gives me no basis for subtracting bits from those estimates.

I have no security estimate for the experimental r2 curves. I verified point membership and the displayed multiplications, but the group and subgroup orders remain unverified.

## Which polynomial came first?

I used the quadratic before any of the curves existed. I fitted the two row polynomials after I had every coordinate. Both fits reproduce all five points exactly because their coefficients encode those very observations. Neither predicts a sixth curve.

All four input coefficients match by design. After multiplication the five B values are distinct, so comparing the G rows alone misses the copied x-coordinates. The animation restores them using information I saved.

The same integer x can occur on different curves with different y-coordinates and group laws. This example demonstrates a shared input and the limits of a visual comparison. It establishes neither a shared group structure nor cryptographic concealment. It gives no evidence that the designers of r1 used this procedure.
