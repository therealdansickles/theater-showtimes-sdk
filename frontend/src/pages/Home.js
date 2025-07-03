import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Poster from '../components/Poster';
import BadgeStrip from '../components/BadgeStrip';
import Filters from '../components/Filters';
import ShowtimesGrid from '../components/ShowtimesGrid';
import HamburgerNavigation from '../components/HamburgerNavigation';

// Mock data imports
import sampleMovieConfig from '../data/sampleMovieConfig.json';
import mockShowtimes from '../data/mockShowtimes.json';

const Home = ({ movieConfig: propMovieConfig }) => {
  // Use prop movieConfig if provided, otherwise fall back to sample data
  const [movieConfig] = useState(propMovieConfig || sampleMovieConfig);
  const [theaters] = useState(mockShowtimes);
  const [filteredTheaters, setFilteredTheaters] = useState(mockShowtimes);
  
  // Filter states
  const [filters, setFilters] = useState({
    location: '',
    formats: [],
    date: null,
    times: []
  });

  // Mock categories for filters
  const mockCategories = [
    { id: "1", name: "IMAX 2D" },
    { id: "2", name: "DOLBY CINEMA" }, 
    { id: "3", name: "DOLBY ATMOS" },
    { id: "4", name: "4DX" },
    { id: "5", name: "RPX" },
    { id: "6", name: "AMC PRIME" },
    { id: "7", name: "ULTRASCREEN DLX" },
    { id: "8", name: "2D" }
  ];

  // Apply filters whenever filter state changes
  useEffect(() => {
    let filtered = theaters;

    // Filter by location
    if (filters.location) {
      filtered = filtered.filter(theater => 
        theater.city.toLowerCase().includes(filters.location.toLowerCase()) ||
        theater.name.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    // Filter by formats
    if (filters.formats.length > 0) {
      filtered = filtered.filter(theater => 
        theater.formats.some(format => 
          filters.formats.includes(format.type)
        )
      );
    }

    // Filter by time of day
    if (filters.times.length > 0) {
      filtered = filtered.map(theater => ({
        ...theater,
        formats: theater.formats.map(format => ({
          ...format,
          times: format.times.filter(timeSlot => {
            const category = typeof timeSlot === 'object' ? timeSlot.category : null;
            return filters.times.some(filterTime => 
              filterTime.toLowerCase() === category?.toLowerCase()
            );
          })
        })).filter(format => format.times.length > 0)
      })).filter(theater => theater.formats.length > 0);
    }

    setFilteredTheaters(filtered);
  }, [filters, theaters]);

  const handleSelectTheater = (theater, format, timeSlot) => {
    alert(`Selected ${theater.name} - ${format.type} at ${typeof timeSlot === 'string' ? timeSlot : timeSlot.time}`);
  };

  const backgroundStyle = {
    background: `
      linear-gradient(135deg, ${movieConfig.background_color}00 0%, ${movieConfig.background_color}40 50%, ${movieConfig.background_color}80 100%),
      radial-gradient(circle at 20% 80%, ${movieConfig.accent_color}20 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, ${movieConfig.accent_color}15 0%, transparent 50%),
      ${movieConfig.background_color}
    `
  };

  return (
    <div className="min-h-screen" style={backgroundStyle}>
      {/* Header */}
      <Header movieConfig={movieConfig} />
      
      {/* Mobile Navigation */}
      <div className="block md:hidden">
        <HamburgerNavigation movieConfig={movieConfig} />
      </div>

      {/* Hero Section */}
      <div className="relative text-white overflow-hidden px-6 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left - Poster */}
            <div className="lg:col-span-3">
              <Poster movieConfig={movieConfig} />
            </div>

            {/* Middle - Film Info */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h1 className="text-4xl lg:text-5xl font-bold mb-4" style={{ color: movieConfig.text_color }}>
                  <span style={{ color: movieConfig.accent_color }}>{movieConfig.movie_title}</span>
                  {movieConfig.movie_subtitle && (
                    <span className="block text-2xl lg:text-3xl mt-2 font-normal opacity-80">
                      {movieConfig.movie_subtitle}
                    </span>
                  )}
                </h1>
                
                <p className="text-lg leading-relaxed opacity-90 mb-6" style={{ color: movieConfig.text_color }}>
                  {movieConfig.description}
                </p>

                {/* Movie Details */}
                <div className="grid grid-cols-2 gap-4 text-sm opacity-80" style={{ color: movieConfig.text_color }}>
                  <div><strong>Director:</strong> {movieConfig.director}</div>
                  <div><strong>Runtime:</strong> {movieConfig.runtime}</div>
                  <div><strong>Rating:</strong> {movieConfig.rating}</div>
                  <div><strong>Genre:</strong> {movieConfig.genre.join(', ')}</div>
                </div>

                {/* Badges */}
                <div className="mt-6">
                  <BadgeStrip 
                    badges={movieConfig.film_assets.badge_images} 
                    accentColor={movieConfig.accent_color} 
                  />
                </div>
              </div>

              {/* Trailer Button */}
              {movieConfig.film_assets.trailer_url && (
                <div>
                  <a
                    href="#"
                    className="inline-flex items-center px-6 py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105"
                    style={{ 
                      backgroundColor: movieConfig.accent_color,
                      color: 'white'
                    }}
                  >
                    <span className="mr-2">▶️</span>
                    Watch Trailer
                  </a>
                </div>
              )}
            </div>

            {/* Right - Showtimes Panel */}
            <div className="lg:col-span-4">
              <div className="bg-black bg-opacity-60 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                <h2 className="text-2xl font-bold mb-4 text-center" style={{ color: movieConfig.accent_color }}>
                  Now Playing
                </h2>
                <div className="text-center text-gray-300 mb-4">
                  <p className="text-sm">Select your preferred theater and showtime</p>
                </div>
                <div className="text-center">
                  <button 
                    className="w-full py-3 rounded-lg font-semibold transition-colors"
                    style={{ 
                      backgroundColor: movieConfig.accent_color,
                      color: 'white'
                    }}
                    onClick={() => {
                      document.querySelector('.showtimes-section')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Find Showtimes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div className="bg-gray-900 py-8">
        <div className="max-w-7xl mx-auto px-6">
          <Filters
            selectedLocation={filters.location}
            selectedFormats={filters.formats}
            selectedDate={filters.date}
            selectedTimes={filters.times}
            onLocationChange={(location) => setFilters(prev => ({ ...prev, location }))}
            onFormatsChange={(formats) => setFilters(prev => ({ ...prev, formats }))}
            onDateChange={(date) => setFilters(prev => ({ ...prev, date }))}
            onTimeChange={(times) => setFilters(prev => ({ ...prev, times }))}
            movieConfig={movieConfig}
            categories={mockCategories}
          />
        </div>
      </div>

      {/* Showtimes Section */}
      <div className="showtimes-section py-8" style={{ backgroundColor: movieConfig.background_color }}>
        <div className="max-w-7xl mx-auto px-6">
          <ShowtimesGrid
            theaters={filteredTheaters}
            onSelectTheater={handleSelectTheater}
            movieConfig={movieConfig}
          />
        </div>
      </div>
    </div>
  );
};

export default Home;