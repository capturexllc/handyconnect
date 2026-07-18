
import React from 'react';
import { Link } from 'react-router-dom';
import { HandymanProfile } from '../types';
import { PLACEHOLDER_PROFILE_IMAGE } from '../constants';

interface HandymanCardProps {
  handyman: HandymanProfile;
}

const HandymanCard: React.FC<HandymanCardProps> = ({ handyman }) => {
  return (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden transition-transform hover:scale-105 duration-300">
      <img 
        src={handyman.profileImage || PLACEHOLDER_PROFILE_IMAGE} 
        alt={handyman.name} 
        className="w-full h-48 object-cover"
      />
      <div className="p-6">
        <h3 className="text-xl font-bold text-primary-dark mb-2">{handyman.name}</h3>
        <p className="text-sm text-neutral-DEFAULT mb-1">
          <i className="fas fa-map-marker-alt mr-2 text-secondary-DEFAULT"></i>
          {handyman.location.city}, {handyman.location.state}
        </p>
        {handyman.rating !== undefined && (
          <p className="text-sm text-neutral-DEFAULT mb-1">
            <i className="fas fa-star mr-2 text-yellow-400"></i>
            {handyman.rating.toFixed(1)} ({handyman.reviewsCount || 0} reviews)
          </p>
        )}
        <p className="text-neutral-dark text-sm mb-3 h-10 overflow-hidden">
          {handyman.specialties.slice(0, 3).join(', ')}{handyman.specialties.length > 3 ? '...' : ''}
        </p>
        <Link 
          to={`/handyman/${handyman.id}`} 
          className="inline-block bg-primary-DEFAULT hover:bg-primary-dark text-white font-semibold py-2 px-4 rounded transition-colors w-full text-center"
        >
          View Profile
        </Link>
      </div>
    </div>
  );
};

export default HandymanCard;
