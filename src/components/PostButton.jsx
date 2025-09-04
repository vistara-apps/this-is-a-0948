import React, { useState } from 'react'
import { Share2, Loader2 } from 'lucide-react'

const PostButton = ({ selectedCount, onPost, variant = 'default' }) => {
  const [isPosting, setIsPosting] = useState(false)

  const handlePost = async () => {
    setIsPosting(true)
    try {
      await onPost()
    } finally {
      setIsPosting(false)
    }
  }

  if (variant === 'disabled') {
    return (
      <button
        disabled
        className="bg-gray-300 text-gray-500 px-6 py-2 rounded-lg font-medium cursor-not-allowed"
      >
        Select creatives to post
      </button>
    )
  }

  return (
    <button
      onClick={handlePost}
      disabled={isPosting || selectedCount === 0}
      className="bg-accent text-white px-6 py-2 rounded-lg font-medium hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center"
    >
      {isPosting ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Posting...
        </>
      ) : (
        <>
          <Share2 className="w-4 h-4 mr-2" />
          Post {selectedCount} creative{selectedCount !== 1 ? 's' : ''}
        </>
      )}
    </button>
  )
}

export default PostButton