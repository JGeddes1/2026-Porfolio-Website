# DESIGN.md — Portfolio as a Linux VPS

> Living design + memory doc. Update as decisions land. Anything marked `DECISION:` is unresolved.
> Created 2026-08-20.

---

## 1. Concept

Portfolio site presents itself as an SSH session into a personal VPS. Visitor "connects", watches a boot sequence, lands at a shell prompt, and explores career/skills/projects by traversing a virtual filesystem with real Unix commands.

Role framing: **systems administrator / programmer**. The medium is the message — the site itself is the proof of competence.

**Core rule:** the metaphor must never cost a visitor the information. Every fact reachable by `cat` must also be reachable by clicking. See §6.

---

## 2. Two Modes (non-negotiable)

| Mode | Name | Who | Default for |
|---|---|---|---|
| A | **Terminal** (`tty`) | Technical visitors, peers, hiring engineers | Desktop, first visit |
| B | **GUI** (`startx`) | Recruiters, non-technical, mobile, screen readers | Mobile, reduced-motion, crawlers, `?gui=1` |

Both modes read the **same content source** (§7). GUI is not a stripped fallback — it is a full sleek modern portfolio that happens to keep the terminal aesthetic (mono type, dark palette, panel chrome).

Switching:
- In terminal: `startx` or `exit` → animated transition to GUI.
- In GUI: persistent top-right `[ >_ ]` button → drops back to terminal, same content node.
- Choice persisted in `localStorage` (`portfolio.mode`).

---

## 3. Boot Sequence

Runs once per browser session (`sessionStorage.booted`). Skippable at all times — any keypress/click/tap jumps to prompt. Skip hint visible from frame one: `[press any key to skip]`.

```
1. Black screen. Cursor blink. (300ms)
2. Connection line:
   ssh visitor@jamiegeddes.dev
   visitor@jamiegeddes.dev's password: ********
   Last login: <real timestamp, visitor's locale>
3. Kernel-ish boot log, fast scroll, green/amber [ OK ] tags:
   [ OK ] Started Career History Service.
   [ OK ] Mounted /srv/projects.
   [ OK ] Reached target Employable.
   (~14 lines, ~1.2s total, real-feeling but curated jokes)
4. Matrix rain wipe — 600ms, glyph column cascade resolving into the ASCII wordmark.
5. neofetch-style MOTD card + prompt.
```

Total budget: **under 3.5 seconds**. A portfolio that makes a recruiter wait loses.

> **P4 note:** the matrix canvas reads `--color-accent` from the live theme at
> runtime, so the rain can never drift from the palette when the accent changes.

**Matrix rain rules:**
- Canvas 2D, katakana + `01` + hex glyphs, single accent hue, low opacity.
- `prefers-reduced-motion: reduce` → static single frame, no cascade.
- Never runs behind readable text at full opacity. Idle screensaver after 90s inactivity: **shipped**, `ambient` variant at 55% opacity, dismissed by any interaction.

**Landing MOTD:**
```
       _                  _         ____
      | | __ _ _ __ ___ (_) ___   / ___|
   ... ASCII wordmark ...

  visitor@jamiegeddes ~ $

  Sysadmin / Programmer — <one-line tagline>

  OS      : PortfolioOS 2026.1
  Kernel  : 6.x-jamie
  Uptime  : <years> in infrastructure
  Shell   : bash 5.2
  Stack   : Linux · Bash · Python · <fill>
  Contact : cat /etc/contact.conf

  Type 'help' for commands, 'tour' for a guided walkthrough,
  or 'startx' if terminals aren't your thing.
```

---

## 4. Virtual Filesystem

The information architecture *is* the filesystem. Real Unix conventions — no invented paths that would make a sysadmin wince.

```
/
├── home/
│   └── jamie/
│       ├── about.txt              # bio
│       ├── README.md              # how to use this site
│       ├── resume.pdf             # real download
│       └── .bashrc                # easter egg: aliases + a joke
├── var/
│   └── log/
│       └── career/                # employment history AS LOG FILES
│           ├── 2019-current.log   # newest
│           ├── 2016-2019.log
│           └── archive/
├── usr/
│   └── local/
│       └── bin/                   # SKILLS AS EXECUTABLES
│           ├── bash*  python*  ansible*  docker*  terraform*
│           └── (ls -la shows "size" = proficiency, mtime = last used)
├── srv/
│   └── projects/                  # PORTFOLIO WORK
│       └── <project-slug>/
│           ├── README.md          # writeup
│           ├── stack.txt
│           ├── screenshots/
│           └── .git/              # fake log = project timeline
├── etc/
│   ├── contact.conf               # email, github, linkedin
│   ├── motd
│   └── passwd                     # easter egg
├── proc/
│   ├── status                     # current availability: open to work?
│   └── uptime
└── opt/
    └── certifications/
```

