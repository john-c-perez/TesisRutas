import { Outlet } from "react-router-dom";

import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import { Toaster } from "../../components/ui/Toaster"; // si no existe luego lo generamos
import DestinosProvider from "../../context/DestinosContext/DestinosProvider";

export default function MainLayout() {
  return (
    <DestinosProvider>
      <div className="min-h-screen bg-background font-body antialiased">
        {/* <head> equivalente para Vite → cargamos fuentes en index.html */}
        <div className="relative flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">
            <Outlet />
          </main>
          <Footer />
        </div>
        <Toaster />
      </div>
    </DestinosProvider>
  );
}
