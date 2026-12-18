---
title: Valet-parking back end
tagline: Tickets, tariffs, multi-currency charges and cash-register shifts for valet services, where every retry is safe.
order: 2
role: Sole back-end developer. Domain model, API, tests and deployment kit.
status: Built on the Django API core; in development toward a first deployment.
diagram: valet
diagramCaption: A ticket moves through an explicit state machine. It can only become paid through the charge, which quotes the tariff, records the payment and changes the state in one conditional write.
metrics:
  - value: "727"
    label: tests passing
  - value: "49"
    label: state transitions tested
  - value: "~30k"
    label: lines of Python
  - value: "0"
    label: totals sent by the client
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
  - title: An explicit state machine with conditional writes
    choice: "A ticket follows one table of transitions (received, parked, paid, requested, delivered, plus cancelled and lost), and the tests cover all 49 pairs. Each move is a write conditioned on the state that was read, so two devices that move the same ticket at once cannot both win."
    tradeoff: The client cannot skip steps. A car cannot be paid before it is parked, and a paid ticket cannot be cancelled without reversing the payment first. The business had to agree to those rules up front instead of patching them later.
  - title: The server decides the money
    choice: The client never sends a total. The server quotes the tariff in USD (every started minute counts, with a free tolerance, a base period and fractions after it), freezes the price at payment, and accepts payment lines in several currencies. Each line copies the exchange rate in force, tips are kept apart and never become change.
    tradeoff: More logic on the server, and the charge depends on a fresh exchange rate. A carry-forward rule keeps the last real rate over weekends and holidays, so a charge never stops for lack of a rate.
  - title: Idempotency keys on every operation that moves money or state
    choice: "Charges carry a key per ticket, payments have a unique index per entity, and shifts carry an id made by the device. Repeating a request returns the original answer. If the server crashed between the payment and the state change, the retry finishes the job. If the move loses a race (a cancel arrived first), the payment is reversed."
    tradeoff: Clients must generate and keep their keys, and there are more paths to test. That price is worth paying on phones with unstable connections, where a retry is normal and not an exception.
  - title: Cash shifts that tolerate offline devices
    choice: "Partial unique indexes allow only one open shift per device and per cashier. A charge that arrives with an unknown shift id means the device worked offline: the server closes the old shift as abnormal and opens a flagged recovery shift. When a shift closes, the server computes the expected amount per method and currency from the payments; the cashier's count is recorded next to it, never trusted in its place."
    tradeoff: Abnormal closes need a human to review them, and the alerts module that will surface them is still to come. A difference between counted and expected is recorded and never blocks the close.
results:
  - 727 tests pass, with CI running the unit suite, a real MongoDB and a Docker build.
  - Partial unique indexes, idempotent charges and shift rules were exercised against a real MongoDB, not only the in-memory mock.
  - The Celery worker and beat ran for real with RabbitMQ (exchange-rate fetches, scheduled reports), on the host and in containers.
  - The reports engine was born in this product and then moved into the core, so every later product gets it for free.
  - "A code review of the branch found four important issues, all fixed with tests: a scheduled send that could go out twice, retries on every tick, missing checks on update and spreadsheet formula injection."
notVerified:
  - A full deployment on the production server (the Docker image still runs as root until then).
  - The alerts module that will read recovered shifts and abnormal closes.
---

## The problem

A valet service hands out a numbered pass, parks the car, charges when the customer comes back and returns the car.
On paper that is simple. In practice:

- Attendants work on phones and tablets with unreliable connections, so every request may arrive twice, late or not at all.
- Tariffs are set in USD, but customers pay in several currencies and methods, often mixed in one payment, and they
  leave tips.
- One company runs several businesses, each with its own staff, devices and cash registers, and managers must see only
  what belongs to them.
- At the end of a shift, the cash in the drawer must match what the system says, even when a device died mid-shift.

## Approach

The product was started from the Django API core, so login, tenancy, payments, exchange rates, files, notifications
and reports already existed. The work here was the domain itself: businesses and parking areas, operators, vehicle
types and tariffs, tickets with a state machine, devices that are activated with a one-time code, cash shifts and
working shifts, claims with photos, and frequent customers who are charged on account.

Two rules guided the design: **the client never computes money** and **every operation can be repeated safely**.
