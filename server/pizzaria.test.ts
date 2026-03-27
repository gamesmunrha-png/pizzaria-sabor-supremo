import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";
import type { User } from "../drizzle/schema";

// ============================================================
// Helpers para criar contextos de teste
// ============================================================

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

function createUserContext(overrides: Partial<User> = {}): TrpcContext {
  const user: User = {
    id: 42,
    openId: "test-user-open-id",
    email: "cliente@teste.com",
    name: "Cliente Teste",
    phone: null,
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    ...overrides,
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

function createAdminContext(): TrpcContext {
  return createUserContext({ role: "admin", id: 1, openId: "admin-open-id", email: "admin@pizzaria.com", name: "Admin" });
}

// ============================================================
// Testes de autenticação
// ============================================================
describe("auth", () => {
  it("auth.me retorna null para usuário não autenticado", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });

  it("auth.me retorna o usuário autenticado", async () => {
    const caller = appRouter.createCaller(createUserContext());
    const result = await caller.auth.me();
    expect(result).not.toBeNull();
    expect(result?.email).toBe("cliente@teste.com");
    expect(result?.role).toBe("user");
  });

  it("auth.logout limpa o cookie de sessão", async () => {
    const clearedCookies: { name: string; options: Record<string, unknown> }[] = [];
    const ctx = createUserContext();
    ctx.res.clearCookie = (name: string, options: Record<string, unknown>) => {
      clearedCookies.push({ name, options });
    };
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
    expect(clearedCookies[0]?.options).toMatchObject({ maxAge: -1 });
  });
});

// ============================================================
// Testes de controle de acesso admin
// ============================================================
describe("controle de acesso admin", () => {
  it("pizza.adminList rejeita usuário comum com FORBIDDEN", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(caller.pizza.adminList()).rejects.toThrow();
  });

  it("order.adminList rejeita usuário comum com FORBIDDEN", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(caller.order.adminList()).rejects.toThrow();
  });

  it("user.adminList rejeita usuário comum com FORBIDDEN", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(caller.user.adminList()).rejects.toThrow();
  });

  it("pizza.create rejeita usuário comum com FORBIDDEN", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(
      caller.pizza.create({
        name: "Pizza Teste",
        description: "Descrição da pizza teste com ingredientes",
        imageUrl: "https://example.com/pizza.jpg",
        category: "tradicional",
        priceSmall: "29.90",
        priceMedium: "39.90",
        priceLarge: "49.90",
        isFeatured: false,
        sortOrder: 0,
      })
    ).rejects.toThrow();
  });
});

// ============================================================
// Testes de procedimentos protegidos (requer autenticação)
// ============================================================
describe("procedimentos protegidos", () => {
  it("order.myOrders rejeita usuário não autenticado", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.order.myOrders()).rejects.toThrow();
  });

  it("review.create rejeita usuário não autenticado", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.review.create({ rating: 5, comment: "Ótima pizza, muito saborosa!" })
    ).rejects.toThrow();
  });

  it("user.updateProfile rejeita usuário não autenticado", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.user.updateProfile({ name: "Novo Nome" })
    ).rejects.toThrow();
  });
});

// ============================================================
// Testes de validação de inputs
// ============================================================
describe("validação de inputs", () => {
  it("review.create rejeita comentário muito curto", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(
      caller.review.create({ rating: 5, comment: "Bom" }) // menos de 10 chars
    ).rejects.toThrow();
  });

  it("review.create rejeita rating fora do intervalo", async () => {
    const caller = appRouter.createCaller(createUserContext());
    await expect(
      caller.review.create({ rating: 6, comment: "Comentário válido aqui" })
    ).rejects.toThrow();
  });

  it("pizza.getById rejeita ID inválido", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    // ID inexistente deve lançar NOT_FOUND
    await expect(caller.pizza.getById({ id: 999999 })).rejects.toThrow();
  });

  it("order.updateStatus valida status inválido", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    await expect(
      (caller.order.updateStatus as (input: { id: number; status: string }) => Promise<unknown>)({
        id: 1,
        status: "invalid_status",
      })
    ).rejects.toThrow();
  });
});
