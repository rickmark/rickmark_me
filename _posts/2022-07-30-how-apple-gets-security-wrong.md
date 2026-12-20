---
title: "How Apple Gets Security Wrong"
date: "2022-07-30 01:02:10 +0000"
last_modified_at: 2026-12-19
description: "What I want to know after lending out an iPhone or recovering a Mac, from USB pairing records to the difference between a revive and a restore."
render_with_liquid: false
redirect_from:
  - /how-apple-gets-security-wrong/
references:
  - apple-platform-security
---
Suppose I hand you an unlocked iPhone and let you back it up to your Mac. I get my phone back. When do I get to take back the permission I gave your Mac?

That question got buried halfway down my 2022 notes, somewhere between the boot ROM and Apple Pay. Some of those notes predate Developer Mode and Lockdown Mode in iOS 16. Going back through them, I keep coming back to what happens **after** I press a button.

## Trust this computer. For how long?

Apple [documents what Trust allows](https://support.apple.com/en-us/109054) and how to forget trusted computers by resetting Location & Privacy. Think about the scope of that operation. I made a decision about one computer. To undo it I'm reading instructions about what will happen to my location preferences.

I'd like to open Settings, pick the Mac I borrowed and revoke its pairing. Show me when I paired it and when the phone last accepted a connection using that pairing. Let me give it a name I'll recognize. If all I know is that the computer called itself “MacBook Pro,” say so.

I'd also like the confirmation dialog to tell me the one thing revocation can't do. The backup I authorized is still on your Mac. If I need that copy deleted, you and I have some work left to do.

## What did the repair shop do?

“Reinstalled” is a remarkably unhelpful word to find on a repair ticket.

On a Mac with Apple silicon or a T2, Apple distinguishes a [firmware revive from a restore](https://support.apple.com/en-us/108900). A revive preserves the contents of the Mac. A restore erases it. If my only copy of a document is on that machine, I care a great deal which button the technician is about to press.

If I brought the Mac in because I was concerned about something on the data volume, I care just as much which button they *did* press. A successful revive leaves the question about that file open.

Give the Mac doing the repair a receipt I can save. Record the target, operation, software version, start and finish times and result. If the revive failed and somebody went on to do a restore, that's two entries. Keep the receipt off the target for the fairly obvious reason that we might be erasing it.

## What could Verify actually verify?

My old notes asked for a Verify button in Apple Configurator. I'd still like one. Here's how I'd decide whether it was any good.

Imagine the report says the repair Mac verified the signature on a downloaded image, then lost contact with the target. Did we verify the download? Yes. Did the install finish? I have no idea. A single green check would be worse than useless here.

I'd want a separate result for each observation, including which machine made it. A statement from a running OS about its own integrity has limited value if that OS is the reason I brought the machine in. Document the recovery protocol and the evidence behind each result so an independent repair shop can explain the same distinction to a customer.

That's also why I'd like Apple to separate permission to inspect the repair from permission to read my files. A technician should be able to tell me which operation failed without asking for the password to my home directory. If diagnosis eventually requires opening one of my documents, we can have that conversation then.

## The question to put in the bug report

For each privileged operation, ask support to walk a customer through finding out what happened, what access remains and what they can undo. Try it after the borrowed Mac has gone home. Try it after the target has been erased.

I wrote [How Minimalism Hurts Security](/blog/how-minimalism-hurts-security/) about what belongs on the screen. The harder design decision comes earlier. If the only record of the repair lives on the disk you're about to erase, there's nothing left for the interface designer to show me.
