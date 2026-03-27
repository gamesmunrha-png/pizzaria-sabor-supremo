import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  InsertPizza,
  InsertOrder,
  InsertOrderItem,
  InsertReview,
  orderItems,
  orders,
  pizzas,
  reviews,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

/** Conexão lazy com o banco de dados */
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============================================================
// USUÁRIOS
// ============================================================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod", "phone"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = "admin"; updateSet.role = "admin"; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function updateUserProfile(userId: number, data: { name?: string; phone?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set(data).where(eq(users.id, userId));
}

// ============================================================
// PIZZAS
// ============================================================

export async function getAllPizzas() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(pizzas).where(eq(pizzas.isAvailable, true)).orderBy(pizzas.sortOrder, pizzas.name);
}

export async function getAllPizzasAdmin() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(pizzas).orderBy(pizzas.sortOrder, pizzas.name);
}

export async function getFeaturedPizzas() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(pizzas).where(and(eq(pizzas.isFeatured, true), eq(pizzas.isAvailable, true))).orderBy(pizzas.sortOrder).limit(6);
}

export async function getPizzaById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(pizzas).where(eq(pizzas.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createPizza(data: InsertPizza) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(pizzas).values(data);
  return result;
}

export async function updatePizza(id: number, data: Partial<InsertPizza>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(pizzas).set(data).where(eq(pizzas.id, id));
}

export async function deletePizza(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(pizzas).set({ isAvailable: false }).where(eq(pizzas.id, id));
}

// ============================================================
// PEDIDOS
// ============================================================

export async function createOrder(orderData: InsertOrder, items: InsertOrderItem[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [orderResult] = await db.insert(orders).values(orderData).$returningId();
  const orderId = orderResult.id;

  const itemsWithOrderId = items.map((item) => ({ ...item, orderId }));
  await db.insert(orderItems).values(itemsWithOrderId);

  return orderId;
}

export async function getOrdersByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
}

export async function getOrderWithItems(orderId: number) {
  const db = await getDb();
  if (!db) return null;
  const orderResult = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  if (!orderResult.length) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  return { ...orderResult[0], items };
}

export async function getAllOrders() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).orderBy(desc(orders.createdAt));
}

export async function updateOrderStatus(
  orderId: number,
  status: "pending" | "confirmed" | "preparing" | "out_for_delivery" | "delivered" | "cancelled"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(orders).set({ status }).where(eq(orders.id, orderId));
}

// ============================================================
// AVALIAÇÕES
// ============================================================

export async function getApprovedReviews() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reviews).where(eq(reviews.isApproved, true)).orderBy(desc(reviews.createdAt)).limit(10);
}

export async function createReview(data: InsertReview) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(reviews).values(data);
}
