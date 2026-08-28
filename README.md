# Thread

*Understand. Reflect. Grow.*

Thread is an AI-assisted interpersonal reflection platform. It helps people — Weavers — privately journal relationship experiences, clarify what happened, explore possible communication patterns grounded in research, and recognize recurring themes over time.

Every interaction is a thread. Over time, those threads weave a pattern. Thread helps people step back and see the pattern with more clarity than memory alone can offer — without ever diagnosing, labeling anyone, or telling a Weaver what to think.

This repo is the frontend prototype: a static, no-backend build of the product experience, built to test interaction flow, tone, and visual language before any real AI or persistence layer exists.

## Design philosophy

- Reflection before interpretation
- Collaboration over authority
- The Weaver remains the expert
- Exploration over evaluation
- Transparency builds trust
- Growth over gamification

## What's here

- **Today** — the daily journal entry screen and the AI's first, humble pass at noticing themes
- **New Entry** — the actual entry-writing flow, with optional relationship tagging and manual concept tagging
- **Thread Confirmation** — the core trust mechanic: nothing Thread suggests is ever treated as fact until a Weaver explicitly confirms, edits, or dismisses it
- **Threads / Patterns** — a timeline of entries and the recurring patterns noticed across them
- **Tapestry** — an illustrated, big-picture view of how a Weaver's threads weave together over time
- **Learn** — a browsable, searchable library backed by a 103-concept Psychology Index (interpersonal communication, attachment, trauma, coercive control, neurodivergent communication, grief, and family systems research)
- **Support Resources** — a deliberately distinct, non-suggestive resource menu that sensitive-topic entries route to instead of an ordinary theme suggestion
- **Sanctuary** — a gentle, non-gamified view of reflection activity over time

## Tech

React + TypeScript + Vite + Tailwind CSS. No backend, no database, no real AI yet — the "AI" surfaces in this build are either static fixtures or a clearly-labeled temporary keyword matcher standing in for a future classification agent.

## Getting started

```bash
npm install
npm run dev
```

```bash
npm run build    # production build
npx tsc --noEmit # typecheck
```
