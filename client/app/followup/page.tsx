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
  Clock,
  TrendingUp,
  ChevronRight,
  Briefcase,
  Users,
  Bell,
  Pencil,
  Plus,
  Save,
  Trash2,
  FileUp,
  CalendarDays,
  MessageSquare,
  FolderOpen,
  List,
  Grid,
  ArrowUpDown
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
  totalPayment?: string;
  receivedPayment?: string;
  duePayment?: string;
  assignedEmployee?: string;
  followups?: { date: string; notes: string }[];
  files?: { type: string; path: string }[];
}

const Page = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [viewClient, setViewClient] = useState<Client | null>(null);
  const [editClient, setEditClient] = useState<Client | null>(null);
  const [editFiles, setEditFiles] = useState<{ proposal?: File; quotation?: File; contract?: File }>({});
  const [showAddRequirement, setShowAddRequirement] = useState(false);
  const [newRequirement, setNewRequirement] = useState({ date: '', description: '' });
  const [followupNote, setFollowupNote] = useState('');
  const [followupDateTime, setFollowupDateTime] = useState('');
  const [showTimeline, setShowTimeline] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [viewFiles, setViewFiles] = useState<{ proposal?: File; quotation?: File; contract?: File }>({});

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clients`);
      if (response.ok) {
        const data = await response.json();
        const followUpClients = data.filter((client: Client) => 
          client.clientStatus === 'FollowUp Client' || 
          client.clientStatus === 'Negotiation' || 
          client.clientStatus === 'Rejected'
        );
        setClients(followUpClients);
      } else {
        toast.error('Failed to load clients');
      }
    } catch (error) {
      toast.error('Error connecting to server');
    }
  };

  const handleUpdateClient = async () => {
    if (!editClient) return;
    try {
      const formData = new FormData();
      formData.append('data', JSON.stringify(editClient));
      
      if (editFiles.proposal) formData.append('proposal', editFiles.proposal);
      if (editFiles.quotation) formData.append('quotation', editFiles.quotation);
      if (editFiles.contract) formData.append('contract', editFiles.contract);
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clients/${editClient._id}`, {
        method: 'PUT',
        body: formData
      });
      
      if (response.ok) {
        toast.success('Client updated successfully');
        setEditClient(null);
        setEditFiles({});
        fetchClients();
      } else {
        toast.error('Failed to update client');
      }
    } catch (error) {
      toast.error('Error updating client');
    }
  };

  const handleUpdateViewClient = async () => {
    if (!viewClient) return;
    try {
      const formData = new FormData();
      formData.append('data', JSON.stringify(viewClient));
      
      if (viewFiles.proposal) formData.append('proposal', viewFiles.proposal);
      if (viewFiles.quotation) formData.append('quotation', viewFiles.quotation);
      if (viewFiles.contract) formData.append('contract', viewFiles.contract);
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clients/${viewClient._id}`, {
        method: 'PUT',
        body: formData
      });
      
      if (response.ok) {
        toast.success('Client updated successfully');
        const updated = await response.json();
        setViewClient(updated);
        setViewFiles({});
        fetchClients();
      } else {
        toast.error('Failed to update client');
      }
    } catch (error) {
      toast.error('Error updating client');
    }
  };

  const handleAddFollowup = async () => {
    if (!viewClient || !followupNote || !followupDateTime) return;
    
    try {
      const latestFollowup = viewClient.followups && viewClient.followups.length > 0 
        ? viewClient.followups[viewClient.followups.length - 1] 
        : null;
      
      const updatedFollowups = latestFollowup 
        ? [...viewClient.followups!.slice(0, -1), { date: followupDateTime, notes: followupNote }]
        : [{ date: followupDateTime, notes: followupNote }];
      
      const formData = new FormData();
      formData.append('data', JSON.stringify({ ...viewClient, followups: updatedFollowups }));
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clients/${viewClient._id}`, {
        method: 'PUT',
        body: formData
      });
      
      if (response.ok) {
        toast.success('Followup added successfully');
        setFollowupNote('');
        setFollowupDateTime('');
        const updated = await response.json();
        setViewClient(updated);
        fetchClients();
      } else {
        toast.error('Failed to add followup');
      }
    } catch (error) {
      toast.error('Error adding followup');
    }
  };

  const handleAddRequirement = (client: Client, isViewClient: boolean) => {
    if (newRequirement.date && newRequirement.description) {
      const updatedReqs = [...(client.requirements || []), newRequirement];
      if (isViewClient) {
        setViewClient({...client, requirements: updatedReqs});
      } else {
        setEditClient({...client, requirements: updatedReqs});
      }
      setNewRequirement({ date: '', description: '' });
      setShowAddRequirement(false);
    }
  };

  const handlePaymentUpdate = (client: Client, field: 'totalPayment' | 'receivedPayment', value: string, isViewClient: boolean) => {
    const total = field === 'totalPayment' ? value : client.totalPayment || '0';
    const received = field === 'receivedPayment' ? value : client.receivedPayment || '0';
    const due = (parseFloat(total || '0') - parseFloat(received || '0')).toString();
    
    const updatedClient = {
      ...client,
      [field]: value,
      duePayment: due
    };
    
    if (isViewClient) {
      setViewClient(updatedClient);
    } else {
      setEditClient(updatedClient);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'FollowUp Client': return { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-200', icon: '🔄' };
      case 'Negotiation': return { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200', icon: '🤝' };
      case 'Rejected': return { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200', icon: '❌' };
      case 'Final Client': return { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200', icon: '✅' };
      default: return { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-200', icon: '📝' };
    }
  };

  const recentFollowups = clients
    .filter(c => c.followups && c.followups.length > 0)
    .flatMap(c => c.followups!.map(f => ({ 
      ...f, 
      clientName: c.clientName, 
      clientId: c._id, 
      client: c 
    })))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

  const filteredClients = clients
    .filter(c => statusFilter === 'All' || c.clientStatus === statusFilter)
    .filter(c => categoryFilter === 'All' || c.category === categoryFilter)
    .filter(c => 
      searchQuery === '' ||
      c.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.clientEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.clientPhone.includes(searchQuery)
    );

  const stats = {
    followup: clients.filter(c => c.clientStatus === 'FollowUp Client').length,
    negotiation: clients.filter(c => c.clientStatus === 'Negotiation').length,
    rejected: clients.filter(c => c.clientStatus === 'Rejected').length,
    total: clients.length,
    withFollowups: clients.filter(c => c.followups && c.followups.length > 0).length
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 pt-28 md:pt-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">FollowUp Clients</h1>
              <p className="text-gray-600">Active pipeline and client management</p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowTimeline(!showTimeline)} 
                className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
              >
                <Clock className="w-4 h-4" />
                Timeline
              </button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by name, company, email, or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full md:w-48"
                >
                  <option value="All">All Categories</option>
                  <option value="Web Development">Web Development</option>
                  <option value="App Development">App Development</option>
                  <option value="UI/UX Design">UI/UX Design</option>
                  <option value="Digital Marketing">Digital Marketing</option>
                  <option value="Consulting">Consulting</option>
                </select>
              </div>
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            <button
              onClick={() => setStatusFilter('All')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                statusFilter === 'All' 
                  ? 'bg-gray-900 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
              }`}
            >
              <List className="w-4 h-4" />
              All ({stats.total})
            </button>
            <button
              onClick={() => setStatusFilter('FollowUp Client')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                statusFilter === 'FollowUp Client' 
                  ? 'bg-orange-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
              }`}
            >
              <Bell className="w-4 h-4" />
              FollowUp ({stats.followup})
            </button>
            <button
              onClick={() => setStatusFilter('Negotiation')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                statusFilter === 'Negotiation' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              Negotiation ({stats.negotiation})
            </button>
            <button
              onClick={() => setStatusFilter('Rejected')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                statusFilter === 'Rejected' 
                  ? 'bg-red-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
              }`}
            >
              <AlertCircle className="w-4 h-4" />
              Rejected ({stats.rejected})
            </button>
          </div>
        </div>

        {/* Timeline Modal */}
        {showTimeline && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[85vh] flex flex-col">
              <div className="flex items-center justify-between p-5 border-b border-gray-200">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-gray-700" />
                  <h2 className="text-xl font-bold text-gray-900">Recent Follow-up Timeline</h2>
                </div>
                <button 
                  onClick={() => setShowTimeline(false)} 
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="overflow-y-auto p-5">
                {recentFollowups.length > 0 ? (
                  <div className="relative">
                    <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-300"></div>
                    <div className="space-y-6 ml-12">
                      {recentFollowups.map((followup, idx) => (
                        <div 
                          key={idx} 
                          className="relative group cursor-pointer"
                          onClick={() => { setViewClient(followup.client); setShowTimeline(false); }}
                        >
                          <div className="absolute -left-12 top-2 w-6 h-6 bg-blue-600 rounded-full border-4 border-white shadow-sm"></div>
                          <div className="bg-white p-4 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors group-hover:shadow-sm">
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h3 className="font-bold text-gray-900">{followup.clientName}</h3>
                                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">Follow-up</span>
                                </div>
                                <p className="text-gray-700 text-sm">{followup.notes}</p>
                              </div>
                              <div className="md:text-right">
                                <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                  <Calendar className="w-4 h-4" />
                                  {new Date(followup.date).toLocaleDateString()}
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                  {new Date(followup.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No followup timeline yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {editClient && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between p-5 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">Update Client</h2>
                <button 
                  onClick={() => setEditClient(null)} 
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="overflow-y-auto p-5">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                    <select 
                      value={editClient.clientStatus} 
                      onChange={(e) => setEditClient({...editClient, clientStatus: e.target.value})} 
                      className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                      <option value="FollowUp Client">FollowUp Client</option>
                      <option value="Negotiation">Negotiation</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Final Client">Final Client</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Total Payment</label>
                      <input 
                        type="text" 
                        value={editClient.totalPayment || ''} 
                        onChange={(e) => handlePaymentUpdate(editClient, 'totalPayment', e.target.value, false)} 
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Received</label>
                      <input 
                        type="text" 
                        value={editClient.receivedPayment || ''} 
                        onChange={(e) => handlePaymentUpdate(editClient, 'receivedPayment', e.target.value, false)} 
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Due</label>
                      <input 
                        type="text" 
                        value={editClient.duePayment || ''} 
                        readOnly
                        className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 cursor-not-allowed"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Assigned Employee</label>
                    <input 
                      type="text" 
                      value={editClient.assignedEmployee || ''} 
                      onChange={(e) => setEditClient({...editClient, assignedEmployee: e.target.value})} 
                      className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      placeholder="Enter employee name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Requirements</label>
                    <div className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 text-gray-700">
                      {editClient.Reruirements || 'No requirements'}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">Additional Requirements</label>
                      <button
                        type="button"
                        onClick={() => setShowAddRequirement(!showAddRequirement)}
                        className="text-sm bg-blue-100 text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-200 transition-colors flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        {showAddRequirement ? 'Cancel' : 'Add'}
                      </button>
                    </div>
                    
                    {showAddRequirement && (
                      <div className="space-y-3 mb-4 p-3 border border-gray-200 rounded-lg bg-gray-50">
                        <input
                          type="date"
                          value={newRequirement.date}
                          onChange={(e) => setNewRequirement({...newRequirement, date: e.target.value})}
                          className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                        />
                        <textarea
                          value={newRequirement.description}
                          onChange={(e) => setNewRequirement({...newRequirement, description: e.target.value})}
                          className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                          placeholder="Requirement description..."
                          rows={3}
                        />
                        <button
                          type="button"
                          onClick={() => handleAddRequirement(editClient, false)}
                          className="w-full bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium flex items-center justify-center gap-2"
                        >
                          <Save className="w-4 h-4" />
                          Save Requirement
                        </button>
                      </div>
                    )}

                    {editClient.requirements && editClient.requirements.length > 0 && (
                      <div className="space-y-2 mt-3">
                        {editClient.requirements
                          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                          .map((req, idx) => (
                          <div key={idx} className="flex items-start gap-3 bg-gray-50 p-3 rounded-lg border border-gray-200">
                            <Calendar className="w-4 h-4 text-gray-500 mt-0.5" />
                            <div className="flex-1">
                              <div className="text-sm font-medium text-gray-700">
                                {new Date(req.date).toLocaleDateString()}
                              </div>
                              <div className="text-sm text-gray-600 mt-1">{req.description}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Upload Files</label>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="border border-gray-300 rounded-lg p-3">
                        <label className="block text-xs text-gray-600 mb-2">Proposal</label>
                        <input
                          type="file"
                          onChange={(e) => setEditFiles({...editFiles, proposal: e.target.files?.[0]})}
                          className="w-full text-xs"
                        />
                      </div>
                      <div className="border border-gray-300 rounded-lg p-3">
                        <label className="block text-xs text-gray-600 mb-2">Quotation</label>
                        <input
                          type="file"
                          onChange={(e) => setEditFiles({...editFiles, quotation: e.target.files?.[0]})}
                          className="w-full text-xs"
                        />
                      </div>
                      <div className="border border-gray-300 rounded-lg p-3">
                        <label className="block text-xs text-gray-600 mb-2">Contract</label>
                        <input
                          type="file"
                          onChange={(e) => setEditFiles({...editFiles, contract: e.target.files?.[0]})}
                          className="w-full text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 p-5 border-t border-gray-200">
                <button 
                  onClick={handleUpdateClient} 
                  className="flex-1 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Update
                </button>
                <button 
                  onClick={() => setEditClient(null)} 
                  className="px-4 py-2.5 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* View Modal */}
        {viewClient && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">Client Details</h2>
                  </div>
                  <button 
                    onClick={() => setViewClient(null)} 
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                {/* Client Info Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="space-y-4">
                    <div className="bg-white p-5 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-3 mb-4">
                        <User className="w-5 h-5 text-gray-700" />
                        <h3 className="text-lg font-semibold text-gray-900">Contact Information</h3>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <User className="w-5 h-5 text-gray-400 mt-0.5" />
                          <div>
                            <div className="text-sm text-gray-600">Client Name</div>
                            <div className="font-medium text-gray-900">{viewClient.clientName}</div>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                          <div>
                            <div className="text-sm text-gray-600">Email Address</div>
                            <div className="font-medium text-gray-900">{viewClient.clientEmail}</div>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                          <div>
                            <div className="text-sm text-gray-600">Phone Number</div>
                            <div className="font-medium text-gray-900">{viewClient.clientPhone}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-3 mb-4">
                        <Briefcase className="w-5 h-5 text-gray-700" />
                        <h3 className="text-lg font-semibold text-gray-900">Status & Category</h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span className={`px-3 py-1.5 text-sm font-medium rounded-lg ${getStatusColor(viewClient.clientStatus).bg} ${getStatusColor(viewClient.clientStatus).text}`}>
                          {viewClient.clientStatus}
                        </span>
                        <span className="px-3 py-1.5 bg-purple-100 text-purple-800 text-sm font-medium rounded-lg">
                          {viewClient.category}
                        </span>
                        {viewClient.subCategory && (
                          <span className="px-3 py-1.5 bg-indigo-100 text-indigo-800 text-sm font-medium rounded-lg">
                            {viewClient.subCategory}
                          </span>
                        )}
                      </div>
                    </div>

                    {viewClient.files && viewClient.files.length > 0 && (
                      <div className="bg-white p-5 rounded-lg border border-gray-200">
                        <div className="flex items-center gap-3 mb-4">
                          <FolderOpen className="w-5 h-5 text-gray-700" />
                          <h3 className="text-lg font-semibold text-gray-900">Attachments</h3>
                        </div>
                        <div className="grid grid-cols-1 gap-2">
                          {viewClient.files.map((file, idx) => (
                            <a 
                              key={idx} 
                              href={`${process.env.NEXT_PUBLIC_API_URL}/${file.path}`} 
                              target="_blank" 
                              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                <FileText className="w-5 h-5 text-gray-600" />
                                <div>
                                  <div className="font-medium text-sm text-gray-900">{file.type}</div>
                                  <div className="text-xs text-gray-500 truncate max-w-[200px]">
                                    {file.path.split('/').pop()}
                                  </div>
                                </div>
                              </div>
                              <Download className="w-4 h-4 text-gray-400" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="bg-white p-5 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-3 mb-4">
                        <Building className="w-5 h-5 text-gray-700" />
                        <h3 className="text-lg font-semibold text-gray-900">Company Information</h3>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <Building className="w-5 h-5 text-gray-400 mt-0.5" />
                          <div>
                            <div className="text-sm text-gray-600">Company Name</div>
                            <div className="font-medium text-gray-900">{viewClient.companyName}</div>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
                          <div>
                            <div className="text-sm text-gray-600">Registration Number</div>
                            <div className="font-medium text-gray-900">{viewClient.companyRegister}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {viewClient.assignedEmployee && (
                      <div className="bg-white p-5 rounded-lg border border-gray-200">
                        <div className="flex items-center gap-3 mb-4">
                          <Users className="w-5 h-5 text-gray-700" />
                          <h3 className="text-lg font-semibold text-gray-900">Assigned Employee</h3>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <Users className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="font-medium text-gray-900">{viewClient.assignedEmployee}</div>
                        </div>
                      </div>
                    )}

                    <div className="bg-white p-5 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-3 mb-4">
                        <Bell className="w-5 h-5 text-gray-700" />
                        <h3 className="text-lg font-semibold text-gray-900">Add New Followup</h3>
                      </div>
                      <div className="space-y-3">
                        <input
                          type="datetime-local"
                          value={followupDateTime}
                          onChange={(e) => setFollowupDateTime(e.target.value)}
                          className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                        />
                        <textarea
                          value={followupNote}
                          onChange={(e) => setFollowupNote(e.target.value)}
                          className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                          rows={3}
                          placeholder="Enter followup notes..."
                        />
                        <button 
                          onClick={handleAddFollowup}
                          className="w-full bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2"
                        >
                          <Plus className="w-4 h-4" />
                          Add Followup
                        </button>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-3 mb-4">
                        <Pencil className="w-5 h-5 text-gray-700" />
                        <h3 className="text-lg font-semibold text-gray-900">Update Client</h3>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                          <select 
                            value={viewClient.clientStatus} 
                            onChange={(e) => setViewClient({...viewClient, clientStatus: e.target.value})} 
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                          >
                            <option value="FollowUp Client">FollowUp Client</option>
                            <option value="Negotiation">Negotiation</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Final Client">Final Client</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-2">Total</label>
                            <input 
                              type="text" 
                              value={viewClient.totalPayment || ''} 
                              onChange={(e) => handlePaymentUpdate(viewClient, 'totalPayment', e.target.value, true)} 
                              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                              placeholder="0"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-2">Received</label>
                            <input 
                              type="text" 
                              value={viewClient.receivedPayment || ''} 
                              onChange={(e) => handlePaymentUpdate(viewClient, 'receivedPayment', e.target.value, true)} 
                              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                              placeholder="0"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-2">Due</label>
                            <input 
                              type="text" 
                              value={viewClient.duePayment || ''} 
                              readOnly
                              className="w-full p-2 border border-gray-300 rounded-lg bg-gray-50 text-sm"
                              placeholder="0"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Assigned Employee</label>
                          <input 
                            type="text" 
                            value={viewClient.assignedEmployee || ''} 
                            onChange={(e) => setViewClient({...viewClient, assignedEmployee: e.target.value})} 
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                            placeholder="Enter employee name"
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-medium text-gray-700">Additional Requirements</label>
                            <button
                              type="button"
                              onClick={() => setShowAddRequirement(!showAddRequirement)}
                              className="text-sm bg-blue-100 text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-200 transition-colors flex items-center gap-2"
                            >
                              <Plus className="w-4 h-4" />
                              {showAddRequirement ? 'Cancel' : 'Add'}
                            </button>
                          </div>
                          {showAddRequirement && (
                            <div className="space-y-3 mb-3 p-3 border border-gray-200 rounded-lg bg-gray-50">
                              <input
                                type="date"
                                value={newRequirement.date}
                                onChange={(e) => setNewRequirement({...newRequirement, date: e.target.value})}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                              />
                              <textarea
                                value={newRequirement.description}
                                onChange={(e) => setNewRequirement({...newRequirement, description: e.target.value})}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                                placeholder="Requirement description..."
                                rows={2}
                              />
                              <button
                                type="button"
                                onClick={() => handleAddRequirement(viewClient, true)}
                                className="w-full bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium flex items-center justify-center gap-2"
                              >
                                <Save className="w-4 h-4" />
                                Save Requirement
                              </button>
                            </div>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Upload Files</label>
                          <div className="grid grid-cols-3 gap-3">
                            <div className="border border-gray-300 rounded-lg p-3">
                              <label className="block text-xs text-gray-600 mb-2">Proposal</label>
                              <input
                                type="file"
                                onChange={(e) => setViewFiles({...viewFiles, proposal: e.target.files?.[0]})}
                                className="w-full text-xs"
                              />
                            </div>
                            <div className="border border-gray-300 rounded-lg p-3">
                              <label className="block text-xs text-gray-600 mb-2">Quotation</label>
                              <input
                                type="file"
                                onChange={(e) => setViewFiles({...viewFiles, quotation: e.target.files?.[0]})}
                                className="w-full text-xs"
                              />
                            </div>
                            <div className="border border-gray-300 rounded-lg p-3">
                              <label className="block text-xs text-gray-600 mb-2">Contract</label>
                              <input
                                type="file"
                                onChange={(e) => setViewFiles({...viewFiles, contract: e.target.files?.[0]})}
                                className="w-full text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Requirements */}
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-4">
                    <FileText className="w-5 h-5 text-gray-700" />
                    <h3 className="text-lg font-semibold text-gray-900">Requirements</h3>
                  </div>
                  <div className="bg-white p-5 rounded-lg border border-gray-200">
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">{viewClient.Reruirements}</p>
                  </div>
                </div>

                {/* Additional Requirements */}
                {viewClient.requirements && viewClient.requirements.length > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-4">
                      <List className="w-5 h-5 text-gray-700" />
                      <h3 className="text-lg font-semibold text-gray-900">Additional Requirements</h3>
                    </div>
                    <div className="space-y-3">
                      {viewClient.requirements
                        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                        .map((req, idx) => (
                        <div key={idx} className="bg-white p-4 rounded-lg border border-gray-200">
                          <div className="flex items-start gap-3">
                            <Calendar className="w-5 h-5 text-gray-500 mt-0.5" />
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <div className="text-sm font-medium text-gray-900">
                                  {new Date(req.date).toLocaleDateString()}
                                </div>
                                <div className="text-xs text-gray-500">Requirement #{idx + 1}</div>
                              </div>
                              <p className="text-gray-700 leading-relaxed">{req.description}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Followup History */}
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Clock className="w-5 h-5 text-gray-700" />
                    <h3 className="text-lg font-semibold text-gray-900">Followup History</h3>
                  </div>
                  
                  {viewClient.followups && viewClient.followups.length > 0 ? (
                    <div className="flex gap-3 overflow-x-auto pb-2">
                      {viewClient.followups.map((f, idx) => (
                        <div key={idx} className="bg-white p-4 rounded-lg border border-gray-200 flex-shrink-0 w-80">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                              <span className="text-sm font-medium text-gray-700">#{idx + 1}</span>
                            </div>
                            <span className="text-sm font-medium text-gray-900">Followup Note</span>
                          </div>
                          <div className="mb-3">
                            <div className="text-sm font-medium text-gray-900">
                              {new Date(f.date).toLocaleDateString()}
                            </div>
                            <div className="text-xs text-gray-500">
                              {new Date(f.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                          <p className="text-gray-700 text-sm">{f.notes}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                      <Bell className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-500">No followups yet</p>
                      <p className="text-gray-400 text-sm mt-1">Add a followup note above to get started</p>
                    </div>
                  )}
                </div>

                {/* Update Button */}
                <div className="flex justify-end">
                  <button 
                    onClick={handleUpdateViewClient}
                    className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Update Client
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Clients List */}
        {Object.entries(filteredClients.reduce((acc, client) => {
          const date = new Date(client.date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          });
          if (!acc[date]) acc[date] = [];
          acc[date].push(client);
          return acc;
        }, {} as Record<string, Client[]>)).map(([date, dateClients]) => (
          <div key={date} className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-1 h-8 bg-gray-400 rounded-full"></div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">{date}</h2>
                <p className="text-gray-600">{dateClients.length} client{dateClients.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
            <div className="space-y-3">
              {dateClients.map((client) => {
                const statusColor = getStatusColor(client.clientStatus);
                return (
                  <div 
                    key={client._id} 
                    onClick={() => setViewClient(client)}
                    className="bg-white rounded-lg border border-gray-200 hover:border-blue-300 transition-colors cursor-pointer hover:shadow-sm"
                  >
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${statusColor.bg}`}>
                            <User className={`w-5 h-5 ${statusColor.text}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-gray-900 truncate">{client.clientName}</h3>
                            <p className="text-sm text-gray-600 truncate flex items-center gap-2 mt-1">
                              <Building className="w-4 h-4" />
                              {client.companyName}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <div className="text-right hidden sm:block">
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {client.clientEmail}
                            </p>
                            <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                              <Phone className="w-3 h-3" />
                              {client.clientPhone}
                            </p>
                          </div>
                          <span className={`px-3 py-1.5 text-xs font-medium rounded-lg ${statusColor.bg} ${statusColor.text}`}>
                            {client.clientStatus}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Empty State */}
        {filteredClients.length === 0 && (
          <div className="text-center py-16">
            <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No Follow-up Clients</h3>
            <p className="text-gray-600 mb-8">Start adding clients to build your pipeline</p>
            <div className="bg-white p-6 rounded-lg border border-gray-200 max-w-md mx-auto">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Bell className="w-5 h-5 text-blue-600" />
                </div>
                <h4 className="font-semibold text-gray-900">Quick Tip</h4>
              </div>
              <p className="text-sm text-gray-700">Add new clients with "FollowUp Client" status to see them appear here.</p>
            </div>
          </div>
        )}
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