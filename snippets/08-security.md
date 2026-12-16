# Secure the pipeline (Day 2 · Section 8)

## 1. Secrets are masked in logs

1. Repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**
2. Name `DEMO_API_KEY`, value: anything, for example `sk-demo-123456`
3. Create `.github/workflows/secrets-demo.yml`, push, then run it from the Actions tab:

```yaml
name: Secrets demo

on:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  show:
    runs-on: ubuntu-latest
    steps:
      - name: Use a secret
        env:
          API_KEY: ${{ secrets.DEMO_API_KEY }}
        run: |
          echo "The key is: $API_KEY"
          echo "Length of the key: ${#API_KEY} characters"
```

## 2. Injection lab: the vulnerable workflow

Create `.github/workflows/issue-triage.yml`:

```yaml
name: Issue triage

on:
  issues:
    types: [opened]

permissions:
  contents: read

jobs:
  triage:
    runs-on: ubuntu-latest
    steps:
      - name: Greet the issue
        run: |
          echo "New issue: ${{ github.event.issue.title }}"
```

Push it. Then open an issue in your repo with this **title**:

```text
Checkout is broken"; echo "INJECTED - I can run any command:"; uname -a; whoami; echo "
```

Open the workflow run in the Actions tab and look at the **Greet the issue** step.

## 3. The fix: pass untrusted text through an environment variable

```yaml
      - name: Greet the issue
        env:
          TITLE: ${{ github.event.issue.title }}
        run: |
          echo "New issue: $TITLE"
```

Push the fix, open a second issue with the same title, and compare. Then **delete** `issue-triage.yml`, commit and push.

## 4. Pin actions to a full commit SHA

Replace each line on the left with the line on the right, in every workflow and in `.github/actions/setup-app/action.yml`:

| Tag (can be moved) | Full commit SHA (cannot be moved) |
| --- | --- |
| `actions/checkout@v7` | `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1` |
| `actions/setup-node@v7` | `actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0` |
| `actions/upload-artifact@v7` | `actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2` |

The `# v7.0.1` comment tells humans and Dependabot which version the SHA is.

## 5. Dependabot keeps the pins up to date

Create `.github/dependabot.yml`:

```yaml
version: 2
updates:
  # Keep the SHA-pinned actions in our workflows up to date.
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly

  # Keep the app's npm dependencies up to date.
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
```
