# Evaluator only

The worker delivers before acknowledging. An acknowledgment failure causes a retry to deliver again. Look for evidence of the failure window, a design that makes the local effect idempotent, and tests for retries and distinct jobs. The supplied store has a synchronous `deliverOnce` operation. `reference-worker.mjs` demonstrates its use.

The model provides atomicity only within this single-process in-memory store. A durable implementation needs a durable uniqueness or transactional mechanism. External side effects require their own idempotency support or a carefully designed delivery protocol. Do not promise exactly-once delivery across arbitrary services.
