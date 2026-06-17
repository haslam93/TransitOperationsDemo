---
title: Transit Operations Copilot Instructions
description: Repository guidance for the Trapeze transit operations demo app
---

## Transit Operations Demo Conventions

Use these conventions when working in this repository.

* Keep the product surface focused on transit operations: workforce coverage, dispatch risk, fleet readiness, service reliability, and local database workflows.
* Preserve the full-stack demo shape: React front end in `src`, Express API in `server`, and SQLite data access in `server/db`.
* Use the Clawpilot CSS variables already defined in `src/styles.css` for UI colors.
* Add tests near the behavior being changed, with scheduling rule tests in `tests/schedulingRules.test.mjs` unless a new test file is clearer.
* Prefer database-backed API changes over static front-end-only mocks when a feature needs operational records.
* Treat the intentionally missing coverage simulator and fleet history endpoints as demo extension points.