#!/usr/bin/env bash
# Switches /srv/tinkergram/current back to the previous release and reloads PM2.
#   sudo -u tinkergram bash rollback.sh            # previous release
#   sudo -u tinkergram bash rollback.sh <release>  # a specific folder name in releases/
set -euo pipefail
BASE=/srv/tinkergram
CURRENT=$(readlink -f "$BASE/current")

if [ $# -ge 1 ]; then
  TARGET=$BASE/releases/$1
else
  TARGET=$(ls -1dt "$BASE"/releases/*/ | sed 's:/$::' | grep -vx "$CURRENT" | head -n 1)
fi
[ -d "$TARGET" ] || { echo "No release to roll back to ($TARGET)"; exit 1; }

echo "Rolling back: $CURRENT -> $TARGET"
ln -sfn "$TARGET" "$BASE/current.tmp" && mv -Tf "$BASE/current.tmp" "$BASE/current"
pm2 startOrReload "$BASE/ecosystem.config.cjs" --update-env
sleep 3
curl -fsS --max-time 5 http://127.0.0.1:3100/api/health && echo " healthy"
echo "Note: database migrations are not reversed. Restore a backup only if a migration itself was faulty (docs/DEPLOYMENT.md)."
