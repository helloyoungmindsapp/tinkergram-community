#!/usr/bin/env bash
# Builds and activates a new TinkerGram release on the Droplet, with automatic rollback.
#
#   sudo -u tinkergram bash /srv/tinkergram/repo/deploy/scripts/deploy.sh [git-ref]
#
# Layout:
#   /srv/tinkergram/repo         git checkout (source)
#   /srv/tinkergram/releases/<timestamp>-<sha>   built standalone app
#   /srv/tinkergram/current  ->  symlink to the active release
#   /etc/tinkergram/tinkergram.env   secrets (not in git)
#
# Steps: fetch -> install -> build -> back up DB -> migrate -> switch symlink ->
# reload PM2 -> health check. If the health check fails, the symlink is switched
# back and PM2 reloaded. Database migrations are additive by policy (see
# docs/DEPLOYMENT.md), so the previous release keeps working after a rollback.
set -euo pipefail

BASE=/srv/tinkergram
REPO=$BASE/repo
REF=${1:-main}
ENV_FILE=/etc/tinkergram/tinkergram.env
KEEP_RELEASES=5
HEALTH_URL=http://127.0.0.1:3100/api/health

log() { printf '[deploy %s] %s\n' "$(date +%H:%M:%S)" "$*"; }

set -a; . "$ENV_FILE"; set +a
export NODE_ENV=production

cd "$REPO"
log "fetching $REF"
git fetch --quiet origin
git checkout --quiet --detach "origin/$REF" 2>/dev/null || git checkout --quiet --detach "$REF"
SHA=$(git rev-parse --short HEAD)
RELEASE=$BASE/releases/$(date +%Y%m%d%H%M%S)-$SHA

log "installing dependencies"
npm ci --no-audit --no-fund
log "building $SHA"
npm run build

log "assembling release $RELEASE"
mkdir -p "$RELEASE"
cp -a .next/standalone/. "$RELEASE/"
mkdir -p "$RELEASE/.next"
cp -a .next/static "$RELEASE/.next/static"
[ -d public ] && cp -a public "$RELEASE/public"

log "backing up database before migrating"
bash "$REPO/deploy/scripts/backup-db.sh" pre-deploy

log "applying migrations"
npx prisma migrate deploy

PREVIOUS=$(readlink -f "$BASE/current" 2>/dev/null || true)
ln -sfn "$RELEASE" "$BASE/current.tmp" && mv -Tf "$BASE/current.tmp" "$BASE/current"
log "reloading app"
pm2 startOrReload "$BASE/ecosystem.config.cjs" --update-env

healthy=false
for i in $(seq 1 20); do
  sleep 2
  if curl -fsS --max-time 3 "$HEALTH_URL" >/dev/null; then healthy=true; break; fi
done

if [ "$healthy" != true ]; then
  log "HEALTH CHECK FAILED"
  if [ -n "$PREVIOUS" ] && [ -d "$PREVIOUS" ]; then
    log "rolling back to $PREVIOUS"
    ln -sfn "$PREVIOUS" "$BASE/current.tmp" && mv -Tf "$BASE/current.tmp" "$BASE/current"
    pm2 startOrReload "$BASE/ecosystem.config.cjs" --update-env
  fi
  exit 1
fi

pm2 save >/dev/null
log "release $SHA is live"

# Keep the newest releases only.
ls -1dt "$BASE"/releases/*/ | tail -n +$((KEEP_RELEASES + 1)) | xargs -r rm -rf
