import React, { useState } from 'react';

const VideoPlayer = ({ 
  src, 
  poster, 
  title = "Video Player",
  className = "",
  controls = true,
  autoPlay = false,
  muted = false 
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleLoadStart = () => {
    setIsLoading(true);
    setHasError(false);
  };

  const handleCanPlay = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  if (hasError) {
    return (
      <div className={`bg-gray-900 rounded-lg flex items-center justify-center ${className}`}>
        <div className="text-center p-8">
          <div className="text-4xl mb-4">⚠️</div>
          <p className="text-gray-400 mb-2">Unable to load video</p>
          <p className="text-gray-500 text-sm">{title}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative bg-gray-900 rounded-lg overflow-hidden ${className}`}>
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 z-10">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-gray-600 border-t-red-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Loading video...</p>
          </div>
        </div>
      )}
      
      <video
        src={src}
        poster={poster}
        controls={controls}
        autoPlay={autoPlay}
        muted={muted}
        onLoadStart={handleLoadStart}
        onCanPlay={handleCanPlay}
        onError={handleError}
        className="w-full h-full object-cover"
        preload="metadata"
      >
        <p className="text-gray-400 p-4">
          Your browser does not support the video tag.
        </p>
      </video>
    </div>
  );
};

export default VideoPlayer;