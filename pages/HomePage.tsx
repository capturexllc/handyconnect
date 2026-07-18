import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HandymanProfile, Service } from '../types';
import { getFeaturedHandymen, getFeaturedServices, getHandymanById } from '../services/apiService'; // Updated import
import HandymanCard from '../components/HandymanCard';
import ServiceCard from '../components/ServiceCard';
import LoadingSpinner from '../components/LoadingSpinner';

const HomePage: React.FC = () => {
  const [featuredHandymen, setFeaturedHandymen] = useState<HandymanProfile[]>([]);
  const [featuredServices, setFeaturedServices] = useState<Service[]>([]);
  const [handymanDetails, setHandymanDetails] = useState<Record<string, HandymanProfile>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [handymen, services] = await Promise.all([
          getFeaturedHandymen(3),
          getFeaturedServices(3)
        ]);
        setFeaturedHandymen(handymen);
        setFeaturedServices(services);

        // Fetch handyman details for service cards if needed
        const handymanIds = new Set(services.map(s => s.handymanId));
        const handymanPromises = Array.from(handymanIds).map(id => getHandymanById(id));
        const handymanResults = await Promise.all(handymanPromises);
        const details: Record<string, HandymanProfile> = {};
        handymanResults.forEach(h => {
          if (h) details[h.id] = h;
        });
        setHandymanDetails(details);

      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load featured data.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading amazing handymen and services..." />;
  }

  if (error) {
    return <div className="text-center text-red-500 py-10">{error}</div>;
  }

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-DEFAULT to-primary-dark text-white py-20 px-6 rounded-lg shadow-xl">
        <div className="container mx-auto text-center">
          <h1 className="text-5xl font-bold mb-4">Find Your Perfect Handyman</h1>
          <p className="text-xl mb-8">Connect with skilled professionals for all your home needs.</p>
          <Link 
            to="/find" 
            className="bg-secondary-DEFAULT hover:bg-secondary-dark text-white font-bold py-3 px-8 rounded-lg text-lg transition-transform hover:scale-105"
          >
            Get Started
          </Link>
        </div>
      </section>

      {/* How it Works Section */}
      <section>
        <h2 className="text-3xl font-bold text-center text-neutral-dark mb-8">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8 text-center">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <i className="fas fa-search fa-3x text-primary-DEFAULT mb-4"></i>
            <h3 className="text-xl font-semibold mb-2">1. Search</h3>
            <p className="text-neutral-DEFAULT">Find handymen by service, location, or availability.</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <i className="fas fa-user-check fa-3x text-primary-DEFAULT mb-4"></i>
            <h3 className="text-xl font-semibold mb-2">2. Connect</h3>
            <p className="text-neutral-DEFAULT">View profiles, read reviews, and contact professionals.</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <i className="fas fa-calendar-check fa-3x text-primary-DEFAULT mb-4"></i>
            <h3 className="text-xl font-semibold mb-2">3. Book</h3>
            <p className="text-neutral-DEFAULT">Schedule services and manage bookings easily.</p>
          </div>
        </div>
      </section>

      {/* Featured Handymen Section */}
      <section>
        <h2 className="text-3xl font-bold text-center text-neutral-dark mb-8">Featured Handymen</h2>
        {featuredHandymen.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredHandymen.map(handyman => (
              <HandymanCard key={handyman.id} handyman={handyman} />
            ))}
          </div>
        ) : (
          <p className="text-center text-neutral-DEFAULT">No featured handymen available at the moment.</p>
        )}
      </section>

      {/* Featured Services Section */}
      <section>
        <h2 className="text-3xl font-bold text-center text-neutral-dark mb-8">Popular Services</h2>
         {featuredServices.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredServices.map(service => (
              <ServiceCard key={service.id} service={service} handymanName={handymanDetails[service.handymanId]?.name}/>
            ))}
          </div>
        ) : (
          <p className="text-center text-neutral-DEFAULT">No featured services available at the moment.</p>
        )}
      </section>
    </div>
  );
};

export default HomePage;