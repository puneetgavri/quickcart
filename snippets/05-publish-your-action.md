# Publish your build-info action (Day 1 · Section 5)

You will move `build-info` into its own repo and release it as `v1.0.0`, the way real actions are shared.

## 1. Create the action repo (browser)

1. On github.com: **+** (top right) → **New repository**
2. Name: `build-info` · **Public** · leave README, .gitignore and license **unticked** → **Create repository**
3. Click **creating a new file**, name it `action.yml`
4. Paste the contents of `.github/actions/build-info/action.yml` from your Codespace
5. **Commit changes**

## 2. Release v1.0.0 (browser)

1. In the `build-info` repo: **Releases** (right side) → **Create a new release**
2. **Choose a tag** → type `v1.0.0` → **Create new tag: v1.0.0 on publish**
3. Release title: `v1.0.0` → **Publish release**

Do **not** tick "Publish this Action to the GitHub Marketplace". The instructor shows that part.

## 3. Use the published version (Codespace)

In `.github/workflows/ci.yml`, change the build-info step from the local folder to your release. Replace `YOUR-USERNAME` with your GitHub username:

```yaml
      - name: Create a build ID
        id: info
        uses: YOUR-USERNAME/build-info@v1.0.0
        with:
          app-name: quickcart
```

Then delete the local copy, commit and push:

```bash
git rm -r .github/actions/build-info
git commit -am "Use the published build-info action"
git push
```
