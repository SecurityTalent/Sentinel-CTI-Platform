export function SearchPanel({ search }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Global Search</h2>
        <span className="text-sm text-fog/60">{search.total} results</span>
      </div>
      <div className="space-y-4">
        {search.items.map((item) => (
          <article key={item.id} className="rounded-2xl border border-white/10 bg-black/15 p-4">
            <div className="mb-2 flex items-center justify-between gap-4">
              <h3 className="font-medium">{item.title}</h3>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-ember">
                {item.severity}
              </span>
            </div>
            <p className="text-sm text-fog/70">{item.summary || item.content}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-steel px-3 py-1 text-xs text-sand">
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
