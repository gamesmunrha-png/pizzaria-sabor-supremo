import { useCart, CartItemSize } from "@/contexts/CartContext";
import { ShoppingCart, Star } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";
import { toast } from "sonner";

interface PizzaCardProps {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  priceSmall: string;
  priceMedium: string;
  priceLarge: string;
  isFeatured?: boolean;
  category?: string;
}

const SIZE_OPTIONS: { value: CartItemSize; label: string; key: keyof PizzaCardProps }[] = [
  { value: "small", label: "P", key: "priceSmall" },
  { value: "medium", label: "M", key: "priceMedium" },
  { value: "large", label: "G", key: "priceLarge" },
];

export default function PizzaCard({
  id,
  name,
  description,
  imageUrl,
  priceSmall,
  priceMedium,
  priceLarge,
  isFeatured,
  category,
}: PizzaCardProps) {
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState<CartItemSize>("medium");

  const prices: Record<CartItemSize, string> = {
    small: priceSmall,
    medium: priceMedium,
    large: priceLarge,
  };

  const currentPrice = parseFloat(prices[selectedSize]);

  const handleAddToCart = () => {
    addItem({
      pizzaId: id,
      pizzaName: name,
      pizzaImageUrl: imageUrl,
      size: selectedSize,
      quantity: 1,
      unitPrice: currentPrice,
    });
    toast.success(`${name} adicionada ao carrinho!`, {
      description: `Tamanho: ${SIZE_OPTIONS.find((s) => s.value === selectedSize)?.label === "P" ? "Pequena" : SIZE_OPTIONS.find((s) => s.value === selectedSize)?.label === "M" ? "Média" : "Grande"}`,
    });
  };

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-primary/30 hover:shadow-brand transition-all duration-300">
      {/* Imagem */}
      <div className="relative overflow-hidden aspect-[4/3]">
        <img
          src={imageUrl}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {isFeatured && (
          <div className="absolute top-3 left-3 flex items-center gap-1 bg-primary text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm">
            <Star className="w-3 h-3 fill-white" />
            Destaque
          </div>
        )}
        {category && (
          <div className="absolute top-3 right-3 bg-black/70 text-white text-xs px-2.5 py-1 rounded-full capitalize">
            {category}
          </div>
        )}
      </div>

      {/* Conteúdo */}
      <div className="p-4">
        <h3 className="font-display font-bold text-base text-foreground mb-1 line-clamp-1">{name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 leading-relaxed">{description}</p>

        {/* Seletor de tamanho */}
        <div className="flex gap-2 mb-4">
          {SIZE_OPTIONS.map((size) => (
            <button
              key={size.value}
              onClick={() => setSelectedSize(size.value)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                selectedSize === size.value
                  ? "bg-primary text-white border-primary shadow-sm"
                  : "border-gray-200 text-muted-foreground hover:border-primary/50 hover:text-primary"
              }`}
            >
              {size.label}
            </button>
          ))}
        </div>

        {/* Preço e botão */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-xs text-muted-foreground">A partir de</span>
            <p className="text-xl font-bold text-primary leading-tight">
              R$ {currentPrice.toFixed(2).replace(".", ",")}
            </p>
          </div>
          <Button
            onClick={handleAddToCart}
            className="bg-primary hover:bg-primary/90 text-white gap-2 flex-shrink-0"
            size="sm"
          >
            <ShoppingCart className="w-4 h-4" />
            Adicionar
          </Button>
        </div>
      </div>
    </div>
  );
}
