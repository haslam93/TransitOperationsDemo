---
name: transit-operations-demo
description: Transit operations domain guidance for workforce, dispatch, fleet, and service reliability demos
---

# Transit Operations Demo Skill

## Overview

Use this skill when adding features to the Trapeze transit operations demo app. The demo should feel like a real operations console for dispatchers, workforce planners, road supervisors, and fleet coordinators.

## Prerequisites

* Node.js 22 or later
* npm
* GitHub Copilot in VS Code or GitHub Copilot CLI

## Quick Start

1. Run `npm install`.
2. Run `npm run dev`.
3. Open <http://127.0.0.1:5173>.
4. Use the prompt files in `.github/prompts` for short live coding moments.

## Parameters Reference

| Parameter | Guidance |
|-----------|----------|
| Workforce coverage | Prioritize qualification match, rest period, overtime risk, depot proximity, and block start time |
| Dispatch risk | Surface open work, at-risk blocks, delay minutes, missed trips, and incident severity |
| Fleet readiness | Track vehicle status, maintenance due date, road calls, charge state, defects, and pull-out assignment |
| Database work | Prefer SQLite tables and queries over hard-coded UI state when the feature represents operational records |

## Script Reference

```powershell
npm run dev
npm run db:reset
npm run test:coverage
```

```bash
npm run dev
npm run db:reset
npm run test:coverage
```

## Demo Extension Points

* Implement the coverage simulator for late call-off scenarios.
* Implement fleet maintenance history for selected vehicles.
* Improve scheduling rule coverage and explain the test gaps.

## Troubleshooting

* If the front end cannot load data, confirm the API is listening on `http://127.0.0.1:3333`.
* If the database looks stale, run `npm run db:reset`.
* If Copilot CLI cannot find the custom agent, run it from the repository root with `copilot -C .`.

> Brought to you by local-demo/trapeze-transit-operations