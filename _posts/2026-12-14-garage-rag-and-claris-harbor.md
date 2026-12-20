---
title: "Garage RAG was shipping 50 days before the Harbor story"
seo_title: "Garage RAG and Claris Harbor | Rick Mark-Penwell"
date: "2026-12-14 13:10:00 -0700"
last_modified_at: 2026-12-19
description: "I shipped Garage RAG 50 days before MacRumors covered Claris Harbor. Here’s what the apps share and what I want to know about MIT notices and GPU access."
tags:
  - RAG
  - macOS
  - open source
  - app review
render_with_liquid: false
---
On September 21, 2026, I shipped [Garage 1.0](https://github.com/lwm-luminx/garage-rag/releases/tag/v1.0). You could download the Apple silicon app as a ZIP or install it from a signed package. The Mac App Store release was still more than a month away.

That installer is a timestamp anyone can check. Apple’s `pkgutil --check-signature` reports a trusted signature dated September 21 at 15:51 UTC under Developer ID Installer Richard Penwell. It also reports that Apple’s notary service trusts the package. GitHub published the release at 16:12 UTC that day.

The source tells you what was already there. Garage 1.0 featured embedding models in the Mac interface, had a [model download service](https://github.com/lwm-luminx/garage-rag/blob/v1.0/macapp/Sources/GarageApp/Services/ModelDownloadService.swift) and let other apps search your index through the Model Context Protocol (MCP). The [Python package’s MIT license](https://github.com/lwm-luminx/garage-rag/blob/v1.0/garage_python/LICENSE) read “Copyright (c) 2026 Rick Mark.” By the 1.5 release, the repository’s license used my full name, Rick Mark-Penwell.

On September 28, I added a [Developer ID–signed, notarized Garage 1.5 beta](https://github.com/lwm-luminx/garage-rag/blob/4c69ff389ec493d3f295cc7d35008b7e192aa09e/docs/appcast.xml#L31) to my update feed. That was the first entry in the feed. Garage 1.0 had already shipped a week earlier.

Apple approved [Garage RAG](https://apps.apple.com/us/app/garage-rag/id6811306880) for the Mac App Store. [Apple’s catalog](https://itunes.apple.com/lookup?id=6811306880&entity=macSoftware) dates the release to October 30. Eleven days later, MacRumors reported that the listing for Harbor, a local AI app from Apple subsidiary Claris, was gone.

So Garage had been available for at least 50 days by the time that story broke. Apple had processed a build through its [automated notarization service](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution) even before App Store approval. That gives me a record of what Apple’s systems received. It doesn’t tell me whether anyone building Harbor looked at Garage or when their development began.

What I want to know is whether any of my code shipped in Harbor and why the listing disappeared.

## The first place I’d look

Open Garage 1.5 and click **Acknowledgements** on the splash screen. That button opens a text file. It’s one of the least interesting things I’ve built. A file like it is the first thing I’d look for in a copy of Claris Harbor.

The file is called `THIRD_PARTY_NOTICES.txt`. It travels with Garage because I build on other people’s work. You can [see the button and the code behind it](https://github.com/lwm-luminx/garage-rag/blob/4c69ff389ec493d3f295cc7d35008b7e192aa09e/macapp/Sources/GarageApp/Views/SplashView.swift#L236) in the version I released in October.

I want the same courtesy for my work. If Claris shipped Garage code in Harbor, where did it put my license?

## What caught my eye

On October 3, [Garage RAG 1.5 went up on PyPI](https://pypi.org/project/garage-rag/1.5.0/). The release record points to the exact Git commit. That matters because you can check what was already there before Harbor appeared in the news.

On November 10, [MacRumors reproduced Harbor’s App Store description](https://www.macrumors.com/2026/11/10/apple-claris-harbor-app/) and reported that the listing had been removed. One detail stood out to me. A Mac user could choose a model, download it and run it locally, all inside the app.

I know how much work fits into that sentence. In Garage, the [model catalog](https://github.com/lwm-luminx/garage-rag/blob/4c69ff389ec493d3f295cc7d35008b7e192aa09e/macapp/Sources/GarageApp/Services/ModelCatalog.swift) can update between releases. If you’re offline on first launch, Garage has a bundled copy. The [download service](https://github.com/lwm-luminx/garage-rag/blob/4c69ff389ec493d3f295cc7d35008b7e192aa09e/macapp/Sources/GarageApp/Services/ModelDownloadService.swift) tracks downloads and lets you check a file’s SHA-256 hash against the expected value. Those are specific choices someone could compare against a Harbor build.

## Garage and Harbor, side by side

| | [Garage RAG 1.0](https://github.com/lwm-luminx/garage-rag/tree/v1.0) and [1.5](https://github.com/lwm-luminx/garage-rag/tree/4c69ff389ec493d3f295cc7d35008b7e192aa09e) | [Claris Harbor](https://content.claris.com/local-ai-server-get-started) |
| --- | --- | --- |
| What you’re trying to do | Find the passage in your files that answers a question. | Run an AI model on hardware you control. |
| What happens on the Mac | 1.0 offered model downloads and supported Ollama and LM Studio. By 1.5, Garage bundled llama.cpp for embeddings and fact extraction. | The listing described browsing, downloading and running open-weight models. |
| What another app connects to | An MCP server that returns relevant material from your index. | A private endpoint that runs a model for you. |
| What happens with several Macs | I designed around the lack of direct access to GPU memory across Macs under Garage’s entitlements. | Claris advertises pooled unified memory over Thunderbolt 5. It doesn’t identify the API or entitlements involved. |
| What we can inspect | Source code, license and the mechanism for displaying third-party notices. | A preview page and reporting on the listing. I haven’t verified the notices in a Harbor build. |

Here’s the practical difference. Say I want to know what I promised a client in an email last spring. Garage can find the message and hand the relevant passage to an assistant. Harbor could supply the computing power to run a model that reads it. Those are different jobs. The overlap I can point to is in getting a local model onto a Mac and running it.

## What I couldn’t do with Garage’s entitlements

I wanted a GPU on one Mac to be able to work directly with memory on another Mac. With the entitlements available to me for Garage, I couldn’t implement that design. That constraint shaped the approach I documented. You can’t infer what I wanted to build just by looking at what I was able to ship.

There’s an important technical distinction here. [EXO](https://github.com/exo-explore/exo) can split a model across Macs. [Apple’s public Thunderbolt RDMA documentation](https://developer.apple.com/documentation/technotes/tn3205-low-latency-communication-with-rdma-over-thunderbolt) describes how two machines exchange data. The receiving side registers a buffer and posts a receive request. Moving data efficiently between machines is different from giving a GPU on one Mac direct access to memory on another.

When I read [Claris’s description of pooled unified memory](https://content.claris.com/local-ai-server-get-started), that was the question I wanted answered. Does Harbor split a model across Macs and exchange data through the public interfaces? Or can one Mac’s GPU directly address memory on a peer? If so, which API and entitlements make that possible, and can an independent developer ship the same capability through the Mac App Store?

Claris’s preview page describes what users can run. It doesn’t tell us how Harbor does it. Even if the two apps had different access to Apple’s platform, that alone wouldn’t establish that they shared code.

## What I gave away and what I kept

I chose MIT so someone could take Garage, modify it, sell it and keep their own changes private. They don’t owe me a royalty. They don’t need to put my face on a keynote slide.

[The 1.5 license](https://github.com/lwm-luminx/garage-rag/blob/4c69ff389ec493d3f295cc7d35008b7e192aa09e/LICENSE) starts with a line I care about.

> Copyright (c) 2026 Rick Mark-Penwell

That line and the permission notice must stay with copies or substantial portions of the software. A thank-you in a press release wouldn’t cover it. A bundled license file can do the job. The [MIT text](https://opensource.org/license/mit) doesn’t prescribe a button or a splash screen.

Someone can independently build the same workflow without owing me credit under Garage’s license. That’s why I want to see the implementation and the notices together. An earlier release date tells you when my code was public. It can’t tell you who used it.

## My questions for Claris

Did any Garage source, bundled files or modified portions of Garage make it into the Harbor build behind the November listing? If so, which ones, and where can a recipient find the copyright and permission notices? If those notices were missing, please restore them and identify the affected versions.

I’d also like Claris to explain why the listing came down. [Harbor still has a private-preview page](https://content.claris.com/local-ai-server-get-started). I haven’t found a public explanation for the removal or evidence connecting it to Garage. The MIT license itself says nothing about pulling an app.

I wrote Garage so people could build on it. If you shipped my work, keep the license with it. I put my name there for a reason.


## How to check the 1.0 installer

Download `GarageInstaller_arm64.pkg` from the [1.0 release](https://github.com/lwm-luminx/garage-rag/releases/tag/v1.0). You can check it without installing anything.

```sh
shasum -a 256 GarageInstaller_arm64.pkg
pkgutil --check-signature GarageInstaller_arm64.pkg
```

The SHA-256 digest matches [GitHub’s release metadata](https://api.github.com/repos/lwm-luminx/garage-rag/releases/tags/v1.0).

```
ca1e1c6a7b3e15ccc515473ed6bab4c7a9704737a53231ee64e408eadd02c618
```

The installer has no stapled ticket. The notarization result above comes from Apple’s trust check. The trusted timestamp dates the signature, not the exact time of notarization.
