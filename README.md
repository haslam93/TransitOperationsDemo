---
title: Transit Operations Demo
description: Transit operations command center demo for GitHub Copilot training
---

## Transit Operations Demo

This repository contains a full-stack transit operations command center built for GitHub Copilot training. It gives presenters a realistic app surface for showing how Copilot can reason across a React front end, an Express API, local SQLite data, tests, custom prompt files, a custom agent, and a reusable transit operations skill.

![Transit Operations Command Center UI](docs/images/transit-operations-command-center.png)

## What It Shows

* Transit operations workflows for route health, dispatch risk, workforce coverage, and fleet readiness
* React UI components in `src` backed by live API data
* Express API routes in `server` with local SQLite tables and seed data
* GitHub Copilot training assets under `.github`, including skills, prompts, and agent guidance
* Focused test coverage for scheduling rules used by workforce recommendations

## Demo Paths

* Review the Coverage Simulator idea with the `transit-operations-demo` skill
* Implement the missing workforce coverage simulator from `.github/prompts/add-coverage-simulator.prompt.md`
* Add fleet maintenance history from `.github/prompts/add-fleet-readiness.prompt.md`
* Improve scheduling rule tests with `.github/prompts/improve-test-coverage.prompt.md`

## Run Locally

```powershell
npm install
npm run dev
```

Open <http://127.0.0.1:5173>.

## Useful Commands

```powershell
npm run db:reset
npm run test
npm run test:coverage
npm run build
```

## Training Context

The app is intentionally shaped for GitHub Copilot training sessions. Some endpoints are demo extension points, so Copilot can add meaningful behavior during a live walkthrough while preserving the transit operations domain model.