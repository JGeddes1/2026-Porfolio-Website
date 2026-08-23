---
title: Elliott Young Design
slug: elliott-young-design
year: 2024
role: Developer
status: live
featured: false
order: 10
summary: Two React sites built for a designer — a personal portfolio with 3D work, then a business site with maps and image galleries — both deployed to GitHub Pages with no backend to maintain.
stack: [React, Vite, React Router, Three.js, Framer Motion, Leaflet, EmailJS, GitHub Pages]
repo: https://github.com/elliottyoungdesign/EYD
url: https://elliottyoungdesign.github.io/EYD/
---

## Problem

A designer needs a website, and the requirements are the ones that make design
work hard rather than the ones that make it interesting: the visual result is
the product, the client knows what looks right without necessarily knowing how
to ask for it, and there is no budget for anything with a monthly bill attached.

Two jobs, in sequence — a personal portfolio first, then a site for the business.

## Approach

Both are React applications built with Vite, routed client-side, and deployed
as static files to GitHub Pages. That last constraint drove most of the rest:
**no server means no server to maintain, no hosting bill, and nothing for a
non-technical owner to keep patched.**

**The portfolio** leans on motion and dimension, because that is what a design
portfolio is selling. Three.js through `react-three/fiber` and `drei` handles
the 3D, with `framer-motion` for transitions and a vertical timeline for the
career section.

**The business site** has different problems to solve. `react-leaflet` puts the
business on a map, two image-zoom libraries let visitors inspect design work
closely without leaving the page, and scroll-triggered animation carries the
narrative down the page.

**Contact forms without a backend.** Both use EmailJS, so enquiries reach an
inbox without standing up a server, a database, or a form handler that needs
securing. For a site with no other dynamic behaviour, adding infrastructure just
to send an email would have been the wrong trade.

## Outcome

Both are live and owned by the client rather than by me — static files on free
hosting, with nothing that expires, needs renewing, or breaks quietly when a
dependency stops being maintained.

The useful part of this work was not technical. Building to someone else's taste
means getting requirements out of a person who thinks visually rather than in
specifications, and accepting that "it doesn't feel right yet" is real feedback
that has to be turned into a change. That is a different skill from the work I
do on infrastructure, and a better one to have practised than not.
