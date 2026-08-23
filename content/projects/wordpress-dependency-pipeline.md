---
title: WordPress Dependency Pipeline
slug: wordpress-dependency-pipeline
year: 2026
role: Sole developer
status: live
featured: false
order: 11
summary: A patched security hole turned into a pipeline that keeps a Composer-managed WordPress current on its own — auto-merging what is safe, escalating what is not, and cutting update noise by around 80%.
stack: [WordPress, Bedrock, Composer, GitHub Actions, Dependabot, Slack]
repo:
url:
---

## Problem

A WordPress instance was exposed to a known shell-upload vulnerability. Patching
it took an afternoon; the actual problem took longer to admit, which is that the
site would drift out of date again and nobody would notice until the next
advisory.

WordPress dependency updates fail in a particular way. Turn automation on
naively and you get a wall of pull requests nobody reads, so they get ignored,
so you are back where you started with extra noise. Leave it manual and it
depends on somebody remembering.

## Approach

The site is Bedrock — a Composer-managed WordPress — so its dependencies are
tractable rather than a folder full of plugins. That made a real pipeline
possible using Dependabot and GitHub Actions.

**Grouping, because noise is the failure mode.** Semantic package grouping and
rule-based limits consolidate minor and patch updates for plugins and core into
far fewer pull requests. That cut PR volume and automated build minutes by
roughly 80% — a number that matters less as a saving than as the reason anybody
still looks at the ones that remain.

**Auto-merge with guardrails.** Custom GitHub Actions workflows validate,
squash and merge safe patch and minor updates without a human. Anything that
could break is not eligible, so the automation is trusted to be boring.

**Escalation, not silence.** A custom Slack app receives major version alerts,
so breaking core and plugin releases go to a person for manual review before
they reach production. The pipeline is explicitly not allowed to decide the
risky cases.

## Outcome

The site keeps itself current for the routine majority of updates, and asks for
a human on the ones that warrant it.

The part I would keep is the noise reduction. An automation that produces more
alerts than anyone reads is worse than no automation, because it converts a
known gap into a false sense of coverage. Grouping the updates is what made the
rest of it worth having.
