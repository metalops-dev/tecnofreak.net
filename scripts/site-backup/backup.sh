#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

: "${PGPASSWORD:?Set the database password}"
: "${RESTIC_PASSWORD:?Set the Restic password}"
export PGHOST=db PGPORT=5432 PGUSER=postgres PGDATABASE=tecnofreak PGPASSWORD
export RESTIC_REPOSITORY=/repository RESTIC_PASSWORD
export TZ=Europe/Madrid

staging=/tmp/tecnofreak-backup
mkdir -p "$staging"
trap 'rm -rf "$staging"' EXIT

# Fail before creating a snapshot if the dump is invalid.
pg_dump -Fc > "$staging/database.dump"
pg_restore -l < "$staging/database.dump" > /dev/null
{
  printf 'Created: %s\n' "$(date -Is)"
  printf 'Database version: '
  psql -Atc 'SHOW server_version'
} > "$staging/metadata.txt"

# The dump and media are not atomic; writes during this run may cause mismatches.
restic backup --host tecnofreak --tag tecnofreak "$staging" /media
restic check
# Only apply retention to this job's snapshots, after a successful backup and check.
restic forget --host tecnofreak --tag tecnofreak --path "$staging" --path /media \
  --keep-daily 7 --keep-weekly 4 --keep-monthly 6 --prune
