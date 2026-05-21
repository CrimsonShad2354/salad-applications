import React, { createContext, useContext, useState, useCallback } from 'react'
import type {
  UserProfile, FoodEntry, WorkoutSession, WeightEntry, HealthGoal, ChatMessage,
} from '../types'

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function persist<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
}

interface HealthStore {
  profile: UserProfile | null
  setProfile: (p: UserProfile) => void
  foodEntries: FoodEntry[]
  addFood: (f: FoodEntry) => void
  removeFood: (id: string) => void
  workouts: WorkoutSession[]
  addWorkout: (w: WorkoutSession) => void
  updateWorkout: (w: WorkoutSession) => void
  removeWorkout: (id: string) => void
  weightEntries: WeightEntry[]
  addWeight: (w: WeightEntry) => void
  removeWeight: (id: string) => void
  goals: HealthGoal[]
  addGoal: (g: HealthGoal) => void
  updateGoal: (g: HealthGoal) => void
  removeGoal: (id: string) => void
  messages: ChatMessage[]
  addMessage: (m: ChatMessage) => void
  clearChat: () => void
}

const Ctx = createContext<HealthStore | null>(null)

export function HealthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfileState] = useState<UserProfile | null>(() =>
    load('hp_profile', null),
  )
  const [foodEntries, setFoodState] = useState<FoodEntry[]>(() => load('hp_food', []))
  const [workouts, setWorkoutsState] = useState<WorkoutSession[]>(() =>
    load('hp_workouts', []),
  )
  const [weightEntries, setWeightState] = useState<WeightEntry[]>(() =>
    load('hp_weight', []),
  )
  const [goals, setGoalsState] = useState<HealthGoal[]>(() => load('hp_goals', []))
  const [messages, setMessagesState] = useState<ChatMessage[]>(() =>
    load('hp_chat', []),
  )

  const setProfile = useCallback((p: UserProfile) => {
    setProfileState(p)
    persist('hp_profile', p)
  }, [])

  const addFood = useCallback((f: FoodEntry) => {
    setFoodState((prev) => {
      const next = [...prev, f]
      persist('hp_food', next)
      return next
    })
  }, [])

  const removeFood = useCallback((id: string) => {
    setFoodState((prev) => {
      const next = prev.filter((f) => f.id !== id)
      persist('hp_food', next)
      return next
    })
  }, [])

  const addWorkout = useCallback((w: WorkoutSession) => {
    setWorkoutsState((prev) => {
      const next = [...prev, w]
      persist('hp_workouts', next)
      return next
    })
  }, [])

  const updateWorkout = useCallback((w: WorkoutSession) => {
    setWorkoutsState((prev) => {
      const next = prev.map((x) => (x.id === w.id ? w : x))
      persist('hp_workouts', next)
      return next
    })
  }, [])

  const removeWorkout = useCallback((id: string) => {
    setWorkoutsState((prev) => {
      const next = prev.filter((w) => w.id !== id)
      persist('hp_workouts', next)
      return next
    })
  }, [])

  const addWeight = useCallback((w: WeightEntry) => {
    setWeightState((prev) => {
      const next = [...prev, w].sort((a, b) => a.date.localeCompare(b.date))
      persist('hp_weight', next)
      return next
    })
  }, [])

  const removeWeight = useCallback((id: string) => {
    setWeightState((prev) => {
      const next = prev.filter((w) => w.id !== id)
      persist('hp_weight', next)
      return next
    })
  }, [])

  const addGoal = useCallback((g: HealthGoal) => {
    setGoalsState((prev) => {
      const next = [...prev, g]
      persist('hp_goals', next)
      return next
    })
  }, [])

  const updateGoal = useCallback((g: HealthGoal) => {
    setGoalsState((prev) => {
      const next = prev.map((x) => (x.id === g.id ? g : x))
      persist('hp_goals', next)
      return next
    })
  }, [])

  const removeGoal = useCallback((id: string) => {
    setGoalsState((prev) => {
      const next = prev.filter((g) => g.id !== id)
      persist('hp_goals', next)
      return next
    })
  }, [])

  const addMessage = useCallback((m: ChatMessage) => {
    setMessagesState((prev) => {
      const next = [...prev, m]
      persist('hp_chat', next)
      return next
    })
  }, [])

  const clearChat = useCallback(() => {
    setMessagesState([])
    persist('hp_chat', [])
  }, [])

  return (
    <Ctx.Provider
      value={{
        profile, setProfile,
        foodEntries, addFood, removeFood,
        workouts, addWorkout, updateWorkout, removeWorkout,
        weightEntries, addWeight, removeWeight,
        goals, addGoal, updateGoal, removeGoal,
        messages, addMessage, clearChat,
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export function useHealth(): HealthStore {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useHealth must be used inside HealthProvider')
  return ctx
}
