import React, { useState } from 'react'
import { Upload, Wand2, Download, Share2, Loader2 } from 'lucide-react'
import { useUser } from '../context/UserContext'
import ImageUploader from './ImageUploader'
import CreativeCard from './CreativeCard'
import PlatformSelector from './PlatformSelector'
import PostButton from './PostButton'
import aiService from '../services/aiService'
import socialMediaService from '../services/socialMediaService'
import { SUCCESS_MESSAGES, ERROR_MESSAGES } from '../utils/constants'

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
    
    try {
      // Use the AI service to generate creatives
      const variations = await aiService.generateCreatives({
        imageUrl: URL.createObjectURL(uploadedImage),
        prompt: adPrompt,
        platforms: selectedPlatforms,
        style: 'modern', // Could be made configurable
        count: 4
      })

      const creative = {
        creativeId: Date.now().toString(),
        userId: user.userId,
        originalImageUrl: URL.createObjectURL(uploadedImage),
        generatedVariations: variations,
        creationTimestamp: Date.now(),
        postingStatus: 'draft'
      }

      setGeneratedCreatives(variations)
      addAdCreative(creative)
      
      // Show success message
      console.log(SUCCESS_MESSAGES.CREATIVES_GENERATED)
    } catch (error) {
      console.error('Creative generation failed:', error)
      alert(error.message || ERROR_MESSAGES.GENERATION_FAILED)
    } finally {
      setIsGenerating(false)
    }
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
    
    try {
      const results = []
      
      for (const creative of selectedItems) {
        let result
        
        if (creative.platform === 'instagram') {
          result = await socialMediaService.postToInstagram({
            imageUrl: creative.url,
            caption: `Generated with AdSpark AI - ${creative.style} style`
          })
        } else if (creative.platform === 'tiktok') {
          result = await socialMediaService.postToTikTok({
            imageUrl: creative.url,
            caption: `Generated with AdSpark AI - ${creative.style} style`
          })
        }
        
        if (result?.success) {
          const post = {
            postId: result.postId,
            creativeId: creative.id,
            platform: creative.platform,
            accountId: `@${user.email.split('@')[0]}`,
            postUrl: result.postUrl,
            postTimestamp: Date.now(),
            performanceMetrics: {
              likes: 0,
              comments: 0,
              shares: 0,
              views: 0
            }
          }
          addSocialPost(post)
          results.push(result)
        }
      }

      setSelectedCreatives([])
      
      if (results.length > 0) {
        alert(SUCCESS_MESSAGES.SOCIAL_POSTED)
      } else {
        alert('Some posts failed. Please check your social media connections.')
      }
    } catch (error) {
      console.error('Social posting failed:', error)
      alert(error.message || ERROR_MESSAGES.SOCIAL_POST_FAILED)
    }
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
