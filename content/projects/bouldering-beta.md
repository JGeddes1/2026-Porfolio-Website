---
title: Bouldering Beta
slug: bouldering-beta
year: 2025
role: Sole developer, from scrape to TLS
status: retired
featured: true
order: 4
summary: A full-stack climbing shoe price comparison site — scraper, API, front end, and every piece of infrastructure underneath it. Shut down deliberately once the economics proved unworkable.
stack: [React, Vite, Tailwind, Express, PostgreSQL, Docker, GitHub Actions, Caddy, Cloudflare, Linux]
repo:
url:
---

## Problem

Climbing shoes are sold across a lot of retailers at prices that move constantly,
and finding the cheapest pair of a specific model means opening a dozen tabs.
The information exists; it is just scattered.

## Approach

Built end to end, and the interesting half was not the application.

**The application.** A scraper collects listings from climbing retailers, and
prices land in PostgreSQL. An Express API serves them, and a React front end
built with Vite and Tailwind compares a given shoe across every retailer holding
it.

**The infrastructure**, which is what I actually got out of the project:

- **Docker** for the whole stack, so the thing that ran locally was the thing
  that ran in production
- **GitHub Actions** deploying automatically on push, driving an `up.sh` script
  on the server — my first proper continuous deployment rather than copying
  files
- **A VPS I provisioned and hardened myself**, rather than a platform that hides
  the server from you
- **A real domain bought through Cloudflare**, with DNS I had to understand
  rather than click through
- **HTTPS via Caddy**, which handles certificate issue and renewal

That list is the reason this project matters more than the site did. Working
through it meant owning every layer between a git push and a stranger loading a
page over TLS.

## Outcome

It worked, and I shut it down.

The only route to revenue was affiliate marketing, and the affiliate programmes
for the brands worth comparing would not accept a site without traffic numbers I
did not have. That is a chicken-and-egg barrier rather than a problem to solve
harder: running costs were real and accumulating, the path to covering them was
gated on scale I had no cheap way to reach, and continuing would have been
sentiment rather than judgement.

Killing it was the right call, and the infrastructure work carried straight into
my day job — the Docker, deployment and TLS habits here are the same ones now
keeping an archive online.
