import { useState } from 'react'
import { format, isToday, parseISO } from 'date-fns'
import { Plus, Trash2, ChevronDown, ChevronUp, Star, Clock, Flame, Dumbbell, Zap } from 'lucide-react'
import { useHealth } from '../store/HealthContext'
import { getProgressionSuggestion, WORKOUT_TEMPLATES, buildNextWorkout } from '../utils/workoutAI'
import type { WorkoutSession, WorkoutType, Exercise, ExerciseSet } from '../types'

const TYPE_COLORS: Record<WorkoutType, string> = {
  strength: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
  cardio: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  basketball: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  hiit: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
  flexibility: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
  other: 'bg-gray-500/10 text-gray-400 border-gray-500/30',
}

const TYPE_ICONS: Record<WorkoutType, React.ElementType> = {
  strength: Dumbbell,
  cardio: Zap,
  basketball: Star,
  hiit: Flame,
  flexibility: Clock,
  other: Dumbbell,
}

function newExercise(): Exercise {
  return {
    id: crypto.randomUUID(),
    name: '',
    sets: [{ reps: 10, weightLbs: 0, completed: false }],
  }
}

function newSet(): ExerciseSet {
  return { reps: 10, weightLbs: 0, completed: false }
}

export default function Workouts() {
  const { workouts, addWorkout, removeWorkout } = useHealth()
  const [showLog, setShowLog] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [showSuggestion, setShowSuggestion] = useState<string | null>(null)

  const [form, setForm] = useState<{
    type: WorkoutType
    name: string
    durationMin: number
    distanceKm: string
    caloriesBurned: string
    avgHeartRate: string
    notes: string
    rating: 1 | 2 | 3 | 4 | 5
    exercises: Exercise[]
    date: string
  }>({
    type: 'strength',
    name: '',
    durationMin: 60,
    distanceKm: '',
    caloriesBurned: '',
    avgHeartRate: '',
    notes: '',
    rating: 4,
    exercises: [newExercise()],
    date: format(new Date(), 'yyyy-MM-dd'),
  })

  const sorted = [...workouts].sort((a, b) => b.date.localeCompare(a.date))
  const lastStrengthWorkout = sorted.find((w) => w.type === 'strength' && w.exercises.length > 0)

  function applyTemplate(name: string, exercises: string[]) {
    setForm((p) => ({
      ...p,
      name,
      exercises: exercises.map((n) => ({ id: crypto.randomUUID(), name: n, sets: [{ reps: 10, weightLbs: 0, completed: false }] })),
    }))
  }

  function applyNextWorkout() {
    if (!lastStrengthWorkout) return
    const next = buildNextWorkout(workouts, lastStrengthWorkout)
    setForm((p) => ({
      ...p,
      type: 'strength',
      name: lastStrengthWorkout.name + ' (Progressive)',
      exercises: next.exercises.map((e) => ({
        id: crypto.randomUUID(),
        name: e.name,
        muscleGroup: e.muscleGroup,
        sets: e.sets,
      })),
    }))
    setShowLog(true)
  }

  function addExercise() {
    setForm((p) => ({ ...p, exercises: [...p.exercises, newExercise()] }))
  }

  function removeExercise(idx: number) {
    setForm((p) => ({ ...p, exercises: p.exercises.filter((_, i) => i !== idx) }))
  }

  function updateExercise(idx: number, update: Partial<Exercise>) {
    setForm((p) => ({
      ...p,
      exercises: p.exercises.map((e, i) => (i === idx ? { ...e, ...update } : e)),
    }))
  }

  function addSet(exIdx: number) {
    setForm((p) => ({
      ...p,
      exercises: p.exercises.map((e, i) =>
        i === exIdx ? { ...e, sets: [...e.sets, newSet()] } : e,
      ),
    }))
  }

  function updateSet(exIdx: number, setIdx: number, update: Partial<ExerciseSet>) {
    setForm((p) => ({
      ...p,
      exercises: p.exercises.map((e, i) =>
        i === exIdx
          ? { ...e, sets: e.sets.map((s, j) => (j === setIdx ? { ...s, ...update } : s)) }
          : e,
      ),
    }))
  }

  function removeSet(exIdx: number, setIdx: number) {
    setForm((p) => ({
      ...p,
      exercises: p.exercises.map((e, i) =>
        i === exIdx ? { ...e, sets: e.sets.filter((_, j) => j !== setIdx) } : e,
      ),
    }))
  }

  function handleSave() {
    if (!form.name) return
    const session: WorkoutSession = {
      id: crypto.randomUUID(),
      date: form.date,
      type: form.type,
      name: form.name,
      exercises: form.type === 'strength' || form.type === 'hiit' ? form.exercises.filter((e) => e.name) : [],
      durationMin: form.durationMin,
      distanceKm: form.distanceKm ? +form.distanceKm : undefined,
      avgHeartRate: form.avgHeartRate ? +form.avgHeartRate : undefined,
      caloriesBurned: form.caloriesBurned ? +form.caloriesBurned : undefined,
      notes: form.notes,
      rating: form.rating,
    }
    addWorkout(session)
    setShowLog(false)
    setForm({
      type: 'strength', name: '', durationMin: 60, distanceKm: '', caloriesBurned: '',
      avgHeartRate: '', notes: '', rating: 4, exercises: [newExercise()],
      date: format(new Date(), 'yyyy-MM-dd'),
    })
  }

  const isStrengthLike = form.type === 'strength' || form.type === 'hiit'

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Workouts</h1>
        <button
          onClick={() => setShowLog(true)}
          className="flex items-center gap-1.5 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
        >
          <Plus size={16} /> Log Workout
        </button>
      </div>

      {/* Smart suggestion */}
      {lastStrengthWorkout && (
        <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Zap size={16} className="text-indigo-400" />
            <span className="text-sm font-semibold text-indigo-300">AI Next Workout</span>
          </div>
          <p className="text-xs text-gray-400 mb-3">
            Based on your last {lastStrengthWorkout.name} session, here's your progressive overload plan.
          </p>
          <button
            onClick={applyNextWorkout}
            className="text-xs bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1.5 rounded-lg font-medium transition-colors"
          >
            Load Next Workout
          </button>
        </div>
      )}

      {/* Log modal */}
      {showLog && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-end md:items-center justify-center p-4">
          <div className="bg-gray-900 rounded-2xl w-full max-w-2xl border border-gray-700 max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-gray-800 flex items-center justify-between sticky top-0 bg-gray-900 z-10">
              <h2 className="font-bold text-white">Log Workout</h2>
              <button onClick={() => setShowLog(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <div className="p-4 space-y-4">
              {/* Templates */}
              <div>
                <p className="text-xs text-gray-500 mb-2 font-medium uppercase tracking-wide">Quick Templates</p>
                <div className="flex flex-wrap gap-2">
                  {[...WORKOUT_TEMPLATES.strength, ...WORKOUT_TEMPLATES.cardio, ...WORKOUT_TEMPLATES.hiit].map((t) => (
                    <button
                      key={t.name}
                      onClick={() => { applyTemplate(t.name, t.exercises); setForm((p) => ({ ...p, type: t.type })) }}
                      className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-2.5 py-1.5 rounded-lg transition-colors"
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm((p) => ({ ...p, type: e.target.value as WorkoutType }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    {(['strength', 'cardio', 'basketball', 'hiit', 'flexibility', 'other'] as WorkoutType[]).map((t) => (
                      <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <input
                placeholder="Workout name *"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
              />

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Duration (min)</label>
                  <input type="number" min={1} value={form.durationMin}
                    onChange={(e) => setForm((p) => ({ ...p, durationMin: +e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1">Calories burned</label>
                  <input type="number" placeholder="est." value={form.caloriesBurned}
                    onChange={(e) => setForm((p) => ({ ...p, caloriesBurned: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                {(form.type === 'cardio' || form.type === 'basketball') && (
                  <>
                    <div>
                      <label className="text-xs text-gray-500 block mb-1">Distance (km)</label>
                      <input type="number" step="0.1" placeholder="optional" value={form.distanceKm}
                        onChange={(e) => setForm((p) => ({ ...p, distanceKm: e.target.value }))}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 block mb-1">Avg Heart Rate</label>
                      <input type="number" placeholder="bpm" value={form.avgHeartRate}
                        onChange={(e) => setForm((p) => ({ ...p, avgHeartRate: e.target.value }))}
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Exercises (for strength/hiit) */}
              {isStrengthLike && (
                <div className="space-y-3">
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Exercises & Sets</p>
                  {form.exercises.map((ex, exIdx) => {
                    const suggestion = ex.name ? getProgressionSuggestion(workouts, ex.name) : null
                    return (
                      <div key={ex.id} className="bg-gray-800 rounded-xl p-3 space-y-2">
                        <div className="flex gap-2">
                          <input
                            placeholder="Exercise name"
                            value={ex.name}
                            onChange={(e) => updateExercise(exIdx, { name: e.target.value })}
                            className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                          />
                          <button onClick={() => removeExercise(exIdx)} className="text-gray-600 hover:text-rose-400 px-2">
                            <Trash2 size={14} />
                          </button>
                        </div>
                        {suggestion && (
                          <p className="text-xs text-indigo-300 bg-indigo-500/10 rounded-lg px-2 py-1">
                            💡 Last: {suggestion.currentWeight} lbs → Suggested: <strong>{suggestion.suggestedWeight} lbs</strong>
                          </p>
                        )}
                        <div className="space-y-1">
                          <div className="grid grid-cols-12 gap-1 text-xs text-gray-500 px-1">
                            <span className="col-span-2">Set</span>
                            <span className="col-span-4">Reps</span>
                            <span className="col-span-4">Weight (lbs)</span>
                            <span className="col-span-2">Done</span>
                          </div>
                          {ex.sets.map((s, setIdx) => (
                            <div key={setIdx} className="grid grid-cols-12 gap-1 items-center">
                              <span className="col-span-2 text-xs text-gray-500 text-center">{setIdx + 1}</span>
                              <input type="number" min={1} value={s.reps}
                                onChange={(e) => updateSet(exIdx, setIdx, { reps: +e.target.value })}
                                className="col-span-4 bg-gray-700 border border-gray-600 rounded px-2 py-1.5 text-sm text-white text-center focus:outline-none focus:border-indigo-500"
                              />
                              <input type="number" min={0} step={2.5} value={s.weightLbs}
                                onChange={(e) => updateSet(exIdx, setIdx, { weightLbs: +e.target.value })}
                                className="col-span-4 bg-gray-700 border border-gray-600 rounded px-2 py-1.5 text-sm text-white text-center focus:outline-none focus:border-indigo-500"
                              />
                              <div className="col-span-2 flex justify-center gap-1">
                                <input type="checkbox" checked={s.completed}
                                  onChange={(e) => updateSet(exIdx, setIdx, { completed: e.target.checked })}
                                  className="accent-indigo-500 w-4 h-4"
                                />
                                {ex.sets.length > 1 && (
                                  <button onClick={() => removeSet(exIdx, setIdx)} className="text-gray-600 hover:text-rose-400">
                                    <Trash2 size={10} />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                        <button onClick={() => addSet(exIdx)}
                          className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                          <Plus size={12} /> Add Set
                        </button>

                        <div>
                          <input placeholder="Notes for this exercise (optional)"
                            value={ex.notes ?? ''}
                            onChange={(e) => updateExercise(exIdx, { notes: e.target.value })}
                            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>
                    )
                  })}
                  <button onClick={addExercise}
                    className="flex items-center gap-1.5 text-sm text-indigo-400 hover:text-indigo-300">
                    <Plus size={14} /> Add Exercise
                  </button>
                </div>
              )}

              <textarea
                placeholder="Session notes (how it felt, PRs, etc.)"
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                rows={2}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 resize-none"
              />

              <div>
                <p className="text-xs text-gray-500 mb-2">Session Rating</p>
                <div className="flex gap-2">
                  {([1, 2, 3, 4, 5] as const).map((n) => (
                    <button key={n} onClick={() => setForm((p) => ({ ...p, rating: n }))}
                      className={`text-xl transition-colors ${n <= form.rating ? 'text-amber-400' : 'text-gray-700 hover:text-gray-500'}`}>
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={handleSave} disabled={!form.name}
                className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 text-white font-semibold py-3 rounded-xl transition-colors">
                Save Workout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Workout list */}
      <div className="space-y-3">
        {sorted.length === 0 && (
          <div className="text-center py-12 text-gray-600">
            <Dumbbell size={40} className="mx-auto mb-3 opacity-30" />
            <p>No workouts logged yet.</p>
            <p className="text-sm mt-1">Tap "Log Workout" to get started.</p>
          </div>
        )}
        {sorted.map((w) => {
          const Icon = TYPE_ICONS[w.type]
          const isExpanded = expandedId === w.id
          return (
            <div key={w.id} className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
              <button
                className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-800 transition-colors"
                onClick={() => setExpandedId(isExpanded ? null : w.id)}
              >
                <div className={`p-2 rounded-lg border ${TYPE_COLORS[w.type]}`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white text-sm truncate">{w.name}</p>
                  <p className="text-xs text-gray-500">
                    {isToday(parseISO(w.date)) ? 'Today' : format(parseISO(w.date), 'MMM d, yyyy')}
                    {' · '}{w.durationMin} min
                    {w.caloriesBurned ? ` · ${w.caloriesBurned} kcal` : ''}
                    {w.exercises.length > 0 ? ` · ${w.exercises.length} exercises` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-amber-400">{'★'.repeat(w.rating)}</span>
                  {isExpanded ? <ChevronUp size={16} className="text-gray-500" /> : <ChevronDown size={16} className="text-gray-500" />}
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-gray-800 p-4 space-y-3">
                  {w.exercises.length > 0 && (
                    <div className="space-y-2">
                      {w.exercises.map((ex) => (
                        <div key={ex.id}>
                          <p className="text-sm font-medium text-white mb-1">{ex.name}</p>
                          <div className="flex flex-wrap gap-1.5">
                            {ex.sets.map((s, i) => (
                              <span key={i}
                                className={`text-xs px-2 py-0.5 rounded-full border ${s.completed ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300' : 'bg-gray-800 border-gray-700 text-gray-500'}`}
                              >
                                {s.reps}×{s.weightLbs}lbs
                              </span>
                            ))}
                          </div>
                          {ex.notes && <p className="text-xs text-gray-500 mt-1 italic">{ex.notes}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                  {w.notes && <p className="text-sm text-gray-400 italic">"{w.notes}"</p>}
                  {/* Progression suggestions */}
                  {w.type === 'strength' && w.exercises.length > 0 && (
                    <div>
                      <button
                        onClick={() => setShowSuggestion(showSuggestion === w.id ? null : w.id)}
                        className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                      >
                        <Zap size={12} /> {showSuggestion === w.id ? 'Hide' : 'View'} next workout suggestions
                      </button>
                      {showSuggestion === w.id && (
                        <div className="mt-2 space-y-1">
                          {w.exercises.map((ex) => {
                            const s = getProgressionSuggestion(workouts, ex.name)
                            if (!s) return null
                            return (
                              <div key={ex.id} className="text-xs bg-indigo-500/10 rounded-lg px-3 py-2">
                                <span className="text-white font-medium">{ex.name}:</span>{' '}
                                <span className="text-indigo-300">{s.suggestedWeight} lbs × {s.suggestedSets} sets × {s.suggestedReps} reps</span>
                                <p className="text-gray-500 mt-0.5">{s.note}</p>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )}
                  <button onClick={() => removeWorkout(w.id)} className="text-xs text-gray-600 hover:text-rose-400 flex items-center gap-1">
                    <Trash2 size={12} /> Delete workout
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
