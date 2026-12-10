# Ruta de despliegue: React + Docker + OCI

Demo web creada desde cero para CI/CD con React, GitHub Actions, Docker Hub, Docker Compose y Oracle Cloud Infrastructure.

## Flujo

- Pull request a dev o main: ejecuta una prueba automatizada y compila; no publica ni despliega.
- Push a dev: prueba, compila y publica react-oci-site:dev para AMD64 y ARM64.
- Push a main: vuelve a probar, publica react-oci-site:main y despliega en OCI mediante un runner de GitHub instalado allí.
- GitHub construye la imagen; la instancia OCI la descarga y sirve en el puerto 80.

## Ejecutar localmente

Requisitos: Node.js 24, npm y, para probar Docker local, Docker Desktop con Compose.

~~~powershell
npm ci
npm test
npm run dev
~~~

Para probar el contenedor local:

~~~powershell
docker compose -f compose.yaml -f compose.local.yaml up --build -d
~~~

Abre http://localhost:8080. Para detenerlo:

~~~powershell
docker compose -f compose.yaml -f compose.local.yaml down
~~~

## Publicar en GitHub y desplegar

Sigue [GUIA_PASO_A_PASO_GITHUB_DOCKERHUB_OCI.md](GUIA_PASO_A_PASO_GITHUB_DOCKERHUB_OCI.md). El repositorio debe ser privado porque el despliegue utiliza un runner propio en OCI. Así no es necesario abrir SSH a los servidores de GitHub.

## Archivos principales

- .github/workflows/ci-cd.yml: prueba, compilación, publicación multi-arquitectura y despliegue.
- src/App.test.jsx: único test automatizado solicitado.
- Dockerfile y nginx.conf: imagen de producción.
- compose.yaml: despliega la imagen publicada.
- compose.local.yaml: construye la imagen local.
- infra/prepare-oci-ubuntu.sh: instalación inicial de Docker.
- infra/deploy-oci.sh: actualización de Compose en el runner OCI.