import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Toast from "./components/Toast.jsx";
import AuthModal from "./components/AuthModal.jsx";
import { useAuth } from "./auth/AuthProvider.jsx";
import Inicio from "./pages/Inicio.jsx";
import Carrito from "./pages/Carrito.jsx";
import Checkout from "./pages/Checkout.jsx";
import Ordenes from "./pages/Ordenes.jsx";
import AdminLayout from "./pages/admin/AdminLayout.jsx";
import AdminResumen from "./pages/admin/AdminResumen.jsx";
import AdminOrdenes from "./pages/admin/AdminOrdenes.jsx";
import AdminProductos from "./pages/admin/AdminProductos.jsx";
import AdminUsuarios from "./pages/admin/AdminUsuarios.jsx";

function ProtectedRoute({ children }) {
  const { isAuthenticated, openAuthModal } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      openAuthModal();
    }
  }, [isAuthenticated, openAuthModal]);

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
}

// Solo entra quien tiene rol de administrador.
// (Esto solo oculta la pantalla; la seguridad real la hace el backend en /api/admin.)
function AdminRoute({ children }) {
  const { isAuthenticated, getUser, openAuthModal } = useAuth();
  const isAdmin = getUser()?.role === "admin";

  useEffect(() => {
    if (!isAuthenticated) {
      openAuthModal();
    }
  }, [isAuthenticated, openAuthModal]);

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  const { pathname } = useLocation();
  const enPanelAdmin = pathname.startsWith("/admin");

  return (
    <>
      <Navbar />
      <main id="inicio">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/checkout" element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route path="/ordenes"element={
              <ProtectedRoute>
                <Ordenes />
              </ProtectedRoute>
            }
          />
          <Route path="/admin" element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<AdminResumen />} />
            <Route path="ordenes" element={<AdminOrdenes />} />
            <Route path="productos" element={<AdminProductos />} />
            <Route path="usuarios" element={<AdminUsuarios />} />
          </Route>
        </Routes>
      </main>
      {!enPanelAdmin && <Footer />}
      <Toast />
      <AuthModal />
    </>
  );
}