# QuickCart: GitHub Actions workshop

QuickCart is a small online shop. Its team builds on a laptop and copies files to the server by hand. In this workshop you build the CI/CD pipeline that ends that.

## Before Day 1 (10 minutes)

1. Click **Use this template** → **Create a new repository**
2. Owner: **your own account**. Name: `quickcart`. Visibility: **Public**
3. Tick **Include all branches** (you need the checkpoint branches)
4. **Create repository**
5. In your new repo: **Code** → **Codespaces** → **Create codespace on main**. Wait until VS Code opens in the browser (the first time takes a few minutes), then close the tab. On Day 1 it reopens in seconds.

## What's in here

| Path | What it is |
| --- | --- |
| `src/` | The app (Node.js + Express) |
| `test/` | Tests, run with `npm test` |
| `Dockerfile` | Packs the app into a container image (Day 2) |
| `.devcontainer/` | The Codespace setup: Node.js 24, Docker, GitHub CLI and the Actions extension |
| `snippets/` | Long boilerplate and commands to copy during the labs |
| `.github/actionlint.yaml` | Tells the workflow linter about the `codespace` runner label (Day 2) |

There is no `.github/workflows` folder yet. You write every workflow yourself, starting on Day 1.

## Fell behind? Use a checkpoint branch

Each section has a branch with the finished files. To catch up, replace your `.github` folder with the checkpoint's (settings such as rulesets, environments and secrets still have to be done by hand):

```bash
git fetch origin
git rm -r -q --ignore-unmatch .github
git checkout origin/day1/03-ci -- .github
git commit -m "Catch up to checkpoint day1/03-ci"
git push
```

| Branch | State after |
| --- | --- |
| `day1/02-first-workflow` | Section 2: `hello.yml` |
| `day1/03-ci` | Section 3: `ci.yml` with lint, tests, matrix, cache, artifacts, build |
| `day1/04-own-action` | Section 4: composite actions `setup-app` and `build-info` |
| `day1/05-published` | Section 5: `build-info` used as a published action |
| `day2/06-runner` | Section 6: `runner-demo.yml` for the self-hosted runner |
| `day2/07-cd` | Section 7: `cd.yml` with image, attestation, staging and production |
| `day2/08-secure` | Section 8: actions pinned to SHAs, Dependabot, secrets demo |
| `day2/09-governance` | Section 9: reusable workflow, security scan, workflow lint |

## Run it by hand

```bash
npm ci
npm run lint
npm test
npm start   # then open port 3000 from the Ports tab
```
