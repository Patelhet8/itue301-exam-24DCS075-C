import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, role }) {
  const auth = useAuth();
  if (!auth.token) return <Navigate to="/" replace />;
  if (role && auth.role !== role) {
    return <Navigate to={auth.role === 'agent' ? '/agent' : '/dashboard'} replace />;
  }
  return children;
}
