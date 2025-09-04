import React from 'react'
import { Sparkles, BarChart3, Plus, Settings, Crown } from 'lucide-react'
import { useUser } from '../context/UserContext'

const AppShell = ({ children, activeTab, setActiveTab }) => {
  const { user } = useUser()

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'create', label: 'Create Ads', icon: Plus },
    { id: 'performance', label: 'Performance', icon: BarChart3 },
  ]

  const getSubscriptionBadge = () => {
    const badges = {
      free: { text: 'Free', color: 'bg-gray-500' },
      pro: { text: 'Pro', color: 'bg-primary' },
      unlimited: { text: 'Unlimited', color: 'bg-gradient-to-r from-yellow-400 to-orange-500' }
    }
    return badges[user.subscriptionTier] || badges.free
  }

  const badge = getSubscriptionBadge()

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-morphism border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Sparkles className="w-8 h-8 text-white" />
              <h1 className="text-2xl font-bold text-white">AdSpark AI</h1>
            </div>
            
            <nav className="hidden md:flex items-center space-x-1">
              {navigationItems.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-150 ${
                      activeTab === item.id
                        ? 'bg-white/20 text-white'
                        : 'text-white/80 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </nav>

            <div className="flex items-center space-x-4">
              <div className={`px-3 py-1 rounded-full text-sm font-medium text-white ${badge.color}`}>
                {badge.text}
              </div>
              <button className="p-2 text-white/80 hover:text-white transition-colors">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <div className="md:hidden glass-morphism border-b border-white/20">
        <div className="flex">
          {navigationItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex-1 flex flex-col items-center py-3 transition-all duration-150 ${
                  activeTab === item.id
                    ? 'text-white bg-white/10'
                    : 'text-white/70'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs mt-1">{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  )
}

export default AppShell