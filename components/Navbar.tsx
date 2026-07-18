
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { UserRole } from '../types';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-primary-dark shadow-lg">
      <div className="container mx-auto px-6 py-3">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-white hover:text-primary-light transition-colors">
            <i className="fas fa-tools mr-2"></i>HandyConnect
          </Link>
          <div className="flex items-center space-x-4">
            <Link to="/" className="text-white hover:text-primary-light transition-colors">Home</Link>
            <Link to="/find" className="text-white hover:text-primary-light transition-colors">Find Handyman</Link>
            {user && user.role === UserRole.HANDYMAN && (
              <Link to="/post-service" className="text-white hover:text-primary-light transition-colors">Post Service</Link>
            )}
            {user ? (
              <>
                <Link to="/dashboard" className="text-white hover:text-primary-light transition-colors">Dashboard</Link>
                <button 
                  onClick={handleLogout} 
                  className="bg-secondary-DEFAULT hover:bg-secondary-dark text-white font-semibold py-2 px-4 rounded transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link 
                to="/auth" 
                className="bg-accent hover:bg-emerald-600 text-white font-semibold py-2 px-4 rounded transition-colors"
              >
                Login / Register
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
