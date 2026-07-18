import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { User, UserRole, HandymanProfile, Address } from '../types';
import { SERVICE_CATEGORIES } from '../constants';
import { loginUser, registerUser } from '../services/apiService'; // Updated import
import LoadingSpinner from '../components/LoadingSpinner';

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.CUSTOMER);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [city, setCity] = useState('');
  // Add more address fields if needed for registration
  const [street, setStreet] = useState('');
  const [state, setStateValue] = useState(''); // Renamed to avoid conflict with React's state
  const [zipCode, setZipCode] = useState('');
  const [bio, setBio] = useState('');


  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false); // Added loading state
  
  const authContext = useAuth(); // renamed to avoid conflict with 'login' from apiService
  const navigate = useNavigate();

  const handleSpecialtyChange = (specialty: string) => {
    setSpecialties(prev => 
      prev.includes(specialty) ? prev.filter(s => s !== specialty) : [...prev, specialty]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!isLogin) {
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        setIsLoading(false);
        return;
      }
      if (role === UserRole.HANDYMAN && (specialties.length === 0 || !city || !street || !state || !zipCode || !bio )) {
        setError("Handymen must provide full address, bio, and at least one specialty.");
        setIsLoading(false);
        return;
      }
    }

    try {
      let userToAuth: User | HandymanProfile;

      if (isLogin) {
        userToAuth = await loginUser({ email, password });
      } else {
        const baseUserData = { email, name, role };
        if (role === UserRole.HANDYMAN) {
          const handymanData: Omit<HandymanProfile, 'id'> = {
            ...baseUserData,
            role: UserRole.HANDYMAN,
            specialties,
            bio,
            location: { street, city, state, zipCode, country: 'USA' }, // Assuming USA for now
            // Optional fields like hourlyRate, availability can be set later in profile management
          };
          userToAuth = await registerUser(handymanData);
        } else {
          const customerData: Omit<User, 'id'> = {
            ...baseUserData,
            role: UserRole.CUSTOMER,
          };
          userToAuth = await registerUser(customerData);
        }
      }
      
      authContext.login(userToAuth);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred during authentication.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center bg-gradient-to-br from-primary-light via-primary-DEFAULT to-primary-dark p-4">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg"> {/* Increased max-w for more fields */}
        <h2 className="text-3xl font-bold text-center text-primary-dark mb-6">
          {isLogin ? 'Welcome Back!' : 'Create Account'}
        </h2>
        {error && <p className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4"> {/* Adjusted spacing */}
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-neutral-DEFAULT">Full Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required 
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT sm:text-sm" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-neutral-DEFAULT">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT sm:text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-DEFAULT">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT sm:text-sm" />
          </div>
          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium text-neutral-DEFAULT">Confirm Password</label>
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT sm:text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-DEFAULT">Register as</label>
                <select value={role} onChange={(e) => setRole(e.target.value as UserRole)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT sm:text-sm">
                  <option value={UserRole.CUSTOMER}>Customer</option>
                  <option value={UserRole.HANDYMAN}>Handyman</option>
                </select>
              </div>
              {role === UserRole.HANDYMAN && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-neutral-DEFAULT">Bio / Short Introduction</label>
                    <textarea value={bio} onChange={(e) => setBio(e.target.value)} required rows={3} placeholder="Tell customers a bit about yourself and your experience."
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT sm:text-sm" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-neutral-DEFAULT">Street Address</label>
                      <input type="text" value={street} onChange={(e) => setStreet(e.target.value)} required placeholder="e.g. 123 Main St"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT sm:text-sm" />
                    </div>
                     <div>
                      <label className="block text-sm font-medium text-neutral-DEFAULT">City</label>
                      <input type="text" value={city} onChange={(e) => setCity(e.target.value)} required placeholder="e.g. San Francisco"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT sm:text-sm" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div>
                      <label className="block text-sm font-medium text-neutral-DEFAULT">State</label>
                      <input type="text" value={state} onChange={(e) => setStateValue(e.target.value)} required placeholder="e.g. CA"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT sm:text-sm" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-DEFAULT">Zip Code</label>
                      <input type="text" value={zipCode} onChange={(e) => setZipCode(e.target.value)} required placeholder="e.g. 94107"
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT sm:text-sm" />
                    </div>
                  </div>                 
                  <div>
                    <label className="block text-sm font-medium text-neutral-DEFAULT mb-1">Specialties (select at least one)</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-32 overflow-y-auto p-2 border rounded-md">
                      {SERVICE_CATEGORIES.map(cat => (
                        <label key={cat} className="flex items-center space-x-2 text-sm">
                          <input type="checkbox" checked={specialties.includes(cat)} onChange={() => handleSpecialtyChange(cat)}
                            className="form-checkbox h-4 w-4 text-primary-DEFAULT border-gray-300 rounded focus:ring-primary-DEFAULT" />
                          <span>{cat}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          )}
          <button type="submit" disabled={isLoading}
            className="w-full bg-primary-DEFAULT hover:bg-primary-dark text-white font-semibold py-2.5 px-4 rounded-md shadow-sm transition-colors duration-150 flex items-center justify-center disabled:opacity-70">
            {isLoading ? <LoadingSpinner size="sm" /> : (isLogin ? 'Login' : 'Register')}
          </button>
        </form>
        <p className="mt-6 text-center text-sm">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => { setIsLogin(!isLogin); setError('');}} className="font-medium text-primary-DEFAULT hover:text-primary-dark">
            {isLogin ? 'Register here' : 'Login here'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthPage;