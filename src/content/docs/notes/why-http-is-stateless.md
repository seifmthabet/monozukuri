---
title: Why HTTP Is Stateless
description: A short note on what statelessness means in HTTP, why it is a protocol property, and where applications reintroduce continuity.
type: note
author: "MONOZUKURI Engineering"
publishedAt: "2026-12-19"
related:
  - knowledge-base/backend-engineering/http-request-lifecycle
  - sessions/01-the-request-path
---

## In one paragraph

HTTP does not require a server to remember previous requests. Each request is interpreted on its own terms, using the method, target, headers, and body it carries. Statelessness describes the protocol's expectations, not a ban on server memory.

![A request moves from the browser through network and gateway boundaries to a service, with each boundary able to fail independently.](../../../assets/request-path.webp)

## What it does not mean

A web application can still be stateful. It can store sessions in a database, cache user profiles, or keep a transaction open across several requests. The point is that continuity must be represented explicitly — for example by a cookie, a token, or a resource identifier — rather than assumed from "the same connection."

## Why it matters in practice

Because each request stands alone, any server instance can handle the next one if shared state is stored somewhere reliable. That simplifies scaling but creates new questions:

- Where does shared state live, and what happens when it is unavailable?
- How long does continuity last, and how is it expired or revoked?
- Which layer validates identity before the application trusts it?

Those questions are design decisions, not protocol details. Keeping the distinction clear prevents a common mistake: assuming that a load balancer, browser, or framework is magically preserving behavior that the protocol never promised.
