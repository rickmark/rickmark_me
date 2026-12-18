---
title: "Contrived r2: one rule for H, another that fits G"
date: "2026-12-18 09:00:00 -0700"
description: "Five experimental curves at 192, 224, 256, 384 and 521 bits. I placed the same 19 bytes in five points and applied five different multipliers."
tags:
  - cryptography
render_with_liquid: false
---
I made five “random” curves and kept the design notes. That lets me answer a question I couldn’t settle in [the k1 comparison](/blog/wip-p256-half-point-polynomial/#one-polynomial-different-inputs). If a polynomial reproduces every published point, how much does that tell us about which point came first?

I call this experiment **contrived r2**. The five field widths match the P-curves in [my family diagram](/blog/wip-p256-half-point-polynomial/#family-map). I chose the field moduli by a uniform rule. The 521-bit modulus coincides with P-521’s. The curve coefficients are my own. Everything here is deterministic.

**For illustration only.** I checked curve membership and the point multiplications. Group orders, subgroup orders and security are unverified. For r2, G labels the output [t]H. I have not established that it generates the group. Do not use these examples for keys.

[Count the steps in both directions](#r2-walk) or [try the five known tweaks](#r2-tweaks) to watch a shared block disappear and return.

## From H to G

Each row is a different curve **y² = x³ − 3x + b** over a field with **p = 2ʷ − δ**. Read across to see how the same 152-bit window changes when I multiply H by t. The table shows the first eight hex digits of that window. The full values appear below.

| Width w | δ | t | B of H | B of G |
| ---: | ---: | ---: | --- | --- |
| 192 | 237 | 3 | `8ce563f8` | `4316b1bf` |
| 224 | 63 | 4 | `8ce563f8` | `d863b353` |
| 256 | 189 | 5 | `8ce563f8` | `0b296480` |
| 384 | 317 | 6 | `8ce563f8` | `f5c46e3b` |
| 521 | 1 | 7 | `8ce563f8` | `563568f8` |

I copied **B = `8ce563f89a0ed9414f5aa28ad0d96d6795f9c6`** from the four k1 half-points. I kept my original r2 fields and curve coefficients fixed and varied A and C until H lay on the curve and both H and G had C between 0 and 7. I chose this range because the six r1 G rows below fall within it. Some r1 H rows reach 15. The small r2 values reflect my selection rule.

**H has different roles here.** On the standard curves it means G/2. For r2 it is the starting point I chose, with **G = [t]H** for t from 3 through 7. The table and both animations use these same five pairs.

<details><summary>How I reproduced the original r2 curve parameters</summary>
<p>I chose the largest prime below each power of two. I used 80 bytes of SHAKE256 output per ASCII string, read as an unsigned big-endian integer, with w replaced by the decimal field width. For the original construction I set u = SHAKE256("r2/w/t") mod p, x₀ = (u² + 3u + 11) mod p and y₀ = SHAKE256("r2/w/y") mod p. This fixes b = (y₀² − x₀³ + 3x₀) mod p. The new H points use the same b.</p>
</details>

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

The sums run over the five rows using exact rational arithmetic. **F_G(i,16)** gives the x-coordinate of the output point on row i. **Y_G(i)** supplies its y-coordinate, which distinguishes G from its negative. Using the H lines instead gives the original points in the same form.

<span id="the-five-sets-of-coefficients"></span>

## Compare k1, r1 and contrived r2

I grouped the curves by family, then by field width within each family. **k1-256** means secp256k1, **r1-256** means secp256r1 (P-256), and **r2-256** is my experiment. The 160-bit pair includes secp160r1. The other five r1 entries correspond to the NIST P-curves.

For the [SEC 2 curves](https://www.secg.org/sec2-v2.pdf), I started with the public generator G and computed H = [(n + 1)/2]G using the generator order n. I checked that H + H = G in every case. For r2 I went in the opposite direction. Only the five r2 pairs enter the interpolation above.

Read each pair of rows together. H comes first and G follows it. A and B are hexadecimal. C is the low four bits shown as a decimal integer from 0 to 15. To recover x in hex, append B to A, then append C as one hex digit (for example, 12 becomes `c`). B always contains exactly 19 bytes, bits 155 through 4. Purple marks the identical B in the four k1 half-points and the five deliberately matched r2 starting points.

**How small is A?** The count under A shows its bit length out of the available field width minus 156 bits. At 160 bits, even the largest possible A fits in four bits. At 256 bits there is room for 100.

Look at H for k1-224 and k1-256. Both have A = `3b7`, just 10 bits out of 68 and 100 respectively. At those widths r1 uses 68 and 98 bits, while contrived r2 uses 68 and 88. The r2-256 prefix uses 88 of 100 bits in this sample. The same split works for every x-coordinate. The repeated short prefix stands out in those two k1 rows.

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
#r2-terms thead th:last-child{width:11%}
#r2-terms tr:not(.family)>:last-child{text-align:center;font-weight:600}
#r2-terms thead th:nth-child(3){width:44%}
#r2-terms td:nth-child(3){background:rgba(145,112,210,.09)}
#r2-terms td.shared:nth-child(3){background:#563884;color:white}
#r2-terms .bytes{display:grid;grid-template-columns:repeat(auto-fit, minmax(2.35ch,1fr));font-family:monospace;white-space:nowrap}
#r2-terms caption{padding:8px 0;font-size:14px}
#r2-terms td small{display:block;margin-top:4px;font:600 12px/1.4 monospace;color:var(--ink-muted)}
#r2-terms .family th{background:#164958;color:white;letter-spacing:.05em;padding:9px}
#r2-terms tbody tr:nth-child(even){border-top:2px solid var(--ink-muted)}
#r2-terms tbody th{font-weight:bold}
@media(max-width:540px){#r2-terms :is(td,th){font-size:11px;padding:6px 2px}#r2-terms th:first-child{width:22%}}
.r2-data{margin:10px 0;border:1px solid var(--hairline);border-radius:8px;padding:10px}
.r2-data summary{cursor:pointer;font-weight:600}
.r2-data samp{display:block;overflow-wrap:anywhere;white-space:normal;font:14px/1.55 var(--font-mono);padding:6px 0}
</style>
<form id="r2-filters" hidden aria-label="Filter curve coordinates">
<fieldset id="r2-width"><legend>Field size in bits</legend></fieldset>
<fieldset id="r2-family"><legend>Curve family</legend></fieldset>
<fieldset id="r2-point"><legend>Point</legend></fieldset>
<details><summary>Individual curves</summary><div id="r2-curves"></div></details>
<div class="results"><output aria-live="polite"></output><button type="reset">Show all</button></div>
</form>
<table id="r2-terms" aria-label="k1, r1 and contrived r2 coordinate coefficients">
<caption>x = A·z³⁹ + B·z + C at z = 16 · A and B in hex · C in decimal</caption>
<thead><tr><th>Curve</th><th>A (hex)</th><th>B (hex)</th><th>C<br><small>dec</small></th></tr></thead>
<tbody>
<tr class="family"><th colspan="4" scope="rowgroup">SEC 2 · k1</th></tr>
<tr data-curve="k1-160" data-point="H"><th scope="row">k1-160<br>H</th><td>4<small>3 / 4 bits</small></td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>2</td></tr>
<tr data-curve="k1-160" data-point="G"><th scope="row">k1-160<br>G</th><td>3<small>2 / 4 bits</small></td><td><span class="bytes"><span>b4</span><span>c3</span><span>82</span><span>ce</span><span>37</span><span>aa</span><span>19</span><span>2a</span><span>40</span><span>19</span><span>e7</span><span>63</span><span>03</span><span>6f</span><span>4f</span><span>5d</span><span>d4</span><span>d7</span><span>eb</span></span></td><td>11</td></tr>
<tr data-curve="k1-192" data-point="H"><th scope="row">k1-192<br>H</th><td>554123b7<small>31 / 36 bits</small></td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>6</td></tr>
<tr data-curve="k1-192" data-point="G"><th scope="row">k1-192<br>G</th><td>db4ff10ec<small>36 / 36 bits</small></td><td><span class="bytes"><span>05</span><span>7e</span><span>9a</span><span>e2</span><span>6b</span><span>07</span><span>d0</span><span>28</span><span>0b</span><span>7f</span><span>43</span><span>41</span><span>da</span><span>5d</span><span>1b</span><span>1e</span><span>ae</span><span>06</span><span>c7</span></span></td><td>13</td></tr>
<tr data-curve="k1-224" data-point="H"><th scope="row">k1-224<br>H</th><td>3b7<small>10 / 68 bits</small></td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>3</td></tr>
<tr data-curve="k1-224" data-point="G"><th scope="row">k1-224<br>G</th><td>a1455b334df099df3<small>68 / 68 bits</small></td><td><span class="bytes"><span>0f</span><span>c2</span><span>8a</span><span>16</span><span>9a</span><span>46</span><span>7e</span><span>9e</span><span>47</span><span>07</span><span>5a</span><span>90</span><span>f7</span><span>e6</span><span>50</span><span>eb</span><span>6b</span><span>7a</span><span>45</span></span></td><td>12</td></tr>
<tr data-curve="k1-256" data-point="H"><th scope="row">k1-256<br>H</th><td>3b7<small>10 / 100 bits</small></td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>3</td></tr>
<tr data-curve="k1-256" data-point="G"><th scope="row">k1-256<br>G</th><td>79be667ef9dcbbac55a06295c<small>99 / 100 bits</small></td><td><span class="bytes"><span>e8</span><span>70</span><span>b0</span><span>70</span><span>29</span><span>bf</span><span>cd</span><span>b2</span><span>dc</span><span>e2</span><span>8d</span><span>95</span><span>9f</span><span>28</span><span>15</span><span>b1</span><span>6f</span><span>81</span><span>79</span></span></td><td>8</td></tr>
</tbody>
<tbody>
<tr class="family"><th colspan="4" scope="rowgroup">SEC 2 · r1</th></tr>
<tr data-curve="r1-160" data-point="H"><th scope="row">r1-160<br>H</th><td>1<small>1 / 4 bits</small></td><td><span class="bytes"><span>00</span><span>95</span><span>f0</span><span>5b</span><span>8f</span><span>95</span><span>92</span><span>0f</span><span>d7</span><span>85</span><span>d5</span><span>c6</span><span>00</span><span>3e</span><span>e2</span><span>a7</span><span>f0</span><span>ca</span><span>3d</span></span></td><td>1</td></tr>
<tr data-curve="r1-160" data-point="G"><th scope="row">r1-160<br>G</th><td>4<small>3 / 4 bits</small></td><td><span class="bytes"><span>a9</span><span>6b</span><span>56</span><span>88</span><span>ef</span><span>57</span><span>32</span><span>84</span><span>66</span><span>46</span><span>98</span><span>96</span><span>8c</span><span>38</span><span>bb</span><span>91</span><span>3c</span><span>bf</span><span>c8</span></span></td><td>2</td></tr>
<tr data-curve="r1-192" data-point="H"><th scope="row">r1-192<br>H</th><td>7b4603cc4<small>35 / 36 bits</small></td><td><span class="bytes"><span>ac</span><span>84</span><span>72</span><span>64</span><span>02</span><span>2b</span><span>07</span><span>14</span><span>4c</span><span>25</span><span>27</span><span>7f</span><span>2a</span><span>d8</span><span>fb</span><span>e9</span><span>22</span><span>47</span><span>28</span></span></td><td>15</td></tr>
<tr data-curve="r1-192" data-point="G"><th scope="row">r1-192<br>G</th><td>188da80eb<small>33 / 36 bits</small></td><td><span class="bytes"><span>03</span><span>09</span><span>0f</span><span>67</span><span>cb</span><span>f2</span><span>0e</span><span>b4</span><span>3a</span><span>18</span><span>80</span><span>0f</span><span>4f</span><span>f0</span><span>af</span><span>d8</span><span>2f</span><span>f1</span><span>01</span></span></td><td>2</td></tr>
<tr data-curve="r1-224" data-point="H"><th scope="row">r1-224<br>H</th><td>e7f240285c2d03a7e<small>68 / 68 bits</small></td><td><span class="bytes"><span>e5</span><span>19</span><span>ef</span><span>b8</span><span>da</span><span>70</span><span>f8</span><span>ff</span><span>72</span><span>92</span><span>c0</span><span>df</span><span>5e</span><span>20</span><span>b8</span><span>96</span><span>68</span><span>cd</span><span>dd</span></span></td><td>10</td></tr>
<tr data-curve="r1-224" data-point="G"><th scope="row">r1-224<br>G</th><td>b70e0cbd6bb4bf7f3<small>68 / 68 bits</small></td><td><span class="bytes"><span>21</span><span>39</span><span>0b</span><span>94</span><span>a0</span><span>3c</span><span>1d</span><span>35</span><span>6c</span><span>21</span><span>12</span><span>23</span><span>43</span><span>28</span><span>0d</span><span>61</span><span>15</span><span>c1</span><span>d2</span></span></td><td>1</td></tr>
<tr data-curve="r1-256" data-point="H"><th scope="row">r1-256<br>H</th><td>2afa386b3f2bdcdb83f4d83f8<small>98 / 100 bits</small></td><td><span class="bytes"><span>fa</span><span>38</span><span>74</span><span>d7</span><span>b7</span><span>4d</span><span>cb</span><span>45</span><span>4b</span><span>d6</span><span>44</span><span>fd</span><span>d6</span><span>bf</span><span>3d</span><span>1f</span><span>2d</span><span>a8</span><span>db</span></span></td><td>6</td></tr>
<tr data-curve="r1-256" data-point="G"><th scope="row">r1-256<br>G</th><td>6b17d1f2e12c4247f8bce6e56<small>99 / 100 bits</small></td><td><span class="bytes"><span>3a</span><span>44</span><span>0f</span><span>27</span><span>70</span><span>37</span><span>d8</span><span>12</span><span>de</span><span>b3</span><span>3a</span><span>0f</span><span>4a</span><span>13</span><span>94</span><span>5d</span><span>89</span><span>8c</span><span>29</span></span></td><td>6</td></tr>
<tr data-curve="r1-384" data-point="H"><th scope="row">r1-384<br>H</th><td>d36fed39ca71063a5163e8119a37aff10f6b86d50f02f1d324238d2b0<small>228 / 228 bits</small></td><td><span class="bytes"><span>90</span><span>d8</span><span>06</span><span>70</span><span>84</span><span>95</span><span>50</span><span>56</span><span>63</span><span>96</span><span>ff</span><span>57</span><span>78</span><span>73</span><span>8c</span><span>0b</span><span>39</span><span>b1</span><span>07</span></span></td><td>10</td></tr>
<tr data-curve="r1-384" data-point="G"><th scope="row">r1-384<br>G</th><td>aa87ca22be8b05378eb1c71ef320ad746e1d3b628ba79b9859f741e08<small>228 / 228 bits</small></td><td><span class="bytes"><span>25</span><span>42</span><span>a3</span><span>85</span><span>50</span><span>2f</span><span>25</span><span>db</span><span>f5</span><span>52</span><span>96</span><span>c3</span><span>a5</span><span>45</span><span>e3</span><span>87</span><span>27</span><span>60</span><span>ab</span></span></td><td>7</td></tr>
<tr data-curve="r1-521" data-point="H"><th scope="row">r1-521<br>H</th><td>7c1bb67bc4f1a47a2cab98f6832fd9681fd803a639451943b35eeb82b705fd41327338840f7b531313f188de7e4<small>363 / 365 bits</small></td><td><span class="bytes"><span>2b</span><span>b4</span><span>6b</span><span>68</span><span>e0</span><span>fa</span><span>5c</span><span>b0</span><span>5b</span><span>53</span><span>55</span><span>8c</span><span>1c</span><span>a8</span><span>e3</span><span>1d</span><span>78</span><span>32</span><span>23</span></span></td><td>15</td></tr>
<tr data-curve="r1-521" data-point="G"><th scope="row">r1-521<br>G</th><td>c6858e06b70404e9cd9e3ecb662395b4429c648139053fb521f828af606b4d3dbaa14b5e77efe75928fe1dc127a<small>364 / 365 bits</small></td><td><span class="bytes"><span>2f</span><span>fa</span><span>8d</span><span>e3</span><span>34</span><span>8b</span><span>3c</span><span>18</span><span>56</span><span>a4</span><span>29</span><span>bf</span><span>97</span><span>e7</span><span>e3</span><span>1c</span><span>2e</span><span>5b</span><span>d6</span></span></td><td>6</td></tr>
</tbody>
<tbody>
<tr class="family"><th colspan="4" scope="rowgroup">Contrived · r2</th></tr>
<tr data-curve="r2-192" data-point="H"><th scope="row">r2-192<br>H</th><td>d96aff778<small>36 / 36 bits</small></td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>5</td></tr>
<tr data-curve="r2-192" data-point="G"><th scope="row">r2-192<br>G</th><td>ef680e02a<small>36 / 36 bits</small></td><td><span class="bytes"><span>43</span><span>16</span><span>b1</span><span>bf</span><span>fb</span><span>39</span><span>41</span><span>f6</span><span>f8</span><span>c7</span><span>4f</span><span>9a</span><span>6d</span><span>c7</span><span>9e</span><span>8e</span><span>c9</span><span>74</span><span>23</span></span></td><td>1</td></tr>
<tr data-curve="r2-224" data-point="H"><th scope="row">r2-224<br>H</th><td>e8dd8df7e71c7a6dc<small>68 / 68 bits</small></td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>3</td></tr>
<tr data-curve="r2-224" data-point="G"><th scope="row">r2-224<br>G</th><td>9d159ac04cbbc098b<small>68 / 68 bits</small></td><td><span class="bytes"><span>d8</span><span>63</span><span>b3</span><span>53</span><span>64</span><span>73</span><span>50</span><span>a6</span><span>bd</span><span>6d</span><span>82</span><span>8c</span><span>1f</span><span>87</span><span>6e</span><span>0f</span><span>41</span><span>28</span><span>9a</span></span></td><td>1</td></tr>
<tr data-curve="r2-256" data-point="H"><th scope="row">r2-256<br>H</th><td>eec4338c32dfa0b34b3a47<small>88 / 100 bits</small></td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>6</td></tr>
<tr data-curve="r2-256" data-point="G"><th scope="row">r2-256<br>G</th><td>2c4084b523594eb1ea8394c71<small>98 / 100 bits</small></td><td><span class="bytes"><span>0b</span><span>29</span><span>64</span><span>80</span><span>f7</span><span>20</span><span>74</span><span>64</span><span>1e</span><span>7e</span><span>d9</span><span>49</span><span>98</span><span>73</span><span>ab</span><span>08</span><span>d2</span><span>0e</span><span>a8</span></span></td><td>6</td></tr>
<tr data-curve="r2-384" data-point="H"><th scope="row">r2-384<br>H</th><td>b20a07cb269803ec86f84b782041c07e184c8797d5056b6f4aec44514<small>228 / 228 bits</small></td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>3</td></tr>
<tr data-curve="r2-384" data-point="G"><th scope="row">r2-384<br>G</th><td>29d7fe018ad06d231cbb90d5bf2ba7d1de1fe86080b20442b89adf683<small>226 / 228 bits</small></td><td><span class="bytes"><span>f5</span><span>c4</span><span>6e</span><span>3b</span><span>de</span><span>de</span><span>99</span><span>d8</span><span>33</span><span>d2</span><span>7b</span><span>39</span><span>07</span><span>b6</span><span>c2</span><span>90</span><span>f8</span><span>13</span><span>53</span></span></td><td>7</td></tr>
<tr data-curve="r2-521" data-point="H"><th scope="row">r2-521<br>H</th><td>13fea299e6d3366d7b345bdba364560227e57cb7c2f86149465299eda1468da09febf10bd4ff2e134523b96e7ec4<small>365 / 365 bits</small></td><td class="shared"><span class="bytes"><span>8c</span><span>e5</span><span>63</span><span>f8</span><span>9a</span><span>0e</span><span>d9</span><span>41</span><span>4f</span><span>5a</span><span>a2</span><span>8a</span><span>d0</span><span>d9</span><span>6d</span><span>67</span><span>95</span><span>f9</span><span>c6</span></span></td><td>3</td></tr>
<tr data-curve="r2-521" data-point="G"><th scope="row">r2-521<br>G</th><td>14ad9f163f704c2e138a75c33ce1f7afc86d0253b4cd608fe871e6dde9d3f7b9fe996ec27c39c0a5bc4bcf3fde7c<small>365 / 365 bits</small></td><td><span class="bytes"><span>56</span><span>35</span><span>68</span><span>f8</span><span>b7</span><span>5d</span><span>e1</span><span>cb</span><span>61</span><span>e9</span><span>bd</span><span>7d</span><span>dd</span><span>5c</span><span>12</span><span>89</span><span>cc</span><span>b7</span><span>4a</span></span></td><td>4</td></tr>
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
    form.querySelector('output').textContent = count ? count + ' of ' + rows.length + ' rows' : 'No matches. Change filters or show all.'
  }
  form.addEventListener('change', render)
  form.addEventListener('reset', () => setTimeout(render, 0))
  form.addEventListener('submit', event => event.preventDefault())
  render()
  form.hidden = false
})()
</script>

## A shared B under five known tweaks

Use Original to see the k1 block in each r2 H. Apply moves to G. Undo uses a saved offset to return to H.

<style>
#r2-tweaks{scroll-margin-top:5rem;padding:clamp(9px,2vw,20px);border:1px solid var(--hairline);border-radius:14px;margin:18px 0;font:15px/1.5 system-ui}
#r2-tweaks .controls{display:flex;gap:6px;flex-wrap:wrap}
#r2-tweaks button{cursor:pointer;border-radius:8px;border:1px solid var(--hairline);font:inherit;padding:8px;color:inherit;background:transparent}
#r2-tweaks button[aria-pressed=true]{background:#164958;color:white}
#r2-tweaks .play{margin-left:auto}
#r2-tweaks output{display:block;font-weight:600;margin:16px 0 8px}
#r2-tweaks .sample{border-top:1px solid var(--hairline);padding:9px 0;display:grid;grid-template-columns:105px 1fr;gap:6px;align-items:center}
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
<small>Purple marks a complete match with the original 19 bytes. Each row shows bits 155 through 4 of the current x-coordinate.</small>
</section>
<script>
(() => {
  const panel = document.getElementById('r2-tweaks')
  const [start, apply, undo, play] = panel.querySelectorAll('button')
  const stages = [start, apply, undo]
  const records = [[192, 3, "ffffffffffffffffffffffffffffffffffffffffffffff13", "cf87c0e7aae056ba1119404307c36f2afde31acd67a39c9a", "d96aff7788ce563f89a0ed9414f5aa28ad0d96d6795f9c65", "7011fe80205604a7801f98209c2a5c9c30a288d0c1257ed", "baeb99785b2b76c824a2334f39cd2fdbd20cf4bebb78a5c", "87af1c4ed8ed977de93a75e32e639fe91f6d6f2c4c718929", "ef680e02a4316b1bffb3941f6f8c74f9a6dc79e8ec974231", "b5fb17ed21dd48149e41f5e48530deed783d141201ed1cea", "96c3b7758d7c98de2515487d5373fa19d0fb1e8ba6874c64"], [224, 4, "ffffffffffffffffffffffffffffffffffffffffffffffffffffffc1", "c1cdf04cad4965bdf6000a5c4ee3e4efdb8316b8617c59fe7a4cc6fd", "e8dd8df7e71c7a6dc8ce563f89a0ed9414f5aa28ad0d96d6795f9c63", "8208bccb97b6bc9cb8877b1609330e48f14bd7afa0f63a2ae11efb4", "4b0efb5c41720c53faaf0221bc09578382018cecd02dbdc10422c56a", "f043255d556823c49f6523888a35f5f24b41f0cfb5fcb89166bea0f7", "9d159ac04cbbc098bd863b353647350a6bd6d828c1f876e0f41289a1", "1e2b7653d4b1316dc40fa55eb44f4465322a3c2d5ce4529efbb1ec78", "4998eb7db32b7e46505045f6ec7b3880241b3504cb7e2360e95eb6fe"], [256, 5, "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff43", "bbbcebdd678c57ea2c70c3f2babea192997a54655e116229470868219fe68b85", "eec4338c32dfa0b34b3a478ce563f89a0ed9414f5aa28ad0d96d6795f9c66", "4c3c6020dc5d43415cd988646e2adf6f7130b28836200e3e9b1f6fba962e8568", "5c88e098172beaea68407a4ff625695fabfb0902759d170753f1835523a6515b", "a89939ea0db23cecf73a21434b87153b1704eca3574096a527f224385b30e2e8", "2c4084b523594eb1ea8394c710b296480f72074641e7ed9499873ab08d20ea86", "932966f9da9823f6825ce30d88c5694bd01401fa2d37cbb5d1fac5f7bb45f040", "36e33addfacd6ab96b40fa4eb03ad0f40580c4b90f03c5ca99e65390859f70d"], [384, 6, "fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec3", "602eaa85bb0afccdad4b77ae3854b096ec25987a29b52b231ed72b5d6a6b56f089f013b6a32539a00253503f9d374c5b", "b20a07cb269803ec86f84b782041c07e184c8797d5056b6f4aec445148ce563f89a0ed9414f5aa28ad0d96d6795f9c63", "4664b0cfb75ab85203b5334b4963bae64ebcdec324580297636d9bf4f642f9567bb3d0a43694a6ea8e8196c7556f818e", "13a93dc872e8ce7b0a55652389b69503d6d000a2135f77de1854a7f78bc832309011520d29848eeda2c320c4b2e324d1", "dfca93b1dd3f07ecc3661c393d3c2edd3d811168fc03d9e7cb32214ba4210227bb44782486d0d1f0902659862df3e96c", "29d7fe018ad06d231cbb90d5bf2ba7d1de1fe86080b20442b89adf683f5c46e3bdede99d833d27b3907b6c290f813537", "bea462fed0350b0c906f7ba1ef9363fdfb288926daad6c6903f676b8050a62748ed783fd3b61e77240e46f7c16c624c5", "ed713142b0dbd371ad05c162caf962b7413af273e35d210efc1a4a5060e9d323ba3296b4e84c10c3d309e6fb9b5b563d"], [521, 7, "1ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff", "9361f28d954e40dbd245fd9a0633642cab2b1dae4e629105fe77344894e6430e50a944801281db888febdf098d5fae796e04017e57208fb39e7edee47db5fa71eb", "13fea299e6d3366d7b345bdba364560227e57cb7c2f86149465299eda1468da09febf10bd4ff2e134523b96e7ec48ce563f89a0ed9414f5aa28ad0d96d6795f9c63", "f84221df427399ba4e6b321a37509c769b758ad956d200fe431b3ab4a8aa612c9519078119d5018a671c888a8d08fbbffe540c12ed130ae25668c242dca23dbbbe", "1e251c1eeaed6f7dafa573d19d343ab8931985891600d7ae801681dad23b1d6b2871fda8b2c9621666d1905eee61606ba9307c09229071018b0f9af922360d4d80", "1d8623b6ed19c5b88949c0db7c6c38a42ed68483eaeacb248ea31e7ee353b7b4f505b4868da8a16822947d55643f95882ba02cfc057aa37be3a85144ce3b9a877da", "14ad9f163f704c2e138a75c33ce1f7afc86d0253b4cd608fe871e6dde9d3f7b9fe996ec27c39c0a5bc4bcf3fde7c563568f8b75de1cb61e9bd7ddd5c1289ccb74a4", "1196c37cd46c3bea566c7c60a616a87561916da90b886f0726545c94f54146608493688d7c98de797d81ffe65ae5a2e4787209447e75f44830da1253d48404c7428", "25cc78e5d28ab3eef2968ef294ff30a61d4068ab0584f16eb2ab1f186392b92d8a0b2c825dff69253b5b55d2fe1e237da3569c6f40cc9fa49a53b30eca5791c65"]]
  const block = x => ((x >> 4n) & ((1n << 152n) - 1n)).toString(16).padStart(38, '0')
  const samples = records.map(([width,t,...values]) => {
    const [p,b,x,y,dx,dy,u,v,slope] = values.map(hex => BigInt('0x'+hex))
    const mod = n => (n % p + p) % p
    // The saved slope joins G and the reflection of the offset D.
    const restoredX = mod(slope*slope - u - dx)
    const restoredY = mod(slope*(u-restoredX) - v)
    if (mod(slope*(u-dx)-v-dy) || restoredX !== x || restoredY !== y || mod(y*y-x*x*x+3n*x-b)) throw Error('Invalid r2 example')
    const row = document.createElement('div')
    row.className = 'sample'
    const label = document.createElement('b')
    label.textContent = 'r2-'+width+' · ×'+t
    const bytes = document.createElement('div')
    row.append(label,bytes)
    panel.querySelector('.samples').append(row)
    return {bytes, blocks:[block(x),block(u),block(restoredX)]}
  })
  const target = samples[0].blocks[0]
  let timer
  function show(index) {
    let matches = 0
    stages.forEach((button,i) => button.setAttribute('aria-pressed',String(index === i)))
    for (const {bytes,blocks} of samples) {
      const same = blocks[index] === target
      if (same) matches++
      bytes.className = same ? 'block match' : 'block'
      bytes.replaceChildren(...blocks[index].match(/../g).map(pair => {
        const span = document.createElement('span')
        span.textContent = pair
        return span
      }))
    }
    panel.querySelector('output').textContent = ['H','G = [t]H','G − D = H'][index]+' · '+matches+' of 5 match B'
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

**Apply** shows G = [t]H for the multiplier t printed beside each curve. **Undo** subtracts the saved offset D = [t − 1]H. I saved D and the slope of the line through G and −D when I made the examples. The browser uses those values to compute G − D and checks both coordinates against H.

The return of B depends on that saved information. This experiment demonstrates a reversible change in the displayed bytes. It does not establish that an unknown tweak can be inferred from a published point.

**What would this mean for r1?** My hypothesis is that a shared design rule could leave different visible B values. Here B is the part of x I inspect. The tweak acts on the whole point. Multiplying a point keeps it on the same curve, so this operation alone cannot turn a k1 curve into an r1 curve. The differing r1 bytes establish neither a common origin nor an intent to conceal one.

<details><summary>How I chose the five points</summary>
<p>For width w and trial j starting at zero, I read 80 bytes of SHAKE256 on the ASCII string <code>r2/w/edges/j</code> as a big-endian integer. I used the low three bits for C, skipped bit 3 and took the next w − 156 bits for A. I formed x = A·2¹⁵⁶ + B·16 + C and required x below p and a nonzero y on the curve. I chose the smaller y, computed G = [t]H and accepted the first trial with C(G) below 8. The accepted trial numbers were 0, 2, 9, 10 and 6 in increasing width.</p>
</details>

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
  const frames = [[192, 3, ["8ce563f89a0ed9414f5aa28ad0d96d6795f9c6", "5b2b76c824a2334f39cd2fdbd20cf4bebb78a5", "4316b1bffb3941f6f8c74f9a6dc79e8ec97423", "7741ad76f05309d2b91e341a2de373047777eb", "49c8f14540fed39cddc742f25980bf6c4f775e"]], [224, 4, ["8ce563f89a0ed9414f5aa28ad0d96d6795f9c6", "469847f54ed0ff48164035328dd9ec92300024", "aaf0221bc09578382018cecd02dbdc10422c56", "d863b353647350a6bd6d828c1f876e0f41289a", "ff077f5ad24b8068ca6df22c3d5c92b4e4263e", "f41804b6344b9ef06f9222bcb1ce63b0663d70", "e5bad88ab5010daa1d6a6899c7c3adab356237"]], [256, 5, ["8ce563f89a0ed9414f5aa28ad0d96d6795f9c6", "86b6b3a0494f9a6a93941251951f4d234e10e5", "84ce38af29330194a198b93e1a7daa86badb48", "625695fabfb0902759d170753f1835523a6515", "0b296480f72074641e7ed9499873ab08d20ea8", "633e63e69c224b9ec11ab61dab725beceb1ff6", "3220def361992098399af9b9220322206da42f", "be00d4f4962bd779581c22a276f9c5932f4dd8", "7295eba6133fdaab01fe12202fb8994b6fc165"]], [384, 6, ["8ce563f89a0ed9414f5aa28ad0d96d6795f9c6", "d386fe367580b4b0952bc70497206d88764993", "9e9b776051cbe1248a3d487ba1f68056d44d5d", "df6afe6146537db0f4c0933a0817cf0a5e5675", "bc832309011520d29848eeda2c320c4b2e324d", "f5c46e3bdede99d833d27b3907b6c290f81353", "48e541249a9a2487f40f0d7dc29620b0e466d7", "d2aa3548dce357863237c390317cef18fd083b", "60b779de132bf9617d6cf3af0f24954922c297", "2bab1d4371beba56f60e4e1d86f5d1bc365a49", "725edfd0dab96ef36a54120eee3d656c0b7fbf"]], [521, 7, ["8ce563f89a0ed9414f5aa28ad0d96d6795f9c6", "40b353c253a6778f81279e4d073f0c7c51454c", "6b2aee3a8980f5ee79a8b7ecbd883abe841789", "111b87c18e1da3d492b056c3b837306e727627", "ecaba8da4e1ea0e3581574ea36df96bcbd1619", "1606ba9307c09229071018b0f9af922360d4d8", "563568f8b75de1cb61e9bd7ddd5c1289ccb74a", "f5891c7f1869758d42858eb0efd27fbeba9d8a", "16a1cd545abdd622600ebf99b00fa43aebff8e", "216d83ca30dda234bea4330398c7c569c9d126", "0141dd6deb818ada9f7319ca53e7d4f6605126", "f8a7e7e9b67b51dd439d1a2dd41d06d0604b27", "20317d2576c77d3b90f66a2b8326303260175e"]]]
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

<details class="r2-data"><summary>Row 1 · Contrived r2-192</summary><samp>y(H) = 7011fe80205604a7801f98209c2a5c9c30a288d0c1257ed</samp><samp>y(G) = b5fb17ed21dd48149e41f5e48530deed783d141201ed1cea</samp><samp>p = ffffffffffffffffffffffffffffffffffffffffffffff13</samp><samp>b = cf87c0e7aae056ba1119404307c36f2afde31acd67a39c9a</samp></details>
<details class="r2-data"><summary>Row 2 · Contrived r2-224</summary><samp>y(H) = 8208bccb97b6bc9cb8877b1609330e48f14bd7afa0f63a2ae11efb4</samp><samp>y(G) = 1e2b7653d4b1316dc40fa55eb44f4465322a3c2d5ce4529efbb1ec78</samp><samp>p = ffffffffffffffffffffffffffffffffffffffffffffffffffffffc1</samp><samp>b = c1cdf04cad4965bdf6000a5c4ee3e4efdb8316b8617c59fe7a4cc6fd</samp></details>
<details class="r2-data"><summary>Row 3 · Contrived r2-256</summary><samp>y(H) = 4c3c6020dc5d43415cd988646e2adf6f7130b28836200e3e9b1f6fba962e8568</samp><samp>y(G) = 932966f9da9823f6825ce30d88c5694bd01401fa2d37cbb5d1fac5f7bb45f040</samp><samp>p = ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff43</samp><samp>b = bbbcebdd678c57ea2c70c3f2babea192997a54655e116229470868219fe68b85</samp></details>
<details class="r2-data"><summary>Row 4 · Contrived r2-384</summary><samp>y(H) = 4664b0cfb75ab85203b5334b4963bae64ebcdec324580297636d9bf4f642f9567bb3d0a43694a6ea8e8196c7556f818e</samp><samp>y(G) = bea462fed0350b0c906f7ba1ef9363fdfb288926daad6c6903f676b8050a62748ed783fd3b61e77240e46f7c16c624c5</samp><samp>p = fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec3</samp><samp>b = 602eaa85bb0afccdad4b77ae3854b096ec25987a29b52b231ed72b5d6a6b56f089f013b6a32539a00253503f9d374c5b</samp></details>
<details class="r2-data"><summary>Row 5 · Contrived r2-521</summary><samp>y(H) = f84221df427399ba4e6b321a37509c769b758ad956d200fe431b3ab4a8aa612c9519078119d5018a671c888a8d08fbbffe540c12ed130ae25668c242dca23dbbbe</samp><samp>y(G) = 1196c37cd46c3bea566c7c60a616a87561916da90b886f0726545c94f54146608493688d7c98de797d81ffe65ae5a2e4787209447e75f44830da1253d48404c7428</samp><samp>p = 1ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff</samp><samp>b = 9361f28d954e40dbd245fd9a0633642cab2b1dae4e629105fe77344894e6430e50a944801281db888febdf098d5fae796e04017e57208fb39e7edee47db5fa71eb</samp></details>

## Which polynomial came first?

I used the quadratic before any of the curves existed. I fitted the two row polynomials after I had every coordinate. Both fits reproduce all five points exactly because their coefficients encode those very observations. Neither predicts a sixth curve.

The shared bytes have a known origin in r2 because I copied them from k1. All five r2 outputs lose the visible match. The example shows how a common input can leave different visible bytes. It gives no evidence that the designers of r1 followed this procedure or that a shared input exposes a key.
