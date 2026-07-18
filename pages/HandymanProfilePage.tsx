import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { HandymanProfile, Service } from '../types';
import { getHandymanById, getServicesByHandymanId } from '../services/apiService'; // Updated import
import LoadingSpinner from '../components/LoadingSpinner';
import ServiceCard from '../components/ServiceCard';
import { PLACEHOLDER_PROFILE_IMAGE } from '../constants';

const HandymanProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [handyman, setHandyman] = useState<HandymanProfile | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) {
        setError("Handyman ID is missing.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const handymanData = await getHandymanById(id);
        setHandyman(handymanData);
        if (handymanData) {
          const handymanServices = await getServicesByHandymanId(id);
          setServices(handymanServices);
        } else {
            setError("Handyman not found.");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load handyman profile.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return <LoadingSpinner message="Loading handyman profile..." />;
  }

  if (error) {
    return <div className="text-center text-red-500 py-10 text-xl">{error}</div>;
  }

  if (!handyman) {
    // This case should ideally be covered by the error state if handymanData was null from API
    return <div className="text-center text-xl text-neutral-dark py-10">Handyman not found.</div>;
  }

  return (
    <div className="bg-white shadow-xl rounded-lg p-6 md:p-10 space-y-8">
      {/* Profile Header */}
      <section className="flex flex-col md:flex-row items-center md:items-start gap-6 pb-6 border-b border-gray-200">
        <img 
          src={handyman.profileImage || PLACEHOLDER_PROFILE_IMAGE} 
          alt={handyman.name}
          className="w-40 h-40 rounded-full object-cover shadow-md border-4 border-white"
        />
        <div className="flex-grow text-center md:text-left">
          <h1 className="text-4xl font-bold text-primary-dark">{handyman.name}</h1>
          <p className="text-neutral-DEFAULT text-lg">
            <i className="fas fa-map-marker-alt mr-2 text-secondary-DEFAULT"></i>
            {handyman.location.city}, {handyman.location.state}
          </p>
          {handyman.rating !== undefined && (
            <p className="text-lg text-neutral-DEFAULT mt-1">
              <i className="fas fa-star mr-2 text-yellow-400"></i>
              {handyman.rating.toFixed(1)} ({handyman.reviewsCount || 0} reviews)
            </p>
          )}
           <div className="mt-2 flex flex-wrap justify-center md:justify-start gap-2">
            {handyman.specialties.map(spec => (
              <span key={spec} className="bg-primary-light text-primary-dark text-xs font-semibold px-2.5 py-0.5 rounded-full">{spec}</span>
            ))}
          </div>
        </div>
        <div className="mt-4 md:mt-0 text-center md:text-right">
            {handyman.hourlyRate && <p className="text-2xl font-semibold text-accent">${handyman.hourlyRate.toFixed(2)}/hr</p>}
            <Link to={handyman.phone ? `tel:${handyman.phone}` : '#'} className="mt-2 inline-block bg-secondary-DEFAULT hover:bg-secondary-dark text-white font-semibold py-2 px-4 rounded transition-colors">
                <i className="fas fa-phone mr-2"></i>Contact
            </Link>
        </div>
      </section>

      {/* About Section */}
      <section>
        <h2 className="text-2xl font-semibold text-neutral-dark mb-3">About {handyman.name}</h2>
        <p className="text-neutral-DEFAULT leading-relaxed whitespace-pre-line">{handyman.bio}</p>
        {handyman.availability && <p className="mt-2 text-neutral-DEFAULT"><i className="fas fa-clock mr-2 text-primary-DEFAULT"></i><strong>Availability:</strong> {handyman.availability}</p>}
        {handyman.website && <p className="mt-2 text-neutral-DEFAULT"><i className="fas fa-globe mr-2 text-primary-DEFAULT"></i><strong>Website:</strong> <a href={handyman.website} target="_blank" rel="noopener noreferrer" className="text-primary-DEFAULT hover:underline">{handyman.website}</a></p>}

      </section>

      {/* Services Offered Section */}
      <section>
        <h2 className="text-2xl font-semibold text-neutral-dark mb-4">Services Offered</h2>
        {services.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map(service => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        ) : (
          <p className="text-neutral-DEFAULT">This handyman has not listed any specific services yet.</p>
        )}
      </section>

      {/* Reviews Section Placeholder */}
      <section>
        <h2 className="text-2xl font-semibold text-neutral-dark mb-3">Customer Reviews</h2>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-neutral-DEFAULT italic">Customer reviews feature coming soon!</p>
          {/* Example review structure */}
          {/* <div className="mt-4 border-t pt-4">
            <p className="font-semibold">Jane Doe - <span className="text-yellow-500">★★★★★</span></p>
            <p className="text-sm text-neutral-DEFAULT">"Amazing work, very professional!"</p>
          </div> */}
        </div>
      </section>
    </div>
  );
};

export default HandymanProfilePage;