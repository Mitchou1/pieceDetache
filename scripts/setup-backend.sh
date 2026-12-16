#!/bin/sh
set -eu
umask 077
if [ ! -e .env ]; then
 (set -C; while IFS== read -r key value; do printf '%s=%s\n' "$key" "$(openssl rand -hex 32)"; done < .env.example > .env)
fi
