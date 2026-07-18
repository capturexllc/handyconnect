
import React from 'react';
import { Link } from 'react-router-dom';
import { Service } from '../types';
import { PLACEHOLDER_SERVICE_IMAGE } from '../constants'; // You'll need to define this

interface ServiceCardProps {
  service: Service;
  handymanName?: string; // Optional: To show who is offering the service
}

const ServiceCard: React.FC<ServiceCardProps> = ({ service, handymanName }) => {
  return (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden transition-transform hover:scale-105 duration-300">
      <img 
        src={service.imageUrl || PLACEHOLDER_SERVICE_IMAGE} 
        alt={service.title} 
        className="w-full h-48 object-cover" 
      />
      <div className="p-6">
        <h3 className="text-xl font-bold text-primary-dark mb-2">{service.title}</h3>
        <p className="text-sm text-neutral-DEFAULT mb-1">{service.category}</p>
        {handymanName && <p className="text-sm text-neutral-DEFAULT mb-1">By: {handymanName}</p>}
        <p className="text-neutral-dark text-sm mb-3 h-16 overflow-hidden">
          {service.description.substring(0, 100)}{service.description.length > 100 ? '...' : ''}
        </p>
        <div className="flex justify-between items-center mb-3">
            <p className="text-lg font-semibold text-accent">
                ${service.price.toFixed(2)} 
                {service.priceType === 'hourly' && <span className="text-xs font-normal">/hr</span>}
            </p>
        </div>
        <Link 
          to={`/book/${service.id}`} 
          className="inline-block bg-secondary-DEFAULT hover:bg-secondary-dark text-white font-semibold py-2 px-4 rounded transition-colors w-full text-center"
        >
          Book Now
        </Link>
      </div>
    </div>
  );
};

export default ServiceCard;
