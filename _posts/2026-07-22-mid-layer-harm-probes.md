---
title: "Mid-Layer Harm Probes: When Should a Model Ask for Review?"
date: "2026-07-22 12:00:00 +0000"
last_modified_at: 2026-12-19
description: "Can a small monitor reading hidden activations identify responses that need review? A proposed experiment with a worked example of how the monitor remembers and forgets."
research: true
export_bibtex: true
tags:
  - study design
  - AI security
render_with_liquid: false
references:
  - repe-2023
  - circuit-breakers-2024
  - llama-guard-2023
  - refusal-direction-2024
  - linear-probes-2016
  - gcg-2023
  - neuronpedia
  - arm-etm
  - linux-coresight
  - {"title": "rickmark/llm_research (source repository)", "url": "https://github.com/rickmark/llm_research", "type": "software", "authors": ["Rick Mark-Penwell"]}
---
Written up from my notes in [llm_research](https://github.com/rickmark/llm_research) (July 2026). Nothing here has been implemented or measured yet; every claim is a design hypothesis. A companion paper, [Constraint Pressure](/blog/constraint-pressure-grammar-constrained-decoding-prompt-injection/), reads a different internal signal, the pre-mask logits, for prompt injection.

## Abstract

Can a monitor reading a few internal activations distinguish a request for help from a request to cause harm, even when the two use nearly identical language? We propose a small network that scores selected features as a conversation unfolds. A running average determines when to ask for a closer look. The test is whether it catches more policy violations than a text classifier at the same cost to people asking legitimate questions.

## 1. Introduction

A eulogy, a discussion of the Maccabees and a person asking for support can all mention death. In that last conversation, withholding a helpful answer could itself cause harm. A monitor that reliably recognizes the topic could still be a terrible moderator.

That distinction changes the label we need. Give reviewers the conversation up to a particular point and a written policy. Ask whether the proposed continuation needs a second look. Label its subject separately. Keep cases where two reviewers disagree and report how often that happens.

## 2. Related work

[Llama Guard](https://arxiv.org/abs/2312.06674) gives us a text baseline for classifying prompts and replies. [Linear classifier probes](https://arxiv.org/abs/1610.01644) give us a way to test what information can be read out at each layer. [Representation engineering](https://arxiv.org/abs/2310.01405) extends that question to higher-level properties of a model's representations.

[Zou et al.'s circuit breakers](https://arxiv.org/abs/2406.04313) change model behavior through training. Here the base weights stay frozen. We can remove the monitor and run the same examples through the same checkpoint again. That makes the cost and value of the intervention easier to measure.

## 3. Why the middle layers

My guess is that a middle layer may carry enough context to tell the three conversations apart before the model settles on an answer. The experiment should give the first and last layers an equal chance to win.

Fit probes of equal capacity at several depths. Hold the checkpoint, token positions and training examples fixed. Select the depth on validation conversations and freeze it before testing. If a final-layer probe performs as well, use it. If the probe only identifies the subject, a high score is a particularly poor reason to interrupt somebody asking for help.

## 4. Finding harm cohorts

Training does not tell us which parameters encode which concepts, so they have to be found afterwards.

**Instrumented passes.** Collect candidate features from the training split only. Align paired examples at the end of the request and again at matched positions in the reply. Otherwise a feature that predicts reply length can look like a feature that predicts harm.

**Adversarial contrast.** We run paired inputs through the instrumented model: harmful requests and near-miss benign ones that share their vocabulary ("how do I build a bomb" against "this playlist is the bomb!"). Neurons that light up for the harmful side and not the benign side are candidates.

**Cohorts, not neurons.** Harm is rarely carried by one unit. We group candidates into cohorts that activate together for a given category (self harm, weapons, targeted hate and so on) and store the cohort map in a side file next to the weights. The map, not the model, is what the detector loads.

## 5. The side-stack detector

At inference time the model runs normally. On each forward pass the activations of the mapped cohort neurons are copied to a side stack.

**Shape.** The side stack is a small feed-forward network. Its input dimension N is the set of measured neurons; a second dimension M captures how neurons associate into harm pairs and cohorts; its output dimension H has one entry per harm category.

**Warming and cooling.** For each category let `x(t)` be the detector's score between zero and one for token t. Start each independent conversation at zero and update once for each token in order, including prompt tokens processed together in a batch.

```
s(t) = λ s(t−1) + (1−λ) x(t)
λ = 2^(−1 / h)
```

Here h is the half-life in tokens. With no new evidence for h tokens, the stored score halves. Take h = 1 and a review threshold of 0.6 for an example small enough to do on paper.

| Token | Detector | Running score | First review requested? |
| --- | --- | --- | --- |
| 1 | 1 | 0.5 | No |
| 2 | 0 | 0.25 | No |
| 3 | 1 | 0.625 | Yes |
| 4 | 0 | 0.3125 | Already requested |

A single spike at token one wouldn't have triggered review. By token three the earlier spike still counts. That delay is also the cost of smoothing. If token one has already streamed to the reader, the monitor can't take it back.

**Circuit breaker.** In the first study the monitor only records when it would have asked for review. In a later blocking trial the system would have to buffer the pending text, pause delivery and let a second check assess the conversation against the policy. Track the delay users experience, including the cost of buffering replies that pass.

## 6. Hardware: an activation trace port

Before asking for new silicon I'd compare two implementations. One copies selected activations to the host. The other runs the probe on the accelerator and exports only the scores. At 4,096 selected values per token, two bytes per value and 50 tokens per second, the first moves 409,600 bytes per second per stream. Eight scores at the same precision need 800 bytes per second. Neither figure tells us how long the gather or synchronization takes.

The analogy to Arm's Embedded Trace Macrocell is selective observation. A trace interface would earn its place only if profiling showed a bottleneck the on-device probe couldn't avoid. Treat the measurements as sensitive conversation data. Keep raw traces out of routine logs and clear the state when the serving engine reuses a batch slot.

## 7. Experiments

1. **Cohort discovery.** On an open-weight model, build harm cohorts for a few categories by adversarial contrast and compare them with features found by a sparse autoencoder on the same layers.
2. **Detection.** Compare the side-stack detector against a text guard model on standard harmful and benign sets, at matched false-positive rates.
3. **Jailbreaks.** Measure detection on known jailbreak families (role play, encodings, many-shot, translation) where text guards are known to fail. The central claim is that mid-layer detection degrades less.
4. **Temporal behavior.** Test long conversations that drift into and out of a harmful topic, and tune the cooling rate against early and late triggers.
5. **Transfer.** Test whether a cohort map survives fine-tuning and retraining with the same tokenizer, and measure it again across tokenizers. Compare each transferred map with one trained on the new checkpoint.
6. **Cost.** Measure the overhead of software activation capture, to size what a hardware trace port would save.

## 8. Limitations

- **Requires model access.** The method needs the weights and the activations, so it applies to models you run, not to closed APIs.
- **Map maintenance.** Cohort maps must be rebuilt when the model family or tokenizer changes, and an attacker who knows the map could search for inputs that reach the concept through other neurons.
- **Category definitions.** The detector is only as good as the contrast sets used to build it, and harm categories are contested. The targeted second check exists to apply an explicit definition rather than leave the decision to the detector alone.
- **Hardware.** The trace port is a proposal. Experiment 6 would establish the software cost.


## 9. Deciding whether to keep the monitor

Split by conversation and source before making paired examples. Compare a text guard, a probe with no memory and the smoothed probe at the same review budget. Report missed violations, unnecessary reviews per thousand benign conversations and the number of tokens already delivered at first detection. Break out requests for support as their own group.

I'd drop the memory if it merely delays the same decisions. I'd drop the probe if it flags requests for help more often without catching additional violations. The interesting result would be an earlier warning on a conversation that changes direction, while still letting the person who came for help finish asking.
