import { useState } from 'react'
import { format, subDays, parseISO } from 'date-fns'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { Plus, Trash2 } from 'lucide-react'
import { useHealth } from '../store/HealthContext'
import { calcMacroTargets, kgToLbs, displayWeight } from '../utils/calculations'
import type { WeightEntry } from '../types'

export default function Progress() {
  const { profile, weightEntries, addWeight, removeWeight, foodEntries, workouts } = useHealth()
  const [showAddWeight, setShowAddWeight] = useState(false)
  const [weightForm, setWeightForm] = useState({ date: format(new Date(), 'yyyy-MM-dd'), weight: '', bodyFat: '' })

  function handleAddWeight() {
    if (!weightForm.weight) return
    const kg = profile?.weightUnit === 'lbs'
      ? +weightForm.weight / 2.20462
      : +weightForm.weight
    addWeight({
      id: crypto.randomUUID(),
      date: weightForm.date,
      weightKg: +kg.toFixed(2),
      bodyFatPct: weightForm.bodyFat ? +weightForm.bodyFat : undefined,
    })
    setWeightForm({ date: format(new Date(), 'yyyy-MM-dd'), weight: '', bodyFat: '' })
    setShowAddWeight(false)
  }

  // Last 12 weeks of weight data
  const weightData = weightEntries.slice(-84).map((w) => ({
    date: format(parseISO(w.date), 'MMM d'),
    weight: profile?.weightUnit === 'lbs' ? kgToLbs(w.weightKg) : w.weightKg,
    bodyFat: w.bodyFatPct,
    raw: w,
  }))

  // Last 14 days of calories
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = format(subDays(new Date(), 13 - i), 'yyyy-MM-dd')
    const entries = foodEntries.filter((f) => f.date === d)
    return {
      date: format(subDays(new Date(), 13 - i), 'MMM d'),
      calories: entries.reduce((s, f) => s + f.calories, 0),
    }
  })

  // Workout volume last 8 weeks
  const last8Weeks = Array.from({ length: 8 }, (_, i) => {
    const weekStart = subDays(new Date(), (7 - i) * 7 + 7)
    const weekEnd = subDays(new Date(), (7 - i) * 7)
    const weekWorkouts = workouts.filter((w) => {
      const d = parseISO(w.date)
      return d >= weekStart && d <= weekEnd
    })
    const volume = weekWorkouts.reduce((sum, wkt) => {
      return sum + wkt.exercises.reduce((s, ex) => {
        return s + ex.sets.reduce((ss, set) => ss + set.reps * set.weightLbs, 0)
      }, 0)
    }, 0)
    return {
      week: `Wk ${i + 1}`,
      sessions: weekWorkouts.length,
      volume: Math.round(volume / 1000),
    }
  })

  const targets = profile ? calcMacroTargets(profile) : null
  const calGoal = targets?.calories ?? 2000

  const unit = profile?.weightUnit ?? 'lbs'

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-xs">
        <p className="text-gray-400 mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>
        ))}
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-xl font-bold text-white">Progress</h1>

      {/* Weight chart */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-white">Body Weight</h3>
            {weightEntries.length >= 2 && (
              <p className="text-xs text-gray-400 mt-0.5">
                {(() => {
                  const first = weightEntries[0]
                  const last = weightEntries[weightEntries.length - 1]
                  const delta = last.weightKg - first.weightKg
                  const display = unit === 'lbs' ? (delta * 2.20462).toFixed(1) : delta.toFixed(1)
                  return `${delta > 0 ? '+' : ''}${display} ${unit} total`
                })()}
              </p>
            )}
          </div>
          <button
            onClick={() => setShowAddWeight(true)}
            className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors"
          >
            <Plus size={12} /> Log Weight
          </button>
        </div>

        {weightData.length === 0 ? (
          <div className="h-40 flex items-center justify-center text-gray-600 text-sm">
            No weight entries yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={weightData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} />
              <YAxis
                tick={{ fill: '#6b7280', fontSize: 11 }}
                domain={['auto', 'auto']}
                unit={` ${unit}`}
              />
              <Tooltip content={<CustomTooltip />} />
              {profile?.targetWeightKg && (
                <ReferenceLine
                  y={unit === 'lbs' ? kgToLbs(profile.targetWeightKg) : profile.targetWeightKg}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  label={{ value: 'Goal', fill: '#10b981', fontSize: 10 }}
                />
              )}
              <Line
                type="monotone"
                dataKey="weight"
                name={`Weight (${unit})`}
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: '#10b981', r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="bodyFat"
                name="Body Fat %"
                stroke="#6366f1"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}

        {/* Recent entries table */}
        {weightEntries.length > 0 && (
          <div className="mt-4 space-y-1 max-h-40 overflow-y-auto">
            {[...weightEntries].reverse().slice(0, 10).map((w) => (
              <div key={w.id} className="flex items-center justify-between text-xs py-1.5 border-b border-gray-800 last:border-0">
                <span className="text-gray-400">{format(parseISO(w.date), 'MMM d, yyyy')}</span>
                <span className="text-white font-medium">{displayWeight(w.weightKg, unit)}</span>
                {w.bodyFatPct && <span className="text-indigo-400">{w.bodyFatPct}% BF</span>}
                <button onClick={() => removeWeight(w.id)} className="text-gray-700 hover:text-rose-400 ml-2">
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Calorie chart */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
        <h3 className="font-semibold text-white mb-4">Daily Calories (Last 14 Days)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={last14}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} />
            <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={calGoal} stroke="#f59e0b" strokeDasharray="4 4"
              label={{ value: 'Goal', fill: '#f59e0b', fontSize: 10 }} />
            <Bar dataKey="calories" name="Calories" fill="#f43f5e" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Workout volume */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
        <h3 className="font-semibold text-white mb-4">Workout Activity (Last 8 Weeks)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={last8Weeks}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="week" tick={{ fill: '#6b7280', fontSize: 11 }} />
            <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="sessions" name="Sessions" fill="#6366f1" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Log weight modal */}
      {showAddWeight && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl w-full max-w-sm border border-gray-700 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-white">Log Weight</h2>
              <button onClick={() => setShowAddWeight(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Date</label>
              <input type="date" value={weightForm.date}
                onChange={(e) => setWeightForm((p) => ({ ...p, date: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Weight ({unit})</label>
              <input type="number" step="0.1" placeholder={`e.g. ${unit === 'lbs' ? '175' : '80'}`}
                value={weightForm.weight}
                onChange={(e) => setWeightForm((p) => ({ ...p, weight: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Body Fat % (optional)</label>
              <input type="number" step="0.1" placeholder="e.g. 18"
                value={weightForm.bodyFat}
                onChange={(e) => setWeightForm((p) => ({ ...p, bodyFat: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <button onClick={handleAddWeight} disabled={!weightForm.weight}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-semibold py-3 rounded-xl transition-colors">
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
