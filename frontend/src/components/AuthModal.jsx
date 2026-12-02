import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider.jsx";
import { API_URL } from "../auth/authConstants.js";

export default function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, saveUser, isAuthenticated, getUser, signout } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const user = getUser();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const endpoint = isLogin ? `${API_URL}/login` : `${API_URL}/signup`;
    const payload = isLogin ? { username, password } : { name, username, password };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await response.json();

      if (response.ok) {
        if (isLogin) {
          saveUser(json);
          closeAuthModal();
          setUsername("");
          setPassword("");
        } else {
          setIsLogin(true);
          setName("");
          setPassword("");
          setError("Cuenta creada. Ahora inicia sesión.");
        }
      } else {
        setError(json.body?.error || json.message || "Error de autenticación");
      }
    } catch (err) {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    signout();
    closeAuthModal();
    navigate("/");
  }

  function handleGoOrders() {
    closeAuthModal();
    navigate("/ordenes");
  }

  return (
    <div className="auth-modal__backdrop" onClick={closeAuthModal}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="auth-modal__close" onClick={closeAuthModal} aria-label="Cerrar">
          ✕
        </button>

        {isAuthenticated ? (
          <div className="auth-modal__profile">
            <div className="auth-modal__avatar">
              <svg viewBox="0 0 24 24" width="36" height="36" fill="currentColor">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" />
              </svg>
            </div>

            <h2 className="auth-modal__title">Mi Perfil</h2>
            <p className="auth-modal__subtitle">Cuenta activa en NEXORA</p>

            <div className="auth-modal__info">
              <div className="auth-modal__info-row">
                <span>Nombre</span>
                <strong>{user?.name || "Usuario"}</strong>
              </div>
              <div className="auth-modal__info-row">
                <span>Usuario / Correo</span>
                <strong>{user?.username || "-"}</strong>
              </div>
            </div>

            <div className="auth-modal__actions">
              <button type="button" className="auth-modal__submit" onClick={handleGoOrders}>
                VER MIS ÓRDENES
              </button>
              <button type="button" className="auth-modal__logout" onClick={handleLogout}>
                CERRAR SESIÓN
              </button>
            </div>
          </div>
        ) : (
          <>
            <h2 className="auth-modal__title">{isLogin ? "Iniciar Sesión" : "Crear Cuenta"}</h2>
            <p className="auth-modal__subtitle">
              {isLogin
                ? "Accede a tus órdenes y compras en NEXORA"
                : "Regístrate para gestionar tus pedidos"}
            </p>

            {error && <div className="auth-modal__error">{error}</div>}

            <form className="auth-modal__form" onSubmit={handleSubmit}>
              {!isLogin && (
                <div className="auth-modal__field">
                  <label>Nombre completo</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Carlos Mendoza"
                  />
                </div>
              )}

              <div className="auth-modal__field">
                <label>Usuario o Correo</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="usuario@nexora.com"
                />
              </div>

              <div className="auth-modal__field">
                <label>Contraseña</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <button type="submit" className="auth-modal__submit" disabled={loading}>
                {loading ? "Procesando..." : isLogin ? "INGRESAR" : "REGISTRARME"}
              </button>
            </form>

            <div className="auth-modal__footer">
              {isLogin ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
              <button
                type="button"
                className="auth-modal__switch"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError("");
                }}
              >
                {isLogin ? "Regístrate aquí" : "Inicia sesión"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}