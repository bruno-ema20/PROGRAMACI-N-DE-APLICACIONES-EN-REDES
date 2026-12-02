# Agenda Médica
Sistema de Gestión de Citas Médicas.

- Integrantes:
  - Bruno Enmanuel Brizuela Ramos 
    
## 1. Descripción

Agenda Médica es una aplicación web que permite administrar médicos, pacientes y citas médicas mediante una interfaz centralizada, con autenticación y autorización basada en roles.

El sistema permite organizar los turnos de atención, evitar conflictos de horarios y realizar el seguimiento del estado de las citas.

La aplicación utiliza una arquitectura desacoplada, compuesta por un frontend SPA desarrollado en Angular, una API REST desarrollada en Spring Boot y una base de datos relacional PostgreSQL.

## 2. Objetivos

- Centralizar la gestión de médicos y pacientes.
- Facilitar el registro y seguimiento de citas médicas.
- Evitar la duplicación de turnos.
- Controlar el acceso mediante roles de usuario.
- Aplicar los conceptos de arquitectura, HTTP, REST, persistencia y seguridad estudiados en la asignatura.

## 3. Tecnologías

| Componente | Tecnología |
|---|---|
| Backend | Java 21 y Spring Boot |
| Frontend | Angular 22 y TypeScript |
| Base de datos | PostgreSQL |
| Persistencia | Spring Data JPA / Hibernate |
| Seguridad | Spring Security |
| Autenticación | JWT |
| Hash de contraseñas | BCrypt |
| Documentación API | OpenAPI / Swagger |
| Gestión de dependencias backend | Maven Wrapper |
| Gestión de dependencias frontend | npm |
| Pruebas backend | JUnit y Mockito |
| Pruebas frontend | Vitest |
| Control de versiones | Git y GitHub |

Las versiones específicas de las dependencias se encuentran en los archivos pom.xml, package.json y package-lock.json.

## 4. Funcionalidades

### Administrador

- Iniciar y cerrar sesión.
- Visualizar indicadores generales.
- Registrar, listar, consultar, actualizar y eliminar médicos.
- Registrar, listar, consultar, actualizar y eliminar pacientes.
- Registrar, consultar y reprogramar citas.
- Marcar citas como atendidas o canceladas.
- Eliminar citas según su estado.
- Realizar búsquedas y aplicar filtros.

### Médico

- Iniciar y cerrar sesión.
- Visualizar indicadores de sus propias citas.
- Consultar exclusivamente sus citas asignadas.
- Filtrar citas por fecha, paciente y estado.
- Consultar el detalle de una cita propia.
- Marcar sus citas pendientes como atendidas.

Los pacientes son entidades administradas por el sistema y no poseen acceso directo a la aplicación.

## 5. Arquitectura

La aplicación está dividida en tres componentes principales:

- Frontend: interfaz de usuario SPA.
- Backend: API REST, seguridad y lógica de negocio.
- Base de datos: almacenamiento relacional y restricciones de integridad.

El frontend se comunica con el backend mediante solicitudes HTTP y respuestas JSON.

El backend utiliza una arquitectura en capas:

- Controller: recepción de solicitudes HTTP.
- Service: lógica de negocio y transacciones.
- Repository: acceso a datos.
- Entity: representación del modelo persistente.
- DTO: transferencia de datos entre cliente y servidor.
- Security: autenticación y autorización.
- Exception: manejo centralizado de errores.
- Config: configuración de infraestructura.

## 6. Modelo de datos

El sistema posee cuatro entidades principales:

| Entidad | Descripción |
|---|---|
| Usuario | Credenciales, rol y estado de la cuenta |
| Médico | Información profesional y cuenta de acceso |
| Paciente | Información personal y de contacto |
| Cita | Turno médico, paciente, profesional, motivo y estado |

Relaciones:

- Usuario — Médico: uno a cero o uno.
- Médico — Cita: uno a muchos.
- Paciente — Cita: uno a muchos.

Los estados de una cita son PENDIENTE, ATENDIDA y CANCELADA.

## 7. Reglas de negocio

