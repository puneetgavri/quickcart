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
      id-token: write          # get an OIDC token to sign the attestation
      attestations: write      # store the attestation
    outputs:
      image: ${{ steps.ref.outputs.image }}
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

      - name: Decide the image tags
        id: meta
        uses: docker/metadata-action@v6
        with:
          images: ${{ steps.name.outputs.name }}
          tags: |
            type=sha,format=long
            type=raw,value=latest

      - name: Build and push the image
        id: push
        uses: docker/build-push-action@v7
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}

      - name: Sign the image with a build provenance attestation
        uses: actions/attest@v4
        with:
          subject-name: ${{ steps.name.outputs.name }}
          subject-digest: ${{ steps.push.outputs.digest }}
          push-to-registry: true
          create-storage-record: false # storage records need an org-owned repo

      - name: Hand the exact image to the deploy jobs
        id: ref
        run: echo "image=${{ steps.name.outputs.name }}@${{ steps.push.outputs.digest }}" >> "$GITHUB_OUTPUT"
```

## Steps for the deploy-staging job

You type the job header (`needs`, `runs-on`, `environment`, `permissions`, `env`) yourself. Then paste these steps:

```yaml
    steps:
      - name: Log in to GHCR
        env:
          TOKEN: ${{ secrets.GITHUB_TOKEN }}
          ACTOR: ${{ github.actor }}
        run: echo "$TOKEN" | docker login ghcr.io -u "$ACTOR" --password-stdin

      - name: Pull the image
        run: docker pull "$IMAGE"

      - name: Replace the running container
        run: |
          docker rm -f quickcart-staging 2>/dev/null || true
          docker run -d --name quickcart-staging -p "$PORT:3000" \
            -e APP_ENV=staging -e GIT_SHA="$GITHUB_SHA" "$IMAGE"

      - name: Smoke test
        run: curl --fail --silent --show-error --retry 10 --retry-delay 2 --retry-all-errors "http://localhost:$PORT/health"

      - name: Work out the app's URL
        id: url
        run: |
          if [ -n "${CODESPACE_NAME:-}" ]; then
            echo "url=https://${CODESPACE_NAME}-${PORT}.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}" >> "$GITHUB_OUTPUT"
          else
            echo "url=http://localhost:${PORT}" >> "$GITHUB_OUTPUT"
          fi
```

## Verify the signed image

Replace `YOUR-USERNAME`:

```bash
gh attestation verify oci://ghcr.io/YOUR-USERNAME/quickcart:latest --owner YOUR-USERNAME
```

If `gh` asks you to log in, run `gh auth login` first and follow the prompts.
