---
title: "Sixty Days, Nine Rejections, and Why I Keep a Dated Record"
seo_title: "Velvet, App Review and a Dated Record | Rick Mark-Penwell"
date: "2026-12-12 13:00:00 -0700"
description: "Updated Dec 14: Hot Mess 3.0 approved but not distributed until I said so publicly.  Velvet, the staff side of Hot Mess's \"I feel unsafe\" button, has spent 60 days in Apple's App Review with nine rejections. The dated timeline, and why I keep a public record of my work."
tags:
  - app review
  - hot mess
render_with_liquid: false
---
I've been building Hot Mess since 2014.  It's a free app for queer nightlife (bars, drag shows, the club you didn't know was two blocks away) and it has never run ads or sold anyone's data.  Velvet is the other half of it: the app the staff at those bars use when a guest taps "I feel unsafe" in Hot Mess, so someone on shift can claim the alert and actually go help.  Staff also use it to moderate their venue's chat and run the door.

Velvet first went to Apple's App Review on October 13.  Today is December 12.  That's 60 days, and in that time Apple has rejected it nine times across iPhone, iPad and Apple TV.  I want to lay out what happened, with dates, because I think it matters for every small developer.  I also want to explain why we've started keeping a public, dated record of our work in the first place.

## Update, December 14: approved, then not distributed

This morning at 3:30 AM Mountain I submitted Hot Mess 3.0 for iPhone.  This afternoon Apple told me "Version 3.0 has been approved."

![iPhone lock screen at 13:39 on Monday, December 14: "Hot Mess - LGBT Nightlife Submission: Version 3.0 has been approved"](/assets/images/sixty-days-nine-rejections-dated-record/hot-mess-3-0-iphone-notifications.png)

It didn't go to distribution.  The version is set to release automatically on approval, with no release date and no phased rollout, so the next step should have been Ready for Distribution.  It didn't get there.

App Store Connect's own App Review page shows both halves of that.  The iOS 3.0 submission says Review Completed, and on the same page the sidebar still says iOS 3.0 In Review.  The same page also shows who submitted Hot Mess: every version listed, 2.10 through 3.0, says "Submitted by Rick Mark."  Apple's own record credits Hot Mess to me.

![App Store Connect, Hot Mess App Review page: every submission from iOS 2.10 to 3.0 shows Submitted by Rick Mark; the iOS 3.0 submission shows Review Completed while the sidebar shows iOS 3.0 In Review](/assets/images/sixty-days-nine-rejections-dated-record/hot-mess-3-0-app-review-page.png)

The App Store Connect API says the same thing.  At 1:52 PM the submission read COMPLETE and the item read APPROVED, with the last change credited to Apple, while the version still read IN_REVIEW.  Nobody on our side has touched it since I submitted it.

That isn't what approval looks like.  This morning Focus and Soapbox 1.14 for Mac, on the same account, went from approved to Ready for Distribution within the same minute.

![Mac notifications: Hot Mess iOS 3.0 approved, with no Ready for Distribution notice; Focus and Soapbox for Mac 1.14 approved and changed to Ready for Distribution at 9:38 and 9:39](/assets/images/sixty-days-nine-rejections-dated-record/mac-notifications-hot-mess-vs-focus-soapbox.png)

So, direct questions for Apple:

1. Hot Mess iOS 3.0 was approved.  What happened between that approval and distribution, and who or what held it?
2. Has anything about the approved submission, its build or its review record changed since the approval notice?  If so, what, when and by whom?
3. Was there a hold or flag on Hot Mess or on my account?  If so, who placed it, and why wasn't I told?
4. Why did Apple's own page say Review Completed and In Review for the same version at the same time?
5. Was the preview screenshot that credits me as the author the reason 3.0 was held after approval?  If so, who raised it, and on what basis?

**2:22 PM:** Hot Mess 3.0 is now on the App Store, about 47 minutes after the approval email, and after I'd said publicly on Threads that it wasn't being distributed.  The listing credits the developer as Rick Penwell.

![App Store page for Hot Mess 3.0 at 14:22, "Yours, your way." preview, iPhone and iPad, developer Rick Penwell](/assets/images/sixty-days-nine-rejections-dated-record/hot-mess-3-0-live-app-store-1422.jpg)

Look at that preview.  It's my own profile screen, with my name, Rick Mark, on it, in an app whose developer line also credits me.  That's credit for the author, the same thing I wrote about with [Garage and Claris Harbor](/blog/garage-rag-and-claris-harbor/).  I believe that credit is what became the issue between approval and distribution.

I'm glad it's out.  An approved app that sat undistributed until I complained in public is still something Apple can explain in one sentence, and I'd still like that sentence.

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

And our other apps keep getting approved.  Over the same weeks Apple approved Hot Mess 2.2 through 2.10, Focus, Backstage, Soapbox and Arbiter.  Same developer, same account, same codebase underneath (AudienceKit) - one app stuck for two months.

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

Velvet sits in the same space as much bigger event and nightlife platforms.  I don't know why its review has gone the way it has, and I'm not accusing anyone at Apple of anything.  But when one app's review stalls for two months while the same developer's other apps keep getting approved, it's reasonable to ask who's involved.  So we've asked Apple to confirm that nobody taking part in Velvet's review has a competing commercial interest, or any connection to people whose conduct toward us has raised concerns of harassment, stalking or theft of our work.  That's a question.  If Apple answers it, I'll publish the answer.

What I actually want to go after is the gatekeeping model itself.  When a single review queue decides whether a safety tool reaches the people it's for, and that queue can call it spam in twelve seconds and then go quiet for weeks, small developers can't plan around it and the people the tool protects pay the price.  We've built AudienceKit specifically so venues and communities own their audience (no cut of their sales, no mining their data) and that only works if the apps can actually ship.

## What we've asked Apple for

1. Withdraw the November 13 spam ruling, or tell us which app Velvet supposedly duplicates.
2. Review what's still waiting - iPhone and iPad 1.10 (since Dec 1), Mac 1.13 (since Dec 8), Apple TV 1.0 (resubmitted today).
3. Have the re-review handled by people with no prior involvement in Velvet's decisions.
4. Tell us which Apple TV the December 12 review used and what error it showed.
5. Tell us whether Velvet or our account is flagged for anything that keeps it out of the normal queue.
6. Tell us what held Hot Mess iOS 3.0 between its approval and its release on December 14.

If you run a venue, or you've had a review go sideways like this, I'd really like to hear from you.  And if you've ever been told someone else owns or speaks for Hot Mess, I'd like to hear about that too.

## Update, December 14: a callback to someone else's number

This started earlier in the day.  Around 12:30 PM Mountain, a Mac approval came through, and then it turned into a pair of TestFlight approvals instead.  TestFlight builds go through Apple's separate beta review, with different reviewers, so an App Store approval isn't supposed to turn into TestFlight approvals.  At 1:35 PM App Store Connect emailed me that Hot Mess 3.0's review was complete.  When it didn't go to distribution, I said so publicly on Threads.  Apple saw it and opened a support case for me, and at 1:47 PM Apple set up a phone appointment for me, a callback at about 4:30 PM Mountain.  Then the phone number on it changed to one that isn't mine, a 202 (Washington, DC) number.  So the call Apple arranged for me was set up to go to someone else.  At 2:19 PM, Apple's own Support app, which lists calls, chats and reservations with Apple Support for the past 90 days, showed no case and no scheduled call at all.  That's the man in the middle I expected to find somewhere in this, and now it has a date on it like everything else.  I'm asking Apple where that number came from, in [an open letter](/blog/open-letter-to-apple-callback/), and I'll publish the answer.

![Mail inbox: App Store Connect "Review of your Hot Mess - LGBT Nightlife..." "Congratulations! Review of your submission..." at 13:35, then Apple Support "Your upcoming phone call with Apple" at 13:47 (case ID hidden)](/assets/images/sixty-days-nine-rejections-dated-record/hot-mess-3-0-approval-then-callback-emails.png)

- Rick

*The full, dated Velvet record: [hotmess.social/record/velvet](https://hotmess.social/record/velvet/).  Who owns Hot Mess: [hotmess.social/ip](https://hotmess.social/ip/).*
