
export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  HANDYMAN = 'HANDYMAN',
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  profileImage?: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface HandymanProfile extends User {
  specialties: string[];
  bio: string;
  location: Address;
  hourlyRate?: number;
  availability?: string; // e.g., "Mon-Fri, 9am-5pm"
  rating?: number; // Average rating
  reviewsCount?: number;
  phone?: string;
  website?: string;
}

export interface Service {
  id: string;
  handymanId: string;
  title: string;
  description: string;
  category: string;
  price: number; // Could be fixed price or starting price
  priceType: 'fixed' | 'hourly' | 'per_project';
  imageUrl?: string;
  postedDate: string;
}

export interface Booking {
  id: string;
  serviceId: string;
  customerId: string;
  handymanId: string;
  bookingDate: string; // Date service is requested for
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
}

export interface PaymentDetails {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardHolderName: string;
}

export enum ServiceCategory {
  PLUMBING = "Plumbing",
  ELECTRICAL = "Electrical",
  CARPENTRY = "Carpentry",
  PAINTING = "Painting",
  CLEANING = "Cleaning",
  GARDENING = "Gardening",
  APPLIANCE_REPAIR = "Appliance Repair",
  GENERAL_MAINTENANCE = "General Maintenance",
  MOVING = "Moving",
  IT_SUPPORT = "IT Support",
}
