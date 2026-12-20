---
title: "Microfiche Experts: Geographically Streamed Mixture-of-Experts for Region-Adaptive Autonomous Driving"
date: "2026-11-06 12:00:00 +0000"
last_modified_at: 2026-12-19
description: "A simulation proposal for streaming regional driving models. A worked tile crossing and memory estimate show what to measure before testing local adaptation."
research: true
export_bibtex: true
tags:
  - design paper
  - autonomous driving
render_with_liquid: false
references:
  - drive-anywhere-2023
  - local-enhancement-planner-2025
  - llada-2024
  - new-cities-2026
  - disentangled-experts-2022
  - geminus-2025
  - soda-mpc-2024
  - us11487296
  - us12134405
  - lora-2021
  - {"title": "Constraint Pressure: What Grammar-Constrained Decoding Hides About Prompt Injection", "url": "/blog/constraint-pressure-grammar-constrained-decoding-prompt-injection/", "type": "post"}
  - moe-2017
  - switch-2021
  - ewc-2017
  - uniad-2022
  - pilotnet-2016
---
The original v0.1 proposal is timestamped in a [public gist](https://gist.github.com/rickmark/1ecf3a17c79ad454790b85c82e252fd2). The analogy comes from the companion paper [Constraint Pressure: What Grammar-Constrained Decoding Hides About Prompt Injection](/blog/constraint-pressure-grammar-constrained-decoding-prompt-injection/).

## Abstract

We propose Microfiche Experts, an architecture in which the middle layers of a driving model are a spatial grid of expert modules that slides with the vehicle's position. Perception and general driving skill stay fixed, while a density-warped 16×16 window of regional experts, plus a one-tile fading border ring, crossfades as the vehicle moves, much like a microfiche reader moving a lens across a sheet.

Two separate questions motivate the design. Can we change the regional model without a jump in its output? Can we identify a region where yesterday's model has stopped predicting today's traffic? We give a numerical example of the first and a simulation study for the second. The proposed system has not been tested in a vehicle.

## 1. Introduction

A road crew moves a merge point two hundred metres upstream. The drivers who passed through yesterday know to get over early. The map still puts the merge at the old sign. How much of a driving model should we have to replace to teach it about that one intersection?

I'd start by making the local model predict where other drivers will merge. That gives us an observation we can check a few seconds later. It also keeps two decisions separate. A prediction that most people will cross a solid line says nothing about whether our vehicle should follow them.

The design keeps a general model resident, loads regional experts as the simulated vehicle moves and evaluates their predictions against subsequent observations. Rules and motion constraints are evaluated separately. Sections 4 and 8 work through the arithmetic. Sections 5 through 7 describe experiments that could fail even if the arithmetic works.

## 2. Related work

Several earlier systems already use geography. The table maps prior work to the parts of this design it anticipates.

| Work | What it does | Overlap with this design | Difference |
| --- | --- | --- | --- |
| AnyD: Learning to Drive Anywhere (Zhu et al., CoRL 2023) | One imitation model with geo-location-based channel attention and a contrastive objective | Location-conditioned policy; learns similarity between regions | Single learned embedding, all weights resident; no spatial window, streaming or tiles |
| Dynamically Local-Enhancement planner (2025) | Global base policy plus a module extracting region-specific features from local data; discusses location-selected regional expert policies | Regional experts selected by position | Hard selection by region; no density-warped grid, crossfade ring or drift hotspots |
| LLaDA (2024) | Uses an LLM over the local driver handbook to adapt motion plans to local rules | Explicit per-jurisdiction rule layer | Rules from text at plan time; no learned style band |
| NOMAD city transfer (2026) | Adapts a policy to a new city via self-play on the target map, without local demonstrations | Regional adaptation without crash data | Whole-policy adaptation per city |
| MoDE (AAAI 2022), GEMINUS (2025) | Mixture-of-experts gated by domain or scene type (weather, scenario) | Experts in the driving stack | Gating by scene content, not by position on a map |
| Uncertainty-gated fallback patents, e.g. US 11,487,296 | Out-of-distribution or uncertainty thresholds trigger a deterministic fallback or emergency planner | Emergency mode on detected novelty | Trigger is ensemble or uncertainty variance, not constraint pressure |
| SODA-MPC (2024) | Conformalized ensemble flags OOD predictions and switches to reachable-set control | OOD-triggered safe controller | Prediction-level monitor; no geographic structure |
| Minimal risk condition recovery, e.g. US 12,134,405 | Clears a minimal risk condition to resume normal driving, optionally via remote assistance | Handback after emergency | No quiescence-plus-hysteresis criterion tied to the same signal |

We found no prior work combining a density-warped, streamed grid of experts with a crossfading border ring, per-tile drift detection from constraint pressure, or tile-scoped expiring deltas. This search covered academic literature and a sample of patents; a full patent search is still required (Section 9).

Section 5 defines the forecast error we use here and explains how it differs from the language-model statistic.

## 3. Architecture

The model is a fixed stack with one swappable band in the middle. Volatility rises toward the middle of the stack and falls again toward the actuators, so the least predictable components are bracketed by the most stable ones.

1. Sensor encoders (fixed). Camera, lidar and radar backbones produce a scene representation. They are deterministic with respect to sensor input and do not vary by region.
2. General driving skill (fixed). Shared knowledge of vehicle dynamics, lane keeping, object interaction and basic right of way. This is the skill a competent driver carries everywhere.
3. Upper rule layer (hard-switching). Jurisdictional constraints keyed by the legal region the vehicle is in, switched discretely at boundaries.
4. Geographic expert band (soft, streamed). The microfiche window of Section 4. Encodes local norms: gap acceptance, assertiveness, speed relative to limits, local road idioms.
5. Lower rule layer (hard-switching). A second constraint layer that filters intents before they become trajectories, to check each proposed manoeuvre against the applicable constraints.
6. Intent-to-operation layers (fixed). Convert intents into trajectories and actuator commands.

Both checks depend on correct localization and an accurate rule set. Near a disputed boundary, record the ambiguity and withhold the regional recommendation. The simulation should count these cases separately. A rule encoded incorrectly can pass both checks.

## 4. The microfiche window

At any moment the vehicle holds an 18×18 block of experts in memory: a 16×16 core plus a one-tile border ring. The lens stays centred on the vehicle; as it moves, ring tiles on the leading edge ramp up from zero weight while trailing-edge tiles ramp down. When a trailing column reaches zero, the window indices shift by one and a new ring column is loaded at zero weight. Because the shift happens only at zero weight, it has no effect on the output, the same principle as double-buffering in graphics.

### 4.1 Density-warped grid

Tiles are not uniform squares. The grid is warped in proportion to traffic density, like a cartogram: a downtown core may use tiles a couple of hundred metres across, while a rural interstate uses tiles tens of kilometres long. Each expert therefore sees roughly the same amount of training data, which balances training and gives dense areas the resolution their complexity needs. Downtown regimes may warrant their own sub-network with finer subdivision.

### 4.2 Blending

Only a small neighbourhood near the vehicle carries meaningful weight. For vehicle position p, expert i at tile centre c_i receives a fade weight f_i, and outputs are mixed with normalized weights so the weights sum to one whenever at least one fade is positive:

```
w_i(p) = f_i(p) / Σ_j f_j(p)
h      = Σ_i w_i(p) · E_i(x)
```

Without normalization, the band's output strength would wobble mid-transition. For diagonal motion two edges and a corner fade at once; separable fades handle this cleanly, with the weight of a tile the product of its horizontal and vertical fades:

```
f_i(p) = f^x_i(p_x) · f^y_i(p_y)
```

For a concrete example, take a four-expert patch and move a quarter of the way east and halfway north between tile centres. With linear fades the southwest and northwest experts each get 0.375. The other two each get 0.125. If the western pair predict a 0.2 probability of merging early and the eastern pair predict 0.8, the blended probability is 0.35.

The weights sum to one. Hidden vectors can still cancel, and a downstream threshold can turn a small change into a discrete decision. Test the output on both sides of the boundary with the sensor input held fixed. Repeat with a missing tile. When no valid weight remains, skip the blend and report a fallback to the general model.

### 4.3 Prefetch

The ring doubles as a prefetch signal. Its tiles are exactly the experts the vehicle will need next, so they can be loaded from storage, verified and placed in memory before they receive any weight. Route planning extends the horizon further, so the window can be warmed along the planned path.

## 5. Drift detection with constraint pressure

In the language-model paper, pressure comes from masking a probability distribution. Here we borrow the intuition and define a different statistic with an observable outcome.

At a fixed distance before the old merge, record a prediction p that a tracked vehicle will merge before a specified landmark. When the track resolves, set y to 1 for an early merge and 0 otherwise. Score the forecast with the Brier score `(p − y)²`. Record lost tracks separately. Losing sight of a vehicle doesn't mean it merged late.

For each tile, subtract the historical mean score for comparable traffic and weather from the current mean. A forecast of 0.2 costs 0.64 when a vehicle merges early and 0.04 when it merges late. If the early fraction changes from 20% to 60% while the forecast stays fixed, the mean rises from 0.16 to 0.40. That 0.24 increase is the proposed drift signal. It says where to investigate. It can't tell us who moved the sign.

### 5.1 Separating temporary from permanent change

Roadworks, festivals and closures raise pressure just like permanent change. Stratify the scores by observed work-zone cues and compare again after the cones disappear. A persistent difference warrants review of the map, sensors and labels before retraining.

### 5.2 Guarding against bad local norms

Pressure measures disagreement, not correctness. If running red lights becomes normal in an area, a naive retrain would learn it. Keep the first experiment offline and review the examples behind each hotspot before changing a tile.

## 6. Temporary pressure deltas

Temporary conditions are shipped as small adapters, not new weights. A delta is a low-rank adapter in the style of LoRA, scoped to a named set of tiles and carrying an expiry, for example a lane closure on a specific highway segment until a given date. On expiry the vehicle discards it and falls back to the base experts; the base weights are never modified.

Deltas are cheap to distribute: a low-rank adapter for a handful of 10-million-parameter experts is on the order of hundreds of kilobytes to a few megabytes, small enough for routine over-the-air delivery.

### 6.1 Security

An over-the-air artefact that changes how a car drives is an attractive attack target. Each delta must be:

- Signed, with keys held in hardware-backed storage and verified on the vehicle.
- Scope-limited, applying only to the tiles it names, so a compromised delta cannot affect the whole map.
- Envelope-bounded, with its effect on behaviour capped by the stable rule and skill layers, which reject outputs outside a fixed safety envelope regardless of what the delta requests.
- Time-limited, so a stale or forgotten delta cannot persist.

The stable layers act as a local check that does not depend on trusting the server's signature alone.

## 7. Emergency mode

The merge example exposes a timing problem in the original design. We learn the outcome only after the other vehicle has merged. A fleet average arrives later still. Neither can tell us whether to intervene right now.

Keep the emergency expert in simulation as a separate comparison. Run a sudden obstruction on a familiar road and routine roadworks on an unfamiliar one. The first may require an immediate response despite excellent historical predictions. The second can generate weeks of elevated drift scores with no emergency at all.

### 7.1 Bounded action set

Compare candidate emergency plans against a fixed baseline on identical simulator seeds. Record collisions, near misses and unnecessary interventions. Keep the regional predictions advisory throughout this experiment.

### 7.2 Entry and exit with hysteresis

Compare a single threshold on an independent, real-time hazard estimate with separate entry and exit thresholds and a dwell time. Count repeated switches and delayed recovery. Include a stopped vehicle with an obstruction still present. Being stationary and having low regional drift are both insufficient evidence that the obstruction has cleared.

## 8. Compute and memory budget

These estimates count one byte per weight in decimal units. Activations, runtime buffers, verification and spare capacity for incoming tiles are extra.

| Component | Parameters (approx.) | Resident memory | Per-frame compute |
| --- | --- | --- | --- |
| Sensor encoders (fixed) | 1–2 B | 1–2 GB at 8-bit | Dominant; runs at 10–30 Hz regardless of region |
| General driving skill (fixed) | ~1 B | ~1 GB | Constant |
| Expert window, 18×18 × ~10 M each | ~3.2 B | ~3.2 GB at 8-bit | Only active neighbourhood counts |
| Active experts, ~3×3 patch | < 100 M | (within window) | Small next to perception |

The window holds 324 experts, or 3.24 GB. Together with the fixed weights that's 5.24–6.24 GB before runtime overhead. At 200 metres per tile and one crossing every 15 seconds, loading 18 new experts costs 180 MB per crossing, averaging 12 MB/s. A simultaneous row and column change needs 35 distinct experts because the corner is shared. That's a 350 MB burst.

A useful benchmark is the slowest verified load on the route, including contention with other work. An average bandwidth figure can hide a missed deadline at precisely the intersection we're trying to improve.

## 9. Limitations, risks and future work

Nothing here has been implemented or measured yet; every claim is a design hypothesis. The main open problems are:

- Grid maintenance. As traffic density changes, the warped grid may need redrawing, which moves expert boundaries. Whether to re-warp on a schedule or split tiles in place (quadtree-style) is unresolved.
- Pressure calibration. Measure the noise in each tile type before setting a drift threshold. Report sample counts and uncertainty by trip.
- Sim-to-real gap. The emergency expert is only as good as its simulator. Its action set is deliberately small to limit this risk.
- Learning bad norms. Drift-driven retraining can absorb unsafe local behaviour; rule layers and review gates mitigate but do not eliminate this.
- Positioning failure. GPS loss or spoofing could load the wrong experts. The window should degrade to the general skill layer when localisation confidence drops, and cross-check position against map-matched perception.
- Novelty. Our prior-art search was not exhaustive. A formal patent search, particularly of major autonomous-vehicle developers, is needed before claiming novelty.

Proposed experiments:

1. Train a windowed model in a simulator with synthetic regional styles (e.g. CARLA with varied agent policies) and compare against a single global policy and a geo-embedding baseline such as AnyD.
2. Measure output discontinuity at tile crossings with and without the fading ring and normalization.
3. Inject synthetic drift into a tile and measure detection latency and false-positive rate, with and without the roadworks pre-signal.
4. Evaluate emergency-mode trigger precision and recall on rare-event scenarios, and the rate of unnecessary hard braking.

## 10. Conclusion

Back at the merge, freeze the general model and replace just the affected tile. Replay the same trips through the old and new versions, then evaluate on different trips and the two neighbouring tiles. Did the forecasts improve at the new merge? Did either boundary acquire a jump? Did a late load erase the gain?

If a single location-aware model does as well for the same memory and latency budget, I'd keep the simpler model. The case for the moving window rests on the cost of changing one intersection and the quality of the drive on either side of it.
