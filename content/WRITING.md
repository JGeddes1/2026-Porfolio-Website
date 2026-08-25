# Writing the content

Reference for filling `/content`. Not read by the build — this file is for you.
Run `npm run content:check` at any point to see what is still unwritten.

---

## The career log is the whole site

Every other portfolio has a bullet list. This one has a searchable log, and a
visitor can run `grep incident /var/log/career/*` against it. That only pays off
if the lines are written like real log lines.

**A log line is an event, not a responsibility.**

Bad — this is a job description, not an event:

```
{ "level": "INFO", "event": "duties", "msg": "Responsible for server maintenance and user support" }
```

Good — something happened, on a date, with a number in it:

```
{ "ts": "2024-06-02T14:22:10", "level": "WARN",  "event": "incident",  "msg": "nightly backup job silent-failing since Feb, 4 months of restore points gone" }
{ "ts": "2024-06-04T17:40:00", "level": "OK",    "event": "resolved",  "msg": "rebuilt on restic + Healthchecks.io, alerting on missed runs" }
{ "ts": "2025-01-20T11:05:00", "level": "INFO",  "event": "shipped",   "msg": "Ansible baseline across 120 hosts, provisioning down from 2 days to 20 minutes" }
```

Note the shape: **WARN then OK** tells a story in two lines. A problem you found
and then fixed is far more convincing than a capability you claim.

### Levels

| Level | Use for |
|---|---|
| `INFO` | hired, promoted, shipped, migrated, certified |
| `WARN` | a problem you discovered — outage, risk, tech debt, near-miss |
| `OK` | the resolution of a WARN, or a milestone hit |
| `ERROR` | something that genuinely broke. Use sparingly, and always follow with an `OK` |

### Event names

Lowercase, one word, reused across jobs so `grep` is useful:
`hired` `promoted` `shipped` `migrated` `resolved` `incident` `automated`
`hardened` `tested` `reviewed` `presented` `queried` `catalogued` `onboarded` `liaised` `awarded`
`certified` `decommissioned` `adopted` `left`

Reusing them is the point — `grep automated /var/log/career/*` should return
your automation work across every employer.

### Aim per job

4-6 lines. At least one with a number. At least one `WARN` → `OK` pair.
Timestamps do not need to be exact — the date should be true, the clock time
just needs to look plausible.

---

## Projects

Each `content/projects/<slug>.md` is one project. Rename the stubs to real
slugs (`backup-overhaul.md`, not `project-03.md`) — the slug becomes the URL and
the directory under `/srv/projects`.

**`summary`** is one sentence, and it should name the *problem*, not the stack.
"Nightly backups had been failing silently for four months" beats "A backup
solution using restic and Python".

**Body** has three headings, already stubbed:

- **Problem** — what was broken, slow, manual, or on fire. Be concrete.
- **Approach** — what you built and why that shape. This is where a technical
  reader decides whether you know what you are doing.
- **Outcome** — a number if you have one. Hours saved, uptime, hosts covered,
  tickets deflected, cost removed.

**Images** go in `public/media/projects/<slug>/`. Reference them in the
frontmatter `images:` list. The validator fails the build if a referenced image
is not on disk, so you cannot ship a broken screenshot.

Screenshots of terminal output, dashboards, network diagrams and monitoring
graphs all work well here. Avoid a wall of code.

---

## Skills

`level` is 0-100 and drives both the reported file size in
`ls -l /usr/local/bin` and the gauge in GUI mode. `lastUsed` becomes the file's
mtime.

Be honest with the range. A list where everything is 85+ reads as noise; a list
with a real spread reads as someone who knows the difference between what they
are strong at and what they have touched. The validator warns if everything is
60+.

---

## Profile

- **`tagline`** — one line, under ~90 characters. What you keep running, and why
  it stays up. This is the first thing on the page and the LinkedIn preview.
- **`about`** — 3-4 paragraphs, separated by blank lines. Prose, first person.
- **`system.uptimeSince`** — your first day in the industry, `YYYY-MM-DD`. Drives
  the "N years in infrastructure" line in `neofetch`.
- **`availability.note`** — short and current. It renders as a live status dot in
  GUI mode and as process state in `/proc/status`.
