// Environment configuration and validation

const requiredEnvVars = [
  'VITE_APP_NAME',
  'VITE_APP_VERSION',
  'VITE_APP_ENV'
]

const optionalEnvVars = [
  'VITE_API_BASE_URL',
  'VITE_OPENAI_API_KEY',
  'VITE_STABILITY_API_KEY',
  'VITE_CLOUDINARY_CLOUD_NAME',
  'VITE_CLOUDINARY_UPLOAD_PRESET',
  'VITE_INSTAGRAM_CLIENT_ID',
  'VITE_TIKTOK_CLIENT_ID',
  'VITE_FIREBASE_API_KEY',
  'VITE_STRIPE_PUBLISHABLE_KEY',
  'VITE_GOOGLE_ANALYTICS_ID'
]

// Validate required environment variables
const validateEnvironment = () => {
  const missing = requiredEnvVars.filter(varName => !import.meta.env[varName])
  
  if (missing.length > 0) {
    console.error('Missing required environment variables:', missing)
    if (import.meta.env.PROD) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
    }
  }
}

// Get environment configuration
export const getEnvironmentConfig = () => {
  validateEnvironment()
  
  return {
    // Application
    app: {
      name: import.meta.env.VITE_APP_NAME || 'AdSpark AI',
      version: import.meta.env.VITE_APP_VERSION || '1.0.0',
      env: import.meta.env.VITE_APP_ENV || 'development',
      url: import.meta.env.VITE_APP_URL || 'http://localhost:5173',
      isDevelopment: import.meta.env.DEV,
      isProduction: import.meta.env.PROD
    },
    
    // API
    api: {
      baseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
      timeout: parseInt(import.meta.env.VITE_API_TIMEOUT) || 30000
    },
    
    // AI Services
    ai: {
      openaiApiKey: import.meta.env.VITE_OPENAI_API_KEY,
      stabilityApiKey: import.meta.env.VITE_STABILITY_API_KEY,
      enabled: import.meta.env.VITE_ENABLE_AI_GENERATION !== 'false'
    },
    
    // Image Processing
    images: {
      cloudinary: {
        cloudName: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME,
        uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET,
        apiKey: import.meta.env.VITE_CLOUDINARY_API_KEY
      }
    },
    
    // Social Media
    social: {
      instagram: {
        clientId: import.meta.env.VITE_INSTAGRAM_CLIENT_ID,
        clientSecret: import.meta.env.VITE_INSTAGRAM_CLIENT_SECRET
      },
      tiktok: {
        clientId: import.meta.env.VITE_TIKTOK_CLIENT_ID,
        clientSecret: import.meta.env.VITE_TIKTOK_CLIENT_SECRET
      },
      enabled: import.meta.env.VITE_ENABLE_SOCIAL_POSTING !== 'false'
    },
    
    // Authentication
    auth: {
      provider: import.meta.env.VITE_AUTH_PROVIDER || 'firebase',
      firebase: {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID
      }
    },
    
    // Payment
    payment: {
      stripe: {
        publishableKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
      },
      enabled: import.meta.env.VITE_ENABLE_PAYMENT !== 'false'
    },
    
    // Analytics
    analytics: {
      googleAnalyticsId: import.meta.env.VITE_GOOGLE_ANALYTICS_ID,
      mixpanelToken: import.meta.env.VITE_MIXPANEL_TOKEN,
      enabled: import.meta.env.VITE_ENABLE_ANALYTICS !== 'false'
    },
    
    // Feature Flags
    features: {
      aiGeneration: import.meta.env.VITE_ENABLE_AI_GENERATION !== 'false',
      socialPosting: import.meta.env.VITE_ENABLE_SOCIAL_POSTING !== 'false',
      payment: import.meta.env.VITE_ENABLE_PAYMENT !== 'false',
      analytics: import.meta.env.VITE_ENABLE_ANALYTICS !== 'false'
    },
    
    // Development
    debug: {
      enabled: import.meta.env.VITE_DEBUG_MODE === 'true',
      mockApiCalls: import.meta.env.VITE_MOCK_API_CALLS === 'true'
    }
  }
}

// Export environment config
export const env = getEnvironmentConfig()

// Helper functions
export const isDevelopment = () => env.app.isDevelopment
export const isProduction = () => env.app.isProduction
export const isFeatureEnabled = (feature) => env.features[feature] || false
export const getApiUrl = (endpoint = '') => `${env.api.baseUrl}${endpoint}`

// Debug logging in development
if (isDevelopment() && env.debug.enabled) {
  console.log('Environment Configuration:', env)
}

export default env
