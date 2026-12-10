#!/usr/bin/env bash
set -eu

docker compose pull web
docker compose up -d --remove-orphans
docker compose ps