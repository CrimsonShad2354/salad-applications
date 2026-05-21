import { useState, useEffect } from 'react'
import { User, Key, Calculator } from 'lucide-react'
import { useHealth } from '../store/HealthContext'
import {
  calcBMR, calcTDEE, calcMacroTargets, calcBMI, bmiCategory,
  kgToLbs, lbsToKg, cmToFtIn, ftInToCm, activityLabel,
} from '../utils/calculations'
import type { UserProfile, ActivityLevel, GoalType, WeightUnit } from '../types'

const ACTIVITY_LEVELS: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active', 'very_active']

export default function Profile() {
  const { profile, setProfile } = useHealth()

  const [form, setForm] = useState<{
    name: string; age: string; sex: 'male' | 'female'
    heightFt: string; heightIn: string; heightCm: string
    weightLbs: string; weightKg: string
    targetWeightLbs: string; targetWeightKg: string
    activityLevel: ActivityLevel; goal: GoalType
    weeklyWorkoutDays: string; apiKey: string; weightUnit: WeightUnit
  }>({
    name: profile?.name ?? '',
    age: profile?.age.toString() ?? '',
    sex: profile?.sex ?? 'male',
    heightFt: profile ? Math.floor(profile.heightCm / 30.48).toString() : '',
    heightIn: profile ? Math.round((profile.heightCm / 2.54) % 12).toString() : '',
    heightCm: profile?.heightCm.toString() ?? '',
    weightLbs: profile ? kgToLbs(profile.weightKg).toString() : '',
    weightKg: profile?.weightKg.toString() ?? '',
    targetWeightLbs: profile?.targetWeightKg ? kgToLbs(profile.targetWeightKg).toString() : '',
    targetWeightKg: profile?.targetWeightKg?.toString() ?? '',
    activityLevel: profile?.activityLevel ?? 'moderate',
    goal: profile?.goal ?? 'maintain',
    weeklyWorkoutDays: profile?.weeklyWorkoutDays?.toString() ?? '4',
    apiKey: profile?.apiKey ?? '',
    weightUnit: profile?.weightUnit ?? 'lbs',
  })

  const [saved, setSaved] = useState(false)

  function handleSave() {
    const weightKg = form.weightUnit === 'lbs' ? lbsToKg(+form.weightLbs) : +form.weightKg
    const heightCm = form.weightUnit === 'lbs'
      ? ftInToCm(+form.heightFt, +form.heightIn)
      : +form.heightCm
    const targetKg = form.weightUnit === 'lbs'
      ? (form.targetWeightLbs ? lbsToKg(+form.targetWeightLbs) : undefined)
      : (form.targetWeightKg ? +form.targetWeightKg : undefined)

    const p: UserProfile = {
      name: form.name,
      age: +form.age,
      sex: form.sex,
      heightCm,
      weightKg,
      activityLevel: form.activityLevel,
      goal: form.goal,
      targetWeightKg: targetKg,
      weeklyWorkoutDays: +form.weeklyWorkoutDays,
      apiKey: form.apiKey || undefined,
      weightUnit: form.weightUnit,
    }
    setProfile(p)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const previewProfile: UserProfile | null = (() => {
    const weightKg = form.weightUnit === 'lbs' ? lbsToKg(+form.weightLbs || 70) : (+form.weightKg || 70)
    const heightCm = form.weightUnit === 'lbs'
      ? ftInToCm(+form.heightFt || 5, +form.heightIn || 10)
      : (+form.heightCm || 175)
    if (!form.age) return null
    return {
      name: form.name,
      age: +form.age,
      sex: form.sex,
      heightCm,
      weightKg,
      activityLevel: form.activityLevel,
      goal: form.goal,
      weightUnit: form.weightUnit,
    }
  })()

  const bmr = previewProfile ? Math.round(calcBMR(previewProfile)) : null
  const tdee = previewProfile ? calcTDEE(previewProfile) : null
  const macros = previewProfile ? calcMacroTargets(previewProfile) : null
  const bmi = previewProfile ? calcBMI(previewProfile) : null

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
      <h1 className="text-xl font-bold text-white">Profile & Settings</h1>

      {/* Personal info */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <User size={16} className="text-emerald-400" />
          <h3 className="font-semibold text-white">Personal Info</h3>
        </div>

        <input
          placeholder="Your name"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Age</label>
            <input type="number" min={10} max={100} placeholder="25" value={form.age}
              onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Sex</label>
            <div className="flex gap-2">
              {(['male', 'female'] as const).map((s) => (
                <button key={s} onClick={() => setForm((p) => ({ ...p, sex: s }))}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                    form.sex === s ? 'bg-emerald-500 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'
                  }`}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Unit toggle */}
        <div>
          <label className="text-xs text-gray-500 block mb-2">Units</label>
          <div className="flex gap-2">
            {(['lbs', 'kg'] as WeightUnit[]).map((u) => (
              <button key={u} onClick={() => setForm((p) => ({ ...p, weightUnit: u }))}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  form.weightUnit === u ? 'bg-emerald-500 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                {u === 'lbs' ? 'Imperial (lbs / ft)' : 'Metric (kg / cm)'}
              </button>
            ))}
          </div>
        </div>

        {/* Height */}
        {form.weightUnit === 'lbs' ? (
          <div>
            <label className="text-xs text-gray-500 block mb-1">Height</label>
            <div className="flex gap-2">
              <div className="flex-1">
                <input type="number" min={4} max={8} placeholder="5" value={form.heightFt}
                  onChange={(e) => setForm((p) => ({ ...p, heightFt: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
                <span className="text-xs text-gray-500 ml-1">ft</span>
              </div>
              <div className="flex-1">
                <input type="number" min={0} max={11} placeholder="10" value={form.heightIn}
                  onChange={(e) => setForm((p) => ({ ...p, heightIn: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
                <span className="text-xs text-gray-500 ml-1">in</span>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <label className="text-xs text-gray-500 block mb-1">Height (cm)</label>
            <input type="number" placeholder="175" value={form.heightCm}
              onChange={(e) => setForm((p) => ({ ...p, heightCm: e.target.value }))}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        )}

        {/* Weight */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 block mb-1">
              Current Weight ({form.weightUnit})
            </label>
            {form.weightUnit === 'lbs' ? (
              <input type="number" step="0.1" placeholder="175" value={form.weightLbs}
                onChange={(e) => setForm((p) => ({ ...p, weightLbs: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            ) : (
              <input type="number" step="0.1" placeholder="80" value={form.weightKg}
                onChange={(e) => setForm((p) => ({ ...p, weightKg: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            )}
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">
              Target Weight ({form.weightUnit})
            </label>
            {form.weightUnit === 'lbs' ? (
              <input type="number" step="0.1" placeholder="160" value={form.targetWeightLbs}
                onChange={(e) => setForm((p) => ({ ...p, targetWeightLbs: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            ) : (
              <input type="number" step="0.1" placeholder="75" value={form.targetWeightKg}
                onChange={(e) => setForm((p) => ({ ...p, targetWeightKg: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            )}
          </div>
        </div>
      </div>

      {/* Goals & activity */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 space-y-4">
        <h3 className="font-semibold text-white">Fitness Goals</h3>

        <div>
          <label className="text-xs text-gray-500 block mb-2">Goal</label>
          <div className="grid grid-cols-3 gap-2">
            {([
              { key: 'lose', label: 'Lose Weight', emoji: '🔥' },
              { key: 'maintain', label: 'Maintain', emoji: '⚖️' },
              { key: 'gain', label: 'Build Muscle', emoji: '💪' },
            ] as const).map(({ key, label, emoji }) => (
              <button key={key} onClick={() => setForm((p) => ({ ...p, goal: key }))}
                className={`flex flex-col items-center py-3 px-2 rounded-xl text-xs font-medium transition-colors ${
                  form.goal === key
                    ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300'
                    : 'bg-gray-800 border border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <span className="text-xl mb-1">{emoji}</span>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs text-gray-500 block mb-2">Activity Level</label>
          <select value={form.activityLevel}
            onChange={(e) => setForm((p) => ({ ...p, activityLevel: e.target.value as ActivityLevel }))}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
          >
            {ACTIVITY_LEVELS.map((l) => (
              <option key={l} value={l}>{activityLabel(l)}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs text-gray-500 block mb-1">Workout Days Per Week</label>
          <input type="number" min={0} max={7} value={form.weeklyWorkoutDays}
            onChange={(e) => setForm((p) => ({ ...p, weeklyWorkoutDays: e.target.value }))}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Calculated stats */}
      {previewProfile && bmr && tdee && macros && bmi && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Calculator size={16} className="text-indigo-400" />
            <h3 className="font-semibold text-white">Your Calculated Stats</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'BMR', value: `${bmr} kcal`, sub: 'at rest' },
              { label: 'TDEE', value: `${tdee} kcal`, sub: 'maintenance' },
              { label: 'Daily Goal', value: `${macros.calories} kcal`, sub: form.goal },
              { label: 'BMI', value: `${bmi}`, sub: bmiCategory(bmi) },
            ].map((s) => (
              <div key={s.label} className="bg-gray-800 rounded-lg p-3 text-center">
                <p className="text-lg font-bold text-white">{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
                <p className="text-xs text-gray-600">{s.sub}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-2 mt-3">
            {[
              { label: 'Protein', value: `${macros.protein}g`, color: 'text-indigo-400' },
              { label: 'Carbs', value: `${macros.carbs}g`, color: 'text-amber-400' },
              { label: 'Fat', value: `${macros.fat}g`, color: 'text-rose-400' },
              { label: 'Fiber', value: `${macros.fiber}g`, color: 'text-emerald-400' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className={`font-bold text-sm ${s.color}`}>{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* API Key */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Key size={16} className="text-sky-400" />
          <h3 className="font-semibold text-white">AI Coach (Anthropic API Key)</h3>
        </div>
        <p className="text-xs text-gray-500">
          Get a free API key at{' '}
          <span className="text-sky-400">console.anthropic.com</span> to enable AI coaching.
          Your key is stored only on this device.
        </p>
        <input
          type="password"
          placeholder="sk-ant-..."
          value={form.apiKey}
          onChange={(e) => setForm((p) => ({ ...p, apiKey: e.target.value }))}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500 font-mono"
        />
        {form.apiKey && (
          <p className="text-xs text-emerald-400">✓ API key set — AI Coach is enabled</p>
        )}
      </div>

      <button
        onClick={handleSave}
        disabled={!form.name || !form.age}
        className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-semibold py-3 rounded-xl transition-colors text-sm"
      >
        {saved ? '✓ Saved!' : 'Save Profile'}
      </button>
    </div>
  )
}
