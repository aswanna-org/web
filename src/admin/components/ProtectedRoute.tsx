import React, { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAuthModal } from '../../context/AuthModalContext';
import AgroLoader from '../../components/common/AgroLoader';
import { isAdminRole } from '../../utils/roles';

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { openLoginModal } = useAuthModal();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      openLoginModal();
    }
  }, [isLoading, isAuthenticated, openLoginModal]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <AgroLoader />
      </div>
    );
  }

  // Only users with an administrative role can access the admin dashboard
  if (!isAuthenticated || !isAdminRole(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

