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

[Count the steps in both directions](#r2-walk) or [try the five known tweaks](#r2-tweaks) to watch a shared block disappear and return.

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

I grouped the curves by family, then by field width within each family. **k1-256** means secp256k1, **r1-256** means secp256r1 (P-256), and **r2-256** is my experiment. The 160-bit pair includes secp160r1. The other five r1 entries correspond to the NIST P-curves.

For the [SEC 2 curves](https://www.secg.org/sec2-v2.pdf), I started with the public generator G and computed H = [(n + 1)/2]G using the generator order n. I checked that H + H = G in every case. For r2 I went in the opposite direction. Only the five r2 pairs enter the interpolation above.

Read each pair of rows together. H comes first and G follows it. A and B are hexadecimal. C is the low four bits shown as a decimal integer from 0 to 15. To recover x in hex, append B to A, then append C as one hex digit (for example, 12 becomes `c`). B always contains exactly 19 bytes, bits 155 through 4. Purple marks the identical B in the four k1 half-points.

**How small is A?** The count under A shows its bit length out of the available field width minus 156 bits. At 160 bits, even the largest possible A fits in four bits. At 256 bits there is room for 100.

Look at H for k1-224 and k1-256. Both have A = `3b7`, just 10 bits out of 68 and 100 respectively. At those widths r1 uses 68 and 98 bits, while contrived r2 uses 67 and 100. Across all five matched widths the r1 and r2 half-points differ in A length by at most two bits. The same split works for every x-coordinate. The repeated short prefix stands out in those two k1 rows.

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
<tr data-curve="r2-192" data-point="H"><th scope="row">r2-192<br>H</th><td>60d2b20cd<small>35 / 36 bits</small></td><td><span class="bytes"><span>56</span><span>40</span><span>84</span><span>58</span><span>48</span><span>5e</span><span>54</span><span>fb</span><span>d6</span><span>60</span><span>22</span><span>cb</span><span>81</span><span>6c</span><span>d6</span><span>fc</span><span>b5</span><span>0b</span><span>f7</span></span></td><td>12</td></tr>
<tr data-curve="r2-192" data-point="G"><th scope="row">r2-192<br>G</th><td>d48c38fc9<small>36 / 36 bits</small></td><td><span class="bytes"><span>4f</span><span>f5</span><span>14</span><span>82</span><span>7a</span><span>b6</span><span>64</span><span>b3</span><span>ee</span><span>fc</span><span>9c</span><span>6d</span><span>79</span><span>b3</span><span>0c</span><span>5b</span><span>f6</span><span>0c</span><span>fa</span></span></td><td>14</td></tr>
<tr data-curve="r2-224" data-point="H"><th scope="row">r2-224<br>H</th><td>5438716d8fbac22d0<small>67 / 68 bits</small></td><td><span class="bytes"><span>64</span><span>7c</span><span>a8</span><span>07</span><span>88</span><span>04</span><span>5f</span><span>49</span><span>7e</span><span>98</span><span>c6</span><span>20</span><span>f9</span><span>d6</span><span>c0</span><span>ae</span><span>67</span><span>ff</span><span>e4</span></span></td><td>0</td></tr>
<tr data-curve="r2-224" data-point="G"><th scope="row">r2-224<br>G</th><td>77775fc31ead24ca0<small>67 / 68 bits</small></td><td><span class="bytes"><span>42</span><span>8a</span><span>f5</span><span>d2</span><span>77</span><span>8f</span><span>6a</span><span>1a</span><span>d5</span><span>bc</span><span>c0</span><span>55</span><span>c6</span><span>ff</span><span>32</span><span>13</span><span>93</span><span>c8</span><span>b9</span></span></td><td>11</td></tr>
<tr data-curve="r2-256" data-point="H"><th scope="row">r2-256<br>H</th><td>c661d810cc947e1b362606199<small>100 / 100 bits</small></td><td><span class="bytes"><span>a9</span><span>b7</span><span>d7</span><span>43</span><span>11</span><span>d5</span><span>b4</span><span>0a</span><span>04</span><span>8c</span><span>58</span><span>1b</span><span>11</span><span>ae</span><span>ad</span><span>2d</span><span>28</span><span>5d</span><span>01</span></span></td><td>9</td></tr>
<tr data-curve="r2-256" data-point="G"><th scope="row">r2-256<br>G</th><td>4f0da7a10f65723e119d7e856<small>99 / 100 bits</small></td><td><span class="bytes"><span>4d</span><span>a3</span><span>dd</span><span>80</span><span>69</span><span>5a</span><span>a7</span><span>2d</span><span>32</span><span>bf</span><span>e9</span><span>52</span><span>ba</span><span>c5</span><span>6e</span><span>d3</span><span>b1</span><span>09</span><span>06</span></span></td><td>0</td></tr>
<tr data-curve="r2-384" data-point="H"><th scope="row">r2-384<br>H</th><td>a0e6a9041ffc7e39cf7af9d94e6a3b9cc9fe4072f28b844f941c6a340<small>228 / 228 bits</small></td><td><span class="bytes"><span>dd</span><span>f3</span><span>3e</span><span>ff</span><span>1a</span><span>00</span><span>c1</span><span>8c</span><span>3d</span><span>bc</span><span>bd</span><span>52</span><span>8b</span><span>f8</span><span>f2</span><span>81</span><span>d2</span><span>63</span><span>62</span></span></td><td>1</td></tr>
<tr data-curve="r2-384" data-point="G"><th scope="row">r2-384<br>G</th><td>179c7fe62e32d91e3fe1ea966221b34014ea81c9f23d2d71bce2286fb<small>225 / 228 bits</small></td><td><span class="bytes"><span>22</span><span>f6</span><span>88</span><span>24</span><span>66</span><span>a2</span><span>d9</span><span>cb</span><span>4c</span><span>d2</span><span>5e</span><span>65</span><span>60</span><span>a5</span><span>59</span><span>6e</span><span>5f</span><span>08</span><span>05</span></span></td><td>10</td></tr>
<tr data-curve="r2-521" data-point="H"><th scope="row">r2-521<br>H</th><td>125c9e0ddaa1140932015f579f737347f24cfab07e4094907a49cae7e42a276295e0f800002ab82c691f75ec16f4<small>365 / 365 bits</small></td><td><span class="bytes"><span>50</span><span>36</span><span>27</span><span>d0</span><span>5d</span><span>05</span><span>8c</span><span>3f</span><span>a3</span><span>6a</span><span>96</span><span>36</span><span>a8</span><span>c4</span><span>a5</span><span>75</span><span>98</span><span>3c</span><span>7b</span></span></td><td>10</td></tr>
<tr data-curve="r2-521" data-point="G"><th scope="row">r2-521<br>G</th><td>4cb87ebfb3034cc5e6073a0d60dca20371e6a87c943bcc38066553bbb85a53ffee18b47b214f634d47b82a51ef5<small>363 / 365 bits</small></td><td><span class="bytes"><span>d0</span><span>6c</span><span>a1</span><span>7a</span><span>cb</span><span>2f</span><span>37</span><span>f4</span><span>06</span><span>f3</span><span>85</span><span>4e</span><span>c1</span><span>a7</span><span>c5</span><span>d9</span><span>a2</span><span>1d</span><span>11</span></span></td><td>2</td></tr>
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

I kept the five contrived r2 curves and picked a fresh point P on each one. I deliberately put the same 19 bytes into all five x-coordinates. The original H and G rows above are unchanged.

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
  const records = [[192, 3, "ffffffffffffffffffffffffffffffffffffffffffffff13", "cf87c0e7aae056ba1119404307c36f2afde31acd67a39c9a", "60d2b20cd3cf7ca34d112a850ff768a803cb61b0a65cde62", "2d59edfdef262f7b485497d3d55e03fc14ea6014dc4891d4", "bdc93f853e44c9a5094e7b9844b7535a14b112ffdc8020a3", "6c0215d5c0a04de212a9fb44e55621328c3a3de06e615a7b", "f235d178e237bd08b16a313ee950790045dba005516ea827", "4347b4672b359e086cecbe4dd342d1b4646ca02e1f7a5bb4", "e7239bd574a153b775b580182bef13dc8707d01f14662ab6"], [224, 4, "ffffffffffffffffffffffffffffffffffffffffffffffffffffffc1", "c1cdf04cad4965bdf6000a5c4ee3e4efdb8316b8617c59fe7a4cc6fd", "5438716d8fbac22d03cf7ca34d112a850ff768a803cb61b0a65cde62", "30a2a82a4e4e1f160c57844d49bdf4b5cb090c91897a48eb7d01b623", "b8e2c844e6016229acc5e8ce6a0547f0acde941f4a487afb31195445", "b04144461b5f4d290edb51a6b502a25d774fc5e4856e49b47c12d3e0", "cfaf067e40aa77c89947baed0cd660632437d6ba500676e2df6936bf", "baf52fa0e7c1484cc2c3b5e4e9f6ccbd2d64e256a79c35d82994fba4", "c614cc68d24130a0c60343b35211afcd003d715657a18a929b49a461"], [256, 5, "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff43", "bbbcebdd678c57ea2c70c3f2babea192997a54655e116229470868219fe68b85", "c661d810cc947e1b3626061993cf7ca34d112a850ff768a803cb61b0a65cde63", "6e3d10327d9edab75e50a3e8063de8f055629d94fbd20fc0bbcc10d4afaaebb2", "836b566fc9bc16c00db3fd027aa7ebf5a4763c949c51ee9a51183b3fee444b9", "c1e857f450017fa9ee197e20e2eafd3746d9d177b87fa4ac8ab227351e145182", "a1f59e05423ab1050df7e294c9663a4e441405d21837b0b7f8f439843d01e69f", "e1f99044b0a52d971b1584126630f9000cee3b7f4de16d98723d2c192d67ba62", "c4d4d3944470bce601921402f4fdb345d42f40c862f6b9b7779135ce6e885527"], [384, 6, "fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffec3", "602eaa85bb0afccdad4b77ae3854b096ec25987a29b52b231ed72b5d6a6b56f089f013b6a32539a00253503f9d374c5b", "a0e6a9041ffc7e39cf7af9d94e6a3b9cc9fe4072f28b844f941c6a3403cf7ca34d112a850ff768a803cb61b0a65cde64", "228defc9ec83bedc6d8a0ce1c95c7fdd344465ad9b2a2f4f2c5a577dc169b1cc7303a85aed96e44222431a56b74e135f", "17964d27c9ef6ff2029cc71ca5bbd52887c06f2f16ab4f4fb8ae95bc8bf0bb605ff9b2c5dd4475627f9ee3eb604f388", "8c1d58ed65e2ee718062e76ab74104f594799a4f16be5ee95ebaef77d0d81eebbe0e102cc9d379fa2babbbf88ea8fe99", "a8f67943d2405421c5ee5f0f85398c41dfaf889833a9633c5e1d2276f93ed4321d0a0ab8b885d47630259b8c08e07a29", "fa9ac25b3e0279dd2866e4cd2498cb14a8b291a980c6b2d720a79f3a077052837f033e39316be362c4e70653fb38c803", "9277031568f8c18ee022dc2d056dc865ffdfda255418cb3fdc08ce10778247f579e4d236e167c3163430f70eb2cfbb05"], [521, 7, "1ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff", "9361f28d954e40dbd245fd9a0633642cab2b1dae4e629105fe77344894e6430e50a944801281db888febdf098d5fae796e04017e57208fb39e7edee47db5fa71eb", "125c9e0ddaa1140932015f579f737347f24cfab07e4094907a49cae7e42a276295e0f800002ab82c691f75ec16f43cf7ca34d112a850ff768a803cb61b0a65cde61", "13e3a613601c1b86f88a76142802326b9f4d644b5b740b9e7eea209979a5535511d35a8132bcf22451c0ec8182340330a5a7af33fe7913ee6610cb6e17382b4b52", "9ee01d22a3241c4962c9daed5cff3e904d09931c902e69756379ae797851588c75b00cfd5fc38269035e941ad9653a8df887229c693ecd0eab65e44ea1dacdb628", "1c02729c4d57a9e91c5d19d49752240a78dcf4144a79377b1d3e01ce6ce8399a6afc0b0f33e83675dc0587068d9541fce0e568bce07ce08f66dccf230035fc71010", "15d9c284b31bc33d880d36338e32c457d5c7a4ef49e5b56c1b6ab347f56bcc5f9b3727b1ddcf4fe3ef4328960140311dcd7e0265de47a5093af63d9719f706d5bbd", "734255dffa5cd23197e89757a9c9ce0dc12a504315418cfb8941ae33cab872e1dfe6743ec8edb2a34e236e18afcd099be4160fc4a10dd9e523d0429ba24f6086be", "ff7e2c0c15bd4409837a6fe1988d24bf115353a5ad31fbf46883389566e32f13a3abbbe86cd14a6f469a6d1f850fe6cd78256f861dd5c6fd3d4eddc821f13c7f2d"]]
  const block = x => ((x >> 4n) & ((1n << 152n) - 1n)).toString(16).padStart(38, '0')
  const samples = records.map(([width,t,...values]) => {
    const [p,b,x,y,dx,dy,u,v,slope] = values.map(hex => BigInt('0x'+hex))
    const mod = n => (n % p + p) % p
    // The saved slope joins Q and the reflection of the offset D.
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
    panel.querySelector('output').textContent = ['P','Q = [t]P','Q − D = P'][index]+' · '+matches+' of 5 match B'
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

**Apply** shows Q = [t]P for the multiplier t printed beside each curve. **Undo** subtracts the saved offset D = [t − 1]P. I saved D and the slope of the line through Q and −D when I made the examples. The browser uses those values to compute Q − D and checks both coordinates against P.

The return of B depends on that saved information. This experiment demonstrates a reversible change in the displayed bytes. It does not establish that an unknown tweak can be inferred from a published point.

**What would this mean for r1?** My hypothesis is that a shared design rule could leave different visible B values. Here B is the part of x I inspect. The tweak acts on the whole point. Multiplying a point keeps it on the same curve, so this operation alone cannot turn a k1 curve into an r1 curve. The differing r1 bytes establish neither a common origin nor an intent to conceal one.

<details><summary>How I chose the five points</summary>
<p>I took the first 19 bytes of SHAKE256 on the ASCII string <code>r2/shared</code> as B. For each curve I kept A from its original H, then tried C from 0 through 15 in order. I used the first x = A·2¹⁵⁶ + B·16 + C on the curve and the smaller of the two y values. In increasing field width, C was 2, 2, 3, 4, 1. The tweaks were 3, 4, 5, 6, 7.</p>
</details>

### Count the steps in both directions

Start at Q = [t]P on each experimental curve. Each tick moves one marker back by P and the other forward by P. The numbers count steps from Q. Both markers stop on that row when the backward marker reaches the original B.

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
<input type="range" min="0" max="6" value="0" step="1" aria-label="Steps from Q">
<div class="target">Shared B<samp></samp></div>
<div class="lanes"></div>
<small>Left subtracts P. Right adds P. Purple marks all 19 bytes matching. Each track spans six steps either side of Q.</small>
</section>
<script>
(() => {
  const root = document.getElementById('r2-walk')
  const frames = [[192, 3, ["3cf7ca34d112a850ff768a803cb61b0a65cde6", "e44c9a5094e7b9844b7535a14b112ffdc8020a", "237bd08b16a313ee950790045dba005516ea82", "8a20e4f3cff9eea7439fb2dc4e64196cf9bfc2", "4b5d9336e7c80d88225e6ed4aea15847f34b36"]], [224, 4, ["3cf7ca34d112a850ff768a803cb61b0a65cde6", "88a6da41b421fad89b10240324073115f9cdaa", "cc5e8ce6a0547f0acde941f4a487afb3119544", "947baed0cd660632437d6ba500676e2df6936b", "22cca940202e7591ae6eff3ec9996dff609640", "69076cc44e873dbe04a2f27668007cee42d25f", "31a140f6d59385fcb8d4c24c63fbdf67a423e5"]], [256, 5, ["3cf7ca34d112a850ff768a803cb61b0a65cde6", "2bbce7360cc8c2919270f79d5961eaae6af457", "665808048bf9dcb2edbf9939465deae0405df8", "7aa7ebf5a4763c949c51ee9a51183b3fee444b", "9663a4e441405d21837b0b7f8f439843d01e69", "5191fc3ad3fc0966b55169f5986130557f3618", "c1f6d10ca2f383e4b6b7694b247e9fbc163942", "5f4a02b196d1d3f4dba33717dd4c1403b48fee", "5bb7e80427d99de5e883989c57a23e10228dd7"]], [384, 6, ["3cf7ca34d112a850ff768a803cb61b0a65cde6", "a952d674781973925dff8e4e3e8cfc5f57df91", "1d80311b8542c2f2e5bf16d6d7db1c828b9b6c", "c9061f76d457470cebd37f813306211c641254", "8bf0bb605ff9b2c5dd4475627f9ee3eb604f38", "93ed4321d0a0ab8b885d47630259b8c08e07a2", "e191472ca791d6cf1ce9a11387788c5f7581bb", "6f7a5fad7ddbc5fa2931edb442fad01f7dd6fb", "a527610ba3a027957b96f24a379a5a22a2d913", "666cc5d6af365153115aef4dc59eaab0535ef5", "d30c9d06d9599d4687f126c35e8f2ff6f12484"]], [521, 7, ["3cf7ca34d112a850ff768a803cb61b0a65cde6", "3ce0fa84fb6687c6739cc5d1cf85f678afe61c", "4d3bb6fcee86756b212b14f88a091c2e894102", "457a9e1a547b7f9127d6a709c15f1bb8e80442", "994103d3a9e68f770e3a50dada16201ad8f998", "53a8df887229c693ecd0eab65e44ea1dacdb62", "311dcd7e0265de47a5093af63d9719f706d5bb", "4075449c4074da24d82299d736e3af74762833", "cbf814106ba3e71794d2b18952050fd27a044f", "1fdfebce52ec3ace9afb873452abeedff80843", "e39627bf0a724be87c116bdbd40f34029905e8", "b50982131dee00d623d1a11201de9316cc7ee5", "7b3a89c474e2f9f4c7a56fba1fcba9b6a27856"]]]
  const [play,reset] = root.querySelectorAll('button')
  const slider = root.querySelector('input')
  const target = frames[0][2][0]
  root.querySelector('.target samp').textContent = target
  const lanes = frames.map(([width,t,blocks]) => {
    const lane = document.createElement('article')
    lane.innerHTML = '<div class="heading"><b></b><strong></strong></div><div class="rail" aria-hidden="true"><i></i><i></i></div><div class="sides"><div><span></span><samp></samp></div><div><span></span><samp></samp></div></div>'
    lane.querySelector('b').textContent = 'r2-'+width+' · Q = '+t+'P'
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
        side.querySelector('span').textContent = 'Q '+(index ? '+ ' : '− ')+distance+'P'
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

The five tracks replay fixed multiples of the points I chose. For example, r2-256 starts at 5P. Four backward steps land on P while four forward steps land on 9P. I supplied P in advance, so the return time is t − 1 by construction. The forward trace ends at the same tick for comparison.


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
