---
title: "Sixty Days, Nine Rejections, and Why I Keep a Dated Record"
seo_title: "Velvet, App Review and a Dated Record | Rick Mark-Penwell"
date: "2026-12-12 13:00:00 -0700"
description: "Updated Dec 14: Hot Mess 3.0 approved but not released.  Velvet, the staff side of Hot Mess's \"I feel unsafe\" button, has spent 60 days in Apple's App Review with nine rejections. The dated timeline, and why I keep a public record of my work."
tags:
  - app review
  - hot mess
render_with_liquid: false
---
I've been building Hot Mess since 2014.  It's a free app for queer nightlife (bars, drag shows, the club you didn't know was two blocks away) and it has never run ads or sold anyone's data.  Velvet is the other half of it: the app the staff at those bars use when a guest taps "I feel unsafe" in Hot Mess, so someone on shift can claim the alert and actually go help.  Staff also use it to moderate their venue's chat and run the door.

Velvet first went to Apple's App Review on October 13.  Today is December 12.  That's 60 days, and in that time Apple has rejected it nine times across iPhone, iPad and Apple TV.  I want to lay out what happened, with dates, because I think it matters for every small developer.  I also want to explain why we've started keeping a public, dated record of our work in the first place.

## Update, December 14: approved, and still not released

This morning at 3:30 AM Mountain I submitted Hot Mess 3.0 for iPhone and for Mac, the same build (421016) on both.  At about 1:31 PM I got the notice that the iPhone version was In Review.  About five minutes later, at about 1:36 PM, Apple told me "Version 3.0 has been approved."

![iPhone lock screen at 13:39 on Monday, December 14: "Hot Mess - LGBT Nightlife Submission: Version 3.0 has been approved" (3 minutes ago), and "The status of version 3.0 has changed to In Review" (8 minutes ago)](/assets/images/sixty-days-nine-rejections-dated-record/hot-mess-3-0-iphone-notifications.png)

It still isn't on the App Store.  On App Store Connect's App Review page, the iOS 3.0 submission says Review Completed.  On the same page, the sidebar still says iOS 3.0 In Review.  The version is set to release automatically on approval, with no release date and no phased rollout, so nothing on our side is holding it.

![App Store Connect, Hot Mess App Review page: the sidebar shows iOS 3.0 In Review, while the Submissions table shows the iOS 3.0 submission from today at 3:30 AM as Review Completed and macOS 3.0 as In Review](/assets/images/sixty-days-nine-rejections-dated-record/hot-mess-3-0-app-review-page.png)

Compare that with this morning.  Focus and Soapbox 1.14 for Mac were approved at 9:38 and 9:39, and both went to Ready for Distribution within the same minute.  That's what approval normally looks like.  (To be fair to Apple, Focus and Soapbox are Mac-only, and Hot Mess has its Mac 3.0 still in review on the same app record, so they aren't exactly like for like.)

![Mac notifications: Hot Mess iOS 3.0 changed to In Review (21 minutes ago) then approved (16 minutes ago), with no Ready for Distribution notice; Focus and Soapbox for Mac 1.14 approved and changed to Ready for Distribution at 9:38 and 9:39](/assets/images/sixty-days-nine-rejections-dated-record/mac-notifications-hot-mess-vs-focus-soapbox.png)

I pulled Hot Mess 3.0's records through the App Store Connect API at 1:52 PM.  The submission reads COMPLETE, the item reads APPROVED, and the last change to it is credited to Apple.  The version itself still reads IN_REVIEW.  Nobody on our side has touched it since I submitted it at 3:30 this morning.

So, some direct questions for Apple:

1. Hot Mess iOS 3.0 was approved.  Why hasn't it moved to Ready for Distribution, when an app set to release on approval normally does that within a minute?
2. Is something holding it after approval: a second review, a hold until the Mac version is done, or a flag on the app or on our account?  If so, who placed it, and why weren't we told?
3. Has anything about the approved submission, its build or its review changed since the approval notice?  If so, what, when and by whom?
4. Why does one page in App Store Connect say Review Completed while the same page says In Review?
5. Does any of this have anything to do with this post, or with the questions we've asked about Velvet's review?

