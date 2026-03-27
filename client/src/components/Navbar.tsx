import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useCart } from "@/contexts/CartContext";
import { Menu, Pizza, ShoppingCart, User, X, LogOut, LayoutDashboard, ClipboardList } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "./ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Navbar() {
  const { user, isAuthenticated } = useAuth();
  const { totalItems, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [location] = useLocation();
  const logout = trpc.auth.logout.useMutation({
    onSuccess: () => { window.location.href = "/"; },
    onError: () => toast.error("Erro ao sair. Tente novamente."),
  });

  const navLinks = [
    { href: "/", label: "Início" },
    { href: "/cardapio", label: "Cardápio" },
  ];

  const isActive = (href: string) => location === href;

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Pizza className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <span className="font-display font-bold text-lg text-foreground leading-tight block">
                Sabor Supremo
              </span>
              <span className="text-xs text-muted-foreground leading-none">Pizzaria</span>
            </div>
          </Link>

          {/* Links desktop */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? "bg-primary/10 text-primary"
                    : "text-foreground/70 hover:text-foreground hover:bg-gray-100"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Ações direita */}
          <div className="flex items-center gap-2">
            {/* Carrinho */}
            <button
              onClick={openCart}
              className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Abrir carrinho"
            >
              <ShoppingCart className="w-5 h-5 text-foreground/70" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-xs font-bold rounded-full flex items-center justify-center animate-fade-in">
                  {totalItems > 9 ? "9+" : totalItems}
                </span>
              )}
            </button>

            {/* Usuário */}
            {isAuthenticated ? (
              <div className="hidden md:flex items-center gap-1">
                <Link href="/meus-pedidos">
                  <Button variant="ghost" size="sm" className="gap-2 text-sm">
                    <ClipboardList className="w-4 h-4" />
                    Pedidos
                  </Button>
                </Link>
                {user?.role === "admin" && (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm" className="gap-2 text-sm text-primary">
                      <LayoutDashboard className="w-4 h-4" />
                      Admin
                    </Button>
                  </Link>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => logout.mutate()}
                  className="gap-2 text-sm text-muted-foreground"
                >
                  <LogOut className="w-4 h-4" />
                  Sair
                </Button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <a href={getLoginUrl()}>
                  <Button variant="ghost" size="sm" className="gap-2 text-sm">
                    <User className="w-4 h-4" />
                    Entrar
                  </Button>
                </a>
                <a href={getLoginUrl()}>
                  <Button size="sm" className="bg-primary hover:bg-primary/90 text-white gap-2 text-sm">
                    Cadastrar
                  </Button>
                </a>
              </div>
            )}

            {/* Menu mobile */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Menu mobile dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white animate-slide-up">
          <div className="container py-4 flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? "bg-primary/10 text-primary"
                    : "text-foreground/70 hover:bg-gray-100"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-gray-100 pt-2 mt-1">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/meus-pedidos"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm hover:bg-gray-100"
                  >
                    <ClipboardList className="w-4 h-4" /> Meus Pedidos
                  </Link>
                  {user?.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-primary hover:bg-primary/10"
                    >
                      <LayoutDashboard className="w-4 h-4" /> Painel Admin
                    </Link>
                  )}
                  <button
                    onClick={() => { logout.mutate(); setMobileOpen(false); }}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-muted-foreground hover:bg-gray-100 w-full text-left"
                  >
                    <LogOut className="w-4 h-4" /> Sair
                  </button>
                </>
              ) : (
                <a
                  href={getLoginUrl()}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm bg-primary text-white font-medium"
                  onClick={() => setMobileOpen(false)}
                >
                  <User className="w-4 h-4" /> Entrar / Cadastrar
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
