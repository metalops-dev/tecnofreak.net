# Site backup and recovery plan

**Status:** Proposal; no production backup or restore has been set up or verified as part of this document.

## Objective and decisions

Start with daily backups stored on the production server, without taking the site or editor offline. Add cloud backups as a separate next step. A daily schedule means up to roughly 24 hours of changes could be lost, or more after a missed or failed run. Measure restore time before promising a recovery time objective (RTO).

Database and media will be captured as one **best-effort** set, not an atomic snapshot. The editor normally does not write at 3 a.m., but uploads, replacements or deletions during the backup can make media disagree with the database. This risk is accepted for the first phase; revisit it if stronger consistency is required.

A backup is not considered operational until a complete restore has been tested in an isolated environment. Local-only backups do not protect against loss or compromise of the server or its disk.

## Production inventory to verify

The production deployment source of truth is the separate homelab repository: `vps/stacks/tecnofreak/compose.yaml`. Verify that it matches the active host, deployment and mounts before acting; this application's `deploy/compose.prod.yml` is not the production source of truth.

| Item | Homelab configuration | Backup requirement |
| --- | --- | --- |
| CMS database | PostgreSQL, database `tecnofreak`; bind mount `/mnt/tecnofreak/db_data` | Database-aware dump; document roles and permissions |
| Uploaded media | `/mnt/tecnofreak/media_data` mounted at `/app/public/media` | Back up uploads and generated image sizes |
| Deployment | Compose files, initialization scripts and release process | Preserve actual production configuration and dependencies |
| Secrets | Production environment and secret storage | Preserve securely and separately, including database/CMS secrets and backup encryption key |
| Application version | Production container image | Record the immutable image digest separately and retain a recoverable image |
| Next.js image cache | `tecnofreak-next-cache` volume | Exclude: it can be regenerated |

Identify existing backups, their owner, schedule, destination, retention and last successful restore before adding or replacing anything. Also record PostgreSQL version, hostname, media ownership and permissions, backup time and external restore dependencies. Never commit production secrets or backup archives to Git.

## Phase 1: local backups

1. **Schedule:** run daily at 03:00 `Europe/Madrid` local time inside the backup container. Use the named time zone rather than a fixed GMT+1 offset. Missed runs are not replayed after downtime; monitor backup age and verify behavior around clock changes.
2. **Database:** create a consistent logical dump with `pg_dump`, using a client compatible with the server. Custom format supports inspection and selective restore with `pg_restore`. Capture required roles and grants or document how to recreate them securely. Dumps can contain personal data and password hashes.
3. **Media and pairing:** a continuously running Compose service schedules and captures the verified media directory, including generated sizes, together with the database dump and capture metadata as one dated backup set. The scheduler runs inside the container; CI publishes its dedicated backup image. Public access and editing remain enabled; the set is best effort, as noted above.
4. **Storage:** use a restricted dedicated directory on the server. An encrypted, deduplicating local restic repository is the proposed implementation; keep its encryption key and recovery instructions securely available independently of the server. Verify permissions, free space and the actual filesystem before choosing a path. A separate mounted disk is preferable if available but does not replace an off-site copy.
5. **Retention:** start with 7 daily, 4 weekly and 6 monthly recovery points, subject to capacity and actual restic retention semantics. These are retention categories for daily runs, not three separate backup jobs; a snapshot may satisfy more than one category. Apply pruning only after a successful new backup and never delete the last successful set to make room.
6. **Monitoring:** alert on failed and missed runs, failed integrity checks and low disk space; identify an alert recipient and owner. An incomplete or inaccessible set must not count as success. Ensure backup growth cannot fill the filesystem needed by PostgreSQL or the site.
7. **Recovery:** test a full isolated restore before relying on the process, then repeat at least quarterly and after significant deployment changes.

Do not copy a running PostgreSQL data directory with a normal file-copy tool and assume the result is valid. Use a logical dump or a PostgreSQL-aware physical backup / properly coordinated filesystem snapshot. A logical dump does **not** support WAL-based point-in-time recovery.

### Initial capacity estimate

