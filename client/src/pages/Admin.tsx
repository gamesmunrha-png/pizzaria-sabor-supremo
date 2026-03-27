import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  CheckCircle2,
  ChevronDown,
  Edit,
  Loader2,
  Package,
  Pizza,
  Plus,
  ShieldAlert,
  Trash2,
  Truck,
  Users,
  XCircle,
  Clock,
  LayoutDashboard,
  ClipboardList,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Link } from "wouter";

type AdminTab = "dashboard" | "pizzas" | "orders" | "users";
type OrderStatus = "pending" | "confirmed" | "preparing" | "out_for_delivery" | "delivered" | "cancelled";

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Aguardando" },
  { value: "confirmed", label: "Confirmado" },
  { value: "preparing", label: "Em Preparo" },
  { value: "out_for_delivery", label: "Saiu para Entrega" },
  { value: "delivered", label: "Entregue" },
  { value: "cancelled", label: "Cancelado" },
];

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  preparing: "bg-orange-100 text-orange-700",
  out_for_delivery: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

// ============================================================
// FORMULÁRIO DE PIZZA
// ============================================================
function PizzaForm({
  initial,
  onSave,
  onCancel,
  loading,
}: {
  initial?: {
    id?: number;
    name?: string;
    description?: string;
    imageUrl?: string;
    category?: string;
    priceSmall?: string;
    priceMedium?: string;
    priceLarge?: string;
    isFeatured?: boolean;
    sortOrder?: number;
  };
  onSave: (data: {
    name: string;
    description: string;
    imageUrl: string;
    category: string;
    priceSmall: string;
    priceMedium: string;
    priceLarge: string;
    isFeatured: boolean;
    sortOrder: number;
  }) => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    imageUrl: initial?.imageUrl ?? "",
    category: initial?.category ?? "tradicional",
    priceSmall: initial?.priceSmall ?? "",
    priceMedium: initial?.priceMedium ?? "",
    priceLarge: initial?.priceLarge ?? "",
    isFeatured: initial?.isFeatured ?? false,
    sortOrder: initial?.sortOrder ?? 0,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      <h3 className="font-display font-bold text-lg text-foreground mb-5">
        {initial?.id ? "Editar Pizza" : "Nova Pizza"}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <Label>Nome *</Label>
          <Input name="name" value={form.name} onChange={handleChange} placeholder="Ex: Margherita" className="mt-1.5" required />
        </div>
        <div className="sm:col-span-2">
          <Label>Descrição *</Label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={2}
            placeholder="Ingredientes e descrição..."
            className="mt-1.5 w-full px-3 py-2 text-sm border border-input rounded-md bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="sm:col-span-2">
          <Label>URL da Imagem *</Label>
          <Input name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="https://..." className="mt-1.5" />
        </div>
        <div>
          <Label>Categoria</Label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="mt-1.5 w-full px-3 py-2 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="tradicional">Tradicional</option>
            <option value="especial">Especial</option>
            <option value="premium">Premium</option>
            <option value="vegana">Vegana</option>
          </select>
        </div>
        <div>
          <Label>Ordem de exibição</Label>
          <Input name="sortOrder" type="number" value={form.sortOrder} onChange={handleChange} className="mt-1.5" />
        </div>
        <div>
          <Label>Preço Pequena (R$) *</Label>
          <Input name="priceSmall" value={form.priceSmall} onChange={handleChange} placeholder="29.90" className="mt-1.5" />
        </div>
        <div>
          <Label>Preço Média (R$) *</Label>
          <Input name="priceMedium" value={form.priceMedium} onChange={handleChange} placeholder="39.90" className="mt-1.5" />
        </div>
        <div>
          <Label>Preço Grande (R$) *</Label>
          <Input name="priceLarge" value={form.priceLarge} onChange={handleChange} placeholder="49.90" className="mt-1.5" />
        </div>
        <div className="flex items-center gap-2 mt-2">
          <input
            type="checkbox"
            id="isFeatured"
            name="isFeatured"
            checked={form.isFeatured}
            onChange={handleChange}
            className="w-4 h-4 accent-primary"
          />
          <Label htmlFor="isFeatured" className="cursor-pointer">Pizza em destaque (aparece na Home)</Label>
        </div>
      </div>
      <div className="flex gap-3 mt-5">
        <Button
          onClick={() => onSave(form)}
          disabled={loading}
          className="bg-primary hover:bg-primary/90 text-white gap-2"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
          Salvar
        </Button>
        <Button variant="outline" onClick={onCancel}>Cancelar</Button>
      </div>
    </div>
  );
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================
export default function Admin() {
  const { user, isAuthenticated, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [showPizzaForm, setShowPizzaForm] = useState(false);
  const [editingPizza, setEditingPizza] = useState<{ id: number } | null>(null);

  const utils = trpc.useUtils();

  // Queries
  const { data: pizzas, isLoading: loadingPizzas } = trpc.pizza.adminList.useQuery(undefined, { enabled: isAuthenticated && user?.role === "admin" });
  const { data: orders, isLoading: loadingOrders } = trpc.order.adminList.useQuery(undefined, { enabled: isAuthenticated && user?.role === "admin" });
  const { data: users, isLoading: loadingUsers } = trpc.user.adminList.useQuery(undefined, { enabled: isAuthenticated && user?.role === "admin" });

  // Mutations
  const createPizza = trpc.pizza.create.useMutation({
    onSuccess: () => { toast.success("Pizza criada!"); utils.pizza.adminList.invalidate(); setShowPizzaForm(false); },
    onError: (e) => toast.error("Erro: " + e.message),
  });
  const updatePizza = trpc.pizza.update.useMutation({
    onSuccess: () => { toast.success("Pizza atualizada!"); utils.pizza.adminList.invalidate(); setEditingPizza(null); },
    onError: (e) => toast.error("Erro: " + e.message),
  });
  const deletePizza = trpc.pizza.delete.useMutation({
    onSuccess: () => { toast.success("Pizza removida!"); utils.pizza.adminList.invalidate(); },
    onError: (e) => toast.error("Erro: " + e.message),
  });
  const updateStatus = trpc.order.updateStatus.useMutation({
    onSuccess: () => { toast.success("Status atualizado!"); utils.order.adminList.invalidate(); },
    onError: (e) => toast.error("Erro: " + e.message),
  });

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShieldAlert className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="font-display font-bold text-2xl text-foreground mb-3">Acesso Restrito</h2>
          <p className="text-muted-foreground mb-6">Esta área é exclusiva para administradores.</p>
          <Link href="/"><Button variant="outline">Voltar ao Início</Button></Link>
        </div>
      </div>
    );
  }

  const totalRevenue = orders?.reduce((sum, o) => o.status !== "cancelled" ? sum + parseFloat(o.total) : sum, 0) ?? 0;
  const pendingOrders = orders?.filter((o) => o.status === "pending" || o.status === "confirmed" || o.status === "preparing").length ?? 0;

  const TABS = [
    { id: "dashboard" as AdminTab, label: "Dashboard", icon: LayoutDashboard },
    { id: "pizzas" as AdminTab, label: "Pizzas", icon: Pizza },
    { id: "orders" as AdminTab, label: "Pedidos", icon: ClipboardList },
    { id: "users" as AdminTab, label: "Usuários", icon: Users },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-foreground text-white py-8">
        <div className="container">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Painel Administrativo
              </h1>
              <p className="text-gray-400 text-sm mt-1">Olá, {user.name}! Gerencie sua pizzaria aqui.</p>
            </div>
            <Link href="/">
              <Button variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10">
                Ver Site
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-30">
        <div className="container">
          <div className="flex gap-1 overflow-x-auto">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container py-8">
        {/* ---- DASHBOARD ---- */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total de Pizzas", value: pizzas?.length ?? 0, icon: Pizza, color: "text-primary", bg: "bg-primary/10" },
                { label: "Pedidos Totais", value: orders?.length ?? 0, icon: ClipboardList, color: "text-blue-600", bg: "bg-blue-100" },
                { label: "Pedidos Ativos", value: pendingOrders, icon: Truck, color: "text-orange-600", bg: "bg-orange-100" },
                { label: "Receita Total", value: `R$ ${totalRevenue.toFixed(2).replace(".", ",")}`, icon: Package, color: "text-green-600", bg: "bg-green-100" },
              ].map(({ label, value, icon: Icon, color, bg }) => (
                <div key={label} className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}>
                    <Icon className={`w-5 h-5 ${color}`} />
                  </div>
                  <p className="text-2xl font-bold text-foreground">{value}</p>
                  <p className="text-sm text-muted-foreground mt-1">{label}</p>
                </div>
              ))}
            </div>

            {/* Pedidos recentes */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-display font-bold text-lg text-foreground mb-4">Pedidos Recentes</h3>
              {loadingOrders ? (
                <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
              ) : orders && orders.length > 0 ? (
                <div className="space-y-3">
                  {orders.slice(0, 5).map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                      <div>
                        <span className="font-semibold text-sm text-foreground">Pedido #{order.id}</span>
                        <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleString("pt-BR")}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[order.status as OrderStatus]}`}>
                          {STATUS_OPTIONS.find((s) => s.value === order.status)?.label}
                        </span>
                        <span className="font-bold text-primary text-sm">R$ {parseFloat(order.total).toFixed(2).replace(".", ",")}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm text-center py-8">Nenhum pedido ainda.</p>
              )}
            </div>
          </div>
        )}

        {/* ---- PIZZAS ---- */}
        {activeTab === "pizzas" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-2xl text-foreground">Gerenciar Pizzas</h2>
              <Button
                onClick={() => { setShowPizzaForm(true); setEditingPizza(null); }}
                className="bg-primary hover:bg-primary/90 text-white gap-2"
              >
                <Plus className="w-4 h-4" />
                Nova Pizza
              </Button>
            </div>

            {showPizzaForm && !editingPizza && (
              <PizzaForm
                onSave={(data) => createPizza.mutate(data)}
                onCancel={() => setShowPizzaForm(false)}
                loading={createPizza.isPending}
              />
            )}

            {loadingPizzas ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {pizzas?.map((pizza) => (
                  <div key={pizza.id}>
                    {editingPizza?.id === pizza.id ? (
                      <PizzaForm
                        initial={pizza}
                        onSave={(data) => updatePizza.mutate({ id: pizza.id, ...data })}
                        onCancel={() => setEditingPizza(null)}
                        loading={updatePizza.isPending}
                      />
                    ) : (
                      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-sm transition-shadow">
                        <img src={pizza.imageUrl} alt={pizza.name} className="w-full h-40 object-cover" />
                        <div className="p-4">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <h3 className="font-bold text-foreground text-sm">{pizza.name}</h3>
                            <div className="flex gap-1 flex-shrink-0">
                              {pizza.isFeatured && (
                                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">Destaque</span>
                              )}
                              {!pizza.isAvailable && (
                                <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">Inativo</span>
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{pizza.description}</p>
                          <div className="flex gap-2 text-xs text-muted-foreground mb-3">
                            <span>P: R${pizza.priceSmall}</span>
                            <span>M: R${pizza.priceMedium}</span>
                            <span>G: R${pizza.priceLarge}</span>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingPizza({ id: pizza.id })}
                              className="flex-1 gap-1 text-xs"
                            >
                              <Edit className="w-3 h-3" />
                              Editar
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                if (confirm("Remover esta pizza?")) deletePizza.mutate({ id: pizza.id });
                              }}
                              className="flex-1 gap-1 text-xs text-red-500 border-red-200 hover:bg-red-50"
                            >
                              <Trash2 className="w-3 h-3" />
                              Remover
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ---- PEDIDOS ---- */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <h2 className="font-display font-bold text-2xl text-foreground">Gerenciar Pedidos</h2>
            {loadingOrders ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : orders && orders.length > 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Pedido</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Data</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Total</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Pagamento</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Status</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 font-semibold text-foreground">#{order.id}</td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString("pt-BR")}
                          </td>
                          <td className="px-4 py-3 font-bold text-primary">
                            R$ {parseFloat(order.total).toFixed(2).replace(".", ",")}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground capitalize">{order.paymentMethod}</td>
                          <td className="px-4 py-3">
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[order.status as OrderStatus]}`}>
                              {STATUS_OPTIONS.find((s) => s.value === order.status)?.label}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={order.status}
                              onChange={(e) =>
                                updateStatus.mutate({
                                  id: order.id,
                                  status: e.target.value as OrderStatus,
                                })
                              }
                              className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
                            >
                              {STATUS_OPTIONS.map((s) => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Nenhum pedido ainda.</p>
              </div>
            )}
          </div>
        )}

        {/* ---- USUÁRIOS ---- */}
        {activeTab === "users" && (
          <div className="space-y-6">
            <h2 className="font-display font-bold text-2xl text-foreground">Usuários Cadastrados</h2>
            {loadingUsers ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : users && users.length > 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Nome</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Email</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Perfil</th>
                        <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Cadastro</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                                <span className="text-primary font-bold text-xs">
                                  {(u.name ?? "U").charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <span className="font-medium text-foreground">{u.name ?? "—"}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">{u.email ?? "—"}</td>
                          <td className="px-4 py-3">
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${u.role === "admin" ? "bg-primary/10 text-primary" : "bg-gray-100 text-gray-600"}`}>
                              {u.role === "admin" ? "Admin" : "Cliente"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {new Date(u.createdAt).toLocaleDateString("pt-BR")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Nenhum usuário cadastrado.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