| Código | Regla |
|---|---|
| RN01 | No se permiten cédulas duplicadas. |
| RN02 | No se permiten registros profesionales duplicados. |
| RN03 | No se permiten nombres de usuario duplicados. |
| RN04 | Una cita requiere un médico y un paciente existentes. |
| RN05 | No se permite registrar citas en fechas pasadas. |
| RN06 | Los turnos son de 30 minutos y no se permiten turnos activos duplicados para un mismo médico. |
| RN07 | Toda cita nueva se registra como PENDIENTE. |
| RN08 | Solamente las citas pendientes pueden reprogramarse, atenderse o cancelarse. |
| RN09 | Un médico únicamente puede consultar y atender sus propias citas. |
| RN10 | No se pueden eliminar médicos ni pacientes con citas asociadas. |
| RN11 | Solamente se pueden eliminar citas pendientes o canceladas. |

La disponibilidad de los turnos se garantiza mediante validaciones del servicio y un índice único parcial en PostgreSQL.

## 8. Estructura del repositorio

    sistema-citas-medicas/
    ├── backend/
    │   ├── src/main/java/
    │   ├── src/main/resources/
    │   ├── src/test/java/
    │   ├── pom.xml
    │   ├── mvnw
    │   └── mvnw.cmd
    ├── frontend/
    │   ├── src/app/
    │   ├── src/environments/
    │   ├── public/
    │   ├── angular.json
    │   ├── package.json
    │   └── package-lock.json
    ├── database/
    │   └── schema.sql
    ├── README.md
    ├── AI.md
    └── .gitignore

## 9. Requisitos de instalación

- JDK 21.
- PostgreSQL instalado y en ejecución.
- Node.js compatible con Angular 22.
- npm.
- Git.
- Navegador web actualizado.

El proyecto incluye Maven Wrapper, por lo que no requiere una instalación independiente de Maven.

## 10. Instalación y ejecución

### 10.1. Clonar el repositorio

    git clone https://github.com/bruno-ema20/PROGRAMACI-N-DE-APLICACIONES-EN-REDES.git sistema-citas-medicas

    cd sistema-citas-medicas

### 10.2. Crear la base de datos

Crear una base de datos PostgreSQL denominada citas_medicas.

    CREATE DATABASE citas_medicas;

Conectarse a la base de datos creada y ejecutar el archivo:

    database/schema.sql

Alternativamente, desde una terminal con psql disponible:

    psql -U postgres -d citas_medicas -f database/schema.sql

El script debe ejecutarse sobre una base de datos nueva.

### 10.3. Configurar el backend

Ingresar al directorio backend.

    cd backend

Configurar las siguientes variables de entorno desde la linea de comandos:

    $env:DB_USERNAME = "postgres"
    $env:DB_PASSWORD = "REEMPLAZAR_CON_PASSWORD_LOCAL"
    $env:DB_URL = "jdbc:postgresql://localhost:5432/citas_medicas"
    $env:ADMIN_USERNAME = "admin"
    $env:ADMIN_PASSWORD = "REEMPLAZAZAR_CON_PASSWORD_ADMIN"

La contraseña del administrador debe tener al menos ocho caracteres y no superar los 72 bytes admitidos por BCrypt.

Generar una clave JWT:

    $bytes = New-Object byte[] 32
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($bytes)
    $env:JWT_SECRET = [Convert]::ToBase64String($bytes)
    $rng.Dispose()

Las credenciales y la clave JWT deben mantenerse fuera del repositorio.

El administrador inicial se crea automáticamente al iniciar el backend por primera vez. Si ya existe, su contraseña no se modifica.

### 10.4. Iniciar el backend

Desde la misma terminal donde se configuraron las variables:

    .\mvnw.cmd spring-boot:run

El backend estará disponible en:

http://localhost:8080

Documentación Swagger:

http://localhost:8080/swagger-ui.html

Documentación OpenAPI:

http://localhost:8080/v3/api-docs

### 10.5. Iniciar el frontend

Abrir una segunda terminal e ingresar al directorio frontend.

    cd frontend
    npm ci
    npm start

La aplicación estará disponible en:

http://localhost:4200

### 10.6. Primer acceso

Iniciar sesión utilizando el nombre de usuario y la contraseña del administrador configurados previamente.

Desde la interfaz administrativa se pueden registrar médicos, crear sus cuentas de acceso, registrar pacientes y asignar citas.

