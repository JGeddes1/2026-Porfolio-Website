# Portfolio — Linux VPS

Portfolio site that presents itself as an SSH session into a personal VPS.
Career history lives in `/var/log/career`, skills are executables in
`/usr/local/bin`, projects live in `/srv/projects`.

Full spec: [DESIGN.md](./DESIGN.md).

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build     # content -> client -> ssr -> prerender
npm run preview
```

Output is a static `dist/` — deploy anywhere.

## Editing content

All content is authored in `/content` and compiled into two build artifacts by
`scripts/build-fs.mjs`. Both the terminal and the GUI are projections of the
same data, so a fact is never written twice.

| File | Becomes |
|---|---|
| `content/profile.json` | `~/about.txt`, `/proc/status`, `/etc/contact.conf`, GUI home |
| `content/career.json` | `/var/log/career/*.log`, GUI career timeline |
| `content/skills.json` | `/usr/local/bin/*`, GUI skill gauges |
| `content/projects/*.md` | `/srv/projects/<slug>/`, GUI project pages |

Project images go in `public/media/projects/<slug>/` and are referenced from
the `images:` frontmatter list.

Run `npm run content` after editing (`dev` and `build` do it automatically).

## Testing the shell

```bash
npm test
```

Runs `scripts/smoke.ts` — exercises the filesystem walker, parser, every
command and tab completion headlessly, with no browser. Add a check there when
you add a command.

## Checking content

```bash
npm run content:check
```

Reports every placeholder, invalid date, broken image reference and missing
asset. Runs automatically on `npm run build`. Use `content:check:strict` in CI
to fail the build while anything is unwritten.

Writing guidance, with worked examples: [content/WRITING.md](./content/WRITING.md).

## Adding images

```bash
npm run image -- <source> public/media/projects/<slug>/<name>.jpg [maxWidth]
```

Resizes, compresses and strips metadata — including any GPS coordinates a phone
camera recorded. Default max width is 1800px. Use `.jpg` for photographs and
`.png` for screenshots with flat colour and text.

Reference the result from the project's `images:` frontmatter. `content:check`
fails on any image referenced but not present, so a broken screenshot cannot
ship.

## Deploying

Pushing to `main` builds and publishes to GitHub Pages via
`.github/workflows/deploy.yml`. The workflow gates on typecheck, the shell test
suite and `content:check:strict`, so placeholder content or a failing test stops
the deploy rather than reaching the site.

The site is served at https://jamiegeddes.uk. `public/CNAME` carries the domain;
GitHub Pages reads it on every deploy.

**One-time setup in the repository:**

1. Settings → Pages → Build and deployment → Source: **GitHub Actions**
2. Settings → Pages → Custom domain: `jamiegeddes.uk`, then tick **Enforce HTTPS**
   once the certificate is issued
3. At the registrar, point the domain at GitHub Pages:
   - `A` records for the apex: `185.199.108.153`, `185.199.109.153`,
     `185.199.110.153`, `185.199.111.153`
   - `AAAA` records: `2606:50c0:8000::153`, `2606:50c0:8001::153`,
     `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME` for `www` → `JGeddes1.github.io`
