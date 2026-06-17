import { DatabaseSync } from "node:sqlite";
import { mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { rankReplacementOperators } from "../schedulingRules.mjs";

const dbDirectory = dirname(fileURLToPath(import.meta.url));
const dbPath = join(dbDirectory, "transitops.sqlite");
let database;

const operators = [
  {
    name: "Amara Singh",
    depot: "North",
    qualifications: ["40ft", "BRT", "Training"],
    status: "Available",
    hoursToday: 5.5,
    shiftStart: "05:00",
    shiftEnd: "13:00",
    overtimeRisk: 0.18
  },
  {
    name: "Luis Moreno",
    depot: "Central",
    qualifications: ["40ft", "Artic"],
    status: "Available",
    hoursToday: 7.25,
    shiftStart: "06:30",
    shiftEnd: "14:30",
    overtimeRisk: 0.42
  },
  {
    name: "Priya Nair",
    depot: "East",
    qualifications: ["BRT", "Artic", "Supervisor"],
    status: "On Break",
    hoursToday: 6.75,
    shiftStart: "04:45",
    shiftEnd: "12:45",
    overtimeRisk: 0.36
  },
  {
    name: "Marcus Chen",
    depot: "North",
    qualifications: ["40ft", "BRT", "Artic"],
    status: "Available",
    hoursToday: 3.5,
    shiftStart: "10:30",
    shiftEnd: "18:30",
    overtimeRisk: 0.08
  },
  {
    name: "Elena Becker",
    depot: "South",
    qualifications: ["40ft", "Electric"],
    status: "Standby",
    hoursToday: 4.25,
    shiftStart: "08:00",
    shiftEnd: "16:00",
    overtimeRisk: 0.22
  },
  {
    name: "Noah Williams",
    depot: "Central",
    qualifications: ["BRT", "Artic", "Electric"],
    status: "Available",
    hoursToday: 8,
    shiftStart: "03:45",
    shiftEnd: "11:45",
    overtimeRisk: 0.71
  }
];

const vehicles = [
  {
    busNumber: "4107",
    type: "40ft Diesel",
    depot: "North",
    batteryPct: null,
    odometer: 318420,
    maintenanceDue: "2026-06-20",
    status: "Ready",
    assignedRoute: "Route 12"
  },
  {
    busNumber: "E214",
    type: "Electric 40ft",
    depot: "South",
    batteryPct: 82,
    odometer: 92440,
    maintenanceDue: "2026-06-18",
    status: "Ready",
    assignedRoute: "Route 9"
  },
  {
    busNumber: "7303",
    type: "Artic",
    depot: "Central",
    batteryPct: null,
    odometer: 441220,
    maintenanceDue: "2026-06-16",
    status: "Watch",
    assignedRoute: "Route 4"
  },
  {
    busNumber: "E198",
    type: "Electric BRT",
    depot: "East",
    batteryPct: 43,
    odometer: 114008,
    maintenanceDue: "2026-06-17",
    status: "Charge Hold",
    assignedRoute: "BRT Red"
  },
  {
    busNumber: "5216",
    type: "40ft Diesel",
    depot: "North",
    batteryPct: null,
    odometer: 289005,
    maintenanceDue: "2026-06-25",
    status: "Ready",
    assignedRoute: "Route 18"
  }
];

const trips = [
  {
    route: "Route 12",
    block: "12-041",
    startTime: "14:18",
    endTime: "18:22",
    operatorId: null,
    vehicleId: 1,
    requiredQualification: "40ft",
    status: "Open",
    delayMinutes: 0,
    risk: "High"
  },
  {
    route: "BRT Red",
    block: "BR-207",
    startTime: "15:02",
    endTime: "19:38",
    operatorId: null,
    vehicleId: 4,
    requiredQualification: "BRT",
    status: "At Risk",
    delayMinutes: 7,
    risk: "High"
  },
  {
    route: "Route 4",
    block: "04-118",
    startTime: "13:40",
    endTime: "17:12",
    operatorId: 2,
    vehicleId: 3,
    requiredQualification: "Artic",
    status: "Covered",
    delayMinutes: 4,
    risk: "Medium"
  },
  {
    route: "Route 9",
    block: "09-063",
    startTime: "16:05",
    endTime: "20:44",
    operatorId: 5,
    vehicleId: 2,
    requiredQualification: "Electric",
    status: "Covered",
    delayMinutes: 0,
    risk: "Low"
  },
  {
    route: "Route 18",
    block: "18-092",
    startTime: "14:55",
    endTime: "19:10",
    operatorId: 4,
    vehicleId: 5,
    requiredQualification: "40ft",
    status: "Covered",
    delayMinutes: 2,
    risk: "Low"
  }
];

const incidents = [
  {
    severity: "High",
    title: "Operator call-off near relief window",
    route: "Route 12",
    timestamp: "2026-06-16T13:44:00",
    status: "Dispatching",
    impact: "One open block with transfer risk downtown"
  },
  {
    severity: "Medium",
    title: "BRT Red charge hold needs vehicle swap",
    route: "BRT Red",
    timestamp: "2026-06-16T13:51:00",
    status: "Monitoring",
    impact: "Peak pull-out protected for 28 minutes"
  },
  {
    severity: "Low",
    title: "Road supervisor requested detour audit",
    route: "Route 4",
    timestamp: "2026-06-16T13:57:00",
    status: "Queued",
    impact: "No missed trips expected"
  }
];

const routeKpis = [
  { route: "Route 12", onTimePct: 89, missedTrips: 1, openWork: 1, passengerLoad: 91, headwayAdherence: 86 },
  { route: "BRT Red", onTimePct: 84, missedTrips: 0, openWork: 1, passengerLoad: 96, headwayAdherence: 81 },
  { route: "Route 4", onTimePct: 92, missedTrips: 0, openWork: 0, passengerLoad: 78, headwayAdherence: 90 },
  { route: "Route 9", onTimePct: 95, missedTrips: 0, openWork: 0, passengerLoad: 72, headwayAdherence: 94 },
  { route: "Route 18", onTimePct: 93, missedTrips: 0, openWork: 0, passengerLoad: 66, headwayAdherence: 92 }
];

function getDatabase() {
  if (!database) {
    mkdirSync(dbDirectory, { recursive: true });
    database = new DatabaseSync(dbPath);
    database.exec("PRAGMA foreign_keys = ON");
    initializeSchema(database);
    seedIfEmpty(database);
  }
  return database;
}

function initializeSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS operators (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      depot TEXT NOT NULL,
      qualifications TEXT NOT NULL,
      status TEXT NOT NULL,
      hours_today REAL NOT NULL,
      shift_start TEXT NOT NULL,
      shift_end TEXT NOT NULL,
      overtime_risk REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS vehicles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bus_number TEXT NOT NULL,
      type TEXT NOT NULL,
      depot TEXT NOT NULL,
      battery_pct INTEGER,
      odometer INTEGER NOT NULL,
      maintenance_due TEXT NOT NULL,
      status TEXT NOT NULL,
      assigned_route TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS trips (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      route TEXT NOT NULL,
      block TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      operator_id INTEGER,
      vehicle_id INTEGER,
      required_qualification TEXT NOT NULL,
      status TEXT NOT NULL,
      delay_minutes INTEGER NOT NULL,
      risk TEXT NOT NULL,
      FOREIGN KEY (operator_id) REFERENCES operators(id),
      FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
    );

    CREATE TABLE IF NOT EXISTS incidents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      severity TEXT NOT NULL,
      title TEXT NOT NULL,
      route TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      status TEXT NOT NULL,
      impact TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS route_kpis (
      route TEXT PRIMARY KEY,
      on_time_pct INTEGER NOT NULL,
      missed_trips INTEGER NOT NULL,
      open_work INTEGER NOT NULL,
      passenger_load INTEGER NOT NULL,
      headway_adherence INTEGER NOT NULL
    );
  `);
}

function seedIfEmpty(db) {
  const count = db.prepare("SELECT COUNT(*) AS count FROM operators").get().count;
  if (count > 0) {
    return;
  }

  const insertOperator = db.prepare(`
    INSERT INTO operators (name, depot, qualifications, status, hours_today, shift_start, shift_end, overtime_risk)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const operator of operators) {
    insertOperator.run(
      operator.name,
      operator.depot,
      JSON.stringify(operator.qualifications),
      operator.status,
      operator.hoursToday,
      operator.shiftStart,
      operator.shiftEnd,
      operator.overtimeRisk
    );
  }

  const insertVehicle = db.prepare(`
    INSERT INTO vehicles (bus_number, type, depot, battery_pct, odometer, maintenance_due, status, assigned_route)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const vehicle of vehicles) {
    insertVehicle.run(
      vehicle.busNumber,
      vehicle.type,
      vehicle.depot,
      vehicle.batteryPct,
      vehicle.odometer,
      vehicle.maintenanceDue,
      vehicle.status,
      vehicle.assignedRoute
    );
  }

  const insertTrip = db.prepare(`
    INSERT INTO trips (route, block, start_time, end_time, operator_id, vehicle_id, required_qualification, status, delay_minutes, risk)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const trip of trips) {
    insertTrip.run(
      trip.route,
      trip.block,
      trip.startTime,
      trip.endTime,
      trip.operatorId,
      trip.vehicleId,
      trip.requiredQualification,
      trip.status,
      trip.delayMinutes,
      trip.risk
    );
  }

  const insertIncident = db.prepare(`
    INSERT INTO incidents (severity, title, route, timestamp, status, impact)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const incident of incidents) {
    insertIncident.run(
      incident.severity,
      incident.title,
      incident.route,
      incident.timestamp,
      incident.status,
      incident.impact
    );
  }

  const insertKpi = db.prepare(`
    INSERT INTO route_kpis (route, on_time_pct, missed_trips, open_work, passenger_load, headway_adherence)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const kpi of routeKpis) {
    insertKpi.run(
      kpi.route,
      kpi.onTimePct,
      kpi.missedTrips,
      kpi.openWork,
      kpi.passengerLoad,
      kpi.headwayAdherence
    );
  }
}

