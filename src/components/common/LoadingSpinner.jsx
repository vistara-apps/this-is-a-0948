import React from 'react'
import { Loader2 } from 'lucide-react'

const LoadingSpinner = ({ 
  size = 'md', 
  text = '', 
  className = '',
  variant = 'primary'
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  }

  const variantClasses = {
    primary: 'text-primary',
    white: 'text-white',
    gray: 'text-gray-500',
    accent: 'text-accent'
  }

  return (
    <div className={`flex items-center justify-center space-x-2 ${className}`}>
      <Loader2 
        className={`animate-spin ${sizeClasses[size]} ${variantClasses[variant]}`} 
      />
      {text && (
        <span className={`text-sm ${variantClasses[variant]}`}>
          {text}
        </span>
      )}
    </div>
  )
}

// Overlay loading spinner for full-screen loading
export const LoadingOverlay = ({ 
  isVisible, 
  text = 'Loading...', 
  className = '' 
}) => {
  if (!isVisible) return null

  return (
    <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ${className}`}>
      <div className="bg-white rounded-lg p-6 shadow-lg">
        <LoadingSpinner size="lg" text={text} />
      </div>
    </div>
  )
}

// Inline loading spinner for components
export const InlineLoader = ({ 
  isLoading, 
  children, 
  text = 'Loading...', 
  className = '' 
}) => {
  if (isLoading) {
    return (
      <div className={`flex items-center justify-center py-8 ${className}`}>
        <LoadingSpinner text={text} />
      </div>
    )
  }

  return children
}

// Button loading state
export const LoadingButton = ({ 
  isLoading, 
  children, 
  loadingText = 'Loading...', 
  className = '',
  disabled,
  ...props 
}) => {
  return (
    <button
      className={`flex items-center justify-center space-x-2 ${className}`}
      disabled={isLoading || disabled}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
      <span>{isLoading ? loadingText : children}</span>
    </button>
  )
}

export default LoadingSpinner
