---
title: Core de API en Django
tagline: Una base de producción para APIs REST multi-tenant. Los productos nuevos parten de ella y no de una carpeta vacía.
order: 1
role: Único desarrollador. Arquitectura, código, tests, CI y despliegue.
status: En uso. El back end de valet parking de abajo se construyó sobre ella.
diagram: core
diagramCaption: Una petición cruza el proxy, el middleware, la autenticación, la capa CRUD genérica y el alcance del tenant. Las cuentas de login viven en MySQL, los datos de negocio en MongoDB y las tareas en segundo plano en Celery.
metrics:
  - value: "470"
    label: tests en verde
  - value: "~22k"
    label: líneas de Python
  - value: "8"
    label: flujos de QA generados desde el código
  - value: "3"
    label: modos de auth (sesión, JWT, ambos)
stack:
  - Python 3.13
  - Django 5.2 LTS
  - Django REST Framework
  - MongoDB (mongoengine)
  - MySQL / MariaDB
  - Celery + RabbitMQ
  - Docker
  - gunicorn
  - nginx / Apache
  - GitHub Actions
  - pytest
decisions:
  - title: Dos bases de datos, cada una para lo que mejor hace
    choice: Las cuentas de login van en MySQL mediante Django auth (migraciones, integridad relacional, todo el ecosistema de auth). Los datos de negocio van en MongoDB, donde los documentos encajan con los registros y los pipelines de agregación alimentan los informes.
    tradeoff: Ninguna transacción abarca las dos bases, y MongoDB corre sin réplicas, así que no hay transacciones en absoluto. Cada escritura que toca varios registros comprueba antes, ordena sus escrituras y compensa en un hook <code>after_create</code> si un paso posterior falla.
  - title: Una capa CRUD genérica para todos los módulos
    choice: "Un viewset base y unas clases de operación dan a cada modelo los mismos endpoints: create, get, list, select-list, update, delete y check, con hooks, borrado lógico y documentación de la API. Un campo solo llega a la API si se declara con <code>Api(...)</code>. Un módulo nuevo son cuatro archivos pequeños."
    tradeoff: Es una convención que hay que aprender, y los endpoints poco comunes necesitan sobrescribirla. A cambio, la paginación, los límites de las listas y el alcance del tenant viven en un solo sitio. Cuando un bug silencioso cortaba en 50 filas todas las listas sin paginar, un solo arreglo reparó todos los módulos a la vez.
  - title: El tenant como árbol de entidades, aplicado por la capa base
    choice: Empresas, sucursales y negocios forman un árbol de padres e hijos. La capa base añade el alcance de quien llama a cada consulta. El alcance recorre el árbol completo y nunca reemplaza un filtro de la petición; solo lo acota.
    tradeoff: Cada consulta con alcance paga una búsqueda de descendientes, y endurecer las reglas cambió algunas respuestas (403 o 404 donde antes una petición funcionaba). Cada uno de esos cambios de API se decidió con el dueño del producto. El bug que lo originó salió de una prueba real con tres niveles, no de un test unitario.
  - title: Reglas que vigilan los tests y decisiones por escrito
    choice: "Hay tests que leen el código fuente y rompen la suite cuando se incumple una regla: una sola función de reloj, la configuración importada de una única forma, docstrings con ejemplos, constantes en lugar de textos sueltos, cada variable de configuración listada en <code>.env.example</code> y un archivo de dependencias bloqueado. Un documento base recoge cada decisión, lo verificado en infraestructura real y lo que no."
    tradeoff: Añadir código es un poco más lento, y las reglas deben ser pocas o nadie las lee. Se recupera con el desarrollo asistido por IA, porque un agente no puede apartarse de las convenciones sin que la CI lo diga.
results:
  - Pasan 470 tests. Los dos que necesitan un MongoDB real corren en la CI contra un contenedor de MongoDB.
  - "CI en cada push: la suite unitaria, tests de integración contra un MongoDB real y la construcción de la imagen Docker. La versión de Python sale de un solo archivo."
  - Verificado en infraestructura real, no solo en tests. MariaDB y MongoDB corren en Docker, y la API corre en un contenedor con gunicorn y tres workers, detrás de nginx y de Apache con HTTPS. Los dos modos de CSRF se comprobaron con curl.
  - "Probando la API en marcha apareció una inyección de operadores de MongoDB: un filtro <code>{\"$ne\": \"\"}</code> podía listarlo todo. Ahora el middleware rechaza cualquier clave JSON que empiece por <code>$</code>, y un test de regresión lo vigila."
  - Un script crea un proyecto nuevo a partir del core, en modo de prueba por defecto. El back end de valet parking empezó así, y los arreglos que salieron allí volvieron al core.
notVerified:
  - El envío real de los correos de OTP por SMTP (solo se usaron los backends de consola y de memoria).
  - El login con Google y Apple contra los proveedores reales (probado con claves generadas).
  - Peticiones de pago simultáneas que reutilizan la misma clave de idempotencia en un servidor real.
---

## El problema

Cada back end nuevo necesitaba la misma base antes de la primera funcionalidad de negocio: login con sesión o con
tokens, recuperación de contraseña por código de un solo uso, roles y permisos, clientes que tienen sus propios
subclientes, catálogos, informes, una colección de QA, Docker y una receta de despliegue. Rehacerla en cada proyecto era
lento, y cada copia se alejaba un poco más de las demás.

El objetivo era un core aburrido a propósito. Todos los módulos se comportan igual, una máquina puede comprobar las
reglas, y está documentado lo bastante bien para que un desarrollador (o un agente de IA) añada un módulo correctamente
en una tarde.

## Qué incluye

- **Autenticación:** cookie de sesión, JWT o ambos en el mismo despliegue (los clientes web y móvil lo comparten),
  tokens de refresco, flujo de contraseña inicial, bloqueo de la cuenta tras intentos fallidos, y OTP para recuperar la
  contraseña y para el registro.
- **Multi-tenancy:** entidades con padres e hijos, roles globales y con alcance, y un permiso que oculta los datos de
  clientes a los roles del back office que no los necesitan.
- **Módulos compartidos:** una identidad por persona con varios roles, clientes, tasas de cambio que mantienen la última
  tasa los días sin publicación, pagos en varias monedas con claves de idempotencia y reversos, almacenamiento de
  archivos que comprueba el tipo por su contenido, notificaciones y un motor de informes (definiciones como datos,
  exportación a xlsx y pdf, envíos programados).
- **Operación:** seeds idempotentes, id de petición en cada línea de log, una colección de QA de Postman generada desde
  flujos en Python y vigilada por tests, Docker, gunicorn detrás de un proxy TLS, y un paquete en bytecode para clientes
  que no deben recibir el código fuente.
