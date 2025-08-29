import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

const PublicRoute = ({ children }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isAuthenticated()) {
    // Redirect authenticated users to their dashboard
    const redirectPath = user.role === 'jobseeker' ? '/jobseeker' : '/employer';
    return <Navigate to={redirectPath} replace />;
  }

  return children;
};

export default PublicRoute;
