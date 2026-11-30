
import { Sun, Moon, Bell, UserRound } from 'lucide-react'

function DashboardHeader({ title, subtitle, theme, toggleTheme, userName }) {
  const initial = userName?.charAt(0).toUpperCase() || 'U'

  return (
    <header className="mb-9 hidden items-center justify-between lg:flex">
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {subtitle || 'Customer Portal'}
        </p>

        <h1 className="mt-1 text-2xl font-bold">
          {title || 'Dashboard Overview'}
        </h1>
      </div>

      <div className="flex items-center gap-4">

        <button
          type="button"
          aria-label="Toggle theme"
          onClick={toggleTheme}
          className="rounded-full border border-slate-300 p-3 text-cyan-500 transition hover:border-cyan-400 hover:bg-cyan-400/10 dark:border-slate-700"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="rounded-full border border-slate-300 p-3 text-slate-500 transition hover:border-cyan-400 hover:text-cyan-500 dark:border-slate-700 dark:text-slate-400"
        >
          <Bell size={20} />
        </button>

        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-cyan-500/15 font-bold text-cyan-600 dark:text-cyan-400">
          {initial || <UserRound size={20} />}
        </div>

      </div>
    </header>
  )
}

export default DashboardHeader
