import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Layout from "./components/Layout";
import { useAuth } from "./context/AuthContext";
import { Login, Register, ForgotPassword } from "./pages/Auth";
import {
  CustomerDashboard, OwnerDashboard, MenuPage, CartPage, OrdersPage,
  OwnerFoods, CategoriesPage, DailyMenu, PaymentsPage,
  NotificationsPage, ProfilePage, ReportsPage,
} from "./pages/Pages";

function PortalRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === "owner" ? "/owner" : "/customer"} replace />;
}

function ProtectedPortal({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={user.role === "owner" ? "/owner" : "/customer"} replace />;
  return children;
}

function LoginRedirect() {
  const { user } = useAuth();
  return user ? <PortalRedirect /> : <Login />;
}

export default function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      <Routes>
        <Route path="/" element={<PortalRedirect />} />
        <Route path="/login" element={<LoginRedirect />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/customer" element={<ProtectedPortal role="customer"><Layout portal="customer" /></ProtectedPortal>}>
          <Route index element={<CustomerDashboard />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route path="/owner" element={<ProtectedPortal role="owner"><Layout portal="owner" /></ProtectedPortal>}>
          <Route index element={<OwnerDashboard />} />
          <Route path="orders" element={<OrdersPage owner />} />
          <Route path="foods" element={<OwnerFoods />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="menu" element={<DailyMenu />} />
          <Route path="payments" element={<PaymentsPage owner />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route path="/app/*" element={<PortalRedirect />} />
        <Route path="*" element={<PortalRedirect />} />
      </Routes>
    </>
  );
}
