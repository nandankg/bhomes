import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import AboutUs from './pages/AboutUs';
import AOS from 'aos';
import 'aos/dist/aos.css';
import './App.css';
import OurTeam from './pages/OurTeam';
import PartnetWithUs from './pages/PartnetWithUs';
import ScrollToTop from "./components/ScrollToTop";
import ContactUs from './pages/ContactUs';
import TermsAndConditions from './pages/TermsAndConditions';
import FrequentlyAskedQuestions from './pages/FrequentlyAskedQuestions';
import ShowPG from './pages/ShowPG';
import PGDetails from './pages/PGDetails';
import FlatDetails from './pages/FlatDetails';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import SearchPage from './pages/SearchPage';
import OwnerDashboard from './pages/OwnerDashboard';
import VisitorDashboard from './pages/VisitorDashboard';
import AddProperty from './pages/AddProperty';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';

function App() {

  useEffect(() => {
    AOS.init({
      duration: 2500,
      once: true,
      offset: 120,
    });
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />

        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/team" element={<OurTeam />} />
          <Route path="/partner" element={<PartnetWithUs />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/tandc" element={<TermsAndConditions />} />
          <Route path="/faqs" element={<FrequentlyAskedQuestions />} />

          {/* Search and property routes */}
          <Route path="/search" element={<SearchPage />} />
          <Route path="/showpg/:slug" element={<ShowPG />} />
          <Route path="/showpg/:slug/pg/:id" element={<PGDetails />} />
          <Route path="/showpg/:slug/flat/:id" element={<FlatDetails />} />

          {/* Authentication routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />

          {/* Protected Dashboard routes */}
          <Route 
            path="/owner-dashboard" 
            element={
              <ProtectedRoute requiredUserType="owner">
                <OwnerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/add-property" 
            element={
              <ProtectedRoute requiredUserType="owner">
                <AddProperty />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/visitor-dashboard" 
            element={
              <ProtectedRoute requiredUserType="visitor">
                <VisitorDashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
