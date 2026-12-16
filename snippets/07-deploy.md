# Deploy QuickCart (Day 2 · Section 7)

## Containers by hand first

```bash
docker build -t quickcart:local .
docker run -d --name quickcart-local -p 3000:3000 -e APP_ENV=by-hand quickcart:local
curl http://localhost:3000/health
docker rm -f quickcart-local
```

## The build-image job

You type the top of `cd.yml` (name, `on`, `permissions`, `jobs:`) yourself. Then paste this job under `jobs:`:

```yaml
  build-image:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write          # push the image to GHCR
      id-token: write          # get an OIDC token, to sign the image
      attestations: write      # save the signature
    outputs:
      image: ${{ steps.name.outputs.name }}:${{ github.sha }}
    steps:
      - uses: actions/checkout@v7

      - name: Work out the image name (registries need lowercase)
        id: name
        run: echo "name=ghcr.io/${GITHUB_REPOSITORY,,}" >> "$GITHUB_OUTPUT"

      - uses: docker/setup-buildx-action@v4

      - name: Log in to GitHub Container Registry
        uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Build and push the image
        id: push
        uses: docker/build-push-action@v7
        with:
          context: .
          push: true
          tags: |
            ${{ steps.name.outputs.name }}:${{ github.sha }}
            ${{ steps.name.outputs.name }}:latest

      - name: Sign the image
        uses: actions/attest@v4
        with:
          subject-name: ${{ steps.name.outputs.name }}
          subject-digest: ${{ steps.push.outputs.digest }}
          create-storage-record: false # storage records need an org-owned repo
```

## Steps for the deploy-staging job

You type the job header (`needs`, `runs-on`, `environment`, `permissions`, `env`) yourself. Then paste these steps:

```yaml
    steps:
      - name: Log in to GHCR
        env:
          TOKEN: ${{ secrets.GITHUB_TOKEN }}
        run: echo "$TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin

      - name: Start the new version
        run: |
          docker pull "$IMAGE"
          docker rm -f quickcart-staging || true   # remove the old version, if any
          docker run -d --name quickcart-staging -p "$PORT:3000" \
            -e APP_ENV=staging -e GIT_SHA="$GITHUB_SHA" "$IMAGE"

      - name: Smoke test
        run: |
          sleep 5
          curl --fail "http://localhost:$PORT/health"
```

## Verify the signed image

Replace `YOUR-USERNAME`:

```bash
gh attestation verify oci://ghcr.io/YOUR-USERNAME/quickcart:latest --owner YOUR-USERNAME
```

If `gh` asks you to log in, run `gh auth login` first and follow the prompts.
