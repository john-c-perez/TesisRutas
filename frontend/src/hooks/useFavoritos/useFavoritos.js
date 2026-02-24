import { useState } from "react";
import {
  addFavoritePOI,
  removeFavoritePOI,
} from "../../api/usuarios/favoritos";
import { useAuth } from "../../context/AuthContext";

export function useFavoritos() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const isFavorito = (poiId) => {
    return user?.favoritos?.includes(poiId);
  };

  const toggleFavorito = async (poiId, isCurrentlyFavorite) => {
    if (!user) return;

    try {
      setLoading(true);

      if (isCurrentlyFavorite) {
        await removeFavoritePOI(user.id, poiId);
      } else {
        await addFavoritePOI(user.id, poiId);
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    isFavorito,
    toggleFavorito,
    loading,
  };
}
