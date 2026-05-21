import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { HealthProvider } from './store/HealthContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Nutrition from './pages/Nutrition'
import Workouts from './pages/Workouts'
import Progress from './pages/Progress'
import Goals from './pages/Goals'
import Profile from './pages/Profile'
import AICoach from './pages/AICoach'
import Connections from './pages/Connections'

export default function App() {
  return (
    <HealthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/nutrition" element={<Nutrition />} />
            <Route path="/workouts" element={<Workouts />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/ai" element={<AICoach />} />
            <Route path="/connect" element={<Connections />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </HealthProvider>
  )
}
