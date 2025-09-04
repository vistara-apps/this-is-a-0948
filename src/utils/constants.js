// API Constants and Configuration
export const API_ENDPOINTS = {
  // AI Generation
  OPENAI_IMAGES: 'https://api.openai.com/v1/images/generations',
  STABILITY_AI: 'https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image',
  
  // Social Media APIs
  INSTAGRAM_GRAPH: 'https://graph.facebook.com/v18.0',
  TIKTOK_API: 'https://open.tiktokapis.com/v2',
  
  // Image Processing
  CLOUDINARY_UPLOAD: 'https://api.cloudinary.com/v1_1',
  
  // Internal API
  INTERNAL_API: '/api'
}

export const SUBSCRIPTION_LIMITS = {
  free: {
    generations: 5,
    posts: 3,
    storage: '100MB'
  },
  pro: {
    generations: 50,
    posts: 30,
    storage: '1GB'
  },
  unlimited: {
    generations: Infinity,
    posts: Infinity,
    storage: '10GB'
  }
}

export const SUPPORTED_IMAGE_FORMATS = [
  'image/jpeg',
  'image/png',
  'image/webp'
]

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024 // 10MB

export const PLATFORM_SPECS = {
  instagram: {
    feed: { width: 1080, height: 1080 },
    story: { width: 1080, height: 1920 },
    reel: { width: 1080, height: 1920 }
  },
  tiktok: {
    video: { width: 1080, height: 1920 },
    image: { width: 1080, height: 1920 }
  }
}

export const AI_GENERATION_STYLES = [
  'modern',
  'vibrant',
  'luxury',
  'minimalist',
  'trendy',
  'professional',
  'playful',
  'elegant'
]

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network connection failed. Please check your internet connection.',
  API_RATE_LIMIT: 'Rate limit exceeded. Please try again later.',
  INVALID_IMAGE: 'Invalid image format. Please upload a JPEG, PNG, or WebP image.',
  IMAGE_TOO_LARGE: 'Image file is too large. Maximum size is 10MB.',
  GENERATION_FAILED: 'Failed to generate ad creatives. Please try again.',
  SOCIAL_POST_FAILED: 'Failed to post to social media. Please check your account connection.',
  SUBSCRIPTION_LIMIT: 'You have reached your subscription limit. Please upgrade your plan.',
  AUTHENTICATION_REQUIRED: 'Please log in to continue.',
  UNAUTHORIZED: 'You are not authorized to perform this action.'
}

export const SUCCESS_MESSAGES = {
  IMAGE_UPLOADED: 'Image uploaded successfully!',
  CREATIVES_GENERATED: 'Ad creatives generated successfully!',
  SOCIAL_POSTED: 'Successfully posted to social media!',
  ACCOUNT_CONNECTED: 'Social media account connected successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!'
}
