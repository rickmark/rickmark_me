---
title: "Who Do You Fund When Nobody Is the Author?"
seo_title: "Attribution, Priority and Research Investment | Rick Mark-Penwell"
date: "2026-12-24 03:30:00 -0700"
description: "Every mechanism we use to decide where research money goes resolves to a name. If provenance evaporates at the abstraction layer, the signal that tells us whom to fund goes with it. A market-failure argument, not a moral one."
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
  - {"title": "Harm Without a Villain", "url": "/blog/harm-without-a-villain/", "type": "post"}
---

*Third of four. The first, [Why I Was Looking](/blog/why-i-was-looking/), is one documented case. The second, [Plagiarism Without a Plagiarist](/blog/plagiarism-without-a-plagiarist/), is the structural problem it illustrates: a review-and-improvement pipeline that is working as designed and keeps no record of whose insight went through it. This is the part I think gets least attention, which is what that does to money. The fourth, [Harm Without a Villain](/blog/harm-without-a-villain/), is how it all combines.*

Strip the ethics out of the attribution argument for a moment and look at it as a capital allocation problem.

Every mechanism a society uses to decide where research money goes resolves, in the end, to a name. Grant committees fund principal investigators. Tenure rests on a publication record. Hiring rests on what you can show you did. Venture capital backs founders with a track record. Prizes go to people. Citation counts, h-indices, patent assignments, first-to-file: crude instruments, all of them, and every one of them an answer to the same question. *Who did this?*

Priority is the oldest incentive structure in science. Newton and Leibniz fought over it. The patent system is built on it. It is a blunt and frequently unjust mechanism, and it is also the mechanism that makes private investment in discovery rational, because it is the only way a funder can tell the difference between a person who produces insight and a person who is nearby when insight happens.

Now remove it.

If original work can pass through an abstraction layer and come out the far side as ambient capability — correct, useful, beautifully expressed, and attached to nobody — then the signal that tells a funder where to put money has been deleted. Not corrupted. Deleted. The returns accrue to whoever operates the layer, because they are the only identifiable party left in the transaction.

## The failure is under-supply, not unfairness

The thing I would want a sceptical reader to take seriously is that this is not primarily a complaint about fairness. It is an argument about supply.

A researcher who notices that their hardest reasoning becomes ambient has a rational response available, and it is not to complain. It is to stop putting that reasoning anywhere it can be absorbed. Keep the good problem offline. Work it on paper. Publish the result without the path to it. Don't take the dual-use question to a system that will flag it, don't work the edge case where the interesting failure lives, don't be the person whose hardest moment becomes somebody else's training signal.

That is the cost. Not that an individual goes uncredited, which is survivable, but that the input the whole system most needs — a capable person working at the boundary of what is understood — gets withheld by exactly the people most capable of supplying it. The commons thins at the top.

And the incentive to withhold scales with how good the layer gets. When the output was a bug fix, nobody cared. When the output can be an author line on a seventy-page proof, the calculation changes for anyone who makes a living on being identifiable.

## I am the worked example, which is uncomfortable

I have no degree. I never went to college. What I have instead of a credential is a dated, checkable record: posts with timestamps, repositories with commit history, verification code anyone can run, and a public trail of corrections both given and received. When somebody asks whether I am a person who does this work or a person who typed a prompt, that record is my entire answer. It is the [first post](/blog/why-i-was-looking/) in this series.

So I have an obvious interest here and I would rather name it than have it noticed. Provenance is not an abstraction to me; it is the only instrument I own. If the norm becomes that original contribution is ambient and unattributed, people with institutional credentials still have institutions. People like me have nothing to point at.

That is a reason to be suspicious of my argument, not a reason to dismiss it. It is also the reason I can see the mechanism clearly.

## What a fix might look like, tentatively

I do not have an implementation and I am not going to pretend the accounting is easy, because it is not.

The honest version of what I would want is modest. Provenance records at the point of flagging, so that a contribution routed into review carries a note of where it came from. Attribution or citation when a specific contribution is identifiable, which will often be never, and that is fine. And, most simply, a norm: if a model's contribution to a result is significant enough to earn an author line, then a user's contribution to a model is significant enough to earn a footnote. The field has just shown it can do the first. It has not tried the second.

The counterarguments are good and I will put them fairly. The accounting may genuinely be impossible — one conversation among hundreds of millions, with no clean way to trace influence through training even in principle. Aggressive provenance claims over contributed ideas could do more damage than the erasure does, and the history of expansive intellectual-property claims is not encouraging. All research has always built on uncredited work. And a system that had to track the origin of every improvement might simply stop improving.

I find the last of those the strongest, and I still think the question has to be asked, because the alternative is answering it by default. We are, right now, building the thing that decides it. Deciding by inaction is also deciding.

[The fourth post](/blog/harm-without-a-villain/) traces one person through all three components at once.

The narrow version of all this is one person's cryptanalysis paper and whether he can prove he thought of it himself. That part I can answer, and I have. The broader version is whether a society that funds discovery by name can keep funding it once the names stop surviving the pipeline. I do not know the answer. I would like the people building the pipeline to be asked the question while it is still being built.