I'm not saying I know the answer to any of those.  I'm saying an approved app that doesn't release is something Apple can explain in one sentence, and I'd like that sentence.

## What App Store Connect actually records

All times are Mountain Time, from Velvet's App Store Connect history.

- **Oct 21** - rejected, 2.1.  App Review couldn't sign in with our review code.  Fair, we fixed it.
- **Oct 23** - rejected, 2.1(b), questions about our business model.  Velvet sells nothing.  We answered the same day.
- **Nov 5** - rejected, 2.1 and 2.5.4, questions about comment moderation and AirPlay background audio.  We answered with a demo video.
- **Nov 13, 12:53:35 PM** - In Review.  **12:53:47 PM** - rejected under 4.3 (spam) and 4.2.6 (app generation services).  Twelve seconds.  After 7 days 19 hours in the queue.  Every other notice we've had names the device and version it was tested on; this one names neither.
- **Nov 13, 4:23 PM** - we answered all nine of Apple's follow-up questions, with a walkthrough of one night across Hot Mess and Velvet.
- **Nov 14** - we appealed to the App Review Board, and resubmitted 1.10 with an expedite request.  The same day Apple approved the same 1.10 builds for external TestFlight testing (so Apple's own beta review was fine with it).
- **Nov 23** - 1.10 rejected, 2.5.4 and 2.1(a).  We pulled background audio out and resubmitted the same day.
- **Nov 25 and Nov 28** - Velvet for Apple TV rejected twice under 2.1(a), pairing.  We changed the TV to only show a code that you approve in a browser.
- **Dec 1** - 1.10 rejected under 1.2 (user-generated content), asking for reporting, blocking and a recording of the Terms of Use before sign-in.  That build had waited 8 days 13 hours.  The review took 7 minutes.  We shipped full-screen Terms before first sign-in, reporting on comments and chat messages and a single Block sheet, and resubmitted 12 hours 44 minutes later.
- **Dec 8, 11:55 AM** - Velvet for Mac 1.0 approved, 18 days 17 hours after we submitted it.  The first Velvet version Apple has approved for the App Store on any platform.
- **Dec 12, 4:12 AM** - Velvet for Apple TV rejected again, this time 2.3 (accurate metadata): the notice says its required device capabilities stop it installing on the review Apple TV (tvOS 27.2).

That last one is the one that got me.  The build Apple reviewed today, 430394, is the exact same binary Apple installed and tested on November 28, when it rejected the app for a different reason.  Nothing in it has changed.  App Store Connect's own record of the build lists one device requirement: arm64.  Xcode adds that to every Apple TV app, and every Apple TV that can run App Store apps has an arm64 chip.  It needs tvOS 17 or later.  So the binary Apple installed two weeks ago now apparently can't be installed.  I replied with those facts this morning, asked which Apple TV model they used and what error they saw, and resubmitted the same build.

Six rejections on iPhone and iPad, three on Apple TV, every one answered within about a day.  Most of those 60 days Velvet wasn't being reviewed at all - it was sitting in the queue.

## Meanwhile, everywhere else

Google approved Velvet for Android phones, tablets and Android TV, and it's been on Google Play since November.  Velvet for Mac has been downloadable from audiencekit.com since November 23, and every build passes Apple's own notarization.  Venues on iPhones and iPads run it through a TestFlight beta that Apple itself approved for external testing.

And our other apps sail through.  Over the same weeks Apple approved Hot Mess 2.2 through 2.10, Focus, Backstage, Soapbox and Arbiter, two of those the same day they were submitted.  Same developer, same account, same codebase underneath (AudienceKit) - one app stuck for two months.

So the delay doesn't actually keep Velvet away from venues.  It keeps it out of the App Store, which means staff on Apple devices get a worse, slower path than staff on Android, and nobody is safer for it.  The holidays are the busiest weeks of the year in queer bars, and for a lot of LGBTQ+ people they're also some of the hardest.  Every week Velvet waits is a week some bartender answers an "I feel unsafe" alert on a beta, or without the app at all.

## Why I keep a dated record

Here's the other half of this, and the reason I write everything down with a date on it.

For years now I've watched features we built show up in other products not long after we shipped them.  On November 7 we started keeping a dated public record of Hot Mess's development (it's a [PDF linked from the record](https://hotmess.social/record/velvet/)) so there's a timestamped trail of what we built and when.  I'm not going to name anyone here, and I'm not claiming to know how any particular feature ended up anywhere.  What I can say is that the pattern is long enough that I stopped treating it as coincidence, and the record is how I answer it - with dates instead of arguments.

There have also been attempts to claim Hot Mess itself, or to misrepresent who owns it.  So, plainly:

- **Love Wins Media, Inc. owns Hot Mess and AudienceKit** - the name, the apps, the code, the art and the writing.
- **Nobody holds a license to any of it** except the published ones: our Terms for using the apps, the AudienceKit SDK License (unmodified, with a real subscription), and the open-source repos we've released under MIT, which cover only that code.
- **Hot Mess™ has been our name in public since September 2014**, and that continuous use is where our rights in it come from.  We're preparing a new application with the USPTO.
- **Any contract where someone claims to grant rights in Hot Mess grants nothing**, because nobody can sell what they don't own.  If you signed one of those, it isn't your fault, and you can come straight to me.

The full statement is at [hotmess.social/ip](https://hotmess.social/ip/) and [audiencekit.com/ip](https://audiencekit.com/ip/).

## Why those two things are in the same post

Velvet sits in the same space as much bigger event and nightlife platforms.  I don't know why its review has gone the way it has, and I'm not accusing anyone at Apple of anything.  But when one app's review stalls for two months while the same developer's other apps are approved in a day, it's reasonable to ask who's involved.  So we've asked Apple to confirm that nobody taking part in Velvet's review has a competing commercial interest, or any connection to people whose conduct toward us has raised concerns of harassment, stalking or theft of our work.  That's a question.  If Apple answers it, I'll publish the answer.

What I actually want to go after is the gatekeeping model itself.  When a single review queue decides whether a safety tool reaches the people it's for, and that queue can call it spam in twelve seconds and then go quiet for weeks, small developers can't plan around it and the people the tool protects pay the price.  We've built AudienceKit specifically so venues and communities own their audience (no cut of their sales, no mining their data) and that only works if the apps can actually ship.

## What we've asked Apple for

1. Withdraw the November 13 spam ruling, or tell us which app Velvet supposedly duplicates.
2. Review what's still waiting - iPhone and iPad 1.10 (since Dec 1), Mac 1.13 (since Dec 8), Apple TV 1.0 (resubmitted today).
3. Have the re-review handled by people with no prior involvement in Velvet's decisions.
4. Tell us which Apple TV the December 12 review used and what error it showed.
5. Tell us whether Velvet or our account is flagged for anything that keeps it out of the normal queue.
6. Release Hot Mess iOS 3.0, which you approved on December 14, or tell us what is holding it.

If you run a venue, or you've had a review go sideways like this, I'd really like to hear from you.  And if you've ever been told someone else owns or speaks for Hot Mess, I'd like to hear about that too.

## Update, December 14: a callback to someone else's number

Today Apple support confirmed a phone callback on my case for about 4:30 PM Mountain - to a number that isn't mine.  It's a 202 (Washington, DC) number.  So the call I asked for was set up to go to someone else.  That's the man in the middle I expected to find somewhere in this, and now it has a date on it like everything else.  I'm asking Apple where that number came from, in [an open letter](/blog/open-letter-to-apple-callback/), and I'll publish the answer.

- Rick

*The full, dated Velvet record: [hotmess.social/record/velvet](https://hotmess.social/record/velvet/).  Who owns Hot Mess: [hotmess.social/ip](https://hotmess.social/ip/).*
