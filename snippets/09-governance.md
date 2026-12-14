# Governance (Day 2 · Section 9)

## 1. A repo variable

Repo → **Settings** → **Secrets and variables** → **Actions** → **Variables** tab → **New repository variable**: name `COMPANY_NAME`, value `QuickCart`.

Add this step at the end of `hello.yml`:

```yaml
      - name: Repo settings
        env:
          COMPANY_NAME: ${{ vars.COMPANY_NAME }}
        run: echo "Company from the repo variable is ${COMPANY_NAME:-not set yet}"
```

## 2. Use the platform team's reusable workflow

In `ci.yml`, delete the whole `lint` job and the whole `test` job. Put this job in their place:

```yaml
  # The platform team's golden path: lint + tests in one line.
  ci:
    uses: puneetgavri/platform/.github/workflows/node-ci.yml@v1
    with:
      node-versions: '["22", "24"]'
```

Then make the `build` job wait for it. Change `needs: [lint, test]` to:

```yaml
    needs: ci
```

Keep everything else in the `build` job as it is.

## 3. The security scan

Create `.github/workflows/security-scan.yml`:

```yaml
name: QuickCart security scan

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  security-scan:
    uses: puneetgavri/platform/.github/workflows/security-scan.yml@v1
```

## 4. A third-party action (for the policy demo)

Create `.github/workflows/workflow-lint.yml`:

```yaml
name: Lint workflows

on:
  push:
    paths: ['.github/**']
  pull_request:
    paths: ['.github/**']
  workflow_dispatch:

permissions:
  contents: read

jobs:
  actionlint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1

      # A third-party action from the Marketplace (not made by GitHub or by us).
      - name: Lint the workflow files
        uses: raven-actions/actionlint@b2c081142d48083ced1b35912160cab58b91b816 # v2.3.0
```

## 5. Action policy for your repo

Repo → **Settings** → **Actions** → **General** → **Actions permissions**:

1. Choose **Allow YOUR-USERNAME, and select non-YOUR-USERNAME, actions and reusable workflows**
2. Tick **Allow actions created by GitHub**
3. Leave **Allow actions by Marketplace verified creators** unticked
4. In **Allow specified actions and reusable workflows**, paste:

```text
docker/*, puneetgavri/*
```

5. **Save**, then re-run **Lint workflows** from the Actions tab: it is now blocked.
6. Add `raven-actions/actionlint@*` to the list, save, and re-run: it works again.
