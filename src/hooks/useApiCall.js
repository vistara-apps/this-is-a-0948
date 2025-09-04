import { useState, useCallback, useRef, useEffect } from 'react'

/**
 * Custom hook for handling API calls with loading, error, and success states
 * @param {Function} apiFunction - The API function to call
 * @param {Object} options - Configuration options
 * @returns {Object} API call state and methods
 */
export const useApiCall = (apiFunction, options = {}) => {
  const {
    immediate = false,
    onSuccess = null,
    onError = null,
    retries = 0,
    retryDelay = 1000
  } = options

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [lastCallTime, setLastCallTime] = useState(null)
  
  const abortControllerRef = useRef(null)
  const retriesRef = useRef(0)

  // Cleanup function
  const cleanup = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
  }, [])

  // Execute API call
  const execute = useCallback(async (...args) => {
    // Cancel previous request
    cleanup()
    
    // Create new abort controller
    abortControllerRef.current = new AbortController()
    
    setLoading(true)
    setError(null)
    setLastCallTime(Date.now())
    retriesRef.current = 0

    const attemptCall = async (attemptNumber = 0) => {
      try {
        const result = await apiFunction(...args, {
          signal: abortControllerRef.current?.signal
        })
        
        setData(result)
        setLoading(false)
        
        if (onSuccess) {
          onSuccess(result)
        }
        
        return result
      } catch (err) {
        // Don't handle aborted requests
        if (err.name === 'AbortError') {
          return
        }

        // Retry logic
        if (attemptNumber < retries) {
          retriesRef.current = attemptNumber + 1
          
          // Wait before retrying
          await new Promise(resolve => setTimeout(resolve, retryDelay * Math.pow(2, attemptNumber)))
          
          // Check if component is still mounted and request wasn't cancelled
          if (abortControllerRef.current && !abortControllerRef.current.signal.aborted) {
            return attemptCall(attemptNumber + 1)
          }
        }

        setError(err)
        setLoading(false)
        
        if (onError) {
          onError(err)
        }
        
        throw err
      }
    }

    return attemptCall()
  }, [apiFunction, onSuccess, onError, retries, retryDelay, cleanup])

  // Reset state
  const reset = useCallback(() => {
    cleanup()
    setData(null)
    setError(null)
    setLoading(false)
    setLastCallTime(null)
    retriesRef.current = 0
  }, [cleanup])

  // Execute immediately if requested
  useEffect(() => {
    if (immediate) {
      execute()
    }
    
    // Cleanup on unmount
    return cleanup
  }, [immediate, execute, cleanup])

  return {
    data,
    loading,
    error,
    execute,
    reset,
    lastCallTime,
    retryCount: retriesRef.current
  }
}

/**
 * Hook for handling multiple API calls
 * @param {Object} apiCalls - Object with API call configurations
 * @returns {Object} Combined state and methods
 */
export const useMultipleApiCalls = (apiCalls) => {
  const [globalLoading, setGlobalLoading] = useState(false)
  const [globalError, setGlobalError] = useState(null)
  
  const calls = {}
  const loadingStates = {}
  
  // Create individual API call hooks
  Object.keys(apiCalls).forEach(key => {
    const { apiFunction, ...options } = apiCalls[key]
    calls[key] = useApiCall(apiFunction, options)
    loadingStates[key] = calls[key].loading
  })

  // Update global loading state
  useEffect(() => {
    const isAnyLoading = Object.values(loadingStates).some(loading => loading)
    setGlobalLoading(isAnyLoading)
  }, [loadingStates])

  // Update global error state
  useEffect(() => {
    const errors = Object.values(calls).map(call => call.error).filter(Boolean)
    setGlobalError(errors.length > 0 ? errors[0] : null)
  }, [calls])

  // Execute all calls
  const executeAll = useCallback(async () => {
    const promises = Object.values(calls).map(call => call.execute())
    return Promise.allSettled(promises)
  }, [calls])

  // Reset all calls
  const resetAll = useCallback(() => {
    Object.values(calls).forEach(call => call.reset())
    setGlobalError(null)
  }, [calls])

  return {
    calls,
    globalLoading,
    globalError,
    executeAll,
    resetAll
  }
}

/**
 * Hook for paginated API calls
 * @param {Function} apiFunction - The API function to call
 * @param {Object} options - Configuration options
 * @returns {Object} Pagination state and methods
 */
export const usePaginatedApiCall = (apiFunction, options = {}) => {
  const {
    pageSize = 10,
    initialPage = 1,
    ...apiOptions
  } = options

  const [currentPage, setCurrentPage] = useState(initialPage)
  const [totalPages, setTotalPages] = useState(0)
  const [totalItems, setTotalItems] = useState(0)
  const [allData, setAllData] = useState([])

  const apiCall = useApiCall(
    async (...args) => {
      const result = await apiFunction(...args, {
        page: currentPage,
        limit: pageSize
      })
      
      // Update pagination info
      if (result.pagination) {
        setTotalPages(result.pagination.totalPages || 0)
        setTotalItems(result.pagination.totalItems || 0)
      }
      
      // Accumulate data for "load more" functionality
      if (currentPage === 1) {
        setAllData(result.data || [])
      } else {
        setAllData(prev => [...prev, ...(result.data || [])])
      }
      
      return result
    },
    apiOptions
  )

  // Load next page
  const loadMore = useCallback(() => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1)
    }
  }, [currentPage, totalPages])

  // Go to specific page
  const goToPage = useCallback((page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }, [totalPages])

  // Reset pagination
  const resetPagination = useCallback(() => {
    setCurrentPage(initialPage)
    setTotalPages(0)
    setTotalItems(0)
    setAllData([])
    apiCall.reset()
  }, [initialPage, apiCall])

  // Execute when page changes
  useEffect(() => {
    if (currentPage > initialPage || apiOptions.immediate) {
      apiCall.execute()
    }
  }, [currentPage])

  return {
    ...apiCall,
    data: allData,
    currentPage,
    totalPages,
    totalItems,
    pageSize,
    hasMore: currentPage < totalPages,
    loadMore,
    goToPage,
    resetPagination
  }
}

export default useApiCall
