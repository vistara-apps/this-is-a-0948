import React, { useState } from 'react'
import { Upload, Wand2, Download, Share2, Loader2 } from 'lucide-react'
import { useUser } from '../context/UserContext'
import ImageUploader from './ImageUploader'
import CreativeCard from './CreativeCard'
import PlatformSelector from './PlatformSelector'
import PostButton from './PostButton'

const CreativeGenerator = () => {
  const { user, addAdCreative, addSocialPost } = useUser()
  const [uploadedImage, setUploadedImage] = useState(null)
  const [selectedPlatforms, setSelectedPlatforms] = useState(['instagram'])
  const [adPrompt, setAdPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedCreatives, setGeneratedCreatives] = useState([])
  const [selectedCreatives, setSelectedCreatives] = useState([])

  const handleImageUpload = (file) => {
    setUploadedImage(file)
    setGeneratedCreatives([])
    setSelectedCreatives([])
  }

  const generateCreatives = async () => {
    if (!uploadedImage) return

    setIsGenerating(true)
    
    // Simulate AI generation process
    setTimeout(() => {
      const mockCreatives = [
        {
          id: Date.now() + 1,
          url: '/api/placeholder/400/400',
          platform: 'instagram',
          style: 'modern',
          prompt: 'Modern minimalist style with clean background'
        },
        {
          id: Date.now() + 2,
          url: '/api/placeholder/400/600',
          platform: 'instagram',
          style: 'vibrant',
          prompt: 'Vibrant colors with dynamic composition'
        },
        {
          id: Date.now() + 3,
          url: '/api/placeholder/400/400',
          platform: 'tiktok',
          style: 'trendy',
          prompt: 'Trendy style optimized for TikTok audience'
        },
        {
          id: Date.now() + 4,
          url: '/api/placeholder/400/400',
          platform: 'instagram',
          style: 'luxury',
          prompt: 'Luxury brand aesthetic with premium feel'
        }
      ]

      const creative = {
        creativeId: Date.now().toString(),
        userId: user.userId,
        originalImageUrl: URL.createObjectURL(uploadedImage),
        generatedVariations: mockCreatives,
        creationTimestamp: Date.now(),
        postingStatus: 'draft'
      }

      setGeneratedCreatives(mockCreatives)
      addAdCreative(creative)
      setIsGenerating(false)
    }, 3000)
  }

  const toggleCreativeSelection = (creativeId) => {
    setSelectedCreatives(prev => 
      prev.includes(creativeId)
        ? prev.filter(id => id !== creativeId)
        : [...prev, creativeId]
    )
  }

  const postToSocial = async () => {
    const selectedItems = generatedCreatives.filter(c => selectedCreatives.includes(c.id))
    
    for (const creative of selectedItems) {
      const post = {
        postId: Date.now() + Math.random(),
        creativeId: creative.id,
        platform: creative.platform,
        accountId: `@${user.email.split('@')[0]}`,
        postUrl: `https://${creative.platform}.com/p/demo`,
        postTimestamp: Date.now(),
        performanceMetrics: {
          likes: Math.floor(Math.random() * 500) + 50,
          comments: Math.floor(Math.random() * 50) + 5,
          shares: Math.floor(Math.random() * 20) + 2,
          views: Math.floor(Math.random() * 2000) + 200
        }
      }
      addSocialPost(post)
    }

    setSelectedCreatives([])
    alert('Successfully posted to social media!')
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-white">
          Create AI-Powered Ad Creatives
        </h1>
        <p className="text-xl text-white/80">
          Upload your product image and let AI generate stunning ad variations
        </p>
      </div>

      {/* Upload Section */}
      <div className="bg-surface rounded-lg p-6 shadow-card">
        <h2 className="text-xl font-semibold text-textPrimary mb-4 flex items-center">
          <Upload className="w-5 h-5 mr-2" />
          Upload Product Image
        </h2>
        <ImageUploader onImageUpload={handleImageUpload} />
        {uploadedImage && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 font-medium">
              ✓ Image uploaded successfully: {uploadedImage.name}
            </p>
          </div>
        )}
      </div>

      {/* Configuration Section */}
      {uploadedImage && (
        <div className="bg-surface rounded-lg p-6 shadow-card animate-slide-up">
          <h2 className="text-xl font-semibold text-textPrimary mb-4">
            Configure Your Ads
          </h2>
          
          <div className="space-y-6">
            {/* Platform Selection */}
            <div>
              <label className="block text-sm font-medium text-textPrimary mb-2">
                Target Platforms
              </label>
              <PlatformSelector 
                selectedPlatforms={selectedPlatforms}
                onPlatformChange={setSelectedPlatforms}
              />
            </div>

            {/* Ad Prompt */}
            <div>
              <label className="block text-sm font-medium text-textPrimary mb-2">
                Ad Style & Message (Optional)
              </label>
              <textarea
                value={adPrompt}
                onChange={(e) => setAdPrompt(e.target.value)}
                placeholder="e.g., Modern minimalist style, summer vibes, luxury brand aesthetic..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                rows={3}
              />
            </div>

            {/* Generate Button */}
            <button
              onClick={generateCreatives}
              disabled={isGenerating}
              className="w-full bg-primary text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating AI Creatives...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5 mr-2" />
                  Generate Ad Creatives
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Generated Creatives */}
      {generatedCreatives.length > 0 && (
        <div className="bg-surface rounded-lg p-6 shadow-card animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-textPrimary">
              Generated Ad Creatives
            </h2>
            {selectedCreatives.length > 0 && (
              <PostButton 
                selectedCount={selectedCreatives.length}
                onPost={postToSocial}
              />
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {generatedCreatives.map((creative) => (
              <CreativeCard
                key={creative.id}
                creative={creative}
                isSelected={selectedCreatives.includes(creative.id)}
                onToggleSelection={() => toggleCreativeSelection(creative.id)}
              />
            ))}
          </div>

          {selectedCreatives.length === 0 && (
            <div className="text-center py-8">
              <p className="text-textSecondary">
                Select creatives above to post them to social media
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default CreativeGenerator