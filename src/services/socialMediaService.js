import { externalApiRequest, retryRequest, apiRequest } from './apiClient'
import { API_ENDPOINTS, ERROR_MESSAGES, SUCCESS_MESSAGES } from '../utils/constants'

class SocialMediaService {
  constructor() {
    this.instagramAccessToken = null
    this.tiktokAccessToken = null
  }

  /**
   * Connect Instagram account via OAuth
   * @param {string} code - OAuth authorization code
   * @returns {Promise<Object>} Account connection result
   */
  async connectInstagram(code) {
    try {
      // Exchange code for access token via backend
      const response = await apiRequest.post('/api/social/instagram/connect', { code })
      
      if (response.data.success) {
        this.instagramAccessToken = response.data.accessToken
        localStorage.setItem('instagram_token', response.data.accessToken)
        
        return {
          success: true,
          accountInfo: response.data.accountInfo,
          message: SUCCESS_MESSAGES.ACCOUNT_CONNECTED
        }
      }
      
      throw new Error(response.data.message || 'Failed to connect Instagram account')
    } catch (error) {
      console.error('Instagram connection failed:', error)
      throw new Error(ERROR_MESSAGES.SOCIAL_POST_FAILED)
    }
  }

  /**
   * Connect TikTok account via OAuth
   * @param {string} code - OAuth authorization code
   * @returns {Promise<Object>} Account connection result
   */
  async connectTikTok(code) {
    try {
      // Exchange code for access token via backend
      const response = await apiRequest.post('/api/social/tiktok/connect', { code })
      
      if (response.data.success) {
        this.tiktokAccessToken = response.data.accessToken
        localStorage.setItem('tiktok_token', response.data.accessToken)
        
        return {
          success: true,
          accountInfo: response.data.accountInfo,
          message: SUCCESS_MESSAGES.ACCOUNT_CONNECTED
        }
      }
      
      throw new Error(response.data.message || 'Failed to connect TikTok account')
    } catch (error) {
      console.error('TikTok connection failed:', error)
      throw new Error(ERROR_MESSAGES.SOCIAL_POST_FAILED)
    }
  }

  /**
   * Post creative to Instagram
   * @param {Object} params - Post parameters
   * @param {string} params.imageUrl - Image URL to post
   * @param {string} params.caption - Post caption
   * @param {string} params.type - Post type ('feed', 'story', 'reel')
   * @returns {Promise<Object>} Post result
   */
  async postToInstagram({ imageUrl, caption = '', type = 'feed' }) {
    try {
      if (!this.instagramAccessToken) {
        this.instagramAccessToken = localStorage.getItem('instagram_token')
      }

      if (!this.instagramAccessToken) {
        throw new Error('Instagram account not connected')
      }

      // Use backend API to handle Instagram posting
      const response = await retryRequest(async () => {
        return apiRequest.post('/api/social/instagram/post', {
          imageUrl,
          caption,
          type,
          accessToken: this.instagramAccessToken
        })
      })

      if (response.data.success) {
        return {
          success: true,
          postId: response.data.postId,
          postUrl: response.data.postUrl,
          platform: 'instagram',
          message: SUCCESS_MESSAGES.SOCIAL_POSTED
        }
      }

      throw new Error(response.data.message || 'Failed to post to Instagram')
    } catch (error) {
      console.error('Instagram posting failed:', error)
      
      // Return mock success in development
      if (import.meta.env.DEV) {
        return this.createMockPostResult('instagram', imageUrl, caption)
      }
      
      throw new Error(ERROR_MESSAGES.SOCIAL_POST_FAILED)
    }
  }

  /**
   * Post creative to TikTok
   * @param {Object} params - Post parameters
   * @param {string} params.imageUrl - Image URL to post
   * @param {string} params.caption - Post caption
   * @param {Array} params.hashtags - Hashtags for the post
   * @returns {Promise<Object>} Post result
   */
  async postToTikTok({ imageUrl, caption = '', hashtags = [] }) {
    try {
      if (!this.tiktokAccessToken) {
        this.tiktokAccessToken = localStorage.getItem('tiktok_token')
      }

      if (!this.tiktokAccessToken) {
        throw new Error('TikTok account not connected')
      }

      // Use backend API to handle TikTok posting
      const response = await retryRequest(async () => {
        return apiRequest.post('/api/social/tiktok/post', {
          imageUrl,
          caption,
          hashtags,
          accessToken: this.tiktokAccessToken
        })
      })

      if (response.data.success) {
        return {
          success: true,
          postId: response.data.postId,
          postUrl: response.data.postUrl,
          platform: 'tiktok',
          message: SUCCESS_MESSAGES.SOCIAL_POSTED
        }
      }

      throw new Error(response.data.message || 'Failed to post to TikTok')
    } catch (error) {
      console.error('TikTok posting failed:', error)
      
      // Return mock success in development
      if (import.meta.env.DEV) {
        return this.createMockPostResult('tiktok', imageUrl, caption)
      }
      
      throw new Error(ERROR_MESSAGES.SOCIAL_POST_FAILED)
    }
  }

