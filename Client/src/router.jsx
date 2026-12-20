import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
const LoginPage = lazy(() => import("./pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("./pages/auth/RegisterPage"));
const AuthLayout = lazy(() => import("./layouts/AuthLayout"));
const HomePage = lazy(() => import("./pages/home/HomePage"));
const ServiceDetailsPage = lazy(() => import("./pages/services/ServiceDetailsPage"));
const DashboardPage = lazy(() => import("./pages/dashboard/DashboardPage"));
const MyServicesPage = lazy(() => import("./pages/dashboard/MyServicesPage"));
const CreateServicePage = lazy(() => import("./pages/dashboard/CreateServicePage"));
const MyBookingsPage = lazy(() => import("./pages/dashboard/MyBookingsPage"));
const SettingsPage = lazy(() => import("./pages/dashboard/SettingsPage"));
const ServicesPage = lazy(() => import("./pages/services/ServicesPage"));
const EditServicePage = lazy(() => import("./pages/dashboard/EditServicePage"));
import ProtectedRoute from "./components/ProtectedRoute";
import { useLanguage } from "./context/LanguageContext";
const ForgotPasswordPage = lazy(() => import("./pages/auth/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./pages/auth/ResetPasswordPage"));

const NotFoundPage = () => {
  const { t } = useLanguage();

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh" }}>
      <h1 style={{ fontSize: "3rem", fontWeight: "bold" }}>404</h1>
      <p style={{ fontSize: "1.5rem" }}>{t("Oops! The page you are looking for does not exist.")}</p>
      <a href="/" style={{ marginTop: "1rem", color: "blue", textDecoration: "underline" }}>{t("Go back Home")}</a>
    </div>
  );
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
  },
  {
    path: "/services",
    element: <ServicesPage />,
  },
  {
    path: "/services/:id",
    element: <ServiceDetailsPage />,
  },
  {
    path: "/auth",
    element: <AuthLayout />,
    children: [
      {
        path: "login",
        element: <LoginPage />,
      },
      {
        path: "register",
        element: <RegisterPage />,
      },
      {
        path: "forgot-password",
        element: <ForgotPasswordPage />,
      },
      {
        path: "reset-password/:token",
        element: <ResetPasswordPage />,
      },
    ],
  },
  {
    path: "/dashboard",
    // element: <MainLayout />,
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: "services",
        element: <MyServicesPage />,
      },
      {
        path: "services/new",
        element: <CreateServicePage />,
      },
      {
        path: "bookings",
        element: <MyBookingsPage />,
      },
      {
        path: "settings",
        element: <SettingsPage />
      },
      {
        path: "services/edit/:id",
        element: <EditServicePage />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);

export default router;
