
import { ArrowRight } from 'lucide-react'

function QuickActionCard({ title, description, icon: Icon, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left transition duration-300 hover:-translate-y-1 hover:border-cyan-400 hover:shadow-lg dark:border-slate-800 dark:bg-[#102b40]"
    >
      {/* Icon */}
      <div className="shrink-0 rounded-xl bg-cyan-500/10 p-3 text-cyan-600 transition group-hover:bg-cyan-500 group-hover:text-slate-950 dark:text-cyan-400">
        {Icon && <Icon size={23} />}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <h4 className="font-bold text-slate-900 dark:text-white">
          {title}
        </h4>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>

      {/* Arrow */}
      <ArrowRight
        size={19}
        className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-cyan-500"
      />
    </button>
  )
}

export default QuickActionCard
