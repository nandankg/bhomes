import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { accommodationsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { 
  MapPin, 
  Filter, 
  Search,
  Heart,
  Star,
  Building2,
  Users,
  Wifi,
  Car,
  Home,
  X,
  ChevronDown,
  Grid3X3,
  List
} from 'lucide-react';

const SearchPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  // Get search params from URL
  const searchParams = new URLSearchParams(location.search);
  const initialCity = searchParams.get('city') || '';

  // State
  const [searchTerm, setSearchTerm] = useState(initialCity);
  const [accommodations, setAccommodations] = useState([]);
  const [cities, setCities] = useState([]);
  const [amenities, setAmenities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('grid');

  // Filter states
  const [filters, setFilters] = useState({
    accommodation_type: '',
    gender_preference: '',
    min_rent: '',
    max_rent: '',
    amenities: [],
    room_type: '',
    available_only: true,
    featured_first: false
  });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (initialCity) {
      handleSearch();
    }
  }, [initialCity]);

  const loadInitialData = async () => {
    try {
      const [citiesResponse, amenitiesResponse] = await Promise.all([
        accommodationsAPI.getCities(),
        accommodationsAPI.getAmenities()
      ]);
      setCities(citiesResponse.data);
      setAmenities(amenitiesResponse.data);
    } catch (error) {
      console.error('Failed to load initial data:', error);
    }
  };

  const handleSearch = async (page = 1) => {
    try {
      setLoading(true);
      const searchData = {
        city: searchTerm,
        page,
        page_size: 12,
        ...filters
      };

      const response = await accommodationsAPI.searchAccommodations(searchData);
      
      setAccommodations(response.data.results);
      setTotalPages(response.data.total_pages);
      setTotalCount(response.data.count);
      setCurrentPage(page);

      // Update URL
      const params = new URLSearchParams();
      if (searchTerm) params.set('city', searchTerm);
      navigate(`/search?${params.toString()}`, { replace: true });

    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => {
      if (key === 'amenities') {
        const newAmenities = prev.amenities.includes(value)
          ? prev.amenities.filter(item => item !== value)
          : [...prev.amenities, value];
        return { ...prev, amenities: newAmenities };
      }
      return { ...prev, [key]: value };
    });
  };

  const clearFilters = () => {
    setFilters({
      accommodation_type: '',
      gender_preference: '',
      min_rent: '',
      max_rent: '',
      amenities: [],
      room_type: '',
      available_only: true,
      featured_first: false
    });
  };

  const accommodationTypes = [
    { value: 'pg', label: 'PG (Paying Guest)' },
    { value: 'flat', label: 'Flat/Apartment' }
  ];

  const genderPreferences = [
    { value: 'male', label: 'Male Only' },
    { value: 'female', label: 'Female Only' },
    { value: 'unisex', label: 'Unisex/Both' }
  ];

  const roomTypes = [
    { value: 'single', label: 'Single Occupancy' },
    { value: 'double', label: 'Double Occupancy' },
    { value: 'triple', label: 'Triple Occupancy' },
    { value: '1bhk', label: '1 BHK' },
    { value: '2bhk', label: '2 BHK' },
    { value: '3bhk', label: '3 BHK' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-16">
        {/* Search Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            <div className="flex-1 relative">
              <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Enter city or location"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#520075] focus:border-transparent"
              />
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
                {Object.values(filters).some(v => v && (Array.isArray(v) ? v.length > 0 : v !== '')) && (
                  <span className="ml-2 bg-[#520075] text-white text-xs px-2 py-1 rounded-full">
                    {Object.values(filters).filter(v => v && (Array.isArray(v) ? v.length > 0 : v !== '')).length}
                  </span>
                )}
              </button>
              
              <button
                onClick={() => handleSearch()}
                disabled={loading}
                className="flex items-center px-6 py-2 bg-[#520075] text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
              >
                <Search className="h-4 w-4 mr-2" />
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </div>
        </div>

        {/* Filters Sidebar */}
        {showFilters && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Filters</h3>
              <button
                onClick={clearFilters}
                className="text-sm text-[#520075] hover:text-purple-700"
              >
                Clear All
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {/* Property Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Property Type
                </label>
                <select
                  value={filters.accommodation_type}
                  onChange={(e) => handleFilterChange('accommodation_type', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#520075]"
                >
                  <option value="">All Types</option>
                  {accommodationTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              {/* Gender Preference */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender Preference
                </label>
                <select
                  value={filters.gender_preference}
                  onChange={(e) => handleFilterChange('gender_preference', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#520075]"
                >
                  <option value="">All</option>
                  {genderPreferences.map(gender => (
                    <option key={gender.value} value={gender.value}>{gender.label}</option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Min Rent
                </label>
                <input
                  type="number"
                  value={filters.min_rent}
                  onChange={(e) => handleFilterChange('min_rent', e.target.value)}
                  placeholder="Min rent"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#520075]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Rent
                </label>
                <input
                  type="number"
                  value={filters.max_rent}
                  onChange={(e) => handleFilterChange('max_rent', e.target.value)}
                  placeholder="Max rent"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#520075]"
                />
              </div>

              {/* Room Type */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Room Type
                </label>
                <select
                  value={filters.room_type}
                  onChange={(e) => handleFilterChange('room_type', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#520075]"
                >
                  <option value="">All Room Types</option>
                  {roomTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              {/* Amenities */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amenities
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                  {amenities.map(amenity => (
                    <label key={amenity} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={filters.amenities.includes(amenity)}
                        onChange={() => handleFilterChange('amenities', amenity)}
                        className="mr-2 rounded border-gray-300 text-[#520075] focus:ring-[#520075]"
                      />
                      <span className="text-sm text-gray-700">{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Additional Options */}
              <div>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={filters.featured_first}
                    onChange={(e) => handleFilterChange('featured_first', e.target.checked)}
                    className="mr-2 rounded border-gray-300 text-[#520075] focus:ring-[#520075]"
                  />
                  <span className="text-sm text-gray-700">Featured First</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Results Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {searchTerm ? `Results for "${searchTerm}"` : 'All Properties'}
              </h2>
              <p className="text-gray-600">
                {totalCount} properties found
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">View:</span>
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-[#520075] text-white' : 'bg-white text-gray-600'}`}
                >
                  <Grid3X3 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-[#520075] text-white' : 'bg-white text-gray-600'}`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#520075] mx-auto"></div>
            <p className="mt-4 text-gray-600">Searching properties...</p>
          </div>
        ) : accommodations.length > 0 ? (
          <>
            <div className={`${viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'} mb-8`}>
              {accommodations.map(accommodation => (
                <AccommodationCard 
                  key={accommodation.id} 
                  accommodation={accommodation} 
                  viewMode={viewMode}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center">
                <div className="flex space-x-2">
                  {[...Array(totalPages)].map((_, index) => (
                    <button
                      key={index}
                      onClick={() => handleSearch(index + 1)}
                      className={`px-4 py-2 rounded-lg ${
                        currentPage === index + 1
                          ? 'bg-[#520075] text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <Building2 className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-medium text-gray-900">No properties found</h3>
            <p className="mt-2 text-gray-500">
              Try adjusting your search criteria or filters.
            </p>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

// Accommodation Card Component
const AccommodationCard = ({ accommodation, viewMode }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleViewDetails = () => {
    navigate(`/accommodation/${accommodation.id}`);
  };

  if (viewMode === 'list') {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
        <div className="flex gap-6">
          <div className="w-48 h-32 bg-gray-200 rounded-lg flex-shrink-0">
            {accommodation.main_image?.image ? (
              <img
                src={accommodation.main_image.image}
                alt={accommodation.title}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Building2 className="h-8 w-8 text-gray-400" />
              </div>
            )}
          </div>
          
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {accommodation.title}
                </h3>
                <div className="flex items-center text-gray-600 mb-2">
                  <MapPin className="h-4 w-4 mr-1" />
                  <span className="text-sm">{accommodation.city.name}</span>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                  <span className="flex items-center">
                    <Users className="h-4 w-4 mr-1" />
                    {accommodation.gender_preference_display}
                  </span>
                  <span>{accommodation.accommodation_type_display}</span>
                  <span>{accommodation.available_rooms} rooms available</span>
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {accommodation.amenities?.slice(0, 3).map(amenity => (
                    <span key={amenity} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                      {amenity}
                    </span>
                  ))}
                  {accommodation.amenities?.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                      +{accommodation.amenities.length - 3} more
                    </span>
                  )}
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900 mb-2">
                  ₹{accommodation.min_rent || accommodation.rent_per_month}
                  <span className="text-sm font-normal text-gray-600">/month</span>
                </div>
                {accommodation.avg_rating > 0 && (
                  <div className="flex items-center justify-end mb-2">
                    <Star className="h-4 w-4 text-yellow-400 mr-1" />
                    <span className="text-sm">{accommodation.avg_rating}</span>
                    <span className="text-xs text-gray-500 ml-1">({accommodation.total_reviews})</span>
                  </div>
                )}
                <button
                  onClick={handleViewDetails}
                  className="bg-[#520075] text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
                >
                  View Details
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <div className="h-48 bg-gray-200">
        {accommodation.main_image?.image ? (
          <img
            src={accommodation.main_image.image}
            alt={accommodation.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Building2 className="h-12 w-12 text-gray-400" />
          </div>
        )}
      </div>
      
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-900 truncate">
            {accommodation.title}
          </h3>
          {isAuthenticated && (
            <button className="text-gray-400 hover:text-red-500 transition">
              <Heart className="h-5 w-5" />
            </button>
          )}
        </div>
        
        <div className="flex items-center text-gray-600 mb-2">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="text-sm">{accommodation.city.name}</span>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
          <span className="flex items-center">
            <Users className="h-4 w-4 mr-1" />
            {accommodation.gender_preference_display}
          </span>
          <span>{accommodation.available_rooms} available</span>
        </div>
        
        <div className="flex flex-wrap gap-1 mb-3">
          {accommodation.amenities?.slice(0, 3).map(amenity => (
            <span key={amenity} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
              {amenity}
            </span>
          ))}
          {accommodation.amenities?.length > 3 && (
            <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
              +{accommodation.amenities.length - 3}
            </span>
          )}
        </div>
        
        <div className="flex justify-between items-center">
          <div>
            <div className="text-xl font-bold text-gray-900">
              ₹{accommodation.min_rent || accommodation.rent_per_month}
              <span className="text-sm font-normal text-gray-600">/mo</span>
            </div>
            {accommodation.avg_rating > 0 && (
              <div className="flex items-center">
                <Star className="h-4 w-4 text-yellow-400 mr-1" />
                <span className="text-sm">{accommodation.avg_rating}</span>
                <span className="text-xs text-gray-500 ml-1">({accommodation.total_reviews})</span>
              </div>
            )}
          </div>
          
          <button
            onClick={handleViewDetails}
            className="bg-[#520075] text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition text-sm"
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;