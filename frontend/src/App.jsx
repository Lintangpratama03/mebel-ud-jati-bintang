import { useEffect, useState } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./modules/auth/AuthContext";
import { FloatingWhatsApp, PublicFooter, PublicHeader } from "./modules/components";
import { apiFetch } from "./modules/api";
import {
  AboutPage,
  AccountPage,
  AdminCategoriesPage,
  AdminDashboardPage,
  AdminLayout,
  AdminPaymentMethodsPage,
  AdminProductsPage,
  AdminReviewsPage,
  AdminTestimonialsPage,
  AdminAboutSectionsPage,
  AdminSettingsPage,
  CatalogPage,
  LandingPage,
  LoginPage,
  PaymentMethodsPage,
  ProductDetailPage,
  RegisterPage,
} from "./pages";

function Layout() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    apiFetch("/public/settings")
      .then((result) => setSettings(result.data))
      .catch(() => null);
  }, []);

  return (
    <div>
      <PublicHeader settings={settings} />
      <main>
        <Outlet context={{ settings }} />
      </main>
      <PublicFooter settings={settings} />
      <FloatingWhatsApp settings={settings} />
    </div>
  );
}

function ScrollToTop() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);
  return null;
}

function AdminGuard() {
  const { user, loading } = useAuth();
  if (loading) return <div className="container-app py-20">Memuat...</div>;
  if (!user || user.role !== "admin") return <Navigate to="/login" replace />;
  return <Outlet />;
}

function UserGuard() {
  const { user, loading } = useAuth();
  if (loading) return <div className="container-app py-20">Memuat...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/catalog/:slug" element={<ProductDetailPage />} />
          <Route path="/payment-methods" element={<PaymentMethodsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<UserGuard />}>
            <Route path="/account" element={<AccountPage />} />
          </Route>
        </Route>

        <Route element={<AdminGuard />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
            <Route path="payment-methods" element={<AdminPaymentMethodsPage />} />
            <Route path="testimonials" element={<AdminTestimonialsPage />} />
            <Route path="about-sections" element={<AdminAboutSectionsPage />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}
