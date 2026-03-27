import {
  decimal,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
} from "drizzle-orm/mysql-core";

/**
 * Tabela de usuários - gerencia autenticação e perfis
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Tabela de pizzas - cardápio da pizzaria
 */
export const pizzas = mysqlTable("pizzas", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description").notNull(),
  imageUrl: text("imageUrl").notNull(),
  category: varchar("category", { length: 100 }).default("tradicional").notNull(),
  priceSmall: decimal("priceSmall", { precision: 10, scale: 2 }).notNull(),
  priceMedium: decimal("priceMedium", { precision: 10, scale: 2 }).notNull(),
  priceLarge: decimal("priceLarge", { precision: 10, scale: 2 }).notNull(),
  isAvailable: boolean("isAvailable").default(true).notNull(),
  isFeatured: boolean("isFeatured").default(false).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Pizza = typeof pizzas.$inferSelect;
export type InsertPizza = typeof pizzas.$inferInsert;

/**
 * Tabela de pedidos - registra cada pedido feito pelo cliente
 */
export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  status: mysqlEnum("status", [
    "pending",
    "confirmed",
    "preparing",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ])
    .default("pending")
    .notNull(),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  deliveryFee: decimal("deliveryFee", { precision: 10, scale: 2 }).default("5.00").notNull(),
  paymentMethod: mysqlEnum("paymentMethod", ["card", "pix", "cash"]).notNull(),
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "paid", "failed"])
    .default("pending")
    .notNull(),
  // Endereço de entrega
  addressStreet: varchar("addressStreet", { length: 255 }).notNull(),
  addressNumber: varchar("addressNumber", { length: 20 }).notNull(),
  addressComplement: varchar("addressComplement", { length: 100 }),
  addressNeighborhood: varchar("addressNeighborhood", { length: 100 }).notNull(),
  addressCity: varchar("addressCity", { length: 100 }).notNull(),
  addressState: varchar("addressState", { length: 2 }).notNull(),
  addressZip: varchar("addressZip", { length: 10 }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

/**
 * Tabela de itens de pedido - cada pizza em um pedido
 */
export const orderItems = mysqlTable("order_items", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  pizzaId: int("pizzaId").notNull(),
  pizzaName: varchar("pizzaName", { length: 255 }).notNull(),
  pizzaImageUrl: text("pizzaImageUrl").notNull(),
  size: mysqlEnum("size", ["small", "medium", "large"]).notNull(),
  quantity: int("quantity").notNull(),
  unitPrice: decimal("unitPrice", { precision: 10, scale: 2 }).notNull(),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

/**
 * Tabela de avaliações - depoimentos de clientes
 */
export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  userName: varchar("userName", { length: 255 }).notNull(),
  rating: int("rating").notNull(), // 1-5
  comment: text("comment").notNull(),
  isApproved: boolean("isApproved").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;
