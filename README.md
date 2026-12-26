Portfolio API REST

Backend REST API diseñado para servir como base de sistemas de usuarios y aplicaciones con funcionalidades sociales. El proyecto pone especial énfasis en la seguridad, la autenticación, la autorización y la integridad de los datos.

Descripción

Portfolio API REST es un backend que implementa una infraestructura de gestión de usuarios con diferentes niveles de acceso, incluyendo los roles admin y user.

Su propósito es demostrar la capacidad de diseñar y desarrollar sistemas de autenticación y autorización sólidos, aplicando buenas prácticas de ingeniería de software y mecanismos de seguridad adecuados para aplicaciones reales.

Entre sus principales características se encuentran:

Autenticación: gestión de identidad mediante tokens firmados y almacenados en cookies.
Autorización: control de acceso basado en roles (admin y user).
Seguridad: implementación de mecanismos para proteger la aplicación y sus recursos.
Integridad de datos: restricciones y garantías de seguridad a nivel de base de datos.
Concurrencia: protección frente a condiciones de carrera durante las transacciones.
Arquitectura: organización basada en arquitectura hexagonal, principios de Domain-Driven Design (DDD) y separación por capas.
Tecnologías
Backend
Tecnología Propósito
Node.js Entorno de ejecución.
TypeScript Lenguaje principal y tipado estático.
Express 5 Framework para la construcción de la API REST.
Prisma ORM para el acceso y gestión de datos.
PostgreSQL Base de datos relacional.
Zod Validación de datos y esquemas.
Seguridad
Tecnología Propósito
JSON Web Token (JWT) Generación y verificación de tokens firmados.
Bcrypt Hashing de contraseñas.
Cookie Parser Lectura y procesamiento de cookies.
Helmet Protección mediante cabeceras HTTP.
CORS Configuración del acceso entre diferentes orígenes.
Logging y configuración
Tecnología Propósito
Pino Sistema de logging estructurado.
Pino HTTP Registro de solicitudes HTTP.
Dotenv Gestión de variables de entorno.
Desarrollo y calidad
Tecnología Propósito
Vitest Framework de pruebas.
Supertest Pruebas de integración HTTP.
ESLint Análisis estático del código.
Prettier Formateo del código.
TSX Ejecución de TypeScript durante el desarrollo.
Requisitos previos

Antes de comenzar, asegúrate de tener instalado:

Node.js: versión LTS compatible con las dependencias del proyecto.
npm: o el gestor de paquetes correspondiente al archivo de bloqueo del repositorio.
PostgreSQL: servidor de base de datos.
Git: para clonar y gestionar el repositorio.

También necesitarás una base de datos PostgreSQL accesible desde el entorno donde se ejecute la aplicación.

Instalación

Pendiente de documentar.

Variables de entorno

La aplicación utiliza variables de entorno para gestionar su configuración.

Crea un archivo .env en la raíz del proyecto tomando como referencia .env.example.

env

# Environment

NODE_ENV=development
PORT=3000

# CORS

CORS_ORIGIN=http://domain:4200

# Cookies

COOKIE_NAME=sessionId
COOKIE_SECRET=una_clave_larga_y_aleatoria
SESSION_MAX_AGE=

# Database

DATABASE_URL=postgresql://postgres:password@localhost:5432/portfolio

Descripción de las variables
Variable Descripción
NODE_ENV Entorno de ejecución de la aplicación.
PORT Puerto en el que se ejecuta el servidor HTTP.
CORS_ORIGIN Origen autorizado para realizar solicitudes a la API.
COOKIE_NAME Nombre de la cookie utilizada para gestionar la autenticación.
COOKIE_SECRET Secreto utilizado por el mecanismo de seguridad de cookies.
SESSION_MAX_AGE Duración máxima configurada para la sesión o cookie.
DATABASE_URL Cadena de conexión a PostgreSQL.

Importante: los valores del ejemplo son ilustrativos. Debes configurar tus propios secretos y credenciales. No compartas el archivo .env ni subas secretos reales al repositorio.

Ejecución

Pendiente de documentar.

Pruebas

Pendiente de documentar.

Arquitectura y organización

El proyecto sigue un enfoque arquitectónico basado en:

Arquitectura hexagonal: separación entre la lógica central del dominio y los mecanismos externos de infraestructura.
Domain-Driven Design (DDD): aplicación de principios de diseño orientados al dominio.
Arquitectura por capas: separación de responsabilidades para favorecer el mantenimiento, la escalabilidad y la organización del código.

Pendiente de documentar la estructura de directorios y las responsabilidades específicas de cada módulo.

Convenciones de desarrollo

Pendiente de definir.
