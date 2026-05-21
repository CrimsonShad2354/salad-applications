import { Link } from 'react-router-dom'
import { format, isToday, parseISO, subDays } from 'date-fns'
import { Apple, Dumbbell, TrendingDown, Flame, Droplets, Target, Plus } from 'lucide-react'
import { useHealth } from '../store/HealthContext'
import { calcMacroTargets, displayWeight } from '../utils/calculations'

function StatCard({
  label, value, sub, color, icon: Icon,
}: {
  label: string; value: string | number; sub?: string; color: string; icon: React.ElementType
}) {
  return (
    <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
      <div className="flex items-center gap-2 mb-2">
        <div className={`p-1.5 rounded-lg ${color}`}>
          <Icon size={14} className="text-white" />
        </div>
        <span className="text-xs text-gray-400">{label}</span>
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
    </div>
  )
}

function MacroBar({ label, current, target, color }: {
  label: string; current: number; target: number; color: string
}) {
  const pct = Math.min((current / target) * 100, 100)
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-400">{label}</span>
        <span className="text-gray-300">
          {current}g <span className="text-gray-600">/ {target}g</span>
        </span>
      </div>
      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { profile, foodEntries, workouts, weightEntries } = useHealth()
  const today = format(new Date(), 'yyyy-MM-dd')

  const todayFood = foodEntries.filter((f) => f.date === today)
  const todayWorkout = workouts.find((w) => w.date === today)

  const totalCals = todayFood.reduce((s, f) => s + f.calories, 0)
  const totalProtein = todayFood.reduce((s, f) => s + f.protein, 0)
  const totalCarbs = todayFood.reduce((s, f) => s + f.carbs, 0)
  const totalFat = todayFood.reduce((s, f) => s + f.fat, 0)
  const totalFiber = todayFood.reduce((s, f) => s + f.fiber, 0)

  const targets = profile ? calcMacroTargets(profile) : null

  const recentWeight = weightEntries[weightEntries.length - 1]
  const prevWeight = weightEntries[weightEntries.length - 2]
  const weightDelta =
    recentWeight && prevWeight
      ? recentWeight.weightKg - prevWeight.weightKg
      : null

  const last7Days = Array.from({ length: 7 }, (_, i) =>
    format(subDays(new Date(), i), 'yyyy-MM-dd'),
  )
  const workoutStreak = last7Days.filter((d) => workouts.some((w) => w.date === d)).length

  const recentWorkouts = [...workouts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <span className="text-6xl mb-4">🥗</span>
        <h2 className="text-2xl font-bold text-white mb-2">Welcome to Salad Health</h2>
        <p className="text-gray-400 mb-6 max-w-sm">
          Set up your profile to get personalized calorie targets, macro goals, and AI coaching.
        </p>
        <Link
          to="/profile"
          className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
        >
          Set Up Profile
        </Link>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {profile.name.split(' ')[0]}
        </h1>
        <p className="text-sm text-gray-400">{format(new Date(), 'EEEE, MMMM d')}</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          label="Calories Today"
          value={totalCals}
          sub={targets ? `${targets.calories - totalCals > 0 ? targets.calories - totalCals : 0} remaining` : undefined}
          color="bg-rose-500"
          icon={Flame}
        />
        <StatCard
          label="Protein"
          value={`${totalProtein}g`}
          sub={targets ? `Goal: ${targets.protein}g` : undefined}
          color="bg-indigo-500"
          icon={Target}
        />
        <StatCard
          label="Workout Streak"
          value={`${workoutStreak}/7`}
          sub="days this week"
          color="bg-amber-500"
          icon={Dumbbell}
        />
        <StatCard
          label="Weight"
          value={
            recentWeight
              ? displayWeight(recentWeight.weightKg, profile.weightUnit)
              : '—'
          }
          sub={
            weightDelta !== null
              ? `${weightDelta > 0 ? '+' : ''}${profile.weightUnit === 'lbs'
                  ? (weightDelta * 2.20462).toFixed(1)
                  : weightDelta.toFixed(1)} ${profile.weightUnit} vs last`
              : 'No data yet'
          }
          color="bg-emerald-600"
          icon={TrendingDown}
        />
      </div>

      {/* Calories / Macros */}
      {targets && (
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">Today's Nutrition</h3>
            <Link to="/nutrition" className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
              <Plus size={12} /> Add food
            </Link>
          </div>

          {/* Calorie ring-style bar */}
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-gray-300 font-medium">{totalCals} kcal eaten</span>
              <span className="text-gray-500">{targets.calories} goal</span>
            </div>
            <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${totalCals > targets.calories ? 'bg-rose-500' : 'bg-emerald-500'}`}
                style={{ width: `${Math.min((totalCals / targets.calories) * 100, 100)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <MacroBar label="Protein" current={totalProtein} target={targets.protein} color="bg-indigo-500" />
            <MacroBar label="Carbs" current={totalCarbs} target={targets.carbs} color="bg-amber-500" />
            <MacroBar label="Fat" current={totalFat} target={targets.fat} color="bg-rose-400" />
            <MacroBar label="Fiber" current={totalFiber} target={targets.fiber} color="bg-emerald-500" />
          </div>
        </div>
      )}

      {/* Today's workout */}
      <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-white">Today's Workout</h3>
          <Link to="/workouts" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
            <Plus size={12} /> Log workout
          </Link>
        </div>
        {todayWorkout ? (
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 rounded-lg">
              <Dumbbell size={20} className="text-indigo-400" />
            </div>
            <div>
              <p className="font-medium text-white text-sm">{todayWorkout.name}</p>
              <p className="text-xs text-gray-400">
                {todayWorkout.durationMin} min · {todayWorkout.exercises.length} exercises
                {todayWorkout.caloriesBurned ? ` · ${todayWorkout.caloriesBurned} kcal` : ''}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-500">No workout logged yet today</p>
        )}
      </div>

      {/* Recent workouts */}
      {recentWorkouts.length > 0 && (
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-white">Recent Workouts</h3>
            <Link to="/workouts" className="text-xs text-gray-500 hover:text-gray-300">View all</Link>
          </div>
          <div className="space-y-2">
            {recentWorkouts.map((w) => (
              <div key={w.id} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                <div>
                  <p className="text-sm font-medium text-white">{w.name}</p>
                  <p className="text-xs text-gray-500">
                    {isToday(parseISO(w.date)) ? 'Today' : format(parseISO(w.date), 'MMM d')}
                    {' · '}{w.durationMin} min
                  </p>
                </div>
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }, (_, i) => (
                    <span key={i} className={`text-xs ${i < w.rating ? 'text-amber-400' : 'text-gray-700'}`}>★</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { to: '/nutrition', label: 'Log Food', icon: Apple, color: 'text-rose-400 bg-rose-500/10' },
          { to: '/workouts', label: 'Log Workout', icon: Dumbbell, color: 'text-indigo-400 bg-indigo-500/10' },
          { to: '/progress', label: 'Log Weight', icon: TrendingDown, color: 'text-emerald-400 bg-emerald-500/10' },
          { to: '/ai', label: 'Ask AI Coach', icon: Droplets, color: 'text-sky-400 bg-sky-500/10' },
        ].map(({ to, label, icon: Icon, color }) => (
          <Link
            key={to}
            to={to}
            className="bg-gray-900 hover:bg-gray-800 border border-gray-800 rounded-xl p-4 flex flex-col items-center gap-2 transition-colors"
          >
            <div className={`p-2 rounded-lg ${color}`}>
              <Icon size={18} />
            </div>
            <span className="text-xs text-gray-300 font-medium text-center">{label}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
