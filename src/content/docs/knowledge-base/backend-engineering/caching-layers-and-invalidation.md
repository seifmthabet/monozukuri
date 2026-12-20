---
title: Caching Layers and Invalidation
description: Follow a cache lookup from browser to database, compare what each layer knows, and see where invalidation turns a performance win into a correctness problem.
type: knowledge-base
author: "MONOZUKURI Engineering"
publishedAt: "2026-12-19"
updatedAt: "2026-12-20"
difficulty: intermediate
featured: true
related:
  - knowledge-base/backend-engineering/http-request-lifecycle
  - knowledge-base/backend-engineering/idempotency-and-safe-retries
  - notes/why-http-is-stateless
---

## Problem

A cached response makes a system feel faster until someone updates data and the old value keeps appearing. Caching is not one component: a browser cache, a CDN, a reverse proxy, an application cache, and a database buffer all hold copies with different lifetimes and different knowledge of what changed.

## Why layers exist

Each cache layer exists to answer the same question closer to the requester: "Can I avoid doing the work again?" Moving the answer closer to the browser reduces latency and origin load, but also moves the copy farther from the write that invalidates it.

## How a lookup moves through the layers

```mermaid title="Cache lookup path" caption="Figure 1. A read request checks each cache layer in order before reaching the database." description="A left-to-right flowchart showing Browser to CDN edge to Reverse proxy to Application cache to Database. A miss advances to the next layer; a hit returns the cached response."
flowchart LR
  B[Browser] --> C[CDN edge] --> P[Reverse proxy] --> A[Application cache] --> D[(Database)]
```

The browser usually holds the freshest enforcement point that the server never sees. The CDN can share a response across users. The application cache can reuse computed objects, and the database keeps its own buffer pool. A hit at any layer avoids work in every layer behind it.

## What a hit and a miss look like

```mermaid title="Cache hit and miss exchange" caption="Figure 2. A fresh CDN entry returns immediately; a miss forwards the request and stores the response for the next reader." description="A sequence diagram with Browser, CDN, App, and Database participants. The browser asks the CDN for the catalog. A fresh entry returns a 200 HIT. On a miss the CDN forwards to the app, which reads the database and returns a 200 response with Cache-Control headers."
sequenceDiagram
  participant B as Browser
  participant C as CDN
  participant A as App
  participant D as Database
  B->>C: GET /catalog
  C-->>B: 200 HIT (Age: 30)
  C->>A: forward on miss
  A->>D: read catalog
  D-->>A: rows
  A-->>C: 200 + Cache-Control
  C-->>B: 200 MISS
```

## Entry lifecycle

A stored entry is not simply valid or invalid. It moves between states as time passes and revalidation succeeds or fails:

```mermaid title="Cache entry states" description="A state diagram: a new entry starts Fresh, becomes Stale when max-age elapses, returns to Fresh after a successful revalidation, or is removed on a 404 or eviction." caption="Figure 3. Freshness is a timer, not a promise that the underlying data has not changed."
stateDiagram-v2
  [*] --> Fresh
  Fresh --> Stale: max-age elapsed
  Stale --> Fresh: revalidated 200
  Stale --> [*]: 404 or evicted
```

## Key terms

Freshness lifetime
: How long a stored response may be reused without asking the origin again, usually derived from `Cache-Control: max-age` or `Expires`.

Revalidation
: Asking the origin whether a stale copy is still usable, often with `If-None-Match` or `If-Modified-Since`. A `304 Not Modified` refreshes the stored copy without transferring the full body.

Stale-while-revalidate
: Serving a stale copy for a bounded window while fetching a new one in the background. It improves latency at the cost of briefly serving older data.

## Comparing layers

| Layer | Scope | Typical invalidation signal | What it cannot see |
| --- | --- | --- | --- |
| Browser cache | One user's device | `Cache-Control`, expiry, hard reload | A write performed by another user |
| CDN edge | Many users in a region | TTL, purge API, surrogate keys | Application transactions until purged |
| Reverse proxy | Shared upstream traffic | TTL, cache key rules, purges | Per-user state unless keyed carefully |
| Application cache | One service or cluster | Explicit delete, versioned keys, TTL | Writes made directly to the database |
| Database buffer pool | Storage engine pages | Engine-managed replacement | Whether an HTTP response is still valid |

:::caution[Invalidation is a contract]
A TTL is a correctness budget, not an invalidation strategy. If stale data is unacceptable for a read, either keep that read out of shared caches or version the key and expire old versions deliberately.
:::

:::note[Pick the cache key deliberately]
The cache key is where correctness starts. Include every input that changes the response — locale, tenant, authorization scope, and representation — or leave the response uncached for that case.
:::

## Engineering judgment

Start by writing down which stale result is acceptable and for how long. A product catalog can often tolerate minutes of staleness; an account balance usually cannot. Choose the layer closest to the reader only after that budget is explicit, and make invalidation a deliberate path rather than hoping the TTL expires first. When a cached read looks wrong, check which layer answered and what key it used before changing the TTL.
