import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserRole, HandymanProfile, Service, Booking, Address } from '../types';
import { getServicesByHandymanId, getBookingsByUserId, updateHandymanProfile as apiUpdateHandymanProfile, deleteServiceById as apiDeleteServiceById, getServiceById as apiGetServiceById, getHandymanById as apiGetHandymanById } from '../services/apiService'; // Updated imports
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { PLACEHOLDER_PROFILE_IMAGE, SERVICE_CATEGORIES } from '../constants';

const HandymanServiceItem: React.FC<{ service: Service; onDelete: (serviceId: string) => void }> = ({ service, onDelete }) => {
  return (
    <div className="bg-gray-50 p-4 rounded-md shadow flex justify-between items-center">
      <div>
        <h4 className="font-semibold text-primary-dark">{service.title}</h4>
        <p className="text-sm text-neutral-DEFAULT">{service.category} - ${service.price.toFixed(2)} ({service.priceType})</p>
      </div>
      <div>
        {/* <button className="text-sm text-blue-500 hover:underline mr-2">Edit</button> */}
        <button onClick={() => onDelete(service.id)} className="text-sm text-red-500 hover:underline">Delete</button>
      </div>
    </div>
  );
};

interface BookingItemProps {
  booking: Booking;
  userRole: UserRole;
}

const BookingItem: React.FC<BookingItemProps> = ({ booking, userRole }) => {
  const [serviceTitle, setServiceTitle] = useState<string>('Loading service...');
  const [otherPartyName, setOtherPartyName] = useState<string>('Loading user...');

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const service = await apiGetServiceById(booking.serviceId);
        setServiceTitle(service?.title || 'Service details unavailable');

        if (userRole === UserRole.CUSTOMER) {
          const handyman = await apiGetHandymanById(booking.handymanId);
          setOtherPartyName(handyman?.name || 'Handyman details unavailable');
        } else { // Handyman viewing the booking
          // In a real app, you might fetch customer details. For now, use ID.
          setOtherPartyName(`Customer ID ${booking.customerId}`);
        }
      } catch (error) {
        console.error("Error fetching booking details:", error);
        setServiceTitle('Service details unavailable');
        setOtherPartyName('User details unavailable');
      }
    };
    fetchDetails();
  }, [booking, userRole]);


  return (
    <div className="bg-gray-50 p-4 rounded-md shadow">
      <h4 className="font-semibold text-primary-dark">Booking for: {serviceTitle}</h4>
      <p className="text-sm text-neutral-DEFAULT">Date: {new Date(booking.bookingDate).toLocaleDateString()}</p>
      <p className="text-sm text-neutral-DEFAULT">Status: <span className={`capitalize font-medium ${
        booking.status === 'confirmed' ? 'text-green-500' :
        booking.status === 'pending' ? 'text-yellow-500' :
        booking.status === 'cancelled' ? 'text-red-500' : 'text-gray-500'
      }`}>{booking.status}</span></p>
      <p className="text-sm text-neutral-DEFAULT">
        {userRole === UserRole.CUSTOMER ? `With: ${otherPartyName}` : `For: ${otherPartyName}`}
      </p>
      {/* Add actions like cancel/confirm based on status and role */}
    </div>
  );
};

