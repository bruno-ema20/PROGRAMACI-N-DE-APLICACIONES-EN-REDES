# Declaracion de Uso de IA 

## Herramienta utilizada

ChatGPT - OpenAI.

## Finalidad

- Diseño de arquitectura.
- Modelado de base de datos.
- Asistencia en la configuración del proyecto.
- Generación y revisión de código.
- Resolución de errores.


## Prompts utilizados
Dos prompts utilizados, una para ayuda en la arquitectura del software y otro para la asistencia de generación y revisión de codigo
1- Actúa como un Arquitecto de Software Senior y Mentor Técnico Universitario especializado en aplicaciones web Full-Stack con Spring Boot 3 (Java 21), Angular (TypeScript) y PostgreSQL.
Necesito que revises y estructures nuestra propuesta técnica para validar que cumpla buenas prácticas:
- Arquitectura en capas (Controller -> Service -> Repository) con uso estricto de DTOs de entrada/salida y manejo global de excepciones (@RestControllerAdvice).
- Esquema relacional en PostgreSQL con sus claves foráneas y restricciones.
- Catálogo organizado de endpoints REST con sus métodos HTTP y permisos por rol.
- Estructura de rutas y vistas en Angular con protección mediante Route Guards e Interceptores HTTP.
- Los requisitos principales (gestión de médicos, pacientes, citas con control de solapamiento de horarios, roles ADMIN y RECEPCIONISTA, y autenticación JWT).
2 - Actúa como un asistente de desarrollo Full-Stack (Spring Boot 3 con Java 21 y Angular con TypeScript) para apoyarnos en la implementación modular de nuestro Sistema de Gestión de Citas Médicas.

Trabajaremos por etapas incrementales que iremos probando e integrando nosotros mismos en nuestro repositorio:
1. Estructura inicial del proyecto, configuración de PostgreSQL y script schema.sql.
2. Entidades JPA, Repositorios, DTOs y manejo centralizado de excepciones.
3. Configuración de Spring Security con JWT, encriptación BCrypt, control de acceso por roles (ADMIN, RECEPCIONISTA) y CORS restringido a http://localhost:4200.
4. Lógica de negocio en la capa Service (validación de disponibilidad horaria y estados de cita) y exposición en Controladores REST documentados con OpenAPI/Swagger.
5. Arquitectura base en Angular (servicios HTTP, interceptor para adjuntar el token JWT y guards de navegación).
6. Componentes de interfaz (Login, Dashboard, gestión de médicos/pacientes y agenda de citas con validaciones reactivas).

   En este proyecto se utilizaron herramientas de IA generativa como apoyo técnico para estructurar la arquitectura inicial, acelerar la generación de código repetitivo (plantillas de DTOs, configuraciones base de seguridad y componentes). Toda la integración de módulos, ajustes de reglas de negocio, pruebas de endpoints en Swagger, depuración de errores, control de versiones en Git y validación funcional del sistema fueron realizados y verificados por los integrantes del equipo.
  
