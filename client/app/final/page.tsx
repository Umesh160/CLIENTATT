'use client';
import { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import {
  Search,
  Filter,
  User,
  Building,
  Mail,
  Phone,
  Calendar,
  FileText,
  DollarSign,
  CheckCircle,
  AlertCircle,
  X,
  Eye,
  Download,
  Users,
  TrendingUp,
  Layers,
  ChevronRight,
  Briefcase,
  Globe,
  Smartphone,
  Paintbrush,
  BarChart,
  MessageSquare
} from 'lucide-react';

interface Client {
  _id: string;
  date: string;
  clientName: string;
  clientEmail: string;
  companyName: string;
  companyRegister: string;
  clientPhone: string;
  category: string;
  subCategory?: string;
  clientStatus: string;
  Reruirements: string;
  requirements?: { date: string; description: string }[];
  projectPayment?: string;
  initialPayment?: string;
  initialPaymentDate?: string;
  midPayment?: string;
  midPaymentDate?: string;
  finalPayment?: string;
  finalPaymentDate?: string;
  duePayment?: string;
  projectTimeline?: string;
  assignedEmployee?: string;
  followups?: { date: string; notes: string }[];
  files?: { type: string; path: string }[];
}

const Page = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [viewClient, setViewClient] = useState<Client | null>(null);
  const [editPayment, setEditPayment] = useState<{ id: string; projectPayment: string; initialPayment: string; midPayment: string; finalPayment: string; duePayment: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [paymentFilter, setPaymentFilter] = useState<string>('All');

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clients`);
      if (response.ok) {
        const data = await response.json();
        const finalClients = data.filter((client: Client) => client.clientStatus === 'Final Client');
        setClients(finalClients);
      } else {
        toast.error('Failed to load clients');
      }
    } catch (error) {
      toast.error('Error connecting to server');
    }
  };

  const handleUpdatePayment = async () => {
    if (!editPayment) return;
    try {
      const formData = new FormData();
      const client = clients.find(c => c._id === editPayment.id);
      const today = new Date().toISOString();
      
      const updatedData = {
        ...client,
        ...editPayment
      };
      
      // Set midPaymentDate only if midPayment has value and date doesn't exist
      if (editPayment.midPayment && parseFloat(editPayment.midPayment) > 0 && !client?.midPaymentDate) {
        updatedData.midPaymentDate = today;
      }
      
      // Set finalPaymentDate only if finalPayment has value and date doesn't exist
      if (editPayment.finalPayment && parseFloat(editPayment.finalPayment) > 0 && !client?.finalPaymentDate) {
        updatedData.finalPaymentDate = today;
      }
      
      formData.append('data', JSON.stringify(updatedData));
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clients/${editPayment.id}`, {
        method: 'PUT',
        body: formData
      });
      if (response.ok) {
        toast.success('Payment updated successfully');
        setEditPayment(null);
        fetchClients();
      } else {
        toast.error('Failed to update payment');
      }
    } catch (error) {
      toast.error('Error updating payment');
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Web Development': return <Globe className="w-4 h-4" />;
      case 'App Development': return <Smartphone className="w-4 h-4" />;
      case 'UI/UX Design': return <Paintbrush className="w-4 h-4" />;
      case 'Digital Marketing': return <BarChart className="w-4 h-4" />;
      case 'Consulting': return <MessageSquare className="w-4 h-4" />;
      default: return <Briefcase className="w-4 h-4" />;
    }
  };

  const filteredClients = clients
    .filter(c => categoryFilter === 'All' || c.category === categoryFilter)
    .filter(c => {
      if (paymentFilter === 'All') return true;
      if (paymentFilter === 'Completed') return parseFloat(c.duePayment || '0') === 0;
      if (paymentFilter === 'Pending') return parseFloat(c.duePayment || '0') > 0;
      return true;
    })
    .filter(c => 
      searchQuery === '' ||
      c.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.clientEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.clientPhone.includes(searchQuery)
    );

  const groupedClients = filteredClients.reduce((acc, client) => {
    const date = new Date(client.date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    if (!acc[date]) acc[date] = [];
    acc[date].push(client);
    return acc;
  }, {} as Record<string, Client[]>);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 pt-28 md:pt-24">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Clients</h1>
              <p className="text-gray-600">Successfully converted and completed clients</p>
            </div>
            <div className="bg-white px-6 py-4 rounded-lg border border-gray-200 shadow-sm">
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Users className="w-5 h-5 text-gray-600" />
                    <div className="text-2xl font-bold text-gray-900">{clients.length}</div>
                  </div>
                  <div className="text-sm text-gray-600">Total Clients</div>
                </div>
                <div className="h-8 w-px bg-gray-200"></div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xl font-bold text-gray-600">रु</span>
                    <div className="text-2xl font-bold text-gray-900">
                      {clients.reduce((acc, client) => acc + (parseFloat(client.initialPayment || '0') + parseFloat(client.midPayment || '0') + parseFloat(client.finalPayment || '0')), 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">Total Revenue</div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-50 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <div className="text-sm text-gray-600">Completed Projects</div>
                  <div className="text-xl font-bold text-gray-900">{clients.length}</div>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <div className="text-sm text-gray-600">Pending Payments</div>
                  <div className="text-xl font-bold text-gray-900">
                    {clients.filter(c => parseFloat(c.duePayment || '0') > 0).length}
                  </div>
                </div>
              </div>
            </div>
            {/* <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-50 rounded-lg">
                  <Layers className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <div className="text-sm text-gray-600">Total Categories</div>
                  <div className="text-xl font-bold text-gray-900">
                    {new Set(clients.map(c => c.category)).size}
                  </div>
                </div>
              </div>
            </div> */}
          </div>

          {/* Search and Filters */}
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm mb-6">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by name, company, email, or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white w-full md:w-48"
                >
                  <option value="All">All Categories</option>
                  <option value="Web Development">Web Development</option>
                  <option value="App Development">App Development</option>
                  <option value="UI/UX Design">UI/UX Design</option>
                  <option value="Digital Marketing">Digital Marketing</option>
                  <option value="Consulting">Consulting</option>
                </select>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 font-bold">रु</span>
                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white w-full md:w-48"
                >
                  <option value="All">All Payments</option>
                  <option value="Completed">Completed</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Edit Modal */}
        {editPayment && (
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditPayment(null);
            }}
          >
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">Update Payment</h2>
                <button 
                  onClick={() => setEditPayment(null)} 
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Project Payment</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 font-bold">रु</span>
                      <input 
                        type="text" 
                        value={editPayment.projectPayment} 
                        readOnly
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg bg-gray-50 cursor-not-allowed"
                        placeholder="0"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Initial Payment</label>
                    <div className="relative">
                      <CheckCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input 
                        type="text" 
                        value={editPayment.initialPayment} 
                        readOnly
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg bg-gray-50 cursor-not-allowed"
                        placeholder="0"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Mid Payment</label>
                      <div className="relative">
                        <CheckCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input 
                          type="text" 
                          value={editPayment.midPayment} 
                          onChange={(e) => {
                            const client = clients.find(c => c._id === editPayment.id);
                            if (client?.midPaymentDate) return;
                            const mid = e.target.value;
                            const initial = editPayment.initialPayment || '0';
                            const final = editPayment.finalPayment || '0';
                            const project = editPayment.projectPayment || '0';
                            const due = (parseFloat(project) - (parseFloat(initial) + parseFloat(mid || '0') + parseFloat(final))).toString();
                            setEditPayment({...editPayment, midPayment: mid, duePayment: due});
                          }} 
                          readOnly={!!clients.find(c => c._id === editPayment.id)?.midPaymentDate}
                          className={`w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                            clients.find(c => c._id === editPayment.id)?.midPaymentDate ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                          }`}
                          placeholder="0"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Final Payment</label>
                      <div className="relative">
                        <CheckCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input 
                          type="text" 
                          value={editPayment.finalPayment} 
                          onChange={(e) => {
                            const client = clients.find(c => c._id === editPayment.id);
                            if (client?.finalPaymentDate) return;
                            const final = e.target.value;
                            const initial = editPayment.initialPayment || '0';
                            const mid = editPayment.midPayment || '0';
                            const project = editPayment.projectPayment || '0';
                            const due = (parseFloat(project) - (parseFloat(initial) + parseFloat(mid) + parseFloat(final || '0'))).toString();
                            setEditPayment({...editPayment, finalPayment: final, duePayment: due});
                          }} 
                          readOnly={!!clients.find(c => c._id === editPayment.id)?.finalPaymentDate}
                          className={`w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                            clients.find(c => c._id === editPayment.id)?.finalPaymentDate ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                          }`}
                          placeholder="0"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Due Payment</label>
                    <div className="relative">
                      <AlertCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input 
                        type="text" 
                        value={editPayment.duePayment} 
                        readOnly
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg bg-gray-50 cursor-not-allowed"
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-t border-gray-200 p-6">
                <div className="flex gap-3">
                  <button 
                    onClick={handleUpdatePayment} 
                    className="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Update
                  </button>
                  <button 
                    onClick={() => setEditPayment(null)} 
                    className="px-4 py-2.5 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Client Details Modal */}
        {viewClient && (
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setViewClient(null);
            }}
          >
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
              {/* Modal Header */}
              <div className="border-b border-gray-200 px-6 py-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Client Details</h2>
                  <p className="text-gray-600 mt-1">{viewClient.companyName}</p>
                </div>
              </div>
              
              {/* Modal Content */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-6">
                  {/* Client Overview */}
                  <div className="bg-gray-50 rounded-lg p-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">{viewClient.clientName}</h3>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                              {getCategoryIcon(viewClient.category)}
                              {viewClient.category}
                            </span>
                            {viewClient.subCategory && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                                {viewClient.subCategory}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-gray-600">Added on:</span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-800 rounded-lg text-sm font-medium">
                          <Calendar className="w-4 h-4" />
                          {new Date(viewClient.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <Mail className="w-5 h-5 text-gray-600" />
                        <h4 className="font-medium text-gray-900">Email</h4>
                      </div>
                      <p className="text-gray-700">{viewClient.clientEmail}</p>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <Phone className="w-5 h-5 text-gray-600" />
                        <h4 className="font-medium text-gray-900">Phone</h4>
                      </div>
                      <p className="text-gray-700">{viewClient.clientPhone}</p>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <Building className="w-5 h-5 text-gray-600" />
                        <h4 className="font-medium text-gray-900">Company</h4>
                      </div>
                      <p className="text-gray-700">{viewClient.companyName}</p>
                    </div>
                  </div>

                  {/* Financial Information */}
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <div className="border-b border-gray-200 px-5 py-4">
                      <h3 className="text-lg font-bold text-gray-900">Financial Details</h3>
                    </div>
                    <div className="p-5">
                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-base font-bold text-gray-600">रु</span>
                            <span className="text-sm text-gray-600">Project Payment</span>
                          </div>
                          <p className="text-xl font-bold text-gray-900">Rs. {viewClient.projectPayment || '0'}</p>
                        </div>
                        <div className="bg-green-50 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle className="w-4 h-4 text-orange-400" />
                            <span className="text-sm text-gray-600">Initial Payment</span>
                          </div>
                          <p className="text-xl font-bold text-orange-600">Rs. {viewClient.initialPayment || '0'}</p>
                          {viewClient.initialPaymentDate && (
                            <p className="text-sm font-semibold text-orange-400 mt-2">{new Date(viewClient.initialPaymentDate).toLocaleDateString()}</p>
                          )}
                        </div>
                        <div className="bg-blue-50 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle className="w-4 h-4 text-blue-600" />
                            <span className="text-sm text-gray-600">Mid Payment</span>
                          </div>
                          <p className="text-xl font-bold text-blue-700">Rs. {viewClient.midPayment || '0'}</p>
                          {viewClient.midPaymentDate && (
                            <p className="text-sm font-semibold text-blue-600 mt-2">{new Date(viewClient.midPaymentDate).toLocaleDateString()}</p>
                          )}
                        </div>
                        <div className="bg-purple-50 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span className="text-sm text-gray-600">Final Payment</span>
                          </div>
                          <p className="text-xl font-bold text-green-700">Rs. {viewClient.finalPayment || '0'}</p>
                          {viewClient.finalPaymentDate && (
                            <p className="text-sm font-semibold text-green-600 mt-2">{new Date(viewClient.finalPaymentDate).toLocaleDateString()}</p>
                          )}
                        </div>
                        <div className={`rounded-lg p-4 ${parseFloat(viewClient.duePayment || '0') > 0 ? 'bg-red-50' : 'bg-gray-50'}`}>
                          <div className="flex items-center gap-2 mb-2">
                            <AlertCircle className={`w-4 h-4 ${parseFloat(viewClient.duePayment || '0') > 0 ? 'text-red-600' : 'text-gray-600'}`} />
                            <span className="text-sm text-gray-600">Due Payment</span>
                          </div>
                          <p className={`text-xl font-bold ${parseFloat(viewClient.duePayment || '0') > 0 ? 'text-red-700' : 'text-gray-900'}`}>
                            Rs. {viewClient.duePayment || '0'}
                          </p>
                        </div>
                      </div>
                      {parseFloat(viewClient.duePayment || '0') > 0 && (
                        <button 
                          onClick={() => {
                            setViewClient(null);
                            setEditPayment({ 
                              id: viewClient._id, 
                              projectPayment: viewClient.projectPayment || '0', 
                              initialPayment: viewClient.initialPayment || '0',
                              midPayment: viewClient.midPayment || '0',
                              finalPayment: viewClient.finalPayment || '0',
                              duePayment: viewClient.duePayment || '0'
                            });
                          }}
                          className="mt-4 w-full bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2"
                        >
                          <span className="font-bold">रु</span>
                          Update Payment
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Project Timeline */}
                  {viewClient.projectTimeline && (
                    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                      <div className="border-b border-gray-200 px-5 py-4">
                        <h3 className="text-lg font-bold text-gray-900">Project Development Timeline</h3>
                      </div>
                      <div className="p-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-blue-50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <Calendar className="w-5 h-5 text-blue-600" />
                              <span className="text-sm text-gray-600">Start Date</span>
                            </div>
                            <p className="text-xl font-bold text-blue-700">{new Date().toLocaleDateString()}</p>
                          </div>
                          <div className="bg-green-50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <Calendar className="w-5 h-5 text-green-600" />
                              <span className="text-sm text-gray-600">Expected Completion</span>
                            </div>
                            <p className="text-xl font-bold text-green-700">
                              {new Date(Date.now() + parseInt(viewClient.projectTimeline) * 24 * 60 * 60 * 1000).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="mt-4 bg-gray-50 rounded-lg p-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Duration</span>
                            <span className="text-lg font-bold text-gray-900">{viewClient.projectTimeline} Days</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Project Requirements */}
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <div className="border-b border-gray-200 px-5 py-4">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-700" />
                        <h3 className="text-lg font-bold text-gray-900">Project Requirements</h3>
                      </div>
                    </div>
                    <div className="p-5">
                      <p className="text-gray-700 leading-relaxed whitespace-pre-line">{viewClient.Reruirements}</p>
                    </div>
                  </div>

                  {/* Additional Requirements */}
                  {viewClient.requirements && viewClient.requirements.length > 0 && (
                    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                      <div className="border-b border-gray-200 px-5 py-4">
                        <h3 className="text-lg font-bold text-gray-900">Additional Requirements</h3>
                      </div>
                      <div className="p-5">
                        <div className="space-y-4">
                          {viewClient.requirements
                            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                            .map((req, idx) => (
                            <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                              <div className="flex items-center justify-between mb-2">
                                <span className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 text-gray-800 rounded-lg text-sm font-medium">
                                  <Calendar className="w-4 h-4" />
                                  {new Date(req.date).toLocaleDateString()}
                                </span>
                                <span className="text-sm text-gray-600">Requirement #{idx + 1}</span>
                              </div>
                              <p className="text-gray-700 leading-relaxed">{req.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Files */}
                  {viewClient.files && viewClient.files.length > 0 && (
                    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                      <div className="border-b border-gray-200 px-5 py-4">
                        <h3 className="text-lg font-bold text-gray-900">Attachments</h3>
                      </div>
                      <div className="p-5">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {viewClient.files.map((file, idx) => (
                            <a 
                              key={idx} 
                              href={`${process.env.NEXT_PUBLIC_API_URL}/${file.path}`} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex flex-col items-center justify-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                              <FileText className="w-8 h-8 text-gray-600 mb-2" />
                              <div className="font-medium text-gray-900 text-center">{file.type}</div>
                              <div className="text-xs text-gray-500 truncate max-w-full mt-1">{file.path.split('/').pop()}</div>
                              <Download className="w-4 h-4 text-gray-400 mt-2" />
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Clients List */}
        {Object.entries(groupedClients).map(([date, dateClients]) => (
          <div key={date} className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-1 h-8 bg-blue-600 rounded-full"></div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{date}</h2>
                <p className="text-gray-600">{dateClients.length} client{dateClients.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dateClients.map((client) => {
                const isPaid = parseFloat(client.duePayment || '0') === 0;
                const isExpiringSoon = client.projectTimeline ? (() => {
                  const completionDate = new Date(new Date(client.date).getTime() + parseInt(client.projectTimeline) * 24 * 60 * 60 * 1000);
                  const daysUntilCompletion = Math.ceil((completionDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                  return daysUntilCompletion <= 5 && daysUntilCompletion >= 0;
                })() : false;
                
                const cardColor = isPaid 
                  ? 'bg-green-100 border-green-300' 
                  : isExpiringSoon 
                    ? 'bg-red-100 border-red-300' 
                    : 'bg-white border-gray-200';
                
                return (
                <div 
                  key={client._id} 
                  className={`${cardColor} border-2 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group`}
                  onClick={() => setViewClient(client)}
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                            <User className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-gray-900 truncate transition-colors">
                              {client.clientName}
                            </h3>
                            <div className="flex items-center gap-2 mt-1">
                              <Building className="w-4 h-4 text-gray-400" />
                              <p className="text-sm text-gray-600 truncate">{client.companyName}</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 mt-3">
                          <div className="flex items-center gap-1.5">
                            {getCategoryIcon(client.category)}
                            <span className="text-xs text-gray-600">{client.category}</span>
                          </div>
                          {client.subCategory && (
                            <div className="flex items-center gap-1.5">
                              <ChevronRight className="w-3 h-3 text-gray-400" />
                              <span className="text-xs text-gray-600">{client.subCategory}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-2">
                          {parseFloat(client.duePayment || '0') > 0 ? (
                            <button 
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                setEditPayment({ 
                                  id: client._id, 
                                  projectPayment: client.projectPayment || '0', 
                                  initialPayment: client.initialPayment || '0',
                                  midPayment: client.midPayment || '0',
                                  finalPayment: client.finalPayment || '0',
                                  duePayment: client.duePayment || '0'
                                }); 
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-800 rounded-lg text-sm font-medium hover:bg-amber-200 transition-colors"
                            >
                              <AlertCircle className="w-4 h-4" />
                              Rs. {client.duePayment}
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-gray-800 rounded-lg text-sm font-medium">
                              <CheckCircle className="w-4 h-4" />
                              Paid
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );})}
            </div>
          </div>
        ))}
      </div>
      <Toaster 
        position="top-right"
        toastOptions={{
          className: 'rounded-lg shadow-lg',
          style: {
            background: 'white',
            color: '#333',
            border: '1px solid #e5e7eb',
          },
        }}
      />
    </div>
  );
};

export default Page;