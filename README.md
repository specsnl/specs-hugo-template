# specs-hugo-template

A [Specs](https://github.com/specsnl/specs-cli) template for static websites built with [Hugo](https://gohugo.io/),
optionally with [Tailwind CSS](https://tailwindcss.com/) and [Playwright](https://playwright.dev/) E2E tests, and
deployed to GitHub Pages.

Everything runs in Docker through [Task](https://taskfile.dev/): Hugo, Node.js, pnpm, nginx, markdownlint and
Playwright. The generated project's README lists its tasks.

## Install/Usage instructions

**Requirements:**

- [Specs CLI](https://github.com/specsnl/specs-cli)
- [Docker](https://www.docker.com/products/docker-desktop) and [Task](https://taskfile.dev/installation/): the
  post-use hook installs the Node packages (creating `pnpm-lock.yaml`) and aligns the markdown tables
- [gh](https://cli.github.com), logged in, with the [actions-lock](https://github.com/github/gh-actions-lock) extension
  (`gh extension install github/gh-actions-lock`), for the post-use hook that writes `.github/workflows/actions.lock`.
  Without them the hook only warns; run `task actions:lock` in the project later, because its CI fails without the
  lockfile

The repository is private, so specs-cli clones it over SSH with your GitHub key.

Download the template and store it locally:

```bash
specs template download git@github.com:specsnl/specs-hugo-template specs-hugo-template
```

Or use it directly without downloading:

```bash
specs use git@github.com:specsnl/specs-hugo-template <dir-name>
```

## Variables

| Variable             | Default                         | Used for                                                      |
|----------------------|---------------------------------|---------------------------------------------------------------|
| `ProjectName`        | `Acme`                          | The site title and the README heading                         |
| `ProjectShortName`   | `acme`                          | The `package.json` name                                       |
| `ProjectDescription` | `The website of <ProjectName>.` | The meta description                                          |
| `Domain`             | `acme.nl`                       | The `baseURL` and the GitHub Pages custom domain              |
| `Locale`             | `nl` (or `en`)                  | The `lang` of the page                                        |
| `RepoName`           | `specsnl/acme-website`          | The `source` of the rulesets in `.github/rulesets/`           |
| `IssueTracker`       | `github` (or `linear`)          | The PR title scope: `#123` or `<IssuePrefix>-123`             |
| `IssuePrefix`        | `ACME`                          | The Linear team key, when `IssueTracker` is `linear`          |
| `AddTailwind`        | `true`                          | Tailwind CSS 4; without it `assets/css/main.css` is plain CSS |
| `AddE2E`             | `true`                          | Playwright E2E tests; without them CI runs a "Build site" job |

The image and package versions are pinned once, under `computed` in `project.yml`. Dependabot keeps them up to date
in the generated project.

## Overview task commands

An overview of all Task commands:

```bash
$ task --list

task: Available tasks for this project:
* check:                  Run every check of the template, and those of the project rendered for every case in cases/
* cleanup:                Cleanup of almost all git gitignored files and untracked files
* test:                   Test the specs template
* update:                 Update the specs template
* validate:               Validate the specs template
* actions:lock:           Write .github/workflows/actions.lock, the commit of every action the workflows use
* cleanup:dry-run:        Display all files that are either ignored or untracked
* test:cleanup:           Cleanup specs template test files
* test:interactive:       Test the specs template interactively
```

Pass variables to `task test` after `--`, e.g. `task test -- --arg AddTailwind=false --arg AddE2E=false`. Booleans
passed with `--arg` need specs-cli v0.0.16 or later
([#180](https://github.com/specsnl/specs-cli/issues/180)); with older versions use a values file:
`task test -- --values values.json`.

## Checks

```bash
task check                # everything below
task validate             # validate the template
task check:own            # check the workflow and the README of the template itself
task check:files          # render every case without hooks, and check its files (see below)
task check:case:default   # render one case with its hooks and run the project's own checks
```

A case is a values file in `cases/`; what it leaves out gets its default. CI runs every file in that directory, on
each pull request and every week, so a new case only needs a new file.

`task check:files` checks the JSON, YAML, TOML and GitHub workflows, and the links between the Markdown files.

The images of the tools for `task check:own` and `task check:files` are in `compose.yml`, where Dependabot keeps them up
to date.

The ruleset for `main` requires the `CI gate` check: it fails when any other job does, and its name doesn't change with
the cases. The ruleset is in `.github/rulesets/`, but GitHub does not read it from there: import it under the
repository's Settings → Rules → Rulesets after changing it.

The workflow of this repository has a lockfile of its own, `.github/workflows/actions.lock`, apart from the one the
post-use hook writes in a new project. After changing a `uses:` in `.github/workflows/`, run `task actions:lock` and
commit the lockfile with it: the `Actions lockfile` job fails when they don't match. Dependabot updates both.

## License

The MIT License (MIT). Please see [License File](LICENSE) for more information.
