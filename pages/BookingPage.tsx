import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Service, PaymentDetails, Booking } from '../types';
import { getServiceById, addBooking } from '../services/apiService'; // Updated import
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const BookingPage: React.FC = () => {
  const { serviceId } = useParams<{ serviceId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [service, setService] = useState<Service | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails>({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardHolderName: '',
  });
  const [isLoading, setIsLoading] = useState(true); // For initial service load
  const [isSubmitting, setIsSubmitting] = useState(false); // For booking submission
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const inputBaseClasses = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT sm:text-sm";


  useEffect(() => {
    if (!serviceId) {
      navigate('/'); // Or an error page
      return;
    }
    const fetchService = async () => {
      setIsLoading(true);
      setError('');
      try {
        const fetchedService = await getServiceById(serviceId);
        setService(fetchedService);
        if (!fetchedService) {
            setError("Service not found.");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load service details.");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchService();
  }, [serviceId, navigate]);

  const handlePaymentInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPaymentDetails({ ...paymentDetails, [e.target.name]: e.target.value });
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !service || !bookingDate) {
      setError("Please select a date and ensure all details are correct.");
      return;
    }
     // Basic card validation (mock)
    if (!paymentDetails.cardHolderName || !paymentDetails.cardNumber || !paymentDetails.expiryDate || !paymentDetails.cvv) {
        setError("Please fill in all payment details.");
        return;
    }
    if (!/^\d{16}$/.test(paymentDetails.cardNumber.replace(/\s/g, ''))) {
        setError("Invalid card number format (should be 16 digits).");
        return;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(paymentDetails.expiryDate)) {
        setError("Invalid expiry date format (MM/YY).");
        return;
    }
    if (!/^\d{3,4}$/.test(paymentDetails.cvv)) {
        setError("Invalid CVV format (3 or 4 digits).");
        return;
    }


    setError('');
    setSuccessMessage('');
    setIsSubmitting(true);

    const bookingData = {
      serviceId: service.id,
      customerId: user.id, // Backend will likely get this from authenticated user
      handymanId: service.handymanId,
      bookingDate,
      notes,
    };

    try {
      // Simulate payment processing first (in a real app, this would be a separate step/API call)
      console.log("Mock Payment Processed for:", paymentDetails.cardHolderName);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate payment delay

      await addBooking(bookingData);
      setSuccessMessage(`Booking for "${service.title}" on ${new Date(bookingDate).toLocaleDateString()} is successful! Status: Pending Confirmation.`);
      setTimeout(() => navigate('/dashboard'), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create booking. Please try again.");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <LoadingSpinner message="Loading service details..." />;
  // Error set by useEffect will be caught here if service is null due to fetch error
  if (error && !service) return <div className="text-center text-red-500 text-xl py-10">{error}</div>;
  if (!service) return <div className="text-center text-xl py-10">Service details unavailable.</div>;


  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-xl">
      <h1 className="text-3xl font-bold text-primary-dark mb-2">Book Service: {service.title}</h1>
      <p className="text-neutral-DEFAULT mb-1">Category: {service.category}</p>
      <p className="text-xl font-semibold text-accent mb-6">
        Price: ${service.price.toFixed(2)} ({service.priceType})
      </p>

      {error && <p className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{error}</p>}
      {successMessage && <p className="bg-green-100 text-green-700 p-3 rounded mb-4 text-sm">{successMessage}</p>}
      
      {!successMessage && (
        <form onSubmit={handleSubmitBooking} className="space-y-6">
          {/* Booking Details Section */}
          <section>
            <h2 className="text-xl font-semibold text-neutral-dark mb-3">Booking Details</h2>
            <div>
              <label htmlFor="bookingDate" className="block text-sm font-medium text-neutral-DEFAULT">Preferred Date</label>
              <input 
                type="date" 
                id="bookingDate" 
                value={bookingDate} 
                onChange={(e) => setBookingDate(e.target.value)} 
                required 
                className={inputBaseClasses}
                min={new Date().toISOString().split('T')[0]} // Prevent past dates
              />
            </div>
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-neutral-DEFAULT mt-4">Additional Notes (Optional)</label>
              <textarea 
                id="notes" 
                value={notes} 
                onChange={(e) => setNotes(e.target.value)} 
                rows={3} 
                className={inputBaseClasses}
                placeholder="Any specific instructions or preferences?"
              />
            </div>
          </section>

          {/* Payment Section (Mock) */}
          <section>
            <h2 className="text-xl font-semibold text-neutral-dark mb-3">Payment Information (Mock)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cardHolderName" className="block text-sm font-medium text-neutral-DEFAULT">Cardholder Name</label>
                <input type="text" name="cardHolderName" id="cardHolderName" value={paymentDetails.cardHolderName} onChange={handlePaymentInputChange} required className={inputBaseClasses} />
              </div>
              <div>
                <label htmlFor="cardNumber" className="block text-sm font-medium text-neutral-DEFAULT">Card Number</label>
                <input type="text" name="cardNumber" id="cardNumber" value={paymentDetails.cardNumber} onChange={handlePaymentInputChange} placeholder="xxxx xxxx xxxx xxxx" required className={inputBaseClasses} />
              </div>
              <div>
                <label htmlFor="expiryDate" className="block text-sm font-medium text-neutral-DEFAULT">Expiry Date</label>
                <input type="text" name="expiryDate" id="expiryDate" value={paymentDetails.expiryDate} onChange={handlePaymentInputChange} placeholder="MM/YY" required className={inputBaseClasses} />
              </div>
              <div>
                <label htmlFor="cvv" className="block text-sm font-medium text-neutral-DEFAULT">CVV</label>
                <input type="text" name="cvv" id="cvv" value={paymentDetails.cvv} onChange={handlePaymentInputChange} placeholder="123" required className={inputBaseClasses} />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">This is a mock payment form. No real transaction will occur.</p>
          </section>
          
          <button 
            type="submit" 
            disabled={isSubmitting || isLoading} 
            className="w-full bg-secondary-DEFAULT hover:bg-secondary-dark text-white font-semibold py-3 px-4 rounded-md shadow-sm transition-colors duration-150 disabled:opacity-50 flex items-center justify-center"
          >
            {isSubmitting ? <LoadingSpinner size="sm" /> : 'Confirm Booking & Pay'}
          </button>
        </form>
      )}
    </div>
  );
};

export default BookingPage;