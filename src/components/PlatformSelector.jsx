import React from 'react'
import { Instagram, Play } from 'lucide-react'

const PlatformSelector = ({ selectedPlatforms, onPlatformChange, variant = 'checkbox' }) => {
  const platforms = [
    {
      id: 'instagram',
      name: 'Instagram',
      icon: Instagram,
      color: 'text-pink-600',
      description: 'Feed posts & Stories'
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      icon: Play,
      color: 'text-black',
      description: 'Short form videos'
    }
  ]

  const togglePlatform = (platformId) => {
    if (selectedPlatforms.includes(platformId)) {
      onPlatformChange(selectedPlatforms.filter(id => id !== platformId))
    } else {
      onPlatformChange([...selectedPlatforms, platformId])
    }
  }

  return (
    <div className="space-y-3">
      {platforms.map((platform) => {
        const Icon = platform.icon
        const isSelected = selectedPlatforms.includes(platform.id)

        return (
          <label
            key={platform.id}
            className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
              isSelected 
                ? 'border-primary bg-primary/5' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => togglePlatform(platform.id)}
              className="sr-only"
            />
            <div className="flex items-center space-x-3 flex-1">
              <Icon className={`w-6 h-6 ${platform.color}`} />
              <div>
                <p className="font-medium text-textPrimary">
                  {platform.name}
                </p>
                <p className="text-sm text-textSecondary">
                  {platform.description}
                </p>
              </div>
            </div>
            <div className={`w-5 h-5 border-2 rounded ${
              isSelected 
                ? 'bg-primary border-primary' 
                : 'border-gray-300'
            } flex items-center justify-center`}>
              {isSelected && (
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )}
            </div>
          </label>
        )
      })}
    </div>
  )
}

export default PlatformSelector