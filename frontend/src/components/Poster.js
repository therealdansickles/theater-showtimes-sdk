import React from 'react';

const Poster = ({ movieConfig }) => {
  const posterImage = movieConfig?.poster_image
    ? process.env.REACT_APP_BACKEND_URL + movieConfig.poster_image
    : 'https://images.pexels.com/photos/30619403/pexels-photo-30619403.jpeg';

  return (
    <div className="relative">
      <img 
        src={posterImage}
        alt="Movie Poster" 
        className="w-full aspect-[2/3] object-cover rounded-lg shadow-2xl"
        style={{
          filter: 'drop-shadow(0 20px 25px rgb(0 0 0 / 0.25))',
          maxWidth: '300px',
          margin: '0 auto'
        }}
      />
    </div>
  );
};

export default Poster;