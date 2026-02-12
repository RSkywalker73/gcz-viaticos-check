# Guía de Despliegue en Coolify 🚀

Coolify es ideal para esto porque ya tienes la imagen en Docker Hub. Sigue estos pasos para desplegarla en tu servidor:

## 1. Crear nuevo Recurso
1. En tu panel de Coolify, ve a **Resources**.
2. Haz clic en **+ New**.
3. Selecciona **Docker Image**.

## 2. Configuración de la Imagen
*   **Image Name:** `rskywalker73/gcz-viaticos:latest`
*   **Architecture:** Deja la que viene por defecto (usualmente x86_64).

## 3. Puertos y Dominios
*   **Domains:** Agrega tu dominio o subdominio (ej: `viaticos.tu-servidor.com`). Coolify se encargará del SSL (HTTPS).
*   **Exposed Port:** Asegúrate de que apunte al puerto **3000** (que es el que expone el contenedor).

## 4. Persistencia de Datos (Muy Importante) 💾
Para que no pierdas los archivos Excel cada vez que reinicies o actualices la app:
1. Ve a la pestaña **Storage / Volumes**.
2. Agrega un nuevo volumen:
    *   **Source:** `gcz_viaticos_data` (o una ruta en tu servidor como `/mnt/data/viaticos`)
    *   **Destination:** `/app/data` (Debe ser exactamente esta ruta).

## 5. Variables de Entorno (Opcional)
Si quieres cambiar el puerto interno o agregar seguridad extra:
*   `PORT=3000`

## 6. Desplegar
Haz clic en **Deploy**. Coolify bajará la imagen de Docker Hub y la pondrá en marcha.

---
> [!TIP]
> Si actualizas el código y subes una nueva imagen a Docker Hub, solo tienes que hacer clic en **Redeploy** en Coolify para que tome los cambios.
