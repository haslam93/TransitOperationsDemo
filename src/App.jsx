import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bus,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Database,
  Gauge,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  SquareTerminal,
  Users,
  Wrench
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { fetchJson } from "./api.js";

const tabs = [
  { id: "operations", label: "Operations", icon: Activity },
  { id: "workforce", label: "Workforce", icon: Users },
  { id: "fleet", label: "Fleet", icon: Bus },
  { id: "copilot", label: "Copilot Lab", icon: Sparkles }
];

function severityClass(value) {
  return value?.toLowerCase() || "low";
}

function percentLabel(value) {
  return `${Math.round(value)}%`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState("operations");
  const [overview, setOverview] = useState(null);
  const [workforce, setWorkforce] = useState(null);
  const [fleet, setFleet] = useState(null);
  const [incidents, setIncidents] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [overviewData, workforceData, fleetData, incidentData] = await Promise.all([
        fetchJson("/api/overview"),
        fetchJson("/api/workforce"),
        fetchJson("/api/fleet"),
        fetchJson("/api/incidents")
      ]);
      setOverview(overviewData);
      setWorkforce(workforceData);
      setFleet(fleetData);
      setIncidents(incidentData.incidents);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const generatedTime = useMemo(() => {
    if (!overview?.generatedAt) {
      return "--:--";
    }
    return new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(overview.generatedAt));
  }, [overview]);

  if (loading && !overview) {
    return <LoadingScreen />;
  }

  if (error && !overview) {
    return <ErrorScreen message={error} onRetry={loadData} />;
  }

  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="Transit operations navigation">
        <div className="brand-block">
          <div className="brand-mark" aria-hidden="true">
            <Bus size={24} />
          </div>
          <div>
            <p className="eyebrow">TransitOps</p>
            <h1>Command Center</h1>
          </div>
        </div>

        <nav className="tab-list">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                className={activeTab === tab.id ? "tab-button active" : "tab-button"}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                title={tab.label}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="status-dot" />
          <span>Local SQLite live</span>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Service day snapshot</p>
            <h2>Peak pull-out risk and workforce coverage</h2>
          </div>
          <div className="topbar-actions">
            <span className="sync-pill">
              <Database size={16} />
              Refreshed {generatedTime}
            </span>
            <button className="icon-button" type="button" onClick={loadData} title="Refresh dashboard">
              <RefreshCw size={18} />
            </button>
          </div>
        </header>

        {error ? <InlineNotice tone="danger" icon={AlertTriangle} text={error} /> : null}

        {activeTab === "operations" ? (
          <OperationsView overview={overview} incidents={incidents || []} />
        ) : null}
        {activeTab === "workforce" ? <WorkforceView workforce={workforce} /> : null}
        {activeTab === "fleet" ? <FleetView fleet={fleet} /> : null}
        {activeTab === "copilot" ? <CopilotLab /> : null}
      </section>
    </main>
  );
}

function LoadingScreen() {
  return (
    <div className="center-screen">
      <div className="brand-mark large" aria-hidden="true">
        <Bus size={32} />
      </div>
      <p className="eyebrow">Starting local control center</p>
      <h1>Loading operations data</h1>
    </div>
  );
}

function ErrorScreen({ message, onRetry }) {
  return (
    <div className="center-screen">
      <AlertTriangle size={36} />
      <p className="eyebrow">API unavailable</p>
      <h1>{message}</h1>
      <button className="primary-button" type="button" onClick={onRetry}>
        <RefreshCw size={18} />
        Retry
      </button>
    </div>
  );
}

function InlineNotice({ tone = "info", icon: Icon, text }) {
  return (
    <div className={`inline-notice ${tone}`}>
      <Icon size={18} />
      <span>{text}</span>
    </div>
  );
}

