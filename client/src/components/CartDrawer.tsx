import { useCart } from "@/contexts/CartContext";
import { Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { Link } from "wouter";
import { Button } from "./ui/button";

const SIZE_LABELS: Record<string, string> = {
  small: "Pequena",
  medium: "Média",
  large: "Grande",
};

export default function CartDrawer() {
  const { items, totalItems, totalPrice, removeItem, updateQuantity, closeCart, isOpen } = useCart();

  if (!isOpen) return null;

  const deliveryFee = 5.0;
  const grandTotal = totalPrice + deliveryFee;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm animate-fade-in"
        onClick={closeCart}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-foreground">Seu Carrinho</h2>
              <p className="text-xs text-muted-foreground">
                {totalItems === 0 ? "Vazio" : `${totalItems} ${totalItems === 1 ? "item" : "itens"}`}
              </p>
            </div>
          </div>
          <button
            onClick={closeCart}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Fechar carrinho"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Itens */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 p-8 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
                <ShoppingCart className="w-10 h-10 text-gray-300" />
              </div>
              <div>
                <p className="font-semibold text-foreground text-lg">Carrinho vazio</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Adicione pizzas deliciosas ao seu pedido!
                </p>
              </div>
              <Link href="/cardapio" onClick={closeCart}>
                <Button className="bg-primary hover:bg-primary/90 text-white mt-2">
                  Ver Cardápio
                </Button>
              </Link>
            </div>
          ) : (
            <div className="p-4 flex flex-col gap-3">
              {items.map((item) => (
                <div
                  key={`${item.pizzaId}-${item.size}`}
                  className="flex gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100"
                >
                  {/* Imagem */}
                  <img
                    src={item.pizzaImageUrl}
                    alt={item.pizzaName}
                    className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-foreground truncate">{item.pizzaName}</p>
                    <p className="text-xs text-muted-foreground">{SIZE_LABELS[item.size]}</p>
                    <p className="text-sm font-bold text-primary mt-1">
                      R$ {item.subtotal.toFixed(2).replace(".", ",")}
                    </p>
                  </div>

                  {/* Controles */}
                  <div className="flex flex-col items-end justify-between">
                    <button
                      onClick={() => removeItem(item.pizzaId, item.size)}
                      className="p-1 text-muted-foreground hover:text-red-500 transition-colors"
                      aria-label="Remover item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateQuantity(item.pizzaId, item.size, item.quantity - 1)}
                        className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.pizzaId, item.size, item.quantity + 1)}
                        className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary/90 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer com totais */}
        {items.length > 0 && (
          <div className="border-t border-gray-100 p-5 bg-white">
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Subtotal</span>
                <span>R$ {totalPrice.toFixed(2).replace(".", ",")}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Taxa de entrega</span>
                <span>R$ {deliveryFee.toFixed(2).replace(".", ",")}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-foreground pt-2 border-t border-gray-100">
                <span>Total</span>
                <span className="text-primary">R$ {grandTotal.toFixed(2).replace(".", ",")}</span>
              </div>
            </div>
            <Link href="/checkout" onClick={closeCart}>
              <Button className="w-full bg-primary hover:bg-primary/90 text-white font-semibold h-12 text-base">
                Finalizar Pedido
              </Button>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
