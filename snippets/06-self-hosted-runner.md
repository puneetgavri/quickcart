# Register a self-hosted runner in your Codespace (Day 2 · Section 6)

## 1. Get the commands from GitHub

Your repo → **Settings** → **Actions** → **Runners** → **New self-hosted runner** → choose **Linux** and **x64**.

GitHub shows commands with a token in them. Run them in the Codespace terminal, **but start in your home folder** so the runner files stay out of your repo:

```bash
mkdir -p ~/actions-runner && cd ~/actions-runner
# paste the "Download" commands from GitHub here (curl ... and tar ...)
```

## 2. Configure it with the label `codespace`

Use the `./config.sh` line from GitHub, and add `--labels codespace --unattended` to the end:

```bash
./config.sh --url https://github.com/YOUR-USERNAME/quickcart --token PASTE-TOKEN-HERE --labels codespace --unattended
```

## 3. Start it

```bash
./run.sh
```

Leave this terminal open: the runner is waiting for jobs. Open a **new** terminal (the **+** in the terminal panel) for anything else.

## 4. The demo workflow

Create `.github/workflows/runner-demo.yml`:

```yaml
name: Runner demo

on:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  on-github:
    name: On a GitHub-hosted runner
    runs-on: ubuntu-latest
    steps:
      - name: Where am I?
        run: |
          echo "Machine: $(hostname)"
          echo "User:    $(whoami)"
          echo "Leftovers from earlier runs:"
          cat ~/leftover.txt 2>/dev/null || echo "  (none: this machine is brand new)"
          date >> ~/leftover.txt

  on-my-machine:
    name: On my self-hosted runner
    runs-on: [self-hosted, codespace]
    steps:
      - name: Where am I?
        run: |
          echo "Machine: $(hostname)"
          echo "User:    $(whoami)"
          echo "Codespace: ${CODESPACE_NAME:-not a codespace}"
          echo "Leftovers from earlier runs:"
          cat ~/leftover.txt 2>/dev/null || echo "  (none yet)"
          date >> ~/leftover.txt
```

## Stopping and starting the runner

- Stop: `Ctrl+C` in the runner terminal
- Start again: `cd ~/actions-runner && ./run.sh`
