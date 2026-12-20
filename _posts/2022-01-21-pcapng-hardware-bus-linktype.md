---
title: "A pcapng Encapsulation for Hardware Buses, Starting with SPI"
date: "2022-01-21 12:00:00 +0000"
last_modified_at: 2026-12-19
description: "An SPI capture format for pcapng, with a worked full-duplex transfer, reset events and rules for decoding a trace when metadata is missing."
research: true
export_bibtex: true
tags:
  - hardware
  - standards proposal
render_with_liquid: false
references:
  - pcapng-draft
  - tcpdump-linktypes
  - jesd216
  - {"title": "pcapng_linktype_hardware: the proposal text", "url": "https://github.com/rickmark/pcapng_linktype_hardware", "type": "software", "authors": ["Rick Mark-Penwell"]}
---
From [pcapng_linktype_hardware](https://github.com/rickmark/pcapng_linktype_hardware) (January 2022). This is a design proposal for discussion, not a ratified format.

## Motivation

Suppose two logic analysers agree on every byte of a flash read. One exports the outgoing bytes followed by the incoming bytes. The other exports them side by side. Did the device answer on the fourth clock byte or the fifth? If I have to open the original capture to tell, the export lost part of the conversation.

The [pcapng format](https://datatracker.ietf.org/doc/draft-ietf-opsawg-pcapng/) already gives us interfaces, timestamps and packet lengths. I'd use those for SPI and spend the new format's complexity on what the analyser actually saw on the wires. The proposal has two separable parts. A transfer needs a link type. A description of how devices are connected and when that changes could serve several link types.

## 1. Modeling SPI interfaces

SPI is a master-to-slave bus where the master selects a target with a chip-select line. There are three ways to map that onto pcapng interfaces, each with a tradeoff:

- **One interface per master**, with the slave identified by an integer per transfer. Simple, but the per-pair relationships are implicit.
- **One interface per master/slave pair.** This lets pairwise data live in the interface record, but loses how the links inter-relate on the same master.
- **One interface per master, embedding the N slave details in the interface record.** This keeps the relationships visible while still treating the master as the capture point.

The third option is the most expressive, and it pairs naturally with the topology block below. The working assumption is that master/slave relationships are fixed for the span of a single transfer.

## 2. A general block: `BLOCK_LINK_TOPOLOGY`

A new block type would describe the shape of a link rather than enrich an identifier. It would record whether the link is 1:1, 1:many or many:many; whether it is up or down; whether it supports resets or state changes; whether it is full or half duplex, and whether that can change; and whether it can change speed or encoding. It would also open a LINKTYPE-specific option namespace, which for SPI is where the JEDEC "next layer protocol" details belong, since those are specific to a master/slave link.

This is deliberately not SPI-only. For `LINKTYPE_ETHERNET` the same block could signal spanning-tree (STP/RSTP) state, an ARP table, or a switch port change on the device recording the capture. It differs from a Name Resolution Block: rather than mapping an identifier to a friendly name, it states which identifiers are correlated to an interface.

## 3. A general block: `BLOCK_LINK_CHANGE`

Some SPI devices expose a separate reset pin. A flash transaction can also switch from a single data line to two or four within one assertion of chip select. These are real events but awkward to represent as frames: a RESET is closer to a side channel than to an octet stream, and has no natural byte payload. pcapng has no general way to express such link-level events, which is a gap in the format itself, not just for SPI.

The proposal is a `BLOCK_LINK_CHANGE` block for sideband events, resets, speed changes, encoding changes, carrying a `link_id` that correlates to a `BLOCK_LINK_TOPOLOGY` block so that changes can be reported for links other than the primary one. To spare readers from maintaining a state machine, the SPI format would also plumb the initial bus state and any changes of lane width into each transfer record.

## 4. Transfer frames

Each SPI transfer frame should carry: direction and target; the mode (SPI, Dual-SPI, Quad-SPI); timing; clock rate, as an average with skew; the raw data; and a monotonically increasing reset count, so a stream of transfers can be correlated across resets.

### A transfer you can check by hand

Consider a synthetic capture with a 1 MHz clock, eight bits per word and the most significant bit first. Chip select 2 stays asserted for all 32 clocks. Both data lines were sampled. Times are relative to the first clock.

| Start | Clocks | Controller out (MOSI) | Controller in (MISO) |
| --- | --- | --- | --- |
| 0 µs | 1–8 | `9f` | `ff` |
| 8 µs | 9–16 | `00` | `12` |
| 16 µs | 17–24 | `00` | `34` |
| 24 µs | 25–32 | `00` | `56` |

I want one Enhanced Packet Block for that chip-select interval. A reader should recover 32 clock cycles, even though it has eight octets of samples. A flash dissector might display the last three incoming bytes as an identifier. The capture still owes me the first `ff`, including when the dissector thinks it's meaningless.

If I pull the MISO probe and repeat the capture, the incoming column becomes *unobserved*. Filling it with `ff` would make those two experiments indistinguishable for the first eight clocks.

## 5. What a reader can rely on

- Identify the controller by its section and interface ID. Identify a target by its chip select within that interface. Start a new interface description if the wiring changes. An old transfer must keep its original meaning.
- Timestamp the first sampled clock. Record the clock polarity and phase separately from the lane count. For a command sent on one line followed by data on four, give each phase a starting clock, clock count, active lanes, sampled lanes and direction. Keep the valid bit count on a partial last word.
- Count observed reset assertions per target. If capture starts in the middle of a session, zero means no reset *seen*. If reset wasn't probed, mark the count unknown. Losing a topology block may cost a device name. It must never change the samples.
- Preserve the distinction between an interrupted capture and a complete short transfer. Mark an interval whose chip select was already asserted at the first sample or still asserted at the last.

<span id="open-questions"></span>

## 6. Where to start

I'd prototype the transfer independently using an experimental value from the [IANA PCAP registry](https://www.iana.org/assignments/pcap/). The two block names above are proposals. A first implementation can put the additional metadata in pcapng Custom Blocks under the implementer's Private Enterprise Number and leave the Ethernet discussion for a separate proposal.

My acceptance test is a round trip. Give a second reader just the packet and its interface description. Have it reconstruct the table, then repeat with the incoming probe missing and with the last clock cut off. If it can tell all three captures apart without knowing what command `9f` means, we've put the boundary between capture and interpretation in the right place.
