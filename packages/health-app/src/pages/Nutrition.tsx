import { useState } from 'react'
import { format } from 'date-fns'
import { Plus, Trash2, Search, ChevronDown, ChevronUp } from 'lucide-react'
import { useHealth } from '../store/HealthContext'
import { calcMacroTargets } from '../utils/calculations'
import { COMMON_FOODS } from '../utils/workoutAI'
import type { FoodEntry, MealType } from '../types'

const MEALS: { key: MealType; label: string; emoji: string }[] = [
  { key: 'breakfast', label: 'Breakfast', emoji: '🌅' },
  { key: 'lunch', label: 'Lunch', emoji: '☀️' },
  { key: 'dinner', label: 'Dinner', emoji: '🌙' },
  { key: 'snack', label: 'Snacks', emoji: '🍎' },
]

const EMPTY: Omit<FoodEntry, 'id' | 'date'> = {
  name: '', calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, meal: 'breakfast', servingSize: '',
}

export default function Nutrition() {
  const { profile, foodEntries, addFood, removeFood } = useHealth()
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ ...EMPTY })
  const [search, setSearch] = useState('')
  const [expandedMeals, setExpandedMeals] = useState<Set<MealType>>(
    new Set(['breakfast', 'lunch', 'dinner', 'snack']),
  )

  const dayEntries = foodEntries.filter((f) => f.date === date)
  const targets = profile ? calcMacroTargets(profile) : null

  const totals = dayEntries.reduce(
    (acc, f) => ({
      calories: acc.calories + f.calories,
      protein: acc.protein + f.protein,
      carbs: acc.carbs + f.carbs,
      fat: acc.fat + f.fat,
      fiber: acc.fiber + f.fiber,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 },
  )

  const filteredFoods = COMMON_FOODS.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase()),
  )

  function handleAdd() {
    if (!form.name || !form.calories) return
    addFood({
      ...form,
      id: crypto.randomUUID(),
      date,
    })
    setForm({ ...EMPTY })
    setShowAdd(false)
    setSearch('')
  }

  function selectQuickFood(food: (typeof COMMON_FOODS)[0]) {
    setForm((p) => ({ ...p, ...food }))
    setSearch('')
  }

  function toggleMeal(meal: MealType) {
    setExpandedMeals((prev) => {
      const next = new Set(prev)
      next.has(meal) ? next.delete(meal) : next.add(meal)
      return next
    })
  }

  function MacroChip({ label, value, target, color }: {
    label: string; value: number; target?: number; color: string
  }) {
    return (
      <div className={`rounded-lg px-3 py-2 ${color} bg-opacity-10`}>
        <p className="text-xs text-gray-400">{label}</p>
        <p className="font-bold text-white text-sm">{value}g</p>
        {target && <p className="text-xs text-gray-600">/{target}g</p>}
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Nutrition</h1>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="bg-gray-800 border border-gray-700 text-gray-300 text-sm rounded-lg px-3 py-1.5"
        />
      </div>

      {/* Daily summary */}
      <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-2xl font-bold text-white">{totals.calories}</p>
            <p className="text-xs text-gray-400">
              kcal {targets ? `/ ${targets.calories} goal` : 'eaten'}
            </p>
          </div>
          {targets && (
            <div className="text-right">
              <p className={`text-lg font-bold ${totals.calories > targets.calories ? 'text-rose-400' : 'text-emerald-400'}`}>
                {targets.calories - totals.calories > 0
                  ? `${targets.calories - totals.calories} remaining`
                  : `${totals.calories - targets.calories} over`}
              </p>
            </div>
          )}
        </div>

        {targets && (
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden mb-4">
            <div
              className={`h-full rounded-full ${totals.calories > targets.calories ? 'bg-rose-500' : 'bg-emerald-500'}`}
              style={{ width: `${Math.min((totals.calories / targets.calories) * 100, 100)}%` }}
            />
          </div>
        )}

        <div className="grid grid-cols-4 gap-2">
          <MacroChip label="Protein" value={totals.protein} target={targets?.protein} color="bg-indigo-500" />
          <MacroChip label="Carbs" value={totals.carbs} target={targets?.carbs} color="bg-amber-500" />
          <MacroChip label="Fat" value={totals.fat} target={targets?.fat} color="bg-rose-500" />
          <MacroChip label="Fiber" value={totals.fiber} target={targets?.fiber} color="bg-emerald-500" />
        </div>
      </div>

      {/* Add food button */}
      <button
        onClick={() => setShowAdd(true)}
        className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 rounded-xl transition-colors"
      >
        <Plus size={18} /> Add Food
      </button>

      {/* Add food modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-end md:items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl w-full max-w-md border border-gray-700 max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-gray-800 flex items-center justify-between">
              <h2 className="font-bold text-white">Add Food</h2>
              <button onClick={() => { setShowAdd(false); setSearch('') }} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <div className="p-4 space-y-4">
              {/* Quick search */}
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  placeholder="Search common foods…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-8 pr-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
              {search && (
                <div className="bg-gray-800 rounded-lg overflow-hidden max-h-44 overflow-y-auto">
                  {filteredFoods.map((food) => (
                    <button
                      key={food.name}
                      onClick={() => selectQuickFood(food)}
                      className="w-full text-left px-3 py-2 hover:bg-gray-700 text-sm border-b border-gray-700 last:border-0"
                    >
                      <span className="text-white">{food.name}</span>
                      <span className="text-gray-400 ml-2">{food.calories} kcal · P:{food.protein}g</span>
                    </button>
                  ))}
                  {filteredFoods.length === 0 && (
                    <p className="px-3 py-2 text-sm text-gray-500">No match — fill in manually below</p>
                  )}
                </div>
              )}

              <input
                placeholder="Food name *"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />
              <input
                placeholder="Serving size (e.g. 1 cup)"
                value={form.servingSize}
                onChange={(e) => setForm((p) => ({ ...p, servingSize: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
              />

              <div className="grid grid-cols-2 gap-2">
                {([
                  ['Calories (kcal) *', 'calories'],
                  ['Protein (g)', 'protein'],
                  ['Carbs (g)', 'carbs'],
                  ['Fat (g)', 'fat'],
                  ['Fiber (g)', 'fiber'],
                ] as [string, keyof typeof form][]).map(([label, key]) => (
                  <div key={key}>
                    <label className="text-xs text-gray-500 block mb-1">{label}</label>
                    <input
                      type="number"
                      min={0}
                      value={(form[key] as number) || ''}
                      onChange={(e) => setForm((p) => ({ ...p, [key]: +e.target.value }))}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                ))}
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Meal</label>
                  <select
                    value={form.meal}
                    onChange={(e) => setForm((p) => ({ ...p, meal: e.target.value as MealType }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                  >
                    {MEALS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
                  </select>
                </div>
              </div>

              <button
                onClick={handleAdd}
                disabled={!form.name || !form.calories}
                className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-semibold py-3 rounded-xl transition-colors"
              >
                Add to Diary
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Meal sections */}
      {MEALS.map(({ key, label, emoji }) => {
        const entries = dayEntries.filter((f) => f.meal === key)
        const mealCals = entries.reduce((s, f) => s + f.calories, 0)
        const isExpanded = expandedMeals.has(key)

        return (
          <div key={key} className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
            <button
              onClick={() => toggleMeal(key)}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-800 transition-colors"
            >
              <div className="flex items-center gap-2">
                <span>{emoji}</span>
                <span className="font-medium text-white">{label}</span>
                <span className="text-xs text-gray-500">{mealCals > 0 ? `${mealCals} kcal` : ''}</span>
              </div>
              {isExpanded ? <ChevronUp size={16} className="text-gray-500" /> : <ChevronDown size={16} className="text-gray-500" />}
            </button>

            {isExpanded && (
              <div className="border-t border-gray-800">
                {entries.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-gray-600">Nothing logged yet</p>
                ) : (
                  entries.map((f) => (
                    <div key={f.id} className="flex items-center justify-between px-4 py-3 border-b border-gray-800 last:border-0">
                      <div>
                        <p className="text-sm text-white font-medium">{f.name}</p>
                        <p className="text-xs text-gray-500">
                          {f.servingSize && `${f.servingSize} · `}
                          {f.calories} kcal · P:{f.protein}g C:{f.carbs}g F:{f.fat}g
                        </p>
                      </div>
                      <button onClick={() => removeFood(f.id)} className="text-gray-600 hover:text-rose-400 p-1">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
