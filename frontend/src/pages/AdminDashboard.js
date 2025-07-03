import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = process.env.REACT_APP_BACKEND_URL + '/api';

const AdminDashboard = () => {
  const [movieConfig, setMovieConfig] = useState({
    movie_title: '',
    movie_subtitle: '',
    description: '',
    director: '',
    cast: [],
    rating: '',
    runtime: '',
    genre: [],
    background_color: '#000000',
    text_color: '#ffffff',
    accent_color: '#ef4444',
    primary_gradient: {
      type: 'linear',
      direction: '135deg',
      colors: ['#ef4444', '#dc2626']
    },
    secondary_gradient: {
      type: 'radial',
      direction: 'circle at center',
      colors: ['#f97316', '#ea580c']
    },
    typography: {
      title_font: 'Inter',
      body_font: 'Inter',
      title_weight: '800',
      body_weight: '400'
    },
    film_details: {
      logline: '',
      synopsis: '',
      production_notes: '',
      festival_selections: [],
      content_warnings: [],
      languages: ['English'],
      subtitles: ['English']
    },
    film_assets: {
      poster_image: null,
      backdrop_image: null,
      trailer_url: null,
      badge_images: [],
      video_gallery: []
    },
    social_links: {
      instagram: '',
      twitter: '',
      facebook: '',
      tiktok: '',
      website: ''
    }
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  // Load existing configuration
  useEffect(() => {
    loadMovieConfig();
  }, []);

  const loadMovieConfig = async () => {
    try {
      const response = await axios.get(`${API_BASE}/movies/?limit=1`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        }
      });
      
      if (response.data && response.data.length > 0) {
        setMovieConfig(response.data[0]);
      }
    } catch (error) {
      console.error('Error loading movie config:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateConfig = (field, value) => {
    setMovieConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const updateNestedConfig = (parent, field, value) => {
    setMovieConfig(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  const saveConfiguration = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await axios.post(
        `${API_BASE}/movies/configuration`,
        movieConfig,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      alert('Configuration saved successfully!');
    } catch (error) {
      console.error('Error saving configuration:', error);
      alert('Error saving configuration. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'general', label: 'General', icon: '📝' },
    { id: 'colors', label: 'Colors & Style', icon: '🎨' },
    { id: 'content', label: 'Content', icon: '📄' },
    { id: 'assets', label: 'Assets', icon: '🖼️' },
    { id: 'social', label: 'Social Links', icon: '🔗' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-gray-800 min-h-screen p-6">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">Admin Dashboard</h1>
            <p className="text-gray-400 text-sm">Movie Configuration</p>
          </div>
          
          <nav className="space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                <span className="text-lg">{tab.icon}</span>
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>

          <div className="mt-8 pt-8 border-t border-gray-700">
            <button
              onClick={saveConfiguration}
              disabled={saving}
              className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save All Changes'}
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          {activeTab === 'general' && (
            <GeneralTab movieConfig={movieConfig} updateConfig={updateConfig} updateNestedConfig={updateNestedConfig} />
          )}
          {activeTab === 'colors' && (
            <ColorsTab movieConfig={movieConfig} updateConfig={updateConfig} updateNestedConfig={updateNestedConfig} />
          )}
          {activeTab === 'content' && (
            <ContentTab movieConfig={movieConfig} updateNestedConfig={updateNestedConfig} />
          )}
          {activeTab === 'assets' && (
            <AssetsTab movieConfig={movieConfig} updateNestedConfig={updateNestedConfig} />
          )}
          {activeTab === 'social' && (
            <SocialTab movieConfig={movieConfig} updateNestedConfig={updateNestedConfig} />
          )}
        </div>
      </div>
    </div>
  );
};

// Tab Components
const GeneralTab = ({ movieConfig, updateConfig, updateNestedConfig }) => (
  <div className="space-y-6">
    <div>
      <h2 className="text-3xl font-bold text-white mb-6">General Information</h2>
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Movie Title</label>
        <input
          type="text"
          value={movieConfig.movie_title || ''}
          onChange={(e) => updateConfig('movie_title', e.target.value)}
          className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
          placeholder="Enter movie title"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Subtitle</label>
        <input
          type="text"
          value={movieConfig.movie_subtitle || ''}
          onChange={(e) => updateConfig('movie_subtitle', e.target.value)}
          className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
          placeholder="Enter subtitle"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Director</label>
        <input
          type="text"
          value={movieConfig.director || ''}
          onChange={(e) => updateConfig('director', e.target.value)}
          className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
          placeholder="Enter director name"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Runtime</label>
        <input
          type="text"
          value={movieConfig.runtime || ''}
          onChange={(e) => updateConfig('runtime', e.target.value)}
          className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
          placeholder="e.g., 130 min"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Rating</label>
        <select
          value={movieConfig.rating || ''}
          onChange={(e) => updateConfig('rating', e.target.value)}
          className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
        >
          <option value="">Select rating</option>
          <option value="G">G</option>
          <option value="PG">PG</option>
          <option value="PG-13">PG-13</option>
          <option value="R">R</option>
          <option value="NC-17">NC-17</option>
        </select>
      </div>
    </div>
    
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
      <textarea
        value={movieConfig.description || ''}
        onChange={(e) => updateConfig('description', e.target.value)}
        rows={4}
        className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
        placeholder="Enter movie description"
      />
    </div>
  </div>
);

const ColorsTab = ({ movieConfig, updateConfig }) => (
  <div className="space-y-6">
    <div>
      <h2 className="text-3xl font-bold text-white mb-6">Colors & Styling</h2>
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Background Color</label>
        <div className="flex items-center space-x-3">
          <input
            type="color"
            value={movieConfig.background_color || '#000000'}
            onChange={(e) => updateConfig('background_color', e.target.value)}
            className="w-12 h-12 border border-gray-600 rounded cursor-pointer"
          />
          <input
            type="text"
            value={movieConfig.background_color || '#000000'}
            onChange={(e) => updateConfig('background_color', e.target.value)}
            className="bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white flex-1"
            placeholder="#000000"
          />
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Text Color</label>
        <div className="flex items-center space-x-3">
          <input
            type="color"
            value={movieConfig.text_color || '#ffffff'}
            onChange={(e) => updateConfig('text_color', e.target.value)}
            className="w-12 h-12 border border-gray-600 rounded cursor-pointer"
          />
          <input
            type="text"
            value={movieConfig.text_color || '#ffffff'}
            onChange={(e) => updateConfig('text_color', e.target.value)}
            className="bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white flex-1"
            placeholder="#ffffff"
          />
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Accent Color</label>
        <div className="flex items-center space-x-3">
          <input
            type="color"
            value={movieConfig.accent_color || '#ef4444'}
            onChange={(e) => updateConfig('accent_color', e.target.value)}
            className="w-12 h-12 border border-gray-600 rounded cursor-pointer"
          />
          <input
            type="text"
            value={movieConfig.accent_color || '#ef4444'}
            onChange={(e) => updateConfig('accent_color', e.target.value)}
            className="bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white flex-1"
            placeholder="#ef4444"
          />
        </div>
      </div>
    </div>
  </div>
);

const ContentTab = ({ movieConfig, updateNestedConfig }) => (
  <div className="space-y-6">
    <div>
      <h2 className="text-3xl font-bold text-white mb-6">Film Content</h2>
    </div>
    
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">Logline</label>
      <textarea
        value={movieConfig.film_details?.logline || ''}
        onChange={(e) => updateNestedConfig('film_details', 'logline', e.target.value)}
        rows={2}
        className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
        placeholder="Brief one-sentence description"
      />
    </div>
    
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">Synopsis</label>
      <textarea
        value={movieConfig.film_details?.synopsis || ''}
        onChange={(e) => updateNestedConfig('film_details', 'synopsis', e.target.value)}
        rows={6}
        className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
        placeholder="Detailed plot synopsis"
      />
    </div>
  </div>
);

const AssetsTab = ({ movieConfig, updateNestedConfig }) => (
  <div className="space-y-6">
    <div>
      <h2 className="text-3xl font-bold text-white mb-6">Media Assets</h2>
    </div>
    
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">Trailer URL</label>
      <input
        type="url"
        value={movieConfig.film_assets?.trailer_url || ''}
        onChange={(e) => updateNestedConfig('film_assets', 'trailer_url', e.target.value)}
        className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
        placeholder="https://example.com/trailer.mp4"
      />
    </div>
    
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">Poster Image URL</label>
      <input
        type="url"
        value={movieConfig.film_assets?.poster_image || ''}
        onChange={(e) => updateNestedConfig('film_assets', 'poster_image', e.target.value)}
        className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
        placeholder="https://example.com/poster.jpg"
      />
    </div>
  </div>
);

const SocialTab = ({ movieConfig, updateNestedConfig }) => (
  <div className="space-y-6">
    <div>
      <h2 className="text-3xl font-bold text-white mb-6">Social Media Links</h2>
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Website</label>
        <input
          type="url"
          value={movieConfig.social_links?.website || ''}
          onChange={(e) => updateNestedConfig('social_links', 'website', e.target.value)}
          className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
          placeholder="https://moviesite.com"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Instagram</label>
        <input
          type="url"
          value={movieConfig.social_links?.instagram || ''}
          onChange={(e) => updateNestedConfig('social_links', 'instagram', e.target.value)}
          className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
          placeholder="https://instagram.com/movie"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Twitter</label>
        <input
          type="url"
          value={movieConfig.social_links?.twitter || ''}
          onChange={(e) => updateNestedConfig('social_links', 'twitter', e.target.value)}
          className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
          placeholder="https://twitter.com/movie"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Facebook</label>
        <input
          type="url"
          value={movieConfig.social_links?.facebook || ''}
          onChange={(e) => updateNestedConfig('social_links', 'facebook', e.target.value)}
          className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
          placeholder="https://facebook.com/movie"
        />
      </div>
    </div>
  </div>
);

export default AdminDashboard;