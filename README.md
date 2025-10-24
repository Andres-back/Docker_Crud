# CRUD de Personas con Node.js, PostgreSQL y Docker

## Tabla de Contenidos
- [Descripción General](#descripción-general)
- [Arquitectura](#arquitectura)
- [Requisitos Previos](#requisitos-previos)
- [Configuración del Entorno](#configuración-del-entorno)
- [Variables de Entorno](#variables-de-entorno)
- [Ejecución en Modo Desarrollo](#ejecución-en-modo-desarrollo)
- [Ejecución con Docker](#ejecución-con-docker)
- [Estructura de la Base de Datos](#estructura-de-la-base-de-datos)
- [API REST](#api-rest)
- [Interfaz Web](#interfaz-web)
- [Scripts Disponibles](#scripts-disponibles)
- [Solución de Problemas](#solución-de-problemas)
- [Contribuir](#contribuir)
- [Licencia](#licencia)

## Descripción General
Aplicación CRUD completa para gestionar personas, construida con `Express` y `PostgreSQL`. El proyecto incluye:
- API REST para operaciones de creación, lectura, actualización y eliminación.
- Interfaz web moderna (`public/index.html`) para interactuar con la API.
- Contenedores Docker para despliegue reproducible y fácil.

## Arquitectura
- `server.js`: Servidor Express que expone la API y sirve los archivos estáticos.
- `public/`: Aplicación web SPA sin frameworks, conectada a la API vía `fetch`.
- `postgres`: Motor relacional utilizado para persistencia.
- `Dockerfile` y `docker-compose.yml`: Automatizan la creación de imágenes y orquestación de servicios.

```mermaid
graph TD
    A[Cliente Web] -->|HTTP| B[Servidor Express]
    B -->|Consultas SQL| C[(PostgreSQL)]
    B --> D[Archivos Estáticos]
```

## Requisitos Previos
- Node.js 18+ y npm
- PostgreSQL 13+ (solo para ejecución local sin Docker)
- Docker 24+ y Docker Compose 2.x (para despliegue contenedorizado)
- Git (para clonar y gestionar el repositorio)

## Configuración del Entorno
1. Clona el repositorio:
   ```bash
   git clone https://github.com/Andres-back/Docker_Crud.git
   cd Docker_Crud
   ```
2. Instala dependencias:
   ```bash
   npm install
   ```
3. Configura tus credenciales de base de datos usando variables de entorno (ver sección siguiente) o conserva los valores por defecto.

## Variables de Entorno
El servidor utiliza las siguientes variables (todas con valores por defecto en caso de no definirlas):

| Variable        | Descripción                         | Valor por defecto |
|-----------------|-------------------------------------|-------------------|
| `PORT`          | Puerto HTTP del servidor            | `3000`            |
| `DB_HOST`       | Host del servidor PostgreSQL        | `localhost`       |
| `DB_PORT`       | Puerto de PostgreSQL                | `5432`            |
| `DB_USER`       | Usuario de la base de datos         | `postg`           |
| `DB_PASSWORD`   | Contraseña del usuario              | `admin123`        |
| `DB_NAME`       | Nombre de la base de datos          | `baseuser`        |

Puedes crear un archivo `.env` en el directorio raíz y cargarlo con herramientas como [`dotenv-cli`](https://github.com/entropitor/dotenv-cli) o definiendo las variables de entorno según tu sistema operativo.

## Ejecución en Modo Desarrollo
1. Asegúrate de tener una base de datos PostgreSQL en ejecución y accesible.
2. Ejecuta el servidor con reinicio automático:
   ```bash
   npm run dev
   ```
3. Abre `http://localhost:3000` para acceder a la interfaz web.

## Ejecución con Docker
Este proyecto incluye una pila lista mediante `docker-compose`.

1. Construye e inicia los servicios en segundo plano:
   ```bash
   docker compose up -d --build
   ```
2. Verifica el estado de los contenedores:
   ```bash
   docker compose ps
   ```
3. Accede a la aplicación en `http://localhost:3000`.
4. Para detener y eliminar los contenedores (manteniendo el volumen de datos):
   ```bash
   docker compose down
   ```

### Persistencia de Datos
El servicio `db` monta un volumen llamado `postg_db` en `/var/lib/postgresql/data`. Los datos sobreviven reinicios de contenedores y despliegues posteriores.

## Estructura de la Base de Datos
El servidor crea automáticamente la tabla `personas` si no existe:

```sql
CREATE TABLE IF NOT EXISTS personas (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  apellido VARCHAR(255) NOT NULL,
  edad INTEGER NOT NULL,
  email VARCHAR(255),
  telefono VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## API REST
Todas las rutas están disponibles bajo el prefijo `/api/personas` y utilizan JSON.

- **Lista personas**
  - Método: `GET`
  - URL: `/api/personas`
  - Respuesta: `200 OK` con arreglo de personas ordenado por `created_at DESC`.

- **Obtiene persona por ID**
  - Método: `GET`
  - URL: `/api/personas/:id`
  - Respuestas: `200 OK` con objeto persona, `404 Not Found` si no existe.

- **Crea persona**
  - Método: `POST`
  - URL: `/api/personas`
  - Cuerpo requerido:
    ```json
    {
      "nombre": "Ana",
      "apellido": "García",
      "edad": 28,
      "email": "ana@example.com",
      "telefono": "+57 300 123 4567"
    }
    ```
  - Validaciones: `nombre`, `apellido` obligatorios; `edad` entre 0 y 150.
  - Respuestas: `201 Created` con el registro generado, `400 Bad Request` si falla la validación.

- **Actualiza persona**
  - Método: `PUT`
  - URL: `/api/personas/:id`
  - Cuerpo: misma estructura que `POST`; solo se modifican campos proporcionados.
  - Respuestas: `200 OK` con el registro actualizado, `404 Not Found`, `400 Bad Request` o `500 Internal Server Error` según el caso.

- **Elimina persona**
  - Método: `DELETE`
  - URL: `/api/personas/:id`
  - Respuestas: `200 OK` cuando elimina un registro existente, `404 Not Found` si no existe.

## Interfaz Web
La SPA ubicada en `public/index.html` consume la API y ofrece:
- Formulario con validaciones para crear y editar registros.
- Lista interactiva con búsqueda, ordenamiento y acciones rápidas.
- Alertas de éxito/error y estados de carga.

## Scripts Disponibles
- `npm start`: Ejecuta el servidor en modo producción.
- `npm run dev`: Inicia el servidor con `nodemon` para recarga automática en desarrollo.

## Solución de Problemas
- **La app no conecta con la base de datos**: Revisa `DB_HOST` y confirma que el contenedor `db` está saludable (`docker compose logs db`).
- **Error al instalar dependencias**: Asegúrate de usar Node.js 18+. Borra la carpeta `node_modules` y ejecuta `npm install` nuevamente.
- **Cambios en el frontend no se reflejan**: Si se ejecuta con Docker, reconstruye la imagen usando `docker compose up -d --build`.

## Contribuir
1. Haz un fork del repositorio y crea una rama descriptiva (`feat/nueva-funcionalidad`).
2. Envía un Pull Request con una descripción clara de los cambios.
3. Incluye pruebas manuales o pasos para reproducir la funcionalidad.

## Licencia
Distribuido bajo la licencia [MIT](./LICENSE) (actualiza este enlace si utilizas otra licencia).
