import type { UserProfile, MacroTargets } from '../types'

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
}

export function calcBMR(profile: UserProfile): number {
  const { weightKg, heightCm, age, sex } = profile
  if (sex === 'male') {
    return 10 * weightKg + 6.25 * heightCm - 5 * age + 5
  }
  return 10 * weightKg + 6.25 * heightCm - 5 * age - 161
}

export function calcTDEE(profile: UserProfile): number {
  return Math.round(calcBMR(profile) * ACTIVITY_MULTIPLIERS[profile.activityLevel])
}

export function calcMacroTargets(profile: UserProfile): MacroTargets {
  const tdee = calcTDEE(profile)
  let calories = tdee
  if (profile.goal === 'lose') calories = tdee - 500
  if (profile.goal === 'gain') calories = tdee + 300

  const proteinG = Math.round(profile.weightKg * 2.2)
  const fatG = Math.round((calories * 0.25) / 9)
  const carbsG = Math.round((calories - proteinG * 4 - fatG * 9) / 4)
  const fiberG = profile.sex === 'male' ? 38 : 25

  return { calories, protein: proteinG, carbs: carbsG, fat: fatG, fiber: fiberG }
}

export function calcBMI(profile: UserProfile): number {
  const heightM = profile.heightCm / 100
  return +(profile.weightKg / (heightM * heightM)).toFixed(1)
}

export function bmiCategory(bmi: number): string {
  if (bmi < 18.5) return 'Underweight'
  if (bmi < 25) return 'Normal'
  if (bmi < 30) return 'Overweight'
  return 'Obese'
}

export function kgToLbs(kg: number): number {
  return +(kg * 2.20462).toFixed(1)
}

export function lbsToKg(lbs: number): number {
  return +(lbs / 2.20462).toFixed(2)
}

export function cmToFtIn(cm: number): string {
  const totalIn = cm / 2.54
  const ft = Math.floor(totalIn / 12)
  const inches = Math.round(totalIn % 12)
  return `${ft}'${inches}"`
}

export function ftInToCm(feet: number, inches: number): number {
  return Math.round((feet * 12 + inches) * 2.54)
}

export function displayWeight(kg: number, unit: 'lbs' | 'kg'): string {
  if (unit === 'lbs') return `${kgToLbs(kg)} lbs`
  return `${kg} kg`
}

export function activityLabel(level: string): string {
  const labels: Record<string, string> = {
    sedentary: 'Sedentary (desk job, little exercise)',
    light: 'Lightly Active (1-3 days/week)',
    moderate: 'Moderately Active (3-5 days/week)',
    active: 'Very Active (6-7 days/week)',
    very_active: 'Extremely Active (physical job + training)',
  }
  return labels[level] ?? level
}
