import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout/MainLayout";
import Home from "../../pages/Home/Home";
import Login from "../../pages/auth/Login/Login";
import Register from "../../pages/auth/Register/Register";
import Dashboard from "../../pages/usuario/Dashboard/Dashboard";
import ProtectedRoute from "../ProtectedRoute";
import DestinosList from "../../pages/destinos/DestinosList/DestinosList";

import Rutas from "../../pages/rutas/Rutas";
import RutaDetalle from "../../pages/rutas/RutaDetalle/RutaDetalle";
import GenerarRutaDesdePOI from "../../pages/rutas/GenerarDesdePOI/GenerarRutaDesdePOI";
import CrearDestino from "../../pages/destinos/CrearDestino/CrearDestino";
import EditarDestino from "../../pages/destinos/EditarDestino/EditarDestino";

import RutasAdminList from "../../pages/rutas/Admin/RutasAdminList";
import CrearRuta from "../../pages/rutas/Admin/CrearRuta";
import EditarRuta from "../../pages/rutas/Admin/EditarRuta";
import MapaPage from "../../features/mapa/pages/MapaPage";
import DestinoDetalle from "../../pages/destinos/DestinoDetalle/DestinoDetalle";
import UsuariosAdmin from "../../pages/admin/UsuariosAdmin";
import Perfil from "../../pages/usuario/Perfil/Perfil";


export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          {/* HOME */}
          <Route path="/" element={<Home />} />

          {/* AUTH */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* DASHBOARD: cualquier usuario autenticado */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["visitante", "editor", "administrador"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* DESTINOS (GET público en backend) */}
          <Route path="/destinos" element={<DestinosList />} />
          <Route path="/destinos/:id" element={<DestinoDetalle />} />
          <Route
            path="/admin/destinos/crear"
            element={
              <ProtectedRoute allowedRoles={["editor", "administrador"]}>
                <CrearDestino />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/destinos/editar/:id"
            element={
              <ProtectedRoute allowedRoles={["editor", "administrador"]}>
                <EditarDestino />
              </ProtectedRoute>
            }
          />

          {/* RUTAS PÚBLICAS */}
          <Route path="/rutas" element={<Rutas  />} />
          <Route path="/rutas/:id" element={<RutaDetalle />} />
          <Route path="/rutas/generar-desde-poi" element={<GenerarRutaDesdePOI />} />

          {/* CRUD RUTAS: editor + administrador */}
          <Route
            path="/admin/rutas"
            element={
              <ProtectedRoute allowedRoles={["editor", "administrador"]}>
                <RutasAdminList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/rutas/crear"
            element={
              <ProtectedRoute allowedRoles={["editor", "administrador"]}>
                <CrearRuta />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/rutas/editar/:id"
            element={
              <ProtectedRoute allowedRoles={["editor", "administrador"]}>
                <EditarRuta />
              </ProtectedRoute>
            }
          />

          <Route path="/mapa" element={<MapaPage />} />

          <Route
            path="/admin/usuarios"
            element={
              <ProtectedRoute allowedRoles={["administrador"]}>
                <UsuariosAdmin />
              </ProtectedRoute>
            }
          />

          <Route
            path="/perfil"
            element={
              <ProtectedRoute allowedRoles={["visitante", "editor", "administrador"]}>
                <Perfil />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
