import { env } from './environment'

// API endpoint configurations
export const API_CONFIG = {
  // Base configuration
  baseURL: env.api.baseUrl,
  timeout: env.api.timeout,
  
  // Authentication endpoints
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    refresh: '/auth/refresh',
    profile: '/auth/profile',
    resetPassword: '/auth/reset-password',
    verifyEmail: '/auth/verify-email'
  },
  
  // User management endpoints
  users: {
    profile: '/users/profile',
    updateProfile: '/users/profile',
    subscription: '/users/subscription',
    usage: '/users/usage',
    preferences: '/users/preferences'
  },
  
  // AI generation endpoints
  ai: {
    generate: '/ai/generate',
    providers: '/ai/providers',
    styles: '/ai/styles',
    history: '/ai/history'
  },
  
  // Image processing endpoints
  images: {
    upload: '/images/upload',
    process: '/images/process',
    optimize: '/images/optimize',
    variations: '/images/variations',
    metadata: '/images/metadata',
    delete: '/images/:id'
  },
  
  // Social media endpoints
  social: {
    instagram: {
      connect: '/social/instagram/connect',
      disconnect: '/social/instagram/disconnect',
      post: '/social/instagram/post',
      account: '/social/instagram/account',
      metrics: '/social/instagram/metrics/:postId',
      oauthUrl: '/social/instagram/oauth-url'
    },
    tiktok: {
      connect: '/social/tiktok/connect',
      disconnect: '/social/tiktok/disconnect',
      post: '/social/tiktok/post',
      account: '/social/tiktok/account',
      metrics: '/social/tiktok/metrics/:postId',
      oauthUrl: '/social/tiktok/oauth-url'
    }
  },
  
  // Creative management endpoints
  creatives: {
    list: '/creatives',
    create: '/creatives',
    get: '/creatives/:id',
    update: '/creatives/:id',
    delete: '/creatives/:id',
    duplicate: '/creatives/:id/duplicate'
  },
  
  // Posts management endpoints
  posts: {
    list: '/posts',
    create: '/posts',
    get: '/posts/:id',
    update: '/posts/:id',
    delete: '/posts/:id',
    metrics: '/posts/:id/metrics',
    schedule: '/posts/:id/schedule'
  },
  
  // Analytics endpoints
  analytics: {
    dashboard: '/analytics/dashboard',
    performance: '/analytics/performance',
    engagement: '/analytics/engagement',
    trends: '/analytics/trends',
    export: '/analytics/export'
  },
  
  // Subscription and billing endpoints
  billing: {
    plans: '/billing/plans',
    subscription: '/billing/subscription',
    upgrade: '/billing/upgrade',
    downgrade: '/billing/downgrade',
    cancel: '/billing/cancel',
    invoices: '/billing/invoices',
    paymentMethods: '/billing/payment-methods'
  },
  
  // Webhook endpoints
  webhooks: {
    stripe: '/webhooks/stripe',
    instagram: '/webhooks/instagram',
    tiktok: '/webhooks/tiktok'
  }
}

// Helper function to build endpoint URLs with parameters
export const buildEndpoint = (endpoint, params = {}) => {
  let url = endpoint
  
  // Replace path parameters
  Object.keys(params).forEach(key => {
    url = url.replace(`:${key}`, params[key])
  })
  
  return url
}

// Helper function to get full API URL
export const getFullApiUrl = (endpoint, params = {}) => {
  const builtEndpoint = buildEndpoint(endpoint, params)
  return `${API_CONFIG.baseURL}${builtEndpoint}`
}

// Request configuration presets
export const REQUEST_CONFIGS = {
  // Standard JSON request
  json: {
    headers: {
      'Content-Type': 'application/json'
    }
  },
  
  // File upload request
  upload: {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  },
  
  // External API request
  external: {
    timeout: 60000, // Longer timeout for external APIs
    headers: {
      'Content-Type': 'application/json'
    }
  },
  
  // Streaming request
  stream: {
    responseType: 'stream',
    timeout: 120000 // Even longer timeout for streaming
  }
}

// Rate limiting configuration
export const RATE_LIMITS = {
  ai: {
    requests: 10,
    window: 60000 // 10 requests per minute
  },
  social: {
    requests: 30,
    window: 60000 // 30 requests per minute
  },
  images: {
    requests: 50,
    window: 60000 // 50 requests per minute
  },
  general: {
    requests: 100,
    window: 60000 // 100 requests per minute
  }
}

// Error handling configuration
export const ERROR_CONFIG = {
  retryAttempts: 3,
  retryDelay: 1000,
  retryCondition: (error) => {
    // Retry on network errors and 5xx server errors
    return !error.response || (error.response.status >= 500 && error.response.status < 600)
  }
}

export default API_CONFIG
