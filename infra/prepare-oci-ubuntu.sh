#!/usr/bin/env bash
set -euo pipefail
if [[ "$(id -u)" -ne 0 ]]; then
  echo "Ejecuta con sudo: sudo bash infra/prepare-oci-ubuntu.sh" >&2
  exit 1
fi
if [[ ! -r /etc/os-release ]]; then
  echo "No se pudo identificar Linux." >&2
  exit 1
fi
. /etc/os-release
if [[ "${ID:-}" != "ubuntu" ]]; then
  echo "Este script prepara Ubuntu; sistema detectado: ${ID:-desconocido}." >&2
  exit 1
fi
apt-get update
apt-get install -y ca-certificates curl
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
architecture="$(dpkg --print-architecture)"
codename="${UBUNTU_CODENAME:-$VERSION_CODENAME}"
echo "deb [arch=${architecture} signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${codename} stable" \
  > /etc/apt/sources.list.d/docker.list
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
systemctl enable --now docker
if id ubuntu >/dev/null 2>&1; then
  usermod -aG docker ubuntu
  echo "Docker instalado. Cierra e inicia sesión para aplicar el grupo docker a ubuntu."
else
  echo "Docker instalado. Agrega tu usuario SSH al grupo docker y vuelve a iniciar sesión."
fi