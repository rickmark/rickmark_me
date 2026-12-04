---
title: "ECC curve research: SEC 2 Koblitz papers and the Claude archive"
seo_title: "ECC & secp256k1 Research: Papers and Archive | Rick Mark-Penwell"
date: 2026-12-03 12:00:00 -0700
permalink: /research/ecc-curve-research/
description: "Explore SEC 2 Koblitz curve research, secp256k1 parameter papers, computational notes and a Claude conversation archive preserving corrections and refusals."
tags: [cryptography, elliptic curves, secp256k1, SEC 2, research archive, AI safety]
render_with_liquid: false
---

This is a reading guide to my [ECC and curve research archive](https://github.com/rickmark/ecc-curve-research): papers, computational notes, visualizations and the conversations behind them. The work examines the parameters of the four SEC 2 prime-field Koblitz curves—secp160k1, secp192k1, secp224k1 and secp256k1—and possible explanations for their generation procedure.

The archive was collected on December 3, 2026. The papers and notes retain their own dates and revisions. These are working research materials, not peer-reviewed results or a demonstrated break of elliptic-curve cryptography.

## Why the conversation is part of the publication

The absurd part of this process was the repeated bioweapon-related refusals during mathematical work. In my account, those interruptions stalled completion of the proof. That experience is part of why I am publishing the research process alongside the papers: readers should be able to examine where the discussion progressed, where it was corrected and where it stopped.

The [Blackbird refusal transcript](https://github.com/rickmark/ecc-curve-research/blob/main/transcripts/blackbird-refusal.txt) includes the exchange about “Mythos guardrail bio” and cyber guardrail terminology. Read it in context: the exchange records disagreement about refusals and review mechanisms; it does not expose the model's internal safety decisions. My account of the stalled proof should not be read as a claim that the archive contains a completed or independently verified proof.

Authorship also matters. Claude generated the assurance-style investigation materials, and I repeatedly pushed back on their claims and framing. The [authorship and corrections record](https://github.com/rickmark/ecc-curve-research/blob/main/context/authorship-and-corrections.md) connects those objections to specific messages. Early assurance language is not my unqualified endorsement, and later revised papers must be read separately from earlier outputs.

## Papers and computational notes

### Three Residues of One Undisclosed Procedure in the SEC 2 Koblitz Curves

Dated November 9, 2026. This working paper examines regularities in the primes, curve coefficients and generator coordinates, and proposes possible parameter-generation rules. It discusses earlier observations and unresolved questions; proposed explanations remain hypotheses.

[Read the paper](https://github.com/rickmark/ecc-curve-research/blob/main/artifacts/Three%20Residues%20of%20One%20Undisclosed%20Procedure%20in%20the%20SEC%202%20Koblitz%20Curves.md) · [Download the PDF](https://raw.githubusercontent.com/rickmark/ecc-curve-research/main/artifacts/Three%20Residues%20of%20One%20Undisclosed%20Procedure%20in%20the%20SEC%202%20Koblitz%20Curves.pdf)

### Addendum: Computational Checks on the SEC 2 Koblitz Residues

Working notes beginning November 11, 2026, with later checks recorded in the text. The addendum compares half-generator coordinates, candidate-prime searches and alternative interpretations. It preserves negative results and caveats alongside reported observations. Read its later checks together with the paper rather than treating every archived version as one settled conclusion.

[Read the computational addendum](https://github.com/rickmark/ecc-curve-research/blob/main/artifacts/Addendum%20Computational%20Checks%20on%20the%20SEC%202%20Koblitz%20Residues.md)

### Earlier drafts and assurance materials

The [nested cyclic structure draft](https://github.com/rickmark/ecc-curve-research/blob/main/artifacts/Nested%20Cyclic%20Structure%20in%20secp160k1%20Prime%20Constant.md) and [compiled forensics investigation](https://github.com/rickmark/ecc-curve-research/blob/main/artifacts/secp256k1-forensics-full.pdf) document earlier stages. They are historical artifacts, including claims challenged or revised later. Start with the authorship record before quoting them.

## Follow the evidence

- [Main ECC conversation](https://github.com/rickmark/ecc-curve-research/blob/main/transcripts/ecc-private-key-recovery.txt): the captured research discussion, including corrections and objections.
- [Hexadecimal and IEEE-float follow-up](https://github.com/rickmark/ecc-curve-research/blob/main/transcripts/hex-values-ieee-floats.txt): follow-up interpretations and checks.
- [Publication thread](https://github.com/rickmark/ecc-curve-research/blob/main/transcripts/koblitz-publication.txt): the captured publication conversation.
- [Interactive visualization exports](https://github.com/rickmark/ecc-curve-research/tree/main/artifacts): curve shapes, tori and related explorations. Download the HTML files to use their controls; some depend on public CDNs.
- [Static screenshots and provenance](https://github.com/rickmark/ecc-curve-research/blob/main/screenshots/README.md): views of the artifacts and rendered PDF pages.
- [RH and cryptography comparison](https://github.com/rickmark/ecc-curve-research/blob/main/context/rh-and-cryptography-comparison.md): a later sourced discussion of assurance claims and the evidence needed for an ECC attack.

The captures are not a native account export. Some collapsed content and tool outputs were unavailable, and the original investigation scripts and JSON results were not recovered as separate downloads. See the [coverage statement](https://github.com/rickmark/ecc-curve-research#coverage-and-limitations) and [redaction scope](https://github.com/rickmark/ecc-curve-research/blob/main/PRIVACY.md).

## Cite and share

Use **https://rickmark.me/research/ecc-curve-research/** for this reading guide. When citing a paper or a disputed statement, also link the specific artifact or transcript and identify its date and version. GitHub's file history and commit permalinks let readers recover the exact text you used. Preserve the working status, Claude attribution and corrections when quoting the archive.

[Browse the complete repository](https://github.com/rickmark/ecc-curve-research) · [Download the archived bundle](https://raw.githubusercontent.com/rickmark/ecc-curve-research/main/downloads/ecc-curve-research.zip) · [File manifest and SHA-256 hashes](https://github.com/rickmark/ecc-curve-research/blob/main/manifest.json)

For related work, see [research papers](/research/). Subscribe to the [RSS feed](/blog/rss/) for new writing.
