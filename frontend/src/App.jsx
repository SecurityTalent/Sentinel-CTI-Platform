import { useEffect, useState } from "react";
import { api } from "./lib/api";
import { MetricCard } from "./components/MetricCard";
import { SearchPanel } from "./components/SearchPanel";
import { AlertsPanel } from "./components/AlertsPanel";
import { EntityTable } from "./components/EntityTable";

export default function App() {
  const [token, setToken] = useState("");
  const [dashboard, setDashboard] = useState({ total_documents: 0, critical_count: 0, top_tags: [] });
  const [search, setSearch] = useState({ total: 0, items: [] });
  const [entities, setEntities] = useState([]);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    async function bootstrap() {
      const auth = await api.login();
      setToken(auth.access_token);
      await api.runSamplePipeline();

      const [dashboardData, searchData, entityData, alertData] = await Promise.all([
        api.dashboard(auth.access_token),
        api.search(auth.access_token),
        api.entities(auth.access_token),
        api.alerts(auth.access_token)
      ]);

      setDashboard(dashboardData);
      setSearch(searchData);
      setEntities(entityData);
      setAlerts(alertData);
    }

    bootstrap().catch(console.error);
  }, []);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(255,107,61,0.18),_transparent_30%),linear-gradient(135deg,_#09111f,_#13243a_55%,_#1f3147)] text-fog">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <header className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-ember">Sentinel</p>
            <h1 className="text-4xl font-semibold">Cyber Threat Intelligence Platform</h1>
            <p className="mt-2 max-w-2xl text-fog/75">
              Analyst dashboard for sanctioned feed ingestion, AI triage, entity correlation, and alerting.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-fog/70">
            Session status: {token ? "authenticated" : "initializing"}
          </div>
        </header>

        <section className="mb-8 grid gap-4 md:grid-cols-3">
          <MetricCard label="Documents" value={dashboard.total_documents} accent="text-ember" />
          <MetricCard label="Critical Items" value={dashboard.critical_count} accent="text-red-300" />
          <MetricCard label="Top Tags" value={dashboard.top_tags.join(", ") || "none"} accent="text-sand" />
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
          <div className="space-y-6">
            <SearchPanel search={search} />
            <EntityTable entities={entities} />
          </div>
          <AlertsPanel alerts={alerts} />
        </section>
      </div>
    </div>
  );
}
