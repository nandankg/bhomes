import React, { useState, useEffect } from "react";
import LogoImg from '../assets/lightLogo.svg'
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from '../contexts/AuthContext';

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated, user } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated && user) {
      const redirectPath = location.state?.from?.pathname || 
        (user.user_type === 'owner' ? '/owner-dashboard' : '/visitor-dashboard');
      navigate(redirectPath, { replace: true });
    }
  }, [isAuthenticated, user, navigate, location]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.username || !formData.password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    const result = await login(formData);

    if (result.success) {
      const redirectPath = location.state?.from?.pathname || 
        (result.user.user_type === 'owner' ? '/owner-dashboard' : '/visitor-dashboard');
      navigate(redirectPath, { replace: true });
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };
  return (
    <div className="relative min-h-screen flex items-center justify-center">
      <div className="absolute inset-0 bg-cover bg-center bg-[url('/loginbg.svg')] grid md:grid-cols-2 grid-cols-1 px-[5%] py-5 lg:px-[15%] md:py-20">
        <div className="left flex flex-col items-center md:items-start">
          <img src={LogoImg} alt="Logo" className="w-24 h-24 md:mb-4" />
          <h1 className="text-3xl font-bold text-white mb-2 md:flex hidden">Find Your Perfect Stay with Bachelor Homes</h1>
          <p className="text-lg text-gray-200 mb-6 md:flex hidden">Sign in with your email to explore exclusive accommodations tailored for students and working professionals.</p>
        </div>
        <div className="right flex items-center justify-center">
          <div className="bg-white p-8 md:p-10 w-full md:w-96 flex flex-col justify-center rounded-md">
            <h2 className="text-xl font-semibold text-center mb-6">
              <span className="text-[#520075] font-bold">Login</span> your account
            </h2>

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md text-sm">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
              <input
                type="text"
                name="username"
                placeholder="Enter your username or email"
                value={formData.username}
                onChange={handleInputChange}
                disabled={loading}
                className="border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-50"
                required
              />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleInputChange}
                disabled={loading}
                className="border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-50"
                required
              />
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="showPassword"
                  className="w-4 h-4"
                  checked={showPassword}
                  onChange={() => setShowPassword(!showPassword)}
                  disabled={loading}
                />
                <label htmlFor="showPassword" className="text-gray-700 text-sm">
                  Show password
                </label>
              </div>

              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => navigate('/signup')}
                  disabled={loading}
                  className="flex-1 bg-purple-100 text-[#520075] font-medium py-2 rounded-md hover:bg-purple-200 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Sign up
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-[#520075] text-white font-medium py-2 rounded-md hover:bg-purple-900 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    'Sign in'
                  )}
                </button>
              </div>
            </form>

            {/* Or Divider */}
            <div className="flex items-center my-6">
              <div className="flex-grow h-px bg-gray-300"></div>
              <span className="px-3 text-gray-500 text-sm">OR</span>
              <div className="flex-grow h-px bg-gray-300"></div>
            </div>

            {/* Google Sign In */}
            <button className="flex items-center justify-center border border-gray-300 rounded-md py-2 hover:bg-gray-100 transition">
              <img
                src="https://www.svgrepo.com/show/475656/google-color.svg"
                alt="Google"
                className="h-5 w-5 mr-2"
              />
              <span>Sign in with Google</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
