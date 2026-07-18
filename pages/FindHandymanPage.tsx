import React, { useState, useEffect, useCallback } from 'react';
import { HandymanProfile, ServiceCategory } from '../types';
import { getAllHandymen } from '../services/apiService'; // Updated import
import HandymanCard from '../components/HandymanCard';
import MapPlaceholder from '../components/MapPlaceholder';
import LoadingSpinner from '../components/LoadingSpinner';
import { SERVICE_CATEGORIES } from '../constants';

const FindHandymanPage: React.FC = () => {
  const [allHandymen, setAllHandymen] = useState<HandymanProfile[]>([]);
  const [filteredHandymen, setFilteredHandymen] = useState<HandymanProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ServiceCategory | ''>('');

  useEffect(() => {
    const fetchHandymen = async () => {
      setLoading(true);
      setError(null);
      try {
        const handymen = await getAllHandymen();
        setAllHandymen(handymen);
        setFilteredHandymen(handymen); // Initially show all
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load handymen.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHandymen();
  }, []);

  const applyFilters = useCallback(() => {
    if (loading) return; // Don't filter while initial data is loading

    let result = allHandymen;

    if (searchTerm) {
      result = result.filter(h => 
        h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.bio.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.specialties.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (locationFilter) {
      result = result.filter(h => 
        h.location.city.toLowerCase().includes(locationFilter.toLowerCase()) ||
        (h.location.state && h.location.state.toLowerCase().includes(locationFilter.toLowerCase())) ||
        (h.location.zipCode && h.location.zipCode.toLowerCase().includes(locationFilter.toLowerCase()))
      );
    }

    if (categoryFilter) {
      result = result.filter(h => h.specialties.includes(categoryFilter));
    }

    setFilteredHandymen(result);
  }, [allHandymen, searchTerm, locationFilter, categoryFilter, loading]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);


  return (
    <div className="space-y-8">
      <section className="bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-3xl font-bold text-primary-dark mb-6">Find a Handyman</h1>
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <input
            type="text"
            placeholder="Search by name, skill..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="p-3 border border-gray-300 rounded-md focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"
            aria-label="Search handymen by keyword"
          />
          <input
            type="text"
            placeholder="Filter by city, state, or zip"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="p-3 border border-gray-300 rounded-md focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"
            aria-label="Filter handymen by location"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as ServiceCategory | '')}
            className="p-3 border border-gray-300 rounded-md focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"
            aria-label="Filter handymen by service category"
          >
            <option value="">All Categories</option>
            {SERVICE_CATEGORIES.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </section>

      {error && <div className="text-center text-red-500 py-6 bg-red-50 rounded-md">{error}</div>}

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-semibold text-neutral-dark mb-4">
            {loading ? 'Loading Handymen...' : `${filteredHandymen.length} Handymen Found`}
          </h2>
          {loading ? (
            <LoadingSpinner />
          ) : filteredHandymen.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {filteredHandymen.map(handyman => (
                <HandymanCard key={handyman.id} handyman={handyman} />
              ))}
            </div>
          ) : (
            <p className="text-center text-neutral-DEFAULT py-10 text-lg">
              No handymen match your criteria. Try broadening your search!
            </p>
          )}
        </div>
        <div className="lg:col-span-1">
          <h2 className="text-2xl font-semibold text-neutral-dark mb-4">Handyman Locations</h2>
          <MapPlaceholder height="500px" message="Handyman locations would be displayed on this interactive map."/>
        </div>
      </div>
    </div>
  );
};

export default FindHandymanPage;