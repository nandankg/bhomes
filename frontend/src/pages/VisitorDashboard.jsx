import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { requestsAPI } from '../services/api';
import { 
  MessageSquare, 
  Heart, 
  Star, 
  Clock, 
  CheckCircle, 
  XCircle,
  Search,
  Building2,
  MapPin,
  Calendar
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const VisitorDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [recentRequests, setRecentRequests] = useState([]);
  const [savedAccommodations, setSavedAccommodations] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await requestsAPI.getVisitorDashboard();
      setStats(response.data.stats);
      setRecentRequests(response.data.recent_requests);
      setSavedAccommodations(response.data.saved_accommodations);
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
              <h1 className="text-2xl font-bold text-gray-900">Visitor Dashboard</h1>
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
                onClick={() => navigate('/search')}
                className="bg-[#520075] text-white px-4 py-2 rounded-md hover:bg-purple-700 transition inline-flex items-center"
              >
                <Search className="h-4 w-4 mr-2" />
                Search Properties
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
              <MessageSquare className="h-8 w-8 text-blue-600" />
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
          
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Accepted Requests</p>
                <p className="text-2xl font-bold text-gray-900">{stats.accepted_requests || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex items-center">
              <Heart className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Saved Properties</p>
                <p className="text-2xl font-bold text-gray-900">{stats.saved_accommodations || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <button
              onClick={() => navigate('/')}
              className="flex items-center justify-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
            >
              <Search className="h-6 w-6 text-[#520075] mr-3" />
              <span className="font-medium">Search Properties</span>
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className="flex items-center justify-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
            >
              <MessageSquare className="h-6 w-6 text-blue-600 mr-3" />
              <span className="font-medium">View My Requests</span>
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className="flex items-center justify-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
            >
              <Heart className="h-6 w-6 text-red-600 mr-3" />
              <span className="font-medium">Saved Properties</span>
            </button>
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
                My Requests {stats.pending_requests > 0 && (
                  <span className="ml-2 bg-yellow-500 text-white text-xs px-2 py-1 rounded-full">
                    {stats.pending_requests}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('saved')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'saved'
                    ? 'border-[#520075] text-[#520075]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Saved Properties
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'reviews'
                    ? 'border-[#520075] text-[#520075]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                My Reviews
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
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900">
                                {request.accommodation.title}
                              </h4>
                              <div className="flex items-center text-sm text-gray-600 mt-1">
                                <MapPin className="h-4 w-4 mr-1" />
                                {request.accommodation.city.name}
                              </div>
                              <div className="flex items-center text-sm text-gray-500 mt-1">
                                <Calendar className="h-4 w-4 mr-1" />
                                {new Date(request.created_at).toLocaleDateString()}
                              </div>
                            </div>
                            <div className="flex flex-col items-end">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium mb-2 ${
                                request.status === 'pending' 
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : request.status === 'accepted'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {request.status_display}
                              </span>
                              <span className="text-sm font-medium text-gray-900">
                                ₹{request.accommodation.rent_per_month}/mo
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-center py-8">No recent requests</p>
                    )}
                  </div>
                </div>

                {/* Saved Properties */}
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium text-gray-900">Saved Properties</h3>
                    <button
                      onClick={() => setActiveTab('saved')}
                      className="text-[#520075] hover:text-purple-700 text-sm font-medium"
                    >
                      View all
                    </button>
                  </div>
                  <div className="space-y-4">
                    {savedAccommodations.length > 0 ? (
                      savedAccommodations.map((saved) => (
                        <div key={saved.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900">
                                {saved.accommodation.title}
                              </h4>
                              <div className="flex items-center text-sm text-gray-600 mt-1">
                                <MapPin className="h-4 w-4 mr-1" />
                                {saved.accommodation.city.name}
                              </div>
                              <div className="flex items-center text-sm text-gray-500 mt-1">
                                <Building2 className="h-4 w-4 mr-1" />
                                {saved.accommodation.available_rooms} rooms available
                              </div>
                            </div>
                            <div className="flex flex-col items-end">
                              <span className="text-sm font-medium text-gray-900 mb-1">
                                ₹{saved.accommodation.rent_per_month}/mo
                              </span>
                              <button className="text-xs text-[#520075] hover:text-purple-700">
                                Send Request
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-center py-8">No saved properties</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'requests' && (
              <RequestsTab />
            )}

            {activeTab === 'saved' && (
              <SavedPropertiesTab />
            )}

            {activeTab === 'reviews' && (
              <ReviewsTab />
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
      <h3 className="mt-4 text-lg font-medium text-gray-900">My Requests</h3>
      <p className="mt-2 text-gray-500">
        This section will show all your accommodation requests with their current status.
      </p>
    </div>
  );
};

const SavedPropertiesTab = () => {
  return (
    <div className="text-center py-12">
      <Heart className="mx-auto h-12 w-12 text-gray-400" />
      <h3 className="mt-4 text-lg font-medium text-gray-900">Saved Properties</h3>
      <p className="mt-2 text-gray-500">
        This section will show all your saved properties for quick access.
      </p>
    </div>
  );
};

const ReviewsTab = () => {
  return (
    <div className="text-center py-12">
      <Star className="mx-auto h-12 w-12 text-gray-400" />
      <h3 className="mt-4 text-lg font-medium text-gray-900">My Reviews</h3>
      <p className="mt-2 text-gray-500">
        This section will show all reviews you've written for properties you've stayed at.
      </p>
    </div>
  );
};

export default VisitorDashboard;