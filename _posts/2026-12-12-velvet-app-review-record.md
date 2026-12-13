---
title: "The Velvet App Review Record: What's Documented, What's Inferred, What's Open"
seo_title: "Velvet App Review: The Record, Claim by Claim | Rick Mark-Penwell"
date: "2026-12-12 17:30:00 -0700"
description: "Velvet's App Review history sorted claim by claim: what Apple's own records document, what I infer from them, what is disputed, and what would confirm or refute each link."
tags:
  - app review
  - hot mess
render_with_liquid: false
---
This is a companion to [Sixty Days, Nine Rejections, and Why I Keep a Dated Record](/blog/sixty-days-nine-rejections-dated-record/). That post told the story. This one sorts every link in it by how well it is supported, so anyone reading can see which parts rest on Apple's own records and which rest on my account alone.

Each claim carries a tag:

- **DOC**: documented in a record we hold (source named).
- **INFER**: inference drawn from documented facts.
- **DISPUTED**: my reading conflicts with what the cited records show; both are given.
- **OPEN**: what would confirm or refute it.

Claims with no tag are my own account or interpretation, with no independent record yet.

## 1. The hypothesis, end to end

Someone with access inside Apple's App Review process is acting to keep Velvet out of the App Store while a competing product built on Velvet's ideas gets through:

- My work on Hot Mess and Velvet was copied over years, and a competing app built on it was submitted to Apple after Velvet.
- That competing app was approved quickly by an expedited, "express" path.
- Velvet, submitted first, was then hit with a 4.3 spam finding that was later backed off.
- Since then every review has been used to delay: long waits, minutes-long reviews, and shifting reasons.
- On Dec 12 Apple rejected build 430394 because it "will not install", although Apple had installed and tested the same build on Nov 28. I hold that only an alteration of the build (for example its Info.plist `UIRequiredDeviceCapabilities`) between those two reviews could produce that result, and that Apple's records and emails have also been altered.

The theory as a whole is mine. Sections 2 to 4 sort each link by what supports it.

## 2. Links with strong documentary support

