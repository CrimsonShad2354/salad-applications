import { useState } from 'react'
import { Target, Plus, Trash2, CheckCircle, Circle } from 'lucide-react'
import { useHealth } from '../store/HealthContext'
import { calcMacroTargets } from '../utils/calculations'
import type { HealthGoal } from '../types'

const GOAL_PRESETS = [
  { type: 'calories', name: 'Daily Calorie Goal', unit: 'kcal' },
  { type: 'protein', name: 'Daily Protein Goal', unit: 'g' },
  { type: 'workouts_per_week', name: 'Weekly Workouts', unit: 'sessions' },
  { type: 'weight', name: 'Target Weight', unit: 'lbs' },
  { type: 'water_oz', name: 'Daily Water Intake', unit: 'oz' },
  { type: 'steps', name: 'Daily Steps', unit: 'steps' },
  { type: 'custom', name: 'Custom Goal', unit: '' },
] as const

const GOAL_COLORS: Record<string, string> = {
  calories: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
  protein: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400',
  workouts_per_week: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
  weight: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
  water_oz: 'bg-sky-500/10 border-sky-500/30 text-sky-400',
  steps: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
  custom: 'bg-gray-500/10 border-gray-500/30 text-gray-400',
}

export default function Goals() {
  const { profile, goals, addGoal, updateGoal, removeGoal } = useHealth()
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({
    type: 'calories' as HealthGoal['type'],
    name: 'Daily Calorie Goal',
    target: 2000,
    unit: 'kcal',
    current: 0,
    deadline: '',
  })

  const targets = profile ? calcMacroTargets(profile) : null

  function handlePreset(preset: (typeof GOAL_PRESETS)[number]) {
    let target = 0
    if (preset.type === 'calories' && targets) target = targets.calories
    if (preset.type === 'protein' && targets) target = targets.protein
    if (preset.type === 'workouts_per_week') target = 4
    if (preset.type === 'water_oz') target = 64
    if (preset.type === 'steps') target = 10000
    if (preset.type === 'weight' && profile) target = Math.round(profile.weightKg * 2.20462)
    setForm({ type: preset.type, name: preset.name, target, unit: preset.unit, current: 0, deadline: '' })
  }

  function handleSave() {
    if (!form.name || !form.target) return
    addGoal({
      id: crypto.randomUUID(),
      ...form,
      completed: false,
    })
    setShowAdd(false)
  }

  function toggleComplete(goal: HealthGoal) {
    updateGoal({ ...goal, completed: !goal.completed })
  }

  function updateCurrent(goal: HealthGoal, value: number) {
    updateGoal({ ...goal, current: value, completed: value >= goal.target })
  }

  const active = goals.filter((g) => !g.completed)
  const done = goals.filter((g) => g.completed)

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Goals</h1>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
        >
          <Plus size={16} /> Add Goal
        </button>
      </div>

      {/* Suggested from profile */}
      {targets && goals.length === 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
          <p className="text-sm font-semibold text-amber-300 mb-1">Suggested from your profile</p>
          <p className="text-xs text-gray-400 mb-3">
            Based on your stats and {profile?.goal} goal, here are your recommended targets:
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
            {[
              { label: 'Calories', value: `${targets.calories} kcal` },
              { label: 'Protein', value: `${targets.protein}g` },
              { label: 'Carbs', value: `${targets.carbs}g` },
              { label: 'Fat', value: `${targets.fat}g` },
            ].map((s) => (
              <div key={s.label} className="bg-gray-900 rounded-lg p-2 text-center">
                <p className="text-white font-bold text-sm">{s.value}</p>
                <p className="text-gray-500 text-xs">{s.label}</p>
              </div>
            ))}
          </div>
          <button
            onClick={() => {
              ;[
                { type: 'calories' as const, name: 'Daily Calories', target: targets.calories, unit: 'kcal' },
                { type: 'protein' as const, name: 'Daily Protein', target: targets.protein, unit: 'g' },
                { type: 'workouts_per_week' as const, name: 'Weekly Workouts', target: 4, unit: 'sessions' },
                { type: 'water_oz' as const, name: 'Daily Water', target: 64, unit: 'oz' },
              ].forEach((g) => addGoal({ ...g, id: crypto.randomUUID(), current: 0, completed: false }))
            }}
            className="text-xs bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg font-medium transition-colors"
          >
            Add All Suggested Goals
          </button>
        </div>
      )}

      {/* Active goals */}
      {active.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Active Goals</p>
          {active.map((goal) => {
            const pct = Math.min((goal.current / goal.target) * 100, 100)
            return (
              <div key={goal.id} className={`rounded-xl border p-4 space-y-3 ${GOAL_COLORS[goal.type]}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">{goal.name}</p>
                    {goal.deadline && (
                      <p className="text-xs text-gray-500">Deadline: {goal.deadline}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toggleComplete(goal)} className="hover:opacity-80">
                      <Circle size={18} className="text-gray-600" />
                    </button>
                    <button onClick={() => removeGoal(goal.id)} className="text-gray-600 hover:text-rose-400">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400">{goal.current} / {goal.target} {goal.unit}</span>
                    <span className="text-gray-400">{Math.round(pct)}%</span>
                  </div>
                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-current opacity-70 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">Update progress:</span>
                  <input
                    type="number"
                    min={0}
                    max={goal.target * 2}
                    step={goal.type === 'weight' ? 0.1 : 1}
                    value={goal.current}
                    onChange={(e) => updateCurrent(goal, +e.target.value)}
                    className="bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs text-white w-24 focus:outline-none focus:border-current"
                  />
                  <span className="text-xs text-gray-500">{goal.unit}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Completed goals */}
      {done.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Completed 🎉</p>
          {done.map((goal) => (
            <div key={goal.id} className="bg-gray-900 border border-gray-800 rounded-xl p-3 flex items-center justify-between opacity-60">
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-emerald-500" />
                <div>
                  <p className="text-sm font-medium text-white">{goal.name}</p>
                  <p className="text-xs text-gray-500">{goal.target} {goal.unit}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => toggleComplete(goal)} className="text-xs text-gray-600 hover:text-gray-400">
                  Reopen
                </button>
                <button onClick={() => removeGoal(goal.id)} className="text-gray-600 hover:text-rose-400">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {goals.length === 0 && !targets && (
        <div className="text-center py-12 text-gray-600">
          <Target size={40} className="mx-auto mb-3 opacity-30" />
          <p>No goals set yet.</p>
          <p className="text-sm mt-1">Set up your profile first for personalized suggestions.</p>
        </div>
      )}

      {/* Add goal modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl w-full max-w-md border border-gray-700 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-white">Add Goal</h2>
              <button onClick={() => setShowAdd(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <div className="flex flex-wrap gap-2">
              {GOAL_PRESETS.map((p) => (
                <button key={p.type} onClick={() => handlePreset(p)}
                  className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                    form.type === p.type
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                      : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <input placeholder="Goal name" value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Target</label>
                  <input type="number" value={form.target}
                    onChange={(e) => setForm((p) => ({ ...p, target: +e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Unit</label>
                  <input value={form.unit} onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Deadline (optional)</label>
                <input type="date" value={form.deadline}
                  onChange={(e) => setForm((p) => ({ ...p, deadline: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <button onClick={handleSave} disabled={!form.name || !form.target}
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-semibold py-3 rounded-xl transition-colors">
              Add Goal
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
