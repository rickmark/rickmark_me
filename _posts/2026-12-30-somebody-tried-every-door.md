---
title: "Somebody Tried Every Door on December 30"
seo_title: "Sign-in Attempts on AudienceKit, December 30, 2026 | Rick Mark-Penwell"
date: "2026-12-30 23:15:00 -0700"
description: "A script tried every way to sign in to the AudienceKit API on December 30. None of it worked. Here’s what the logs show and what they don’t."
tags: [security, AudienceKit, incident report]
render_with_liquid: false
---

At 3:50 in the morning on December 30, a script started trying to sign in to the AudienceKit API. It sent 331 requests in about five seconds. It came back at 6:38 AM with 401 more, at 10:03 PM with 472, and at 11:01 PM with another 359.

None of them worked. I’ve found no sign that anyone’s account or data was accessed.

**Update, December 31:** Alibaba Cloud, which hosts the address the script came from, reviewed my report and confirmed that it’s valid. I’ve also added the 11:01 PM round, which came in after I wrote this.

## What it tried

The script came from a cloud-hosted address in Japan. It tried every kind of sign-in we offer: Facebook, Google, Apple, partner apps, services and the codes we give to app reviewers. It also went looking for contact and notification addresses, and some of its requests still had `[object Object]` where a real value should have been. That’s what you get when a script fills in its own blanks badly.

Of the 1,563 requests, 1,177 went to the sign-in service. Our limits turned away 699 of those. The rest were malformed or unauthorized.

Thirty-nine minutes after the first burst failed, a different cloud address, this one in Germany, tried three similar requests. It used the same generic client name and went to the same contact and notification addresses. It could be the same person trying another tool. I can’t prove that from three requests.

## How I read it

As a security engineer, I read four rounds against every sign-in method as deliberate. Nobody ends up there by accident. In my view it was an attempt to get at data the person had no right to.

That’s my judgment, and the logs don’t tell me who it was. Some of the requests would also fit somebody hunting for a way to send spam.

## The crawler

There was other traffic that week. From December 26 to December 30, a crawler calling itself `reddict-research/0.2`, with a link to reddict.agency, made 222 requests for public pages on audiencekit.com. It read the blog, the contact page and the terms, and it looked for pages about the team and the founders.

Anyone can give a crawler any name, so I haven’t confirmed who ran it. It never went to the sign-in service, and I’ve found no evidence connecting it to the script.

## What changed

We added another limit on sign-in requests that night, ahead of our servers. We kept the records and I reported the traffic to the companies hosting it.

Alibaba Cloud wrote back at 12:39 AM on December 31. It had verified the report and said it would notify the party responsible to stop. It didn’t say who that is, or that they have stopped.

The [AudienceKit incident report](https://audiencekit.com/blog/sign-in-attempts-december-30/) has the short version. If you know something about this traffic, write to me.
