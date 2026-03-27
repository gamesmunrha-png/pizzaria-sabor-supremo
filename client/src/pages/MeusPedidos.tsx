import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  Package,
  Pizza,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; icon: React.ElementType; color: string; bg: string }
> = {
  pending: { label: "Aguardando", icon: Clock, color: "text-yellow-600", bg: "bg-yellow-50 border-yellow-200" },
  confirmed: { label: "Confirmado", icon: CheckCircle2, color: "text-blue-600", bg: "bg-blue-50 border-blue-200" },
  preparing: { label: "Em Preparo", icon: Pizza, color: "text-orange-600", bg: "bg-orange-50 border-orange-200" },
  out_for_delivery: { label: "Saiu para Entrega", icon: Truck, color: "text-purple-600", bg: "bg-purple-50 border-purple-200" },
  delivered: { label: "Entregue", icon: Package, color: "text-green-600", bg: "bg-green-50 border-green-200" },
  cancelled: { label: "Cancelado", icon: XCircle, color: "text-red-600", bg: "bg-red-50 border-red-200" },
};

const SIZE_LABELS: Record<string, string> = {
  small: "Pequena",
  medium: "Média",
  large: "Grande",
};

const PAYMENT_LABELS: Record<string, string> = {
  card: "Cartão",
  pix: "PIX",
  cash: "Dinheiro",
};

function OrderCard({ order }: { order: { id: number; status: string; total: string; paymentMethod: string; createdAt: Date; addressStreet: string; addressNumber: string; addressCity: string; addressState: string } }) {
  const [expanded, setExpanded] = useState(false);
  const { data: orderDetails, isLoading } = trpc.order.getWithItems.useQuery(
    { id: order.id },
    { enabled: expanded }
  );

  const status = STATUS_CONFIG[order.status as OrderStatus] || STATUS_CONFIG.pending;
  const StatusIcon = status.icon;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-sm transition-shadow">
      {/* Header do pedido */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-bold text-foreground">Pedido #{order.id}</span>
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${status.bg} ${status.color}`}>
                <StatusIcon className="w-3 h-3" />
                {status.label}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {new Date(order.createdAt).toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {order.addressStreet}, {order.addressNumber} — {order.addressCity}/{order.addressState}
            </p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="font-bold text-lg text-primary">
              R$ {parseFloat(order.total).toFixed(2).replace(".", ",")}
            </p>
            <p className="text-xs text-muted-foreground">{PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}</p>
          </div>
        </div>

        {/* Barra de progresso */}
        {order.status !== "cancelled" && (
          <div className="mt-4">
            <div className="flex items-center gap-1">
              {(["confirmed", "preparing", "out_for_delivery", "delivered"] as OrderStatus[]).map(
                (step, idx) => {
                  const steps = ["confirmed", "preparing", "out_for_delivery", "delivered"];
                  const currentIdx = steps.indexOf(order.status);
                  const isCompleted = idx <= currentIdx;
                  const StepIcon = STATUS_CONFIG[step].icon;
                  return (
                    <div key={step} className="flex items-center flex-1">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${isCompleted ? "bg-primary text-white" : "bg-gray-100 text-gray-400"}`}>
                        <StepIcon className="w-3.5 h-3.5" />
                      </div>
                      {idx < 3 && (
                        <div className={`flex-1 h-0.5 mx-1 transition-colors ${isCompleted && idx < currentIdx ? "bg-primary" : "bg-gray-100"}`} />
                      )}
                    </div>
                  );
                }
              )}
            </div>
            <div className="flex justify-between mt-1">
              {["Confirmado", "Preparo", "Entrega", "Entregue"].map((label) => (
                <span key={label} className="text-xs text-muted-foreground">{label}</span>
              ))}
            </div>
          </div>
        )}

        {/* Botão expandir */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 mt-3 font-medium transition-colors"
        >
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          {expanded ? "Ocultar detalhes" : "Ver detalhes"}
        </button>
      </div>

      {/* Detalhes expandidos */}
      {expanded && (
        <div className="border-t border-gray-100 p-5 bg-gray-50">
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            </div>
          ) : orderDetails?.items ? (
            <div className="space-y-3">
              {orderDetails.items.map((item) => (
                <div key={item.id} className="flex gap-3 items-center">
                  <img
                    src={item.pizzaImageUrl}
                    alt={item.pizzaName}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">{item.pizzaName}</p>
                    <p className="text-xs text-muted-foreground">
                      {SIZE_LABELS[item.size]} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-primary">
                    R$ {parseFloat(item.subtotal).toFixed(2).replace(".", ",")}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

export default function MeusPedidos() {
  const { isAuthenticated, loading } = useAuth();
  const { data: orders, isLoading } = trpc.order.myOrders.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-10 h-10 text-primary" />
          </div>
          <h2 className="font-display font-bold text-2xl text-foreground mb-3">
            Faça login para ver seus pedidos
          </h2>
          <p className="text-muted-foreground mb-6">
            Acesse sua conta para visualizar o histórico de pedidos.
          </p>
          <a href={getLoginUrl()}>
            <Button className="bg-primary hover:bg-primary/90 text-white">
              Entrar / Cadastrar
            </Button>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-brand-gradient text-white py-12">
        <div className="container">
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white mb-2">
            Meus Pedidos
          </h1>
          <p className="text-white/80">Acompanhe o histórico e status dos seus pedidos</p>
        </div>
      </div>

      <div className="container py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : orders && orders.length > 0 ? (
          <div className="space-y-4 max-w-3xl mx-auto">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 max-w-md mx-auto">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-10 h-10 text-gray-300" />
            </div>
            <h2 className="font-display font-bold text-2xl text-foreground mb-3">
              Nenhum pedido ainda
            </h2>
            <p className="text-muted-foreground mb-6">
              Você ainda não fez nenhum pedido. Que tal experimentar nossas pizzas?
            </p>
            <Link href="/cardapio">
              <Button className="bg-primary hover:bg-primary/90 text-white gap-2">
                <Pizza className="w-4 h-4" />
                Ver Cardápio
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
