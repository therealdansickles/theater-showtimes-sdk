import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Header = ({ movieConfig }) => {
  const accentColor = movieConfig?.accent_color || '#ef4444';
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  
  return (
    <header className="bg-black text-white">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center space-x-8">
          <div className="flex items-center space-x-2">
            {movieConfig?.logo_image && (
              <img 
                src={process.env.REACT_APP_BACKEND_URL + movieConfig.logo_image} 
                alt="Logo" 
                className="h-8 w-auto"
              />
            )}
            <div className="text-2xl font-bold" style={{ color: accentColor }}>
              {movieConfig?.movie_title || 'F1'}
            </div>
          </div>
          <nav className="hidden md:flex space-x-6">
            <button 
              onClick={() => navigate('/')}
              className="transition-colors" 
              style={{ color: 'white' }} 
              onMouseEnter={(e) => e.target.style.color = accentColor}
              onMouseLeave={(e) => e.target.style.color = 'white'}
            >
              Home
            </button>
            <button 
              onClick={() => navigate('/videos')}
              className="transition-colors" 
              style={{ color: 'white' }}
              onMouseEnter={(e) => e.target.style.color = accentColor}
              onMouseLeave={(e) => e.target.style.color = 'white'}
            >
              Videos
            </button>
            <button 
              onClick={() => {
                document.querySelector('.showtimes-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="transition-colors" 
              style={{ color: 'white' }}
              onMouseEnter={(e) => e.target.style.color = accentColor}
              onMouseLeave={(e) => e.target.style.color = 'white'}
            >
              Get Tickets
            </button>
            {/* Setup wizard for film teams - only show for authenticated admins */}
            {isAuthenticated() && isAdmin() && (
              <button 
                onClick={() => navigate('/setup')}
                className="transition-colors" 
                style={{ color: 'white' }}
                onMouseEnter={(e) => e.target.style.color = accentColor}
                onMouseLeave={(e) => e.target.style.color = 'white'}
              >
                Setup Film
              </button>
            )}
          </nav>
        </div>
        <div className="flex items-center space-x-4">
          {/* Search button */}
          <button className="p-2 transition-colors" style={{ color: 'white' }}
                  onMouseEnter={(e) => e.target.style.color = accentColor}
                  onMouseLeave={(e) => e.target.style.color = 'white'}>
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd"/>
            </svg>
          </button>
          {/* Hidden admin access for development */}
          {isAuthenticated() && isAdmin() && (
            <button 
              onClick={() => navigate('/admin')}
              className="opacity-30 hover:opacity-100 transition-opacity text-xs"
            >
              Admin
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;