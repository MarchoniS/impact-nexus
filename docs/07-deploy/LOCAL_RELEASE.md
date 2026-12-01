# ImpactNexus local release runbook

## Build and start a clean release

Use Git, Docker Engine with Compose and Python 3.12 or newer for the environment generator. The first build needs registry access for the pinned base images and dependencies. Obtain the approved repository URL and release SHA, set them as `$repositoryUrl` and `$releaseSha`, then prepare a fresh checkout.

```powershell
git clone $repositoryUrl impact-nexus
Set-Location impact-nexus
git checkout $releaseSha
```

Generate a fresh, ignored `.env.compose` using the [foundation instructions](../04-build/APPLICATION_FOUNDATION.md#start-with-docker-compose). Keep the values private and preserve the original `COMPOSE_APP_KEY` when restoring data from an existing deployment. Set `COMPOSE_HTTP_PORT=18450` in `.env.compose` if another application uses port 8000.

Use a project name that has never been used on the test host. Compose gives it a new database volume. Set `$envFile` and `$project` once in the shell and use the same values for the lifecycle of that stack.

```powershell
$envFile = '.env.compose'
$project = 'impact-nexus-m8'
docker version
docker compose version
docker compose -p $project --env-file $envFile config --quiet
docker compose -p $project --env-file $envFile build --pull --no-cache
docker compose -p $project --env-file $envFile up -d --no-build
docker compose -p $project --env-file $envFile ps --all
```

Require the database and private engine to be healthy, the migrator to exit with code 0, and the web login to load at the configured loopback port. Review short service logs with `docker compose -p $project --env-file $envFile logs --tail 40 db migrate engine web`. Record status and redact connection details and credentials from any logs retained as evidence.

## Smoke test without an AI key

1. Register a synthetic account and create an organisation. Use **Nexus Graph → Load synthetic school** and check 41 entities and 41 relationships.
2. Open **Impact Studio** and run **Teacher shortage**. Check the baseline allocation of 32 periods, the result of 29 periods, and the three uncovered periods. Reopen the run from history and check the same snapshot and outcome.
3. In **Compare decisions → Nexus Recovery**, evaluate **Reserve Birch for Science** and **Activate Spruce**. Reservation costs ₹20 and shifts one uncovered period from Science to Mathematics. Spruce costs ₹150 and restores all three periods. Reopening the saved run should show both saved evaluations.
4. Check that only the web service has a host port. The database and engine remain on internal networks and the engine uses a separate service token. Verify a second synthetic account receives no access to the first account's run.
5. Repeat the [browser workflow](../04-build/IMPACT_STUDIO_IMPLEMENTATION.md#repeat-the-browser-checks) with `STUDIO_BASE_URL` set to the Compose loopback URL. Recheck the [standard and five-region timing fixtures](../05-test/STAGE_REVIEW.md#performance-method) with one first visit and 20 warm repetitions each. Record the checked-out SHA, image and dependency versions, Docker host resources, and browser version. Use the measured result and engine timings to decide whether request profiling is needed.

The loopback profile uses local HTTP settings. Check TLS and secure session cookies separately on an approved hosted target before public access. [Deployment decision](../adr/ADR-011-deployment.md)

## Normal stop, restart and troubleshooting

Use the original project name and environment file so Compose finds the same database volume.

```powershell
docker compose -p $project --env-file $envFile stop
docker compose -p $project --env-file $envFile up -d --no-build
docker compose -p $project --env-file $envFile ps --all
docker compose -p $project --env-file $envFile run --rm --no-deps migrate
```

After restart, reopen a saved run and its recovery options. The final command should report that there is nothing to migrate on a current database. For a startup failure, check `docker version`, verify the loopback port is free, and inspect the service status and short logs. The migrator waits for PostgreSQL health and the web container waits for the migrator and engine. Use the documented synthetic seed action after sign-in. The seed is a demo action, and service startup does not populate workspaces.

## Backup and recover

Before a release upgrade, obtain a PostgreSQL custom-format backup and verify the archive contents. The commands keep its binary bytes out of the shell pipeline. Use a private, ignored destination. Keep the previous release SHA and application key with the deployment's recovery records.

```powershell
New-Item -ItemType Directory -Path .local -Force | Out-Null
docker compose -p $project --env-file $envFile exec -T db sh -ec 'pg_dump -Fc -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f /tmp/impact-nexus.dump && pg_restore -l /tmp/impact-nexus.dump >/dev/null'
docker compose -p $project --env-file $envFile cp db:/tmp/impact-nexus.dump .local/impact-nexus.dump
```

If startup fails, inspect the health and migrator logs and stop the affected project with `docker compose -p $project --env-file $envFile down`. The named database volume is retained. For rollback after a migration, select the previous known-good revision in a fresh checkout, use a new Compose project and free loopback port, and start only `db`. After its initialisation creates the roles and its health check passes, copy the backup to the new database container and restore into its empty database with `pg_restore --exit-on-error -U "$POSTGRES_USER" -d "$POSTGRES_DB" /tmp/impact-nexus.dump` via `sh -ec`. Start the remaining services from the previous revision. Verify the restored workspace and rerun the smoke test before switching users to it. Keep the original volume available until the restored instance is accepted.