export function resetDatabase() {
  if (database) {
    database.close();
    database = undefined;
  }
  rmSync(dbPath, { force: true });
  getDatabase();
}

function mapOperator(row) {
  return {
    id: row.id,
    name: row.name,
    depot: row.depot,
    qualifications: JSON.parse(row.qualifications),
    status: row.status,
    hoursToday: row.hours_today,
    shiftStart: row.shift_start,
    shiftEnd: row.shift_end,
    overtimeRisk: row.overtime_risk
  };
}

function mapVehicle(row) {
  return {
    id: row.id,
    busNumber: row.bus_number,
    type: row.type,
    depot: row.depot,
    batteryPct: row.battery_pct,
    odometer: row.odometer,
    maintenanceDue: row.maintenance_due,
    status: row.status,
    assignedRoute: row.assigned_route
  };
}

function mapTrip(row) {
  return {
    id: row.id,
    route: row.route,
    block: row.block,
    startTime: row.start_time,
    endTime: row.end_time,
    operatorId: row.operator_id,
    operatorName: row.operator_name,
    vehicleId: row.vehicle_id,
    busNumber: row.bus_number,
    requiredQualification: row.required_qualification,
    status: row.status,
    delayMinutes: row.delay_minutes,
    risk: row.risk
  };
}

