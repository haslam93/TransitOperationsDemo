---
title: Trapeze Transit Operations GitHub Copilot Demo
description: Short runbook for a full-stack transit operations demo with Copilot extension points
author: Microsoft
ms.date: 2026-06-16
ms.topic: tutorial
estimated_reading_time: 9
---

## Goal

Show a polished transit operations command center, then use GitHub Copilot to add a few meaningful capabilities in a limited time window.

The demo app includes:

* React front end for operations, workforce, fleet, and Copilot demo views
* Express back end with local API routes
* Local SQLite database seeded with transit operations data
* Custom Copilot agent, prompt files, and skill guidance
* Test coverage workflow for scheduling rules

## Launch

Run these commands from the repository root.

```powershell
npm install
npm run dev
```

Open <http://127.0.0.1:5173>.

Useful supporting commands:

```powershell
npm run db:reset
npm run test
npm run test:coverage
npm run build
```

VS Code also has tasks for install, launch, database reset, and coverage under **Terminal > Run Task**.

## Opening Talk Track

1. Open the app on the Operations tab.
2. Point out that the UI is a real operational surface, not a landing page: route pulse, open work, incident desk, and service reliability metrics.
3. Open the terminal and show the local API and database shape.

```powershell
npm run api:smoke
```

4. Open `server/db/database.mjs` and show that the dashboard is seeded from SQLite tables.

## Showcase 1: Skill Provides Transit Domain Context

Open `.github/skills/transit-operations-demo/SKILL.md` and point out that a skill is reusable domain guidance. Unlike a prompt file, it does not define one workflow. Unlike an agent, it does not own the whole conversation. It gives Copilot compact, load-on-demand context for transit operations decisions.

Ask Copilot Chat:

```text
Use the transit-operations-demo skill to review the Coverage Simulator idea. What operational fields and rules should the implementation consider for a late operator call-off?
```

Expected answer themes:

* Qualification match for 40ft, BRT, Artic, Electric, or supervisor work
* Rest period, hours today, projected overtime, and availability status
* Depot, block start time, route risk, and uncovered work impact
* SQLite-backed scenario records instead of front-end-only state

Then connect the skill to the implementation demo:

```text
Use the transit-operations-demo skill with .github/prompts/add-coverage-simulator.prompt.md and keep the implementation grounded in workforce coverage, dispatch risk, and SQLite records.
```

Demo value: this shows Copilot using a custom skill as domain memory before it edits code. It is a good moment for product teams because the skill captures product language and operating rules that can travel across prompts, agents, and CLI sessions.

## Showcase 2: Custom Agent Adds Workforce Coverage

Start with the Workforce tab and click **Run scenario** in Coverage Simulator. It currently returns the intentional placeholder from `/api/coverage-simulator`.

Use Copilot Chat in VS Code:

```text
@agent Transit Ops Architect
Use .github/prompts/add-coverage-simulator.prompt.md and implement the missing coverage simulator.
```

What Copilot should add:

* A real `/api/coverage-simulator` implementation
* SQLite table for scenario results or notes
* Ranked operator swaps using existing scheduling rules
* Updated UI result state
* Focused tests

Validation to run live:

```powershell
npm run test
npm run build
```

Demo value: this shows custom agents, prompt files, front-end changes, back-end changes, database work, and skill-driven domain context in one bounded flow.

## Showcase 3: Prompt File Adds Fleet Readiness History

Open the Fleet tab and click the wrench button on a vehicle. The panel is polished, but the vehicle history endpoint intentionally returns a placeholder.

Use Copilot Chat:

```text
/add-fleet-readiness
```

If the prompt is not registered in the picker, paste this instead:

```text
Use .github/prompts/add-fleet-readiness.prompt.md to implement vehicle maintenance history end to end.
```

What Copilot should add:

* Maintenance history schema and seed data
* `/api/fleet/:vehicleId/history` implementation
* Fleet panel detail view
* A smoke test or focused API test

Demo value: this shows Copilot navigating a full-stack feature while preserving existing UI patterns.

## Showcase 4: Test Coverage Improvement

Run coverage before making changes.

```powershell
npm run test:coverage
```

Then ask Copilot:

```text
Use .github/prompts/improve-test-coverage.prompt.md to improve scheduling rule coverage around rest periods, overtime, unavailable operators, and unqualified operators.
```

Expected outcome:

* More branch coverage in `server/schedulingRules.mjs`
* Deterministic tests that are easy to explain
* Short summary of which scheduling risks are now protected

Demo value: this shows Copilot as a quality partner, not only a code generator.

## Optional CLI Moment

This machine has GitHub CLI and Copilot CLI available. Use one quick terminal example if there is time.

```powershell
gh copilot suggest "sqlite query for uncovered transit work by depot"
```

For the newer Copilot CLI custom-agent path, run from the repository root:

```powershell
copilot -C . --agent "Transit Ops Architect" -i "Inspect the demo gaps and recommend the best live feature to implement first"
```

Use this only as a short aside. The main demo should stay inside VS Code so the audience sees prompt files, the custom agent, code edits, tests, and the running app together.

## Timing Plan

| Segment | Time | Notes |
|---------|------|-------|
| Launch and UI tour | 3 minutes | Operations, Workforce, Fleet |
| Skill context | 2 minutes | Show reusable domain guidance |
| Coverage simulator | 8 minutes | Best end-to-end feature |
| Test coverage | 4 minutes | Run before and after |
| Fleet history or CLI | 3 minutes | Use only if the room is engaged |

## Reset Between Runs

```powershell
npm run db:reset
npm run dev
```

If Copilot partially implements a feature during rehearsal, use source control to reset only your rehearsal changes. Do not reset the generated demo scaffold unless you want to start from the original baseline.