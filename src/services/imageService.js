import { uploadRequest, apiRequest } from './apiClient'
import { SUPPORTED_IMAGE_FORMATS, MAX_IMAGE_SIZE, ERROR_MESSAGES, SUCCESS_MESSAGES } from '../utils/constants'

class ImageService {
  constructor() {
    this.cloudinaryCloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
    this.cloudinaryUploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
  }

  /**
   * Validate image file
   * @param {File} file - Image file to validate
   * @returns {Object} Validation result
   */
  validateImage(file) {
    const errors = []

    // Check file type
    if (!SUPPORTED_IMAGE_FORMATS.includes(file.type)) {
      errors.push(ERROR_MESSAGES.INVALID_IMAGE)
    }

    // Check file size
    if (file.size > MAX_IMAGE_SIZE) {
      errors.push(ERROR_MESSAGES.IMAGE_TOO_LARGE)
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  /**
   * Upload image to Cloudinary
   * @param {File} file - Image file to upload
   * @param {Function} onProgress - Progress callback
   * @returns {Promise<Object>} Upload result
   */
  async uploadToCloudinary(file, onProgress = null) {
    try {
      // Validate image first
      const validation = this.validateImage(file)
      if (!validation.isValid) {
        throw new Error(validation.errors[0])
      }

      if (!this.cloudinaryCloudName || !this.cloudinaryUploadPreset) {
        throw new Error('Cloudinary configuration missing')
      }

      const formData = new FormData()
      formData.append('file', file)
      formData.append('upload_preset', this.cloudinaryUploadPreset)
      formData.append('folder', 'adspark-uploads')
      formData.append('resource_type', 'image')

      const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${this.cloudinaryCloudName}/image/upload`

      const response = await uploadRequest(cloudinaryUrl, formData, onProgress)

      if (response.data?.secure_url) {
        return {
          success: true,
          url: response.data.secure_url,
          publicId: response.data.public_id,
          width: response.data.width,
          height: response.data.height,
          format: response.data.format,
          size: response.data.bytes,
          message: SUCCESS_MESSAGES.IMAGE_UPLOADED
        }
      }

      throw new Error('Upload failed - no URL returned')
    } catch (error) {
      console.error('Cloudinary upload failed:', error)
      throw new Error(`Upload failed: ${error.message}`)
    }
  }

  /**
   * Upload image via backend API
   * @param {File} file - Image file to upload
   * @param {Function} onProgress - Progress callback
   * @returns {Promise<Object>} Upload result
   */
  async uploadViaBackend(file, onProgress = null) {
    try {
      // Validate image first
      const validation = this.validateImage(file)
      if (!validation.isValid) {
        throw new Error(validation.errors[0])
      }

      const formData = new FormData()
      formData.append('image', file)
      formData.append('folder', 'product-images')

      const response = await uploadRequest('/api/images/upload', formData, onProgress)

      if (response.data?.success) {
        return {
          success: true,
          url: response.data.url,
          publicId: response.data.publicId,
          width: response.data.width,
          height: response.data.height,
          format: response.data.format,
          size: response.data.size,
          message: SUCCESS_MESSAGES.IMAGE_UPLOADED
        }
      }

      throw new Error(response.data?.message || 'Upload failed')
    } catch (error) {
      console.error('Backend upload failed:', error)
      throw new Error(`Upload failed: ${error.message}`)
    }
  }

  /**
   * Main upload method with fallback
   * @param {File} file - Image file to upload
   * @param {Function} onProgress - Progress callback
   * @returns {Promise<Object>} Upload result
   */
  async uploadImage(file, onProgress = null) {
    try {
      // Try Cloudinary first if configured
      if (this.cloudinaryCloudName && this.cloudinaryUploadPreset) {
        return await this.uploadToCloudinary(file, onProgress)
      } else {
        // Fallback to backend upload
        return await this.uploadViaBackend(file, onProgress)
      }
    } catch (error) {
      console.error('Image upload failed:', error)
      
      // In development, create a mock upload result
      if (import.meta.env.DEV) {
        return this.createMockUploadResult(file)
      }
      
      throw error
    }
  }

  /**
   * Process image for specific platform
   * @param {string} imageUrl - Source image URL
   * @param {string} platform - Target platform
   * @param {string} type - Image type (feed, story, etc.)
   * @returns {Promise<Object>} Processed image result
   */
  async processForPlatform(imageUrl, platform, type = 'feed') {
    try {
      const response = await apiRequest.post('/api/images/process', {
        imageUrl,
        platform,
        type
      })

      if (response.data?.success) {
        return {
          success: true,
          url: response.data.url,
          width: response.data.width,
          height: response.data.height,
          platform,
          type
        }
      }

      throw new Error(response.data?.message || 'Processing failed')
    } catch (error) {
      console.error('Image processing failed:', error)
      
      // In development, return original image
      if (import.meta.env.DEV) {
        return {
          success: true,
          url: imageUrl,
          width: platform === 'instagram' ? 1080 : 1080,
          height: platform === 'instagram' ? 1080 : 1920,
          platform,
          type,
          mock: true
        }
      }
      
      throw error
    }
  }

  /**
   * Generate image variations
   * @param {string} imageUrl - Source image URL
   * @param {Array} variations - Variation specifications
   * @returns {Promise<Array>} Generated variations
   */
  async generateVariations(imageUrl, variations) {
    try {
      const response = await apiRequest.post('/api/images/variations', {
        imageUrl,
        variations
      })

      if (response.data?.success) {
        return response.data.variations
      }

      throw new Error(response.data?.message || 'Variation generation failed')
    } catch (error) {
      console.error('Image variation generation failed:', error)
      
      // In development, return mock variations
      if (import.meta.env.DEV) {
        return variations.map((variation, index) => ({
          id: `variation-${index}`,
          url: imageUrl,
          ...variation,
          mock: true
        }))
      }
      
      throw error
    }
  }

  /**
   * Delete image
   * @param {string} publicId - Image public ID
   * @returns {Promise<boolean>} Deletion success
   */
  async deleteImage(publicId) {
    try {
      const response = await apiRequest.delete(`/api/images/${publicId}`)
      return response.data?.success || false
    } catch (error) {
      console.error('Image deletion failed:', error)
      return false
    }
  }

  /**
   * Get image metadata
   * @param {string} imageUrl - Image URL
   * @returns {Promise<Object>} Image metadata
   */
  async getImageMetadata(imageUrl) {
    try {
      const response = await apiRequest.get('/api/images/metadata', {
        params: { url: imageUrl }
      })

      if (response.data?.success) {
        return response.data.metadata
      }

      throw new Error('Failed to get image metadata')
    } catch (error) {
      console.error('Failed to get image metadata:', error)
      
      // Return basic metadata in development
      if (import.meta.env.DEV) {
        return {
          width: 1080,
          height: 1080,
          format: 'jpeg',
          size: 500000,
          mock: true
        }
      }
      
      throw error
    }
  }

  /**
   * Optimize image for web
   * @param {string} imageUrl - Source image URL
   * @param {Object} options - Optimization options
   * @returns {Promise<Object>} Optimized image result
   */
  async optimizeImage(imageUrl, options = {}) {
    const defaultOptions = {
      quality: 80,
      format: 'auto',
      width: null,
      height: null
    }

    const optimizationOptions = { ...defaultOptions, ...options }

    try {
      const response = await apiRequest.post('/api/images/optimize', {
        imageUrl,
        options: optimizationOptions
      })

      if (response.data?.success) {
        return {
          success: true,
          url: response.data.url,
          originalSize: response.data.originalSize,
          optimizedSize: response.data.optimizedSize,
          savings: response.data.savings
        }
      }

      throw new Error(response.data?.message || 'Optimization failed')
    } catch (error) {
      console.error('Image optimization failed:', error)
      
      // In development, return original image
      if (import.meta.env.DEV) {
        return {
          success: true,
          url: imageUrl,
          originalSize: 1000000,
          optimizedSize: 500000,
          savings: '50%',
          mock: true
        }
      }
      
      throw error
    }
  }

  /**
   * Create mock upload result for development
   * @param {File} file - Original file
   * @returns {Object} Mock upload result
   */
  createMockUploadResult(file) {
    const mockUrl = URL.createObjectURL(file)
    
    return {
      success: true,
      url: mockUrl,
      publicId: `mock-${Date.now()}`,
      width: 1080,
      height: 1080,
      format: file.type.split('/')[1],
      size: file.size,
      message: SUCCESS_MESSAGES.IMAGE_UPLOADED,
      mock: true
    }
  }

  /**
   * Convert file to base64
   * @param {File} file - File to convert
   * @returns {Promise<string>} Base64 string
   */
  async fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  /**
   * Resize image on client side
   * @param {File} file - Image file
   * @param {number} maxWidth - Maximum width
   * @param {number} maxHeight - Maximum height
   * @param {number} quality - JPEG quality (0-1)
   * @returns {Promise<Blob>} Resized image blob
   */
  async resizeImage(file, maxWidth = 1920, maxHeight = 1920, quality = 0.8) {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()

      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img
        
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width
            width = maxWidth
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height
            height = maxHeight
          }
        }

        canvas.width = width
        canvas.height = height

        // Draw and compress
        ctx.drawImage(img, 0, 0, width, height)
        
        canvas.toBlob(resolve, 'image/jpeg', quality)
      }

      img.onerror = reject
      img.src = URL.createObjectURL(file)
    })
  }
}

export default new ImageService()
