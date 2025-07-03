import React from 'react';

const MovieConfigForm = ({ movieConfig, onUpdate, onSave, saving = false }) => {
  const updateConfig = (field, value) => {
    onUpdate(field, value);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-white">Movie Configuration</h2>
        <button
          onClick={onSave}
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
      
      <div className="bg-gray-800 p-6 rounded-lg space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Movie Title</label>
          <input
            type="text"
            value={movieConfig?.movie_title || ''}
            onChange={(e) => updateConfig('movie_title', e.target.value)}
            className="bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white w-full"
            placeholder="Enter movie title"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Subtitle</label>
          <input
            type="text"
            value={movieConfig?.movie_subtitle || ''}
            onChange={(e) => updateConfig('movie_subtitle', e.target.value)}
            className="bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white w-full"
            placeholder="Enter movie subtitle"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
          <textarea
            value={movieConfig?.description || ''}
            onChange={(e) => updateConfig('description', e.target.value)}
            rows={4}
            className="bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white w-full"
            placeholder="Enter movie description"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Background Color</label>
            <input
              type="color"
              value={movieConfig?.background_color || '#000000'}
              onChange={(e) => updateConfig('background_color', e.target.value)}
              className="w-full h-10 rounded"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Accent Color</label>
            <input
              type="color"
              value={movieConfig?.accent_color || '#ef4444'}
              onChange={(e) => updateConfig('accent_color', e.target.value)}
              className="w-full h-10 rounded"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieConfigForm;