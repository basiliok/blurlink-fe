import { MsalProvider } from '@azure/msal-react';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { Home, Login, NotFound, Register } from './pages';
import { AuthGuard, GuestGuard } from './guards';
import { DevTools, ToastContainer } from './components';
import { msalInstance } from './config/msal';

export const App = () => {
    return (
        <BrowserRouter>
            <ToastContainer />
            <Routes>
                <Route
                    element={
                        <MsalProvider instance={msalInstance}>
                            <DevTools />
                            <Outlet />
                        </MsalProvider>
                    }
                >
                    <Route element={<GuestGuard />}>
                        <Route path="/" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                    </Route>

                    <Route element={<AuthGuard />}>
                        <Route path="/home" element={<Home />} />
                    </Route>

                    <Route path="*" element={<NotFound />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
};
