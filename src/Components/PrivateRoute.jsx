import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import Splash from "./Splash";
import useAuth from "../Hooks/useAuth";

const PrivateRoute = ({ children }) => {
    const { fbUser, user, loading } = useAuth();
    const location = useLocation();

    if (loading) return <Splash />;
    if (!fbUser || !user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    return children;
};

export default PrivateRoute;
