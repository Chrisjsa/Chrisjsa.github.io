---
title: Back end de valet parking
tagline: Tickets, tarifas, cobros en varias monedas y turnos de caja para servicios de valet, donde cada reintento es seguro.
order: 2
role: Único desarrollador back end. Modelo de dominio, API, tests y kit de despliegue.
status: Construido sobre el core de API en Django; en desarrollo hacia un primer despliegue.
diagram: valet
diagramCaption: Un ticket avanza por una máquina de estados explícita. Solo puede pasar a pagado mediante el cobro, que calcula la tarifa, registra el pago y cambia el estado en una sola escritura condicional.
metrics:
  - value: "727"
    label: tests en verde
  - value: "49"
    label: transiciones de estado con test
  - value: "~30k"
    label: líneas de Python
  - value: "0"
    label: totales enviados por el cliente
stack:
  - Python 3.13
  - Django 5.2 LTS
  - Django REST Framework
  - MongoDB (mongoengine)
  - MySQL / MariaDB
  - Celery + RabbitMQ
  - Docker
  - GitHub Actions
  - pytest
decisions:
  - title: Una máquina de estados explícita con escrituras condicionales
    choice: "Un ticket sigue una sola tabla de transiciones (recibido, estacionado, pagado, solicitado, entregado, más cancelado y perdido), y los tests cubren los 49 pares. Cada cambio es una escritura condicionada al estado leído, así que dos dispositivos que mueven el mismo ticket a la vez no pueden ganar ambos."
    tradeoff: El cliente no puede saltarse pasos. Un carro no se cobra antes de estar estacionado, y un ticket pagado no se cancela sin revertir antes el pago. El negocio tuvo que aceptar esas reglas desde el principio en lugar de parchearlas después.
  - title: El dinero lo decide el servidor
    choice: El cliente nunca envía un total. El servidor calcula la tarifa en USD (cada minuto empezado cuenta, con una tolerancia gratuita, un periodo base y fracciones después), congela el precio al pagar y acepta líneas de pago en varias monedas. Cada línea copia la tasa de cambio vigente, y las propinas van aparte y nunca se convierten en vuelto.
    tradeoff: Más lógica en el servidor, y el cobro depende de una tasa de cambio reciente. Una regla mantiene la última tasa real durante fines de semana y festivos, así que un cobro nunca se detiene por falta de tasa.
  - title: Claves de idempotencia en cada operación que mueve dinero o estado
    choice: "Los cobros llevan una clave por ticket, los pagos tienen un índice único por entidad y los turnos llevan un id generado por el dispositivo. Repetir una petición devuelve la respuesta original. Si el servidor cayó entre el pago y el cambio de estado, el reintento termina el trabajo. Si el cambio pierde una carrera (llegó antes una cancelación), el pago se revierte."
    tradeoff: Los clientes deben generar y guardar sus claves, y hay más caminos que probar. Merece la pena en teléfonos con conexiones inestables, donde un reintento es lo normal y no una excepción.
  - title: Turnos de caja que toleran dispositivos sin conexión
    choice: "Unos índices únicos parciales permiten un solo turno abierto por dispositivo y por cajero. Un cobro que llega con un id de turno desconocido significa que el dispositivo trabajó sin conexión: el servidor cierra el turno anterior como anormal y abre un turno de recuperación marcado. Al cerrar un turno, el servidor calcula lo esperado por método y moneda a partir de los pagos; el conteo del cajero se registra al lado, nunca en su lugar."
    tradeoff: Los cierres anormales necesitan que una persona los revise, y el módulo de alertas que los mostrará aún no existe. La diferencia entre lo contado y lo esperado se registra y nunca bloquea el cierre.
results:
  - Pasan 727 tests, con una CI que ejecuta la suite unitaria, un MongoDB real y la construcción de la imagen Docker.
  - Los índices únicos parciales, los cobros idempotentes y las reglas de los turnos se probaron contra un MongoDB real, no solo contra el simulador en memoria.
  - El worker y el beat de Celery corrieron de verdad con RabbitMQ (descarga de tasas, informes programados), en el equipo y en contenedores.
  - El motor de informes nació en este producto y luego pasó al core, así que cada producto posterior lo recibe gratis.
  - "Una revisión de código de la rama encontró cuatro problemas importantes, todos corregidos con tests: un envío programado que podía salir dos veces, reintentos en cada ciclo, comprobaciones que faltaban al actualizar e inyección de fórmulas en hojas de cálculo."
notVerified:
  - Un despliegue completo en el servidor de producción (hasta entonces la imagen Docker sigue corriendo como root).
  - El módulo de alertas que leerá los turnos recuperados y los cierres anormales.
---

## El problema

Un servicio de valet entrega un pase numerado, estaciona el carro, cobra cuando vuelve el cliente y devuelve el carro.
Sobre el papel es sencillo. En la práctica:

- Los operadores trabajan con teléfonos y tabletas de conexión poco fiable, así que cada petición puede llegar dos
  veces, tarde o nunca.
- Las tarifas se fijan en USD, pero los clientes pagan en varias monedas y métodos, a menudo mezclados en un mismo pago,
  y dejan propina.
- Una empresa gestiona varios negocios, cada uno con su personal, sus dispositivos y sus cajas, y cada gerente debe ver
  solo lo suyo.
- Al final del turno, el dinero de la caja debe cuadrar con lo que dice el sistema, aunque un dispositivo se haya
  apagado a mitad del turno.

## Enfoque

El producto partió del core de API en Django, así que el login, el tenant, los pagos, las tasas de cambio, los archivos,
las notificaciones y los informes ya existían. El trabajo aquí fue el propio dominio: negocios y zonas de
estacionamiento, operadores, tipos de vehículo y tarifas, tickets con máquina de estados, dispositivos que se activan
con un código de un solo uso, turnos de caja y de trabajo, reclamos con fotos, y clientes frecuentes que pagan a cuenta.

Dos reglas guiaron el diseño: **el cliente nunca calcula dinero** y **cualquier operación se puede repetir sin
riesgo**.
