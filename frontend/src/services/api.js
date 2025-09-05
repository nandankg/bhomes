import axios from 'axios';

// Create axios instance with default configuration
const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add authentication token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await axios.post(`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/'}auth/token/refresh/`, {
            refresh: refreshToken,
          });

          const { access } = response.data;
          localStorage.setItem('access_token', access);

          // Retry the original request with new token
          originalRequest.headers.Authorization = `Bearer ${access}`;
          return API(originalRequest);
        }
      } catch (refreshError) {
        // Refresh token is invalid, redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API endpoints
export const authAPI = {
  register: (userData) => API.post('auth/register/', userData),
  login: (credentials) => API.post('auth/login/', credentials),
  getProfile: () => API.get('auth/profile/'),
  updateProfile: (profileData) => API.patch('auth/profile/', profileData),
  changePassword: (passwordData) => API.patch('auth/change-password/', passwordData),
  getDashboardStats: () => API.get('auth/dashboard-stats/'),
};

// Accommodations API endpoints
export const accommodationsAPI = {
  getCities: (params) => API.get('accommodations/cities/', { params }),
  getAccommodations: (params) => API.get('accommodations/', { params }),
  searchAccommodations: (searchData) => API.post('accommodations/search/', searchData),
  getAccommodation: (id) => API.get(`accommodations/${id}/`),
  createAccommodation: (accommodationData) => API.post('accommodations/create/', accommodationData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateAccommodation: (id, accommodationData) => API.patch(`accommodations/${id}/update/`, accommodationData),
  deleteAccommodation: (id) => API.delete(`accommodations/${id}/delete/`),
  getOwnerAccommodations: (params) => API.get('accommodations/owner/my-accommodations/', { params }),
  getAmenities: () => API.get('accommodations/amenities/'),
  uploadImage: (imageData) => API.post('accommodations/images/upload/', imageData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  createRoomType: (roomTypeData) => API.post('accommodations/room-types/create/', roomTypeData),
};

// Requests API endpoints
export const requestsAPI = {
  sendRequest: (requestData) => API.post('requests/send/', requestData),
  getVisitorRequests: (params) => API.get('requests/visitor/requests/', { params }),
  getOwnerRequests: (params) => API.get('requests/owner/requests/', { params }),
  getRequestDetail: (id) => API.get(`requests/${id}/`),
  respondToRequest: (id, responseData) => API.patch(`requests/${id}/respond/`, responseData),
  cancelRequest: (id) => API.patch(`requests/${id}/cancel/`),
  
  // Saved accommodations
  getSavedAccommodations: () => API.get('requests/saved/'),
  saveAccommodation: (accommodationId) => API.post('requests/saved/add/', { accommodation_id: accommodationId }),
  removeSavedAccommodation: (accommodationId) => API.delete(`requests/saved/remove/${accommodationId}/`),
  
  // Reviews
  getReviews: (params) => API.get('requests/reviews/', { params }),
  createReview: (reviewData) => API.post('requests/reviews/create/', reviewData),
  updateReview: (id, reviewData) => API.patch(`requests/reviews/${id}/update/`, reviewData),
  deleteReview: (id) => API.delete(`requests/reviews/${id}/delete/`),
  getAccommodationReviews: (accommodationId) => API.get(`requests/accommodations/${accommodationId}/reviews/`),
  
  // Dashboards
  getVisitorDashboard: () => API.get('requests/dashboard/visitor/'),
  getOwnerDashboard: () => API.get('requests/dashboard/owner/'),
};

export default API;