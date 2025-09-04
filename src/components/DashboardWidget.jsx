import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

const DashboardWidget = ({ stat }) => {
  const Icon = stat.icon

  return (
    <div className="bg-surface rounded-lg p-6 shadow-card hover:shadow-elevated transition-shadow duration-200">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-primary/10 rounded-lg">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <div className={`flex items-center space-x-1 text-sm font-medium ${
          stat.positive ? 'text-green-600' : 'text-red-600'
        }`}>
          {stat.positive ? (
            <TrendingUp className="w-4 h-4" />
          ) : (
            <TrendingDown className="w-4 h-4" />
          )}
          <span>{stat.change}</span>
        </div>
      </div>
      <div>
        <h3 className="text-2xl font-bold text-textPrimary mb-1">
          {typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}
        </h3>
        <p className="text-textSecondary text-sm">
          {stat.title}
        </p>
      </div>
    </div>
  )
}

export default DashboardWidget