import React from 'react';
import { Navigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';

interface Props {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<Props> = ({ children }) => {
  const { isSignedIn } = useUser() as any;
  if (!isSignedIn) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

export default ProtectedRoute;