**Employment-as-logs** is the strongest idea in this doc. A job entry renders as:
```
2024-03-11 09:00:00 [INFO ] hired     role="Systems Administrator" org="<Company>"
2024-06-02 14:22:10 [WARN ] incident  "legacy backup job silent-failing 4 months"
2024-06-04 17:40:00 [ OK  ] resolved  "rewrote to restic + Healthchecks.io alerting"
2025-01-20 11:05:00 [INFO ] shipped   "Ansible fleet baseline, 120 hosts"
```
Achievements become log lines. `grep` over them actually works. This is the demo moment.

`DECISION:` real employers/dates vs. semi-anonymised. Real is stronger; confirm NDA-safety per role.

---

## 5. Command Set

**Tier 1 — must work, MVP**
`help` `ls` `cd` `pwd` `cat` `clear` `whoami` `tree` `tour` `startx` `exit` `contact` `history`

> **P2 status:** all of Tier 1 is live, plus `grep` (pulled forward from Tier 2 —
> a pipeline with nothing to pipe into cannot be tested) and hidden `echo`/`wc`.
> `tour` and the hint bar shipped early too: the shell is hostile without them.
> 35 headless checks cover it — `npm test`.

**Tier 2 — the sysadmin flex** — all shipped
`grep` (over career logs — the killer demo) · `find` · `man <topic>` · `neofetch` · `ps aux` (projects as processes) · `top`/`htop` · `uname -a` · `uptime` · `df -h` (skills as disk usage %) · `cat /proc/status` · `curl` · `wget resume.pdf` · `date` · `free`

> **`curl` is not a joke endpoint.** `scripts/build-fs.mjs` emits a real
> machine-readable resume to `/api/resume.json` (~19KB, generated from the same
> content), so anyone who tries `curl <site>/api/resume.json` from their own
> terminal gets a usable document back. `public/api/` is gitignored — it is
> derived, and regenerated by every build.

> **`man` reads the command registry**, so every command documents itself and
> cannot drift. Four hand-written topic pages (`career`, `skills`, `projects`,
> `jamie`) cover things that are not commands. A test renders `man` for every
> registered command to catch a page that throws.

**Tier 3 — easter eggs**
`sudo <anything>` → `visitor is not in the sudoers file. This incident has been reported.` · `rm -rf /` → mock refusal + reformat gag, no real damage · `sl` → ASCII train · `vim` → "how do I exit" joke, `:q!` works · `fortune` · `cowsay` · `htop` → animated fake load · `ping` · `matrix` → replay rain · `ssh <anything>` → permission denied (publickey) · `nano` → **actually works**: opens any file in a read-only nano pane with real chrome, line numbers and a working `^X`. `vim`'s joke is that you cannot leave, so `nano` had to genuinely work or the pair is just two gags.

**Shell mechanics that must be right or the whole illusion dies:**
- **Tab completion** for commands and paths (with common-prefix + double-tab listing).
- **Up/Down arrow** history, persisted per session.
- `Ctrl+L` clear, `Ctrl+C` cancel line, `Ctrl+U` kill line.
- Relative + absolute paths, `..`, `~`, `-` (previous dir).
- Unknown command → `bash: <cmd>: command not found` *plus* a helpful `Did you mean ...?` line. Never leave a visitor stuck.
- Piping: at minimum `ls | grep x` and `cat x | grep y`. `DECISION:` scope of pipe support — real mini-parser vs. two hardcoded cases. Recommend a real tiny tokenizer; it's ~150 LOC and pays for itself in credibility.

---

## 6. Non-Technical Visitor Path

The single biggest risk: a recruiter opens the site, sees a black box, and leaves in 4 seconds. Mitigations, all shipped:

1. **Persistent hint bar** below the prompt, always visible, rotating suggestions:
   `try: ls  ·  cat about.txt  ·  tour  ·  startx (normal website)`
