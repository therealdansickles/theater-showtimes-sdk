import React, { useState } from 'react';
import TheaterCard from './TheaterCard';

const ShowtimesGrid = ({ theaters = [], onSelectTheater, movieConfig, loading = false }) => {
  const [expandedTheaters, setExpandedTheaters] = useState({});
  const textColor = movieConfig?.text_color || '#ffffff';

  const toggleTheater = (theaterId) => {
    setExpandedTheaters(prev => ({
      ...prev,
      [theaterId]: !prev[theaterId]
    }));
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="w-8 h-8 border-4 border-gray-600 border-t-red-500 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-400">Loading showtimes...</p>
      </div>
    );
  }

  if (!theaters || theaters.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-4xl mb-4">🎬</div>
        <p className="text-lg font-medium mb-2" style={{ color: textColor }}>
          No theaters found
        </p>
        <p className="text-gray-400">
          Try adjusting your search location or filters
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-2" style={{ color: textColor }}>
          Available Showtimes
        </h2>
        <p className="text-gray-400">
          {theaters.length} theater{theaters.length !== 1 ? 's' : ''} found
        </p>
      </div>
      
      <div className="grid gap-4">
        {theaters.map((theater, index) => (
          <TheaterCard
            key={theater.name || index}
            theater={theater}
            onSelectTheater={onSelectTheater}
            movieConfig={movieConfig}
            isExpanded={expandedTheaters[theater.name || index]}
            onToggleExpansion={() => toggleTheater(theater.name || index)}
          />
        ))}
      </div>
    </div>
  );
};

export default ShowtimesGrid;