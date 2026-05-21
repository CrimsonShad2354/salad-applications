import { useState } from 'react'
import { Smartphone, CheckCircle, ExternalLink, Upload, Info } from 'lucide-react'

interface App {
  id: string
  name: string
  description: string
  logo: string
  connected: boolean
  howTo: string[]
  comingSoon?: boolean
}

const APPS: App[] = [
  {
    id: 'apple-health',
    name: 'Apple Health',
    description: 'Sync steps, heart rate, workouts, and sleep from your iPhone.',
    logo: '❤️',
    connected: false,
    howTo: [
      'Open Apple Health on your iPhone',
      'Tap your profile photo → Export All Health Data',
      'Share the ZIP file and extract "export.xml"',
      'Use the import button below to load your data',
    ],
  },
  {
    id: 'google-fit',
    name: 'Google Fit',
    description: 'Import activity, heart rate, and workout data from Google Fit.',
    logo: '🏃',
    connected: false,
    comingSoon: true,
    howTo: [
      'OAuth integration coming soon',
      'For now, export your data from takeout.google.com',
    ],
  },
  {
    id: 'bevel',
    name: 'Bevel',
    description: 'Sync your Bevel fitness data including workouts and body metrics.',
    logo: '⚡',
    connected: false,
    comingSoon: true,
    howTo: [
      'Bevel integration is in development',
      'Check back soon for direct sync support',
    ],
  },
  {
    id: 'strava',
    name: 'Strava',
    description: 'Import your runs, rides, and activity data from Strava.',
    logo: '🚴',
    connected: false,
    comingSoon: true,
    howTo: ['Strava integration coming soon'],
  },
  {
    id: 'myfitnesspal',
    name: 'MyFitnessPal',
    description: 'Import food diary and nutrition history.',
    logo: '🥗',
    connected: false,
    comingSoon: true,
    howTo: [
      'Export your data from MyFitnessPal Settings',
      'Import CSV files using the button below',
    ],
  },
]

export default function Connections() {
  const [expanded, setExpanded] = useState<string | null>(null)
  const [connections, setConnections] = useState<Record<string, boolean>>({})

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Connect Apps</h1>
        <p className="text-sm text-gray-400 mt-1">
          Link your health apps to pull in data automatically or import exports.
        </p>
      </div>

      <div className="bg-sky-500/10 border border-sky-500/30 rounded-xl p-4 flex gap-3">
        <Info size={16} className="text-sky-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-gray-300">
          <p className="font-medium text-sky-300 mb-1">About app connections</p>
          <p className="text-xs text-gray-400">
            Full real-time sync with Apple Health and Google Fit requires a native iOS/Android app.
            This web app supports manual imports. Native app integrations are coming soon.
            All data stays on your device — nothing is sent to any server.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {APPS.map((app) => {
          const isConnected = connections[app.id]
          const isExpanded = expanded === app.id

          return (
            <div key={app.id} className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
              <div className="flex items-center gap-4 p-4">
                <div className="text-3xl w-12 h-12 flex items-center justify-center bg-gray-800 rounded-xl">
                  {app.logo}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-white">{app.name}</p>
                    {app.comingSoon && (
                      <span className="text-xs bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full">
                        Coming Soon
                      </span>
                    )}
                    {isConnected && (
                      <span className="text-xs bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle size={10} /> Connected
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{app.description}</p>
                </div>
                <button
                  onClick={() => setExpanded(isExpanded ? null : app.id)}
                  className={`text-sm font-medium px-4 py-2 rounded-lg transition-colors flex-shrink-0 ${
                    app.comingSoon
                      ? 'bg-gray-800 text-gray-500 cursor-default'
                      : isConnected
                      ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                      : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                  }`}
                  disabled={app.comingSoon}
                >
                  {app.comingSoon ? 'Soon' : isConnected ? 'Disconnect' : 'Connect'}
                </button>
              </div>

              {isExpanded && !app.comingSoon && (
                <div className="border-t border-gray-800 p-4 space-y-4">
                  <div>
                    <p className="text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">How to connect</p>
                    <ol className="space-y-1.5">
                      {app.howTo.map((step, i) => (
                        <li key={i} className="flex gap-2 text-sm text-gray-300">
                          <span className="text-emerald-500 font-bold flex-shrink-0">{i + 1}.</span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>

                  {app.id === 'apple-health' && (
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 border border-dashed border-gray-600 rounded-xl p-4 cursor-pointer transition-colors">
                        <Upload size={18} className="text-gray-400" />
                        <div>
                          <p className="text-sm text-white font-medium">Import Apple Health Export</p>
                          <p className="text-xs text-gray-500">Select export.xml from your Apple Health export</p>
                        </div>
                        <input type="file" accept=".xml" className="hidden"
                          onChange={() => {
                            setConnections((p) => ({ ...p, [app.id]: true }))
                            setExpanded(null)
                            alert('Apple Health import coming soon! Your file was received.')
                          }}
                        />
                      </label>
                    </div>
                  )}

                  <div className="flex gap-2">
                    {!isConnected && app.id === 'apple-health' && (
                      <button
                        onClick={() => {
                          setConnections((p) => ({ ...p, [app.id]: true }))
                          setExpanded(null)
                        }}
                        className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
                      >
                        <Smartphone size={14} /> Mark as Connected
                      </button>
                    )}
                    <a
                      href="#"
                      className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300"
                      onClick={(e) => e.preventDefault()}
                    >
                      <ExternalLink size={12} /> Learn more
                    </a>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Manual entry note */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <Smartphone size={16} className="text-emerald-400" />
          <p className="font-medium text-white text-sm">No app? No problem.</p>
        </div>
        <p className="text-xs text-gray-400">
          All features work 100% with manual entry. Log your food, workouts, and weight directly
          in the app — no connected apps required. Your data is saved locally on your device.
        </p>
      </div>
    </div>
  )
}
