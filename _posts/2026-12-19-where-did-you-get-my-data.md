---
title: "The One Condition I Put on Giving My Work Away"
date: "2026-12-19 23:30:00 -0700"
description: "Why I insist on the MIT notice, how I traced my IPSW checksums into AppleDB, and where the evidence ends for my other projects."
tags: [open data, attribution, Apple Knowledge, AudienceKit]
render_with_liquid: false
---

Four years after I asked AppleDB to tell people where it got its data, I sat down to update Apple Knowledge. Guess which database I ended up pulling data from.

AppleDB.

I wanted to fill in the names, chips, board configurations and release dates for 101 product identifiers in Apple’s software update catalog that didn’t have a corresponding device file in [Apple Knowledge](/blog/apple-knowledge-device-inventory/). AppleDB had all 101. Some of those boards were already in our own `cores.yaml`. If I put the two files side by side and they agree, how many sources do I have?

That depends on who got what from whom. I have a fairly good example of why I care.

## What I agreed to

If I take somebody’s MIT-licensed work, distribute a substantial portion of it and deliberately leave out the notices I agreed to keep, I can’t point to the first paragraph of the license as my permission and pretend the next one doesn’t exist. If that’s my only permission and I need it to distribute the work, I’m distributing it without permission. In plain English, I call that theft. I’d apply that standard to my own import of AppleDB tomorrow morning.

