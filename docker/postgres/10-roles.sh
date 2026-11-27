#!/bin/sh
set -eu

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
\getenv migrator_password NEXUS_DB_MIGRATOR_PASSWORD
\getenv app_password NEXUS_DB_APP_PASSWORD
CREATE ROLE impact_nexus_migrator LOGIN PASSWORD :'migrator_password';
CREATE ROLE impact_nexus_app LOGIN PASSWORD :'app_password';
ALTER DATABASE impact_nexus OWNER TO impact_nexus_migrator;
REVOKE ALL ON DATABASE impact_nexus FROM PUBLIC;
GRANT CONNECT ON DATABASE impact_nexus TO impact_nexus_app;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE impact_nexus_migrator IN SCHEMA public
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO impact_nexus_app;
ALTER DEFAULT PRIVILEGES FOR ROLE impact_nexus_migrator IN SCHEMA public
    GRANT USAGE, SELECT ON SEQUENCES TO impact_nexus_app;
SQL
