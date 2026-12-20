---
title: "Apple Knowledge: A reproducible census of an open Apple platform research repository"
date: "2026-12-19 22:01:00 -0700"
description: "A census of all 1,208 paths in Apple Knowledge, with a reproducible manifest, a comparison of file counts and storage, and a consistency check of 154 device records."
research: true
tags: [data paper, hardware, open data]
export_bibtex: true
render_with_liquid: false
references:
  - ak-census-zenodo
  - ak-snapshot
  - ak-formats
  - ak-devices
  - ak-tests
---

*Data paper · December 2026 · Independently published, without external peer review.*

Two people citing Apple Knowledge can be working with very different evidence. One might have used a list of device models. Another might have compared symbol listings, read a contributor’s field notes or installed a language package. A link to the latest version of the project leaves the reader guessing which material supported a result.

I set up much of the repository design and contribution workflow for [Hack Different’s Apple Knowledge](https://github.com/hack-different/apple-knowledge). This paper inventories the entire Git tree at [revision d4ae0dd9cc16](https://github.com/hack-different/apple-knowledge/tree/d4ae0dd9cc167c485ba8c7a6a255763dd00f6e7c), dated December 11, 2026. It pairs a repository-wide count with a narrower test of the device records. The distinction matters. The inventory establishes which files were present. The device test checks one property of their contents.

**Archived dataset** · [10.5281/zenodo.25439898](https://doi.org/10.5281/zenodo.25439898) · [Zenodo record](https://zenodo.org/records/25439898)

[Download the dataset (ZIP, 5.2 MB)](/assets/data/apple-knowledge/Apple-Knowledge-census-d4ae0dd9cc16.zip) · [Repository manifest](/assets/data/apple-knowledge/repository.csv) · [View the counts](/assets/data/apple-knowledge/summary.json) · [Cite the dataset](/assets/data/apple-knowledge/CITATION.cff)

## What the repository contains

Of **1,208 tracked paths**, 1,206 are regular files, one is a symbolic link and one points to a separate Git repository. The first two groups together occupy 230,381,975 bytes before compression. The table counts those 1,207 paths, including the link target text once. The external repository contributes a revision identifier only.

| Area | Paths | Bytes |
| --- | ---: | ---: |
| Structured records and supporting files in `_data` | 594 | 71,329,058 |
| Symbol listings in `symbols` | 266 | 154,092,637 |
| Documentation in `_docs` | 156 | 759,286 |
| Language packages in `_packages` | 58 | 348,424 |
| Maintenance tasks in `tasks` | 28 | 38,580 |
| Schema files in `_schemas` | 2 | 4 |
| Other files, including libraries, tests, site templates and work in progress | 103 | 3,813,986 |
| **Total** | **1,207** | **230,381,975** |

The 266 symbol listings account for 66.9% of the bytes. A study sampling paths uniformly would encounter them only about one time in five. For estimating storage, count bytes. For estimating editorial work, a better starting point is to separate generated listings from individually maintained records.

There are 1,203 distinct Git file objects. Five paths share the same empty object, explaining the four-path difference. The manifest preserves each path because an empty package marker and an empty schema have different roles.

## How the data is organized

The [format guidance](https://github.com/hack-different/apple-knowledge/blob/d4ae0dd9cc167c485ba8c7a6a255763dd00f6e7c/_docs/Data_Formats.md) asks contributors to group related information, key collections by stable identifiers and distinguish machine-derived descriptions from human annotations. A single file can contain a whole collection, while other directories use one file per object.

| Location inside `_data` | Files | Bytes |
| --- | ---: | ---: |
| Files directly under `_data` | 56 | 18,426,858 |
| Certificates directory | 336 | 398,912 |
| Device records | 154 | 26,357,434 |
| Keybag records | 32 | 25,707,610 |
| ASN.1 definitions | 11 | 241,785 |
| Baseband records | 3 | 15,890 |
| Curves directory | 1 | 143,318 |
| Service definitions (`launchd`) | 1 | 37,251 |
| **Total** | **594** | **71,329,058** |

The certificates directory contains 56.6% of the paths under `_data` and only 0.6% of its bytes. The 32 keybag files occupy nearly as much space as all 154 device records. A directory count does not tell us how many independent observations the project holds. Even the label “certificates” describes a directory, not a verified count of certificates.

### Documentation, packaging and checks

The documentation tree includes 47 files directly under `_docs`, 86 under `_docs/rickmark`, 17 under `formats`, four images and two code files. A filename can overstate how much guidance exists. For example, the [device format page](https://github.com/hack-different/apple-knowledge/blob/d4ae0dd9cc167c485ba8c7a6a255763dd00f6e7c/_docs/formats/devices.md) contains only a heading at this revision.

The Ruby, Node.js and Python package directories contain 30, 16 and 12 paths respectively. These include tests, dependency files and build instructions. A researcher using an installed package should cite its release and the records actually loaded. The Git inventory alone cannot establish that all three packages ship identical data.

The two files in `_schemas` illustrate why schema coverage needs its own assessment. One contains an empty JSON object and the other is empty. The repository also has six files under `spec`, including [tests of data loading and persistence](https://github.com/hack-different/apple-knowledge/blob/d4ae0dd9cc167c485ba8c7a6a255763dd00f6e7c/spec/apple_data/data_file_spec.rb). This census did not run those tests or infer validation coverage from their presence.

## One model, three ways to identify it

Consider [the record for iBridge2,21](https://github.com/hack-different/apple-knowledge/blob/d4ae0dd9cc167c485ba8c7a6a255763dd00f6e7c/_data/devices/iBridge2,21.yaml). Its filename identifies the model. Inside, a top-level `model` label repeats that identifier. A separate `device_tree` section contains the observations.

The two labels can agree even when different revisions contain different observations. A third identifier, a checksum of the exact file, lets a reader distinguish those revisions. Even a change to whitespace will change the checksum. Two different checksums alone cannot tell us whether a hardware observation changed.

This distinction matters for work like [the T2 restoration project](/blog/t2-retrospective/). A product name, an embedded processor and an identifier used by a software tool can refer to different parts of the same machine. I count the identifiers here without inferring a one-to-one mapping to retail Macs.

### Coverage of the device directory

The [device directory](https://github.com/hack-different/apple-knowledge/tree/d4ae0dd9cc167c485ba8c7a6a255763dd00f6e7c/_data/devices) contains **154 YAML files** totaling 26,357,434 bytes. All 154 had exactly one unindented `model:` line matching the filename without the extension. Grouping the leading letters of each filename gives 14 prefixes.

| Filename prefix | Files |
| --- | ---: |
| iPad | 61 |
| iPhone | 34 |
| Watch | 24 |
| iBridge | 18 |
| MacBookPro | 5 |
| ADP, iMac and iPod | 2 each |
| AppleTV, AudioAccessory, MacBookAir, Macmini, VirtualMac and iProd | 1 each |

The 18 iBridge entries illustrate a limit of the count. The filenames include `iBridge2,8` and `iBridge2,10`. The gap tells us that this directory has no file named `iBridge2,9.yaml`. It cannot establish whether Apple assigned the identifier or shipped a corresponding product.

## Reproduce the measurements

Save the [census script](/assets/data/apple-knowledge/census.mjs), [device script](/assets/data/apple-knowledge/inventory.mjs), [repository CSV](/assets/data/apple-knowledge/repository.csv), [summary JSON](/assets/data/apple-knowledge/summary.json) and [device CSV](/assets/data/apple-knowledge/devices.csv) in one folder. With Git and Node.js 22 or later, run these commands there.

```sh
git clone --no-checkout https://github.com/hack-different/apple-knowledge.git
node census.mjs apple-knowledge reproduced
node inventory.mjs apple-knowledge > reproduced/devices.csv
cmp repository.csv reproduced/repository.csv
cmp summary.json reproduced/summary.json
cmp devices.csv reproduced/devices.csv
```

Each comparison exits silently on an exact match. Both scripts read revision `d4ae0dd9cc167c485ba8c7a6a255763dd00f6e7c` regardless of the checked-out branch. The census splits Git’s tree listing on the zero byte, preserving punctuation and non-ASCII names. Each row gives a path, Git mode, object type, object identifier and uncompressed byte length. The submodule has a blank length. In the summary, child directory counts are included in their parent totals.

The device inventory adds SHA-256 checksums of the source bytes. Use a CSV reader because the model identifiers contain commas. The script checks unindented model labels as text. It does not parse every YAML field, establish the date of each observation or test the records against physical devices.

## What to preserve and cite

For a repeat study, join successive manifests by path. A changed object identifier marks a candidate for inspection. A path that disappears while the same object appears elsewhere may indicate a rename. Inspect the records before treating either change as evidence about hardware.

The [companion dataset](/assets/data/apple-knowledge/Apple-Knowledge-census-d4ae0dd9cc16.zip) contains a complete path inventory and a device-record subset. It excludes the rest of the source payloads, including private-key material. The manifest covers the submodule pointer only. The original Git revision is necessary to recover other source files.

Credit **Hack Different contributors, Apple Knowledge, revision d4ae0dd9cc16, December 11, 2026** for the original collection. For the measurements, cite Rick Mark-Penwell (2026), *Apple Knowledge: Repository census and device records at d4ae0dd9cc16*, version 2026-12-19, Zenodo, [10.5281/zenodo.25439898](https://doi.org/10.5281/zenodo.25439898). The DOI identifies the dataset. Cite the article separately for its analysis. The [project license statement](https://github.com/hack-different/apple-knowledge/tree/d4ae0dd9cc167c485ba8c7a6a255763dd00f6e7c#license) identifies the MIT license for code and data and also offers the documentation under CC BY-SA 4.0.

*Preparation note. AI assistance was used to draft the article and prepare the inventory scripts. [Send corrections](/about/#research-contact) with the source path and revision you compared.*
