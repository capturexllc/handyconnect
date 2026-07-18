
import React from 'react';

interface MapPlaceholderProps {
  height?: string;
  message?: string;
}

const MapPlaceholder: React.FC<MapPlaceholderProps> = ({ height = '400px', message = "Map integration would be here." }) => {
  return (
    <div 
      className="bg-gray-200 border-2 border-dashed border-gray-400 rounded-lg flex items-center justify-center text-gray-500"
      style={{ height: height }}
    >
      <div className="text-center">
        <i className="fas fa-map-marked-alt fa-3x mb-2"></i>
        <p>{message}</p>
      </div>
    </div>
  );
};

export default MapPlaceholder;
