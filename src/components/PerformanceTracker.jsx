import React, { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { TrendingUp, Eye, Heart, MessageCircle, Share } from 'lucide-react'
import { useUser } from '../context/UserContext'

const PerformanceTracker = () => {
  const { socialPosts } = useUser()
  const [timeRange, setTimeRange] = useState('7d')

  // Mock performance data for charts
  const performanceData = [
    { name: 'Mon', likes: 45, views: 234, engagement: 8.2 },
    { name: 'Tue', likes: 67, views: 345, engagement: 12.1 },
    { name: 'Wed', likes: 89, views: 456, engagement: 15.3 },
    { name: 'Thu', likes: 123, views: 567, engagement: 18.7 },
    { name: 'Fri', likes: 156, views: 678, engagement: 22.1 },
    { name: 'Sat', likes: 198, views: 789, engagement: 25.8 },
    { name: 'Sun', likes: 234, views: 890, engagement: 28.4 }
  ]

  const totalMetrics = socialPosts.reduce((acc, post) => {
    const metrics = post.performanceMetrics || {}
    return {
      totalLikes: acc.totalLikes + (metrics.likes || 0),
      totalViews: acc.totalViews + (metrics.views || 0),
      totalComments: acc.totalComments + (metrics.comments || 0),
      totalShares: acc.totalShares + (metrics.shares || 0)
    }
  }, { totalLikes: 0, totalViews: 0, totalComments: 0, totalShares: 0 })

  const engagementRate = totalMetrics.totalViews > 0 
    ? ((totalMetrics.totalLikes + totalMetrics.totalComments + totalMetrics.totalShares) / totalMetrics.totalViews * 100).toFixed(1)
    : 0

  const metricCards = [
    {
      title: 'Total Views',
      value: totalMetrics.totalViews.toLocaleString(),
      icon: Eye,
      change: '+12.5%',
      positive: true
    },
    {
      title: 'Total Likes',
      value: totalMetrics.totalLikes.toLocaleString(),
      icon: Heart,
      change: '+18.2%',
      positive: true
    },
    {
      title: 'Comments',
      value: totalMetrics.totalComments.toLocaleString(),
      icon: MessageCircle,
      change: '+8.7%',
      positive: true
    },
    {
      title: 'Engagement Rate',
      value: `${engagementRate}%`,
      icon: TrendingUp,
      change: '+2.1%',
      positive: true
    }
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-white">
          Performance Analytics
        </h1>
        <p className="text-xl text-white/80">
          Track your ad performance across all platforms
        </p>
      </div>

      {/* Time Range Selector */}
      <div className="flex justify-center">
        <div className="bg-surface rounded-lg p-1 shadow-card">
          {['7d', '30d', '90d'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                timeRange === range
                  ? 'bg-primary text-white'
                  : 'text-textSecondary hover:text-textPrimary'
              }`}
            >
              {range === '7d' ? 'Last 7 days' : range === '30d' ? 'Last 30 days' : 'Last 90 days'}
            </button>
          ))}
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricCards.map((metric) => {
          const Icon = metric.icon
          return (
            <div key={metric.title} className="bg-surface rounded-lg p-6 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <span className={`text-sm font-medium ${
                  metric.positive ? 'text-green-600' : 'text-red-600'
                }`}>
                  {metric.change}
                </span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-textPrimary mb-1">
                  {metric.value}
                </h3>
                <p className="text-textSecondary text-sm">
                  {metric.title}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Engagement Chart */}
        <div className="bg-surface rounded-lg p-6 shadow-card">
          <h3 className="text-xl font-semibold text-textPrimary mb-4">
            Daily Engagement
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="likes" fill="hsl(215, 80%, 50%)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Views Chart */}
        <div className="bg-surface rounded-lg p-6 shadow-card">
          <h3 className="text-xl font-semibold text-textPrimary mb-4">
            Daily Views
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="views" 
                stroke="hsl(190, 70%, 60%)" 
                strokeWidth={3}
                dot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Posts Performance */}
      <div className="bg-surface rounded-lg p-6 shadow-card">
        <h3 className="text-xl font-semibold text-textPrimary mb-4">
          Recent Posts Performance
        </h3>
        <div className="space-y-4">
          {socialPosts.map((post) => (
            <div key={post.postId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-semibold">
                    {post.platform === 'instagram' ? 'IG' : 'TT'}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-textPrimary">
                    {post.platform} Post
                  </p>
                  <p className="text-sm text-textSecondary">
                    {new Date(post.postTimestamp).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex space-x-6 text-sm">
                <div className="text-center">
                  <p className="font-semibold text-textPrimary">
                    {post.performanceMetrics?.views || 0}
                  </p>
                  <p className="text-textSecondary">Views</p>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-textPrimary">
                    {post.performanceMetrics?.likes || 0}
                  </p>
                  <p className="text-textSecondary">Likes</p>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-textPrimary">
                    {post.performanceMetrics?.comments || 0}
                  </p>
                  <p className="text-textSecondary">Comments</p>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-textPrimary">
                    {((post.performanceMetrics?.likes || 0) / (post.performanceMetrics?.views || 1) * 100).toFixed(1)}%
                  </p>
                  <p className="text-textSecondary">Engagement</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default PerformanceTracker