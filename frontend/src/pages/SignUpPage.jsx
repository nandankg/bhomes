import React, { useState, useEffect } from "react";
import LogoImg from '../assets/lightLogo.svg'
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from '../contexts/AuthContext';

const SignUpPage = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        password_confirm: '',
        first_name: '',
        last_name: '',
        phone: '',
        user_type: 'visitor'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    const navigate = useNavigate();
    const location = useLocation();
    const { register, isAuthenticated, user } = useAuth();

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

        // Validation
        if (!formData.username || !formData.email || !formData.password || !formData.password_confirm) {
            setError('Please fill in all required fields');
            setLoading(false);
            return;
        }

        if (formData.password !== formData.password_confirm) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters long');
            setLoading(false);
            return;
        }

        const result = await register(formData);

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
            <div className=" grid md:grid-cols-2 grid-cols-1 px-[5%] py-5 lg:px-[15%] md:py-10">
                <div className="absolute inset-0 bg-center bg-no-repeat bg-cover md:bg-fixed bg-[url('/loginbg.svg')] -z-10"></div>
                {/* Left Side */}
                <div className="left flex flex-col items-center md:items-start">
                    <img src={LogoImg} alt="Logo" className="w-24 h-24 md:mb-4" />
                    <h1 className="text-3xl font-bold text-white mb-2 md:flex hidden">
                        Start Your Journey with Bachelor Homes
                    </h1>
                    <p className="text-lg text-gray-200 mb-6 md:flex hidden">
                        Create an account to discover comfortable stays, connect with communities, and enjoy hassle-free living designed for your lifestyle.
                    </p>
                </div>

                {/* Right Side */}
                <div className="right flex items-center justify-center">
                    <div className="bg-white p-8 md:p-10 w-full md:w-96 flex flex-col justify-center rounded-md">

                        {/* Title */}
                        <h2 className="text-xl font-semibold text-center mb-6">
                            <span className="text-[#520075] font-bold">Sign up</span> your account
                        </h2>

                        {/* Error Message */}
                        {error && (
                            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md text-sm">
                                {error}
                            </div>
                        )}

                        {/* Updated Form */}
                        <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
                            {/* User Type Selection */}
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => setFormData({...formData, user_type: 'visitor'})}
                                    className={`p-2 rounded-md border text-sm font-medium transition ${
                                        formData.user_type === 'visitor' 
                                        ? 'bg-[#520075] text-white border-[#520075]' 
                                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                    }`}
                                    disabled={loading}
                                >
                                    I'm a Visitor
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData({...formData, user_type: 'owner'})}
                                    className={`p-2 rounded-md border text-sm font-medium transition ${
                                        formData.user_type === 'owner' 
                                        ? 'bg-[#520075] text-white border-[#520075]' 
                                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                    }`}
                                    disabled={loading}
                                >
                                    I'm an Owner
                                </button>
                            </div>

                            {/* Username */}
                            <input
                                type="text"
                                name="username"
                                placeholder="Enter your username"
                                value={formData.username}
                                onChange={handleInputChange}
                                disabled={loading}
                                className="border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-50"
                                required
                            />

                            {/* Name Fields */}
                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="text"
                                    name="first_name"
                                    placeholder="First name"
                                    value={formData.first_name}
                                    onChange={handleInputChange}
                                    disabled={loading}
                                    className="border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-50"
                                />
                                <input
                                    type="text"
                                    name="last_name"
                                    placeholder="Last name"
                                    value={formData.last_name}
                                    onChange={handleInputChange}
                                    disabled={loading}
                                    className="border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-50"
                                />
                            </div>

                            {/* Email */}
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleInputChange}
                                disabled={loading}
                                className="border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-50"
                                required
                            />

                            {/* Phone */}
                            <input
                                type="tel"
                                name="phone"
                                placeholder="Enter your phone number"
                                value={formData.phone}
                                onChange={handleInputChange}
                                disabled={loading}
                                className="border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-50"
                            />

                            {/* Password */}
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

                            <input
                                type={showPassword ? "text" : "password"}
                                name="password_confirm"
                                placeholder="Re-enter your password"
                                value={formData.password_confirm}
                                onChange={handleInputChange}
                                disabled={loading}
                                className="border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-purple-400 disabled:opacity-50"
                                required
                            />

                            {/* Show Password */}
                            <div className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    id="showPassword"
                                    className="w-4 h-4"
                                    checked={showPassword}
                                    onChange={() => setShowPassword(!showPassword)}
                                />
                                <label htmlFor="showPassword" className="text-gray-700 text-sm">
                                    Show password
                                </label>
                            </div>

                            {/* Buttons */}
                            <div className="flex space-x-2">
                                <button
                                    type="button"
                                    onClick={() => navigate('/login')}
                                    disabled={loading}
                                    className="flex-1 bg-purple-100 text-[#520075] font-medium py-2 rounded-md hover:bg-purple-200 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Sign in
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-[#520075] text-white font-medium py-2 rounded-md hover:bg-purple-900 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                >
                                    {loading ? (
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    ) : (
                                        'Sign up'
                                    )}
                                </button>
                            </div>
                        </form>

                        {/* Divider */}
                        <div className="flex items-center my-6">
                            <div className="flex-grow h-px bg-gray-300"></div>
                            <span className="px-3 text-gray-500 text-sm">OR</span>
                            <div className="flex-grow h-px bg-gray-300"></div>
                        </div>

                        {/* Google Sign Up */}
                        <button className="flex items-center justify-center border border-gray-300 rounded-md py-2 hover:bg-gray-100 transition">
                            <img
                                src="https://www.svgrepo.com/show/475656/google-color.svg"
                                alt="Google"
                                className="h-5 w-5 mr-2"
                            />
                            <span>Sign up with Google</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignUpPage;
