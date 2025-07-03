import React, { useState, useEffect } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import LoginPage from './components/Auth/LoginPage';
import ProtectedRoute from './ProtectedRoute';
import FilmSetupWizard from './FilmSetupWizard';
import { AdminDashboard } from './pages/AdminDashboard';

// Pages
import Home from './pages/Home';
import Videos from './pages/Videos';
import Synopsis from './pages/Synopsis';
import GroupSales from './pages/GroupSales';

// Mock data for layout testing
import sampleMovieConfig from './data/sampleMovieConfig.json';



const App = () => {
  const [movieConfig, setMovieConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Use mock data for testing layout and styling
    setTimeout(() => {
      setMovieConfig(sampleMovieConfig);
      setLoading(false);
    }, 500); // Simulate loading
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg">Loading Litebeem SDK...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="App">
          <Routes>
            {/* Main Showtimes Page */}
            <Route 
              path="/" 
              element={<ShowtimesPage movieConfig={movieConfig} />} 
            />
            
            {/* Login page */}
            <Route 
              path="/login" 
              element={<LoginPage />} 
            />
            
            {/* Protected admin dashboard */}
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            
            {/* Protected film setup wizard */}
            <Route 
              path="/setup" 
              element={
                <ProtectedRoute requireAdmin={true}>
                  <FilmSetupWizard />
                </ProtectedRoute>
              } 
            />
            
            {/* Legacy routes that redirect to main page with navigation */}
            <Route 
              path="/videos" 
              element={<ShowtimesPage movieConfig={movieConfig} />} 
            />
            <Route 
              path="/synopsis" 
              element={<ShowtimesPage movieConfig={movieConfig} />} 
            />
            <Route 
              path="/group-sales" 
              element={<ShowtimesPage movieConfig={movieConfig} />} 
            />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;