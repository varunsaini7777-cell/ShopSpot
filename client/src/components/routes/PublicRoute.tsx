import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';

const PublicRoute: React.FC = () => {
  const location = useLocation();
  const user = useSelector((state: RootState) => state.user.user);

  return user ? <Navigate to={location.state?.from || "/"} replace /> : <Outlet />;
};

export default PublicRoute;
