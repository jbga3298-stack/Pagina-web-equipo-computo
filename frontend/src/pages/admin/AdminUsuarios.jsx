import { useEffect, useState } from "react";
import { useAuth } from "../../auth/AuthProvider.jsx";
import { getUsuarios, cambiarRol } from "../../api/admin.js";

export default function AdminUsuarios() {
  const { getAccessToken, getUser } = useAuth();
  const [usuarios, setUsuarios] = useState(null);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const yo = getUser()?.username;

  useEffect(() => {
    getUsuarios(getAccessToken()).then(setUsuarios).catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const alternarRol = async (u) => {
    const nuevo = u.role === "admin" ? "cliente" : "admin";
    const pregunta = nuevo === "admin"
      ? `¿Dar acceso de administrador a ${u.username}?`
      : `¿Quitar el acceso de administrador a ${u.username}?`;
    if (!window.confirm(pregunta)) return;

    setError("");
    setAviso("");
    try {
      await cambiarRol(getAccessToken(), u.username, nuevo);
      setUsuarios((prev) => prev.map((x) => (x.username === u.username ? { ...x, role: nuevo } : x)));
      setAviso(
        nuevo === "admin"
          ? `${u.username} ya es administrador (verá el panel cuando vuelva a iniciar sesión).`
          : `${u.username} ya no es administrador.`
      );
    } catch (e) {
      setError(e.message);
    }
  };

  if (!usuarios && !error) return <p className="empty">Cargando usuarios...</p>;

  return (
    <>
      {error && <p className="form__error">{error}</p>}
      {aviso && <p className="admin__notice">{aviso}</p>}

      {usuarios && (
        <div className="admin__scroll">
          <table className="atable">
            <thead>
              <tr><th>Nombre</th><th>Correo</th><th>Rol</th><th className="num">Órdenes</th><th>Registro</th><th></th></tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.username}>
                  <td>{u.name}</td>
                  <td>{u.username}</td>
                  <td><span className={`pill ${u.role === "admin" ? "pill--admin" : ""}`}>{u.role === "admin" ? "Admin" : "Cliente"}</span></td>
                  <td className="num">{u.ordenes}</td>
                  <td>{u.created_at ? new Date(u.created_at).toLocaleDateString("es-PE") : ""}</td>
                  <td className="num">
                    <button
                      className="abtn"
                      onClick={() => alternarRol(u)}
                      disabled={u.username === yo}
                      title={u.username === yo ? "No puedes cambiar tu propio rol" : ""}
                    >
                      {u.role === "admin" ? "Quitar admin" : "Hacer admin"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
