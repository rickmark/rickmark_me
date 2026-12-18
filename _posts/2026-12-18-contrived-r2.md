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
