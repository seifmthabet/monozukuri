---
title: "Article title"
description: "State the engineering idea this article helps the reader understand."
type: knowledge-base
author: "Your Name"
contributors: []
publishedAt: "YYYY-MM-DD"
updatedAt: "YYYY-MM-DD"
difficulty: beginner
# featured: true # Optional. Shows the article in the homepage Featured content section.
related: []
---

## Problem

What concrete engineering problem does this concept address? Start with the situation a reader would recognize, not a dictionary definition.

## Motivation

Why does this mechanism or idea exist? What breaks, becomes unclear, or becomes expensive without it?

## Theory

Give the mental model. Define the important terms, state the assumptions, and explain the idea in plain language before introducing notation or implementation details.

Optional definition list for key terms:

Term
: A short, precise definition the reader can reuse later.

:::note[Optional title]
Use a Starlight aside for an important note, caution, or warning. Keep it brief and reserve it for something the reader could easily miss.
:::

## Mechanics

How does it work internally? Walk through the moving parts in order and show the boundaries where failure, latency, or responsibility changes hands.

Optional: render a diagram from a `mermaid` fence with `title`, `caption`, and `description` metadata. See the [Authoring guide](/contributing/authoring-guide/) for the fence syntax. A comparison table with a header row is another compact way to show differences between paths.

## Implementation

Show a small, realistic application. Keep it focused on the idea rather than production boilerplate, and explain why the example is shaped this way.

```ts title="path/to/example.ts" showLineNumbers
// Replace with a focused example. Add `wrap` to the fence when wrapping long lines reads better than horizontal scrolling.
```

## Engineering judgment

What are the trade-offs, alternatives, and limits? When would you choose a different approach? What should a reader watch for in real systems?

<!-- Optional: link related content with `related` frontmatter above and inline links in the prose. Do not copy the explanation from another document. For Mermaid diagrams, captions, definition lists, Alerts, and educational components, see /contributing/authoring-guide/. -->
