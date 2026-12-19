import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';

const ProtectedRoute: React.FC = () => {
    const location = useLocation();
    const user = useSelector((state: RootState) => state.user.user);

    return user ? <Outlet /> : <Navigate to="/auth" state={{ from: location.pathname }} replace />;
};

export default ProtectedRoute;