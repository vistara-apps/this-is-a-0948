import React from 'react'
import { TrendingUp, Zap, Target, Users } from 'lucide-react'
import { useUser } from '../context/UserContext'
import DashboardWidget from './DashboardWidget'
import SocialConnectButton from './SocialConnectButton'

const Dashboard = () => {
  const { user, adCreatives, socialPosts } = useUser()

  const dashboardStats = [
    {
      title: 'Ad Creatives Generated',
      value: adCreatives.length,
      icon: Zap,
      change: '+12%',
      positive: true
    },
    {
      title: 'Total Engagement',
      value: socialPosts.reduce((acc, post) => acc + (post.performanceMetrics?.likes || 0), 0),
      icon: TrendingUp,
      change: '+18%',
      positive: true
    },
    {
      title: 'Active Campaigns',
      value: socialPosts.length,
      icon: Target,
      change: '+5%',
      positive: true
    },
    {
      title: 'Reach',
      value: socialPosts.reduce((acc, post) => acc + (post.performanceMetrics?.views || 0), 0),
      icon: Users,
      change: '+22%',
      positive: true
    }
  ]

  const getUsageLimits = () => {
    const limits = {
      free: { generations: 5, posts: 3 },
      pro: { generations: 50, posts: 30 },
      unlimited: { generations: '∞', posts: '∞' }
    }
    return limits[user.subscriptionTier] || limits.free
  }

  const limits = getUsageLimits()

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="glass-morphism rounded-lg p-8 text-white">
        <h1 className="text-4xl font-bold mb-4">
          Welcome back! 👋
        </h1>
        <p className="text-xl text-white/80 mb-6">
          Ready to create stunning ad campaigns that convert?
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <button className="bg-white text-primary px-6 py-3 rounded-lg font-semibold hover:bg-white/90 transition-colors">
            Create New Campaign
          </button>
          <button className="border border-white/30 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors">
            View Analytics
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardStats.map((stat) => (
          <DashboardWidget key={stat.title} stat={stat} />
        ))}
      </div>

      {/* Usage and Social Connections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Usage Tracking */}
        <div className="bg-surface rounded-lg p-6 shadow-card">
          <h3 className="text-xl font-semibold text-textPrimary mb-4">
            Monthly Usage
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-textSecondary">Ad Generations</span>
                <span className="text-textPrimary font-medium">
                  {user.usage.generationsThisMonth} / {limits.generations}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ 
                    width: limits.generations === '∞' 
                      ? '100%' 
                      : `${Math.min((user.usage.generationsThisMonth / limits.generations) * 100, 100)}%` 
                  }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-textSecondary">Social Posts</span>
                <span className="text-textPrimary font-medium">
                  {user.usage.postsThisMonth} / {limits.posts}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-accent h-2 rounded-full transition-all duration-300"
                  style={{ 
                    width: limits.posts === '∞' 
                      ? '100%' 
                      : `${Math.min((user.usage.postsThisMonth / limits.posts) * 100, 100)}%` 
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Social Connections */}
        <div className="bg-surface rounded-lg p-6 shadow-card">
          <h3 className="text-xl font-semibold text-textPrimary mb-4">
            Connected Accounts
          </h3>
          <div className="space-y-3">
            <SocialConnectButton platform="instagram" />
            <SocialConnectButton platform="tiktok" />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-surface rounded-lg p-6 shadow-card">
        <h3 className="text-xl font-semibold text-textPrimary mb-4">
          Recent Activity
        </h3>
        <div className="space-y-4">
          {socialPosts.slice(0, 3).map((post) => (
            <div key={post.postId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">
                    {post.platform === 'instagram' ? 'IG' : 'TT'}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-textPrimary">
                    Posted to {post.platform}
                  </p>
                  <p className="text-sm text-textSecondary">
                    {new Date(post.postTimestamp).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-textPrimary">
                  {post.performanceMetrics?.likes || 0} likes
                </p>
                <p className="text-sm text-textSecondary">
                  {post.performanceMetrics?.views || 0} views
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Dashboard