2. **`tour` command** — guided auto-play. Runs real commands with a boxed caption above each, then an unmissable accent-highlighted control: `[ Press ENTER for the next step ]`, which is also clickable for anyone who will not type. `q` quits. Covers: about → career → skills → projects → contact.
Tour steps are derived from content, not hardcoded — a renamed job once left the tour running `cat` against a file that no longer existed. Tests now assert every step both runs a real command and *succeeds*; the earlier check only asserted "produces output", which a failing `cat` satisfies.
3. **Clickable everything.** Every path, filename, and command in output is a link that runs the command. Terminal purists ignore it; everyone else survives. Hover shows underline + pointer.
4. **`startx` escape hatch**, present from the first frame — a labelled button on the *boot screen itself*, not only once the prompt appears, plus the MOTD, the hint bar, and a persistent top-right button in the shell. The button reads "Normal website →" rather than `startx`: the shell command name means nothing to the people the button exists for.
5. **First-visit overlay** — **shipped**. Once ever, not once per session (`localStorage`). Names what the site is, points at the `grep`-able career log, and offers three exits: guided tour, normal site, or explore. Escape dismisses; focus lands on the first button.
6. **Mobile defaults to GUI.** Typing on a phone keyboard into a fake shell is hostile. Terminal available on mobile via button, with a tap-command palette instead of raw typing — **shipped**: on coarse pointers, ten common commands render as labelled buttons below the prompt. The input stays available for anyone who wants it.
7. **Idle nudge** — **shipped**. 20s with zero input pulses the hint bar and appends `stuck? type 'tour'`. Fires only while the visitor has run *nothing at all*; someone already using the shell is not nagged. Distinct from the 90s matrix screensaver.

---

## 7. Content Architecture

Single source of truth. Content authored once, rendered by both modes.

```
/content
  profile.json          # name, tagline, contact, availability
  career.json           # jobs[] with logLines[] + prose summary
  skills.json           # name, category, level, lastUsed, blurb
  projects/
    <slug>.mdx          # frontmatter + writeup body
```

A build step compiles these into a **virtual filesystem tree** (`fs.json`) that the terminal walks: nodes have `type` (dir/file/exec), `content`, `mtime`, `size`, `permissions`. GUI mode renders the same objects as cards/timelines.

Adding a job = editing one JSON file. Both modes update. No duplicated content, ever.

---

## 8. Visual Design

**Palette** — dark base, one accent. Avoid the tired pure-`#00FF00` on black; it reads 1999, not sleek 2026.

```
--bg          #0B0E14   near-black, faint blue cast
--bg-panel    #121721
--fg          #C8D3E0   soft off-white body text
--fg-dim      #6B7A90   secondary / timestamps
--accent      #4ADE80   terminal green, muted     DECISION: green vs amber #FFB454 vs cyan #56B6C2
--accent-2    #7AA2F7   links, paths
--warn        #E5C07B
--error       #F07178
--ok          #4ADE80
```

**Type:** JetBrains Mono (primary, has ligatures + great box-drawing coverage). Fallback stack `ui-monospace, SFMono-Regular, Menlo, monospace`. GUI mode may pair with Inter for long prose. Self-host — no external font CDN.

**Texture (subtle, all toggleable via `crt on|off`):**
- Scanlines at ~3% opacity, 2px pitch.
- Faint vignette.
- Text glow: 1px accent-colored shadow, low alpha. No bloom soup.
- Cursor: solid block, 530ms blink (real bash timing).
- Optional 0.4px CRT curvature on the container. `DECISION: ship or cut` — leaning cut, it hurts readability on 4K.

**Motion:** typewriter reveal for command output at ~1200 chars/sec (fast enough not to annoy, slow enough to feel alive). Instant on repeat commands. All animation respects `prefers-reduced-motion`.
Shipped with two extra guards: total reveal is capped near 500ms so a large `tree` never holds the reader hostage, and any keypress or click finishes the reveal immediately. The visitor's own echoed input is never animated — only output is.

**GUI mode look:** same palette, spacious grid, large type, project cards with hover states, career timeline rail, skill bars styled as `df -h` gauges. Terminal DNA without the terminal.

**Light theme** (added 2026-08-25, system-preference removed same day): GUI mode only. Dark unless the visitor explicitly clicks the toggle — the site does not follow the OS preference. First deployed following `prefers-color-scheme`, and a visitor on a light-mode OS landed in light mode by default, which read as broken rather than themed for a site whose identity is dark. Resolved by an inline script in `<head>` before first paint — doing it in React would flash the wrong palette between HTML arriving and hydration.
The **terminal is deliberately excluded** and pins itself with `.force-dark`. A shell with a matrix boot sequence is a dark artefact; a light one reads as broken rather than themed. Every light pair clears WCAG AA — the accent had to move from `#4ade80` to `#0f7a43`, since the terminal green is 1.7:1 on white.
Shipped at P5: Inter for prose, JetBrains Mono retained for every label, path, timestamp and log line — so the two modes read as one system. Section headings are filesystem paths (`/srv/projects`, `/var/log/career`), which is what ties the GUI back to the shell without imitating it.
Project bodies render through a ~90-line markdown subset renderer rather than a library: the content is ours and uses a known subset, so a full parser would be ~30KB of dependency to render text we control.
`startx` no longer cuts — the terminal collapses to a scanline and blinks out like a CRT losing signal, 420ms, skipped under reduced-motion.

