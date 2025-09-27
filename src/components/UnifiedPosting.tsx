import React, { useState, useEffect } from 'react';
import {
  PaperAirplaneIcon,
  PhotoIcon,
  VideoCameraIcon,
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
  PlusIcon,
  EyeIcon
} from '@heroicons/react/24/outline';

interface ConnectedAccount {
  platform: string;
  is_valid: boolean;
  profile?: {
    name: string;
    username?: string;
    profile_image_url?: string;
  };
}

interface PostContent {
  text: string;
  media?: File[];
  scheduled_time?: string;
  platforms: string[];
}

interface PostResult {
  platform: string;
  success: boolean;
  post_id?: string;
  error?: string;
}

const PLATFORM_CONFIGS = {
  twitter: { name: 'Twitter/X', icon: '𝕏', color: 'bg-black', limit: 280 },
  facebook: { name: 'Facebook', icon: 'f', color: 'bg-blue-600', limit: 63206 },
  instagram: { name: 'Instagram', icon: '📷', color: 'bg-gradient-to-r from-purple-500 to-pink-500', limit: 2200 },
  linkedin: { name: 'LinkedIn', icon: 'in', color: 'bg-blue-700', limit: 3000 },
  youtube: { name: 'YouTube', icon: '▶️', color: 'bg-red-600', limit: 5000 },
  tiktok: { name: 'TikTok', icon: '🎵', color: 'bg-black', limit: 2200 },
  pinterest: { name: 'Pinterest', icon: '📌', color: 'bg-red-500', limit: 500 }
};

