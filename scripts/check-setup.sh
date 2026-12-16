#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
dir=$(mktemp -d)
trap 'rm -rf -- "$dir"' EXIT
root=$PWD
cp .env.example "$dir/"
(
  cd "$dir"
  setup() { sh "$root/scripts/setup-backend.sh"; }
  setup
  grep -qx 'PARTFLOW_API_PORT=8081' .env
  cp .env snapshot
  setup
  cmp -s .env snapshot
  echo 'APP_SECRET=conserver' >.env
  setup
  grep -qx 'APP_SECRET=conserver' .env
  grep -qx 'PARTFLOW_API_PORT=8081' .env
  echo 'PARTFLOW_API_PORT=8181' >.env
  setup
  grep -qx 'PARTFLOW_API_PORT=8181' .env
)
for PARTFLOW_API_PORT in 8081 8181; do
  export PARTFLOW_API_PORT
  docker compose config --format json | node scripts/check-port.mjs
done
