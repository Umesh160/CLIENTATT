'use client';
import {ChevronDown} from 'lucide-react';
import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';

export default function Home() {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    clientName: '',
    clientEmail: '',
    companyName: '',
    companyRegister: 'No',
    clientPhone: '',
    category: '',
    subCategory: '',
    clientStatus: '',
    Reruirements: '',
    clientBudget: '',
    officeBudget: ''
  });
  const [files, setFiles] = useState<{ proposal?: File; quotation?: File; contract?: File }>({});

  const subCategories: Record<string, string[]> = {
    'Web Development': ['Business Website', 'E-commerce Website', 'Portfolio Website', 'Blog / News Website', 'Landing Page', 'Educational Website', 'NGO / Non-profit Website', 'Corporate Website'],
    'App Development': ['Business App', 'E-commerce App', 'Educational App', 'Booking / Appointment App', 'Portfolio App', 'Delivery App', 'Finance / Payment App', 'Social Networking App'],
    'UI/UX Design': ['Website UI Design', 'Mobile App UI Design', 'Dashboard UI Design', 'E-commerce UI Design', 'Portfolio UI Design', 'Landing Page UI Design', 'Product Design', 'Redesign / Revamp Design'],
    'Digital Marketing': ['Business Promotion', 'E-commerce Marketing', 'Brand Awareness', 'Product Marketing', 'Local Business Marketing', 'Startup Marketing', 'Personal Branding', 'Event Promotion'],
    'Consulting': ['Business Consulting', 'Startup Consulting', 'IT Consulting', 'Digital Strategy Consulting', 'E-commerce Consulting', 'Product Consulting', 'Marketing Consulting', 'Process Improvement Consulting']
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Email validation
    if (!formData.clientEmail) {
      toast.error('Email is required');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.clientEmail)) {
      toast.error('Please enter a valid email address');
      return;
    }
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('data', JSON.stringify(formData));
      
      if (files.proposal) formDataToSend.append('proposal', files.proposal);
      if (files.quotation) formDataToSend.append('quotation', files.quotation);
      if (files.contract) formDataToSend.append('contract', files.contract);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clients`, {
        method: 'POST',
        body: formDataToSend
      });
      if (response.ok) {
        toast.success('Client details added successfully!');
        setFormData({
          date: new Date().toISOString().split('T')[0], clientName: '', clientEmail: '', companyName: '',
          companyRegister: 'No', clientPhone: '', category: '', subCategory: '',
          clientStatus: '', Reruirements: '', clientBudget: '', officeBudget: ''
        });
        setFiles({});
        (e.target as HTMLFormElement).reset();
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Failed to add client details');
      }
    } catch (error) {
      toast.error('Error connecting to server');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-24 bg-blue-50">
      <div className="w-full max-w-3xl bg-white rounded-xl shadow-lg p-8">
        
        <h2 className="text-2xl font-semibold text-blue-700 mb-6 text-center">
          Fill Client Details
        </h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
              max={new Date().toISOString().split('T')[0]}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Client Name
            </label>
            <input
              type="text"
              placeholder="Enter client name"
              value={formData.clientName}
              onChange={(e) => setFormData({...formData, clientName: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              placeholder="Enter client email"
              value={formData.clientEmail}
              onChange={(e) => setFormData({...formData, clientEmail: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company Name
            </label>
            <input
              type="text"
              placeholder="Enter company name"
              value={formData.companyName}
              onChange={(e) => setFormData({...formData, companyName: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              type="text"
              placeholder="Enter phone number"
              value={formData.clientPhone}
              onChange={(e) => setFormData({...formData, clientPhone: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Is the Company Registered?
            </label>
            <div className="flex gap-6 mt-4">
              <label className="flex items-center gap-2">
                <input 
                  type="radio" 
                  name="registered" 
                  value="Yes" 
                  checked={formData.companyRegister === 'Yes'}
                  onChange={(e) => setFormData({...formData, companyRegister: e.target.value})}
                  className="h-4 w-4 text-blue-600"
                />
                Yes
              </label>
              <label className="flex items-center gap-2">
                <input 
                  type="radio" 
                  name="registered" 
                  value="No" 
                  checked={formData.companyRegister === 'No'}
                  onChange={(e) => setFormData({...formData, companyRegister: e.target.value})}
                  className="h-4 w-4 text-blue-600"
                />
                No
              </label>
            </div>
          </div>

          <div className='relative'>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Services
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({...formData, category: e.target.value, subCategory: ''})}
              className="w-full border appearance-none border-gray-300 rounded-lg px-4 py-2 pr-10 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Select service</option>
              <option value="Web Development">Web Development</option>
              <option value="App Development">App Development</option>
              <option value="UI/UX Design">UI/UX Design</option>
              <option value="Digital Marketing">Digital Marketing</option>
              <option value="Consulting">Consulting</option>
            </select>
              {/* Custom Arrow */}
    <span className="pointer-events-none absolute right-3 top-2/3 -translate-y-1/2 text-gray-500">
      <ChevronDown size={18} />
    </span>
          </div>

          {formData.category && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sub Category
              </label>
              <input
                list="subCategoryOptions"
                value={formData.subCategory}
                onChange={(e) => setFormData({...formData, subCategory: e.target.value})}
                placeholder="Select or type sub category"
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <datalist id="subCategoryOptions">
                {subCategories[formData.category]?.map((sub) => (
                  <option key={sub} value={sub} />
                ))}
              </datalist>
            </div>
          )}



          <div className='relative'>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Client Status
            </label>
            <select
              value={formData.clientStatus}
              onChange={(e) =>
                setFormData({ ...formData, clientStatus: e.target.value })
              }
              className="w-full appearance-none border border-gray-300 rounded-lg px-4 py-2 pr-10 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">Select status</option>
              <option value="FollowUp Client">FollowUp Client</option>
              <option value="Final Client">Final Client</option>
              <option value="Rejected">Rejected</option>
            </select>
            <span className="pointer-events-none absolute right-3 top-2/3 -translate-y-1/2 text-gray-500">
              <ChevronDown size={18} />
            </span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Client Budget (Rs.)
            </label>
            <input
              type="text"
              placeholder="Enter client budget"
              value={formData.clientBudget}
              onChange={(e) => setFormData({...formData, clientBudget: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Office Purposed Budget (Rs.)
            </label>
            <input
              type="text"
              placeholder="Enter office purposed budget"
              value={formData.officeBudget}
              onChange={(e) => setFormData({...formData, officeBudget: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Requirements Description
            </label>
            <textarea
              rows={10}
              placeholder="Write client requirements..."
              value={formData.Reruirements}
              onChange={(e) => setFormData({...formData, Reruirements: e.target.value})}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Files (Optional)
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm mb-1">Proposal</label>
                <input
                  type="file"
                  onChange={(e) => setFiles({...files, proposal: e.target.files?.[0]})}
                  className="w-full text-xs text-gray-600"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">Quotation</label>
                <input
                  type="file"
                  onChange={(e) => setFiles({...files, quotation: e.target.files?.[0]})}
                  className="w-full text-xs text-gray-600"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">Contract</label>
                <input
                  type="file"
                  onChange={(e) => setFiles({...files, contract: e.target.files?.[0]})}
                  className="w-full text-xs text-gray-600"
                />
              </div>
            </div>
          </div>

          <div className="md:col-span-2 text-center">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition duration-300"
            >
              Submit Client Details
            </button>
          </div>

        </form>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}