function mapIncident(row) {
  return {
    id: row.id,
    severity: row.severity,
    title: row.title,
    route: row.route,
    timestamp: row.timestamp,
    status: row.status,
    impact: row.impact
  };
}

function mapKpi(row) {
  return {
    route: row.route,
    onTimePct: row.on_time_pct,
    missedTrips: row.missed_trips,
    openWork: row.open_work,
    passengerLoad: row.passenger_load,
    headwayAdherence: row.headway_adherence
  };
}

function readOperators() {
  return getDatabase()
    .prepare("SELECT * FROM operators ORDER BY overtime_risk ASC, name ASC")
    .all()
    .map(mapOperator);
}

function readTrips() {
  return getDatabase()
    .prepare(`
      SELECT trips.*, operators.name AS operator_name, vehicles.bus_number
      FROM trips
      LEFT JOIN operators ON operators.id = trips.operator_id
      LEFT JOIN vehicles ON vehicles.id = trips.vehicle_id
      ORDER BY start_time ASC
    `)
    .all()
    .map(mapTrip);
}

function readRouteKpis() {
  return getDatabase()
    .prepare("SELECT * FROM route_kpis ORDER BY open_work DESC, on_time_pct ASC")
    .all()
    .map(mapKpi);
}

export function getOverview() {
  const db = getDatabase();
  const trips = readTrips();
  const routeKpis = readRouteKpis();
  const fleetCount = db.prepare("SELECT COUNT(*) AS count FROM vehicles").get().count;
  const fleetReady = db.prepare("SELECT COUNT(*) AS count FROM vehicles WHERE status = 'Ready'").get().count;
  const openWork = trips.filter((trip) => trip.status === "Open" || trip.status === "At Risk").length;
  const averageOnTime = Math.round(
    routeKpis.reduce((total, route) => total + route.onTimePct, 0) / routeKpis.length
  );
  const incidents = db.prepare("SELECT COUNT(*) AS count FROM incidents WHERE severity IN ('High', 'Medium')").get().count;

  return {
    generatedAt: new Date().toISOString(),
    metrics: {
      openWork,
      averageOnTime,
      fleetReadyPct: Math.round((fleetReady / fleetCount) * 100),
      priorityIncidents: incidents
    },
    routeKpis,
    atRiskTrips: trips.filter((trip) => trip.status !== "Covered")
  };
}

export function getWorkforceView() {
  const operators = readOperators();
  const trips = readTrips();
  const openTrips = trips.filter((trip) => trip.status !== "Covered");
  const recommendations = openTrips.map((trip) => ({
    trip,
    replacements: rankReplacementOperators(operators, trip).slice(0, 3)
  }));

  return { operators, openTrips, recommendations };
}

export function getFleetView() {
  const vehicles = getDatabase()
    .prepare("SELECT * FROM vehicles ORDER BY status DESC, maintenance_due ASC")
    .all()
    .map(mapVehicle);
  return { vehicles };
}

export function getIncidents() {
  return {
    incidents: getDatabase()
      .prepare("SELECT * FROM incidents ORDER BY timestamp DESC")
      .all()
      .map(mapIncident)
  };
}

export function getReplacementRecommendations(tripId) {
  const trip = readTrips().find((candidate) => candidate.id === tripId);
  if (!trip) {
    return { trip: null, replacements: [] };
  }

  return {
    trip,
    replacements: rankReplacementOperators(readOperators(), trip)
  };
}

getDatabase();