  /**
   * Post creative to multiple platforms
   * @param {Object} params - Post parameters
   * @param {Array} params.platforms - Target platforms
   * @param {string} params.imageUrl - Image URL to post
   * @param {string} params.caption - Post caption
   * @returns {Promise<Array>} Array of post results
   */
  async postToMultiplePlatforms({ platforms, imageUrl, caption = '' }) {
    const results = []
    
    for (const platform of platforms) {
      try {
        let result
        
        if (platform === 'instagram') {
          result = await this.postToInstagram({ imageUrl, caption })
        } else if (platform === 'tiktok') {
          result = await this.postToTikTok({ imageUrl, caption })
        } else {
          throw new Error(`Unsupported platform: ${platform}`)
        }
        
        results.push(result)
      } catch (error) {
        results.push({
          success: false,
          platform,
          error: error.message
        })
      }
    }
    
    return results
  }

  /**
   * Get Instagram account info
   * @returns {Promise<Object>} Account information
   */
  async getInstagramAccountInfo() {
    try {
      if (!this.instagramAccessToken) {
        this.instagramAccessToken = localStorage.getItem('instagram_token')
      }

      if (!this.instagramAccessToken) {
        return { connected: false }
      }

      const response = await apiRequest.get('/api/social/instagram/account')
      
      return {
        connected: true,
        ...response.data
      }
    } catch (error) {
      console.error('Failed to get Instagram account info:', error)
      return { connected: false }
    }
  }

  /**
   * Get TikTok account info
   * @returns {Promise<Object>} Account information
   */
  async getTikTokAccountInfo() {
    try {
      if (!this.tiktokAccessToken) {
        this.tiktokAccessToken = localStorage.getItem('tiktok_token')
      }

      if (!this.tiktokAccessToken) {
        return { connected: false }
      }

      const response = await apiRequest.get('/api/social/tiktok/account')
      
      return {
        connected: true,
        ...response.data
      }
    } catch (error) {
      console.error('Failed to get TikTok account info:', error)
      return { connected: false }
    }
  }

  /**
   * Get post performance metrics
   * @param {string} platform - Platform name
   * @param {string} postId - Post ID
   * @returns {Promise<Object>} Performance metrics
   */
  async getPostMetrics(platform, postId) {
    try {
      const response = await apiRequest.get(`/api/social/${platform}/metrics/${postId}`)
      return response.data
    } catch (error) {
      console.error(`Failed to get ${platform} metrics:`, error)
      
      // Return mock metrics in development
      if (import.meta.env.DEV) {
        return this.createMockMetrics()
      }
      
      throw error
    }
  }

  /**
   * Disconnect social media account
   * @param {string} platform - Platform to disconnect
   * @returns {Promise<boolean>} Success status
   */
  async disconnectAccount(platform) {
    try {
      await apiRequest.post(`/api/social/${platform}/disconnect`)
      
      // Clear local tokens
      if (platform === 'instagram') {
        this.instagramAccessToken = null
        localStorage.removeItem('instagram_token')
      } else if (platform === 'tiktok') {
        this.tiktokAccessToken = null
        localStorage.removeItem('tiktok_token')
      }
      
      return true
    } catch (error) {
      console.error(`Failed to disconnect ${platform}:`, error)
      return false
    }
  }

  /**
   * Get OAuth URL for platform connection
   * @param {string} platform - Platform name
   * @returns {Promise<string>} OAuth URL
   */
  async getOAuthUrl(platform) {
    try {
      const response = await apiRequest.get(`/api/social/${platform}/oauth-url`)
      return response.data.url
    } catch (error) {
      console.error(`Failed to get ${platform} OAuth URL:`, error)
      
      // Return mock URL in development
      if (import.meta.env.DEV) {
        return `https://mock-oauth.com/${platform}`
      }
      
      throw error
    }
  }

  /**
   * Create mock post result for development
   * @param {string} platform - Platform name
   * @param {string} imageUrl - Image URL
   * @param {string} caption - Post caption
   * @returns {Object} Mock post result
   */
  createMockPostResult(platform, imageUrl, caption) {
    return {
      success: true,
      postId: `mock-${platform}-${Date.now()}`,
      postUrl: `https://${platform}.com/p/mock-post-${Date.now()}`,
      platform,
      message: SUCCESS_MESSAGES.SOCIAL_POSTED,
      mock: true
    }
  }

  /**
   * Create mock metrics for development
   * @returns {Object} Mock metrics
   */
  createMockMetrics() {
    return {
      likes: Math.floor(Math.random() * 500) + 50,
      comments: Math.floor(Math.random() * 50) + 5,
      shares: Math.floor(Math.random() * 20) + 2,
      views: Math.floor(Math.random() * 2000) + 200,
      engagement_rate: (Math.random() * 10 + 2).toFixed(1),
      mock: true
    }
  }

  /**
   * Check if platform is connected
   * @param {string} platform - Platform name
   * @returns {boolean} Connection status
   */
  isConnected(platform) {
    if (platform === 'instagram') {
      return !!this.instagramAccessToken || !!localStorage.getItem('instagram_token')
    } else if (platform === 'tiktok') {
      return !!this.tiktokAccessToken || !!localStorage.getItem('tiktok_token')
    }
    return false
  }
}

export default new SocialMediaService()
