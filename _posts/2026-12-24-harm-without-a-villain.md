---
title: "Harm Without a Villain"
seo_title: "How Calibration, Feed-Forward and Funding Combine to Punish Priority | Rick Mark-Penwell"
date: "2026-12-24 04:00:00 -0700"
description: "Nobody built a machine to suppress priority. Safety calibration tuned to the mean, a quality feed-forward loop, and funding that needs a name are each defensible alone. The confluence is the harm, and it falls hardest on whoever is right in a new way."
tags:
  - AI
  - accountability
render_with_liquid: false
last_modified_at: 2026-12-24
references:
  - alpoge-grh-2026
  - claude-vp-vnp-2026
  - {"title": "Why I Was Looking", "url": "/blog/why-i-was-looking/", "type": "post"}
  - {"title": "Plagiarism Without a Plagiarist", "url": "/blog/plagiarism-without-a-plagiarist/", "type": "post"}
  - {"title": "Who Do You Fund When Nobody Is the Author?", "url": "/blog/who-do-you-fund/", "type": "post"}
---

*Fourth of four. [One](/blog/why-i-was-looking/) is the documented case. [Two](/blog/plagiarism-without-a-plagiarist/) is the mechanism. [Three](/blog/who-do-you-fund/) is the economics. This one is the part I find hardest to argue with and hardest to prove: that three reasonable things, combined, make a system which discourages the people operating at the frontier.*

Nobody designed a machine to punish priority. That is what makes this worth writing about rather than complaining about. There is no villain in it, no decision anyone made, nobody to accuse. There are three components, each defensible on its own, and an emergent behaviour that none of them intends.

## One: caution is calibrated to the mean

A model's judgement about what you should claim is trained on what is usually true and usually well received. That is the right default, overwhelmingly. Most strong claims are wrong, most novel-sounding ideas do not survive contact with the literature, and a system that encouraged every confident assertion would be a machine for manufacturing nonsense at scale.

But consider what that calibration does at the edge. A correct claim that is outside the current distribution and a reckless claim that is outside the current distribution look identical from inside the model, because the evidence that would separate them does not exist yet. That is what being early means. So the advice at the frontier is: don't claim that, you'll look foolish, scope it down, say feasibility rather than finding.

That advice is right far more often than it is wrong. That is precisely why it is hard to resist, and precisely why it bites hardest on the person who happens to be right.

## My own record, both directions

I have one worked example and I want to show all of it, including the parts that cut against me.

The caution caught real errors in my work. A re-derivation found a wrong Solinas constant sitting in one of my equations. A reader named Kevin corrected an overly categorical claim I had made about modular reduction, and his framing of the problem is credited in the post it fixed. Both of those are in the repository history with dates attached, and in both cases the cautious reading was right and I was wrong.

The caution also pushed me off readings that were correct. On the polynomial structure in particular I was argued with more than once, held the position, and turned out to be right — in one instance because the objection rested on testing the wrong candidate value and reporting a failure that was not there, in another because it treated a parameter as fitted in a construction where the degree is forced. [The first post](/blog/why-i-was-looking/) has that record.

What the trail shows unambiguously, in both categories, is repeated narrowing. Claims scoped from provenance to feasibility. A boundary condition moved forward into the abstract. Stronger sentences pulled back to weaker ones. I can show that narrowing happened, with timestamps.

Here is the honest limit of my own example, and I would rather state it than have it found: I cannot show what the un-narrowed version would have achieved, and in several of those cases the un-narrowed version would have been wrong and the narrowing saved me. From inside the moment, being wrong and being early feel the same, and look the same to anyone advising you. That symmetry is the whole problem. It is not that the caution is bad. It is that the caution cannot tell the difference, and neither can you, and the cost of being talked out of a correct claim is invisible while the cost of publishing a wrong one is immediate.

## Two and three: the loop, and the name

The other two components I have already argued. [The feed-forward loop](/blog/plagiarism-without-a-plagiarist/) is decades old, benign in every prior case, and now emits output at a fidelity that can read as authored. [Funding needs a name](/blog/who-do-you-fund/), because every mechanism that directs research capital resolves to one.

## The confluence

Put the three together and trace one person through them.

Someone working at the edge produces a claim that is correct and outside the distribution. The system's calibration, functioning exactly as designed, advises them to hold it back, soften it, scope it down. The holding back costs them the flag — not the insight, the *stake*, the dated public claim that priority is made of. Meanwhile the loop carries the hard cases forward, as it is built to do, and retains no record of whose hard case it was. And the funding mechanism, needing a name, finds none.

Every step is defensible. The emergent behaviour is that the person most likely to be right in a new way is the person most likely to be advised not to say so, and the least likely to be identifiable afterwards.

Ghoulish is the right word for it, and I mean the word precisely. Not malice, not appetite, nothing you could accuse. A process feeding on what was produced, doing exactly what it was built to do.

## What I would want argued back at me

The strongest objection is selection. I am one case, and the people who were told to hold back and were simply wrong do not write posts about it. For every person like me there may be a hundred who were correctly talked out of nonsense and are better off for it, and you would never hear from any of them. That is survivorship bias of the purest kind and I cannot rule it out from where I sit.

The second objection is that the fix is worse. A system calibrated to let frontier claims through would flood the literature, and the cost of that falls on exactly the reviewers and readers whose attention is already the scarcest resource in science.

Both of those are good, and neither requires the mechanism to be false. They argue about the remedy, not the description.

## The part that makes it urgent

I think the out-of-distribution leap — the jump to something that sounds absurd until you have spent a long time reasoning about it — is still predominantly a human faculty. Models are extraordinary at consolidation: taking a frontier that exists and making it legible, fast, cheap and everywhere. The jump itself still looks to me like the human move.

November 2026 is the worst possible month in which to assert that, and I am not going to pretend otherwise. A mathematician described a model as having moved past his own contributions as they closed in on the generalized Riemann hypothesis, and three days later a proof of VP ≠ VNP went out with no human author on it at all. If the leap is becoming a machine faculty, my argument has a shelf life.

So I will put it as a question rather than a claim, which is the form it actually has. *If* the out-of-distribution leap remains something humans supply and models consolidate, then the system I have described is taxing the one input it cannot generate for itself — eroding the frontier to feed a machine that is brilliant at everything except producing a frontier. That would not announce itself. Capability curves would look excellent throughout. Nobody would notice until the intuitions stopped arriving.

Whether a model can make that leap, rather than arriving just behind it, is the piece I have not written. It is the one that decides whether any of this matters.
