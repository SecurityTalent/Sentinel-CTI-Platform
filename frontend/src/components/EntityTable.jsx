export function EntityTable({ entities }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <h2 className="mb-5 text-xl font-semibold">Tracked Entities</h2>
      <div className="overflow-hidden rounded-2xl border border-white/10">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-white/10 text-fog/65">
            <tr>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">Mentions</th>
              <th className="px-4 py-3">Risk</th>
            </tr>
          </thead>
          <tbody>
            {entities.map((entity) => (
              <tr key={entity.entity} className="border-t border-white/10">
                <td className="px-4 py-3">{entity.entity}</td>
                <td className="px-4 py-3">{entity.mentions}</td>
                <td className="px-4 py-3 text-ember">{entity.risk_score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