Here’s the condition in the [MIT license](https://opensource.org/license/mit).

> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

You can comply with that condition without putting my face on your website. You can also put my face on your website and leave the required notices out of every copy you ship. I’d take the first deal.

The legal question is whether a particular act of copying or distribution falls outside the license and infringes copyright. In [*Jacobsen v. Katzer*](https://caselaw.findlaw.com/court/us-federal-circuit/1189790.html), a federal appeals court held that conditions in the Artistic License could be enforced through copyright law. The court sent the case back for further proceedings. That decision concerned a different license. It explains why I take conditions seriously even when the price is zero.

There’s a question I have to answer before I get that far. What, exactly, did somebody copy that I had the right to license? [Copyright doesn’t cover facts](https://www.copyright.gov/help/faq/faq-protect.html). I can use a checksum to trace where data went without claiming I own the number.

## The checksum on my Synology

In 2022 I spent weeks downloading and processing Apple firmware images, the files with the `.ipsw` extension. One of the things I did on my Synology was calculate SHA-512 checksums. I couldn’t get those values from Apple for the files I was indexing, so I published them myself.

Here’s [my April 24 commit](https://github.com/hack-different/apple-knowledge/commit/63e5685e2818ad47d8430e247b23eb46597b7af6). I called it “More hashes.” Apparently I wasn’t anticipating having to write this article.

Take the original iPhone restore image for build `1A543a`. You can find the same 128 hexadecimal characters under `sha2-512` in [Apple Knowledge](https://github.com/hack-different/apple-knowledge/blob/d4ae0dd9cc167c485ba8c7a6a255763dd00f6e7c/_data/ipsw.yaml) and [AppleDB](https://github.com/littlebyteorg/appledb/blob/711ad1b270934c6872ef780c69e09553b77723f8/osFiles/iOS/1x%20-%201.0.x/1A543a.json). Anyone who downloads the same file and runs the same calculation should get exactly that answer. So I asked.

On [August 3, 2022](https://discord.com/channels/708126869299527701/951254673405378620/1004505896447127753), in LittleByte’s `#appledb` channel, I pointed out that I’d calculated the SHA-512 values myself. Aaron tagged emiyl, who [replied](https://discord.com/channels/708126869299527701/951254673405378620/1004537157018460251) that they hadn’t realized I’d done the calculation. They [explained](https://discord.com/channels/708126869299527701/951254673405378620/1004537223812759572) that they had obtained other hashes from HTTP headers and assumed Apple served this one too. Those links require access to LittleByte.

I was worried about what would happen the first time somebody fixed a mistake in one copy. Which project would they send the correction to? How would the other one find out?

Sometimes the most interesting thing about a checksum is that it’s wrong. In [a separate AppleDB correction](https://github.com/littlebyteorg/appledb/commit/824f7bb8884762ae3ae16522c88f0681951ed374), a contributor traced one bad SHA-256 value to the first 4,127,195,136 bytes of a 4,448,220,779-byte download. The contributor identified Apple Knowledge as the likely source of four incorrect values. Two people can easily download the same file. If two catalogs share a checksum for the same incomplete download, I want to know how the error traveled.

## What happened to the credits?

I went back to the [May 18, 2022 AppleDB commit called “add hashes”](https://github.com/littlebyteorg/appledb/commit/a29e3d46340d73e76997aaa6aaaf20a4085d852a). I compared every added `sha2-512` value in [the diff](https://github.com/littlebyteorg/appledb/commit/a29e3d46340d73e76997aaa6aaaf20a4085d852a.diff) with the values in [Apple Knowledge’s May 7 IPSW file](https://github.com/hack-different/apple-knowledge/blob/9354afa57dc786b17ab89323e6286520b1b87375/_data/ipsw.yaml).

**All 475 entries matched.** Some values appear more than once. Counting each value once, all 438 were among the 460 distinct SHA-512 values in our earlier file. You can [download the comparison (CSV)](/assets/data/apple-knowledge/ipsw-matches-2022.csv). Each row pairs an AppleDB file with every Apple Knowledge filename that had the same checksum. This measures overlap. It can’t tell us how each value got there.

Now look at the first six lines of our YAML file. We credited `ipsw.me` and `ipsw.dev` there. Our [separate project credits file](https://github.com/hack-different/apple-knowledge/blob/9354afa57dc786b17ab89323e6286520b1b87375/_data/credits.yaml) listed six contributors under Apple Knowledge, including me. Our [credits page](https://github.com/hack-different/apple-knowledge/blob/9354afa57dc786b17ab89323e6286520b1b87375/CREDITS.md) read that list.

I found no corresponding credits in the changes that added the hashes. I also found no deletion of a credits section in that diff. That distinction matters to me. I can show you a publication that carried the values without the accompanying credit fields. I can’t show you somebody selecting six names and hitting Delete. And the question of where the contributor list went is separate from whether the required license notices accompanied the distribution.

## I sent them the code, too

I wanted AppleDB to use our work. I wrote [the pull request that added our apple-data package](https://github.com/littlebyteorg/appledb/pull/56). They merged it. I wanted somebody who knew more about a particular phone than I did to be able to fix a record once and have both projects benefit.

By [August 4](https://github.com/littlebyteorg/appledb/blob/f51dc4ae1e57ea026987cec12a761b2383bc13ff/README.md), AppleDB’s README credited Apple Knowledge and the package. The credit was already there when I [asked on August 24](https://discord.com/channels/708126869299527701/951254673405378620/1011921279936376892) for the copyright and permission notice to travel with the data.

The [README in April](https://github.com/hack-different/apple-knowledge/blob/63e5685e2818ad47d8430e247b23eb46597b7af6/README.md#license) already said the code and data were MIT licensed. On [August 25](https://github.com/hack-different/apple-knowledge/commit/275126ed496771eede0c8816299aa467e9be50eb) we added a standalone license file. Our [license](https://github.com/hack-different/apple-knowledge/blob/d4ae0dd9cc167c485ba8c7a6a255763dd00f6e7c/LICENSE) begins “Copyright 2021 Rick Mark, Hack Different, et. al.” I care about the last two words as much as I care about the first two names. Who’s “et al.”? We kept a list.

On the morning of August 24 I submitted [a credits generator](https://github.com/littlebyteorg/appledb/pull/78/files) that read the contributor list from Apple Knowledge. [The pull request](https://github.com/littlebyteorg/appledb/pull/78) stayed open until May 27, 2025, when it was closed without merging. I found no explanation in the discussion.

As of December 19, 2026, [AppleDB’s credits page](https://appledb.dev/credits.html) lists Hack Different. I couldn’t find my name there or a list identifying who contributed the Apple Knowledge data. [AppleDB’s license](https://github.com/littlebyteorg/appledb/blob/711ad1b270934c6872ef780c69e09553b77723f8/LICENSE) names emiyl. I still want our notice included alongside theirs. I can document what I asked for and what’s there today. I can’t tell you why they closed the pull request.

So here’s what would resolve the MIT question for me. Identify the version of our work that went into AppleDB, show which portions remain in the distributed files and show me where the notices went with them. A link to the right file could answer that last question. The absence of my name on a credits page can’t.

That leaves me with a fairly obvious obligation now that I’m importing their work. My draft update includes AppleDB’s license, the source of the export and a way to reproduce the import. I want the next person who opens the file to know which way the data traveled. In this case it’s been both ways.

## What does this have to do with a drag show?

The MIT question ends here. I kept the source of Hot Mess and AudienceKit private. To make a claim about either product, I first have to show that somebody used work I own and establish what permission, if any, they had.

In my Git history, the January 12, 2017 commit `e05efb84` introduces event import. On April 1 I committed “hot mess models.” A week later I committed “Initial audience kit version.” I’ve spent much of the intervening decade trying to keep track of [who’s throwing a party, where it is and when to show up](/blog/why-im-still-talking-about-it/).

[Hot Mess](https://hotmess.social) is the queer nightlife app. [AudienceKit](https://audiencekit.com) is the more general system behind it. When I came across [TheGayCal](https://thegaycal.com/about), I recognized the arrangement. Its own description calls it one audience on a shared catalog, [TheEventDB](https://theeventdb.com/).

Did any of the records I spent years assembling make their way into that catalog?

I don’t have an answer yet. TheGayCal describes community submissions, moderation and imports from URLs and flyers. If a promoter posts a flyer and two calendars list the same Friday night show, I’d be more concerned if they disagreed about the time. I didn’t find a credit to me or AudienceKit on the pages I reviewed. I also haven’t established that either site used our data, or found a connection between their operators and AppleDB.

What I’d like to see for a particular event is the original submission or source URL, when it was imported and what changed afterward. An unusual correction that appeared in both places in the same order would give me something to follow up on. A shared identifier that originated inside AudienceKit would be more useful still.

## GuyDar and the poster on the wall

Suppose you find one of our posters in a bar in Salt Lake City. You take out your phone, scan the code and end up in that venue’s chat. Here’s a question I can answer down to the minute. When did that link make it into both our web and iPhone code?

Our [dated Hot Mess record, pages 1–2](https://hotmess.social/record/hot-mess-dated-record.pdf#page=2) puts the printable venue poster on October 20, 2026. On October 24 at 23:12 UTC, we merged the web change for `/v/{code}`. The iOS change followed at 23:13. On October 29 we merged Add to Calendar and calendar subscriptions. Those are merge times. A person standing in a bar still had to get the update.

[GuyDar](https://guydar.com/) caught my attention because it brings together a map, chat, events and places in the same city. [GuyDar LLC’s terms](https://guydar.com/terms.html) give a Salt Lake City address and an effective date of November 9. Our [Hot Mess homepage](https://hotmess.social/) refers to another app launching on November 7 with venue posters, short links and calendar features. It doesn’t name the app. I haven’t verified that the announcement refers to GuyDar.

The thing I’d want to put next to our poster is a dated copy of theirs, if one exists. Where did the code take you? Did it carry a venue identifier we assigned? Did the artwork include anything we drew or wrote? Those are questions a photograph of a poster and the link it encodes could actually answer.

## Velvet and OptiSigns, five days apart

The first TV screen we built for Velvet didn’t have a TV app running on it. An iPad at the door drove a second display. The person working the door could keep using the iPad while the audience saw who was on stage and who was up next.

My October 11 commit, `9bbbb14f`, was called “Show tonight’s lineup on a screen plugged into Velvet’s iPad.” We [submitted Velvet for review](https://audiencekit.com/blog/staff-apps-1-0/) on October 13. On October 16, OptiSigns [created a guide](https://support.optisigns.com/api/v2/help_center/en-us/articles/56498391179667.json) for putting Eventbrite events on a screen. That’s the five-day interval that got my attention.

Now follow the QR code. In [Velvet’s review example, page 17](https://hotmess.social/record/velvet-app-review.pdf#page=17), it gets you into the room’s conversation. In [OptiSigns’ example](https://support.optisigns.com/hc/en-us/articles/56498391179667-How-to-Use-the-Eventbrite-Events-App), it takes you to Eventbrite to get a ticket.

When we [laid out the full timeline](https://hotmess.social/record/velvet-display/), some dates ran the other way. OptiSigns had documented QR interaction in 2022 and event schedules in 2024. Our live AirPlay stream came on October 24, eight days after their guide. I can date the guide. I can’t tell you when their engineers started work from the date somebody took a screenshot.

I’ve [asked Apple to account for access to my work during review](/blog/why-im-still-talking-about-it/). That’s a question for Apple. Nothing in this timeline shows that Apple gave OptiSigns access to Velvet or that either team copied the other’s work.

## The pattern I can document

When I talk about my long-running concerns about IP theft, this is the part I keep coming back to. I can spend weeks assembling a dataset, give people a way to use it, and still find myself four years later digging through Discord to explain which part of the work I did. With Hot Mess I’m asking the same question about a product whose source I kept private. I owe the people who built another calendar the same care I wanted somebody to take with my work.

I’d like AppleDB to carry the original notice and link the people behind the data. I’d like to hear from TheEventDB about whether it has ever imported listings from Hot Mess or AudienceKit, directly or through another feed. If the answer is no, that belongs in this record too. For GuyDar and OptiSigns, I’d welcome dated examples of the earliest versions. I’ve published mine so people can check my dates, too.

And if you’re looking at an Apple Knowledge record I’ve just imported and wondering who to thank or where to send a correction, you shouldn’t have to find me on Discord to ask.
