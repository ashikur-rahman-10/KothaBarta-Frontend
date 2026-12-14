import React, { lazy, Suspense } from "react";
import Splash from "./Components/Splash";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import PrivateRoute from "./Components/PrivateRoute";
import LanguageProvider from "./i18n/LanguageProvider";
import ConfirmProvider from "./Providers/ConfirmProvider";
import AuthProvider from "./Providers/AuthProvider";
import ThemeProvider from "./Providers/ThemeProvider";
import "./index.css";

// page gulo alada file-e, jate shurur load druto hoy
const Chat = lazy(() => import("./Pages/Chat/Chat"));
const Login = lazy(() => import("./Pages/Login/Login"));
const Register = lazy(() => import("./Pages/Register/Register"));

const page = (node) => <Suspense fallback={<Splash />}>{node}</Suspense>;

const router = createBrowserRouter([
    {
        path: "/",
        element: (
            <PrivateRoute>{page(<Chat />)}</PrivateRoute>
        ),
    },
    { path: "/login", element: page(<Login />) },
    { path: "/register", element: page(<Register />) },
]);

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <LanguageProvider>
            <ThemeProvider>
                <ConfirmProvider>
                    <AuthProvider>
                        <RouterProvider router={router} />
                    </AuthProvider>
                </ConfirmProvider>
            </ThemeProvider>
        </LanguageProvider>
    </React.StrictMode>
);
