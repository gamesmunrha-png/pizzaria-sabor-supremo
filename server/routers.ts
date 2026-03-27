import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  createOrder,
  createPizza,
  createReview,
  deletePizza,
  getAllOrders,
  getAllPizzas,
  getAllPizzasAdmin,
  getAllUsers,
  getApprovedReviews,
  getFeaturedPizzas,
  getOrderWithItems,
  getOrdersByUserId,
  getPizzaById,
  updateOrderStatus,
  updatePizza,
  updateUserProfile,
} from "./db";

// ============================================================
// MIDDLEWARE ADMIN
// ============================================================
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Acesso restrito a administradores." });
  }
  return next({ ctx });
});

// ============================================================
// ROUTER PRINCIPAL
// ============================================================
export const appRouter = router({
  system: systemRouter,

  // --- Autenticação ---
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // --- Pizzas (Cardápio) ---
  pizza: router({
    /** Lista todas as pizzas disponíveis (público) */
    list: publicProcedure.query(async () => {
      return getAllPizzas();
    }),

    /** Lista pizzas em destaque para a Home (público) */
    featured: publicProcedure.query(async () => {
      return getFeaturedPizzas();
    }),

    /** Busca uma pizza por ID (público) */
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const pizza = await getPizzaById(input.id);
        if (!pizza) throw new TRPCError({ code: "NOT_FOUND", message: "Pizza não encontrada." });
        return pizza;
      }),

    /** Cria nova pizza (admin) */
    create: adminProcedure
      .input(
        z.object({
          name: z.string().min(2),
          description: z.string().min(10),
          imageUrl: z.string().url(),
          category: z.string().default("tradicional"),
          priceSmall: z.string(),
          priceMedium: z.string(),
          priceLarge: z.string(),
          isFeatured: z.boolean().default(false),
          sortOrder: z.number().default(0),
        })
      )
      .mutation(async ({ input }) => {
        await createPizza({
          ...input,
          isAvailable: true,
        });
        return { success: true };
      }),

    /** Atualiza pizza (admin) */
    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(2).optional(),
          description: z.string().min(10).optional(),
          imageUrl: z.string().url().optional(),
          category: z.string().optional(),
          priceSmall: z.string().optional(),
          priceMedium: z.string().optional(),
          priceLarge: z.string().optional(),
          isAvailable: z.boolean().optional(),
          isFeatured: z.boolean().optional(),
          sortOrder: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await updatePizza(id, data);
        return { success: true };
      }),

    /** Remove pizza (admin - soft delete) */
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deletePizza(input.id);
        return { success: true };
      }),

    /** Lista todas as pizzas para o admin (incluindo indisponíveis) */
    adminList: adminProcedure.query(async () => {
      return getAllPizzasAdmin();
    }),
  }),

  // --- Pedidos ---
  order: router({
    /** Cria um novo pedido (autenticado) */
    create: protectedProcedure
      .input(
        z.object({
          items: z.array(
            z.object({
              pizzaId: z.number(),
              pizzaName: z.string(),
              pizzaImageUrl: z.string(),
              size: z.enum(["small", "medium", "large"]),
              quantity: z.number().min(1),
              unitPrice: z.string(),
              subtotal: z.string(),
            })
          ),
          total: z.string(),
          deliveryFee: z.string().default("5.00"),
          paymentMethod: z.enum(["card", "pix", "cash"]),
          addressStreet: z.string().min(3),
          addressNumber: z.string().min(1),
          addressComplement: z.string().optional(),
          addressNeighborhood: z.string().min(2),
          addressCity: z.string().min(2),
          addressState: z.string().length(2),
          addressZip: z.string().min(8),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { items, ...orderData } = input;
        const orderId = await createOrder(
          {
            ...orderData,
            userId: ctx.user.id,
            status: "confirmed",
            paymentStatus: "pending",
            addressComplement: orderData.addressComplement ?? null,
            notes: orderData.notes ?? null,
          },
          items.map((item) => ({
            ...item,
            orderId: 0, // será substituído no createOrder
          }))
        );
        return { success: true, orderId };
      }),

    /** Lista pedidos do usuário logado */
    myOrders: protectedProcedure.query(async ({ ctx }) => {
      return getOrdersByUserId(ctx.user.id);
    }),

    /** Busca pedido com itens (autenticado - apenas o dono ou admin) */
    getWithItems: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const order = await getOrderWithItems(input.id);
        if (!order) throw new TRPCError({ code: "NOT_FOUND", message: "Pedido não encontrado." });
        if (order.userId !== ctx.user.id && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Sem permissão para ver este pedido." });
        }
        return order;
      }),

    /** Lista todos os pedidos (admin) */
    adminList: adminProcedure.query(async () => {
      return getAllOrders();
    }),

    /** Atualiza status do pedido (admin) */
    updateStatus: adminProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"]),
        })
      )
      .mutation(async ({ input }) => {
        await updateOrderStatus(input.id, input.status);
        return { success: true };
      }),
  }),

  // --- Usuários ---
  user: router({
    /** Atualiza perfil do usuário logado */
    updateProfile: protectedProcedure
      .input(
        z.object({
          name: z.string().min(2).optional(),
          phone: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await updateUserProfile(ctx.user.id, input);
        return { success: true };
      }),

    /** Lista todos os usuários (admin) */
    adminList: adminProcedure.query(async () => {
      return getAllUsers();
    }),
  }),

  // --- Avaliações ---
  review: router({
    /** Lista avaliações aprovadas (público) */
    list: publicProcedure.query(async () => {
      return getApprovedReviews();
    }),

    /** Cria avaliação (autenticado) */
    create: protectedProcedure
      .input(
        z.object({
          rating: z.number().min(1).max(5),
          comment: z.string().min(10),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await createReview({
          ...input,
          userId: ctx.user.id,
          userName: ctx.user.name ?? "Cliente",
          isApproved: true,
        });
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
