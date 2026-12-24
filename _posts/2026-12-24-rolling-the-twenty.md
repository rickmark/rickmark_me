---
title: "WIP: Rolling the Twenty"
seo_title: "Can a Model Make the Out-of-Distribution Leap? | Rick Mark-Penwell"
date: "2026-12-24 04:22:00 -0700"
description: "A working draft on whether a model can make the out-of-distribution leap itself, or whether generating implausible candidates at scale and pruning hard is a working substitute for intuition."
tags:
  - working draft
  - AI
  - accountability
render_with_liquid: false
last_modified_at: 2026-12-24
references:
  - {"title": "Why I Was Looking", "url": "/blog/why-i-was-looking/", "type": "post"}
  - {"title": "Harm Without a Villain", "url": "/blog/harm-without-a-villain/", "type": "post"}
---

*Working draft.* See [About 'WIP'](/blog/about-wip/). I have not yet read the research this argument needs to be tested against, so nothing is cited here and the thesis may change when I have.

*Fifth of six. [Four](/blog/harm-without-a-villain/) ended on a condition: if the
out-of-distribution leap remains something humans supply and models consolidate, the
system is taxing the one input it cannot generate. This post is about whether that
condition holds.*

The leap I mean is specific. Not an inference, not a synthesis, not a well-supported
conclusion drawn quickly from a large body of evidence — models are better at all three
than I am. I mean the jump to something that sounds absurd until you have spent a long
time reasoning about it, and that then turns out to have structure. The claim that gets
you told you will look foolish, because the evidence separating you from a crank does not
exist yet.

My own small example is in [the first post](/blog/why-i-was-looking/): four curves on one
page, a shared block of bits, and the thought that it only makes sense as the residue of
something larger. That thought was not supported when I had it. It was supported later.

## The uncomfortable thesis

Here is the version of this I actually believe, and it is less flattering to humans than
the framing above.

Human reasoning at the frontier appears to run at an effective temperature far above
anything we would use for ordinary analysis. We generate ideas that mostly fail on
contact, and then we reduce hard. The hit rate is terrible. The process is cheap enough
that a terrible hit rate is affordable, and serial enough that we only ever hold one
improbable idea at a time.

A sufficiently large model can be run hot and still return something coherent. Scale buys
usable temperature. And at that point the difference might not be a different kind of
cognition at all — it might be the same move, done in parallel and expensively: generate
the implausible candidates *en masse*, then prune fast and hard.

A human rolls a six-sided die. One improbable intuition at a time, cheaply, serially. A
frontier model rolls a twenty-sided one, many at once, at considerable cost. The same
game with more faces, hitting the rare roll more often by rolling more, with a sharper
filter behind it. Not a different engine. A bigger dice roll.

If that is right, then the recent run of results is not evidence that machines have
acquired intuition. It is evidence that brute force at sufficient scale is a working
substitute for it — which is a more interesting claim, and a more testable one.

## Why I might be wrong, and want to be shown

Three places this breaks, which is why the literature matters more than my intuition:

The temperature story may simply not survive measurement. There is work directly testing
whether the temperature parameter does what everyone assumes it does for creative output,
and my understanding is that it complicates the picture rather than confirming it. If
sampling temperature is not the mechanism, the dice metaphor is just a metaphor.

The pruning may be the whole trick. Generating absurd candidates is easy; knowing which
absurd candidate has structure is the entire problem. If the filter is doing the work,
then "roll more dice" describes nothing interesting and the real question is what the
filter knows.

And the frame may be backwards. Perhaps the human move is not a high-temperature roll at
all, but something far more constrained, with the appearance of randomness coming from our
inability to introspect on it.

## What follows if it is right

Two things, and they pull against each other.

The hopeful one: if the leap is reducible to generate-and-reduce at scale, then it is not
a faculty that can be exhausted by consuming human output, and the frontier-erosion worry
in post four has a ceiling. The machine would not need our intuitions, because it could
manufacture its own badly and cheaply, which is all anyone does.

The sobering one: they will keep outpacing us. A D20 beats a D6 at finding the rare roll,
reliably, by arithmetic. That is not a tragedy, and I want to say so plainly after four
posts of describing a cost. **It is not necessarily bad that they outpace us, so long as
alignment keeps arriving.** The whole weight of the thing rests on that clause, which is
why [the last post](/blog/cheaper-to-check-than-to-fake/) is about what happens when verification gets cheap.
