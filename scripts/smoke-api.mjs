const baseUrl = process.env.TRANSIT_API_URL || "http://127.0.0.1:3333";

async function readJson(path) {
  const response = await fetch(`${baseUrl}${path}`);
  if (!response.ok) {
    throw new Error(`${path} returned ${response.status}`);
  }
  return response.json();
}

const health = await readJson("/api/health");
const overview = await readJson("/api/overview");

console.log(`API status: ${health.status}`);
console.log(`Open work: ${overview.metrics.openWork}`);
console.log(`Fleet ready: ${overview.metrics.fleetReadyPct}%`);