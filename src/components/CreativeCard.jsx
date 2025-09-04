import React from 'react'
import { Check, Download, ExternalLink } from 'lucide-react'

const CreativeCard = ({ creative, isSelected, onToggleSelection, variant = 'generated' }) => {
  if (variant === 'loading') {
    return (
      <div className="bg-white rounded-lg shadow-card overflow-hidden animate-pulse">
        <div className="aspect-square bg-gray-200"></div>
        <div className="p-4 space-y-2">
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-3 bg-gray-200 rounded w-2/3"></div>
        </div>
      </div>
    )
  }

  if (variant === 'failed') {
    return (
      <div className="bg-white rounded-lg shadow-card overflow-hidden border border-red-200">
        <div className="aspect-square bg-red-50 flex items-center justify-center">
          <p className="text-red-500">Failed to generate</p>
        </div>
        <div className="p-4">
          <p className="text-red-600 text-sm">Generation failed</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`bg-white rounded-lg shadow-card overflow-hidden transition-all duration-200 cursor-pointer hover:shadow-elevated ${
      isSelected ? 'ring-2 ring-primary' : ''
    }`}>
      <div className="relative">
        <div 
          className="aspect-square bg-gray-100 bg-cover bg-center"
          style={{ backgroundImage: `url(${creative.url})` }}
        >
          {/* Platform Badge */}
          <div className="absolute top-2 left-2">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
              creative.platform === 'instagram' 
                ? 'bg-pink-100 text-pink-800' 
                : 'bg-gray-100 text-gray-800'
            }`}>
              {creative.platform}
            </span>
          </div>

          {/* Selection Overlay */}
          <div 
            className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200"
            onClick={onToggleSelection}
          >
            <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center ${
              isSelected 
                ? 'bg-primary border-primary text-white' 
                : 'bg-white border-white text-gray-600'
            }`}>
              {isSelected && <Check className="w-5 h-5" />}
            </div>
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-textPrimary capitalize">
            {creative.style} Style
          </span>
          <div className="flex space-x-2">
            <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
              <Download className="w-4 h-4" />
            </button>
            <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
        <p className="text-xs text-textSecondary">
          {creative.prompt || 'AI-generated creative variation'}
        </p>
      </div>
    </div>
  )
}

export default CreativeCard