// 旅遊忍者村後端：地點/旅程存檔（取代原 Claude 版的 window.claude db）、
// 照片存 ctx.blobs（取代 page assets）、店名查位置用 Nominatim（取代 Claude search）。
import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";
import { SEED_PLACES } from "./seed";

const record = z.record(z.string(), z.unknown());
const okResponse = z.object({ ok: z.literal(true) });

async function seedOnce(ctx: Ctx) {
  const db = ctx.db<typeof schema>();
  const seeded = await db.select().from(schema.meta).where(eq(schema.meta.key, "seeded"));
  if (seeded.length) return;
  const rows = SEED_PLACES.filter((p) => typeof p.id === "string").map((p) => ({
    id: p.id as string,
    data: JSON.stringify(p),
  }));
  if (rows.length) await db.insert(schema.places).values(rows).onConflictDoNothing();
  await db.insert(schema.meta).values({ key: "seeded", value: "1" }).onConflictDoNothing();
}

function parseRows(rows: { id: string; data: string }[]): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  for (const row of rows) {
    try {
      const value: unknown = JSON.parse(row.data);
      if (value && typeof value === "object") {
        out.push({ ...(value as Record<string, unknown>), id: row.id });
      }
    } catch {
      // 跳過損壞的列，不讓一筆壞資料擋住整個村莊
    }
  }
  return out;
}

export const Actions = {
  getState: defineAction({
    description: "讀取全部地點與旅程（首次啟動時種入使用者從舊版匯出的地點），並附上照片網址。",
    request: z.object({}),
    response: z.object({ places: z.array(record), trips: z.array(record) }),
    async handler(ctx) {
      await seedOnce(ctx);
      const db = ctx.db<typeof schema>();
      const places = parseRows(await db.select().from(schema.places));
      for (const place of places) {
        if (typeof place.photo === "string" && place.photo) {
          place.photoUrl = await ctx.blobs.getUrl(place.photo).catch(() => "");
        }
      }
      const trips = parseRows(await db.select().from(schema.trips));
      return { places, trips };
    },
  }),

  putPlace: defineAction({
    description: "新增或更新一個地點。",
    request: z.object({ id: z.string().min(1).max(64), data: record }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .insert(schema.places)
        .values({ id: args.id, data: JSON.stringify(args.data) })
        .onConflictDoUpdate({ target: schema.places.id, set: { data: JSON.stringify(args.data) } });
      return { ok: true };
    },
  }),

  deletePlace: defineAction({
    description: "刪除一個地點。",
    request: z.object({ id: z.string().min(1).max(64) }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      await ctx.db<typeof schema>().delete(schema.places).where(eq(schema.places.id, args.id));
      return { ok: true };
    },
  }),

  putTrip: defineAction({
    description: "新增或更新一個旅程。",
    request: z.object({ id: z.string().min(1).max(64), data: record }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .insert(schema.trips)
        .values({ id: args.id, data: JSON.stringify(args.data) })
        .onConflictDoUpdate({ target: schema.trips.id, set: { data: JSON.stringify(args.data) } });
      return { ok: true };
    },
  }),

  deleteTrip: defineAction({
    description: "刪除一個旅程（地點會留著）。",
    request: z.object({ id: z.string().min(1).max(64) }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      await ctx.db<typeof schema>().delete(schema.trips).where(eq(schema.trips.id, args.id));
      return { ok: true };
    },
  }),

  searchPlace: defineAction({
    description: "用 OpenStreetMap Nominatim 查店名或地點位置，回傳候選清單。",
    request: z.object({
      q: z.string().trim().min(1).max(80),
      county: z.string().trim().min(1).max(20),
    }),
    response: z.object({
      candidates: z.array(
        z.object({
          name: z.string(),
          address: z.string(),
          district: z.string(),
          lat: z.number(),
          lng: z.number(),
          kind: z.string(),
        }),
      ),
    }),
    async handler(_ctx, args) {
      const url =
        "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&countrycodes=tw" +
        "&addressdetails=1&accept-language=zh-TW&q=" +
        encodeURIComponent(`${args.q} ${args.county}`);
      const res = await fetch(url, {
        headers: { "User-Agent": "ninja-village-space/1.0 (personal travel map)" },
      });
      if (!res.ok) throw new Error(`查位置服務回應 ${res.status}`);
      const raw: unknown = await res.json();
      const list = Array.isArray(raw) ? raw : [];
      const candidates = list.flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const r = item as Record<string, unknown>;
        const lat = Number(r.lat);
        const lng = Number(r.lon);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return [];
        const addr = (r.address ?? {}) as Record<string, unknown>;
        const district = String(addr.suburb ?? addr.city_district ?? addr.town ?? addr.village ?? "");
        const display = String(r.display_name ?? "");
        const name = String(r.name ?? display.split(",")[0] ?? args.q);
        const address = display
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s && s !== "臺灣" && s !== "台灣" && !/^\d+$/.test(s))
          .reverse()
          .join("");
        return [{ name, address, district, lat, lng, kind: "" }];
      });
      return { candidates };
    },
  }),

  uploadPhoto: defineAction({
    description: "上傳地點照片到 Space 儲存，回傳 blob key 與顯示網址。",
    request: z.object({
      dataBase64: z.string().min(1).max(8_000_000),
      contentType: z.string().max(64).default("image/jpeg"),
    }),
    response: z.object({ key: z.string(), url: z.string() }),
    async handler(ctx, args) {
      const key = `photos/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      const bytes = Buffer.from(args.dataBase64, "base64");
      await ctx.blobs.put(key, bytes, { contentType: args.contentType || "image/jpeg" });
      return { key, url: await ctx.blobs.getUrl(key) };
    },
  }),

  deletePhoto: defineAction({
    description: "刪除一張地點照片。",
    request: z.object({ key: z.string().min(1).max(200) }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      await ctx.blobs.delete(args.key).catch(() => undefined);
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
