import { useState, useRef, useEffect } from 'react'
import { format } from 'date-fns'
import { Send, Bot, Trash2, Key } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useHealth } from '../store/HealthContext'
import { calcMacroTargets, calcBMI, bmiCategory, displayWeight } from '../utils/calculations'
import type { ChatMessage } from '../types'

function buildSystemPrompt(profile: ReturnType<typeof useHealth>['profile'], store: ReturnType<typeof useHealth>): string {
  if (!profile) return 'You are a helpful health and fitness AI coach.'

  const targets = calcMacroTargets(profile)
  const bmi = calcBMI(profile)
  const recentWorkouts = [...store.workouts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)
    .map((w) => `${w.date}: ${w.name} (${w.type}, ${w.durationMin} min, ${w.exercises.length} exercises)`)
    .join('\n')

  const today = format(new Date(), 'yyyy-MM-dd')
  const todayFood = store.foodEntries.filter((f) => f.date === today)
  const todayCals = todayFood.reduce((s, f) => s + f.calories, 0)
  const todayProtein = todayFood.reduce((s, f) => s + f.protein, 0)

  return `You are a personal health and fitness AI coach named "Coach Sal". You have access to the user's health data and should give personalized, actionable advice.

USER PROFILE:
- Name: ${profile.name}
- Age: ${profile.age}, Sex: ${profile.sex}
- Height: ${profile.heightCm}cm, Weight: ${displayWeight(profile.weightKg, profile.weightUnit)}
- BMI: ${bmi} (${bmiCategory(bmi)})
- Goal: ${profile.goal === 'lose' ? 'Lose weight' : profile.goal === 'gain' ? 'Build muscle/gain' : 'Maintain weight'}
- Activity level: ${profile.activityLevel}

DAILY TARGETS:
- Calories: ${targets.calories} kcal
- Protein: ${targets.protein}g | Carbs: ${targets.carbs}g | Fat: ${targets.fat}g | Fiber: ${targets.fiber}g

TODAY'S NUTRITION (so far):
- Calories: ${todayCals} / ${targets.calories} kcal
- Protein: ${todayProtein}g

RECENT WORKOUTS:
${recentWorkouts || 'None logged yet'}

GOALS:
${store.goals.map((g) => `- ${g.name}: ${g.current}/${g.target} ${g.unit}`).join('\n') || 'None set'}

Be concise but thorough. Give specific recommendations based on their data. You can:
- Analyze their nutrition and suggest improvements
- Give progressive overload advice based on their workout history
- Build workout plans tailored to their goals
- Answer questions about nutrition, exercise science, recovery
- Provide motivational support and accountability
- Calculate and explain metrics

Today's date is ${format(new Date(), 'EEEE, MMMM d, yyyy')}.`
}

export default function AICoach() {
  const store = useHealth()
  const { profile, messages, addMessage, clearChat } = store
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function sendMessage() {
    if (!input.trim() || loading) return
    const apiKey = profile?.apiKey
    if (!apiKey) return

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString(),
    }
    addMessage(userMsg)
    setInput('')
    setLoading(true)
    setError('')

    try {
      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }))

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 1024,
          system: buildSystemPrompt(profile, store),
          messages: history,
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error((err as any).error?.message ?? `API error ${res.status}`)
      }

      const data = await res.json()
      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.content[0].text,
        timestamp: new Date().toISOString(),
      }
      addMessage(assistantMsg)
    } catch (e: any) {
      setError(e.message ?? 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const PROMPTS = [
    "What should I eat today to hit my protein goal?",
    "Build me a 4-day workout split for muscle gain",
    "How should I progressively overload my bench press?",
    "Am I eating enough to reach my goal?",
    "What are the best foods for recovery after basketball?",
    "Give me a HIIT workout I can do in 20 minutes",
  ]

  if (!profile?.apiKey) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <Bot size={48} className="text-sky-400 mb-4 opacity-60" />
        <h2 className="text-xl font-bold text-white mb-2">AI Coach needs an API key</h2>
        <p className="text-gray-400 text-sm mb-6 max-w-sm">
          Add your Anthropic API key in your profile to start chatting with your personal AI health coach.
          It's free to get started at console.anthropic.com.
        </p>
        <Link to="/profile"
          className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
        >
          <Key size={16} /> Add API Key in Profile
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-gray-800 bg-gray-900">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-sky-500/10 rounded-lg">
            <Bot size={18} className="text-sky-400" />
          </div>
          <div>
            <p className="font-semibold text-white text-sm">Coach Sal</p>
            <p className="text-xs text-emerald-400">AI Health Coach · Online</p>
          </div>
        </div>
        {messages.length > 0 && (
          <button onClick={clearChat} className="text-xs text-gray-500 hover:text-rose-400 flex items-center gap-1">
            <Trash2 size={12} /> Clear
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-6">
            <Bot size={40} className="text-sky-400 mx-auto mb-3 opacity-50" />
            <p className="text-white font-medium mb-1">Hi {profile.name?.split(' ')[0]}! I'm Coach Sal.</p>
            <p className="text-gray-400 text-sm mb-6">
              Your AI health coach — ask me anything about nutrition, workouts, recovery, or your goals.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-w-lg mx-auto">
              {PROMPTS.map((p) => (
                <button
                  key={p}
                  onClick={() => { setInput(p); textareaRef.current?.focus() }}
                  className="text-xs text-left bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 px-3 py-2.5 rounded-xl transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} gap-2`}>
            {msg.role === 'assistant' && (
              <div className="p-1.5 bg-sky-500/10 rounded-full h-7 w-7 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Bot size={14} className="text-sky-400" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-emerald-500 text-white rounded-tr-sm'
                  : 'bg-gray-800 text-gray-100 rounded-tl-sm'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start gap-2">
            <div className="p-1.5 bg-sky-500/10 rounded-full h-7 w-7 flex items-center justify-center">
              <Bot size={14} className="text-sky-400" />
            </div>
            <div className="bg-gray-800 rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1 items-center h-4">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 md:px-6 py-3 border-t border-gray-800 bg-gray-900">
        <div className="flex gap-2 items-end">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Coach Sal anything…"
            rows={1}
            className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500 resize-none"
            style={{ minHeight: 44, maxHeight: 120 }}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || loading}
            className="p-3 bg-sky-500 hover:bg-sky-600 disabled:opacity-40 text-white rounded-xl transition-colors flex-shrink-0"
          >
            <Send size={16} />
          </button>
        </div>
        <p className="text-xs text-gray-600 mt-1.5 text-center">
          Shift+Enter for new line · Enter to send
        </p>
      </div>
    </div>
  )
}
