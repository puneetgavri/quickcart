# Deploy QuickCart (Day 2 · Section 7)

## Containers by hand first

```bash
docker build -t quickcart:local .
docker run -d --name quickcart-local -p 3000:3000 -e APP_ENV=by-hand quickcart:local
curl http://localhost:3000/health
docker rm -f quickcart-local
```

## Steps for the deploy-staging job

You type the top of `cd.yml` and the job header (`runs-on`, `environment`, `env`) yourself. Then paste these steps:

```yaml
    steps:
      - uses: actions/checkout@v7

      - name: Build the image (once, for this commit)
        run: docker build -t "quickcart:$GITHUB_SHA" .

      - name: Start the new version
        run: |
          docker rm -f quickcart-staging || true   # remove the old version, if any
          docker run -d --name quickcart-staging -p "$PORT:3000" \
            -e APP_ENV=staging -e GIT_SHA="$GITHUB_SHA" "quickcart:$GITHUB_SHA"

      - name: Smoke test
        run: |
          sleep 5
          curl --fail "http://localhost:$PORT/health"
```

The production job is your challenge. It starts the **same** image, `quickcart:$GITHUB_SHA`, without building it again.
