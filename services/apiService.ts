import { HandymanProfile, Service, Booking, UserRole, Address, ServiceCategory, User } from '../types';
import { API_BASE_URL } from '../constants';

// Helper function to handle API responses
const handleResponse = async (response: Response) => {
  if (!response.ok) {
    let errorMessage = `API Error: ${response.status} ${response.statusText}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorData.error || errorMessage;
    } catch (e) {
      // Ignore if response is not JSON
    }
    throw new Error(errorMessage);
  }
  return response.json();
};


// --- Auth ---
export const loginUser = async (credentials: { email: string; password: string }): Promise<User> => {
  // Simulate API call
  console.log(`[ApiService.loginUser] Attempting login for ${credentials.email}`);
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
  
  // This is where you would typically have mock users or logic to check credentials
  // For now, let's assume a successful login returns a mock user.
  // In a real app, the backend would validate and return user data.
  if (credentials.email === "customer@example.com" && credentials.password === "password") {
    return { id: 'customer_123', email: credentials.email, name: 'Test Customer', role: UserRole.CUSTOMER, profileImage: PLACEHOLDER_PROFILE_IMAGE };
  }
  if (credentials.email === "handyman@example.com" && credentials.password === "password") {
     const handymanUser: HandymanProfile = {
      id: 'handyman_1', // Match an ID from mockHandymen for consistency if needed later
      email: credentials.email,
      name: 'John Doe (from Login)',
      role: UserRole.HANDYMAN,
      specialties: [ServiceCategory.PLUMBING, ServiceCategory.ELECTRICAL],
      bio: 'Logged in handyman.',
      location: { street: '123 Main St', city: 'Springfield', state: 'IL', zipCode: '62704', country: 'USA' },
      hourlyRate: 55,
      availability: 'Mon-Fri, 8am-6pm',
      rating: 4.8,
      reviewsCount: 120,
      phone: '555-1234',
      profileImage: 'https://picsum.photos/seed/johnlogin/200/200'
    };
    return handymanUser;
  }
  throw new Error("Invalid credentials (mock response)");
  // Actual fetch:
  // const response = await fetch(`${API_BASE_URL}/auth/login`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(credentials),
  // });
  // return handleResponse(response);
};

export const registerUser = async (userData: Omit<User, 'id'> | Omit<HandymanProfile, 'id'>): Promise<User | HandymanProfile> => {
   // Simulate API call
  console.log('[ApiService.registerUser] Attempting registration for', userData.email);
  await new Promise(resolve => setTimeout(resolve, 700)); // Simulate network delay
  
  const newUser: User | HandymanProfile = {
      id: `user_${Date.now()}`,
      ...userData,
      profileImage: userData.profileImage || PLACEHOLDER_PROFILE_IMAGE,
  };
   if (newUser.role === UserRole.HANDYMAN && !(newUser as HandymanProfile).bio) {
    (newUser as HandymanProfile).bio = "Newly registered handyman!";
  }
  console.log('[ApiService.registerUser] Mock registration successful:', newUser);
  return newUser;
  // Actual fetch:
  // const response = await fetch(`${API_BASE_URL}/auth/register`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(userData),
  // });
  // return handleResponse(response);
};


// --- Handymen ---
// MOCK DATA (will be removed when backend is live)
import { PLACEHOLDER_PROFILE_IMAGE } from '../constants';
const defaultAddress: Address = { street: '123 Main St', city: 'Anytown', state: 'CA', zipCode: '90210', country: 'USA' };
let mockHandymen: HandymanProfile[] = [
  { id: 'handyman_1', name: 'John Doe', email: 'john.doe@example.com', role: UserRole.HANDYMAN, specialties: [ServiceCategory.PLUMBING, ServiceCategory.ELECTRICAL], bio: 'Experienced plumber and electrician with 10+ years of service. Reliable and efficient.', location: { ...defaultAddress, city: 'Springfield', state: 'IL' }, hourlyRate: 55, availability: 'Mon-Fri, 8am-6pm', rating: 4.8, reviewsCount: 120, phone: '555-1234', profileImage: 'https://picsum.photos/seed/john/200/200' },
  { id: 'handyman_2', name: 'Jane Smith', email: 'jane.smith@example.com', role: UserRole.HANDYMAN, specialties: [ServiceCategory.CARPENTRY, ServiceCategory.PAINTING], bio: 'Skilled carpenter and painter, transforming homes with precision and care. Loves custom projects.', location: { ...defaultAddress, city: 'Shelbyville', state: 'IL' }, hourlyRate: 60, availability: 'Weekends, 9am-5pm', rating: 4.9, reviewsCount: 85, phone: '555-5678', profileImage: 'https://picsum.photos/seed/jane/200/200' },
  { id: 'handyman_3', name: 'Mike Brown', email: 'mike.brown@example.com', role: UserRole.HANDYMAN, specialties: [ServiceCategory.GARDENING, ServiceCategory.GENERAL_MAINTENANCE], bio: 'Your go-to for garden makeovers and general home upkeep. Friendly and affordable.', location: { ...defaultAddress, city: 'Springfield', state: 'IL' }, hourlyRate: 45, availability: 'Tue-Sat, 10am-7pm', rating: 4.6, reviewsCount: 60, phone: '555-9012', profileImage: 'https://picsum.photos/seed/mike/200/200' },
  { id: 'handyman_4', name: 'Alice Green', email: 'alice.green@example.com', role: UserRole.HANDYMAN, specialties: [ServiceCategory.CLEANING, ServiceCategory.APPLIANCE_REPAIR], bio: 'Dedicated to making your home sparkle and your appliances run smoothly. Eco-friendly options available.', location: { ...defaultAddress, city: 'Metro City', state: 'NY' }, hourlyRate: 50, availability: 'Mon-Wed-Fri, 9am-3pm', rating: 4.7, reviewsCount: 95, phone: '555-3456', profileImage: 'https://picsum.photos/seed/alice/200/200' },
];
let mockServices: Service[] = [
  { id: 'service_1', handymanId: 'handyman_1', title: 'Leaky Faucet Repair', description: 'Quick and efficient leaky faucet repair. Stop drips and save water.', category: ServiceCategory.PLUMBING, price: 75, priceType: 'fixed', postedDate: new Date().toISOString(), imageUrl: 'https://picsum.photos/seed/faucet/400/300' },
  { id: 'service_2', handymanId: 'handyman_1', title: 'Electrical Outlet Installation', description: 'Safe installation of new electrical outlets or replacement of old ones.', category: ServiceCategory.ELECTRICAL, price: 120, priceType: 'per_project', postedDate: new Date().toISOString(), imageUrl: 'https://picsum.photos/seed/outlet/400/300' },
  { id: 'service_3', handymanId: 'handyman_2', title: 'Custom Bookshelf Building', description: 'Design and build custom bookshelves tailored to your space and style.', category: ServiceCategory.CARPENTRY, price: 300, priceType: 'per_project', postedDate: new Date().toISOString(), imageUrl: 'https://picsum.photos/seed/bookshelf/400/300' },
  { id: 'service_4', handymanId: 'handyman_3', title: 'Lawn Mowing & Edging', description: 'Professional lawn mowing and edging services for a pristine yard.', category: ServiceCategory.GARDENING, price: 50, priceType: 'fixed', postedDate: new Date().toISOString(), imageUrl: 'https://picsum.photos/seed/lawn/400/300' },
];
let mockBookings: Booking[] = [
  { id: 'booking_1', serviceId: 'service_1', customerId: 'customer_123', handymanId: 'handyman_1', bookingDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), status: 'confirmed', notes: 'Please call before arrival.'},
  { id: 'booking_2', serviceId: 'service_3', customerId: 'customer_456', handymanId: 'handyman_2', bookingDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), status: 'pending'},
];
// --- END MOCK DATA ---


export const getAllHandymen = async (): Promise<HandymanProfile[]> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 500));
  return [...mockHandymen];
  // Actual fetch:
  // const response = await fetch(`${API_BASE_URL}/handymen`);
  // return handleResponse(response);
};

export const getHandymanById = async (id: string): Promise<HandymanProfile | null> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 300));
  const handyman = mockHandymen.find(h => h.id === id) || null;
  if (!handyman) throw new Error("Handyman not found (mock response)");
  return handyman;
  // Actual fetch:
  // const response = await fetch(`${API_BASE_URL}/handymen/${id}`);
  // return handleResponse(response);
};

export const getFeaturedHandymen = async (count: number): Promise<HandymanProfile[]> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 400));
  return mockHandymen.slice(0, count);
  // Actual fetch:
  // const response = await fetch(`${API_BASE_URL}/handymen/featured?count=${count}`);
  // return handleResponse(response);
};

export const updateHandymanProfile = async (id: string, updates: Partial<HandymanProfile>): Promise<HandymanProfile> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 600));
  mockHandymen = mockHandymen.map(h => {
    if (h.id === id) {
      // Deep merge location if it's part of updates
      const newLocation = updates.location ? { ...h.location, ...updates.location } : h.location;
      return { ...h, ...updates, location: newLocation };
    }
    return h;
  });
  const updatedProfile = mockHandymen.find(h => h.id === id);
  if (!updatedProfile) throw new Error("Handyman not found for update (mock response)");
  return updatedProfile;
  // Actual fetch:
  // const response = await fetch(`${API_BASE_URL}/handymen/${id}`, {
  //   method: 'PUT',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(updates),
  // });
  // return handleResponse(response);
};

// --- Services ---
export const getAllServices = async (): Promise<Service[]> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 500));
  return [...mockServices];
  // Actual fetch:
  // const response = await fetch(`${API_BASE_URL}/services`);
  // return handleResponse(response);
};

export const getServiceById = async (id: string): Promise<Service | null> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 300));
  const service = mockServices.find(s => s.id === id) || null;
  if (!service) throw new Error("Service not found (mock response)");
  return service;
  // Actual fetch:
  // const response = await fetch(`${API_BASE_URL}/services/${id}`);
  // return handleResponse(response);
};

export const getServicesByHandymanId = async (handymanId: string): Promise<Service[]> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 400));
  return mockServices.filter(s => s.handymanId === handymanId);
  // Actual fetch:
  // const response = await fetch(`${API_BASE_URL}/handymen/${handymanId}/services`);
  // return handleResponse(response);
};

export const getFeaturedServices = async (count: number): Promise<Service[]> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 400));
  return mockServices.slice(0, count);
  // Actual fetch:
  // const response = await fetch(`${API_BASE_URL}/services/featured?count=${count}`);
  // return handleResponse(response);
};

export const addService = async (serviceData: Omit<Service, 'id' | 'postedDate'>): Promise<Service> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 700));
  const newService: Service = {
    id: `service_${Date.now()}`,
    ...serviceData,
    postedDate: new Date().toISOString(),
  };
  mockServices.push(newService);
  return newService;
  // Actual fetch:
  // const response = await fetch(`${API_BASE_URL}/services`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   // Backend would get handymanId from authenticated user
  //   body: JSON.stringify(serviceData),
  // });
  // return handleResponse(response);
};

export const deleteServiceById = async (serviceId: string, handymanId: string): Promise<void> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 500));
  const initialLength = mockServices.length;
  // In a real app, backend would ensure only the owner (handymanId) can delete
  mockServices = mockServices.filter(s => !(s.id === serviceId && s.handymanId === handymanId));
  if (mockServices.length === initialLength) {
      throw new Error("Service not found or not authorized to delete (mock response)");
  }
  // Actual fetch:
  // const response = await fetch(`${API_BASE_URL}/services/${serviceId}`, {
  //   method: 'DELETE',
  //   // Backend would verify ownership via authenticated user (token)
  // });
  // if (!response.ok) { // Check for 204 No Content for successful deletion if API returns that
  //   const errorData = await response.json().catch(() => ({ message: 'Deletion failed' }));
  //   throw new Error(errorData.message || 'Deletion failed');
  // }
  // return; // No content to return for DELETE usually
};


// --- Bookings ---
export const addBooking = async (bookingData: Omit<Booking, 'id' | 'status'>): Promise<Booking> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 700));
  const newBooking: Booking = {
    id: `booking_${Date.now()}`,
    ...bookingData,
    status: 'pending', // Default status
  };
  mockBookings.push(newBooking);
  return newBooking;
  // Actual fetch:
  // const response = await fetch(`${API_BASE_URL}/bookings`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   // Backend would get customerId from authenticated user
  //   body: JSON.stringify(bookingData),
  // });
  // return handleResponse(response);
};

export const getBookingsByUserId = async (userId: string, role: UserRole): Promise<Booking[]> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 600));
  let userBookings: Booking[] = [];
  if (role === UserRole.CUSTOMER) {
    userBookings = mockBookings.filter(b => b.customerId === userId);
  } else if (role === UserRole.HANDYMAN) {
    userBookings = mockBookings.filter(b => b.handymanId === userId);
  }
  return userBookings;
  // Actual fetch example:
  // const endpoint = role === UserRole.CUSTOMER ? `/users/${userId}/bookings/customer` : `/users/${userId}/bookings/handyman`;
  // Or more RESTfully: `/api/me/bookings` and backend determines based on token/role
  // const response = await fetch(`${API_BASE_URL}/users/${userId}/bookings?role=${role}`);
  // return handleResponse(response);
};
