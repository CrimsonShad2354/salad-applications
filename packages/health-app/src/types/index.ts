export type Sex = 'male' | 'female'
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
export type GoalType = 'lose' | 'maintain' | 'gain'
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'
export type WorkoutType = 'strength' | 'cardio' | 'basketball' | 'hiit' | 'flexibility' | 'other'
export type WeightUnit = 'lbs' | 'kg'
export type HeightUnit = 'ft' | 'cm'

export interface UserProfile {
  name: string
  age: number
  sex: Sex
  heightCm: number
  weightKg: number
  activityLevel: ActivityLevel
  goal: GoalType
  targetWeightKg?: number
  weeklyWorkoutDays?: number
  apiKey?: string
  weightUnit: WeightUnit
}

export interface FoodEntry {
  id: string
  date: string
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
  meal: MealType
  servingSize?: string
}

export interface ExerciseSet {
  reps: number
  weightLbs: number
  completed: boolean
}

export interface Exercise {
  id: string
  name: string
  muscleGroup?: string
  sets: ExerciseSet[]
  notes?: string
}

export interface WorkoutSession {
  id: string
  date: string
  type: WorkoutType
  name: string
  exercises: Exercise[]
  durationMin: number
  distanceKm?: number
  avgHeartRate?: number
  caloriesBurned?: number
  notes: string
  rating: 1 | 2 | 3 | 4 | 5
}

export interface WeightEntry {
  id: string
  date: string
  weightKg: number
  bodyFatPct?: number
}

export interface HealthGoal {
  id: string
  type: 'weight' | 'calories' | 'protein' | 'workouts_per_week' | 'steps' | 'water_oz' | 'custom'
  name: string
  target: number
  unit: string
  current: number
  deadline?: string
  completed: boolean
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface DailyNutrition {
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
}

export interface MacroTargets {
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
}