Local development currently has approximately **69 MB** in `public/media` (2,833 files). Existing older development SQL dumps are approximately **14 MB** each uncompressed; Docker was unavailable, so the current development database was not measured. Production sizes may differ.

As an illustration, 18 full, uncompressed copies of 69 MB of media plus a 14 MB database would be roughly **1.5 GB** before overhead and growth. Deduplicating unchanged media should reduce that, but retained changes, repository overhead and database growth increase it. A **5 GB initial planning budget** is reasonable only if production measurements support it; 30 GB would provide considerably more headroom at those example sizes. Neither is a verified requirement or a substitute for a free-space reserve for the live application.

Before setting a limit, measure production media, a representative database dump and filesystem free space. Monitor actual growth over the first backups, including space needed temporarily during backup and pruning.

## Phase 2: cloud and independent copies

Copy **every daily backup** off-site, then apply retention independently at each destination; 7 daily, 4 weekly and 6 monthly is a starting proposal subject to costs and recovery requirements. Sending only weekly copies would risk losing up to roughly a week of changes after server loss. Choose a provider and budget later; Cloudflare R2 Standard is one option whose current costs and limits must be verified. Keep an independent or offline copy under separate administrative control.

Encryption protects contents, not availability: credentials that can delete backup objects can destroy an encrypted backup. Do not assume a bucket-scoped R2 token is append-only. Test any bucket locks with deduplication, retention and pruning before relying on them. Scope credentials narrowly and keep the encryption key and recovery instructions outside both the production server and backup bucket.

## Isolated restore drill

1. Select a backup set and verify its timestamp, integrity and PostgreSQL compatibility; obtain a compatible application image using the separately recorded digest.
2. Obtain the encryption key and restore the database dump and media into **new, separate** storage locations.
3. Create an isolated PostgreSQL instance, required roles and permissions, and a new database. Restore the dump and review errors; do not initialize or replace a production data directory.
4. Start a compatible application image with restored media, appropriate secrets and isolated networking. Disable production email, analytics, scheduled jobs and other external side effects as appropriate.
5. Verify representative pages and images, editor authentication and a test edit. Check a recently uploaded or replaced image and confirm database records correspond to restored files.
6. Record backup age, restore duration, checks performed, failures and follow-up owner. Clean up the isolated environment only after recording the result.

Test an older retained snapshot as well as the latest. Monitor repository integrity and periodically verify backup data, not only metadata.

## If a 24-hour data-loss window is too large

Investigate PostgreSQL base backups plus continuous WAL archiving and point-in-time recovery. This requires monitoring the complete WAL chain, compatible restore procedures and a separately coordinated media strategy. Determine retention and storage costs, and practice restores before relying on it. Database PITR alone does not roll media files back to the matching point in time.

## Phase 1 acceptance checklist

- [ ] Active production environment, mounts and existing backup processes verified.
- [ ] Madrid schedule confirmed; destination, capacity, retention and alert owner approved.
- [ ] Daily best-effort database and media set produced locally and encrypted.
- [ ] Encryption key and recovery instructions recoverable independently of the server.
- [ ] Failure, missed-backup and low-space alerts tested.
- [ ] Isolated full restore completed and timed; representative content, media and editor login verified.
- [ ] Restore runbook and recurring drill schedule documented.

## Phase 2 acceptance checklist

- [ ] Cloud destination, costs, credentials and retention approved.
- [ ] Daily encrypted sets copied off-site; restore from cloud tested.
- [ ] Independent or offline copy established and tested.

## References

- [PostgreSQL 18: pg_dump](https://www.postgresql.org/docs/18/app-pgdump.html)
- [PostgreSQL 18: filesystem-level backups](https://www.postgresql.org/docs/18/backup-file.html)
- [PostgreSQL 18: continuous archiving and point-in-time recovery](https://www.postgresql.org/docs/18/continuous-archiving.html)
- [restic documentation](https://restic.readthedocs.io/en/stable/)
- [Cloudflare R2 pricing](https://developers.cloudflare.com/r2/pricing/)
- [Cloudflare R2 bucket locks](https://developers.cloudflare.com/r2/buckets/bucket-locks/)