| # | Fact | Tag | Source |
|---|---|---|---|
| 2.1 | Velvet first went to App Review Oct 13, 2026. First Velvet build (0.1.0 (1)) uploaded Oct 8, 8:06 PM. | DOC | ASC build 3b4111d7 metadata page + API; record page |
| 2.2 | Nov 13: In Review 12:53:35 PM, rejected 4.3 + 4.2.6 at 12:53:47 PM, 12 seconds, after about 7 days 19 hours queued. Notice names no device/OS. | DOC | ASC History; [hotmess.social/record/velvet](https://hotmess.social/record/velvet/) |
| 2.3 | Nov 14: Apple approved the same 1.10 builds for external TestFlight the same day. | DOC | Record page; ASC |
| 2.4 | 9 rejections in 60 days (6 iOS, 3 tvOS); Mac 1.0 approved Dec 8 11:55 AM after 18 d 17 h. Other apps from the same account approved in about a day. | DOC | Record page; ASC |
| 2.5 | Dec 1: 1.10 rejected under 1.2 after 8 d 13 h queued; review took 7 minutes. | DOC | ASC History |
| 2.6 | Appeals of Nov 14, 19 and 28 got no reply. | DOC (absence) | Outlook; Resolution Center |
| 2.7 | tvOS build 430394 uploaded Nov 25 3:17 PM. Apple installed and tested it Nov 28 (In Review 2:29 AM, rejected 4:28 AM for 2.1(a) pairing, not install). | DOC | ASC build metadata; History; Nov 28 notice |
| 2.8 | Dec 12 4:12 AM: same 430394 rejected 2.3, "`UIRequiredDeviceCapabilities` … will not install" on Apple TV tvOS 27.2. | DOC | Dec 12 notice; History |
| 2.9 | Apple's own build metadata for 430394, read Dec 12 23:58Z and Dec 13 00:05Z: Required Capabilities = arm64 only; min tvOS 17.0; Device Family Apple TV. Upload validation passed. | DOC | ASC Build Metadata page; API buildBundle JSON (sha256 `d658446d…`) |
| 2.10 | A build with a real capability problem would normally fail validation or install everywhere. This one passed validation and installed Nov 28. So the 2.3 finding does not match the binary Apple holds. | INFER (strong) | 2.7–2.9 |
| 2.11 | Dec 12 3:37 PM: I saw tvOS 1.0 "In Review", then "Waiting for Review" again. ASC History, API and email show no such change (History still Waiting since 12:19 PM). | My observation + DOC (absence) | My observation; History read 23:08Z; state log CSV from 23:10Z |

## 3. Links that rest on my account (need records)

| # | Claim | What would document it |
|---|---|---|
| 3.1 | Features from Hot Mess/Velvet appeared in other products over years. | Dated record PDF (from Nov 7); side-by-side dated comparisons; counsel review |
| 3.2 | A competing app built on stolen IP was submitted after Velvet. | Its App Store ID, first version date (App Store page "Version History"), developer |
| 3.3 | That app was "express approved". | Its listing date vs first submission; any public statement; screenshots |
| 3.4 | Velvet's 4.3 ruling was later backed off. (Partly documented.) | Resolution Center thread / email showing the reversal and its date |
| 3.5 | An "Apple-as-submitter" entry I saw about Nov 14 later vanished. Our notes say it matched a TestFlight beta review of build 430081, which may explain it. | Screenshot, if any |
| 3.6 | A reviewer has a competing interest or ties to people involved in harassment/theft concerns. (Asked of Apple as a question, Dec 6 record.) | Apple's answer; counsel |

## 4. Disputed: the "out of order" build

**My reading (DISPUTED):** Apple's record shows a tvOS 1.0 submission on Nov 24, 01:15 AM PST, about 37 hours before build 430394 was uploaded (Nov 25, 2:17 PM PST). A build can't be submitted before it exists, so the record (and the email that carries it) has been altered. I also hold that the IMAP mailbox and Apple's records can be changed after the fact.

**What the cited records show:**

- Nov 25 email (received 19:13Z): "Submitted: Nov 24, 2026 at 01:15 AM PST", submission 798957c6, "1.0 for tvOS", 1 item. It names no build.
- ASC tvOS History: Prepare Nov 24 12:55 / 1:24 AM; Ready 2:14 AM; Waiting 2:15 AM; In Review Nov 25 8:57 AM; Rejected 12:12 PM; Prepare 3:45 PM; Ready 3:46 PM; Waiting 3:47 PM; In Review Nov 28 2:29 AM; Rejected 4:28 AM.
- API upload times: 430352 Nov 23 11:52 PM PST, 430353 Nov 24 12:15 AM PST (an hour before the Nov 24 submission), 430394 Nov 25 2:17 PM PST (30 minutes before the Nov 25 resubmission).
- Our own reply drafted Nov 25 names "build 430353, Apple TV (tvOS 26.6.1)" as the rejected build and says the fix is "the new build 430394".
- Nov 28 email: "Submitted: Nov 25, 2026 at 02:47 PM PST" = History 3:47 PM MT.

Read together, these show the Nov 24 submission carried 430353, not 430394.

**OPEN**, independent of Apple and the mailbox: the local Xcode Organizer archives and the Transporter/ContentDelivery upload logs (build numbers + timestamps). DKIM on the raw Apple emails would show whether their text was changed after Apple sent them.

### Related oddity: Velvet Next (app 6822413736)

- The App Store Connect web page shows "Velvet Next by AudienceKit" (`com.audiencekit.Velvet.next`), build 0.1.0 (420036) uploaded Oct 19 11:15 PM, Required Capabilities arm64. **DOC**
- The team's App Store Connect API key returns 404 for that app, and it is absent from `GET /v1/apps`, though it's in the same team in the web UI. **DOC.** Cause unknown (possibly how Apple scopes that key, or the app's state). **OPEN:** check the key's app access in Users and Access > Integrations.
- Bundle IDs have no creation date in Apple's API. The oldest surviving profiles for both bundles were made seconds apart on Oct 14 around 12:57 AM (a bulk re-sign), after Velvet build 1 existed. **DOC**

## 5. The Dec 12 install rejection: possible explanations

The record shows the rejection doesn't match the binary (2.10). It doesn't by itself tell these apart:

| Explanation | Fits the facts? | Test |
|---|---|---|
| A. Build altered on Apple's side between Nov 28 and Dec 12 (my theory) | Possible; Apple re-signs every build, so our signature can't rule it out | Apple's install error log; TestFlight install of 430394 on a tvOS 27.2 Apple TV (same distribution pipeline) |
| B. Review device or install-tool fault (tvOS 27.2 is newer than any build SDK we used) | Possible | Same TestFlight test; ask Apple for model + error (asked Dec 12) |
| C. Wrong template / misread rejection | Possible | Apple's answer to the Dec 12 reply |

**Next test:** install 430394 from TestFlight on an Apple TV running tvOS 27.2. If it installs, B is unlikely and the 2.3 finding is plainly wrong. If it fails, capture the exact error.

## 6. Where this goes

- **App Review Board / Resolution Center:** sections 2.7–2.10 and the TestFlight result. Ask for the device model, the error, and re-review by people with no prior involvement.
- **Counsel:** the whole document, with section 1 framed as my hypothesis and sections 3–4 as open.
- **Public record:** the section 2 facts. No accusation, no names.

## 7. Blanks still to fill

- The competing app: name/App Store ID, first-version date, and why I believe it uses Velvet's IP (3.2, 3.3).
- The 4.3 reversal: date and where it came from (3.4).
- Any screenshot of the Dec 12 3:37 PM "In Review" (2.11) or the Nov 14 entry (3.5).
- Local upload logs (section 4, OPEN).
