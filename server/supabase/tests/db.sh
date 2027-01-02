#!/usr/bin/env bash
# Runs every migration, then the SQL tests, on a throwaway Postgres in Docker. Nothing touches a real database.
set -euo pipefail
cd "$(dirname "$0")"
name=sayhallelujah-test-$$
trap 'docker rm -f "$name" >/dev/null 2>&1 || true' EXIT
docker run -d --name "$name" -e POSTGRES_HOST_AUTH_METHOD=trust postgres:17-alpine >/dev/null
until docker exec "$name" psql -h 127.0.0.1 -U postgres -qc 'select 1' >/dev/null 2>&1; do sleep 0.5; done
# pg_net only exists on Supabase, so the stub stands in for it.
cat supabase-stub.sql ../migrations/*.sql circle_safety.sql | grep -v 'create extension if not exists pg_net' | docker exec -i "$name" psql -h 127.0.0.1 -U postgres -v ON_ERROR_STOP=1 -q
