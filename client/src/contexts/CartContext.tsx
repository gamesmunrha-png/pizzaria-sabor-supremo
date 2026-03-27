import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type CartItemSize = "small" | "medium" | "large";

export interface CartItem {
  pizzaId: number;
  pizzaName: string;
  pizzaImageUrl: string;
  size: CartItemSize;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  addItem: (item: Omit<CartItem, "subtotal">) => void;
  removeItem: (pizzaId: number, size: CartItemSize) => void;
  updateQuantity: (pizzaId: number, size: CartItemSize, quantity: number) => void;
  clearCart: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_STORAGE_KEY = "pizzaria-cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  // Persiste carrinho no localStorage
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((newItem: Omit<CartItem, "subtotal">) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) => i.pizzaId === newItem.pizzaId && i.size === newItem.size
      );
      if (existingIndex >= 0) {
        // Incrementa quantidade se já existe
        return prev.map((item, idx) =>
          idx === existingIndex
            ? {
                ...item,
                quantity: item.quantity + newItem.quantity,
                subtotal: (item.quantity + newItem.quantity) * item.unitPrice,
              }
            : item
        );
      }
      return [
        ...prev,
        { ...newItem, subtotal: newItem.quantity * newItem.unitPrice },
      ];
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((pizzaId: number, size: CartItemSize) => {
    setItems((prev) => prev.filter((i) => !(i.pizzaId === pizzaId && i.size === size)));
  }, []);

  const updateQuantity = useCallback(
    (pizzaId: number, size: CartItemSize, quantity: number) => {
      if (quantity <= 0) {
        removeItem(pizzaId, size);
        return;
      }
      setItems((prev) =>
        prev.map((item) =>
          item.pizzaId === pizzaId && item.size === size
            ? { ...item, quantity, subtotal: quantity * item.unitPrice }
            : item
        )
      );
    },
    [removeItem]
  );

  const clearCart = useCallback(() => setItems([]), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.subtotal, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalPrice,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        isOpen,
        openCart,
        closeCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
