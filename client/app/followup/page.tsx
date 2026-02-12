'use client';
import { useState, useEffect, useRef } from 'react';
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
  AlertCircle,
  X,
  Download,
  Clock,
  Briefcase,
  Users,
  Bell,
  Pencil,
  Plus,
  Save,
  FolderOpen,
  List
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
  rejectionReason?: string;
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
  clientBudget?: string;
  officeBudget?: string;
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
  const [showUpdateSection, setShowUpdateSection] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [clientToReject, setClientToReject] = useState<Client | null>(null);
  const updateSectionRef = useRef<HTMLDivElement>(null);
  const [contractFile, setContractFile] = useState<File | null>(null);
  const [proposalFile, setProposalFile] = useState<File | null>(null);
  const [quotationFile, setQuotationFile] = useState<File | null>(null);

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

  const handleUpdateViewClient = async (skipStatusUpdate = false) => {
    if (!viewClient) return;
    try {
      const clientData = skipStatusUpdate 
        ? { ...viewClient, clientStatus: clients.find(c => c._id === viewClient._id)?.clientStatus || viewClient.clientStatus }
        : viewClient;
      
      const formData = new FormData();
      formData.append('data', JSON.stringify(clientData));
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clients/${viewClient._id}`, {
        method: 'PUT',
        body: formData
      });
      
      if (response.ok) {
        if (viewClient.clientStatus !== 'Rejected') {
          toast.success('Client updated successfully');
        }
        const updated = await response.json();
        setViewClient(updated);
        fetchClients();
      } else {
        if (viewClient.clientStatus !== 'Rejected') {
          toast.error('Failed to update client');
        }
      }
    } catch (error) {
      if (viewClient.clientStatus !== 'Rejected') {
        toast.error('Error updating client');
      }
    }
  };

  const handleRejectClient = async () => {
    if (!clientToReject || !rejectionReason.trim()) {
      toast.error('Rejection reason is required');
      return;
    }
    
    try {
      const updatedClient = {
        ...clientToReject,
        clientStatus: 'Rejected',
        rejectionReason: rejectionReason
      };
      
      const formData = new FormData();
      formData.append('data', JSON.stringify(updatedClient));
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clients/${clientToReject._id}`, {
        method: 'PUT',
        body: formData
      });
      
      if (response.ok) {
        toast.success('Client rejected successfully');
        setShowRejectModal(false);
        setRejectionReason('');
        setClientToReject(null);
        fetchClients();
      } else {
        toast.error('Failed to reject client');
      }
    } catch (error) {
      toast.error('Error rejecting client');
    }
  };

  const handleUpdateStatus = async () => {
    if (!viewClient) return;
    
    if (!viewClient.projectPayment) {
      toast.error('Project Payment is required');
      return;
    }
    if (!viewClient.initialPayment) {
      toast.error('Initial Payment is required');
      return;
    }
    if (!viewClient.assignedEmployee) {
      toast.error('Assigned Employee is required');
      return;
    }
    if (!contractFile) {
      toast.error('Contract file is required');
      return;
    }
    
    try {
      const updatedClientData = { 
        ...viewClient, 
        clientStatus: 'Final Client',
        date: new Date().toISOString()
      };
      
      const formData = new FormData();
      formData.append('data', JSON.stringify(updatedClientData));
      formData.append('contract', contractFile);
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clients/${viewClient._id}`, {
        method: 'PUT',
        body: formData
      });
      
      if (response.ok) {
        toast.success('Ongoing Client converted to Client successfully');
        setShowUpdateSection(false);
        setContractFile(null);
        fetchClients();
        setViewClient(null);
      } else {
        toast.error('Failed to update status');
      }
    } catch (error) {
      toast.error('Error updating status');
    }
  };

  const handleAddFollowupAndRequirement = async () => {
    if (!viewClient) return;
    if (!followupDateTime && !newRequirement.description) return;
    
    try {
      let updatedClient = { ...viewClient };
      
      if (newRequirement.description && !followupDateTime) {
        const todayDate = new Date().toISOString().split('T')[0];
        updatedClient.requirements = [...(viewClient.requirements || []), { date: todayDate, description: newRequirement.description }];
        updatedClient.followups = [];
      } else if (followupDateTime) {
        const latestFollowup = viewClient.followups && viewClient.followups.length > 0 
          ? viewClient.followups[viewClient.followups.length - 1] 
          : null;
        
        const updatedFollowups = latestFollowup 
          ? [...viewClient.followups!.slice(0, -1), { date: followupDateTime, notes: '' }]
          : [{ date: followupDateTime, notes: '' }];
        
        updatedClient.followups = updatedFollowups;
        
        if (newRequirement.description) {
          const todayDate = new Date().toISOString().split('T')[0];
          updatedClient.requirements = [...(viewClient.requirements || []), { date: todayDate, description: newRequirement.description }];
        }
      }
      
      const formData = new FormData();
      formData.append('data', JSON.stringify(updatedClient));
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clients/${viewClient._id}`, {
        method: 'PUT',
        body: formData
      });
      
      if (response.ok) {
        toast.success('Updated successfully');
        setFollowupNote('');
        setFollowupDateTime('');
        setNewRequirement({ date: '', description: '' });
        const updated = await response.json();
        setViewClient(updated);
        fetchClients();
      } else {
        toast.error('Failed to update');
      }
    } catch (error) {
      toast.error('Error updating');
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

  const handlePaymentUpdate = (client: Client, field: 'projectPayment' | 'initialPayment', value: string, isViewClient: boolean) => {
    const project = field === 'projectPayment' ? parseFloat(value || '0') : parseFloat(client.projectPayment || '0');
    const initial = field === 'initialPayment' ? parseFloat(value || '0') : parseFloat(client.initialPayment || '0');
    const mid = parseFloat(client.midPayment || '0');
    const final = parseFloat(client.finalPayment || '0');
    const due = (project - (initial + mid + final)).toString();
    
    const updated = {
      ...client,
      [field]: value,
      duePayment: due
    };
    
    if (field === 'initialPayment' && value) {
      updated.initialPaymentDate = new Date().toISOString();
    }
    
    if (isViewClient) {
      setViewClient(updated);
    } else {
      setEditClient(updated);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'FollowUp Client': return { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-200', icon: '🔄' };
      case 'Rejected': return { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200', icon: '❌' };
      case 'Final Client': return { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200', icon: '✅' };
      default: return { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-200', icon: '📝' };
    }
  };

  const recentActivities = clients
    .filter(c => c.clientStatus !== 'Rejected' && c.followups && c.followups.length > 0)
    .flatMap(c => c.followups!.map(f => ({ 
      ...f, 
      type: 'followup',
      clientName: c.clientName,
      companyName: c.companyName,
      clientId: c._id, 
      client: c 
    })))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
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
    rejected: clients.filter(c => c.clientStatus === 'Rejected').length,
    total: clients.length,
    withFollowups: clients.filter(c => c.followups && c.followups.length > 0).length,
    overdue: clients.filter(c => {
      if (c.clientStatus !== 'Rejected' && c.followups && c.followups.length > 0) {
        const latestFollowup = c.followups[c.followups.length - 1];
        return new Date(latestFollowup.date) < new Date();
      }
      return false;
    }).length
  };

  const isOverdue = (client: Client) => {
    if (client.followups && client.followups.length > 0) {
      const latestFollowup = client.followups[client.followups.length - 1];
      return new Date(latestFollowup.date) < new Date();
    }
    return false;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 pt-28 md:pt-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Ongoing Clients</h1>
              <p className="text-gray-600">Active pipeline and client management</p>
            </div>
            <div className="flex gap-3">
              <div className="relative">
                <button 
                  onClick={() => setShowTimeline(!showTimeline)} 
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2"
                >
                  <Clock className="w-4 h-4" />
                  Timeline
                </button>
                {stats.overdue > 0 && (
                  <span className="absolute -top-2 -right-2 px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">
                    {stats.overdue}
                  </span>
                )}
              </div>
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
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowTimeline(false);
            }}
          >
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
                {recentActivities.length > 0 ? (
                  <div className="relative">
                    <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-300"></div>
                    <div className="space-y-6 ml-12">
                      {recentActivities.map((activity, idx) => {
                        const activityOverdue = new Date(activity.date) < new Date();
                        return (
                        <div 
                          key={idx} 
                          className="relative group cursor-pointer"
                          onClick={() => { setViewClient(activity.client); setShowTimeline(false); }}
                        >
                          <div className="absolute -left-12 top-2 w-6 h-6 bg-blue-600 rounded-full border-4 border-white shadow-sm"></div>
                          <div className={`p-4 rounded-lg border transition-colors group-hover:shadow-sm ${
                            activityOverdue 
                              ? 'bg-red-300' 
                              : 'bg-white border-gray-200 hover:border-blue-300'
                          }`}>
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h3 className="font-bold text-gray-900">{activity.clientName}</h3>
                                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">Follow-up</span>
                                </div>
                                <p className="text-sm text-gray-600">{activity.companyName}</p>
                              </div>
                              <div className="md:text-right">
                                <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                  <Calendar className="w-4 h-4" />
                                  {new Date(activity.date).toLocaleDateString()}
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                  {new Date(activity.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );})}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No activity timeline yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Reject Modal */}
        {showRejectModal && (
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowRejectModal(false);
            }}
          >
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
              <div className="flex items-center justify-between p-5 border-b border-gray-200">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{clientToReject?.clientName || 'Reject Client'}</h2>
                  {clientToReject && (
                    <p className="text-xs text-gray-500 mt-1">{clientToReject.companyName}</p>
                  )}
                </div>
                <button 
                  onClick={() => setShowRejectModal(false)} 
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="p-5">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rejection Reason <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="Enter reason for rejection..."
                    rows={4}
                  />
                </div>
                
                <div className="flex gap-3">
                  <button 
                    onClick={handleRejectClient}
                    className="flex-1 bg-red-600 text-white px-4 py-2.5 rounded-lg hover:bg-red-700 transition-colors font-medium"
                  >
                    Reject Client
                  </button>
                  <button 
                    onClick={() => {
                      setShowRejectModal(false);
                      setRejectionReason('');
                      setClientToReject(null);
                    }}
                    className="px-4 py-2.5 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View Modal */}
        {viewClient && (
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={async (e) => {
              if (e.target === e.currentTarget) {
                await handleUpdateViewClient(true);
                setViewClient(null);
              }
            }}
          >
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <User className="w-5 h-5 text-blue-600" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">Ongoing Client Details</h2>
                  </div>
                  <div className="flex items-center gap-3">
                    {viewClient.clientStatus !== 'Rejected' && (
                      <button 
                        onClick={() => {
                          setShowUpdateSection(!showUpdateSection);
                          setTimeout(() => {
                            updateSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }, 100);
                        }}
                        className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2"
                      >
                        Onboard Status
                      </button>
                    )}
                  </div>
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
                        <div>
                          <label className="block text-sm text-gray-600 mb-1">Client Name</label>
                          <input
                            type="text"
                            value={viewClient.clientName}
                            onChange={(e) => setViewClient({...viewClient, clientName: e.target.value})}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-600 mb-1">Email Address</label>
                          <input
                            type="email"
                            value={viewClient.clientEmail}
                            onChange={(e) => setViewClient({...viewClient, clientEmail: e.target.value})}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-600 mb-1">Phone Number</label>
                          <input
                            type="text"
                            value={viewClient.clientPhone}
                            onChange={(e) => setViewClient({...viewClient, clientPhone: e.target.value})}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                          />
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
                        <div className="grid grid-rows-2 sm:grid-rows-2 gap-1">
                          {viewClient.files.map((file, idx) => (
                            <a 
                              key={idx} 
                              href={`${process.env.NEXT_PUBLIC_API_URL}/${file.path}`} 
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-center p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors gap-3"
                            >
                              <FileText className="w-5 h-5 text-gray-600 mb-2" />
                              <div className="text-gray-900 text-center">{file.type}</div>
                              <div className="text-xs text-gray-500 truncate max-w-full mt-1">{file.path.split('/').pop()}</div>
                              <Download className="w-4 h-4 text-gray-400 mt-2" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                 </div>
                  
{/* company information */}
                  <div className="space-y-4">
                    <div className="bg-white p-5 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-3 mb-4">
                        <Building className="w-5 h-5 text-gray-700" />
                        <h3 className="text-lg font-semibold text-gray-900">Company Information</h3>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm text-gray-600 mb-1">Company Name</label>
                          <input
                            type="text"
                            value={viewClient.companyName}
                            onChange={(e) => setViewClient({...viewClient, companyName: e.target.value})}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-sm text-gray-600 mb-1">Is the Company Registered?</label>
                          <input
                            type="text"
                            value={viewClient.companyRegister}
                            onChange={(e) => setViewClient({...viewClient, companyRegister: e.target.value})}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                          />
                        </div>
                      </div>
                    </div>
{/* budget section */}
                    {(viewClient.clientBudget || viewClient.officeBudget) && (
                      <div className="bg-white p-5 rounded-lg border border-gray-200">
                        <div className="flex items-center gap-3 mb-4">
                          <span className="text-lg font-bold text-gray-700">रु</span>
                          <h3 className="text-lg font-semibold text-gray-900">Budget Information</h3>
                        </div>
                        <div className="space-y-4">
                          {viewClient.clientBudget && (
                            <div className="flex items-start gap-3">
                              <span className="text-base font-bold text-gray-400 mt-0.5">रु</span>
                              <div>
                                <div className="text-sm text-gray-600">Client Budget</div>
                                <div className="font-medium text-gray-900">Rs. {viewClient.clientBudget}</div>
                              </div>
                            </div>
                          )}
                          {viewClient.officeBudget && (
                            <div className="flex items-start gap-3">
                              <span className="text-base font-bold text-gray-400 mt-0.5">रु</span>
                              <div>
                                <div className="text-sm text-gray-600">Project Purposed Budget</div>
                                <div className="font-medium text-gray-900">Rs. {viewClient.officeBudget}</div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                                        
                {/* Upload Proposal & Quotation */}
                {viewClient.clientStatus !== 'Rejected' && (
                  <div className="mb-6">
                    <div className="bg-white p-5 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-3 mb-4">
                        <FileText className="w-5 h-5 text-gray-700" />
                        <h3 className="text-lg font-semibold text-gray-900">Upload Documents</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Proposal File</label>
                          <input
                            type="file"
                            onChange={(e) => setProposalFile(e.target.files?.[0] || null)}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Quotation File</label>
                          <input
                            type="file"
                            onChange={(e) => setQuotationFile(e.target.files?.[0] || null)}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                          />
                        </div>
                      </div>
                        <button 
                          onClick={async () => {
                            if (!viewClient) return;
                            try {
                              const formData = new FormData();
                              formData.append('data', JSON.stringify(viewClient));
                              if (proposalFile) formData.append('proposal', proposalFile);
                              if (quotationFile) formData.append('quotation', quotationFile);
                              
                              const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/clients/${viewClient._id}`, {
                                method: 'PUT',
                                body: formData
                              });
                              
                              if (response.ok) {
                                toast.success('Files uploaded successfully');
                                setProposalFile(null);
                                setQuotationFile(null);
                                const updated = await response.json();
                                setViewClient(updated);
                                fetchClients();
                              } else {
                                toast.error('Failed to upload files');
                              }
                            } catch (error) {
                              toast.error('Error uploading files');
                            }
                          }}
                          className="w-full bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2 mt-4"
                        >
                          <FileText className="w-4 h-4" />
                          Upload Files
                        </button>
                    </div>
                  </div>
                )}
                  </div>
                </div>

                {/* Add Followup & Remarks */}
                {viewClient.clientStatus !== 'Rejected' && (
                  <div className="mb-6">
                    <div className="bg-white p-5 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-3 mb-4">
                        <Bell className="w-5 h-5 text-gray-700" />
                        <h3 className="text-lg font-semibold text-gray-900">Add Next Schedule & Remarks</h3>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">Next Schedule Date & Time:</label>
                          <input
                            type="datetime-local"
                            value={followupDateTime}
                            onChange={(e) => setFollowupDateTime(e.target.value)}
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">FollowUp Remarks:</label>
                          <textarea
                            value={newRequirement.description}
                            onChange={(e) => setNewRequirement({...newRequirement, description: e.target.value})}
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                            rows={3}
                            placeholder="Remarks"
                          />
                        </div>
                      </div>
                      <button 
                        onClick={handleAddFollowupAndRequirement}
                        className="w-full bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2 mt-4"
                      >
                        <Plus className="w-4 h-4" />
                        Add Update
                      </button>
                    </div>
                  </div>
                )}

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
                      <h3 className="text-lg font-semibold text-gray-900">FollowUp Remarks</h3>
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
                                <div className="text-xs text-gray-500">Remark #{idx + 1}</div>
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
                        <div key={idx} className="bg-white p-4 rounded-lg border border-gray-200 flex-shrink-0 w-64">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                              <Bell className="w-4 h-4 text-blue-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-900">Followup #{idx + 1}</span>
                          </div>
                          <div className="text-sm font-medium text-gray-900">
                            {new Date(f.date).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(f.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
                      <Bell className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-500">No followups yet</p>
                      <p className="text-gray-400 text-sm mt-1">Add a followup date above to get started</p>
                    </div>
                  )}
                </div>

                {/* Rejection Reason */}
                {viewClient.clientStatus === 'Rejected' && viewClient.rejectionReason && (
                  <div className="mb-6">
                    <div className="flex items-center gap-3 mb-4">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      <h3 className="text-lg font-semibold text-gray-900">Rejection Reason</h3>
                    </div>
                    <div className="bg-red-50 p-5 rounded-lg border-2 border-red-200">
                      <p className="text-gray-700 leading-relaxed whitespace-pre-line">{viewClient.rejectionReason}</p>
                    </div>
                  </div>
                )}

                {/* Update Client Section */}
                {showUpdateSection && (
                  <div ref={updateSectionRef} className="mb-6">
                    <div className="bg-white p-6 rounded-lg border-2 border-green-300">
                      <div className="flex items-center gap-3 mb-6">
                        <Pencil className="w-6 h-6 text-green-600" />
                        <h3 className="text-xl font-bold text-gray-900">Convert to Client</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Project Payment <span className="text-red-500">*</span></label>
                          <input 
                            type="text" 
                            value={viewClient.projectPayment || ''} 
                            onChange={(e) => handlePaymentUpdate(viewClient, 'projectPayment', e.target.value, true)} 
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Initial Payment <span className="text-red-500">*</span></label>
                          <input 
                            type="text" 
                            value={viewClient.initialPayment || ''} 
                            onChange={(e) => handlePaymentUpdate(viewClient, 'initialPayment', e.target.value, true)} 
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                            placeholder="0"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Due Payment</label>
                          <input 
                            type="text" 
                            value={viewClient.duePayment || ''} 
                            readOnly
                            className="w-full p-2.5 border border-gray-300 rounded-lg bg-gray-50 text-sm"
                            placeholder="0"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        {viewClient.initialPaymentDate && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Initial Payment Date</label>
                            <input 
                              type="date" 
                              value={viewClient.initialPaymentDate ? new Date(viewClient.initialPaymentDate).toISOString().split('T')[0] : ''} 
                              onChange={(e) => setViewClient({...viewClient, initialPaymentDate: e.target.value ? new Date(e.target.value).toISOString() : undefined})}
                              className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                            />
                          </div>
                        )}
                           <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Assigned Employee <span className="text-red-500">*</span></label>
                          <input 
                            type="text" 
                            value={viewClient.assignedEmployee || ''} 
                            onChange={(e) => setViewClient({...viewClient, assignedEmployee: e.target.value})} 
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                            placeholder="Enter employee name"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Contract File <span className="text-red-500">*</span></label>
                        <input
                          type="file"
                          onChange={(e) => setContractFile(e.target.files?.[0] || null)}
                          className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                        />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Project Timeline (Days)</label>
                          <input 
                            type="text" 
                            value={viewClient.projectTimeline || ''} 
                            onChange={(e) => setViewClient({...viewClient, projectTimeline: e.target.value})} 
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-sm"
                            placeholder="Enter days"
                          />
                        </div>
                      </div>
                      <div className="mt-6">
                        <button 
                          onClick={handleUpdateStatus}
                          className="w-full bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2"
                        >
                          <Save className="w-5 h-5" />
                          Convert to Client
                        </button>
                      </div>
                    </div>
                  </div>
                )}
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
                    className="bg-white rounded-lg border-2 border-gray-200 hover:border-blue-300 transition-colors hover:shadow-sm"
                  >
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div 
                          onClick={() => setViewClient(client)}
                          className="flex items-center gap-4 flex-1 min-w-0 cursor-pointer"
                        >
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${statusColor.bg}`}>
                            <User className={`w-5 h-5 ${statusColor.text}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className='inline-flex gap-3'>
                                <h3 className="font-bold text-gray-900 truncate">{client.clientName}</h3>
                                <span className={`px-3 py-1.5 text-xs font-medium rounded-lg ${statusColor.bg} ${statusColor.text}`}>
                            {client.clientStatus}
                          </span>
                            </div>
                            <p className="text-sm text-gray-600 truncate flex items-center gap-2 mt-1">
                              <Building className="w-4 h-4" />
                              {client.companyName}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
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
                          {client.clientStatus === 'FollowUp Client' && (
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setClientToReject(client);
                                setShowRejectModal(true);
                              }}
                              className="bg-red-600 text-white px-2 py-1 rounded-md hover:bg-red-700 transition-colors text-xs font-medium flex items-center gap-1"
                            >
                              Reject
                            </button>
                          )}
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