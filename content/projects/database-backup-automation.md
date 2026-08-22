---
title: Database Backup Automation
slug: database-backup-automation
year: 2025
role: Sole developer
status: live
featured: true
order: 5
summary: Every Oracle, PostgreSQL and MySQL backup at the archive was run by hand; now they run themselves, report to Slack, and have been restored from.
stack: [Bash, Python, Oracle, PostgreSQL, MySQL, cron, NFS, Slack]
repo:
url:
---

## Problem

When I moved into the System Officer role, database backups across all three
engines the organisation runs — Oracle, PostgreSQL and MySQL — were a manual
routine. Somebody had to remember, and somebody had to do it.

Manual backups fail in a specific way. They do not stop working loudly; they get
skipped on a busy week, then a busier one, and the gap is only found at the
point where it matters most. For a national archive, the backup is not a
convenience.

## Approach

Scripted the lot, one job per engine, scheduled with cron.

Dumps are compressed and written to NFS storage, into a directory structure the
scripts build themselves — year and month folders created automatically as they
are needed. A scheme that organises itself has no annual maintenance step to
forget, and nothing accumulates in one flat directory until it is unmanageable.

**Every job reports to Slack.** Each has its own webhook and its own bot, so a
result is attributable at a glance rather than arriving as an anonymous alert,
and everything is written to a log file as well. This is the part that makes the
rest worth having: an unmonitored backup job is a manual backup with extra
steps, because nobody finds out it stopped.

Backups land in more than one place. Alongside the primary NFS copy there is an
offsite NFS server in another country and a copy on the university campus, with
tape behind that. Past roughly eighteen months, tape is the only remaining copy.

Retention currently prunes beyond five years, which is due a review against the
formal retention policy rather than left at a number that seemed reasonable.

## Outcome

No manual step remains. Backups happen because the schedule says so, and if one
fails, Slack says so.

**A restore has been performed from these backups and completed cleanly.** That
matters more than any other sentence on this page: an untested backup is a
hope, not a recovery plan, and most backup systems have never actually been
asked the question.
