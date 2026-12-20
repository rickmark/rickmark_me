---
title: "Team t8012 and the Apple T2: A retrospective on Mac restoration and research"
date: "2026-12-19 22:00:00 -0700"
description: "A retrospective on Team t8012, from three Mac restoration proposals in 2019 to the 2020 T2 research and its later use in Tamarin-C."
research: true
tags: [retrospective, Apple security]
export_bibtex: true
render_with_liquid: false
references:
  - restore298
  - restore300
  - t8012-team
  - checkra1n
  - lovejoy-t2
  - tamarin-credit
---

*Retrospective · A participant’s account based on public project records. I published some of the original material as Rick Mark.*

One of the last questions I asked about restoring the T2 in a Mac was whether the software should check for an Apple logo.

The Mac had a display. The device the restoration software was talking to was a separate processor inside that Mac. Why should the absence of a logo in its software bundle get in the way of recovery?

That question survives in a [pull request discussion from December 2019](https://github.com/libimobiledevice/idevicerestore/pull/300). It captures a practical problem that ran through our work. A tool written for one family of Apple devices carried assumptions about what a device looked like. Putting a related processor inside a computer exposed those assumptions.

## Three proposals and one closed issue

On November 26, 2019, I opened [idevicerestore issue 298](https://github.com/libimobiledevice/idevicerestore/issues/298). My opening assessment was that adding T2 support should be trivial. Eight days later I linked proposals across three projects.

| Project | What I proposed |
| --- | --- |
| [libirecovery #55](https://github.com/libimobiledevice/libirecovery/pull/55) | Recognize Apple T2 processors. |
| [usbmuxd #128](https://github.com/libimobiledevice/usbmuxd/pull/128) | Account for the T2 in recovery mode. |
| [idevicerestore #300](https://github.com/libimobiledevice/idevicerestore/pull/300) | Let restoration proceed for devices without their own screen. |

On December 4, I reported a successful restore in the issue. Later that month, when I followed up about the logo check, the maintainer, Nikias Bassen, pointed me to [a simpler change](https://github.com/libimobiledevice/idevicerestore/commit/8207daaa2ac3cb3a5107aae6aefee8ecbe39b6d4). On December 27, he marked the work complete in the original discussion.

### What the merge buttons miss

GitHub records all three pull requests as unmerged. The upstream histories tell a more complete story. Three commits carry my name as author.

- In libirecovery, [d90d4af](https://github.com/libimobiledevice/libirecovery/commit/d90d4af50af321cf491a2e305d6b1999f9aee35c) added T2 support. [db36196](https://github.com/libimobiledevice/libirecovery/commit/db36196d8d9db5a1f92e6934cf931cd00a6ead2d) updated the names and added the 16-inch MacBook Pro.
- In usbmuxd, [ec5ff91](https://github.com/libimobiledevice/usbmuxd/commit/ec5ff91cfabd30637f8af8f5c79baf4d7818ce57) added support for the T2 in restore mode.

Bassen authored the fourth change, [8207daa in idevicerestore](https://github.com/libimobiledevice/idevicerestore/commit/8207daaa2ac3cb3a5107aae6aefee8ecbe39b6d4). Counting merged pull requests would miss all three of my commits. Crediting the entire restoration fix to me would erase his contribution. The distinction matters when reconstructing a collaboration from GitHub years later.

## Who did what on Team t8012

Recovery mattered to the research because a team experimenting with a machine needs a way to return it to a known state. The restoration issue documents one piece of that work. The [team’s own account](https://t8012.dev/) describes a wider collaboration.

- **axi0mX** published checkm8, the discovery on which the T2 work depended.
- **aunali1** worked on hardware analysis, Linux support and the bridgeOS development environment.
- **h0m3us3r** worked on the T2 boot ROM and the hardware debug probe.
- **mrarm** studied drivers, communication protocols and the boot process, and contributed to Linux support.
- **Rick Mark (my earlier publication name)** worked on macOS integrity, EFI and device restoration.

These are selected responsibilities from the team record. We shared work across those boundaries. The team’s T2 work reached [checkra1n](https://checkra.in/), whose credits include the four of us alongside the wider project.

## What we could tell Mac owners in 2020

My [October 6 notes](/blog/checkra1n-and-the-t2/) tried to answer two questions that sounded similar in the coverage. What could researchers examine on the T2? What did that access mean for a person’s stored documents?

The first question concerned the ability to study a processor that played a central role in the Mac’s security. The second depended on additional facts about the machine and its state. My notes explicitly separated control of the T2 from the ability to read FileVault-protected documents. That distinction is still the most important part of the article for someone interpreting the historical claims.

[9to5Mac interviewed me on October 13](https://9to5mac.com/2020/10/13/t2-exploit-team/). I speculated about who might already be using similar methods. That interview records my concerns at the time. It supplies no evidence that a particular actor used them in the field.

## What other researchers carried forward

The article now titled [ACE Controller Secrets](/blog/ace-controller-secrets/) was joint work with h0m3us3r, mrarm and aunali1. The July 2022 date on this site belongs to the republication. The original appeared on the team blog.

There is a stronger way to trace the work’s influence than counting press mentions. In the [Tamarin-C acknowledgments](https://github.com/stacksmashing/tamarin-c/tree/f8309af2d733e23cb9e7a154dad8322a8239ab00), Thomas Roth identifies the team’s discoveries and Asahi Linux’s documentation as sources for the tool’s functionality. That gives us an independent example of reuse. It does not tell us which lines came from which researcher, or how many other projects used the same information.

The restoration issue and the Tamarin-C credit preserve two different forms of contribution. One shows how a problem reached a maintainer who solved it differently. The other shows how a later researcher used information the team made public. Both are reasons to keep the discussion, the attribution and the underlying records together.

For a related example of how we preserve hardware observations, see [the Apple Knowledge repository census](/blog/apple-knowledge-device-inventory/).

*Source note. This retrospective draws on public records and my earlier writing. It is an AI-assisted reconstruction. The account is my own and has not undergone external peer review. Please [send corrections](/about/#research-contact) with a link to the relevant record.*
