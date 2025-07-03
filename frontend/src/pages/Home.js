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

      {/* Hero Section - Cinematic Design */}
      <div className="relative text-white overflow-hidden px-6 py-16">
        <div className="max-w-7xl mx-auto">
          {/* Two-Column Responsive Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            
            {/* Left - Poster */}
            <div className="flex justify-center lg:justify-start">
              <div className="w-[360px] max-w-full">
                <img 
                  src={movieConfig?.film_assets?.poster_image
                    ? process.env.REACT_APP_BACKEND_URL + movieConfig.film_assets.poster_image
                    : 'https://images.pexels.com/photos/30619403/pexels-photo-30619403.jpeg'
                  }
                  alt="Movie Poster" 
                  className="w-full aspect-[2/3] object-cover rounded-lg shadow-2xl"
                  style={{
                    filter: 'drop-shadow(0 20px 25px rgb(0 0 0 / 0.4))',
                  }}
                />
              </div>
            </div>

            {/* Right - Content Block */}
            <div className="space-y-8 text-center lg:text-left">
              
              {/* Title */}
              <div>
                <h1 className="text-4xl lg:text-5xl font-extrabold leading-tight" style={{ color: movieConfig.text_color }}>
                  <span style={{ color: movieConfig.accent_color }}>{movieConfig.movie_title}</span>
                  {movieConfig.movie_subtitle && (
                    <span className="block text-2xl lg:text-3xl mt-3 font-semibold opacity-90">
                      {movieConfig.movie_subtitle}
                    </span>
                  )}
                </h1>
              </div>

              {/* Logline / Subtitle */}
              <div>
                <p className="text-lg lg:text-xl font-medium text-neutral-200 max-w-[500px] mx-auto lg:mx-0 leading-relaxed">
                  {movieConfig.film_details?.logline || movieConfig.description}
                </p>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm lg:text-base max-w-[400px] mx-auto lg:mx-0">
                <div>
                  <span className="font-semibold opacity-70">Director</span>
                  <p className="font-medium">{movieConfig.director}</p>
                </div>
                <div>
                  <span className="font-semibold opacity-70">Runtime</span>
                  <p className="font-medium">{movieConfig.runtime}</p>
                </div>
                <div>
                  <span className="font-semibold opacity-70">Rating</span>
                  <p className="font-medium">{movieConfig.rating}</p>
                </div>
                <div>
                  <span className="font-semibold opacity-70">Genre</span>
                  <p className="font-medium">{movieConfig.genre?.join(', ')}</p>
                </div>
              </div>

              {/* Badges */}
              {movieConfig.film_assets?.badge_images && movieConfig.film_assets.badge_images.length > 0 && (
                <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
                  {movieConfig.film_assets.badge_images.map((src, index) => (
                    <img 
                      key={index} 
                      src={process.env.REACT_APP_BACKEND_URL + src} 
                      alt="Movie Badge" 
                      className="h-10 max-w-[160px] object-contain shadow-lg" 
                      style={{
                        filter: 'drop-shadow(0 4px 6px rgb(0 0 0 / 0.3))',
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Trailer CTA */}
              {movieConfig.film_assets?.trailer_url && (
                <div className="flex justify-center lg:justify-start">
                  <button
                    onClick={() => {
                      // For now, navigate to videos page, later can open modal
                      document.querySelector('button[onclick*="videos"]')?.click();
                    }}
                    className="inline-flex items-center px-6 py-3 rounded-lg font-semibold text-white transition-all duration-200 transform hover:scale-105 hover:shadow-xl"
                    style={{ 
                      backgroundColor: movieConfig.accent_color,
                      boxShadow: `0 4px 15px ${movieConfig.accent_color}40`
                    }}
                  >
                    <span className="mr-2">▶</span>
                    Watch Trailer
                  </button>
                </div>
              )}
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