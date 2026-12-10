#!/usr/bin/env bash
set -eu
image_ref="${1:?Falta la referencia de la imagen Docker}"
cd "$HOME/react-oci-site"
export APP_IMAGE="$image_ref"
export APP_PORT=80
docker compose pull web
docker compose up -d --remove-orphans
docker compose ps