import { Pizza, MapPin, Phone, Clock, Instagram, Facebook } from "lucide-react";
import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-foreground text-white">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Marca */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <Pizza className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="font-display font-bold text-lg block leading-tight">Sabor Supremo</span>
                <span className="text-xs text-gray-400">Pizzaria</span>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              A melhor pizza da sua cidade, feita com ingredientes frescos e muito amor desde 2010.
            </p>
            <div className="flex gap-3 mt-4">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-gray-400 mb-4">
              Navegação
            </h3>
            <ul className="space-y-2">
              {[
                { href: "/", label: "Início" },
                { href: "/cardapio", label: "Cardápio" },
                { href: "/meus-pedidos", label: "Meus Pedidos" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contato */}
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-gray-400 mb-4">
              Contato
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-sm text-gray-400">
                <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <span>Rua das Pizzas, 123<br />Centro, São Paulo - SP</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-400">
                <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                <span>(11) 99999-9999</span>
              </li>
            </ul>
          </div>

          {/* Horários */}
          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-gray-400 mb-4">
              Horários
            </h3>
            <ul className="space-y-2">
              {[
                { day: "Seg – Sex", hours: "18h – 23h" },
                { day: "Sábado", hours: "17h – 00h" },
                { day: "Domingo", hours: "17h – 23h" },
              ].map((item) => (
                <li key={item.day} className="flex items-center gap-2 text-sm text-gray-400">
                  <Clock className="w-4 h-4 text-primary flex-shrink-0" />
                  <span>
                    <span className="text-white">{item.day}:</span> {item.hours}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-gray-500 text-xs">
            © {new Date().getFullYear()} Pizzaria Sabor Supremo. Todos os direitos reservados.
          </p>
          <p className="text-gray-500 text-xs">
            Feito com ❤️ para os amantes de pizza
          </p>
        </div>
      </div>
    </footer>
  );
}
