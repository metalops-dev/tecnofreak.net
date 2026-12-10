# Tecnofreak local backups

Daily systemd job: PostgreSQL custom-format dump plus media and metadata in one encrypted local restic snapshot. This code lives in the application repository; production Compose is managed separately in the homelab repository. Writes remain enabled, so the database and media can disagree if media changes during the run. No cloud copy is created. The timer uses 03:00 Europe/Madrid; a missed run starts after boot. Local backups do not survive loss or compromise of the server/disk.

## Before deployment

Verify the actual production Compose path and mounts (`/mnt/tecnofreak/media_data` and the database), existing backup jobs, available disk space, and the operator/alert recipient. Install `restic`, Docker Compose, `flock` and systemd on the server. Use a dedicated restic repository outside the media and PostgreSQL directories. Protect its password outside the server as well as on it. Do not change or initialize the production database.

The following are operator steps, not commands already run. Run the installation commands from this `scripts/site-backup` directory and replace paths after verifying them. The backup and staging filesystem must have sufficient free space without endangering PostgreSQL. `/var/lib/tecnofreak-backup/staging` temporarily holds an unencrypted dump, accessible only to root; it is removed on normal exit or failure, but inspect it after a crash or power loss.

```sh
sudo install -d -m 700 /etc/tecnofreak-backup /opt/tecnofreak-backup /mnt/tecnofreak/backups
# Create /etc/tecnofreak-backup/restic-password securely, mode 600, and save it separately.
sudo chmod 600 /etc/tecnofreak-backup/restic-password
# Create /etc/tecnofreak-backup/config (mode 600), e.g.:
# COMPOSE_FILE=/absolute/path/to/homelab/vps/stacks/tecnofreak/compose.yaml
# RESTIC_REPOSITORY=/mnt/tecnofreak/backups/restic
# RESTIC_PASSWORD_FILE=/etc/tecnofreak-backup/restic-password
# Initialize only the new, dedicated backup repository:
sudo restic -r /mnt/tecnofreak/backups/restic --password-file /etc/tecnofreak-backup/restic-password init
sudo install -m 700 backup.sh /opt/tecnofreak-backup/backup.sh
sudo install -m 644 tecnofreak-backup.service tecnofreak-backup.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl start tecnofreak-backup.service
sudo systemctl status tecnofreak-backup.service
sudo journalctl -u tecnofreak-backup.service -n 100 --no-pager
# Perform the isolated restore drill below before relying on the job.
sudo systemctl enable --now tecnofreak-backup.timer
sudo systemctl list-timers tecnofreak-backup.timer
```

The job checks the dump archive and runs `restic check` before retention. It then retains 7 daily, 4 weekly and 6 monthly snapshots, grouped by host and paths. The most recent successful snapshot in each calendar period is selected; the current partial period counts. `TZ=Europe/Madrid` controls calendar grouping. A failed backup or check skips retention. Snapshot capture is best effort, not an atomic database/media snapshot.

## Monitoring and restore

The service failure is recorded in systemd/journald; this alone is **not an alert**. Configure and test external alerts for failed services, no successful backup within 26 hours, and low disk space before considering this operational. Existing host disk alert guidance is in the homelab repository at `vps/stacks/observability/README.md`. Assign an alert owner. The repository has no preconfigured backup success/missed-run alert.

As root, load the same config and export `RESTIC_REPOSITORY` and `RESTIC_PASSWORD_FILE`, then use `restic snapshots --tag tecnofreak` and `restic restore <snapshot-id> --target /new/isolated/path`. Restore `var/lib/tecnofreak-backup/staging/database.dump` with `pg_restore` into a **new isolated PostgreSQL database**, recreating required roles and grants; restore `mnt/tecnofreak/media_data` into a separate media path. Start a compatible application image in isolation with external side effects disabled. Check recent content, media and editor login, record the elapsed time, and repeat quarterly. Never restore over production paths or a live database.

Keep the deployment configuration, CMS/database secrets and encryption key recoverable separately. The metadata records image ID and PostgreSQL version; retain the corresponding application image independently if registry tags can move.
