
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-neutral-dark text-white py-8 mt-auto">
      <div className="container mx-auto px-6 text-center">
        <p>&copy; {new Date().getFullYear()} HandyConnect. All rights reserved.</p>
        <p className="text-sm text-gray-400 mt-1">Connecting skills with needs.</p>
        <div className="mt-4 space-x-4">
          <a href="#" className="hover:text-primary-light transition-colors"><i className="fab fa-facebook-f"></i></a>
          <a href="#" className="hover:text-primary-light transition-colors"><i className="fab fa-twitter"></i></a>
          <a href="#" className="hover:text-primary-light transition-colors"><i className="fab fa-instagram"></i></a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
