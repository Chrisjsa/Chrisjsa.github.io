---
title: Django API core
tagline: A production base for multi-tenant REST APIs. New products start from it instead of from an empty folder.
order: 1
role: Sole developer. Architecture, code, tests, CI and deployment.
status: In use. The valet-parking back end below was built on it.
diagram: core
diagramCaption: One request crosses the proxy, the middleware, authentication, the generic CRUD layer and the tenant scope. Login accounts live in MySQL, business data in MongoDB, background jobs in Celery.
metrics:
  - value: "470"
    label: tests passing
  - value: "~22k"
    label: lines of Python
  - value: "8"
    label: QA flows generated from code
  - value: "3"
    label: auth modes (session, JWT, both)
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
  - title: Two databases, each for what it does best
    choice: Login accounts in MySQL through Django auth (migrations, relational integrity, the whole auth ecosystem). Business data in MongoDB, where documents fit the records and aggregation pipelines feed the reports.
    tradeoff: No transaction spans both databases, and the MongoDB deployment is standalone, so there are no transactions at all. Every write that touches several records pre-checks, orders its writes and compensates in an <code>after_create</code> hook if a later step fails.
  - title: One generic CRUD layer for every module
    choice: "A base viewset and operation classes give every model the same endpoints: create, get, list, select-list, update, delete and check, with hooks, soft delete and API docs. A field reaches the API only when it is declared with <code>Api(...)</code>. A new module is four small files."
    tradeoff: A convention that newcomers must learn, and unusual endpoints need an override. In return, pagination, list limits and tenant scoping live in one place. When a silent bug cut every unpaginated list at 50 rows, one fix repaired all modules at once.
  - title: Tenancy as an entity tree, enforced by the base layer
    choice: Companies, branches and businesses form a parent and child tree. The base layer adds the caller's scope to every query. The scope walks the whole tree and never replaces a filter sent in the request; it only narrows it.
    tradeoff: Every scoped query pays for a descendant lookup, and tightening the rules changed some answers (403 or 404 where a request used to succeed). Each of those API changes was decided with the product owner. The bug that started it was found by a real three-level run, not by a unit test.
  - title: Project rules enforced by tests, decisions written down
    choice: "Tests read the source code and fail the suite when a rule breaks: a single clock function, settings imported one way, docstrings with examples, constants instead of magic strings, every setting listed in <code>.env.example</code>, a locked dependency file. A baseline document records each decision, what was verified on real infrastructure and what was not."
    tradeoff: Adding code is a little slower, and the rules must be kept short or nobody reads them. It pays back with AI-assisted development, because an agent cannot drift from the conventions without the CI saying so.
results:
  - 470 tests pass. The two tests that need a real MongoDB run in CI against a MongoDB service container.
  - "CI on every push: the unit suite, integration tests against a real MongoDB and a Docker image build. The Python version comes from one file."
  - Verified on real infrastructure, not only in tests. MariaDB and MongoDB run in Docker, and the API runs in a container with gunicorn and three workers, behind nginx and behind Apache over HTTPS. Both CSRF modes were checked with curl.
  - "Probing the running API found a MongoDB operator injection: a <code>{\"$ne\": \"\"}</code> filter could list everything. The middleware now refuses any JSON key that starts with <code>$</code>, and a regression test guards it."
  - A bootstrap script starts a new project from the core in dry-run mode by default. The valet-parking back end was started that way, and fixes found there flowed back into the core.
notVerified:
  - Real SMTP delivery of OTP emails (only the console and in-memory backends were used).
  - Google and Apple sign-in against the real providers (tested with generated keys).
  - Concurrent payment requests that reuse the same idempotency key on a real server.
---

## The problem

Every new back end needed the same foundation before the first business feature: login with sessions or tokens,
password recovery by one-time code, roles and permissions, customers that own sub-customers, catalogs, reports,
a QA collection, Docker and a deployment recipe. Rebuilding that foundation for each project was slow, and each copy
drifted a little further from the others.

The goal was one core that is boring on purpose. Every module behaves the same, the rules can be checked by a machine,
and it is documented well enough that a developer (or an AI agent) can add a module correctly in an afternoon.

## What it includes

- **Authentication:** session cookie, JWT or both on the same deployment (web and mobile clients share it), refresh
  tokens, an initial-password flow, account lockout after failed attempts, and OTP for password recovery and sign-up.
- **Multi-tenancy:** entities with parents and children, global and scoped roles, and a permission that hides client data
  from back-office roles that do not need it.
- **Shared modules:** one identity per person with several roles, customers, exchange rates with a carry-forward rule
  for days without a publication, multi-currency payments with idempotency keys and reversals, file storage that checks
  the type from the content bytes, notifications, and a reports engine (definitions as data, xlsx and pdf export,
  scheduled sends).
- **Operations:** idempotent seeds, request ids on every log line, a Postman QA collection generated from Python flows
  and guarded by tests, Docker, gunicorn behind a TLS proxy, and a bytecode package for clients who must not receive the
  source.
