---
title: "Plagiarism Without a Plagiarist"
seo_title: "Provenance Erasure in AI Quality Pipelines | Rick Mark-Penwell"
date: "2026-12-24 03:00:00 -0700"
description: "In November 2026 a model was credited as a collaborator on the Riemann hypothesis and as the sole author of a VP != VNP paper. I was accused of the inverse. Both are the same question from opposite ends, and only one direction has an answer."
tags:
  - AI
  - accountability
render_with_liquid: false
last_modified_at: 2026-12-24
references:
  - alpoge-grh-2026
  - anthropic-formal-math
  - claude-vp-vnp-2026
  - {"title": "Why I Was Looking", "url": "/blog/why-i-was-looking/", "type": "post"}
  - {"title": "Who Do You Fund When Nobody Is the Author?", "url": "/blog/who-do-you-fund/", "type": "post"}
  - {"title": "Harm Without a Villain", "url": "/blog/harm-without-a-villain/", "type": "post"}
---

*Second of four. The first, [Why I Was Looking](/blog/why-i-was-looking/), is the narrow case: how one piece of my own work came about, and how I can show it. This one is the structural question that case raises. The third, [Who Do You Fund When Nobody Is the Author?](/blog/who-do-you-fund/), is what it costs, and the fourth, [Harm Without a Villain](/blog/harm-without-a-villain/), is how the pieces combine.*

Two things happened in November 2026, within a week of each other.

On 20 November, Levent Alpöge announced a proof of the Riemann hypothesis and the generalized Riemann hypothesis for Dirichlet L-functions, found with Anthropic's Claude. The proof went out as a Lean development of roughly 175,000 files. Michael Rubinstein at Waterloo reported the following day that it compiled clean, rested only on Lean's standard axioms, and was accepted by an independent kernel. Five days later a much shorter Lean version followed from Luke Sernau and colleagues at Anthropic, also with Claude. Alpöge described the model as having moved past his own contributions as they closed in on it.

Three days after the first announcement, Anthropic published a paper of around seventy pages claiming that VP is not equal to VNP. Its only listed author is "Claude (Anthropic)." It ships with a Lean 4 formalization, and the README states that no human mathematician has checked the proof.

That is a model credited as a collaborator, and then a model credited as an author, out loud and on purpose, inside of a week.

In the same month, I was accused of the inverse. I sent a cryptanalysis preprint to a number of academics and one of them wrote back to ask whether an AI had handed me the pattern out of its training data. That question deserved a real answer and I gave one; the details of why I was looking at those curves at all are in the [first post](/blog/why-i-was-looking/). What I want to sit with here is the shape of the two events next to each other.

They are the same question from opposite ends. When a human and a model produce something together, who is the author? The field now has a confident answer when the model is the one being credited — put it in the author line, machine-check the result, publish. It has no answer at all when the contribution runs the other way.

## The pipeline is old. The output is not.

Quality analysis feeding forward into the next version is not new and not sinister. Software has worked this way for decades: something fails, the failure gets flagged, somebody reviews it, the next release handles it better. Nobody has ever called that plagiarism, and nobody should, because what came out the far end was a bug fix or a ranking tweak. There was nothing in it that could be mistaken for authorship.

What is new is the fidelity of the output. For the first time the thing emerging from that loop is cogent and nuanced enough to read as authored, and specific enough that a reader could believe a particular person's insight is sitting inside it. The process has not changed. The resolution of the product has. And at this resolution, the same uncontroversial pipeline can produce something with the shape of plagiarism and no plagiarist anywhere in it. No intent, no act, nobody who decided to take anything — and provenance gone all the same.

That is the thing I think is worth naming. Not credit-taking. Credit implies a claimant, somebody who stands up and says *I did this*, and the system does no such thing. The failure is provenance erasure, which is both more precise and worse, because there is nobody to argue with.

## What I can actually show, and what I cannot

I have a documented case of my own, and I want to state it at exactly its strength and not a notch above.

I hit a refusal on a dual-use security question. I asked for that exchange to be reviewed, and when I was asked whether the transcript could be shared, I agreed. That sequence is real, it is dated, and I can evidence it from my own records.

What I cannot evidence, and am not claiming, is that anything from that conversation travelled anywhere. Consenting to share a flagged conversation routes it into safety and quality review, which is not the same pipeline as the one that trains capability, and one shared transcript does not put a line of reasoning into a model's weights. The pathway from flagged interaction to future behaviour is conceivable in principle. Its use in my case is not demonstrated, and I am not in a position to demonstrate it. The timing is striking and the timing is not evidence.

I would rather publish that at its real strength than at a stronger one I would have to retreat from. The argument does not need my case to be proven. It needs my case to be *possible*, and to be ordinary.

## Where the signal actually is

Here is why I think this is more than a curiosity about one person's chat logs.

The most valuable material in any review loop is the hard case. Not the thousandth routine request, but the moment a capable person runs into a boundary and works through it. That is where evaluation gets its teeth and where improvement has the most room. It is also, precisely, where original intellectual work lives.

The argument we have been having about AI and attribution is the diffuse one — the artistic-credit fight, millions of inputs, no single author, synthesis across a whole corpus. Reasonable people disagree about that and the accounting really is impossible. What I am pointing at is sharper. If the highest-value signal sits at the edges of human understanding, then the question stops being about a corpus and starts being about particular researchers' hardest and most original moments, individually identifiable, flowing through a process that is working exactly as designed and retains no record of whose moment it was.

I want to be fair to the counterargument, because it is a real one. All research is built on uncredited work. Every proof stands on textbooks whose authors are not in the acknowledgements, and a world of aggressive provenance claims over every contributed idea would choke the commons it feeds. Nobody cites the person who taught them modular arithmetic. That has always been true and it has always been fine.

What makes this different is specificity and asymmetry. The textbook writer is cited somewhere, once, by somebody. And when the contribution flows the other way — from the model into the human's work — the field has just demonstrated, twice in a week, that it knows exactly how to put a name on it.

[The third post](/blog/who-do-you-fund/) is about what that asymmetry does to the money.
