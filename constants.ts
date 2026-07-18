import { ServiceCategory } from './types';

export const SERVICE_CATEGORIES: ServiceCategory[] = Object.values(ServiceCategory);

export const PLACEHOLDER_PROFILE_IMAGE = "https://picsum.photos/seed/profile/200/200";
export const PLACEHOLDER_SERVICE_IMAGE = "https://picsum.photos/seed/service/400/300";

export const GEMINI_API_KEY = process.env.API_KEY; 

export const API_BASE_URL = "/api"; // Base URL for all backend API calls
