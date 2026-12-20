---
title: Backend Engineering
description: Articles about request lifecycles, retry safety, caching layers, and the boundaries where backend systems fail or add latency.
type: page
sidebar:
  hidden: true
---

Backend engineering articles focus on what happens between an intent and a response: the protocol steps, the state a service keeps, and the evidence available when something goes wrong.

## Articles

- [The HTTP Request Lifecycle](/knowledge-base/backend-engineering/http-request-lifecycle/) — trace one request from name resolution through delivery and application handling.
- [Idempotency and Safe Retries](/knowledge-base/backend-engineering/idempotency-and-safe-retries/) — distinguish duplicate delivery from application side effects and design retry contracts.
- [Caching Layers and Invalidation](/knowledge-base/backend-engineering/caching-layers-and-invalidation/) — follow a cache hit and a cache miss, and see where entries become stale.

## Practice

- [Inspect a Request with curl](/exercises/curl-request-inspection/) pairs with the request lifecycle article.
- [Session 01 — The Request Path](/sessions/01-the-request-path/) connects these ideas in a guided session.

Return to the [Knowledge Base](/knowledge-base/) for other disciplines.
