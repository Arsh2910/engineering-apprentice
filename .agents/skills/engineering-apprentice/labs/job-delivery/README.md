# Job delivery lab

## Ticket

A report service processes queued jobs and records completed report deliveries. When a worker stops after delivery but before acknowledgment, a retry can record the same delivery again. Customers should see one delivery record per job even across retries. Preserve normal processing and explain the limits of the design.

## Run

From this directory, run `node --test test/baseline.test.mjs` and `node --test test/acceptance.test.mjs`. The second command is expected to fail on the starter code. No external services are needed.

Trace `processJob` and the store. First describe the failure window, propose a fix and a test, then implement with permission. Run both suites again. Discuss what would change with multiple processes or a real external delivery service. The store models an atomic local operation in memory and does not persist across process restarts.

The `evaluator` directory contains the seeded defect description and a reference implementation. Open it only after an attempt or an explicit request for the solution.
