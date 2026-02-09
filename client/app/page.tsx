'use client';
import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';

interface Client {
  clientStatus: string;
}

const page = () => {
  const [stats, setStats] = useState({
    followUp: 0,
    negotiation: 0,
    final: 0,
    rejected: 0
  });

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clients`);
      if (response.ok) {
        const data = await response.json();
        
        setStats({
          followUp: data.filter((c: Client) => c.clientStatus === 'FollowUp Client').length,
          negotiation: data.filter((c: Client) => c.clientStatus === 'Negotiation').length,
          final: data.filter((c: Client) => c.clientStatus === 'Final Client').length,
          rejected: data.filter((c: Client) => c.clientStatus === 'Rejected').length
        });
      } else {
        toast.error('Failed to load clients');
      }
    } catch (error) {
      toast.error('Error connecting to server');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-6 pt-28 md:pt-24">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Client Dashboard</h1>
          <p className="text-gray-600">Overview of all client statuses</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-6 rounded-2xl shadow-lg border border-yellow-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-full bg-yellow-200/60">
                <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
              </div>
              <span className="text-sm font-medium text-yellow-800 bg-yellow-200/50 px-3 py-1 rounded-full">FollowUp</span>
            </div>
            <h3 className="text-lg font-semibold text-yellow-900 mb-2">FollowUp Clients</h3>
            <p className="text-4xl font-bold text-yellow-950">{stats.followUp}</p>
            <div className="mt-4 pt-4 border-t border-yellow-300/50">
              <p className="text-sm text-yellow-700">Awaiting follow-up contact</p>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl shadow-lg border border-blue-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-full bg-blue-200/60">
                <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
              </div>
              <span className="text-sm font-medium text-blue-800 bg-blue-200/50 px-3 py-1 rounded-full">Active</span>
            </div>
            <h3 className="text-lg font-semibold text-blue-900 mb-2">Negotiation</h3>
            <p className="text-4xl font-bold text-blue-950">{stats.negotiation}</p>
            <div className="mt-4 pt-4 border-t border-blue-300/50">
              <p className="text-sm text-blue-700">In negotiation phase</p>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-2xl shadow-lg border border-green-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-full bg-green-200/60">
                <div className="w-4 h-4 bg-green-500 rounded-full"></div>
              </div>
              <span className="text-sm font-medium text-green-800 bg-green-200/50 px-3 py-1 rounded-full">Finalized</span>
            </div>
            <h3 className="text-lg font-semibold text-green-900 mb-2">Final Clients</h3>
            <p className="text-4xl font-bold text-green-950">{stats.final}</p>
            <div className="mt-4 pt-4 border-t border-green-300/50">
              <p className="text-sm text-green-700">Successfully converted</p>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-2xl shadow-lg border border-red-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-full bg-red-200/60">
                <div className="w-4 h-4 bg-red-500 rounded-full"></div>
              </div>
              <span className="text-sm font-medium text-red-800 bg-red-200/50 px-3 py-1 rounded-full">Closed</span>
            </div>
            <h3 className="text-lg font-semibold text-red-900 mb-2">Rejected</h3>
            <p className="text-4xl font-bold text-red-950">{stats.rejected}</p>
            <div className="mt-4 pt-4 border-t border-red-300/50">
              <p className="text-sm text-red-700">Not proceeding further</p>
            </div>
          </div>
        </div>
        
        {/* Summary card for total clients */}
        <div className="mt-8 bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Summary</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Total Clients</div>
              <div className="text-2xl font-bold text-gray-900">
                {stats.followUp + stats.negotiation + stats.final + stats.rejected}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Active Pipeline</div>
              <div className="text-2xl font-bold text-blue-600">
                {stats.followUp + stats.negotiation}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Conversion Rate</div>
              <div className="text-2xl font-bold text-green-600">
                {stats.final + stats.negotiation + stats.followUp > 0 
                  ? `${Math.round((stats.final / (stats.final + stats.negotiation + stats.followUp)) * 100)}%`
                  : '0%'}
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Success Rate</div>
              <div className="text-2xl font-bold text-purple-600">
                {stats.final + stats.rejected > 0 
                  ? `${Math.round((stats.final / (stats.final + stats.rejected)) * 100)}%`
                  : '0%'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Toaster 
        position="top-right"
        toastOptions={{
          className: 'rounded-xl shadow-lg',
          style: {
            background: 'white',
            color: '#333',
          },
        }}
      />
    </div>
  );
};

export default page;