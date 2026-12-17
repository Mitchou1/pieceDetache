#!/bin/sh
# Contrôle SQL local sans serveur réseau ni accès à un cluster existant.
set -eu
cd "$(dirname "$0")/.."
bin=${PG_BINDIR:-/usr/lib/postgresql/18/bin}
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
"$bin/initdb" -D "$tmp/db" --no-locale -E UTF8 --auth-local=peer --auth-host=reject >"$tmp/init.log"
run_sql() {
    "$bin/postgres" --single -j -D "$tmp/db" "$1" >"$tmp/results" 2>&1 || { cat "$tmp/results"; exit 1; }
    if grep -E 'ERROR:|FATAL:|PANIC:' "$tmp/results"; then exit 1; fi
}
for db in fresh upgrade; do
  echo "CREATE DATABASE $db;" | run_sql postgres
  {
    sed '/^$/d; /;$/G' backend/migrations/schema.sql
    if [ "$db" = upgrade ]; then cat backend/fixtures/demo.sql; echo; fi
  } | run_sql "$db"
  {
    echo 'BEGIN;'; echo
    sed '/;$/G' backend/migrations/tenant-scope.sql
    echo 'COMMIT;'; echo
    for i in 1 2; do cat backend/fixtures/demo.sql; echo; done
    cat backend/tests/invariants.sql
  } | run_sql "$db"
  grep -q 'PARTFLOW_OK' "$tmp/results" || { cat "$tmp/results"; exit 1; }
  echo "$db · Schéma, fixtures et contraintes PostgreSQL vérifiés."
done
