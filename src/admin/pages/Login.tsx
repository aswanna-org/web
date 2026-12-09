import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAuthModal } from '../../context/AuthModalContext';
import AgroLoader from '../../components/common/AgroLoader';
import SEO from '../../components/common/SEO';
import { isAdminRole } from '../../utils/roles';

export default function Login() {
  const { user, isAuthenticated } = useAuth();
  const { openLoginModal } = useAuthModal();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      if (isAdminRole(user?.role)) {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } else {
      navigate('/', { replace: true });
      openLoginModal();
    }
  }, [isAuthenticated, user, navigate, openLoginModal]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <SEO title="Admin Login | Aswanna" noindex={true} />
      <AgroLoader />
    </div>
  );
}

