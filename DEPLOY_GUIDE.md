# Guía de Despliegue con Docker 🚀

Esta guía explica cómo empaquetar tu aplicación en un contenedor y compartirla con otros.

## 1. Requisitos
* Tener **Docker** instalado en tu computadora.
* Tener una cuenta en [Docker Hub](https://hub.docker.com/) (opcional, pero recomendado para compartir).

## 2. Construir la Imagen (Localmente)
Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
docker build -t gcz-viaticos .
```
Esto creará una "imagen" de tu aplicación siguiendo las instrucciones del `Dockerfile`.

## 3. Probar la Imagen Localmente
Para asegurarte de que todo funciona antes de compartirla:

```bash
docker run -p 3000:3000 gcz-viaticos
```
Ahora puedes entrar a `http://localhost:3000` en tu navegador.

## 4. Compartir con Docker Hub (Recomendado)
Para que tus amigos puedan descargar la app sin tener el código fuente:

1. **Inicia sesión en la terminal:**
   ```bash
   docker login
   ```
2. **Etiqueta tu imagen** (reemplaza `tu_usuario` por tu nombre de usuario en Docker Hub):
   ```bash
   docker tag gcz-viaticos tu_usuario/gcz-viaticos:latest
   ```
3. **Sube la imagen:**
   ```bash
   docker push tu_usuario/gcz-viaticos:latest
   ```

## 5. ¿Cómo la ejecutan tus amigos?
Tus amigos solo necesitan tener Docker instalado y correr este comando:

```bash
docker run -p 3000:3000 tu_usuario/gcz-viaticos:latest
```
Docker descargará automáticamente la imagen y arrancará la aplicación.

---
> [!TIP]
> Si quieres que los datos que suban tus amigos se guarden permanentemente, pídeles que usen un **volumen**:
> `docker run -p 3000:3000 -v viaticos_data:/app/data tu_usuario/gcz-viaticos:latest`
