---
title: Partner Data API
slug: partner-data-api
year: 2025
role: Co-developer and technical contact
status: live
featured: true
order: 1
summary: A bearer-authenticated API that lets an external research partner search a national archaeology archive and pull collections into their own virtual research environment.
stack: [PHP, Symfony, API Platform, Docker, SQLite, AWS S3]
repo:
url:
---

## Problem

The STFC Hartree Centre needed programmatic access to Archaeology Data Service
holdings for a virtual research environment they were building. Researchers
using that VRE need to find a collection, see what is in it, and load the actual
files into a working environment where they can be manipulated — none of which
is possible against a website designed for human browsing.

The data also had to stay under our control. Handing over a database dump would
have been simpler and completely wrong: no access control, no revocation, no
record of what left.

## Approach

Built with one other senior developer, who did the larger share of the work. I
own it as the technical contact for the API and for questions about ADS data.

The service is API Platform on Symfony, containerised with Docker in both
development and production. Around ten endpoints model the archive the way it
actually works — three resources rather than one flat export:

- **Collections** — searchable, so the partner can find material by subject
- **Objects** — paginated within a collection, since collections get large
- **Representations** — the file versions of an object, both the original
  preservation copy and the dissemination copy

Almost everything is a `GET`. A single `PUT` endpoint exists so the partner can
request several specific objects in one call rather than issuing a request per
item. Nothing writes back into the archive.

Access is bearer token. Users are provisioned through a Doctrine console
command into a small SQLite store — there are four of them, which is the right
number, and a full user database would have been architecture for its own sake.
Tokens are issued once through a secrets link, and the whole service is
restricted to a static IP allowlist. Two independent controls, so a leaked token
alone is not enough.

Bulk file delivery is deliberately not the API's job. Files are mirrored to an
AWS S3 bucket on the partner's side and pulled from there, which keeps large
transfers off the metadata service.

## Outcome

Live and in use. The partner's VRE presents researchers with a desktop
environment holding the files they selected, ready for scientific work.

Weekly meetings with the partner team have run since June 2025. Beyond the
implementation, a lot of my contribution has been advising on how the front end
should present archaeological data types, and shaping endpoints so that
presentation is straightforward on their side — decisions that are much cheaper
to get right in the API than to work around in a client.
