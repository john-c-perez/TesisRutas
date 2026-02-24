import { useContext } from "react";
import { DestinosContext } from "./DestinosContext";

export function useDestinosContext() {
  const context = useContext(DestinosContext);

  if (!context) {
    throw new Error(
      "useDestinosContext debe usarse dentro de DestinosProvider"
    );
  }

  return context;
}
