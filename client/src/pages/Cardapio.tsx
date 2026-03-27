import PizzaCard from "@/components/PizzaCard";
import { trpc } from "@/lib/trpc";
import { Pizza, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";

const CATEGORIES = ["Todas", "Tradicional", "Especial", "Premium", "Vegana"];

export default function Cardapio() {
  const { data: pizzas, isLoading } = trpc.pizza.list.useQuery();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Todas");

  const filtered = useMemo(() => {
    if (!pizzas) return [];
    return pizzas.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase());
      const matchCategory =
        activeCategory === "Todas" ||
        p.category.toLowerCase() === activeCategory.toLowerCase();
      return matchSearch && matchCategory;
    });
  }, [pizzas, search, activeCategory]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header da página */}
      <div className="bg-brand-gradient text-white py-16">
        <div className="container text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white text-sm font-medium px-4 py-2 rounded-full mb-4">
            <Pizza className="w-4 h-4" />
            Cardápio Completo
          </div>
          <h1 className="font-display font-bold text-4xl sm:text-5xl text-white mb-4">
            Nossas Pizzas
          </h1>
          <p className="text-white/80 text-lg max-w-xl mx-auto">
            Mais de 50 sabores para você escolher. Selecione o tamanho e adicione ao carrinho!
          </p>
        </div>
      </div>

      <div className="container py-10">
        {/* Barra de busca e filtros */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar pizza por nome ou ingrediente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-11"
            />
          </div>
        </div>

        {/* Filtros de categoria */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat
                  ? "bg-primary text-white shadow-sm"
                  : "bg-white border border-gray-200 text-muted-foreground hover:border-primary/50 hover:text-primary"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid de pizzas */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-gray-100 rounded-2xl h-80 animate-pulse" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <>
            <p className="text-sm text-muted-foreground mb-4">
              {filtered.length} {filtered.length === 1 ? "pizza encontrada" : "pizzas encontradas"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filtered.map((pizza) => (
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
          </>
        ) : (
          <div className="text-center py-20">
            <Pizza className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-semibold text-foreground mb-2">Nenhuma pizza encontrada</p>
            <p className="text-muted-foreground text-sm">
              Tente buscar por outro nome ou limpe os filtros.
            </p>
            <button
              onClick={() => { setSearch(""); setActiveCategory("Todas"); }}
              className="mt-4 text-primary text-sm font-medium hover:underline"
            >
              Limpar filtros
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
