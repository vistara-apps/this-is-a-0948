import { externalApiRequest, retryRequest } from './apiClient'
import { API_ENDPOINTS, PLATFORM_SPECS, AI_GENERATION_STYLES, ERROR_MESSAGES } from '../utils/constants'

class AIService {
  constructor() {
    this.openaiApiKey = import.meta.env.VITE_OPENAI_API_KEY
    this.stabilityApiKey = import.meta.env.VITE_STABILITY_API_KEY
  }

  /**
   * Generate ad creatives using OpenAI DALL-E
   * @param {Object} params - Generation parameters
   * @param {string} params.imageUrl - Base product image URL
   * @param {string} params.prompt - Additional prompt for generation
   * @param {Array} params.platforms - Target platforms ['instagram', 'tiktok']
   * @param {string} params.style - Generation style
   * @param {number} params.count - Number of variations to generate
   * @returns {Promise<Array>} Generated creative variations
   */
  async generateWithOpenAI({ imageUrl, prompt = '', platforms = ['instagram'], style = 'modern', count = 4 }) {
    if (!this.openaiApiKey) {
      throw new Error('OpenAI API key not configured')
    }

    try {
      const variations = []
      
      for (const platform of platforms) {
        const platformPrompts = this.createPlatformPrompts(prompt, platform, style, Math.ceil(count / platforms.length))
        
        for (const platformPrompt of platformPrompts) {
          const response = await retryRequest(async () => {
            return externalApiRequest(API_ENDPOINTS.OPENAI_IMAGES, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${this.openaiApiKey}`,
                'Content-Type': 'application/json'
              },
              data: {
                model: 'dall-e-3',
                prompt: platformPrompt.prompt,
                n: 1,
                size: platformPrompt.size,
                quality: 'hd',
                style: 'vivid'
              }
            })
          })

          if (response.data?.data?.[0]?.url) {
            variations.push({
              id: `openai-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              url: response.data.data[0].url,
              platform: platform,
              style: style,
              prompt: platformPrompt.prompt,
              size: platformPrompt.size,
              provider: 'openai'
            })
          }
        }
      }

      return variations
    } catch (error) {
      console.error('OpenAI generation failed:', error)
      throw new Error(ERROR_MESSAGES.GENERATION_FAILED)
    }
  }

  /**
   * Generate ad creatives using Stability AI
   * @param {Object} params - Generation parameters
   * @returns {Promise<Array>} Generated creative variations
   */
  async generateWithStabilityAI({ imageUrl, prompt = '', platforms = ['instagram'], style = 'modern', count = 4 }) {
    if (!this.stabilityApiKey) {
      throw new Error('Stability AI API key not configured')
    }

    try {
      const variations = []
      
      for (const platform of platforms) {
        const platformPrompts = this.createPlatformPrompts(prompt, platform, style, Math.ceil(count / platforms.length))
        
        for (const platformPrompt of platformPrompts) {
          const formData = new FormData()
          formData.append('text_prompts[0][text]', platformPrompt.prompt)
          formData.append('text_prompts[0][weight]', '1')
          formData.append('cfg_scale', '7')
          formData.append('height', platformPrompt.dimensions.height)
          formData.append('width', platformPrompt.dimensions.width)
          formData.append('samples', '1')
          formData.append('steps', '30')

          const response = await retryRequest(async () => {
            return externalApiRequest(API_ENDPOINTS.STABILITY_AI, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${this.stabilityApiKey}`,
                'Accept': 'application/json'
              },
              data: formData
            })
          })

          if (response.data?.artifacts?.[0]?.base64) {
            variations.push({
              id: `stability-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              url: `data:image/png;base64,${response.data.artifacts[0].base64}`,
              platform: platform,
              style: style,
              prompt: platformPrompt.prompt,
              size: platformPrompt.size,
              provider: 'stability'
            })
          }
        }
      }

      return variations
    } catch (error) {
      console.error('Stability AI generation failed:', error)
      throw new Error(ERROR_MESSAGES.GENERATION_FAILED)
    }
  }

