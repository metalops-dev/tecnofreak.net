# Tecnofreak local backup image

The backup image contains PostgreSQL 18 client tools and restic. The production Compose service and systemd timer are maintained separately in the homelab repository under `vps/stacks/tecnofreak/`; follow its README to install and operate them. CI builds this image on pull requests and publishes `ghcr.io/metalops-dev/tecnofreak.net-backup:latest` and a commit-tagged image on pushes to main. Ensure the package is accessible to the production server and update the deployed image deliberately.

The job creates a PostgreSQL custom-format dump and an encrypted restic snapshot containing the dump, media and capture metadata. Editing remains enabled, so media and database can disagree if media changes during the run. It validates the dump archive and runs `restic check` before retention. After success it keeps 7 daily, 4 weekly and 6 monthly snapshots, grouped by stable host and paths; the latest snapshot in the current partial period counts. Retention uses `Europe/Madrid` calendar time. A failed backup or check skips retention. No cloud copy is created.

The container temporarily writes an unencrypted dump in its writable layer and removes it on exit; container or host crashes can leave data until the container is removed. Restrict Docker access and protect the host filesystem. The backup image contains no application image: record the deployed application digest separately and retain a recoverable image and configuration. Local backups do not survive loss or compromise of the server/disk.

Run the small failure-path test with `python3 scripts/site-backup/test_backup.py`. For recovery requirements and phase-two cloud plans see `docs/operations/backup-plan.md`.
