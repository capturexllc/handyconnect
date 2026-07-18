import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Service, ServiceCategory, UserRole } from '../types';
import { addService } from '../services/apiService'; // Updated import
import { useAuth } from '../contexts/AuthContext';
import { SERVICE_CATEGORIES } from '../constants';
import { generateServiceDescription } from '../services/geminiService';
import LoadingSpinner from '../components/LoadingSpinner';

const PostServicePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ServiceCategory>(SERVICE_CATEGORIES[0]);
  const [price, setPrice] = useState('');
  const [priceType, setPriceType] = useState<'fixed' | 'hourly' | 'per_project'>('fixed');
  const [imageUrl, setImageUrl] = useState('');
  const [aiKeywords, setAiKeywords] = useState('');
  
  const [isLoading, setIsLoading] = useState(false); // General loading for submit
  const [isAiLoading, setIsAiLoading] = useState(false); // Specific loading for AI
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (!user || user.role !== UserRole.HANDYMAN) {
    navigate('/'); 
    return null;
  }

  const handleGenerateDescription = async () => {
    if (!aiKeywords.trim()) {
      setError("Please enter some keywords for AI generation.");
      return;
    }
    setError('');
    setSuccessMessage('');
    setIsAiLoading(true);
    try {
      const generatedDesc = await generateServiceDescription(aiKeywords, category);
      setDescription(generatedDesc);
    } catch (err) {
      console.error("AI Description Error:", err);
      setError(err instanceof Error ? err.message : "Failed to generate description. Check your Gemini API setup.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!title || !description || !category || !price) {
      setError("All fields except Image URL are required.");
      return;
    }
    if (parseFloat(price) <= 0) {
      setError("Price must be a positive number.");
      return;
    }

    setIsLoading(true);
    
    const serviceData = {
      handymanId: user.id, // Backend will likely get this from authenticated user token
      title,
      description,
      category,
      price: parseFloat(price),
      priceType,
      imageUrl: imageUrl || undefined,
    };

    try {
      await addService(serviceData); 
      setSuccessMessage("Service posted successfully!");
      // Reset form
      setTitle('');
      setDescription('');
      setCategory(SERVICE_CATEGORIES[0]);
      setPrice('');
      setPriceType('fixed');
      setImageUrl('');
      setAiKeywords('');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to post service. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-xl">
      <h1 className="text-3xl font-bold text-primary-dark mb-8 text-center">Post a New Service</h1>
      
      {error && <p className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{error}</p>}
      {successMessage && <p className="bg-green-100 text-green-700 p-3 rounded mb-4 text-sm">{successMessage}</p>}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-neutral-DEFAULT">Service Title</label>
          <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT" />
        </div>

        <div>
          <label htmlFor="aiKeywords" className="block text-sm font-medium text-neutral-DEFAULT">Keywords for AI Description</label>
          <div className="flex space-x-2 mt-1">
            <input type="text" id="aiKeywords" placeholder="e.g., 'leaky faucet fix', 'quick plumbing'" value={aiKeywords} onChange={(e) => setAiKeywords(e.target.value)} className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT" />
            <button type="button" onClick={handleGenerateDescription} disabled={isAiLoading || isLoading} className="px-4 py-2 bg-accent hover:bg-emerald-600 text-white font-semibold rounded-md shadow-sm disabled:opacity-50 flex items-center justify-center min-w-[120px]">
              {isAiLoading ? <LoadingSpinner size="sm" /> : <><i className="fas fa-magic mr-2"></i>Generate</>}
            </button>
          </div>
           <p className="text-xs text-gray-500 mt-1">Enter keywords and click "Generate" to create a description with AI.</p>
        </div>
        
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-neutral-DEFAULT">Description</label>
          <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT"></textarea>
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-neutral-DEFAULT">Category</label>
          <select id="category" value={category} onChange={(e) => setCategory(e.target.value as ServiceCategory)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT">
            {SERVICE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="price" className="block text-sm font-medium text-neutral-DEFAULT">Price ($)</label>
                <input type="number" id="price" value={price} onChange={(e) => setPrice(e.target.value)} required min="0.01" step="0.01" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT" />
            </div>
            <div>
                <label htmlFor="priceType" className="block text-sm font-medium text-neutral-DEFAULT">Price Type</label>
                <select id="priceType" value={priceType} onChange={(e) => setPriceType(e.target.value as 'fixed' | 'hourly' | 'per_project')} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT">
                    <option value="fixed">Fixed</option>
                    <option value="hourly">Hourly</option>
                    <option value="per_project">Per Project</option>
                </select>
            </div>
        </div>

        <div>
          <label htmlFor="imageUrl" className="block text-sm font-medium text-neutral-DEFAULT">Image URL (Optional)</label>
          <input type="url" id="imageUrl" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://example.com/image.jpg" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-DEFAULT focus:border-primary-DEFAULT" />
        </div>
        
        <button type="submit" disabled={isLoading || isAiLoading} className="w-full bg-primary-DEFAULT hover:bg-primary-dark text-white font-semibold py-3 px-4 rounded-md shadow-sm transition-colors duration-150 disabled:opacity-50 flex items-center justify-center">
          {isLoading ? <LoadingSpinner size="sm" /> : 'Post Service'}
        </button>
      </form>
    </div>
  );
};

export default PostServicePage;