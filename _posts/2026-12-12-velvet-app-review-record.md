---
title: "The Velvet App Review Record: What's Documented, What's Inferred, What's Open"
seo_title: "Velvet App Review: The Record, Claim by Claim | Rick Mark-Penwell"
date: "2026-12-12 17:30:00 -0700"
last_modified_at: 2026-12-19
description: "Velvet's App Review history sorted claim by claim: what Apple's own records document, what I infer from them, what is disputed, and what would confirm or refute each link."
tags:
  - app review
  - hot mess
render_with_liquid: false
---
This is a companion to [Sixty Days, Nine Rejections, and Why I Keep a Dated Record](/blog/sixty-days-nine-rejections-dated-record/). That post told the story. This one sorts every link in it by how well it is supported, so anyone reading can see which parts rest on Apple's own records and which rest on my account alone.

## 1. What I’m trying to establish

I’m concerned that someone inside App Review may have delayed Velvet to give a competing app a head start. The timeline documents the wait and the reasons Apple gave for rejecting Velvet. It leaves open whether anyone copied our work, got expedited review or influenced Velvet’s treatment.

The most puzzling part for me is build 430394. Apple cited a pairing problem on November 28 and an installation problem on December 12. I wondered whether the build had changed. [The two submission emails](#4-the-two-tvos-submissions) clear up one apparent discrepancy in the dates. I still want to see the installation error.

Times below are Mountain Time unless marked otherwise. ASC means App Store Connect.

## 2. What the records and my observations show

| # | Fact | Tag | Source |
|---|---|---|---|
| 2.1 | Velvet first went to App Review Oct 13, 2026. First Velvet build (0.1.0 (1)) uploaded Oct 8, 8:06 PM. | DOC | ASC build 3b4111d7 metadata page + API; record page |
| 2.2 | Nov 13: In Review 12:53:35 PM, rejected 4.3 + 4.2.6 at 12:53:47 PM, 12 seconds, after about 7 days 19 hours queued. Notice names no device/OS. | DOC | ASC History; [hotmess.social/record/velvet](https://hotmess.social/record/velvet/) |
| 2.3 | Nov 14: Apple approved the same 1.10 builds for external TestFlight the same day. | DOC | Record page; ASC |
| 2.4 | 9 rejections in 60 days (6 iOS, 3 tvOS); Mac 1.0 approved Dec 8 11:55 AM after 18 d 17 h. Other apps from the same account approved in about a day. | DOC | Record page; ASC |
| 2.5 | Dec 1: 1.10 rejected under 1.2 after 8 d 13 h queued; review took 7 minutes. | DOC | ASC History |
| 2.6 | Appeals of Nov 14, 19 and 28 got no reply. | Web Form | Outlook; Resolution Center |
| 2.7 | tvOS build 430394 uploaded Nov 25 3:17 PM. Apple reviewed it Nov 28 (In Review 2:29 AM, rejected 4:28 AM for 2.1(a) pairing, not install). | DOC | ASC build metadata; History; Nov 28 notice |
| 2.8 | Dec 12 4:12 AM: same 430394 rejected 2.3, "`UIRequiredDeviceCapabilities` … will not install" on Apple TV tvOS 27.2. | DOC | Dec 12 notice; History |
| 2.9 | Apple's own build metadata for 430394, read Dec 12 23:58Z and Dec 13 00:05Z: Required Capabilities = arm64 only; min tvOS 17.0; Device Family Apple TV. Upload validation passed. | DOC | ASC Build Metadata page; API buildBundle JSON (sha256 `d658446d…`) |
| 2.10 | I can’t explain the installation failure from the listed requirements alone. Upload validation doesn’t tell me what happened on the review device. | INFER | 2.7–2.9 |
| 2.11 | Dec 12 at 3:37 PM, I saw tvOS 1.0 switch to "In Review" and back to "Waiting for Review." The history and API still showed it waiting since 12:19 PM. | Observation | My screen, ASC History and API |

## 3. Claims I’m still checking

| # | Claim | What would document it |
|---|---|---|
| 3.1 | Features from Hot Mess/Velvet appeared in other products over years. | Dated record PDF (from Nov 7); side-by-side dated comparisons; counsel review |
| 3.2 | A competing app used our work without permission and was submitted after Velvet. | Identify the app, compare the work and check permissions. Establish submission order from submission records. Version History gives release dates. |
| 3.3 | That app was "express approved". | Confirmation of expedited review from Apple or the developer |
| 3.4 | Velvet's 4.3 ruling was later backed off. (Partly documented.) | Resolution Center thread / email showing the reversal and its date |
| 3.5 | An "Apple-as-submitter" entry I saw about Nov 14 later vanished. Our notes say it matched a TestFlight beta review of build 430081, which may explain it. | Screenshot, if any |
| 3.6 | A reviewer has a competing interest or ties to people involved in harassment/theft concerns. (Asked of Apple as a question, Dec 6 record.) | Apple's answer; counsel |


## 4. The two tvOS submissions

**Correction.** I originally attributed the November 24 submission date to the November 28 rejection email. That date appears in the November 25 email. I had compared the first submission with the second build’s upload time.

| Event (Mountain Time) | First submission | Resubmission |
|---|---|---|
| Build uploaded (API) | 430353 · Nov 24, 1:15 AM | 430394 · Nov 25, 3:17 PM |
| Waiting for Review (ASC) | Nov 24, 2:15 AM | Nov 25, 3:47 PM |
| In Review (ASC) | Nov 25, 8:57 AM | Nov 28, 2:29 AM |
| Rejected (ASC) | Nov 25, 12:12 PM | Nov 28, 4:28 AM |

The November 25 email for submission `798957c6` gives November 24 at 1:15 AM Pacific. It names no build. Our draft reply that day identifies 430353 as the rejected build and 430394 as the fix. The November 28 email gives November 25 at 2:47 PM Pacific, matching the second entry in the queue.

That puts the upload of 430394 **30 minutes before resubmission**. I can cross-check the upload times against our local Xcode archives and Transporter logs.

## 5. The Dec 12 install rejection: possible explanations

I want to know whether the build Apple tried to install differed from the one it reviewed in November, or whether something about the device or installation process caused the failure.

I asked Apple for the device model and exact error on December 12. The install log and a comparison of the build metadata from both reviews would help narrow it down. Trying 430394 through TestFlight on the same model running tvOS 27.2 would tell us whether we can reproduce the failure there.

## 6. Blanks still to fill

- The competing app: name/App Store ID, first-version date, and why I believe it uses Velvet's IP (3.2, 3.3).
- The 4.3 reversal: date and where it came from (3.4).
