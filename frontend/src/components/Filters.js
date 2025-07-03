import React, { useState } from 'react';

const Filters = ({ 
  onLocationChange, 
  onFormatsChange, 
  onDateChange, 
  onTimeChange,
  movieConfig,
  categories = [],
  selectedLocation = '',
  selectedFormats = [],
  selectedDate = null,
  selectedTimes = []
}) => {
  // State for collapsible sections
  const [isFormatsExpanded, setIsFormatsExpanded] = useState(false);
  const [isTimeExpanded, setIsTimeExpanded] = useState(true);

  const accentColor = movieConfig?.accent_color || '#ef4444';
  const textColor = movieConfig?.text_color || '#ffffff';

  // Date options
  const dateOptions = [
    { day: 'Fri', month: 'Jul', date: 5, full: 'Friday, Jul 5' },
    { day: 'Sat', month: 'Jul', date: 6, full: 'Saturday, Jul 6' },
    { day: 'Sun', month: 'Jul', date: 7, full: 'Sunday, Jul 7' },
    { day: 'Mon', month: 'Jul', date: 8, full: 'Monday, Jul 8' },
    { day: 'Tue', month: 'Jul', date: 9, full: 'Tuesday, Jul 9' },
    { day: 'Wed', month: 'Jul', date: 10, full: 'Wednesday, Jul 10' }
  ];

  // Time options
  const timeOptions = [
    { value: 'Morning', label: 'Morning', desc: 'Before 12 PM' },
    { value: 'Afternoon', label: 'Afternoon', desc: '12 PM - 6 PM' },
    { value: 'Evening', label: 'Evening', desc: '6 PM - 10 PM' },
    { value: 'Late Night', label: 'Late Night', desc: 'After 10 PM' }
  ];

  const handleFormatChange = (format) => {
    const newFormats = selectedFormats.includes(format) 
      ? selectedFormats.filter(f => f !== format)
      : [...selectedFormats, format];
    onFormatsChange(newFormats);
  };

  const handleTimeChange = (time) => {
    const newTimes = selectedTimes.includes(time)
      ? selectedTimes.filter(t => t !== time)
      : [...selectedTimes, time];
    onTimeChange(newTimes);
  };

  return (
    <div className="filter-section">
      {/* Location Search */}
      <div className="mb-6">
        <label 
          className="block text-sm font-semibold mb-3 tracking-wider uppercase label-text"
          style={{ color: textColor, opacity: 0.9 }}
        >
          LOCATION SEARCH
        </label>
        <input
          type="text"
          value={selectedLocation}
          onChange={(e) => onLocationChange(e.target.value)}
          placeholder="Enter city or zip code"
          className="w-full p-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-opacity-50 transition-all"
          style={{ 
            focusRingColor: accentColor 
          }}
        />
      </div>

      {/* Date Selection */}
      <div className="mb-6">
        <label 
          className="block text-sm font-semibold mb-3 tracking-wider uppercase label-text"
          style={{ color: textColor, opacity: 0.9 }}
        >
          SELECT DATE
        </label>
        <div className="flex space-x-2 overflow-x-auto pb-3">
          {dateOptions.map((date) => (
            <button
              key={date.date}
              onClick={() => onDateChange(date)}
              className={`flex flex-col items-center p-3 rounded-lg border min-w-[80px] transition-all ${
                selectedDate?.date === date.date
                  ? 'border-current'
                  : 'border-gray-600 hover:border-gray-500'
              }`}
              style={{
                borderColor: selectedDate?.date === date.date ? accentColor : undefined,
                backgroundColor: selectedDate?.date === date.date ? `${accentColor}20` : 'rgba(255,255,255,0.05)',
                color: textColor
              }}
            >
              <span className="text-xs font-medium">{date.day}</span>
              <span className="text-xs opacity-70">{date.month}</span>
              <span className="text-lg font-bold">{date.date}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Format Filters - Collapsible */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <label 
            className="block text-sm font-semibold mb-3 tracking-wider uppercase label-text"
            style={{ color: textColor, opacity: 0.9 }}
          >
            FORMATS
          </label>
          <button 
            onClick={() => setIsFormatsExpanded(!isFormatsExpanded)}
            className="filter-collapsible-button text-sm mb-3"
            style={{ color: textColor }}
            aria-expanded={isFormatsExpanded}
          >
            {isFormatsExpanded ? '▼' : '▶'}
          </button>
        </div>
        {isFormatsExpanded && (
          <div className="filter-grid-tight mobile-grid-2">
            {categories.map((category) => (
              <label key={category.id} className="flex items-center space-x-2 cursor-pointer group filter-touch-target-compact">
                <input
                  type="checkbox"
                  checked={selectedFormats.includes(category.name)}
                  onChange={() => handleFormatChange(category.name)}
                  className="w-4 h-4 rounded border-2 bg-transparent focus:ring-2 focus:ring-opacity-50 transition-all compact-checkbox"
                  style={{ 
                    accentColor: accentColor,
                    borderColor: accentColor,
                    borderOpacity: 0.4
                  }}
                />
                <span 
                  className="text-sm font-medium group-hover:opacity-100 transition-opacity"
                  style={{ color: textColor, opacity: 0.85 }}
                >
                  {category.name}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Time of Day Filters - Collapsible */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <label 
            className="block text-sm font-semibold mb-3 tracking-wider uppercase label-text"
            style={{ color: textColor, opacity: 0.9 }}
          >
            TIME OF DAY
          </label>
          <button 
            onClick={() => setIsTimeExpanded(!isTimeExpanded)}
            className="filter-collapsible-button text-sm mb-3"
            style={{ color: textColor }}
            aria-expanded={isTimeExpanded}
          >
            {isTimeExpanded ? '▼' : '▶'}
          </button>
        </div>
        {isTimeExpanded && (
          <div className="time-horizontal-desktop">
            {timeOptions.map((timeOption) => (
              <label key={timeOption.value} className="time-option-compact flex items-center space-x-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={selectedTimes.includes(timeOption.value)}
                  onChange={() => handleTimeChange(timeOption.value)}
                  className="w-4 h-4 rounded border-2 bg-transparent focus:ring-2 focus:ring-opacity-50 transition-all compact-checkbox"
                  style={{ 
                    accentColor: accentColor,
                    borderColor: accentColor,
                    borderOpacity: 0.4
                  }}
                />
                <div className="flex-1">
                  <div className="flex items-center">
                    <span 
                      className="text-sm font-medium group-hover:opacity-100 transition-opacity"
                      style={{ color: textColor, opacity: 0.85 }}
                    >
                      {timeOption.label}
                    </span>
                  </div>
                  <div className="text-xs opacity-60" style={{ color: textColor }}>
                    {timeOption.desc}
                  </div>
                </div>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Filters;