# Guía paso a paso: GitHub Actions, Docker Hub y OCI

Esta guía conecta el proyecto existente en D:\SextoSemestre\ProySisIII\Final con GitHub, publica imágenes en Docker Hub y despliega automáticamente en una instancia Ubuntu de Oracle Cloud Infrastructure (OCI).

## Cómo funciona

- Una Pull Request hacia dev o main corre la prueba y compila la aplicación en una máquina temporal de GitHub.
- Un push a dev publica TU_USUARIO/react-oci-site:dev y la etiqueta del commit.
- Un push a main publica TU_USUARIO/react-oci-site:main, y luego el runner instalado en OCI actualiza Compose.
- La instancia OCI descarga la imagen pública y sirve el sitio por HTTP en el puerto 80.
- La imagen se crea para AMD64 y ARM64. Docker Desktop en tu PC no es necesario para publicar o desplegar; el build corre en GitHub Actions.

El runner propio debe asociarse a un repositorio privado. GitHub advierte que un runner en un repositorio público puede recibir código peligroso desde Pull Requests. En este flujo, solo el trabajo de despliegue de main corre en OCI; las pruebas y compilaciones de Pull Requests se mantienen en GitHub-hosted runners. Consulta [cómo añadir un runner propio](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/add-runners) y la [guía de uso seguro](https://docs.github.com/en/actions/reference/security/secure-use).

## Antes de empezar

Necesitas una cuenta GitHub con permiso para crear un repositorio privado, una cuenta Docker Hub y una cuenta OCI autorizada para crear una instancia Ubuntu. También necesitas Git y OpenSSH en Windows. Los comandos siguientes son para PowerShell.

La carpeta del proyecto ya tiene las ramas locales main y dev. No escribas ni envíes por chat contraseñas, tokens, claves privadas ni el token temporal del runner. Solo la clave pública SSH se pega en OCI. Guarda los secretos directamente en GitHub.

### Revisar el proyecto local

~~~powershell
Set-Location 'D:\SextoSemestre\ProySisIII\Final'
git status --short --branch
git branch -vv
git remote -v
~~~

Que git remote -v no muestre resultados es normal: aún falta conectar GitHub.

## 1. Crear el repositorio privado en GitHub

1. Entra en GitHub y crea un repositorio nuevo llamado react-oci-site.
2. Selecciona Private.
3. Déjalo vacío: no inicialices con README, licencia ni .gitignore.
4. Copia la URL HTTPS, similar a https://github.com/TU_USUARIO/react-oci-site.git.

En PowerShell conecta el remoto. Espera al paso 7 para subir las ramas, así los secretos y el runner ya estarán listos:

~~~powershell
Set-Location 'D:\SextoSemestre\ProySisIII\Final'
git remote add origin https://github.com/TU_USUARIO/react-oci-site.git
git remote -v
~~~

Reemplaza TU_USUARIO por el dueño del repositorio. Si origin ya existe, usa este comando en vez de git remote add:

~~~powershell
git remote set-url origin https://github.com/TU_USUARIO/react-oci-site.git
git remote -v
~~~

Git Credential Manager puede abrir el navegador la primera vez que haces push. Inicia sesión en la ventana de GitHub. No pongas una contraseña en la URL. Referencia: [remotos y push desde un repositorio local](https://docs.github.com/en/get-started/git-basics/managing-remote-repositories).

## 2. Crear el repositorio y token de Docker Hub

1. En Docker Hub crea un repositorio llamado react-oci-site.
2. Déjalo público. Así OCI lo descarga sin iniciar sesión en Docker Hub.
3. En Security / Access Tokens crea un Access Token con permiso Read & Write. Docker puede mostrar el token una sola vez; guárdalo de forma privada.

En GitHub, abre el repositorio y ve a Settings → Secrets and variables → Actions → New repository secret. Crea:

| Nombre | Valor |
| --- | --- |
| DOCKERHUB_USERNAME | Tu usuario Docker Hub |
| DOCKERHUB_TOKEN | Access Token con Read & Write |

No pongas esos valores en el código, YAML, README ni en comandos escritos con el token. Referencias: [tokens de Docker Hub](https://docs.docker.com/security/access-tokens/) y [secretos de GitHub Actions](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets).

## 3. Crear una instancia Ubuntu en OCI

1. En OCI Console abre Compute → Instances → Create instance.
2. Elige Ubuntu 24.04 si aparece.
3. Elige una forma marcada Always Free-eligible y revisa el costo mostrado antes de crear. Región, capacidad y límites pueden variar. Si la consola pide habilitar pagos o muestra un cargo, detente y consulta al titular de la cuenta antes de continuar. Referencia: [recursos Always Free de OCI](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm).
4. Usa una subnet pública y asigna una IPv4 pública.
5. En Add SSH keys pega la clave pública creada en el paso siguiente.
6. Crea la instancia y espera el estado Running. Anota la IPv4 pública. Ayuda oficial: [crear una instancia Linux en OCI](https://docs.oracle.com/en/learn/first-oci-linux-instance/index.html).

### Crear clave SSH para administrar la instancia

En PowerShell:

~~~powershell
$KeyPath = Join-Path $env:USERPROFILE '.ssh\oci-proysisiii-admin'
New-Item -ItemType Directory -Force -Path (Split-Path $KeyPath) | Out-Null
if (Test-Path $KeyPath) { throw "Ya existe $KeyPath; elige otro nombre para no sobrescribir una clave." }
ssh-keygen -t ed25519 -C 'oci-proysisiii-admin' -f $KeyPath
Get-Content "$KeyPath.pub"
~~~

Cuando ssh-keygen pregunte si deseas una frase de paso, puedes crear una. Copia a OCI solo la salida del archivo .pub. Nunca compartas el archivo sin .pub: ese es el privado y debe quedarse en tu PC.

### Permitir el tráfico necesario

En las reglas de entrada de la Security List o NSG de la subnet agrega:

| Protocolo | Puerto destino | Origen | Uso |
| --- | ---: | --- | --- |
| TCP | 80 | 0.0.0.0/0 | Página web |
| TCP | 22 | Tu IP pública /32 | Administración SSH |

Puedes consultar tu IP actual desde PowerShell:

~~~powershell
$MyPublicIp = (Invoke-RestMethod -Uri 'https://api.ipify.org').Trim()
"$MyPublicIp/32"
~~~

Escribe el resultado como origen de TCP 22, por ejemplo 198.51.100.24/32. El runner vive dentro de OCI y se comunica hacia GitHub, por lo que no hace falta abrir SSH a los servidores de GitHub ni a todo Internet. Mantén salida HTTPS (TCP 443) para GitHub, paquetes y Docker Hub. Referencia: [reglas de seguridad de OCI](https://docs.oracle.com/en-us/iaas/Content/Network/Concepts/securitylists.htm).

## 4. Conectarte e instalar Docker

Reemplaza REEMPLAZA_IP con la IPv4 pública que OCI asignó:

~~~powershell
$KeyPath = Join-Path $env:USERPROFILE '.ssh\oci-proysisiii-admin'
$OciIp = 'REEMPLAZA_IP'
$OciTarget = "ubuntu@$OciIp"
ssh -i $KeyPath $OciTarget
~~~

Al primer acceso SSH verifica la huella del servidor antes de aceptarla. Para salir de la conexión escribe exit.

Copia el instalador que ya está en el proyecto y ejecútalo:

~~~powershell
Set-Location 'D:\SextoSemestre\ProySisIII\Final'
$KeyPath = Join-Path $env:USERPROFILE '.ssh\oci-proysisiii-admin'
$OciIp = 'REEMPLAZA_IP'
$OciTarget = "ubuntu@$OciIp"
scp -i $KeyPath '.\infra\prepare-oci-ubuntu.sh' "$($OciTarget):prepare-oci-ubuntu.sh"
ssh -i $KeyPath $OciTarget 'sudo bash ~/prepare-oci-ubuntu.sh'
~~~

El script instala Docker Engine y Compose siguiendo el [procedimiento oficial de Docker para Ubuntu](https://docs.docker.com/engine/install/ubuntu/). Cierra la sesión y vuelve a conectarte para aplicar el permiso del grupo docker. Luego, en la instancia:

~~~bash
docker --version
docker compose version
sudo systemctl is-active docker
~~~

El último comando debe mostrar active.

## 5. Registrar OCI como runner de GitHub

Este runner recibe el trabajo de despliegue dentro de OCI, así GitHub no necesita entrar por SSH a la instancia.

1. En GitHub abre Settings → Actions → Runners → New self-hosted runner.
2. Selecciona Linux y la arquitectura que indique tu instancia: x64 o ARM64.
3. La página de GitHub genera instrucciones actuales para descargar y extraer el runner. Conéctate a OCI como ubuntu y prepara una carpeta:

~~~bash
mkdir -p ~/actions-runner
cd ~/actions-runner
~~~

4. En esa carpeta ejecuta las instrucciones de descarga y extracción que GitHub acaba de mostrar. No copies una versión vieja de un tutorial.
5. GitHub también muestra un comando ./config.sh con un token de registro temporal. Añade al comando la etiqueta oci:

~~~bash
./config.sh --url https://github.com/TU_USUARIO/react-oci-site --token TOKEN_TEMPORAL --labels oci
~~~

Reemplaza el dueño y TOKEN_TEMPORAL por lo que te muestra GitHub. El token solo sirve para registrar el runner y caduca; no es el token de Docker Hub. No lo compartas ni lo guardes en este Markdown.

6. Instala el runner como servicio y arráncalo:

~~~bash
sudo ./svc.sh install ubuntu
sudo ./svc.sh start
sudo ./svc.sh status
~~~

En GitHub, confirma que el runner aparece Online o Idle. Déjalo encendido para recibir despliegues. Si la instancia se apaga, el trabajo de deploy quedará esperando hasta que el runner vuelva.

## 6. Revisar Actions y hacer el primer despliegue

En GitHub abre Settings → Actions → General y confirma que Actions está permitido para el repositorio. El flujo de este proyecto está en .github/workflows/ci-cd.yml.

Cuando los secretos de Docker Hub estén guardados y el runner figure Online, publica primero dev y después main:

~~~powershell
Set-Location 'D:\SextoSemestre\ProySisIII\Final'
git push -u origin dev
git push -u origin main
~~~

En la pestaña Actions revisa que todos los pasos estén verdes. El workflow hará:

1. En ambas ramas, ejecutar el test y compilar con Vite.
2. Publicar en Docker Hub la etiqueta de la rama y la etiqueta SHA.
3. Solo en main, ejecutar el despliegue en el runner OCI con Docker Compose.

Comprueba el sitio desde PowerShell:

~~~powershell
$OciIp = 'REEMPLAZA_IP'
curl.exe -I "http://$OciIp"
~~~

La página usa HTTP en puerto 80. El proyecto todavía no configura dominio ni HTTPS.

## 7. Publicar cambios después

Haz cambios en dev, espera que termine la prueba y después integra a main para desplegar:

~~~powershell
Set-Location 'D:\SextoSemestre\ProySisIII\Final'
git switch dev
git add .
git commit -m "Describe el cambio"
git push origin dev
git switch main
git merge dev
git push origin main
~~~

También puedes abrir un Pull Request de dev a main; el test se ejecuta en GitHub y el despliegue sucede después de integrar el cambio en main.

## Solución de problemas

- Push pide iniciar sesión: completa el navegador abierto por Git Credential Manager; no escribas la contraseña en la URL.
- Docker Hub responde unauthorized: revisa los dos secretos, el permiso Read & Write y que el repositorio Docker Hub sea público.
- Deploy queda en espera: confirma que el runner muestre Online o Idle, tenga la etiqueta oci y que el servicio siga activo con sudo ./svc.sh status.
- Docker responde permission denied en OCI: cierra la sesión SSH y vuelve a conectarte. Comprueba id -nG; debe aparecer docker.
- La página no carga: confirma que la instancia sigue Running, que TCP 80 llega a la subnet y que docker compose ps muestra el contenedor arriba.
- No encuentra la imagen :main: espera a que el trabajo Publicar imagen Docker de main termine y verifica que DOCKERHUB_USERNAME sea correcto.

El runner y la VM requieren mantenimiento y la instancia debe estar encendida durante el despliegue. GitHub administra el software del runner, pero el sistema operativo y la VM quedan a cargo de quien los crea; consulta [runners auto-hospedados](https://docs.github.com/en/actions/concepts/runners/self-hosted-runners).