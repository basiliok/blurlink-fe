import { InteractionStatus } from '@azure/msal-browser';
import { useIsAuthenticated, useMsal } from '@azure/msal-react';
import { Navigate, Outlet } from 'react-router-dom';
import { Loading } from '../components';

export const GuestGuard = () => {
    const { inProgress } = useMsal();
    const isAuthenticated = useIsAuthenticated();
    const isSessionLoading =
        inProgress === InteractionStatus.Startup || inProgress === InteractionStatus.HandleRedirect;

    if (isSessionLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <Loading color="#D1D7E0" />
            </div>
        );
    }

    if (isAuthenticated) return <Navigate to="/home" replace />;

    return <Outlet />;
};
