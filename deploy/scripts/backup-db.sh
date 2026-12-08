#!/usr/bin/env bash
# Compressed, consistent PostgreSQL backup with retention.
#   bash backup-db.sh [label]          (label defaults to "daily")
# Scheduled daily by /etc/cron.d/tinkergram-backup (see docs/DEPLOYMENT.md, step 8).
#
# Backups are stored on the Droplet in /var/backups/tinkergram (mode 700).
# A copy OFF the Droplet is strongly recommended (DigitalOcean Spaces or another
# location) — that is a paid resource and needs approval before it is set up.
set -euo pipefail

LABEL=${1:-daily}
DEST=/var/backups/tinkergram
RETENTION_DAYS=${BACKUP_RETENTION_DAYS:-14}
ENV_FILE=/etc/tinkergram/tinkergram.env

umask 077
mkdir -p "$DEST"
set -a; . "$ENV_FILE"; set +a

STAMP=$(date +%Y%m%d-%H%M%S)
FILE="$DEST/tinkergram-$STAMP-$LABEL.dump"

# Custom format: compressed, restorable table-by-table with pg_restore.
pg_dump --format=custom --no-owner --no-privileges --dbname="$DATABASE_URL" --file="$FILE.partial"
mv "$FILE.partial" "$FILE"

# Verify the archive can be read.
pg_restore --list "$FILE" >/dev/null

find "$DEST" -name 'tinkergram-*.dump' -mtime +"$RETENTION_DAYS" -delete
echo "backup ok: $FILE ($(du -h "$FILE" | cut -f1))"
