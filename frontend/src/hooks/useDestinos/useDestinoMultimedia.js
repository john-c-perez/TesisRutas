import { useState } from "react";
import {
  uploadDestinoMedia,
  deleteDestinoMedia,
} from "../../api/destinos/multimedia";

export function useDestinoMultimedia(onSuccess) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const uploadMedia = async (destinoId, files) => {
    try {
      setLoading(true);
      setError(null);
      await uploadDestinoMedia(destinoId, files);
      if (typeof onSuccess === "function") {
        onSuccess();
      }
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteMedia = async (destinoId, publicId) => {
    try {
      setLoading(true);
      setError(null);
      await deleteDestinoMedia(destinoId, publicId);
      if (typeof onSuccess === "function") {
        onSuccess();
      }
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    uploadMedia,
    deleteMedia,
    loading,
    error,
  };
}
