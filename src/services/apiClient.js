import axios from 'axios'
import { API_ENDPOINTS, ERROR_MESSAGES } from '../utils/constants'

// Create axios instance with default configuration
const apiClient = axios.create({
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response
      
      switch (status) {
        case 401:
          // Unauthorized - redirect to login
          localStorage.removeItem('authToken')
          window.location.href = '/login'
          throw new Error(ERROR_MESSAGES.AUTHENTICATION_REQUIRED)
        
        case 403:
          throw new Error(ERROR_MESSAGES.UNAUTHORIZED)
        
        case 429:
          throw new Error(ERROR_MESSAGES.API_RATE_LIMIT)
        
        case 500:
        case 502:
        case 503:
        case 504:
          throw new Error('Server error. Please try again later.')
        
        default:
          throw new Error(data?.message || 'An unexpected error occurred')
      }
    } else if (error.request) {
      // Network error
      throw new Error(ERROR_MESSAGES.NETWORK_ERROR)
    } else {
      // Other error
      throw new Error(error.message || 'An unexpected error occurred')
    }
  }
)

// Utility functions for different types of requests
export const apiRequest = {
  get: (url, config = {}) => apiClient.get(url, config),
  post: (url, data, config = {}) => apiClient.post(url, data, config),
  put: (url, data, config = {}) => apiClient.put(url, data, config),
  delete: (url, config = {}) => apiClient.delete(url, config),
  patch: (url, data, config = {}) => apiClient.patch(url, data, config)
}

// Specialized request functions
export const uploadRequest = (url, formData, onProgress = null) => {
  return apiClient.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    onUploadProgress: onProgress ? (progressEvent) => {
      const percentCompleted = Math.round(
        (progressEvent.loaded * 100) / progressEvent.total
      )
      onProgress(percentCompleted)
    } : undefined
  })
}

export const externalApiRequest = (url, options = {}) => {
  const { headers = {}, ...restOptions } = options
  
  return axios({
    url,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    },
    ...restOptions
  })
}

// Retry mechanism for failed requests
export const retryRequest = async (requestFn, maxRetries = 3, delay = 1000) => {
  let lastError
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await requestFn()
    } catch (error) {
      lastError = error
      
      // Don't retry on client errors (4xx)
      if (error.response && error.response.status >= 400 && error.response.status < 500) {
        throw error
      }
      
      // Wait before retrying
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)))
      }
    }
  }
  
  throw lastError
}

export default apiClient
