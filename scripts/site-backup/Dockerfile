FROM postgres:18-alpine

# Track packages from the same Alpine release as the PostgreSQL client image.
# hadolint ignore=DL3018
RUN apk add --no-cache bash restic tzdata
COPY scripts/site-backup/backup.sh /usr/local/bin/tecnofreak-backup
RUN chmod 755 /usr/local/bin/tecnofreak-backup
ENTRYPOINT ["/usr/local/bin/tecnofreak-backup"]
