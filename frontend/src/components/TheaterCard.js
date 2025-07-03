import React from 'react';

const TheaterCard = ({ theater, onSelectTheater, movieConfig, isExpanded, onToggleExpansion }) => {
  const primaryGradient = movieConfig?.primary_gradient || { type: 'linear', direction: '135deg', colors: ['#ef4444', '#dc2626'] };
  const accentColor = movieConfig?.accent_color || '#ef4444';
  const textColor = movieConfig?.text_color || '#ffffff';

  const gradientStyle = {
    background: `${primaryGradient.type}-gradient(${primaryGradient.type === 'linear' ? primaryGradient.direction + ', ' : ''}${primaryGradient.colors.join(', ')})`
  };

  const formatTimeCategory = (category) => {
    switch (category) {
      case 'morning': return 'Morning';
      case 'afternoon': return 'Afternoon';
      case 'evening': return 'Evening';
      case 'late_night': return 'Late Night';
      default: return 'Time';
    }
  };

  return (
    <div 
      className="text-white p-6 rounded-lg cursor-pointer transition-all duration-300 shadow-lg theater-card mb-4"
      style={gradientStyle}
    >
      {/* Theater Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold mb-1" style={{ color: textColor }}>
            {theater.name}
          </h3>
          <p className="text-sm opacity-80" style={{ color: textColor }}>
            {theater.address}
          </p>
          <p className="text-xs opacity-60 mt-1" style={{ color: textColor }}>
            {theater.distance} miles away • {theater.city}
          </p>
        </div>
        <button
          onClick={onToggleExpansion}
          className="p-2 rounded-lg transition-colors hover:bg-white hover:bg-opacity-10"
          style={{ color: textColor }}
        >
          <svg className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd"/>
          </svg>
        </button>
      </div>

      {/* Showtimes - Expandable */}
      {isExpanded && (
        <div className="border-t border-white border-opacity-20 pt-4">
          {theater.formats?.map((format, index) => (
            <div key={index} className="mb-4 last:mb-0">
              <h4 className="text-sm font-semibold mb-2 opacity-90" style={{ color: textColor }}>
                {format.type}
              </h4>
              <div className="flex flex-wrap gap-2">
                {format.times?.map((timeSlot, timeIndex) => {
                  const timeStr = typeof timeSlot === 'string' ? timeSlot : timeSlot.time;
                  const timeCategory = typeof timeSlot === 'object' ? timeSlot.category : null;
                  
                  return (
                    <button
                      key={timeIndex}
                      onClick={() => onSelectTheater && onSelectTheater(theater, format, timeSlot)}
                      className="showtime-button px-3 py-2 rounded bg-white bg-opacity-20 hover:bg-opacity-30 transition-all text-sm font-medium"
                      style={{ color: textColor }}
                    >
                      <div className="flex items-center space-x-1">
                        {timeCategory && (
                          <span className="text-xs opacity-60">
                            {formatTimeCategory(timeCategory)}
                          </span>
                        )}
                        <span className="text-sm font-bold">{timeStr}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TheaterCard;