---

## 9. Technical Stack

**LOCKED 2026-08-20: React 19 + Vite 8 + TypeScript + Tailwind 4, prerendered by our own script.**

```
react + react-dom       19.x
react-router            7.x
tailwindcss             4.x   (CSS-first @theme, @tailwindcss/vite)
typescript              7.x
@fontsource/jetbrains-mono    (latin subsets only)
```

**Why not Next.js:** the only argument for Next was SEO — a client-rendered terminal is invisible to Google, to LinkedIn unfurls, and to ATS scrapers. Prerendering closes that gap. Next's server model was never a fit for a site whose entire premise is "static files on a box."

**Why not an SSG plugin:** `vite-react-ssg` was the plan and was rejected during scaffolding — it peers on `react-router-dom@^6` and imports `react-router-dom/server.js`, a path that no longer exists in router 7. `react-router-dom` has no v8 at all. Adopting it would have pinned the project to a 2024 router major on day one.

Instead: `scripts/prerender.mjs`, ~60 lines. `react-router` 7 exports `StaticRouter` directly, the route set is fixed and known, so the whole job is `renderToString` per path plus per-route `<title>`/`og:` injection. Zero framework version coupling.

**Build pipeline:**
```
npm run content       content/ -> src/content/{fs.json,content.json}
npm run build:client  vite build            -> dist/
npm run build:server  vite build --ssr      -> dist/server/
node scripts/prerender.mjs                  -> 16 static HTML files
```
Each non-root route emits `<path>/index.html`, so static hosts serve clean URLs with no rewrite rules.

**Split:**
- **GUI routes** (`/`, `/about`, `/career`, `/projects`, `/projects/:slug` ×10, `/contact`, `/404`) — prerendered to real HTML. Verified: `/career` static HTML contains the full log lines; `/projects/project-01` carries its own title and description.
- **Terminal** — mounted client-side only, via a local `ClientOnly` component. Verified absent from prerendered HTML.
- Crawlers and no-JS visitors land on GUI HTML by default and never see a black box.

**Terminal is hand-rolled.** No `xterm.js` — it targets real PTYs, fights Tailwind on styling, and blocks the clickable-output requirement in §6.3. The shell is ~600 LOC of our own: tokenizer, filesystem walker, command registry, history ring, tab-completion trie.

**Canvas only for matrix rain** (§3). No animation library.

**Build/deploy:** `vite build` → static `dist/` → Cloudflare Pages or Netlify. No server, no runtime cost.

**Structure:**
```
src/
  terminal/
    Shell.tsx           # input loop, history, key handling
    parser.ts           # tokenizer + pipe support
    commands/           # one module per command, registry-registered
    fs.ts               # virtual filesystem walker
    completion.ts
  gui/
    routes/
    components/
  content/              # generated fs.json + parsed content
  styles/
content/                # authored source (§7)
public/media/           # project images (user-supplied)
```

**Budget:** LCP < 1.5s, JS < 150KB gzipped, Lighthouse >= 95 on GUI routes.
**Final: initial JS 99.3 KB gzip**, after splitting the terminal into a 38.5 KB chunk that only loads in `tty` mode. Contrast audited to WCAG AA on every surface; `fg-dim` and `fg-faint` were both below the threshold and were raised.
Measured after P7 plus content: **JS ~118 KB gzip, CSS 6.0 KB gzip.** The full Tier 2/3 command set cost 4.4 KB; the rest of the growth is written content. Shell 5.3 KB; boot/matrix/CRT 2.5 KB; the rest is content, which now dominates.
**Watch item:** `content.json` ships in full on first load. Past ~130 KB, split project bodies out so they load per route.
Font note: import `@fontsource/jetbrains-mono/latin-*.css`, never the unprefixed files — those pull Cyrillic/Greek/Vietnamese subsets and cost 20 KB gzip of dead `@font-face`.

**Accessibility:** terminal output region `aria-live="polite"`; input is a real `<input>`; keyboard operation inherent; GUI mode is the screen-reader path, WCAG AA contrast minimum.

---

## 10. Media Assets

**Project imagery: user-supplied.** Jamie provides real screenshots/images per project. No generation needed, no deadline pressure. Drop them in `public/media/projects/<slug>/`.

