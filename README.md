# Ruta de despliegue: React + Docker + OCI

Demo web creada desde cero para CI/CD con React, GitHub Actions, Docker Hub, Docker Compose y Oracle Cloud Infrastructure.

## Flujo

- Pull request a dev o main: ejecuta una prueba automatizada y compila; no publica ni despliega.
- Push a dev: prueba, compila y publica react-oci-site:dev junto con la etiqueta del commit en Docker Hub.
- Push a main: prueba, compila, publica react-oci-site:main y actualiza el servicio OCI por SSH.
- En local Compose construye la imagen; en OCI descarga la imagen publicada. El sitio usa el puerto 8080 local y el 80 en OCI.

## Ejecutar localmente

Requisitos: Node.js 24, npm y Docker Desktop con Compose.

~~~bash
npm ci
npm test
npm run dev
~~~

Vite mostrará la dirección local. Para probar el contenedor:

~~~bash
docker compose -f compose.yaml -f compose.local.yaml up --build -d
~~~

Abre http://localhost:8080. Para parar:

~~~bash
docker compose -f compose.yaml -f compose.local.yaml down
~~~

## Docker Hub

1. Crea un repositorio público llamado react-oci-site en Docker Hub.
2. Crea un Access Token en la configuración de seguridad.
3. En GitHub, abre Settings → Secrets and variables → Actions y agrega:
   - DOCKERHUB_USERNAME: nombre de usuario de Docker Hub.
   - DOCKERHUB_TOKEN: Access Token de Docker Hub.

La imagen debe ser pública para que OCI la descargue sin credenciales del registro en el servidor.

## OCI (Ubuntu 24.04)

1. Crea o usa una instancia Ubuntu con IP pública y clave SSH; el usuario suele ser ubuntu.
2. En la red de OCI, permite TCP 80 desde Internet para la página y restringe TCP 22 a tu IP.
3. Conéctate por SSH y ejecuta sudo bash infra/prepare-oci-ubuntu.sh desde una copia del proyecto. Instala Docker Engine y Compose; cierra y vuelve a abrir sesión para aplicar el grupo docker.
4. Agrega estos secretos al repositorio GitHub:
   - OCI_HOST: IP pública.
   - OCI_USER: usuario SSH, normalmente ubuntu.
   - OCI_SSH_KEY: contenido completo de la clave privada OpenSSH autorizada en la instancia.
   - OCI_KNOWN_HOSTS: salida de ssh-keyscan -t ed25519 -H TU_IP, comprobada contra la huella de la instancia con sudo ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub.

No compartas claves privadas ni tokens en el código o el chat. GitHub guarda estos valores como secretos y el flujo verifica la identidad SSH de OCI.

## Ramas y publicación

Crea un repositorio vacío en GitHub y conecta su URL si aún no hay remoto. Las dos ramas ya existen localmente. Después sube ambas; el push a main iniciará el despliegue si ya están configurados los secretos y la instancia.

~~~bash
git remote add origin https://github.com/TU_USUARIO/react-oci-site.git
git push -u origin main
git push -u origin dev
~~~

El sitio quedará en http://TU_IP_PUBLICA_OCI.

## Archivos principales

- .github/workflows/ci-cd.yml: prueba, compilación, publicación y despliegue.
- src/App.test.jsx: único test automatizado solicitado.
- Dockerfile y nginx.conf: imagen de producción.
- compose.yaml: configuración reutilizada en local y OCI.
- compose.local.yaml: construcción local de la imagen.
- infra/prepare-oci-ubuntu.sh: instalación inicial de Docker.
- infra/deploy-oci.sh: actualización remota ejecutada por Actions.