function OperationsView({ overview, incidents }) {
  return (
    <div className="content-grid operations-grid">
      <section className="metrics-band" aria-label="Key operations metrics">
        <MetricCard icon={ClipboardList} label="Open work" value={overview.metrics.openWork} detail="Blocks needing action" />
        <MetricCard icon={Gauge} label="On-time" value={percentLabel(overview.metrics.averageOnTime)} detail="Route average" />
        <MetricCard icon={Bus} label="Fleet ready" value={percentLabel(overview.metrics.fleetReadyPct)} detail="Available vehicles" />
        <MetricCard
          icon={AlertTriangle}
          label="Priority incidents"
          value={overview.metrics.priorityIncidents}
          detail="High and medium"
        />
      </section>

      <section className="panel service-map-panel">
        <PanelHeader icon={BarChart3} title="Route Pulse" action="Service health" />
        <div className="route-pulse-board">
          {overview.routeKpis.map((route) => (
            <div className="route-row" key={route.route}>
              <div className="route-heading">
                <strong>{route.route}</strong>
                <span>{route.openWork ? `${route.openWork} open` : "Covered"}</span>
              </div>
              <div className="route-lanes" aria-hidden="true">
                <span className="route-track">
                  <span className="route-fill" style={{ width: `${route.onTimePct}%` }} />
                </span>
                <span className="route-track soft">
                  <span className="route-fill" style={{ width: `${route.headwayAdherence}%` }} />
                </span>
              </div>
              <div className="route-stats">
                <span>{route.onTimePct}% OTP</span>
                <span>{route.passengerLoad}% load</span>
                <span>{route.headwayAdherence}% headway</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <PanelHeader icon={CalendarClock} title="At-Risk Work" action="Dispatch queue" />
        <div className="stack-list">
          {overview.atRiskTrips.map((trip) => (
            <article className={`trip-card ${severityClass(trip.risk)}`} key={trip.id}>
              <div>
                <div className="record-heading">
                  <strong>{trip.block}</strong>
                  <span>{trip.status}</span>
                </div>
                <p>{trip.route}</p>
              </div>
              <dl>
                <div>
                  <dt>Window</dt>
                  <dd>
                    {trip.startTime} to {trip.endTime}
                  </dd>
                </div>
                <div>
                  <dt>Need</dt>
                  <dd>{trip.requiredQualification}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <PanelHeader icon={AlertTriangle} title="Incident Desk" action="Live queue" />
        <div className="stack-list">
          {incidents.map((incident) => (
            <article className={`incident-card ${severityClass(incident.severity)}`} key={incident.id}>
              <div className="record-heading">
                <strong>{incident.title}</strong>
                <span>{incident.severity}</span>
              </div>
              <p>{incident.impact}</p>
              <div className="record-meta">
                <span>{incident.route}</span>
                <span>{incident.status}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function WorkforceView({ workforce }) {
  if (!workforce) {
    return null;
  }

  return (
    <div className="content-grid workforce-grid">
      <section className="panel wide-panel">
        <PanelHeader icon={Users} title="Crew Coverage" action="Recommended replacements" />
        <div className="recommendation-grid">
          {workforce.recommendations.map((item) => (
            <article className="recommendation-card" key={item.trip.id}>
              <div className="record-heading">
                <strong>{item.trip.route}</strong>
                <span>{item.trip.block}</span>
              </div>
              <p>
                {item.trip.startTime} to {item.trip.endTime} requires {item.trip.requiredQualification}
              </p>
              <div className="replacement-list">
                {item.replacements.map((operator) => (
                  <div className="replacement-row" key={operator.id}>
                    <div>
                      <strong>{operator.name}</strong>
                      <span>{operator.depot} depot</span>
                    </div>
                    <meter min="0" max="100" value={operator.score} aria-label={`${operator.name} score`} />
                    <span>{operator.score}</span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <CoverageSimulator trips={workforce.openTrips} />

      <section className="panel wide-panel">
        <PanelHeader icon={ShieldCheck} title="Operator Bench" action={`${workforce.operators.length} active records`} />
        <div className="operator-grid">
          {workforce.operators.map((operator) => (
            <article className="operator-card" key={operator.id}>
              <div className="record-heading">
                <strong>{operator.name}</strong>
                <span>{operator.status}</span>
              </div>
              <p>{operator.depot} depot</p>
              <div className="tag-row">
                {operator.qualifications.map((qualification) => (
                  <span className="tag" key={qualification}>
                    {qualification}
                  </span>
                ))}
              </div>
              <div className="record-meta">
                <span>{operator.hoursToday}h today</span>
                <span>{Math.round(operator.overtimeRisk * 100)}% OT risk</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function CoverageSimulator({ trips }) {
  const [tripId, setTripId] = useState(trips[0]?.id || "");
  const [absenceReason, setAbsenceReason] = useState("Late call-off");
  const [result, setResult] = useState(null);
  const [pending, setPending] = useState(false);

  async function runSimulator(event) {
    event.preventDefault();
    setPending(true);
    setResult(null);
    try {
      const response = await fetchJson("/api/coverage-simulator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId: Number(tripId), absenceReason })
      });
      setResult(response);
    } catch (simulatorError) {
      setResult({ message: simulatorError.message });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="panel simulator-panel">
      <PanelHeader icon={Sparkles} title="Coverage Simulator" action="Demo gap" />
      <form className="simulator-form" onSubmit={runSimulator}>
        <label>
          <span>Open block</span>
          <select value={tripId} onChange={(event) => setTripId(event.target.value)}>
            {trips.map((trip) => (
              <option value={trip.id} key={trip.id}>
                {trip.route} / {trip.block}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Disruption</span>
          <select value={absenceReason} onChange={(event) => setAbsenceReason(event.target.value)}>
            <option>Late call-off</option>
            <option>Vehicle swap</option>
            <option>Relief miss</option>
          </select>
        </label>
        <button className="primary-button" type="submit" disabled={pending || !tripId}>
          <Search size={18} />
          {pending ? "Running" : "Run scenario"}
        </button>
      </form>
      {result ? <InlineNotice tone="warning" icon={Wrench} text={result.message} /> : null}
    </section>
  );
}

function FleetView({ fleet }) {
  const [historyMessage, setHistoryMessage] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  if (!fleet) {
    return null;
  }

  async function openHistory(vehicle) {
    setSelectedVehicle(vehicle);
    setHistoryMessage("");
    try {
      await fetchJson(`/api/fleet/${vehicle.id}/history`);
    } catch (historyError) {
      setHistoryMessage(historyError.message);
    }
  }

  return (
    <div className="content-grid fleet-grid">
      <section className="panel wide-panel">
        <PanelHeader icon={Bus} title="Fleet Readiness" action="Pull-out watchlist" />
        <div className="fleet-list">
          {fleet.vehicles.map((vehicle) => (
            <article className={`vehicle-row ${severityClass(vehicle.status)}`} key={vehicle.id}>
              <div className="vehicle-identity">
                <Bus size={20} />
                <div>
                  <strong>{vehicle.busNumber}</strong>
                  <span>{vehicle.type}</span>
                </div>
              </div>
              <div className="vehicle-details">
                <span>{vehicle.depot} depot</span>
                <span>{vehicle.assignedRoute}</span>
                <span>PM {vehicle.maintenanceDue}</span>
                <span>{vehicle.batteryPct ? `${vehicle.batteryPct}% battery` : `${vehicle.odometer.toLocaleString()} mi`}</span>
              </div>
              <button className="icon-button" type="button" onClick={() => openHistory(vehicle)} title="Open maintenance history">
                <Wrench size={18} />
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="panel simulator-panel">
        <PanelHeader icon={Wrench} title="Maintenance History" action={selectedVehicle?.busNumber || "Select vehicle"} />
        <div className="empty-state">
          <Wrench size={28} />
          <strong>{historyMessage || "History endpoint ready for Copilot"}</strong>
          <p>
            {selectedVehicle
              ? `${selectedVehicle.busNumber} needs a database-backed detail panel.`
              : "Choose a vehicle from the readiness list."}
          </p>
        </div>
      </section>
    </div>
  );
}

function CopilotLab() {
  const items = [
    {
      title: "Build coverage simulator",
      path: ".github/prompts/add-coverage-simulator.prompt.md",
      detail: "Front end, Express route, SQLite tables, and focused tests"
    },
    {
      title: "Add fleet readiness history",
      path: ".github/prompts/add-fleet-readiness.prompt.md",
      detail: "Vehicle history data model, API drill-down, and UI panel"
    },
    {
      title: "Improve scheduling tests",
      path: ".github/prompts/improve-test-coverage.prompt.md",
      detail: "Coverage report review and edge-case tests for work rules"
    }
  ];

  return (
    <div className="content-grid copilot-grid">
      <section className="panel wide-panel">
        <PanelHeader icon={Sparkles} title="Copilot Demo Backlog" action="3 live paths" />
        <div className="copilot-list">
          {items.map((item) => (
            <article className="copilot-card" key={item.path}>
              <div className="brand-mark small" aria-hidden="true">
                <Sparkles size={18} />
              </div>
              <div>
                <strong>{item.title}</strong>
                <p>{item.detail}</p>
                <code>{item.path}</code>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="panel simulator-panel">
        <PanelHeader icon={SquareTerminal} title="CLI Angle" action="Optional" />
        <div className="command-block">
          <code>copilot -C . --agent "Transit Ops Architect" -i "Implement the coverage simulator prompt"</code>
        </div>
        <div className="command-block">
          <code>gh copilot suggest "sqlite query for uncovered transit work by depot"</code>
        </div>
      </section>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, detail }) {
  return (
    <article className="metric-card">
      <div className="metric-icon" aria-hidden="true">
        <Icon size={20} />
      </div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <p>{detail}</p>
      </div>
    </article>
  );
}

function PanelHeader({ icon: Icon, title, action }) {
  return (
    <div className="panel-header">
      <div>
        <Icon size={18} />
        <h3>{title}</h3>
      </div>
      <span>{action}</span>
    </div>
  );
}