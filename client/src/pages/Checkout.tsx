import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useCart } from "@/contexts/CartContext";
import { trpc } from "@/lib/trpc";
import {
  Banknote,
  CheckCircle2,
  ChevronLeft,
  CreditCard,
  Loader2,
  MapPin,
  Pizza,
  QrCode,
  ShoppingCart,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type PaymentMethod = "card" | "pix" | "cash";

const SIZE_LABELS: Record<string, string> = {
  small: "Pequena",
  medium: "Média",
  large: "Grande",
};

export default function Checkout() {
  const { isAuthenticated, loading } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const [, navigate] = useLocation();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix");
  const [orderSuccess, setOrderSuccess] = useState<number | null>(null);
  const [form, setForm] = useState({
    street: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "",
    zip: "",
    notes: "",
  });

  const deliveryFee = 5.0;
  const grandTotal = totalPrice + deliveryFee;

  const createOrder = trpc.order.create.useMutation({
    onSuccess: (data) => {
      setOrderSuccess(data.orderId);
      clearCart();
    },
    onError: (err) => {
      toast.error("Erro ao criar pedido: " + err.message);
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) { toast.error("Seu carrinho está vazio!"); return; }
    if (!form.street || !form.number || !form.neighborhood || !form.city || !form.state || !form.zip) {
      toast.error("Preencha todos os campos obrigatórios do endereço.");
      return;
    }

    createOrder.mutate({
      items: items.map((item) => ({
        pizzaId: item.pizzaId,
        pizzaName: item.pizzaName,
        pizzaImageUrl: item.pizzaImageUrl,
        size: item.size,
        quantity: item.quantity,
        unitPrice: item.unitPrice.toFixed(2),
        subtotal: item.subtotal.toFixed(2),
      })),
      total: grandTotal.toFixed(2),
      deliveryFee: deliveryFee.toFixed(2),
      paymentMethod,
      addressStreet: form.street,
      addressNumber: form.number,
      addressComplement: form.complement || undefined,
      addressNeighborhood: form.neighborhood,
      addressCity: form.city,
      addressState: form.state,
      addressZip: form.zip,
      notes: form.notes || undefined,
    });
  };

  // Loading auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Não autenticado
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingCart className="w-10 h-10 text-primary" />
          </div>
          <h2 className="font-display font-bold text-2xl text-foreground mb-3">
            Faça login para continuar
          </h2>
          <p className="text-muted-foreground mb-6">
            Você precisa estar logado para finalizar seu pedido.
          </p>
          <a href={getLoginUrl()}>
            <Button className="bg-primary hover:bg-primary/90 text-white w-full">
              Entrar / Cadastrar
            </Button>
          </a>
        </div>
      </div>
    );
  }

  // Carrinho vazio
  if (items.length === 0 && !orderSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingCart className="w-10 h-10 text-gray-300" />
          </div>
          <h2 className="font-display font-bold text-2xl text-foreground mb-3">
            Carrinho vazio
          </h2>
          <p className="text-muted-foreground mb-6">
            Adicione pizzas ao carrinho antes de finalizar o pedido.
          </p>
          <Link href="/cardapio">
            <Button className="bg-primary hover:bg-primary/90 text-white">
              Ver Cardápio
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Pedido confirmado
  if (orderSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center max-w-md mx-auto px-4 animate-slide-up">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-14 h-14 text-green-500" />
          </div>
          <h2 className="font-display font-bold text-3xl text-foreground mb-3">
            Pedido Confirmado!
          </h2>
          <p className="text-muted-foreground mb-2">
            Seu pedido <span className="font-bold text-primary">#{orderSuccess}</span> foi recebido com sucesso!
          </p>
          <p className="text-muted-foreground text-sm mb-8">
            Estamos preparando sua pizza com muito carinho. Tempo estimado: 30-45 minutos.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/meus-pedidos">
              <Button className="bg-primary hover:bg-primary/90 text-white gap-2">
                <ShoppingCart className="w-4 h-4" />
                Acompanhar Pedido
              </Button>
            </Link>
            <Link href="/cardapio">
              <Button variant="outline" className="border-primary text-primary hover:bg-primary/10">
                Fazer Novo Pedido
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-brand-gradient text-white py-10">
        <div className="container">
          <Link href="/cardapio" className="inline-flex items-center gap-2 text-white/80 hover:text-white text-sm mb-4 transition-colors">
            <ChevronLeft className="w-4 h-4" />
            Voltar ao Cardápio
          </Link>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white">
            Finalizar Pedido
          </h1>
        </div>
      </div>

      <div className="container py-8">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Coluna esquerda: formulário */}
            <div className="lg:col-span-2 space-y-6">
              {/* Endereço */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <h2 className="font-display font-bold text-xl text-foreground">
                    Endereço de Entrega
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <Label htmlFor="street">Rua / Avenida *</Label>
                    <Input
                      id="street"
                      name="street"
                      placeholder="Ex: Rua das Flores"
                      value={form.street}
                      onChange={handleChange}
                      required
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="number">Número *</Label>
                    <Input
                      id="number"
                      name="number"
                      placeholder="Ex: 123"
                      value={form.number}
                      onChange={handleChange}
                      required
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="complement">Complemento</Label>
                    <Input
                      id="complement"
                      name="complement"
                      placeholder="Apto, Bloco..."
                      value={form.complement}
                      onChange={handleChange}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="neighborhood">Bairro *</Label>
                    <Input
                      id="neighborhood"
                      name="neighborhood"
                      placeholder="Ex: Centro"
                      value={form.neighborhood}
                      onChange={handleChange}
                      required
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="zip">CEP *</Label>
                    <Input
                      id="zip"
                      name="zip"
                      placeholder="00000-000"
                      value={form.zip}
                      onChange={handleChange}
                      required
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="city">Cidade *</Label>
                    <Input
                      id="city"
                      name="city"
                      placeholder="Ex: São Paulo"
                      value={form.city}
                      onChange={handleChange}
                      required
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="state">Estado *</Label>
                    <Input
                      id="state"
                      name="state"
                      placeholder="SP"
                      maxLength={2}
                      value={form.state}
                      onChange={handleChange}
                      required
                      className="mt-1.5 uppercase"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="notes">Observações</Label>
                    <textarea
                      id="notes"
                      name="notes"
                      placeholder="Ponto de referência, instruções especiais..."
                      value={form.notes}
                      onChange={handleChange}
                      rows={3}
                      className="mt-1.5 w-full px-3 py-2 text-sm border border-input rounded-md bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                </div>
              </div>

              {/* Forma de pagamento */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <CreditCard className="w-5 h-5 text-primary" />
                  </div>
                  <h2 className="font-display font-bold text-xl text-foreground">
                    Forma de Pagamento
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { value: "pix" as PaymentMethod, icon: QrCode, label: "PIX", desc: "Pagamento instantâneo" },
                    { value: "card" as PaymentMethod, icon: CreditCard, label: "Cartão", desc: "Crédito ou débito" },
                    { value: "cash" as PaymentMethod, icon: Banknote, label: "Dinheiro", desc: "Pagamento na entrega" },
                  ].map(({ value, icon: Icon, label, desc }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setPaymentMethod(value)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        paymentMethod === value
                          ? "border-primary bg-primary/5"
                          : "border-gray-200 hover:border-primary/40"
                      }`}
                    >
                      <Icon className={`w-6 h-6 mb-2 ${paymentMethod === value ? "text-primary" : "text-muted-foreground"}`} />
                      <p className={`font-semibold text-sm ${paymentMethod === value ? "text-primary" : "text-foreground"}`}>
                        {label}
                      </p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </button>
                  ))}
                </div>

                {paymentMethod === "pix" && (
                  <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700">
                    <p className="font-semibold mb-1">Pagamento via PIX</p>
                    <p>Após confirmar o pedido, você receberá o QR Code para pagamento. Seu pedido será preparado após a confirmação do pagamento.</p>
                  </div>
                )}
                {paymentMethod === "card" && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-700">
                    <p className="font-semibold mb-1">Pagamento com Cartão</p>
                    <p>O entregador levará a maquininha. Aceitamos crédito e débito de todas as bandeiras.</p>
                  </div>
                )}
                {paymentMethod === "cash" && (
                  <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-sm text-yellow-700">
                    <p className="font-semibold mb-1">Pagamento em Dinheiro</p>
                    <p>Tenha o valor exato ou informe o troco necessário nas observações.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Coluna direita: resumo */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-24">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Pizza className="w-5 h-5 text-primary" />
                  </div>
                  <h2 className="font-display font-bold text-xl text-foreground">
                    Resumo do Pedido
                  </h2>
                </div>

                <div className="space-y-3 mb-5">
                  {items.map((item) => (
                    <div key={`${item.pizzaId}-${item.size}`} className="flex gap-3">
                      <img
                        src={item.pizzaImageUrl}
                        alt={item.pizzaName}
                        className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{item.pizzaName}</p>
                        <p className="text-xs text-muted-foreground">
                          {SIZE_LABELS[item.size]} × {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm font-bold text-primary flex-shrink-0">
                        R$ {item.subtotal.toFixed(2).replace(".", ",")}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-4 space-y-2">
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

                <Button
                  type="submit"
                  disabled={createOrder.isPending}
                  className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12 mt-6 text-base gap-2"
                >
                  {createOrder.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Confirmar Pedido
                    </>
                  )}
                </Button>

                <p className="text-xs text-muted-foreground text-center mt-3">
                  Ao confirmar, você concorda com nossos termos de uso.
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
