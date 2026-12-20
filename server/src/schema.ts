import { sqliteTable, text } from "drizzle-orm/sqlite-core";

// 地點與旅程沿用原程式的物件格式，整包存 JSON（id 另外抽出當主鍵）。
export const places = sqliteTable("places", {
  id: text("id").primaryKey(),
  data: text("data").notNull(),
});

export const trips = sqliteTable("trips", {
  id: text("id").primaryKey(),
  data: text("data").notNull(),
});

export const meta = sqliteTable("meta", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});