Handling requirements for supplied images:
- Build step generates WebP + AVIF derivatives at 1x/2x, plus a blurred LQIP placeholder.
- `<img loading="lazy" decoding="async">` with explicit `width`/`height` to prevent layout shift.
- In terminal mode a project image is referenced but not inlined — `ls screenshots/` lists them, clicking opens a lightbox framed as an image-viewer window. Terminal purity preserved; the picture is still one keystroke away.
- Dark-mode treatment: subtle border + slight desaturation at rest, full saturation on hover, so screenshots do not glare against `--bg`.

**Remaining non-project assets — buildable in code, no generation service required:**

| Asset | Approach |
|---|---|
| Matrix boot cascade | Canvas 2D, hand-written. Better than video: resolution-independent, ~2KB, palette-matched, instantly tunable. |
| ASCII wordmark | Generated from a figlet font, checked into the repo as text. |
| OG social card (1200x630) | Rendered once from an HTML template via headless screenshot, committed as PNG. |
| 404 kernel panic | Pure text + CSS. A real panic trace is text — art would be less convincing. |
| Portrait / avatar | Jamie's own photo, CSS glitch/scanline treatment applied at runtime. |
| Ambient hero background | CSS gradient mesh + subtle canvas noise, or cut entirely. |

Net: the site ships with **zero generated media**. Everything is code or real work product — which is more honest for a sysadmin portfolio anyway.

---

## 11. Build Phases

- **P0 — assets:** Jamie collects project screenshots into `public/media/projects/<slug>/`. No external deadline.
- **P1 — skeleton:** DONE 2026-08-20. repo, stack, palette, fonts, content JSON schema, fs.json builder.
- **P2 — shell core:** DONE 2026-08-20. input loop, history, tab completion, Tier 1 commands, filesystem walk. Ugly but functional.
- **P3 — content:** DONE 2026-08-23. Real bio, career logs across five roles, 27 skills, eleven projects written up. Validator reports 0 blocking.
- **P4 — boot + polish:** DONE 2026-08-20. boot sequence, matrix rain, typewriter, CRT layer, clickable output.
- **P5 — GUI mode:** DONE 2026-08-22. static routes, cards, timeline, `startx` transition, mobile default.
- **P6 — onboarding:** DONE 2026-08-22. hint bar, `tour`, first-visit overlay, idle nudge.
- **P7 — Tier 2/3 commands, easter eggs, `grep` demo.** DONE 2026-08-22.
- **P8 — perf, a11y, SEO, ship.** DONE 2026-08-25 apart from the DNS switch-on, which is Jamie's to do.
  Analytics deliberately dropped — optional for a personal site, and self-hosting Plausible means another service to run.

---

## 12. Open Decisions

| # | Question | Leaning |
|---|---|---|
| 1 | ~~Framework~~ | **LOCKED: React + Vite + TS + Tailwind + `vite-react-ssg`** |
| 2 | ~~Accent hue~~ | **DECIDED: muted green `#4ADE80`** |
| 3 | ~~Real employer names + dates?~~ | **DECIDED: real names, real dates** |
| 4 | ~~Pipe support depth~~ | **DONE: real tokenizer, quotes + n-stage pipelines** |
| 5 | ~~CRT curvature~~ | **Cut. Scanlines + vignette shipped, toggled by `crt on\|off`** |
| 6 | ~~Idle matrix screensaver~~ | **DONE: 90s, ambient variant** |
| 7 | ~~Project count + slugs~~ | **DONE: eleven, real slugs** |
| 8 | ~~Domain name~~ | **jamiegeddes.uk.** A custom domain means `base` stays `/`, so the repo name no longer affects the URL. |
| 9 | ~~Analytics~~ | **Dropped. Not worth a service to run for a personal site.** |
| 10 | Blog / `/var/log/thoughts`? | Phase 2, post-launch |
| 11 | ~~Backup retention: did we extend it?~~ | **CONFIRMED from the DR plan: old data was discarded after 90 days; most databases are now agreed at twelve months. On the site.** |
| 12 | ~~Free project slot~~ | **FILLED: Bouldering Beta and Marketplace Watcher** |
| 13 | ~~Repo name~~ | **Moot: the custom domain serves from the root whatever the repo is called.** |
| 14 | Language the Marketplace Watcher is written in | Jamie to confirm |
| 15 | Publish a CV at `public/media/resume.pdf`? Current copy predates the System Officer role and carries personal contact details | Held in `private/` |

---

## 13. Anti-Goals

- No login walls, no fake "hacking" minigames, no password-cracking theatre.
- No sound by default.
- No gatekeeping — the terminal must never be the only way to reach a fact.
- No unskippable animation.
- No gibberish fake code on screen. A sysadmin will read it.
- No 1999 green-on-black cliché. Modern, restrained, deliberate.