  /**
   * Main generation method that tries multiple providers
   * @param {Object} params - Generation parameters
   * @returns {Promise<Array>} Generated creative variations
   */
  async generateCreatives(params) {
    const { provider = 'auto' } = params

    try {
      if (provider === 'openai' || (provider === 'auto' && this.openaiApiKey)) {
        return await this.generateWithOpenAI(params)
      } else if (provider === 'stability' || (provider === 'auto' && this.stabilityApiKey)) {
        return await this.generateWithStabilityAI(params)
      } else {
        // Fallback to mock data for development
        return this.generateMockCreatives(params)
      }
    } catch (error) {
      console.error('AI generation failed:', error)
      
      // Fallback to mock data in development
      if (import.meta.env.DEV) {
        console.warn('Falling back to mock data for development')
        return this.generateMockCreatives(params)
      }
      
      throw error
    }
  }

  /**
   * Create platform-specific prompts
   * @param {string} basePrompt - Base prompt from user
   * @param {string} platform - Target platform
   * @param {string} style - Generation style
   * @param {number} count - Number of prompts to create
   * @returns {Array} Platform-specific prompts
   */
  createPlatformPrompts(basePrompt, platform, style, count) {
    const platformSpecs = PLATFORM_SPECS[platform]
    const styleDescriptions = {
      modern: 'clean, minimalist, contemporary design',
      vibrant: 'bright colors, energetic, eye-catching',
      luxury: 'premium, elegant, sophisticated',
      minimalist: 'simple, clean lines, lots of white space',
      trendy: 'current fashion, popular styles, social media ready',
      professional: 'business-like, corporate, trustworthy',
      playful: 'fun, colorful, engaging',
      elegant: 'refined, graceful, timeless'
    }

    const platformContext = {
      instagram: 'Instagram feed post, social media optimized',
      tiktok: 'TikTok content, vertical format, engaging for young audience'
    }

    const prompts = []
    const baseDescription = `${basePrompt} ${styleDescriptions[style]} ${platformContext[platform]}`

    // Generate variations of the prompt
    const variations = [
      `${baseDescription}, high quality product photography`,
      `${baseDescription}, advertising style, commercial photography`,
      `${baseDescription}, lifestyle photography, in-use context`,
      `${baseDescription}, studio lighting, professional composition`
    ]

    for (let i = 0; i < count; i++) {
      const variation = variations[i % variations.length]
      const spec = platform === 'instagram' ? platformSpecs.feed : platformSpecs.image || platformSpecs.video
      
      prompts.push({
        prompt: variation,
        size: `${spec.width}x${spec.height}`,
        dimensions: spec
      })
    }

    return prompts
  }

  /**
   * Generate mock creatives for development/fallback
   * @param {Object} params - Generation parameters
   * @returns {Array} Mock creative variations
   */
  generateMockCreatives({ platforms = ['instagram'], style = 'modern', count = 4 }) {
    const mockCreatives = []
    const mockImages = [
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=400&fit=crop'
    ]

    for (let i = 0; i < count; i++) {
      const platform = platforms[i % platforms.length]
      mockCreatives.push({
        id: `mock-${Date.now()}-${i}`,
        url: mockImages[i % mockImages.length],
        platform: platform,
        style: style,
        prompt: `${style} style ad creative for ${platform}`,
        size: platform === 'instagram' ? '1080x1080' : '1080x1920',
        provider: 'mock'
      })
    }

    return mockCreatives
  }

  /**
   * Get available AI providers
   * @returns {Array} Available providers
   */
  getAvailableProviders() {
    const providers = []
    
    if (this.openaiApiKey) {
      providers.push({
        id: 'openai',
        name: 'OpenAI DALL-E 3',
        description: 'High-quality image generation with excellent prompt following'
      })
    }
    
    if (this.stabilityApiKey) {
      providers.push({
        id: 'stability',
        name: 'Stability AI',
        description: 'Fast and cost-effective image generation'
      })
    }

    if (providers.length === 0) {
      providers.push({
        id: 'mock',
        name: 'Mock Provider',
        description: 'Development fallback with sample images'
      })
    }

    return providers
  }
}

export default new AIService()
