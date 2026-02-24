import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  MapPin,
  Route as RouteIcon,
  LayoutDashboard,
  LogOut,
  User,
} from "lucide-react";

import { Button } from "../ui/Button";
import Logo from "../Logo/Logo";
import { cn } from "../../lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "../ui/Sheet";
import { useAuth } from "../../context/AuthContext";

const navLinks = [
  { to: "/", label: "Inicio" },
  { to: "/destinos", label: "Destinos", icon: MapPin },
  { to: "/rutas", label: "Rutas", icon: RouteIcon },
  { to: "/mapa", label: "Mapa", icon: MapPin },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const [isMobile, setIsMobile] = useState(false);

  const handleLogout = () => {
    logout();
    setIsMobile(false);
    navigate("/login", { replace: true });
  };

  const NavItem = ({ to, label, icon: Icon }) => (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        pathname === to
          ? "bg-secondary text-secondary-foreground"
          : "text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground"
      )}
      onClick={() => setIsMobile(false)}
    >
      {Icon && <Icon className="h-4 w-4" />}
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-primary/20 bg-primary shadow-sm">
      <div className="container flex h-16 items-center justify-between">
        {/* LOGO */}
        <Link
          to="/"
          onClick={() => setIsMobile(false)}
          className="flex items-center gap-2"
        >
          <Logo />
        </Link>

        {/* DESKTOP NAV */}
        <nav className="hidden md:flex items-center gap-4">
          {navLinks.map((item) => (
            <NavItem key={item.to} {...item} />
          ))}
        </nav>

        {/* DESKTOP AUTH */}
        <div className="hidden md:flex items-center gap-3">
          {!isAuthenticated && (
            <>
              <Button
                variant="ghost"
                asChild
                className="text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <Link to="/login">Iniciar Sesión</Link>
              </Button>

              <Button variant="secondary" asChild>
                <Link to="/register">Registrarse</Link>
              </Button>
            </>
          )}

          {isAuthenticated && (
            <>
              <div className="flex items-center gap-2 text-primary-foreground/80 text-sm">
                <User className="h-4 w-4" />
                {user?.nombre}
              </div>

              <Button
                variant="ghost"
                onClick={handleLogout}
                className="text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <LogOut className="h-4 w-4 mr-1" />
                Cerrar sesión
              </Button>
            </>
          )}
        </div>

        {/* MOBILE */}
        <div className="md:hidden">
          <Sheet open={isMobile} onOpenChange={setIsMobile}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-primary-foreground hover:bg-primary-foreground/10"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>

            <SheetContent
              side="left"
              className="w-72 bg-primary text-primary-foreground border-primary/20 pt-12"
            >
              <nav className="flex flex-col gap-4 px-4">
                {navLinks.map((item) => (
                  <NavItem key={item.to} {...item} />
                ))}

                <div className="border-t border-border pt-4 mt-4 flex flex-col gap-4">
                  {!isAuthenticated && (
                    <>
                      <Button
                        variant="outline"
                        asChild
                        className="bg-transparent border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground"
                      >
                        <Link
                          to="/login"
                          onClick={() => setIsMobile(false)}
                        >
                          Iniciar Sesión
                        </Link>
                      </Button>

                      <Button variant="secondary" asChild>
                        <Link
                          to="/register"
                          onClick={() => setIsMobile(false)}
                        >
                          Registrarse
                        </Link>
                      </Button>
                    </>
                  )}

                  {isAuthenticated && (
                    <>
                      <div className="flex items-center gap-2 text-sm text-primary-foreground/80">
                        <User className="h-4 w-4" />
                        {user?.nombre}
                      </div>

                      <Button
                        variant="outline"
                        onClick={handleLogout}
                        className="bg-transparent border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground"
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        Cerrar sesión
                      </Button>
                    </>
                  )}
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
