export const BASE_URL = (
  import.meta.env.VITE_API_URL ||
  "https://backend-production-0b1dda7a.up.railway.app"
).replace(/\/$/, "");

// URL de una imagen guardada en el backend (carpeta /img)
export const imageUrl = (name) => `${BASE_URL}/img/${encodeURIComponent(name)}`;

export async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor. ¿Está encendido el backend?");
  }

  if (!res.ok) {
    let msg = "";
    try { const j = await res.json(); msg = j.message || j.error; } catch { /* sin cuerpo JSON */ }
    throw new Error(msg || `Error ${res.status}`);
  }
  return res.json();
}
