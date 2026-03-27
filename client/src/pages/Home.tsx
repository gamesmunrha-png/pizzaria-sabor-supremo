import { trpc } from "@/lib/trpc";
import {
  ChevronRight,
  Clock,
  MapPin,
  Pizza,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { Link } from "wouter";
import PizzaCard from "@/components/PizzaCard";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1600&q=80&auto=format&fit=crop";

const STATS = [
  { icon: Star, value: "4.9", label: "Avaliação média" },
  { icon: Pizza, value: "50+", label: "Sabores no cardápio" },
  { icon: Truck, value: "30min", label: "Entrega rápida" },
  { icon: ShieldCheck, value: "100%", label: "Ingredientes frescos" },
];

export default function Home() {
  const { data: featuredPizzas, isLoading: loadingPizzas } = trpc.pizza.featured.useQuery();
  const { data: reviews, isLoading: loadingReviews } = trpc.review.list.useQuery();
  const { openCart } = useCart();

  return (
    <div className="min-h-screen">
      {/* ============================================================
          HERO SECTION
          ============================================================ */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <img
            src={HERO_IMAGE}
            alt="Pizza deliciosa"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-hero-overlay" />
        </div>

        {/* Conteúdo */}
        <div className="relative z-10 container text-center text-white py-20">
          <div className="inline-flex items-center gap-2 bg-primary/90 backdrop-blur-sm text-white text-sm font-medium px-4 py-2 rounded-full mb-6 animate-fade-in">
            <Pizza className="w-4 h-4" />
            Entrega em até 30 minutos
          </div>

          <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl text-white leading-tight mb-6 animate-slide-up">
            A Melhor Pizza
            <br />
            <span className="text-primary">da Sua Cidade</span>
          </h1>

          <p className="text-lg sm:text-xl text-white/85 max-w-2xl mx-auto mb-10 animate-slide-up leading-relaxed">
            Pizzas artesanais feitas com ingredientes frescos, massa crocante e
            muito sabor. Peça agora e receba quentinho na sua porta!
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
            <Link href="/cardapio">
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-white font-bold px-8 h-14 text-base shadow-brand-lg gap-2"
              >
                <Pizza className="w-5 h-5" />
                Ver Cardápio
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              onClick={openCart}
              className="bg-white/10 border-white/30 text-white hover:bg-white/20 backdrop-blur-sm font-semibold px-8 h-14 text-base"
            >
              Ver Carrinho
            </Button>
          </div>

          {/* Info rápida */}
          <div className="flex flex-wrap justify-center gap-6 mt-12 text-white/80 text-sm">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              <span>Aberto agora: 18h – 23h</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              <span>São Paulo – SP</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-primary" />
              <span>Taxa de entrega: R$ 5,00</span>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/60 text-xs animate-bounce-subtle">
          <span>Role para ver mais</span>
          <div className="w-0.5 h-8 bg-white/30 rounded-full" />
        </div>
      </section>

      {/* ============================================================
          ESTATÍSTICAS
          ============================================================ */}
      <section className="bg-foreground text-white py-12">
        <div className="container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {STATS.map(({ icon: Icon, value, label }) => (
              <div key={label} className="text-center">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <p className="font-display font-bold text-3xl text-white">{value}</p>
                <p className="text-gray-400 text-sm mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          PIZZAS EM DESTAQUE
          ============================================================ */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 text-primary text-sm font-semibold mb-3">
              <Star className="w-4 h-4 fill-primary" />
              Mais Pedidas
            </div>
            <h2 className="font-display font-bold text-4xl text-foreground mb-4">
              Pizzas em Destaque
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              As favoritas dos nossos clientes, preparadas com ingredientes
              selecionados e muito carinho.
            </p>
          </div>

          {loadingPizzas ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-80 animate-pulse" />
              ))}
            </div>
          ) : featuredPizzas && featuredPizzas.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredPizzas.map((pizza) => (
                <PizzaCard
                  key={pizza.id}
                  id={pizza.id}
                  name={pizza.name}
                  description={pizza.description}
                  imageUrl={pizza.imageUrl}
                  priceSmall={pizza.priceSmall}
                  priceMedium={pizza.priceMedium}
                  priceLarge={pizza.priceLarge}
                  isFeatured={pizza.isFeatured}
                  category={pizza.category}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Pizza className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p>Cardápio em breve! Volte mais tarde.</p>
            </div>
          )}

          <div className="text-center mt-10">
            <Link href="/cardapio">
              <Button
                variant="outline"
                size="lg"
                className="border-primary text-primary hover:bg-primary hover:text-white gap-2 font-semibold"
              >
                Ver Cardápio Completo
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================
          COMO FUNCIONA
          ============================================================ */}
      <section className="py-20 bg-accent/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-4xl text-foreground mb-4">
              Como Funciona?
            </h2>
            <p className="text-muted-foreground">
              Pedir sua pizza favorita nunca foi tão fácil
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                icon: Pizza,
                title: "Escolha sua Pizza",
                desc: "Navegue pelo nosso cardápio e escolha os sabores que mais te agrada.",
              },
              {
                step: "02",
                icon: ShieldCheck,
                title: "Confirme o Pedido",
                desc: "Informe seu endereço e escolha a forma de pagamento preferida.",
              },
              {
                step: "03",
                icon: Truck,
                title: "Receba em Casa",
                desc: "Acompanhe seu pedido em tempo real e receba quentinho na porta.",
              },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="text-center group">
                <div className="relative inline-flex mb-6">
                  <div className="w-20 h-20 bg-white rounded-2xl shadow-sm flex items-center justify-center group-hover:shadow-brand transition-shadow">
                    <Icon className="w-10 h-10 text-primary" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-7 h-7 bg-primary text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {step}
                  </span>
                </div>
                <h3 className="font-display font-bold text-xl text-foreground mb-2">{title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          AVALIAÇÕES
          ============================================================ */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 text-primary text-sm font-semibold mb-3">
              <Star className="w-4 h-4 fill-primary" />
              Depoimentos
            </div>
            <h2 className="font-display font-bold text-4xl text-foreground mb-4">
              O Que Nossos Clientes Dizem
            </h2>
          </div>

          {loadingReviews ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-40 animate-pulse" />
              ))}
            </div>
          ) : reviews && reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.slice(0, 6).map((review) => (
                <div
                  key={review.id}
                  className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-brand transition-shadow"
                >
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4 italic">
                    "{review.comment}"
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-primary font-bold text-sm">
                        {review.userName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-foreground">{review.userName}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(review.createdAt).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Avaliações estáticas de fallback */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { name: "Maria Silva", rating: 5, comment: "Pizza incrível! Massa crocante, recheio generoso e entrega super rápida. Com certeza vou pedir de novo!" },
                { name: "João Santos", rating: 5, comment: "Melhor pizzaria da cidade! Já pedi várias vezes e nunca decepcionou. A Calabresa é sensacional." },
                { name: "Ana Costa", rating: 4, comment: "Ótima qualidade e preço justo. O atendimento é excelente e a pizza chegou quentinha. Recomendo!" },
              ].map((r) => (
                <div key={r.name} className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-brand transition-shadow">
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < r.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}`} />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4 italic">"{r.comment}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-primary font-bold text-sm">{r.name.charAt(0)}</span>
                    </div>
                    <p className="font-semibold text-sm text-foreground">{r.name}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============================================================
          CTA FINAL
          ============================================================ */}
      <section className="py-20 bg-brand-gradient text-white">
        <div className="container text-center">
          <h2 className="font-display font-bold text-4xl sm:text-5xl text-white mb-4">
            Pronto para Pedir?
          </h2>
          <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
            Monte seu pedido agora e receba a melhor pizza da cidade em até 30 minutos!
          </p>
          <Link href="/cardapio">
            <Button
              size="lg"
              className="bg-white text-primary hover:bg-white/90 font-bold px-10 h-14 text-base gap-2 shadow-lg"
            >
              <Pizza className="w-5 h-5" />
              Fazer Pedido Agora
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
