export function AlertsPanel({ alerts }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <h2 className="mb-5 text-xl font-semibold">Alerts</h2>
      <div className="space-y-3">
        {alerts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 p-4 text-sm text-fog/60">
            No alert rules configured yet.
          </div>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className="rounded-2xl border border-white/10 bg-black/10 p-4">
              <p className="font-medium">{alert.name}</p>
              <p className="mt-1 text-sm text-fog/65">{alert.query}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.2em] text-ember">{alert.channels.join(", ")}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
