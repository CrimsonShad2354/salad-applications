import type { WorkoutSession, Exercise, ExerciseSet } from '../types'

export interface ProgressionSuggestion {
  exerciseName: string
  currentWeight: number
  suggestedWeight: number
  suggestedSets: number
  suggestedReps: number
  note: string
}

function lastSessionForExercise(
  workouts: WorkoutSession[],
  exerciseName: string,
): Exercise | null {
  const sorted = [...workouts].sort((a, b) => b.date.localeCompare(a.date))
  for (const w of sorted) {
    const ex = w.exercises.find(
      (e) => e.name.toLowerCase() === exerciseName.toLowerCase(),
    )
    if (ex) return ex
  }
  return null
}

export function getProgressionSuggestion(
  workouts: WorkoutSession[],
  exerciseName: string,
): ProgressionSuggestion | null {
  const last = lastSessionForExercise(workouts, exerciseName)
  if (!last || last.sets.length === 0) return null

  const completedSets = last.sets.filter((s) => s.completed)
  const maxWeight = Math.max(...last.sets.map((s) => s.weightLbs))
  const avgReps =
    completedSets.reduce((sum, s) => sum + s.reps, 0) / (completedSets.length || 1)
  const allCompleted = completedSets.length === last.sets.length

  let suggestedWeight = maxWeight
  let note = ''

  if (allCompleted && avgReps >= last.sets[0].reps) {
    suggestedWeight = +(maxWeight * 1.05).toFixed(0)
    note = `Great job completing all sets! Increase weight by ~5% to keep progressing.`
  } else if (completedSets.length < last.sets.length) {
    suggestedWeight = maxWeight
    note = `Focus on completing all ${last.sets.length} sets before increasing weight.`
  } else {
    suggestedWeight = +(maxWeight * 1.025).toFixed(0)
    note = `Solid session. Small weight increase to continue progressive overload.`
  }

  return {
    exerciseName,
    currentWeight: maxWeight,
    suggestedWeight,
    suggestedSets: last.sets.length,
    suggestedReps: last.sets[0]?.reps ?? 8,
    note,
  }
}

export function buildNextWorkout(
  workouts: WorkoutSession[],
  lastWorkout: WorkoutSession,
): { exercises: { name: string; sets: ExerciseSet[]; muscleGroup?: string }[] } {
  return {
    exercises: lastWorkout.exercises.map((ex) => {
      const prog = getProgressionSuggestion(workouts, ex.name)
      const weight = prog ? prog.suggestedWeight : (ex.sets[0]?.weightLbs ?? 0)
      const reps = ex.sets[0]?.reps ?? 8
      return {
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        sets: Array.from({ length: ex.sets.length }, () => ({
          reps,
          weightLbs: weight,
          completed: false,
        })),
      }
    }),
  }
}

export const WORKOUT_TEMPLATES: Record<
  string,
  { name: string; type: 'strength' | 'cardio' | 'hiit'; exercises: string[] }[]
> = {
  strength: [
    {
      name: 'Push Day (Chest / Shoulders / Triceps)',
      type: 'strength',
      exercises: ['Bench Press', 'Incline Dumbbell Press', 'Overhead Press', 'Lateral Raise', 'Tricep Pushdown', 'Skull Crushers'],
    },
    {
      name: 'Pull Day (Back / Biceps)',
      type: 'strength',
      exercises: ['Deadlift', 'Pull-Up', 'Barbell Row', 'Seated Cable Row', 'Face Pull', 'Barbell Curl', 'Hammer Curl'],
    },
    {
      name: 'Leg Day',
      type: 'strength',
      exercises: ['Squat', 'Romanian Deadlift', 'Leg Press', 'Leg Curl', 'Leg Extension', 'Calf Raise'],
    },
    {
      name: 'Full Body',
      type: 'strength',
      exercises: ['Squat', 'Bench Press', 'Barbell Row', 'Overhead Press', 'Romanian Deadlift'],
    },
  ],
  cardio: [
    { name: 'Steady State Run', type: 'cardio', exercises: [] },
    { name: 'Interval Run', type: 'cardio', exercises: [] },
    { name: 'Cycling', type: 'cardio', exercises: [] },
    { name: 'Swimming', type: 'cardio', exercises: [] },
    { name: 'Basketball Session', type: 'cardio', exercises: [] },
  ],
  hiit: [
    {
      name: 'HIIT Circuit',
      type: 'hiit',
      exercises: ['Burpee', 'Jump Squat', 'Mountain Climber', 'High Knees', 'Box Jump', 'Kettlebell Swing'],
    },
  ],
}

export const COMMON_FOODS = [
  { name: 'Chicken Breast (3oz)', calories: 140, protein: 26, carbs: 0, fat: 3, fiber: 0 },
  { name: 'Ground Beef 90/10 (3oz)', calories: 185, protein: 22, carbs: 0, fat: 10, fiber: 0 },
  { name: 'Salmon (3oz)', calories: 155, protein: 22, carbs: 0, fat: 7, fiber: 0 },
  { name: 'Eggs (2 large)', calories: 140, protein: 12, carbs: 1, fat: 10, fiber: 0 },
  { name: 'Greek Yogurt (1 cup)', calories: 130, protein: 22, carbs: 9, fat: 0, fiber: 0 },
  { name: 'Cottage Cheese (1/2 cup)', calories: 100, protein: 14, carbs: 4, fat: 2, fiber: 0 },
  { name: 'White Rice (1 cup cooked)', calories: 206, protein: 4, carbs: 45, fat: 0, fiber: 1 },
  { name: 'Brown Rice (1 cup cooked)', calories: 216, protein: 5, carbs: 45, fat: 2, fiber: 4 },
  { name: 'Oatmeal (1/2 cup dry)', calories: 150, protein: 5, carbs: 27, fat: 3, fiber: 4 },
  { name: 'Sweet Potato (medium)', calories: 103, protein: 2, carbs: 24, fat: 0, fiber: 4 },
  { name: 'Broccoli (1 cup)', calories: 31, protein: 3, carbs: 6, fat: 0, fiber: 2 },
  { name: 'Banana (medium)', calories: 105, protein: 1, carbs: 27, fat: 0, fiber: 3 },
  { name: 'Apple (medium)', calories: 95, protein: 0, carbs: 25, fat: 0, fiber: 4 },
  { name: 'Almonds (1oz)', calories: 164, protein: 6, carbs: 6, fat: 14, fiber: 4 },
  { name: 'Protein Shake', calories: 120, protein: 25, carbs: 3, fat: 2, fiber: 1 },
  { name: 'Whole Milk (1 cup)', calories: 149, protein: 8, carbs: 12, fat: 8, fiber: 0 },
  { name: 'Bread (1 slice)', calories: 79, protein: 3, carbs: 15, fat: 1, fiber: 1 },
  { name: 'Pasta (1 cup cooked)', calories: 220, protein: 8, carbs: 43, fat: 1, fiber: 3 },
  { name: 'Avocado (half)', calories: 120, protein: 2, carbs: 6, fat: 11, fiber: 5 },
  { name: 'Olive Oil (1 tbsp)', calories: 119, protein: 0, carbs: 0, fat: 14, fiber: 0 },
]
