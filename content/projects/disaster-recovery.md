---
title: Disaster Recovery and Edge Hardening
slug: disaster-recovery
year: 2025
role: Sole author and implementer
status: live
featured: false
order: 8
summary: Writing the archive's disaster recovery plan turned up the thing worth finding — that recoverable history was far shorter than anyone assumed.
stack: [Cloudflare, Linux, NFS, TLS]
repo:
url:
---

## Problem

The organisation had no written disaster recovery plan. Backups existed and
services ran, but the question a DR plan actually answers — what do we do, in
what order, and what can we get back — had not been written down.

Its public services also sit on the open internet, as a national archive's have
to, and were taking the traffic that implies.

## Approach

Wrote the plan, which meant first establishing what was true rather than what
was assumed.

**That investigation produced the important finding.** Working through what was
actually recoverable showed that no stored data went back more than about three
years, and that anything older lived only on tape — slow to recover and awkward
to work with under pressure. The gap between the assumed recovery position and
the real one was the single most valuable output of the exercise, and it is the
reason DR plans are worth writing even when nothing is broken.

The plan documents the tiers that protect production data, run jointly with the
University of York's IT Services and off-site partners: daily snapshots of the
main production server retained for a month, tape backups retained for three
months, an off-site NFS copy held in another country, and a further copy on the
university campus.

Alongside the plan, tightened the Cloudflare rules protecting public services
against hostile traffic, and took over TLS certificate renewal and configuration
across the estate so it is a maintained process rather than a recurring
surprise.

## Outcome

A written plan that reflects the real recovery position, not an optimistic one,
and a documented account of where the gaps are — which is what makes them
fixable rather than latent.

The retention and tape findings continue to inform how backups are structured.
An organisation that knows it can only reach back three years can decide whether
that is acceptable. One that assumes it can reach back further cannot.
