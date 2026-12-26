---
title: "I saw it in a push notification. Now I can’t find it."
date: "2026-12-26 13:30:00 -0700"
description: "My mail monitor caught a change and lost the detail I needed. What a notification can prove, how a Chrome extension can fool two readers, and why I’m keeping the diff."
tags: [AI, accountability, email, macOS]
render_with_liquid: false
references:
  - {"title": "Cheaper to Check Than to Fake", "url": "/blog/cheaper-to-check-than-to-fake/", "type": "post"}
  - {"title": "Garage RAG and Claris Harbor", "url": "/blog/garage-rag-and-claris-harbor/", "type": "post"}
---

“I saw a push notification with X in it. I went looking for X and I can’t find it.”

The usual thing to do at this point is open the app, look in exactly the place the person just told you they looked, and announce that X isn’t there.

We agree. That was the second half of the sentence.

At 1:20 this afternoon I took a screenshot of a notification on my Mac. I can tell you exactly what it said, right down to the grammatical error I apparently shipped.

> **Mail Observer**
> 1 new persistent changes. Check the local mail report.

I wrote the thing that sent me the notification. I had the database. I had the message. I still couldn’t tell you which line had changed.

## Fourteen seconds

The message arrived at 12:25 p.m. At 12:48:37, Mail Observer read the source text Apple Mail returned for that message and got the same SHA-256 fingerprint it had seen before.

The local message file I have now has a creation time of 1:03:41. Fourteen seconds later, at 1:03:55, the monitor recorded a different fingerprint for the same Apple Mail ID. At 1:19:10 it got the second value again. That triggered the alert.

I checked the message bytes in the file on disk. They matched the second fingerprint.

A fresh download or a rewrite of the local copy is worth checking given those fourteen seconds. The change could have happened anywhere in the fifteen minutes between reads. I can’t tell you what the server had at either end of that interval.

Here’s the embarrassing bit. I’d gone to the trouble of reading the entire source of the message twice, and both times I threw it away.

## What I can prove

The screenshot preserves the words I saw. The database independently tells me why the monitor put them there. The earlier input that produced the first fingerprint is missing from my records because I designed the monitor that way.

My alert was a local notification about a comparison. It didn’t quote the email. If I claimed a sentence had been removed from that email, you’d be entirely justified in asking me which sentence.

That distinction is useful in other [investigations involving missing records](/blog/garage-rag-and-claris-harbor/). When the Claris Harbor listing disappeared from the App Store, I could still point to contemporary reporting about the listing. I couldn’t open the missing build and read its acknowledgements. Those are two very different questions about the same app. I have no evidence the listing and the mail event share a cause.

For the push notification case I want three things. What did the device actually display? Which item did it refer to? What did I get back when I asked for that same item later? A screenshot can settle the first question. A timestamp and a stable message ID help with the second. Saving the later response gives me something to compare. A search that comes up empty is worth recording too, including where I searched.

## I asked the computer to look at the same screen

Suppose the notification says a filing is due Friday. I open the site in Chrome and it says Thursday. I ask an AI agent to check the date for me. It opens my tab, reads the page and says Thursday.

How many times did we check the deadline?

A Chrome extension with access to that site can run a [content script](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts) that reads and changes the page. Imagine one changing “Friday” to “Thursday” in the document after the response arrives. The server can still be serving Friday. I see Thursday. An agent reading the altered document or a screenshot of that tab can quite accurately report Thursday.

I now have a second reader and exactly one observation of the deadline.

That’s one way to tamper with perception without touching the underlying record. I have no evidence an extension was involved in my Apple Mail alert. In the deadline example I’d want the response for the same filing obtained outside that browser, with the same account and revision, and a copy of what the browser displayed. If they differ, I’ve learned where to look next. I still have to rule out ordinary explanations like a stale view or a time zone conversion.

## Cheaper to check than to fake

Two days ago, in [Cheaper to Check Than to Fake](/blog/cheaper-to-check-than-to-fake/), I wrote this.

> A check only has to find one contradiction.

I’m still hopeful about the economics of that. If checking gets cheap enough, an ordinary person can afford to keep asking questions that once required a forensic investigation. And if enough people can do it, keeping a false account consistent across independent records may become more trouble than it’s worth. That’s the part of the Federation I’d like to live in.

The word doing an awful lot of work there is *independent*. If I can decide what you and your auditor both get to see, I only have to change one thing. AI makes it cheap to ask a hundred times. I’d spend the next dollar getting a second way to look.

## What I changed this afternoon

Mail Observer now saves each distinct version once, compressed in a local database. When a fingerprint changes, I can export the two inputs and a line-by-line diff. A later read tells me whether the new value persisted. Even a version that changes back before the next check gets kept if the monitor saw it.

I also discovered that two of my three inboxes had been reporting zero samples. I fixed the readers and verified 40 comparisons apiece across iCloud, Gmail and Outlook. The monitor aims to sample up to 40 messages per inbox every fifteen minutes.

Apple Mail gives me source text. Gmail gives me raw message bytes. For Outlook I have the body and selected fields, including the sender and subject. I can’t tell you whether an Outlook attachment changed from that record. And a message that drops out of the sample hasn’t thereby been deleted.

There’s a cost to my hopeful argument, too. I’ve just built a second archive of private correspondence. A sign-in link in that archive is still a sign-in link. The files have owner-only permissions, and the public report gets counts. The archive has no automatic expiry or encryption of its own. Anyone building this should decide how much history they’re willing to keep and who gets to read it.

I can’t reconstruct the first version of today’s email. I can, however, answer the person who says they saw something and now can’t find it a little better than I could this morning.

I believe you saw it. Let’s see what we can still check.
