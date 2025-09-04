import React, { createContext, useContext, useState, useEffect } from 'react'

const UserContext = createContext()

export const useUser = () => {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState({
    userId: '1',
    email: 'demo@adspark.ai',
    subscriptionTier: 'free', // free, pro, unlimited
    connectedSocialAccounts: {
      instagram: false,
      tiktok: false
    },
    usage: {
      generationsThisMonth: 2,
      postsThisMonth: 1
    }
  })

  const [adCreatives, setAdCreatives] = useState([
    {
      creativeId: '1',
      userId: '1',
      originalImageUrl: '/api/placeholder/300/300',
      generatedVariations: [
        {
          id: '1-1',
          url: '/api/placeholder/300/300',
          platform: 'instagram',
          style: 'modern'
        },
        {
          id: '1-2',
          url: '/api/placeholder/300/300',
          platform: 'tiktok',
          style: 'vibrant'
        }
      ],
      creationTimestamp: Date.now() - 86400000,
      postingStatus: 'posted'
    }
  ])

  const [socialPosts, setSocialPosts] = useState([
    {
      postId: '1',
      creativeId: '1',
      platform: 'instagram',
      accountId: '@demo_account',
      postUrl: 'https://instagram.com/p/demo',
      postTimestamp: Date.now() - 43200000,
      performanceMetrics: {
        likes: 245,
        comments: 12,
        shares: 8,
        views: 1250
      }
    }
  ])

  const connectSocialAccount = (platform) => {
    setUser(prev => ({
      ...prev,
      connectedSocialAccounts: {
        ...prev.connectedSocialAccounts,
        [platform]: true
      }
    }))
  }

  const addAdCreative = (creative) => {
    setAdCreatives(prev => [...prev, creative])
  }

  const addSocialPost = (post) => {
    setSocialPosts(prev => [...prev, post])
  }

  const value = {
    user,
    setUser,
    adCreatives,
    setAdCreatives,
    socialPosts,
    setSocialPosts,
    connectSocialAccount,
    addAdCreative,
    addSocialPost
  }

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  )
}