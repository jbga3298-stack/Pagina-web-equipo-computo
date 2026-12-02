import { API_URL } from "../auth/authConstants";

export async function fetchUserFavorites(accessToken) {
  const res = await fetch(`${API_URL}/favorites`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!res.ok) throw new Error("No se pudieron cargar los favoritos");
  const data = await res.json();
  return data.body || [];
}

export async function toggleUserFavorite(accessToken, itemId) {
  const res = await fetch(`${API_URL}/favorites/toggle`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ itemId }),
  });
  if (!res.ok) throw new Error("Error al actualizar favorito");
  return res.json();
}