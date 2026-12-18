---
title: Sistema de trading determinista multi-nodo
tagline: Nodos de trading independientes que guardan su propia verdad sin red, la sincronizan de forma idempotente con un MongoDB central y ejecutan el mismo código en backtest y en vivo.
order: 3
role: Único desarrollador. Charter, arquitectura, código, herramientas de investigación y runbook de operación.
status: En modo paper y contra la testnet del exchange. Aún no opera con capital real.
diagram: trading
diagramCaption: Cada nodo es un contenedor con su propia base SQLite. Los cambios de negocio y su copia en el outbox se escriben en una sola transacción y se envían al MongoDB central cuando la red lo permite. El backtester ejecuta el mismo código de estrategia con un adaptador simulado.
metrics:
  - value: "150+"
    label: decisiones registradas con fecha
  - value: "~180"
    label: tests, más ruff, mypy y reglas
  - value: "2"
    label: arquitecturas de CPU (amd64, arm64)
  - value: "0"
    label: llamadas de red para conocer el estado de un nodo
stack:
  - Python 3.14
  - SQLite (WAL)
  - MongoDB (pymongo)
  - httpx
  - Docker multi-arch
  - uv
  - ruff
  - mypy
  - pytest
decisions:
  - title: Primero, el determinismo
    choice: "Las señales se calculan solo al cierre de vela, y todo el sistema lee la hora a través de una única función. El backtester por eventos sustituye ese reloj y el adaptador del exchange, y ejecuta exactamente el mismo código de estrategia, siempre con comisiones y deslizamiento."
    tradeoff: No hay reacción dentro de una vela, así que solo caben estrategias de velas de un minuto o más lentas. A cambio, lo que se probó es lo que corre en vivo, y cualquier decisión pasada se puede reproducir.
  - title: Un nodo = un par, una estrategia, un presupuesto
    choice: Cada nodo corre en su propio contenedor, con su propia API key y un libro virtual que aísla su presupuesto. Las imágenes llevan etiqueta por versión (nunca <code>latest</code>), y el archivo compose se genera desde la configuración de los nodos para que no puedan contradecirse.
    tradeoff: Más procesos, keys y contenedores que gestionar. Por eso existen la CLI y el compose generado, y por eso una auditoría horaria comprueba que el saldo real de la cuenta cubre los libros de todos sus nodos.
  - title: Un outbox transaccional hacia un MongoDB central
    choice: "Una base SQLite local en modo WAL es la fuente de verdad de cada nodo. Cada cambio de negocio y su copia en el outbox se escriben en la misma transacción. Tras cada despertar, el nodo envía hasta 500 filas con un <code>insert_many</code> sin orden: un error de clave duplicada significa que la fila ya estaba enviada, y los documentos de estado actual se reemplazan con upsert."
    tradeoff: La vista central es eventualmente consistente, y las filas enviadas deben podarse a los 30 días para que SQLite no crezca. A cambio, un nodo sigue operando durante una caída de la red o de la base de datos y nunca pierde un registro. El trading nunca espera al envío.
  - title: Parar de forma segura antes que seguir
    choice: "Los fallos externos esperados devuelven una tupla <code>(code, data, reason)</code> y se reintentan. Un bug o un estado dudoso lanza una excepción y detiene el nodo de forma segura. Tras un reinicio, el nodo se concilia con el exchange antes de volver a operar. Las keys no tienen permiso de retiro y llevan lista blanca de IP."
    tradeoff: Más paradas que el dueño debe revisar y reanudar a mano. Es aceptable cuando la alternativa es operar sobre un estado en el que nadie confía.
results:
  - Una suite de unos 180 tests que además ejecuta ruff, mypy y las reglas del proyecto (reloj único, docstrings con unidades, ningún secreto en los archivos de configuración).
  - Más de 150 decisiones registradas, cada una con su motivo y su fecha, y un runbook de operación para manejar el sistema sin ningún asistente.
  - Imágenes Docker multi-arquitectura (amd64 y arm64) construidas solo con wheels verificadas por hash, que corren con un usuario sin privilegios y un <code>.dockerignore</code> de lista blanca vigilado por un test.
  - "Un banco de pruebas: barridos de parámetros en procesos paralelos, validación walk-forward rodante (18 meses de entrenamiento, 6 de prueba) frente a comprar y mantener, y confirmación en mercados que no se usaron para diseñar la estrategia."
  - Un cliente de exchange delgado y propio (funciones puras para firmar, redondear y parsear) en lugar de una librería grande de terceros, para que se pueda auditar.
notVerified:
  - Trading en vivo con capital real (por ahora, solo modo paper y la testnet del exchange).
  - Operación prolongada en varias máquinas de redes distintas.
---

## El problema

El objetivo era un sistema de trading algorítmico en el que una sola persona pueda confiar y que pueda auditar,
corriendo en máquinas modestas en lugares distintos: portátiles, servidores pequeños y, más adelante, placas de un solo
chip. Esas máquinas pueden perder la luz o la conexión en cualquier momento.

Eso descartaba la forma habitual de un proceso central con una base de datos en la red. Un nodo debe conocer sus propias
posiciones y órdenes sin ninguna red, recuperarse solo tras un corte de luz y no operar nunca sobre un estado del que no
esté seguro. El dueño también necesitaba una vista central de todos los nodos para vigilar, auditar e investigar.

## Enfoque

El diseño se escribió antes que el código: un charter del proyecto, seis documentos de diseño y un registro de
decisiones, cada opción discutida con sus pros y contras. Las reglas que una máquina puede comprobar se hacen cumplir con
tests que leen el código fuente.

La investigación de estrategias usa el mismo motor. Las velas históricas se descargan con checksum, un backtest las
reproduce a través del código real del nodo, y un barrido prueba una rejilla de parámetros con validación walk-forward,
para que un periodo afortunado no pase por una ventaja real. Los parámetros y resultados exactos no se publican aquí.
