import React from 'react'
import { AlertCircle, X, RefreshCw } from 'lucide-react'

const ErrorMessage = ({ 
  error, 
  title = 'Something went wrong',
  onRetry = null,
  onDismiss = null,
  variant = 'error',
  className = ''
}) => {
  const variantClasses = {
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800'
  }

  const iconClasses = {
    error: 'text-red-500',
    warning: 'text-yellow-500',
    info: 'text-blue-500'
  }

  const message = typeof error === 'string' ? error : error?.message || 'An unexpected error occurred'

  return (
    <div className={`border rounded-lg p-4 ${variantClasses[variant]} ${className}`}>
      <div className="flex items-start">
        <AlertCircle className={`w-5 h-5 mt-0.5 mr-3 flex-shrink-0 ${iconClasses[variant]}`} />
        
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium mb-1">
            {title}
          </h3>
          <p className="text-sm opacity-90">
            {message}
          </p>
          
          {(onRetry || onDismiss) && (
            <div className="flex items-center space-x-3 mt-3">
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="inline-flex items-center text-sm font-medium hover:underline"
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Try again
                </button>
              )}
              {onDismiss && (
                <button
                  onClick={onDismiss}
                  className="text-sm font-medium hover:underline"
                >
                  Dismiss
                </button>
              )}
            </div>
          )}
        </div>
        
        {onDismiss && (
          <button
            onClick={onDismiss}
            className={`ml-3 flex-shrink-0 ${iconClasses[variant]} hover:opacity-70`}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  )
}

// Inline error for form fields
export const FieldError = ({ error, className = '' }) => {
  if (!error) return null

  return (
    <p className={`text-sm text-red-600 mt-1 ${className}`}>
      {typeof error === 'string' ? error : error.message}
    </p>
  )
}

// Error boundary fallback component
export const ErrorFallback = ({ error, resetError }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full">
        <ErrorMessage
          error={error}
          title="Application Error"
          onRetry={resetError}
          className="shadow-lg"
        />
      </div>
    </div>
  )
}

// Toast-style error notification
export const ErrorToast = ({ 
  error, 
  isVisible, 
  onDismiss,
  duration = 5000,
  className = ''
}) => {
  React.useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(onDismiss, duration)
      return () => clearTimeout(timer)
    }
  }, [isVisible, duration, onDismiss])

  if (!isVisible) return null

  return (
    <div className={`fixed top-4 right-4 z-50 max-w-sm w-full ${className}`}>
      <ErrorMessage
        error={error}
        onDismiss={onDismiss}
        className="shadow-lg animate-slide-up"
      />
    </div>
  )
}

export default ErrorMessage
