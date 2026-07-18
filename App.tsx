
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import FindHandymanPage from './pages/FindHandymanPage';
import HandymanProfilePage from './pages/HandymanProfilePage';
import PostServicePage from './pages/PostServicePage';
import DashboardPage from './pages/DashboardPage';
import BookingPage from './pages/BookingPage';
import { useAuth } from './contexts/AuthContext';
import { UserRole } from './types';

const App: React.FC = () => {
  const { user } = useAuth();

  return (
    <HashRouter>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="container mx-auto px-4 py-8 flex-grow">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/auth" element={user ? <Navigate to="/dashboard" /> : <AuthPage />} />
            <Route path="/find" element={<FindHandymanPage />} />
            <Route path="/handyman/:id" element={<HandymanProfilePage />} />
            <Route 
              path="/post-service" 
              element={user && user.role === UserRole.HANDYMAN ? <PostServicePage /> : <Navigate to={user ? "/dashboard" : "/auth"} />} 
            />
            <Route 
              path="/dashboard" 
              element={user ? <DashboardPage /> : <Navigate to="/auth" />} 
            />
            <Route 
              path="/book/:serviceId" 
              element={user ? <BookingPage /> : <Navigate to="/auth" />} 
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </HashRouter>
  );
};

export default App;
