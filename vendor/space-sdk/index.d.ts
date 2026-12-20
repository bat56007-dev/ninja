// Local shim types for the Muse-internal @hatch/space-sdk.
// Only the surface this repo uses; the real SDK lives in the Muse runtime.
import type { z } from "zod";

export { z } from "zod";

export interface Ctx {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  db<T = unknown>(): any;
  blobs: {
    getUrl(key: string): Promise<string>;
    put(key: string, bytes: Uint8Array, opts?: { contentType?: string }): Promise<void>;
    delete(key: string): Promise<void>;
  };
}

export interface ActionDef<Req extends z.ZodTypeAny, Res extends z.ZodTypeAny> {
  description?: string;
  request: Req;
  response: Res;
  handler: (ctx: Ctx, args: z.infer<Req>) => Promise<z.infer<Res>> | z.infer<Res>;
}

export declare function defineAction<Req extends z.ZodTypeAny, Res extends z.ZodTypeAny>(
  def: ActionDef<Req, Res>,
): ActionDef<Req, Res>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ActionsModule = Record<string, ActionDef<any, any>>;
