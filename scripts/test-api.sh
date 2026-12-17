#!/bin/sh
set -eu
# The published API is probed without credentials. Authenticated traffic is
# confined to a disposable HTTP process on the dedicated test database.
base=$(node scripts/api-url.mjs)
for endpoint in health ready; do
  curl -fsS --max-time 10 "$base/$endpoint"
  echo
done
docker compose --profile test up -d --wait testdb
cid=$(docker compose run --rm --no-deps -d -p 127.0.0.1::8000 -e APP_ENV=test api sh -ec '
  export DATABASE_URL="postgresql://postgres:$POSTGRES_PASSWORD@testdb/partflow?serverVersion=18"
  php bin/console doctrine:migrations:migrate -n
  php bin/console app:fixtures
  exec php -S 0.0.0.0:8000 -t public public/index.php
')
trap 'docker stop "$cid" >/dev/null 2>&1 || true' EXIT
port=$(docker port "$cid" 8000/tcp | sed -n 's/^127\.0\.0\.1://p')
test -n "$port"
curl -fsS --max-time 5 --retry 15 --retry-delay 1 --retry-all-errors "http://127.0.0.1:$port/api/v1/ready"
echo
PARTFLOW_API_PORT="$port" node scripts/check-api.mjs
