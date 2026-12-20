---
title: "How Minimalism Hurts Security"
date: "2022-07-30 01:02:50 +0000"
last_modified_at: 2026-12-19
description: "A Mac startup screen and an account device list leave two different questions unanswered. What policy did I boot under, and who had access yesterday?"
render_with_liquid: false
redirect_from:
  - /how-minimalism-hurts-security/
references:
  - apple-silicon-boot-modes
  - apple-startup-disk-policy
---
I can take a screenshot of the devices on my account on Monday, add a device on Tuesday, remove it on Wednesday and take the same screenshot on Thursday.

Now imagine I'm looking at those two screenshots because something happened on Tuesday.

## Apple Device Boot Process

There's a question I'd like my Mac to answer before I type my password. Which security policy did it use to start this copy of macOS?

On Apple silicon, [startup security policy belongs to a particular installation](https://support.apple.com/guide/security/sec7d92dc49f/web). That's handy. I can keep a test installation around for development and use Full Security on the installation where I do my banking. It also makes “I set this Mac to Full Security” an incomplete answer. Which installation did I select this morning?

[Android's Verified Boot design](https://source.android.com/docs/security/features/verifiedboot/boot-flow) calls for an orange warning when the bootloader is unlocked. An unlocked Android bootloader and Reduced Security on a Mac have different consequences. What I'd borrow is the timing. The phone tells me about the choice while it still matters to me.

I'd put the startup volume name and the reduced policy on the boot screen. Give me a way back to startup options right there. Please skip the dialog asking me to agree for the 400th time that I meant to do this. On the test volume I did. On my everyday volume I'd like to stop and find out who changed it.

There's a limit to what that little bit of type can do. I have to trust the component drawing it. Its everyday job is to catch a perfectly honest mistake before I enter a password.

## Online Accounts

Back to Tuesday. Suppose I got an email when the device joined my account. Where do I go to check that email if the mailbox itself is what I'm worried about?

[GitHub's personal security log](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/reviewing-your-security-log) is one of my favorite features to steal for a consumer product. It gives me a history I can consult independently of my inbox. It also tells me how far back I can look.

Here's what I'd want to see in the account from my example. The times and events are illustrative.

| Time (UTC) | Event | Device |
| --- | --- | --- |
| Tuesday 09:12 | Sign-in approved on my phone | Tablet 7 |
| Tuesday 09:14 | Device added | Tablet 7 |
| Tuesday 09:21 | Backup restore requested | Tablet 7 |
| Wednesday 16:02 | Device removed | Tablet 7 |

That third line would change my next phone call. I'd ask whether the restore completed, which backup it used and what the service can actually tell me about the data delivered. A request alone can't answer any of those questions. If the service records completion, give it a separate entry.

The little “7” matters too. If I name every tablet “Rick's iPad,” I'd still like to tell them apart after one of them is gone. An identifier local to my account will do.

A boot warning ought to disappear when I fix the policy. A record of the policy change ought to survive the fix. That's where I'd draw the line on minimalism. Give me one line when I'm making a decision and let me have the whole history when I'm trying to reconstruct one.
