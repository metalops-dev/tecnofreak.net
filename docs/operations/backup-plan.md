# Site backup and recovery plan

**Status:** Proposal for later implementation. No production backup has been set up or verified as part of this document.

## Objective

Recover the site after accidental content deletion, server loss, database corruption, or a compromised deployment. Start with a simple daily off-site backup, and introduce point-in-time recovery only if the acceptable data-loss window requires it.

A backup is not considered operational until a complete restore has been tested in an isolated environment.

## Decisions before implementation

- [ ] Confirm which Compose repository, host, and environment actually serve `tecnofreak.net`. Do not assume the Compose file in this repository is deployed unchanged.
- [ ] Identify existing backups, their owner, schedule, destination, retention, and last successful restore. Do not replace an existing process without understanding it.
- [ ] Choose the recovery point objective (RPO): how much recent content can be lost? Daily backups imply approximately 24 hours, potentially longer after a missed or failed run.
- [ ] Choose the recovery time objective (RTO): how long may the site be unavailable? Measure the actual restore duration before promising a target.
- [ ] Choose the off-site storage provider, budget, and a second independent or offline copy.
- [ ] Identify who receives failure alerts and who is responsible for investigating them.
- [ ] Agree on how to prevent media changes during the backup, or select and test a coordinated snapshot method.

## Inventory to verify in production

`deploy/compose.prod.yml` in this repository describes the following. **Verify the active deployment and mounts on the server before acting.**

| Item | Repository configuration | Backup requirement |
| --- | --- | --- |
| CMS database | PostgreSQL, database `tecnofreak`; bind mount `/mnt/tecnofreak/db_data` | Consistent database-aware backup, plus a plan for roles and permissions |
| Uploaded media | `/mnt/tecnofreak/media_data` mounted at `/app/public/media` | Back up uploaded files and generated media sizes |
| Deployment | Compose files, initialization scripts and release process | Preserve the actual production configuration and its dependencies |
| Secrets | Production environment and secret storage | Preserve separately and securely; include database/CMS secrets and backup encryption key |
| Application version | Container image used by production | Record immutable image digest or version alongside each backup |
| Next.js image cache | `next_cache` volume | Exclude: it can be regenerated |

Also record the PostgreSQL version, site hostname, deployment dependencies, media ownership and permissions, backup creation time, and any external services needed to restore the site. Never commit production secrets or backup archives to Git.

## Recommended first implementation

1. **Database:** create a consistent logical dump with `pg_dump` using a client compatible with the server. Custom format supports inspection and selective restore with `pg_restore`. Capture the required database roles and grants, or document how to recreate them securely. Treat database dumps as sensitive: they can contain user data and password hashes.
2. **Media:** back up the verified media directory, including generated image sizes. An encrypted deduplicating backup tool such as restic can reduce storage for unchanged files.
3. **Pair the data:** record the database dump and media snapshot as one backup set. A database dump and file copy taken at different times are not automatically consistent. For a straightforward first version, pause media uploads, replacements and deletions while both are captured; alternatively, use a coordinated snapshot strategy that has been tested with PostgreSQL. Resume writes even if backup fails.
4. **Off-site storage:** send encrypted backup sets to a destination separate from the production server. Cloudflare R2 Standard is an option; verify its current costs, limits and credentials before choosing it. Keep at least one independent or offline copy under separate administrative control.
5. **Retention:** start with 7 daily, 4 weekly and 6 monthly backup sets, subject to storage costs and recovery requirements. Confirm that each retained set can actually be restored, including its media and required application version.
6. **Monitoring:** alert on backup failure, missed runs and failed integrity checks. A process that exits successfully but produces an incomplete or inaccessible backup must not count as success.
7. **Credentials:** keep the encryption password and recovery instructions in a secure location independent of the production server and backup bucket. Scope storage credentials narrowly. Test access to them during a restore drill.

Do not copy a running PostgreSQL data directory with a normal file-copy tool and assume the result is valid. Use a logical dump or a PostgreSQL-aware physical backup / properly coordinated filesystem snapshot. A logical dump by itself does **not** support WAL-based point-in-time recovery.

### Storage security

Encryption protects backup contents, not their availability: a credential that can delete backup objects can destroy an encrypted backup. Do not assume a bucket-scoped R2 token is append-only. R2 bucket locks may help, but their interaction with deduplication, retention and pruning must be tested before relying on them; per-object retention alone does not necessarily protect an entire later snapshot. Keep an independent copy and restrict access to backup administration.

## Isolated restore drill

Perform an initial drill before considering the backup complete, then at least quarterly and after significant deployment changes. Use a separate host or isolated environment; do not overwrite production data, DNS, media paths or database volumes.

1. Select a backup set and verify its timestamp, integrity, application image digest and PostgreSQL compatibility.
2. Obtain the encryption key and restore the database dump and media into **new, separate** storage locations.
3. Create an isolated PostgreSQL instance, required roles and permissions, and a new database. Restore the dump and review errors; do not initialize or replace a production data directory.
4. Start a compatible application image with restored media, appropriate secrets, and isolated networking. Disable production email, analytics, scheduled jobs and other external side effects as appropriate.
5. Verify representative pages and images, editor authentication, and a test edit. Check a recently uploaded or replaced image and confirm database records correspond to restored files.
6. Record the backup age, restore duration, checks performed, failures and follow-up owner. Clean up the isolated environment only after recording the result.

Test restoring an older retained snapshot as well as the latest. Monitor repository integrity and periodically verify backup data, not only backup metadata.

## If a 24-hour data-loss window is too large

Investigate PostgreSQL base backups plus continuous WAL archiving and point-in-time recovery. This requires monitoring the complete WAL chain, compatible restore procedures and a separately coordinated media strategy. Determine retention and storage costs, and practice restores before relying on it. A database PITR alone does not roll media files back to the matching point in time.

## Implementation acceptance checklist

- [ ] Active production environment and mounts confirmed; existing backup processes documented.
- [ ] RPO, RTO, storage destination, retention and alert owner approved.
- [ ] Consistent database and media backup set produced, encrypted and stored off-site.
- [ ] Credentials and encryption key recoverable independently of the production server.
- [ ] Second independent or offline copy established.
- [ ] Failure and missed-backup alerts tested.
- [ ] Isolated full restore completed and timed; representative content, media and editor login verified.
- [ ] Restore runbook and recurring drill schedule documented.

## References

- [PostgreSQL 18: pg_dump](https://www.postgresql.org/docs/18/app-pgdump.html)
- [PostgreSQL 18: filesystem-level backups](https://www.postgresql.org/docs/18/backup-file.html)
- [PostgreSQL 18: continuous archiving and point-in-time recovery](https://www.postgresql.org/docs/18/continuous-archiving.html)
- [restic documentation](https://restic.readthedocs.io/en/stable/)
- [Cloudflare R2 pricing](https://developers.cloudflare.com/r2/pricing/)
- [Cloudflare R2 bucket locks](https://developers.cloudflare.com/r2/buckets/bucket-locks/)
