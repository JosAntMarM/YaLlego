# YaLlego!

Aplicación web de carpool universitario. Permite crear una cuenta, verificar el correo institucional, iniciar sesión y registrar los datos de un vehículo.

## Tecnologías

- **Backend:** Java 17, Spring Boot 3.3.5, Spring Data JPA y MySQL.
- **Frontend:** HTML, CSS y JavaScript sin framework.

## Requisitos

- Java 17 o posterior.
- Maven.
- MySQL en `localhost:3306`.
- Un servidor HTTP estático para abrir el frontend, por ejemplo, la extensión **Live Server** de VS Code.

## Configuración y ejecución

### 1. Preparar la base de datos

Ejecuta `backend/src/main/resources/schema.sql` en MySQL. El script crea la base de datos `yallego` y las tablas necesarias.

La configuración predeterminada usa el usuario `root`. Si tu instalación usa otro usuario, ajusta `spring.datasource.username` en `backend/src/main/resources/application.properties`.

### 2. Iniciar el backend

Desde PowerShell, en la raíz del proyecto:

```powershell
$env:DB_PASSWORD = "tu_clave_de_mysql"
cd backend
mvn spring-boot:run
```

El backend estará disponible en `http://localhost:8080`. La contraseña se lee de la variable de entorno `DB_PASSWORD`; no la guardes en el repositorio.

### 3. Iniciar el frontend

Abre la carpeta `frontend` con VS Code y usa **Open with Live Server** sobre `index.html` (o inicia otro servidor HTTP estático para esa carpeta). Luego abre la URL que indique el servidor.

El frontend envía las solicitudes al backend en `http://localhost:8080/api/v1`.

## Flujo de registro

1. Selecciona **Crear cuenta** y completa el formulario. El correo debe terminar en `@aloe.ulima.edu.pe` y la contraseña debe tener al menos 8 caracteres.
2. Ingresa el código de verificación que muestra la aplicación en el entorno local. El backend también lo imprime en su consola.
3. Inicia sesión con el correo y la contraseña registrados.
4. Desde el perfil puedes registrar un vehículo como conductor.

## Endpoints principales

| Método | Endpoint | Descripción |
| --- | --- | --- |
| `POST` | `/api/v1/auth/registro` | Crear una cuenta |
| `POST` | `/api/v1/auth/verificar` | Verificar el correo |
| `POST` | `/api/v1/auth/login` | Iniciar sesión |
| `POST` | `/api/v1/auth/logout` | Cerrar sesión |
| `POST` | `/api/v1/vehiculos` | Registrar un vehículo |
| `GET` | `/api/v1/vehiculos/mios` | Consultar los vehículos de la sesión |

Las rutas de vehículos requieren el token de sesión en el encabezado `X-Auth-Token`.
