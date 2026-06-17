import express from "express";
import {
  getFleetView,
  getIncidents,
  getOverview,
  getReplacementRecommendations,
  getWorkforceView
} from "./db/database.mjs";

const app = express();
const port = Number(process.env.PORT || 3333);

app.use(express.json());
app.use((request, response, next) => {
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  if (request.method === "OPTIONS") {
    response.sendStatus(204);
    return;
  }
  next();
});

app.get("/api/health", (request, response) => {
  response.json({ status: "ready", service: "transit-operations-api" });
});

app.get("/api/overview", (request, response) => {
  response.json(getOverview());
});

app.get("/api/workforce", (request, response) => {
  response.json(getWorkforceView());
});

app.get("/api/fleet", (request, response) => {
  response.json(getFleetView());
});

app.get("/api/incidents", (request, response) => {
  response.json(getIncidents());
});

app.get("/api/replacements/:tripId", (request, response) => {
  const result = getReplacementRecommendations(Number(request.params.tripId));
  if (!result.trip) {
    response.status(404).json({ message: "Trip not found" });
    return;
  }
  response.json(result);
});

app.post("/api/coverage-simulator", (request, response) => {
  response.status(501).json({
    code: "DEMO_GAP_COVERAGE_SIMULATOR",
    message: "Coverage simulator is intentionally not implemented for the live Copilot demo.",
    received: request.body,
    desiredOutcome:
      "Return ranked operator swaps, uncovered work impact, overtime risk, and database-backed scenario notes."
  });
});

app.get("/api/fleet/:vehicleId/history", (request, response) => {
  response.status(501).json({
    code: "DEMO_GAP_FLEET_HISTORY",
    message: "Fleet maintenance history is intentionally not implemented for the live Copilot demo.",
    vehicleId: Number(request.params.vehicleId),
    desiredOutcome:
      "Return recent defects, maintenance events, road calls, and readiness trend for the selected vehicle."
  });
});

app.use((error, request, response, next) => {
  console.error(error);
  response.status(500).json({ message: "Unexpected transit operations API error" });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Transit operations API listening on http://127.0.0.1:${port}`);
});