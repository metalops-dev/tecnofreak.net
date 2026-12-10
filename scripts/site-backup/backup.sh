#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

: "${COMPOSE_FILE:?Set COMPOSE_FILE to the production compose.yaml}"
: "${RESTIC_REPOSITORY:?Set RESTIC_REPOSITORY}"
: "${RESTIC_PASSWORD_FILE:?Set RESTIC_PASSWORD_FILE}"
export RESTIC_REPOSITORY RESTIC_PASSWORD_FILE
export TZ=Europe/Madrid

media=/mnt/tecnofreak/media_data
state=/var/lib/tecnofreak-backup
mkdir -p "$state"
exec 9>"$state/backup.lock"
flock -n 9 || { echo 'Backup already running' >&2; exit 1; }
staging="$state/staging"
mkdir -p "$staging"
trap 'rm -f "$staging/database.dump" "$staging/metadata.txt"' EXIT

[[ -d "$media" && -f "$COMPOSE_FILE" && -r "$RESTIC_PASSWORD_FILE" ]]
compose=(docker compose -f "$COMPOSE_FILE")
# Use the running database's own pg_dump and fail if its archive cannot be read.
"${compose[@]}" exec -T db pg_dump -U postgres -d tecnofreak -Fc > "$staging/database.dump"
"${compose[@]}" exec -T db pg_restore -l < "$staging/database.dump" > /dev/null
{
  printf 'Created: %s\n' "$(date -Is)"
  printf 'Database version: '
  "${compose[@]}" exec -T db psql -U postgres -d tecnofreak -Atc 'SHOW server_version'
  printf 'CMS image ID: '
  docker inspect --format '{{.Image}}' "$("${compose[@]}" ps -q cms)"
} > "$staging/metadata.txt"

# The dump and media are not atomic; writes during this run may cause mismatches.
restic backup --tag tecnofreak "$staging" "$media"
restic check
# Filter by tag and source paths so unrelated snapshots are never pruned.
restic forget --tag tecnofreak --path "$staging" --path "$media" \
  --keep-daily 7 --keep-weekly 4 --keep-monthly 6 --prune
