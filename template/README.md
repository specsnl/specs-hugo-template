# [[ .ProjectName ]]

The website [[ .Domain ]]: a static site, built with [Hugo](https://gohugo.io/)[[ if .AddTailwind ]] and
[Tailwind CSS](https://tailwindcss.com/)[[ end ]].

## Local setup

### Requirements

- [Docker](https://www.docker.com/products/docker-desktop) (macOS users should prefer
  [OrbStack](https://orbstack.dev/download))
- [Task](https://taskfile.dev/installation/)
- [gh](https://cli.github.com), logged in, with the [actions-lock](https://github.com/github/gh-actions-lock) extension
  (`gh extension install github/gh-actions-lock`), only to change the actions of a workflow

Hugo, Node.js, pnpm[[ if .AddE2E ]], nginx and Playwright[[ else ]] and nginx[[ end ]] all run in Docker containers.

### Tasks

| Task                   | What it does                                                                               |
|------------------------|--------------------------------------------------------------------------------------------|
| `task serve`           | Start the Hugo development server with live reload on <http://localhost:1313>              |
| `task build`           | Build the site into `public/`                                                              |
| `task preview`         | Build the site and serve `public/` with nginx, like production, on <http://localhost:8080> |
[[- if .AddE2E ]]
| `task e2e:test`        | Build the site and run the Playwright E2E tests against it                                 |
[[- end ]]
| `task audit`           | Audit the Node packages                                                                    |
| `task md:check`        | Check the style of the markdown files                                                      |
| `task md:fix`          | Align the markdown tables and fix what markdownlint can                                    |
| `task checkall`        | Run every check: markdownlint, the audit and [[ if .AddE2E ]]the E2E tests[[ else ]]the build[[ end ]]                                 |
| `task actions:lock`    | Write `.github/workflows/actions.lock`; runs on the host, with your `gh` login             |
| `task pnpm -- …`       | Run a pnpm command, e.g. `task pnpm -- outdated`                                           |
| `task dc:run:<s> -- …` | Run a command in a Compose service, e.g. `task dc:run:hugo -- hugo version`                |
| `task down`            | Remove the containers, networks and volumes                                                |

Set `DOCKER_HUGO_PORT` or `DOCKER_WEB_PORT` when the default ports are taken. The Hugo version is pinned in one
place: the `hugo` image in `compose.yml`, which CI uses as well.
[[- if .AddE2E ]]

Raise Playwright in two places at once: `@playwright/test` in `package.json` (an exact version, without `^`) and the
`playwright` image in `compose.yml`. CI fails when they differ, also on a Dependabot pull request, which
raises only the package.
[[- end ]]

## Structure

- `layouts/home.html`: the page; its parts are in `layouts/_partials/`
- `assets/css/main.css`: the styles[[ if .AddTailwind ]]; Tailwind CSS finds the classes through `hugo_stats.json`[[ else ]], minified and fingerprinted by Hugo[[ end ]]
- `static/`: images, fonts, favicons and `robots.txt`, copied to the site as they are
- `hugo.yaml`: the title, description and language of the site
[[- if .AddE2E ]]
- `e2e/`: the Playwright tests
[[- end ]]

## GitHub Actions

The workflows name full versions of actions, and `.github/workflows/actions.lock` holds their commits, which are what
GitHub runs. After changing a `uses:`, run `task actions:lock` and commit the lockfile with it: a workflow that doesn't
match the lockfile doesn't start, and the `Actions lockfile` job fails. Dependabot updates both, in one pull request for
all actions.

## Deployment

Every push to `main` builds the site and deploys `public/` to GitHub Pages (`.github/workflows/deploy.yml`). Before
the first deployment, GitHub Pages has to be enabled with "GitHub Actions" as the source and `[[ .Domain ]]` as the
custom domain, and the DNS of [[ .Domain ]] has to point to GitHub Pages.

The site is plain HTML, CSS, images and fonts, so any other static web server or host can serve `public/` too.
