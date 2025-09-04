import React, { useState } from 'react'
import AppShell from './components/AppShell'
import Dashboard from './components/Dashboard'
import CreativeGenerator from './components/CreativeGenerator'
import PerformanceTracker from './components/PerformanceTracker'
import { UserProvider } from './context/UserContext'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />
      case 'create':
        return <CreativeGenerator />
      case 'performance':
        return <PerformanceTracker />
      default:
        return <Dashboard />
    }
  }

  return (
    <UserProvider>
      <div className="min-h-screen gradient-bg">
        <AppShell activeTab={activeTab} setActiveTab={setActiveTab}>
          <div className="animate-fade-in">
            {renderActiveComponent()}
          </div>
        </AppShell>
      </div>
    </UserProvider>
  )
}

export default App