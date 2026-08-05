import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const Register: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect /register to single OTP Sign In / Sign Up flow at /login
    navigate('/login', { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 text-xs text-[#808080]">
      Redirecting to Sign In...
    </div>
  );
};
