---
title: Deterministic multi-node trading system
tagline: Independent trading nodes that keep their own truth offline, sync it idempotently to a central MongoDB and run the same code in backtests and live.
order: 3
role: Sole developer. Charter, architecture, code, research tooling and operations runbook.
status: Running in paper mode and against the exchange testnet. Not trading real capital yet.
diagram: trading
diagramCaption: Each node is one container with its own SQLite database. Business changes and their outbox copy are written in one transaction, then synced to the central MongoDB when the network allows. The backtester runs the same strategy code with a simulated adapter.
metrics:
  - value: "150+"
    label: dated decision records
  - value: "~180"
    label: tests, plus ruff, mypy and rule checks
  - value: "2"
    label: CPU architectures (amd64, arm64)
  - value: "0"
    label: network calls needed to know a node's state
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
  - title: Determinism first
    choice: "Signals are computed only at candle close, and the whole system reads the time through one function. The event-driven backtester swaps that clock and the exchange adapter, then runs exactly the same strategy code, with fees and slippage always on."
    tradeoff: No reaction inside a candle, so only strategies on one-minute candles or slower fit. In exchange, what was tested is what runs live, and any past decision can be replayed.
  - title: One node = one pair, one strategy, one budget
    choice: Each node runs in its own container with its own API key and a virtual ledger that isolates its budget. Images are tagged per version (never <code>latest</code>), and the compose file is generated from the node configuration so the two cannot disagree.
    tradeoff: More processes, keys and containers to manage. That is why the CLI and the generated compose file exist, and why an hourly audit checks that the real account balance covers the ledgers of all its nodes.
  - title: A transactional outbox to a central MongoDB
    choice: "A local SQLite database in WAL mode is each node's source of truth. Every business change and its outbox copy are written in the same transaction. After each wake-up, the node sends up to 500 rows with an unordered <code>insert_many</code>: a duplicate-key error means the row was already sent, and current-state documents are upserted."
    tradeoff: The central view is eventually consistent, and sent rows must be pruned after 30 days to keep SQLite small. In return, a node keeps trading through a network or database outage and never loses a record. Trading never waits for the sync.
  - title: Fail safe instead of carrying on
    choice: "Expected external failures return a <code>(code, data, reason)</code> tuple and are retried. A bug or a doubtful state raises and stops the node safely. After a restart the node reconciles with the exchange before it trades again. Keys have no withdrawal permission and an IP allow-list."
    tradeoff: More halts that the owner must review and resume by hand. That is acceptable when the alternative is trading on a state nobody trusts.
results:
  - A suite of about 180 tests that also runs ruff, mypy and the project rules (single clock, docstrings with units, no secrets in configuration files).
  - Over 150 decision records, each with its reason and date, plus an operations runbook for running the system without any assistant.
  - Multi-architecture Docker images (amd64 and arm64) built only from hash-verified wheels, running as a non-root user, with an allow-list <code>.dockerignore</code> guarded by a test.
  - "A research bench: parameter sweeps in parallel processes, rolling walk-forward validation (18 months to train, 6 to test) against buy-and-hold, and confirmation on markets that were not used to design the strategy."
  - A thin exchange client written in-house (pure functions for signing, rounding and parsing) instead of a large third-party library, to keep it auditable.
notVerified:
  - Live trading with real capital (only paper mode and the exchange testnet so far).
  - Long-running operation across several machines in different networks.
---

## The problem

The goal was an algorithmic trading system that a single person can trust and audit, running on modest machines in
different places: laptops, small servers and, later, single-board computers. Those machines can lose power or
connectivity at any time.

That ruled out the usual shape of one central process with a database on the network. A node must know its own
positions and orders with no network at all, recover by itself after a power cut, and never trade on a state it is not
sure about. The owner also needed a central view of every node for monitoring, auditing and research.

## Approach

The design was written before the code: a project charter, six design documents and a decision log, each option
discussed with its trade-offs. Rules that can be checked by a machine are enforced by tests that read the source.

Strategy research uses the same engine. Historical candles are downloaded with checksums, a backtest replays them
through the real node code, and a sweep tests a grid of parameters with walk-forward validation, so that one lucky
period cannot pass as an edge. Exact parameters and results are not published here.