const DashboardPage: React.FC = () => {
  const { user, login: updateUserInAuth } = useAuth(); // Renamed login to updateUserInAuth for clarity
  const [profile, setProfile] = useState<HandymanProfile | null>(null); // For handyman user
  const [services, setServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  // Ensure editFormData is initialized correctly, especially location
  const [editFormData, setEditFormData] = useState<Partial<HandymanProfile>>({});


  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        let profileData: HandymanProfile | null = null;
        if (user.role === UserRole.HANDYMAN) {
           // If user from AuthContext is already a HandymanProfile, use it.
           // Otherwise, fetch it (e.g. if AuthContext only stores base User)
          if ('specialties' in user) {
            profileData = user as HandymanProfile;
          } else {
             // This assumes AuthContext user.id is the correct ID to fetch handyman profile
            profileData = await apiGetHandymanById(user.id);
          }
          setProfile(profileData);
          setEditFormData({
            name: profileData?.name || '',
            bio: profileData?.bio || '',
            phone: profileData?.phone || '',
            profileImage: profileData?.profileImage || '',
            availability: profileData?.availability || '',
            hourlyRate: profileData?.hourlyRate,
            website: profileData?.website || '',
            location: profileData?.location || { street: '', city: '', state: '', zipCode: '', country: 'USA' },
            specialties: profileData?.specialties || []
          });
          if (profileData) {
            const handymanServices = await getServicesByHandymanId(profileData.id);
            setServices(handymanServices);
          }
        }
        const userBookings = await getBookingsByUserId(user.id, user.role);
        setBookings(userBookings);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard data.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || user.role !== UserRole.HANDYMAN || !profile) {
      setError("Not authorized or profile not loaded.");
      return;
    }
    setError(null);
    try {
      // Ensure all required fields for HandymanProfile are present if not partial
      const updatedProfileData = await apiUpdateHandymanProfile(profile.id, editFormData);
      setProfile(updatedProfileData);
      updateUserInAuth(updatedProfileData); // Update user in AuthContext
      setIsEditModalOpen(false);
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Failed to update profile";
      setError(errMsg);
      console.error("Failed to update profile", error);
    }
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "city" || name === "state" || name === "zipCode" || name === "street" || name === "country") {
        setEditFormData(prev => ({ 
            ...prev, 
            location: { 
                ...(prev.location || {} as Address), // Ensure prev.location is not undefined
                [name]: value 
            } as Address 
        }));
    } else if (name === "hourlyRate") {
        setEditFormData(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    } else {
        setEditFormData(prev => ({ ...prev, [name]: value }));
    }
  };
  
  const handleSpecialtyChange = (specialty: string) => {
    setEditFormData(prev => {
        const currentSpecialties = prev.specialties || [];
        const newSpecialties = currentSpecialties.includes(specialty)
            ? currentSpecialties.filter(s => s !== specialty)
            : [...currentSpecialties, specialty];
        return { ...prev, specialties: newSpecialties };
    });
  };

  const handleDeleteService = async (serviceId: string) => {
    if(!user || !window.confirm("Are you sure you want to delete this service?")) return;
    
    setError(null);
    try {
        await apiDeleteServiceById(serviceId, user.id); // API ensures handymanId matches owner
        setServices(prev => prev.filter(s => s.id !== serviceId));
    } catch (error) {
        const errMsg = error instanceof Error ? error.message : "Error deleting service.";
        setError(errMsg);
        console.error("Failed to delete service", error);
        alert(errMsg); // Also show an alert for immediate feedback
    }
  };

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;
  if (!user) return <div className="text-center py-10">Please log in to view your dashboard.</div>;
  if (error) return <div className="text-center text-red-500 py-10 bg-red-50 rounded-md">{error}</div>;

  return (
    <div className="space-y-8">
      <section className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <img 
            src={profile?.profileImage || user.profileImage || PLACEHOLDER_PROFILE_IMAGE} 
            alt={user.name} 
            className="w-32 h-32 rounded-full object-cover border-4 border-primary-light"
          />
          <div>
            <h1 className="text-3xl font-bold text-primary-dark">Welcome, {user.name}!</h1>
            <p className="text-neutral-DEFAULT">Role: <span className="font-semibold">{user.role}</span></p>
            <p className="text-neutral-DEFAULT">Email: {user.email}</p>
            {user.role === UserRole.HANDYMAN && profile && (
              <>
                <p className="text-neutral-DEFAULT">Location: {profile.location?.city}, {profile.location?.state}</p>
                <button 
                  onClick={() => {
                     // Ensure editFormData is correctly re-initialized when opening modal
                     setEditFormData({
                        name: profile?.name || '', bio: profile?.bio || '', phone: profile?.phone || '',
                        profileImage: profile?.profileImage || '', availability: profile?.availability || '',
                        hourlyRate: profile?.hourlyRate, website: profile?.website || '',
                        location: profile?.location || { street: '', city: '', state: '', zipCode: '', country: 'USA' },
                        specialties: profile?.specialties || []
                    });
                    setIsEditModalOpen(true);
                  }} 
                  className="mt-2 text-sm bg-secondary-DEFAULT hover:bg-secondary-dark text-white font-semibold py-1 px-3 rounded"
                >
                  Edit Profile
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {user.role === UserRole.HANDYMAN && (
        <section className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold text-neutral-dark">My Services</h2>
            <Link to="/post-service" className="bg-accent hover:bg-emerald-600 text-white font-semibold py-2 px-4 rounded">
              <i className="fas fa-plus mr-2"></i>Post New Service
            </Link>
          </div>
          {services.length > 0 ? (
            <div className="space-y-3">
              {services.map(service => <HandymanServiceItem key={service.id} service={service} onDelete={handleDeleteService} />)}
            </div>
          ) : (
            <p className="text-neutral-DEFAULT">You haven't posted any services yet.</p>
          )}
        </section>
      )}

      <section className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-neutral-dark mb-4">
          {user.role === UserRole.HANDYMAN ? "My Job Bookings" : "My Booked Services"}
        </h2>
        {bookings.length > 0 ? (
          <div className="space-y-3">
            {bookings.map(booking => <BookingItem key={booking.id} booking={booking} userRole={user.role} />)}
          </div>
        ) : (
          <p className="text-neutral-DEFAULT">
            {user.role === UserRole.HANDYMAN ? "No one has booked your services yet." : "You haven't booked any services yet."}
          </p>
        )}
      </section>

      {user.role === UserRole.HANDYMAN && profile && (
         <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Profile">
            <form onSubmit={handleProfileUpdate} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Name</label>
                    <input type="text" name="name" value={editFormData.name || ''} onChange={handleInputChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"/>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Bio</label>
                    <textarea name="bio" value={editFormData.bio || ''} onChange={handleInputChange} rows={3} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Phone</label>
                    <input type="tel" name="phone" value={editFormData.phone || ''} onChange={handleInputChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Website (Optional)</label>
                    <input type="url" name="website" value={editFormData.website || ''} onChange={handleInputChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"/>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Street</label>
                    <input type="text" name="street" value={editFormData.location?.street || ''} onChange={handleInputChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"/>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">City</label>
                        <input type="text" name="city" value={editFormData.location?.city || ''} onChange={handleInputChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">State</label>
                        <input type="text" name="state" value={editFormData.location?.state || ''} onChange={handleInputChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"/>
                    </div>
                </div>
                 <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-700">Zip Code</label>
                        <input type="text" name="zipCode" value={editFormData.location?.zipCode || ''} onChange={handleInputChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Country</label>
                        <input type="text" name="country" value={editFormData.location?.country || 'USA'} onChange={handleInputChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"/>
                    </div>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Profile Image URL</label>
                    <input type="url" name="profileImage" value={editFormData.profileImage || ''} onChange={handleInputChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Availability (e.g. Mon-Fri 9am-5pm)</label>
                    <input type="text" name="availability" value={editFormData.availability || ''} onChange={handleInputChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"/>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Hourly Rate ($)</label>
                    <input type="number" name="hourlyRate" value={editFormData.hourlyRate || ''} onChange={handleInputChange} min="0" step="0.01" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-DEFAULT mb-1">Specialties</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-2 border rounded-md">
                      {SERVICE_CATEGORIES.map(cat => (
                        <label key={cat} className="flex items-center space-x-2 text-sm">
                          <input 
                            type="checkbox" 
                            checked={(editFormData.specialties || []).includes(cat)}
                            onChange={() => handleSpecialtyChange(cat)}
                            className="form-checkbox h-4 w-4 text-primary-DEFAULT border-gray-300 rounded focus:ring-primary-DEFAULT"
                          />
                          <span>{cat}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
                <div className="flex justify-end space-x-3 pt-2">
                    <button type="button" onClick={() => { setIsEditModalOpen(false); setError(null);}} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md border border-gray-300">Cancel</button>
                    <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary-DEFAULT hover:bg-primary-dark rounded-md">Save Changes</button>
                </div>
            </form>
        </Modal>
      )}
    </div>
  );
};

export default DashboardPage;