## 11. API REST

URL base:

http://localhost:8080/api

### Autenticación

| Método | Endpoint | Acceso |
|---|---|---|
| POST | /auth/login | Público |
| GET | /auth/me | Autenticado |

### Médicos

| Método | Endpoint | Acceso |
|---|---|---|
| GET | /medicos | ADMIN |
| GET | /medicos/{id} | ADMIN |
| POST | /medicos | ADMIN |
| PUT | /medicos/{id} | ADMIN |
| DELETE | /medicos/{id} | ADMIN |

### Pacientes

| Método | Endpoint | Acceso |
|---|---|---|
| GET | /pacientes | ADMIN |
| GET | /pacientes/{id} | ADMIN |
| POST | /pacientes | ADMIN |
| PUT | /pacientes/{id} | ADMIN |
| DELETE | /pacientes/{id} | ADMIN |

### Citas

| Método | Endpoint | Acceso |
|---|---|---|
| GET | /citas | ADMIN |
| GET | /citas/{id} | ADMIN / MEDICO propio |
| POST | /citas | ADMIN |
| PUT | /citas/{id} | ADMIN |
| DELETE | /citas/{id} | ADMIN |
| GET | /citas/mis-citas | MEDICO |
| PATCH | /citas/{id}/estado | ADMIN / MEDICO propio |

El médico solamente puede utilizar PATCH para marcar sus citas pendientes como atendidas.

Total: 19 endpoints REST.

## 12. Seguridad

La aplicación implementa:

- Hash de contraseñas mediante BCrypt.
- Autenticación JWT con firma HS256.
- Expiración de tokens de una hora.
- Validación de identidad y estado del usuario.
- Autorización basada en roles ADMIN y MEDICO.
- Validación de propiedad de las citas.
- CORS restringido a http://localhost:4200.
- Guards de autenticación y roles en Angular.
- Interceptor HTTP para adjuntar el JWT.
- Validación de entradas mediante Jakarta Bean Validation.
- Variables de entorno para credenciales y secretos.

Las solicitudes protegidas incluyen la cabecera Authorization con el esquema Bearer.

El frontend no sustituye los controles de autorización del backend.

## 13. Manejo de errores

La API devuelve respuestas de error JSON uniformes mediante un manejador global de excepciones y manejadores de seguridad.

| Código HTTP | Significado |
|---|---|
| 200 | Operación exitosa |
| 201 | Recurso creado |
| 204 | Operación exitosa sin contenido |
| 400 | Solicitud inválida |
| 401 | Autenticación requerida o inválida |
| 403 | Acceso denegado |
| 404 | Recurso inexistente |
| 405 | Método HTTP no permitido |
| 406 | Formato de respuesta no aceptable |
| 409 | Conflicto de negocio o integridad |
| 415 | Formato de contenido no compatible |
| 500 | Error interno |

## 14. Pruebas automatizadas

### Backend

Desde el directorio backend, con PostgreSQL iniciado y las variables de entorno configuradas:

    .\mvnw.cmd clean test

Las pruebas incluyen validación de tokens JWT, reglas de negocio de citas, gestión de médicos y pacientes, y carga del contexto de Spring Boot.

### Frontend

Desde el directorio frontend:

    npm test -- --watch=false

Las pruebas incluyen servicios HTTP, gestión de sesiones, interceptores, rutas protegidas y componentes funcionales.

## 15. Compilación

Backend:

    .\mvnw.cmd clean package

Frontend:

    npm run build

Los archivos compilados se generan en backend/target y frontend/dist, respectivamente.

## 16. Alcance y limitaciones

El sistema fue desarrollado con fines académicos y se ejecuta en un entorno local.

No incluye historia clínica, facturación, notificaciones automáticas, acceso directo de pacientes ni integración con sistemas hospitalarios externos.

Para un entorno de producción sería necesario incorporar HTTPS, auditoría de operaciones, mecanismos de revocación de tokens, protección adicional contra ataques y políticas de privacidad de datos médicos.

## 17. Uso de inteligencia artificial

Las herramientas de inteligencia artificial utilizadas durante el desarrollo se declaran en el archivo AI.md, junto con los prompts originales empleados.

