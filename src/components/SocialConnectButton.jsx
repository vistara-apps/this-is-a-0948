import React from 'react'
import { Instagram, Play, Check } from 'lucide-react'
import { useUser } from '../context/UserContext'

const SocialConnectButton = ({ platform }) => {
  const { user, connectSocialAccount } = useUser()
  const isConnected = user.connectedSocialAccounts[platform]

  const platformConfig = {
    instagram: {
      name: 'Instagram',
      icon: Instagram,
      color: 'bg-gradient-to-r from-pink-500 to-orange-500'
    },
    tiktok: {
      name: 'TikTok',
      icon: Play,
      color: 'bg-black'
    }
  }

  const config = platformConfig[platform]
  const Icon = config.icon

  const handleConnect = () => {
    if (!isConnected) {
      // Simulate OAuth connection
      setTimeout(() => {
        connectSocialAccount(platform)
      }, 1000)
    }
  }

  return (
    <button
      onClick={handleConnect}
      disabled={isConnected}
      className={`w-full flex items-center justify-between p-4 rounded-lg border-2 transition-all duration-200 ${
        isConnected 
          ? 'border-green-200 bg-green-50' 
          : 'border-gray-200 hover:border-primary/30 hover:bg-primary/5'
      }`}
    >
      <div className="flex items-center space-x-3">
        <div className={`p-2 rounded-lg ${config.color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div className="text-left">
          <p className="font-medium text-textPrimary">
            {config.name}
          </p>
          <p className="text-sm text-textSecondary">
            {isConnected ? 'Connected' : 'Connect your account'}
          </p>
        </div>
      </div>
      {isConnected ? (
        <Check className="w-5 h-5 text-green-600" />
      ) : (
        <span className="text-primary font-medium">Connect</span>
      )}
    </button>
  )
}

export default SocialConnectButton