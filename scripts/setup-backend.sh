#!/bin/sh
set -eu
umask 077
# Ne publier un nouveau fichier qu’après génération complète des secrets.
if [ ! -e .env ]; then
  tmp=$(mktemp .env.setup.XXXXXX)
  trap 'rm -f -- "$tmp"' EXIT
  while IFS='=' read -r key value; do
    case "$key" in
      POSTGRES_PASSWORD|APP_SECRET|OWNER_TOKEN|SELLER_TOKEN|SECOND_TOKEN)
        value=$(openssl rand -hex 32) ;;
      PARTFLOW_API_PORT) ;;
      *) continue ;;
    esac
    printf '%s=%s\n' "$key" "$value" >> "$tmp"
  done < .env.example
  ln "$tmp" .env
elif ! grep -Eq '^[[:space:]]*(export[[:space:]]+)?PARTFLOW_API_PORT[[:space:]]*=' .env; then
  printf '\n' >> .env
  grep '^PARTFLOW_API_PORT=' .env.example >> .env
fi