const UnifiedPosting: React.FC = () => {
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);
  const [postContent, setPostContent] = useState<PostContent>({
    text: '',
    platforms: []
  });
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [postResults, setPostResults] = useState<PostResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    fetchConnectedAccounts();
  }, []);

  const fetchConnectedAccounts = async () => {
    try {
      const response = await fetch('/api/social/accounts?user_id=default_user');
      const data = await response.json();
      
      if (response.ok) {
        const validAccounts = (data.accounts || []).filter((account: ConnectedAccount) => account.is_valid);
        setConnectedAccounts(validAccounts);
        
        // Fetch profiles for connected accounts
        for (const account of validAccounts) {
          fetchAccountProfile(account.platform);
        }
      }
    } catch (err) {
      console.error('Failed to fetch accounts:', err);
    }
  };

  const fetchAccountProfile = async (platform: string) => {
    try {
      const response = await fetch(`/api/social/profile/${platform}?user_id=default_user`);
      const data = await response.json();
      
      if (response.ok && data.success) {
        setConnectedAccounts(prev => 
          prev.map(account => 
            account.platform === platform 
              ? { ...account, profile: data.profile }
              : account
          )
        );
      }
    } catch (err) {
      console.error(`Failed to fetch profile for ${platform}:`, err);
    }
  };

  const handlePlatformToggle = (platform: string) => {
    setPostContent(prev => ({
      ...prev,
      platforms: prev.platforms.includes(platform)
        ? prev.platforms.filter(p => p !== platform)
        : [...prev.platforms, platform]
    }));
  };

  const handleMediaUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setMediaFiles(prev => [...prev, ...files]);
  };

  const removeMediaFile = (index: number) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getCharacterCount = () => {
    return postContent.text.length;
  };

  const getCharacterLimit = () => {
    if (postContent.platforms.length === 0) return 280;
    return Math.min(...postContent.platforms.map(p => PLATFORM_CONFIGS[p as keyof typeof PLATFORM_CONFIGS]?.limit || 280));
  };

  const isOverLimit = () => {
    return getCharacterCount() > getCharacterLimit();
  };

  const canPost = () => {
    return postContent.text.trim() && 
           postContent.platforms.length > 0 && 
           !isOverLimit() && 
           !isPosting &&
           (!isScheduled || scheduledTime);
  };

  const handlePost = async () => {
    if (!canPost()) return;

    setIsPosting(true);
    setPostResults([]);
    setShowResults(false);

    try {
      const formData = new FormData();
      formData.append('content', postContent.text);
      formData.append('platforms', JSON.stringify(postContent.platforms));
      formData.append('user_id', 'default_user');
      
      if (isScheduled && scheduledTime) {
        formData.append('scheduled_time', scheduledTime);
      }

      // Add media files
      mediaFiles.forEach((file, index) => {
        formData.append(`media_${index}`, file);
      });

      const response = await fetch('/api/social/post/unified', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      
      if (response.ok) {
        setPostResults(data.results || []);
        setShowResults(true);
        
        // Clear form if all posts were successful
        const allSuccessful = data.results.every((result: PostResult) => result.success);
        if (allSuccessful) {
          setPostContent({ text: '', platforms: [] });
          setMediaFiles([]);
          setIsScheduled(false);
          setScheduledTime('');
        }
      } else {
        setPostResults([{
          platform: 'error',
          success: false,
          error: data.error || 'Failed to post'
        }]);
        setShowResults(true);
      }
    } catch (err) {
      setPostResults([{
        platform: 'error',
        success: false,
        error: 'Network error occurred'
      }]);
      setShowResults(true);
    } finally {
      setIsPosting(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 5); // Minimum 5 minutes from now
    return now.toISOString().slice(0, 16);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Unified Posting</h1>
        <p className="text-gray-600">
          Create and publish content across multiple social media platforms simultaneously.
        </p>
      </div>

      {/* Post Results */}
      {showResults && (
        <div className="mb-6 bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Post Results</h2>
            <button
              onClick={() => setShowResults(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
          
          <div className="space-y-3">
            {postResults.map((result, index) => (
              <div
                key={index}
                className={`flex items-center p-3 rounded-lg ${
                  result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                }`}
              >
                {result.success ? (
                  <CheckCircleIcon className="h-5 w-5 text-green-500 mr-3" />
                ) : (
                  <ExclamationTriangleIcon className="h-5 w-5 text-red-500 mr-3" />
                )}
                
                <div className="flex-1">
                  <div className="font-medium">
                    {result.platform === 'error' ? 'Error' : PLATFORM_CONFIGS[result.platform as keyof typeof PLATFORM_CONFIGS]?.name}
                  </div>
                  {result.success ? (
                    <div className="text-sm text-green-700">
                      Posted successfully {result.post_id && `(ID: ${result.post_id})`}
                    </div>
                  ) : (
                    <div className="text-sm text-red-700">{result.error}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg border p-6">
        {/* Platform Selection */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Select Platforms</h3>
          
          {connectedAccounts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="mb-2">No connected accounts found.</p>
              <p className="text-sm">Connect your social media accounts to start posting.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {connectedAccounts.map((account) => {
                const config = PLATFORM_CONFIGS[account.platform as keyof typeof PLATFORM_CONFIGS];
                const isSelected = postContent.platforms.includes(account.platform);
                
                return (
                  <button
                    key={account.platform}
                    onClick={() => handlePlatformToggle(account.platform)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded ${config?.color} flex items-center justify-center text-white text-sm font-bold mr-2`}>
                        {config?.icon}
                      </div>
                      <div className="text-left">
                        <div className="font-medium text-sm">{config?.name}</div>
                        <div className="text-xs text-gray-500">
                          @{account.profile?.username || account.profile?.name}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Content Input */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <label className="text-lg font-semibold text-gray-900">Content</label>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setPreviewMode(!previewMode)}
                className={`flex items-center px-3 py-1 rounded-lg text-sm ${
                  previewMode ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'
                }`}
              >
                <EyeIcon className="h-4 w-4 mr-1" />
                Preview
              </button>
              <div className={`text-sm ${isOverLimit() ? 'text-red-500' : 'text-gray-500'}`}>
                {getCharacterCount()}/{getCharacterLimit()}
              </div>
            </div>
          </div>
          
          {previewMode ? (
            <div className="min-h-[120px] p-4 border rounded-lg bg-gray-50">
              <div className="whitespace-pre-wrap text-gray-900">
                {postContent.text || 'Your post content will appear here...'}
              </div>
            </div>
          ) : (
            <textarea
              value={postContent.text}
              onChange={(e) => setPostContent(prev => ({ ...prev, text: e.target.value }))}
              placeholder="What's on your mind? Share your thoughts across all your social platforms..."
              className={`w-full h-32 p-4 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                isOverLimit() ? 'border-red-300' : 'border-gray-300'
              }`}
            />
          )}
          
          {isOverLimit() && (
            <p className="mt-2 text-sm text-red-500">
              Content exceeds the character limit for selected platforms.
            </p>
          )}
        </div>

        {/* Media Upload */}
        <div className="mb-6">
          <label className="text-lg font-semibold text-gray-900 mb-3 block">Media</label>
          
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleMediaUpload}
              className="hidden"
              id="media-upload"
            />
            
            {mediaFiles.length === 0 ? (
              <label
                htmlFor="media-upload"
                className="cursor-pointer flex flex-col items-center justify-center text-gray-500 hover:text-gray-700"
              >
                <div className="flex items-center mb-2">
                  <PhotoIcon className="h-8 w-8 mr-2" />
                  <VideoCameraIcon className="h-8 w-8" />
                </div>
                <p className="text-sm">Click to upload images or videos</p>
                <p className="text-xs text-gray-400 mt-1">PNG, JPG, GIF, MP4, MOV up to 10MB each</p>
              </label>
            ) : (
              <div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  {mediaFiles.map((file, index) => (
                    <div key={index} className="relative">
                      <div className="bg-gray-100 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs text-gray-600 truncate">{file.name}</span>
                          <button
                            onClick={() => removeMediaFile(index)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <XMarkIcon className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="text-xs text-gray-500">{formatFileSize(file.size)}</div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <label
                  htmlFor="media-upload"
                  className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Add More Media
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Scheduling */}
        <div className="mb-6">
          <div className="flex items-center mb-3">
            <input
              type="checkbox"
              id="schedule-post"
              checked={isScheduled}
              onChange={(e) => setIsScheduled(e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="schedule-post" className="ml-2 text-lg font-semibold text-gray-900">
              Schedule Post
            </label>
          </div>
          
          {isScheduled && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <CalendarIcon className="h-5 w-5 text-gray-400 mr-2" />
                <input
                  type="datetime-local"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  min={getMinDateTime()}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="text-sm text-gray-500">
                <ClockIcon className="h-4 w-4 inline mr-1" />
                Posts will be published at the scheduled time
              </div>
            </div>
          )}
        </div>

        {/* Post Button */}
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">
            {postContent.platforms.length > 0 && (
              <span>
                Posting to {postContent.platforms.length} platform{postContent.platforms.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          
          <button
            onClick={handlePost}
            disabled={!canPost()}
            className={`flex items-center px-6 py-3 rounded-lg font-medium ${
              canPost()
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {isPosting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                {isScheduled ? 'Scheduling...' : 'Posting...'}
              </>
            ) : (
              <>
                <PaperAirplaneIcon className="h-4 w-4 mr-2" />
                {isScheduled ? 'Schedule Post' : 'Post Now'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UnifiedPosting;