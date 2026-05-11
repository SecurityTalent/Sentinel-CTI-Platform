export function MetricCard({ label, value, accent }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.25)] backdrop-blur">
      <p className="text-sm uppercase tracking-[0.25em] text-fog/55">{label}</p>
      <p className={`mt-3 text-3xl font-semibold ${accent}`}>{value}</p>
    </div>
  );
}
