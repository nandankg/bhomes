import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { requestsAPI, accommodationsAPI } from '../services/api';
import { 
  Building2, 
  Users, 
  MessageSquare, 
  Clock, 
  Plus, 
  Eye, 
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Star
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const OwnerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [recentRequests, setRecentRequests] = useState([]);
  const [recentAccommodations, setRecentAccommodations] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await requestsAPI.getOwnerDashboard();
      setStats(response.data.stats);
      setRecentRequests(response.data.recent_requests);
      setRecentAccommodations(response.data.recent_accommodations);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#520075]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Owner Dashboard</h1>
              <p className="text-gray-600">Welcome back, {user?.first_name || user?.username}!</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/')}
                className="text-gray-600 hover:text-gray-900"
              >
                Home
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <Building2 className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Properties</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_accommodations || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Properties</p>
                <p className="text-2xl font-bold text-gray-900">{stats.active_accommodations || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <MessageSquare className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Requests</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_requests || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending Requests</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pending_requests || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white shadow-sm rounded-lg">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'overview'
                    ? 'border-[#520075] text-[#520075]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('requests')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'requests'
                    ? 'border-[#520075] text-[#520075]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Requests {stats.pending_requests > 0 && (
                  <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    {stats.pending_requests}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('properties')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'properties'
                    ? 'border-[#520075] text-[#520075]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                My Properties
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Requests */}
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Recent Requests</h3>
                    <button
                      onClick={() => setActiveTab('requests')}
                      className="text-[#520075] hover:text-purple-700 text-sm font-medium"
                    >
                      View all
                    </button>
                  </div>
                  <div className="space-y-4">
                    {recentRequests.length > 0 ? (
                      recentRequests.map((request) => (
                        <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium text-gray-900">
                                {request.accommodation.title}
                              </h4>
                              <p className="text-sm text-gray-600">
                                From: {request.visitor.full_name || request.visitor.username}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {new Date(request.created_at).toLocaleDateString()}
                              </p>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              request.status === 'pending' 
                                ? 'bg-yellow-100 text-yellow-800'
                                : request.status === 'accepted'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {request.status_display}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-center py-8">No recent requests</p>
                    )}
                  </div>
                </div>

                {/* Recent Properties */}
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Recent Properties</h3>
                    <button
                      onClick={() => setActiveTab('properties')}
                      className="text-[#520075] hover:text-purple-700 text-sm font-medium"
                    >
                      View all
                    </button>
                  </div>
                  <div className="space-y-4">
                    {recentAccommodations.length > 0 ? (
                      recentAccommodations.map((accommodation) => (
                        <div key={accommodation.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium text-gray-900">{accommodation.title}</h4>
                              <p className="text-sm text-gray-600">
                                {accommodation.city.name} • ₹{accommodation.rent_per_month}/month
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {accommodation.available_rooms} rooms available
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-center py-8">No properties yet</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'requests' && (
              <RequestsTab />
            )}

            {activeTab === 'properties' && (
              <PropertiesTab navigate={navigate} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Placeholder components for other tabs
const RequestsTab = () => {
  return (
    <div className="text-center py-12">
      <MessageSquare className="mx-auto h-12 w-12 text-gray-400" />
      <h3 className="mt-4 text-lg font-medium text-gray-900">Requests Management</h3>
      <p className="mt-2 text-gray-500">
        This section will show all accommodation requests with options to accept/reject them.
      </p>
    </div>
  );
};

const PropertiesTab = ({ navigate }) => {
  return (
    <div className="text-center py-12">
      <Building2 className="mx-auto h-12 w-12 text-gray-400" />
      <h3 className="mt-4 text-lg font-medium text-gray-900">Properties Management</h3>
      <p className="mt-2 text-gray-500">
        This section will show all your properties with options to add, edit, and manage them.
      </p>
      <button 
        onClick={() => navigate('/add-property')}
        className="mt-4 bg-[#520075] text-white px-4 py-2 rounded-md hover:bg-purple-700 transition inline-flex items-center"
      >
        <Plus className="h-4 w-4 mr-2" />
        Add New Property
      </button>
    </div>
  );
};

export default OwnerDashboard;