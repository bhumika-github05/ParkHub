
function StatCard({ title, value, icon: Icon, description, trend }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-[#102b40]">

      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          {title}
        </p>

        {Icon && (
          <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-600 dark:text-cyan-400">
            <Icon size={21} />
          </div>
        )}
      </div>

      <h3 className="text-3xl font-extrabold tracking-tight">
        {value ?? 0}
      </h3>

      {description && (
        <p className="mt-2 text-xs text-slate-400">
          {description}
        </p>
      )}

      {trend && (
        <p className="mt-3 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
          {trend}
        </p>
      )}

    </div>
  )
}

export default StatCard
