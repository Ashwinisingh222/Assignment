import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import PublicRoute from './components/auth/PublicRoute';

// Layout Components
import Layout from './components/layout/Layout';

// Public Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Protected Pages - Job Seeker
import JobSeekerDashboard from './pages/jobseeker/Dashboard';
import JobSeekerProfile from './pages/jobseeker/Profile';
import JobListings from './pages/jobseeker/JobListings';
import JobDetail from './pages/jobseeker/JobDetail';
import JobSeekerApplications from './pages/jobseeker/Applications';

// Protected Pages - Employer
import EmployerDashboard from './pages/employer/Dashboard';
import EmployerProfile from './pages/employer/Profile';
import PostJob from './pages/employer/PostJob';
import EmployerJobs from './pages/employer/Jobs';
import EmployerApplications from './pages/employer/Applications';
import JobSeekerProfiles from './pages/employer/JobSeekerProfiles';

// Loading Component
import LoadingSpinner from './components/common/LoadingSpinner';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      {/* Protected Routes - Job Seeker */}
      <Route
        path="/jobseeker"
        element={
          <ProtectedRoute allowedRoles={['jobseeker']}>
            <Layout>
              <JobSeekerDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/jobseeker/profile"
        element={
          <ProtectedRoute allowedRoles={['jobseeker']}>
            <Layout>
              <JobSeekerProfile />
            </Layout>
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/jobseeker/jobs"
        element={
          <ProtectedRoute allowedRoles={['jobseeker']}>
            <Layout>
              <JobListings />
            </Layout>
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/jobseeker/jobs/:id"
        element={
          <ProtectedRoute allowedRoles={['jobseeker']}>
            <Layout>
              <JobDetail />
            </Layout>
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/jobseeker/applications"
        element={
          <ProtectedRoute allowedRoles={['jobseeker']}>
            <Layout>
              <JobSeekerApplications />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Protected Routes - Employer */}
      <Route
        path="/employer"
        element={
          <ProtectedRoute allowedRoles={['employer']}>
            <Layout>
              <EmployerDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/employer/profile"
        element={
          <ProtectedRoute allowedRoles={['employer']}>
            <Layout>
              <EmployerProfile />
            </Layout>
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/employer/post-job"
        element={
          <ProtectedRoute allowedRoles={['employer']}>
            <Layout>
              <PostJob />
            </Layout>
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/employer/jobs"
        element={
          <ProtectedRoute allowedRoles={['employer']}>
            <Layout>
              <EmployerJobs />
            </Layout>
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/employer/applications"
        element={
          <ProtectedRoute allowedRoles={['employer']}>
            <Layout>
              <EmployerApplications />
            </Layout>
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/employer/jobseekers"
        element={
          <ProtectedRoute allowedRoles={['employer']}>
            <Layout>
              <JobSeekerProfiles />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Redirect based on user role */}
      <Route
        path="/dashboard"
        element={
          user ? (
            user.role === 'jobseeker' ? (
              <Navigate to="/jobseeker" replace />
            ) : (
              <Navigate to="/employer" replace />
            )
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* 404 Route */}
      <Route
        path="*"
        element={
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
              <p className="text-xl text-gray-600 mb-8">Page not found</p>
              <button
                onClick={() => window.history.back()}
                className="btn btn-primary"
              >
                Go Back
              </button>
            </div>
          </div>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <AppRoutes />
      </div>
    </AuthProvider>
  );
}

export default App;
